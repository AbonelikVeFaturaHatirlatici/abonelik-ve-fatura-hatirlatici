# Subscription Reminder (Abonelik Hatırlatıcı)

Subscription Reminder is an Android mobile application (React Native + Expo, TypeScript) backed by a FastAPI + PostgreSQL REST API server that lets users track their recurring subscriptions (monthly or yearly, in TRY) and automatically generates reminders **3 days and 1 day before** each renewal date. It is the SENG 321 Software Engineering course project of **Team 11**.

- **API Contract (Single Source of Truth):** [`api/openapi.yaml`](api/openapi.yaml)
- **Sprint 1 Submission:** [`docs/SPRINT-1-SUBMISSION.md`](docs/SPRINT-1-SUBMISSION.md)
- **Sprint 2 Submission:** [`docs/SPRINT-2-SUBMISSION.md`](docs/SPRINT-2-SUBMISSION.md)
- **Sprint 3 Submission:** [`docs/SPRINT-3-SUBMISSION.md`](docs/SPRINT-3-SUBMISSION.md)
- **Final Submission:** [`docs/FINAL-SUBMISSION.md`](docs/FINAL-SUBMISSION.md)
- **Architecture & ADRs:** [`docs/architecture/`](docs/architecture/) · [`docs/adr/`](docs/adr/)
- **Mobile Application Documentation:** [`mobile/README.md`](mobile/README.md)
- **Clean-Machine Verification & Demo APK Notes (F-03 / NFR-D1):** [`docs/devops/clean-install-and-apk.md`](docs/devops/clean-install-and-apk.md)

---

## Working System (MVP) — Setup and Run

The working MVP consists of two parts:
1. **Backend API & PostgreSQL Database** (started with a single `docker compose` command).
2. **Android Mobile Application** (React Native + Expo connected to the running Docker backend).

### Part 1: Start the Backend and Database (Docker Compose)

#### 1. Prerequisites
Only **Docker Desktop** (with Docker Compose) is required to run the backend and database. You do not need to install Python or PostgreSQL on your host machine.

#### 2. Environment Variables (`.env`, Optional for Docker)
You do **not** need a `.env` file to run with Docker Compose — on first startup without `JWT_SECRET`, the container automatically generates a cryptographically random 256-bit `JWT_SECRET` and persists it in the `api_secrets` Docker volume.

If you want to customize environment variables (for example, to provide your own `JWT_SECRET`), copy the template to `backend/.env` and set a strong secret (at least 32 characters; placeholder values are rejected):

```bash
# Linux / macOS
cp backend/.env.example backend/.env
openssl rand -hex 32   # paste into JWT_SECRET in backend/.env

# Windows (PowerShell)
Copy-Item backend/.env.example backend/.env
-join ((1..32) | ForEach-Object { "{0:x2}" -f (Get-Random -Maximum 256) })
```

> **Note:** `backend/.env` is ignored by git (`.gitignore`) and must never be committed.

#### 3. Build and Start the Containers
From the project root directory, run:

```bash
docker compose up -d --build
```

This command starts two containers in **production mode** (non-root `appuser`, no `--reload`, no host bind mount, healthchecks enabled on both services):
- **`abonelik_db` (`postgres:16-alpine`):** PostgreSQL 16 database on port `5432` with a healthcheck (`pg_isready`) and timezone `Europe/Istanbul`.
- **`abonelik_api` (FastAPI + Uvicorn):** Waits until PostgreSQL is healthy, automatically runs **`alembic upgrade head`** to apply all database migrations, starts the daily reminder scheduler (`09:00 Europe/Istanbul`), and serves the REST API on port `8000` with a `/health` healthcheck.

For **development mode** (hot-reload with `--reload` and `./backend:/app` bind mount):
```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

Useful container commands:
```bash
# Check container health and status
docker compose ps

# Follow live API logs
docker compose logs -f api
```

#### 4. Verify the Running Backend
Once the containers are up, verify the API from your browser or terminal:

- **Health Check Endpoint:** http://localhost:8000/health
  ```json
  {"status": "ok"}
  ```
- **Interactive Swagger UI (OpenAPI Docs):** http://localhost:8000/docs

If `http://localhost:8000/health` returns `{"status": "ok"}`, the backend API and PostgreSQL database are ready.

#### 5. Stopping the Backend Services
- **Stop containers and keep database data:**
  ```bash
  docker compose down
  ```
- **Stop containers and wipe all database data (clean reset):**
  ```bash
  docker compose down -v
  ```
  > **WARNING:** The `-v` flag removes the `postgres_data` and `api_secrets` volumes (deleting all stored data and the auto-generated `JWT_SECRET`).

---

### Part 2: Run the Android Mobile Application (Connected to Backend)

#### 1. Prerequisites
- **Node.js 22+** and `npm`
- **Android Studio** (with an Android Virtual Device / Emulator running) **OR** a physical Android phone with **Expo Go** installed

#### 2. Configure Mobile Environment Variables
Open a new terminal, enter the `mobile/` directory, and copy `.env.example` to `.env`:

```bash
cd mobile

# Linux / macOS
cp .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env
```

By default, `mobile/.env.example` is pre-configured to connect to the real Docker backend:
```dotenv
EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:8000
EXPO_PUBLIC_USE_MOCK_API=false
```
- **Android Emulator:** `http://10.0.2.2:8000` automatically points to `http://localhost:8000` on your host computer where Docker Compose is running.
- **Physical Android Device (Expo Go on the same Wi-Fi):** Replace `10.0.2.2` with your computer's local network IPv4 address (e.g. `http://192.168.1.20:8000`) and restart Expo with `npx expo start -c`.

