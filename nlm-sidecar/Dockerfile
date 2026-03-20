FROM python:3.12-slim

WORKDIR /app

# Install system deps for Chrome (required by nlm Playwright automation for login)
RUN apt-get update && apt-get install -y \
    chromium \
    chromium-driver \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Auth profile dir — mount a Railway volume here for persistence
ENV NLM_PROFILE_DIR=/data/.notebooklm-mcp-cli
RUN mkdir -p /data

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
