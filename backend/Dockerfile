# ─────────────────────────────────────────────────────────────
#  Backend — FastAPI + Uvicorn
#  Production-ready Dockerfile (multi-stage keeps image lean)
# ─────────────────────────────────────────────────────────────

# ── Stage 1: Dependency builder ───────────────────────────────
FROM python:3.11-slim AS builder

# System deps needed to compile psycopg2-binary & cryptography
RUN apt-get update && apt-get install -y --no-install-recommends \
        build-essential \
        libpq-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /install

# Copy and install Python deps into a prefix so we can copy
# only the installed packages to the final stage
COPY requirements.txt .
RUN pip install --upgrade pip \
    && pip install --prefix=/install/deps --no-cache-dir -r requirements.txt


# ── Stage 2: Runtime image ────────────────────────────────────
FROM python:3.11-slim AS runtime

# Runtime system libs for psycopg2 (just libpq, no build tools)
RUN apt-get update && apt-get install -y --no-install-recommends \
        libpq5 \
    && rm -rf /var/lib/apt/lists/*

# Non-root user for security
RUN useradd --create-home appuser
WORKDIR /home/appuser/app
USER appuser

# Bring in installed packages from builder stage
COPY --from=builder /install/deps /usr/local

# Copy application source
COPY --chown=appuser:appuser . .

# Expose FastAPI port
EXPOSE 8000

# Health check — hits the /docs path (adjust to /health if you add one)
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/docs')" || exit 1

# ── Start Uvicorn ─────────────────────────────────────────────
# workers: tune to (2 * CPU_cores + 1) in production
CMD ["uvicorn", "app.main:app", \
     "--host", "0.0.0.0", \
     "--port", "8000", \
     "--workers", "2", \
     "--log-level", "info", \
     "--access-log"]
