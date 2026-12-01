"""API testlerinde sözleşmenin ortak hata gövdesini doğrular."""

from httpx import Response


def assert_api_error(response: Response, status: int, code: str) -> dict:
    assert response.status_code == status, response.text
    body = response.json()
    assert {"code", "message"} <= body.keys()
    assert body["code"] == code
    assert isinstance(body["message"], str)
    assert body["message"]
    return body
