# Development backend: Flask application served by Gunicorn
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    PORT=3001 \
    GUNICORN_WORKERS=2

WORKDIR /app

# Unprivileged runtime user
RUN groupadd --system app && useradd --system --gid app --create-home app

# Dependencies first, so this layer is cached until requirements.txt changes
COPY requirements.txt .
RUN pip install -r requirements.txt

# Application code (app.py + Jinja templates used by the "/" admin page)
COPY app.py .
COPY templates/ templates/

USER app

EXPOSE 3001

# Healthy only when Flask answers AND MongoDB responds to a ping (see /health in app.py)
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD python -c "import os, urllib.request; urllib.request.urlopen('http://127.0.0.1:%s/health' % os.environ.get('PORT', '3001'), timeout=4)" || exit 1

# Gunicorn imports the Flask object "app" from module "app" (app.py)
CMD exec gunicorn app:app \
    --bind 0.0.0.0:${PORT} \
    --workers ${GUNICORN_WORKERS} \
    --access-logfile - \
    --error-logfile -
