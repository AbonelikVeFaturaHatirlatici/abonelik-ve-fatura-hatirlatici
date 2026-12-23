"""TB-03: verify the real trigger without waiting for the wall clock."""

from dataclasses import replace
from datetime import datetime
from unittest.mock import Mock, patch
from zoneinfo import ZoneInfo

from fastapi.testclient import TestClient

from app import main
from app.infra.scheduler import DAILY_REMINDER_JOB_ID, create_scheduler


def test_daily_job_schedule_and_error_recovery():
    callback = Mock(side_effect=[RuntimeError("temporary failure"), None])
    scheduler = create_scheduler(callback)
    job = scheduler.get_job(DAILY_REMINDER_JOB_ID)
    zone = ZoneInfo("Europe/Istanbul")
    assert str(job.trigger.timezone) == str(zone)
    before = datetime(2026, 12, 18, 8, 59, tzinfo=zone)
    first = job.trigger.get_next_fire_time(None, before)
    assert first == datetime(2026, 12, 18, 9, tzinfo=zone)
    assert job.trigger.get_next_fire_time(first, first) == datetime(
        2026, 12, 19, 9, tzinfo=zone
    )
    assert job.max_instances == 1
    assert job.coalesce is True
    assert job.misfire_grace_time == 3600
    job.func(*job.args)
    job.func(*job.args)
    assert callback.call_count == 2


def test_scheduler_lifecycle_when_enabled(monkeypatch):
    monkeypatch.setattr(main, "settings", replace(main.settings, SCHEDULER_ENABLED=True))
    with patch.object(main, "create_scheduler") as create:
        with TestClient(main.app):
            create.assert_called_once()
            callback = create.call_args.args[0]
            assert callback.func is main.run_daily_reminder_job
            assert isinstance(callback.keywords["notifier"], main.MockNotifier)
            create.return_value.start.assert_called_once_with()
            create.return_value.shutdown.assert_not_called()
        create.return_value.shutdown.assert_called_once_with(wait=True)


def test_scheduler_disabled(monkeypatch):
    monkeypatch.setattr(main, "settings", replace(main.settings, SCHEDULER_ENABLED=False))
    with patch.object(main, "create_scheduler") as create, TestClient(main.app):
        create.assert_not_called()
