FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    TZ=Europe/Istanbul

WORKDIR /app

# Temel sistem bağımlılıkları ve saat dilimi
RUN apt-get update && apt-get install -y --no-install-recommends \
    tzdata \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Root olmayan uygulama kullanıcısı ve kalıcı gizli anahtar dizini (TB-01, NFR-D1)
RUN groupadd --system app \
    && useradd --system --gid app --home-dir /app --no-create-home appuser \
    && mkdir -p /var/lib/abonelik \
    && chown appuser:app /var/lib/abonelik \
    && chmod 700 /var/lib/abonelik

# Bağımlılıkları kur
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Giriş betiği (JWT_SECRET yoksa rastgele üretip volume'da saklar)
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/docker-entrypoint.sh \
    && chmod 755 /usr/local/bin/docker-entrypoint.sh

# Uygulama kodları
COPY --chown=appuser:app . .

USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD curl -fsS http://localhost:8000/health || exit 1

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
CMD ["sh", "-c", "alembic upgrade head && exec uvicorn app.main:app --host 0.0.0.0 --port 8000"]
