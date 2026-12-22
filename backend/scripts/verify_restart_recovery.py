"""Verify NFR-R4: Docker Compose restart recovery and data persistence.

Target (NFR-R4):
    After ``docker compose restart``, the API answers ``GET /health`` with HTTP 200
    within 60 seconds and no data is lost (repeated 3 times).

Usage (from the repository root):
    python backend/scripts/verify_restart_recovery.py
"""

from __future__ import annotations

import argparse
import json
import secrets
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

MAX_RECOVERY_SECONDS = 60.0
DEFAULT_BASE_URL = "http://localhost:8000"
DEFAULT_REPEATS = 3


@dataclass
class RestartRunResult:
    run: int
    restart_command_seconds: float
    health_recovery_seconds: float
    health_status: int
    existing_token_valid: bool
    relogin_valid: bool
    data_intact: bool
    passed: bool


def http_json(
    method: str,
    url: str,
    payload: dict[str, Any] | None = None,
    token: str | None = None,
    timeout: float = 5.0,
) -> tuple[int, Any]:
    if not url.startswith(("http://", "https://")):
        raise ValueError(f"Unsupported URL scheme: {url}")

    headers = {"Accept": "application/json"}
    data: bytes | None = None
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"
    if token is not None:
        headers["Authorization"] = f"Bearer {token}"

    request = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            body = response.read().decode("utf-8")
            return response.status, json.loads(body) if body else None
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        try:
            parsed = json.loads(body)
        except json.JSONDecodeError:
            parsed = body
        return exc.code, parsed


def wait_for_health(base_url: str, deadline_seconds: float) -> tuple[float, int]:
    start = time.monotonic()
    health_url = f"{base_url}/health"
    last_status = 0
    while True:
        elapsed = time.monotonic() - start
        if elapsed > deadline_seconds:
            return elapsed, last_status
        try:
            status, body = http_json("GET", health_url, timeout=2.0)
            last_status = status
            if status == 200 and isinstance(body, dict) and body.get("status") == "ok":
                return time.monotonic() - start, status
        except (urllib.error.URLError, TimeoutError, ConnectionError, OSError):
            pass
        time.sleep(0.25)


def is_healthy(base_url: str) -> bool:
    try:
        status, body = http_json("GET", f"{base_url}/health", timeout=2.0)
        return status == 200 and isinstance(body, dict) and body.get("status") == "ok"
    except (urllib.error.URLError, TimeoutError, ConnectionError, OSError):
        return False


def run_docker_compose(repo_root: Path, args: list[str]) -> float:
    start = time.monotonic()
    subprocess.run(
        ["docker", "compose", *args],
        cwd=repo_root,
        check=True,
    )
    return time.monotonic() - start