#### 3. Install Dependencies and Launch the App
```bash
cd mobile
npm install
npm run android
```
*(Alternatively, run `npx expo start` and press `a` to open on the Android emulator, or scan the QR code with Expo Go).*

#### 4. Build a Standalone Android APK (Demo, Optional)
If you want to build an installable Android APK instead of running via Expo Go (requires JDK 17+ and Android SDK):

```bash
cd mobile
npm ci
npx expo prebuild --platform android
cd android
./gradlew assembleRelease        # Windows PowerShell: .\gradlew.bat assembleRelease
```

The release APK is generated at `mobile/android/app/build/outputs/apk/release/app-release.apk` (`com.team11.abonelikhatirlatici`). To install it on a running Android Emulator:
```bash
adb install -r mobile/android/app/build/outputs/apk/release/app-release.apk
```
See [`docs/devops/clean-install-and-apk.md`](docs/devops/clean-install-and-apk.md) for the clean-machine verification record (NFR-D1) and demo APK build details (checksum, version, and physical device configuration).

#### 5. End-to-End MVP Verification Flow (US-01 to US-09, US-11)
With the Docker backend (`http://localhost:8000`) and the Android app running:
1. **Register & Log In (US-01, US-02):** Create a new account with an e-mail and password (at least 8 characters) and sign in to receive a JWT stored in `expo-secure-store`.
2. **Add a Subscription (US-03, US-06, US-07):** Add a monthly or yearly subscription in TRY (e.g., `Netflix`, `229,99 TL`, monthly). The system calculates the next renewal date from `startDate`. Duplicate active subscriptions (same service name case-insensitively and same period) return `409 Conflict`.
3. **Automatic Reminders (US-08, US-09):** Reminders are generated only by the daily scheduled job at `09:00 Europe/Istanbul` (adding a subscription does not create a reminder immediately). To generate and view reminders immediately during verification (for a subscription whose next renewal is 3 days or 1 day away), trigger the daily job manually from the project root and then open the **Hatırlatmalar (Reminders)** tab:
   ```bash
   docker compose exec api python -c "from app.services.reminder_job import run_daily_reminder_job; from app.infra.notifier import MockNotifier; print(run_daily_reminder_job(MockNotifier()))"
   ```
4. **View Detail & Remove from Tracking (US-04, US-05):** Open a subscription card, confirm the warning *"Servisteki gerçek aboneliğiniz iptal edilmez"*, and remove it from tracking (`status: cancelled`). Existing reminders remain visible; no new reminders are generated.
5. **Log Out (US-11):** Tap **Çıkış Yap** to clear the stored JWT and return to the authentication screen.

---

## Local Backend Development (Without Docker, Optional)

If you prefer to run the FastAPI server directly with Python on your host machine (requires a local PostgreSQL 16 instance). The commands are for Linux / macOS; on Windows, activate with `.venv\Scripts\activate` and set the variables of `.env` with `$env:NAME = "value"` (PowerShell):

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # then set JWT_SECRET (at least 32 characters): openssl rand -hex 32
set -a; . ./.env; set +a   # the app reads environment variables, not the .env file itself
alembic upgrade head
uvicorn app.main:app --reload
```

---

## Automated Tests, Linting, and Coverage (CI Pipeline)

All pull requests and pushes to `main` and `develop` run the GitHub Actions pipeline ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) with five jobs: `openapi-lint`, `backend-test`, `mobile-lint`, `api-e2e` and `sonarcloud`. It enforces at least **50% unit/API test coverage** on both backend and mobile.

### 1. OpenAPI Contract Lint (Spectral)
```bash
npx --yes @stoplight/spectral-cli@6 lint api/*.y*ml
```

### 2. Backend Lint and Tests (Ruff + Pytest + Coverage)
Requires PostgreSQL running locally (e.g., via `docker compose up -d db`). The test suite automatically uses an isolated `_test` database (`abonelik_test`) and runs Alembic migrations:

```bash
cd backend
pip install -r requirements-dev.txt
ruff check .
REQUIRE_TEST_DB=1 pytest --cov=app --cov-fail-under=50 --cov-report=term-missing
```

### 3. Mobile Lint, Typecheck, and Unit Tests (ESLint + TypeScript + Jest)
```bash
cd mobile
npm ci
npm run lint
npm run typecheck
npm run test:coverage
```

### 4. API End-to-End Tests (Docker Compose)
Starts the real API and PostgreSQL with Docker Compose and runs the end-to-end scenarios against them (report: [`docs/qa/e2e-test-report.md`](docs/qa/e2e-test-report.md)):

```bash
docker compose up --build --detach --wait
cd mobile
npm ci
E2E_BASE_URL=http://127.0.0.1:8000 npm run test:e2e
cd ..
docker compose down --volumes
```

### 5. Static Analysis (SonarCloud)
The `sonarcloud` job analyses backend and mobile on every pull request and on `develop` and checks the quality gate. Results and the technical debt list: [`docs/architecture/teknik-borc-raporu.md`](docs/architecture/teknik-borc-raporu.md). Test, end-to-end and load test results of the final phase: [`docs/qa/final-integration-e2e-load-test-report.md`](docs/qa/final-integration-e2e-load-test-report.md).
