"""conftest.py veritabanı fixture'larının örnek kullanımı ve kendi doğrulaması (T-14).

Bu testler PostgreSQL ister; veritabanına ulaşılamazsa atlanır (CI'da REQUIRE_TEST_DB=1).
"""

from sqlalchemy import inspect, text


def test_schema_is_created_by_alembic(db_engine):
    tables = set(inspect(db_engine).get_table_names())
    assert {"users", "subscriptions", "reminders", "alembic_version"} <= tables


def test_register_login_create_and_list_subscription(api, client, auth_headers):
    created = api.create_subscription(auth_headers)
    assert created.status_code == 201, created.text
    body = created.json()
    assert body["serviceName"] == "Netflix"
    assert body["status"] == "active"

    listed = client.get("/subscriptions", headers=auth_headers)
    assert listed.status_code == 200
    assert [item["id"] for item in listed.json()] == [body["id"]]


def test_unauthenticated_request_is_rejected(client):
    response = client.get("/subscriptions")
    assert response.status_code == 401
    assert response.json()["code"] == "UNAUTHORIZED"


def test_db_session_sees_data_written_through_the_api(api, auth_headers, db_session):
    assert api.create_subscription(auth_headers).status_code == 201
    count = db_session.execute(text("SELECT count(*) FROM subscriptions")).scalar()
    assert count == 1


def test_state_is_clean_between_tests_first(api):
    assert api.register().status_code == 201


def test_state_is_clean_between_tests_second(api):
    # Aynı e-posta bir önceki testte kaydedildi; temizlik çalışıyorsa yine 201 döner.
    assert api.register().status_code == 201