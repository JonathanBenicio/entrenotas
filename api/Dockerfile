FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && apt-get clean
WORKDIR /app
COPY requirements.txt .
RUN --mount=type=secret,id=ca,target=/run/secrets/ca \
    if [ -f /run/secrets/ca ]; then export PIP_CERT=/run/secrets/ca; fi && \
    pip install --no-cache-dir -r requirements.txt
COPY --chown=10001:10001 *.py ./
USER 10001
CMD ["uvicorn","app:app","--host","0.0.0.0","--port","8000"]