def verify_subscription_matches(expected: dict[str, Any], actual: dict[str, Any]) -> bool:
    keys = ("id", "serviceName", "amountKurus", "period", "startDate", "status", "nextRenewalDate")
    return all(expected.get(key) == actual.get(key) for key in keys)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Verify NFR-R4 restart recovery and data persistence via docker compose restart."
    )
    parser.add_argument("--base-url", default=DEFAULT_BASE_URL)
    parser.add_argument("--repeats", type=int, default=DEFAULT_REPEATS)
    parser.add_argument("--max-seconds", type=float, default=MAX_RECOVERY_SECONDS)
    parser.add_argument(
        "--skip-up",
        action="store_true",
        help="Assume the Docker Compose stack is already running.",
    )
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parents[2]
    base_url = args.base_url.rstrip("/")

    if not args.skip_up and not is_healthy(base_url):
        print("Stack is not running; starting with 'docker compose up -d --build --wait'...")
        up_seconds = run_docker_compose(repo_root, ["up", "-d", "--build", "--wait"])
        print(f"Stack started in {up_seconds:.2f}s.")

    elapsed_init, status_init = wait_for_health(base_url, args.max_seconds)
    if status_init != 200:
        print(f"ERROR: API not healthy before restart test (status={status_init}, elapsed={elapsed_init:.2f}s).")
        return 1

    # Seed a unique user and subscription to verify zero data loss across restarts.
    email = f"nfr-r4-{uuid.uuid4().hex[:10]}@example.com"
    password = f"R4Test!{secrets.token_urlsafe(12)}"
    credentials = {"email": email, "password": password}

    status, user = http_json("POST", f"{base_url}/auth/register", payload=credentials)
    if status != 201:
        print(f"ERROR: register failed (status={status}, body={user})")
        return 1

    status, login_body = http_json("POST", f"{base_url}/auth/login", payload=credentials)
    if status != 200 or "accessToken" not in login_body:
        print(f"ERROR: initial login failed (status={status}, body={login_body})")
        return 1
    initial_token = login_body["accessToken"]

    sub_payload = {
        "serviceName": "Netflix",
        "amountKurus": 22999,
        "period": "monthly",
        "startDate": "2026-01-31",
    }
    status, created_sub = http_json(
        "POST",
        f"{base_url}/subscriptions",
        payload=sub_payload,
        token=initial_token,
    )
    if status != 201:
        print(f"ERROR: createSubscription failed (status={status}, body={created_sub})")
        return 1
    sub_id = created_sub["id"]
    print(f"Seeded user={email} and subscription={sub_id} ({created_sub['serviceName']}).")

    results: list[RestartRunResult] = []
    for run_idx in range(1, args.repeats + 1):
        print(f"\n--- Restart Run {run_idx}/{args.repeats} ---")
        cycle_start = time.monotonic()
        restart_cmd_seconds = run_docker_compose(repo_root, ["restart"])
        remaining_budget = max(1.0, args.max_seconds - (time.monotonic() - cycle_start))
        _, health_status = wait_for_health(base_url, remaining_budget)
        total_recovery_seconds = time.monotonic() - cycle_start

        # Verify pre-restart JWT still works (api_secrets volume preserved JWT_SECRET).
        get_status, fetched_sub = http_json(
            "GET",
            f"{base_url}/subscriptions/{sub_id}",
            token=initial_token,
        )
        existing_token_valid = get_status == 200 and isinstance(fetched_sub, dict)

        # Verify fresh login works and listSubscriptions returns the intact record.
        relogin_status, relogin_body = http_json("POST", f"{base_url}/auth/login", payload=credentials)
        relogin_valid = relogin_status == 200 and isinstance(relogin_body, dict) and "accessToken" in relogin_body

        data_intact = False
        if existing_token_valid and relogin_valid:
            list_status, sub_list = http_json(
                "GET",
                f"{base_url}/subscriptions",
                token=relogin_body["accessToken"],
            )
            matching = (
                [item for item in sub_list if item.get("id") == sub_id]
                if list_status == 200 and isinstance(sub_list, list)
                else []
            )
            data_intact = (
                verify_subscription_matches(created_sub, fetched_sub)
                and len(matching) == 1
                and verify_subscription_matches(created_sub, matching[0])
            )

        passed = (
            health_status == 200
            and total_recovery_seconds <= args.max_seconds
            and existing_token_valid
            and relogin_valid
            and data_intact
        )
        result = RestartRunResult(
            run=run_idx,
            restart_command_seconds=round(restart_cmd_seconds, 2),
            health_recovery_seconds=round(total_recovery_seconds, 2),
            health_status=health_status,
            existing_token_valid=existing_token_valid,
            relogin_valid=relogin_valid,
            data_intact=data_intact,
            passed=passed,
        )
        results.append(result)
        print(
            f"Run {run_idx}: restart_cmd={result.restart_command_seconds:.2f}s, "
            f"health_recovery={result.health_recovery_seconds:.2f}s (HTTP {result.health_status}), "
            f"token_valid={result.existing_token_valid}, relogin={result.relogin_valid}, "
            f"data_intact={result.data_intact} -> {'PASS' if result.passed else 'FAIL'}"
        )

    all_passed = all(r.passed for r in results)
    print("\n=== NFR-R4 Summary (JSON) ===")
    print(json.dumps([asdict(r) for r in results], indent=2))
    print(f"OVERALL: {'PASS' if all_passed else 'FAIL'} (target <= {args.max_seconds:.0f}s, 0 data loss)")
    return 0 if all_passed else 1


if __name__ == "__main__":
    sys.exit(main())
