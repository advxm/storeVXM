FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    HF_HOME=/home/storevxm/.cache/huggingface

WORKDIR /srv/storevxm

RUN useradd --create-home --uid 10001 storevxm

COPY backend/requirements.txt /srv/storevxm/backend/requirements.txt
RUN pip install --no-cache-dir -r /srv/storevxm/backend/requirements.txt

COPY backend /srv/storevxm/backend
COPY dataset /srv/storevxm/dataset
RUN mkdir -p /home/storevxm/.cache/huggingface && chown -R storevxm:storevxm /home/storevxm

USER storevxm
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=120s --retries=3 \
  CMD python -c "from urllib.request import urlopen; urlopen('http://127.0.0.1:8000/health', timeout=3)" || exit 1

CMD ["uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers", "--forwarded-allow-ips", "*"]
