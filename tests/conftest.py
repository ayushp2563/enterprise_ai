"""Shared pytest configuration and environment defaults for CI and local runs."""

import os

# Set before app settings are loaded so tests run without real secrets or Postgres.
os.environ.setdefault("GROQ_API_KEY", "test-groq-key-ci-only")
os.environ.setdefault("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/test")
os.environ.setdefault("API_KEY", "test_api_key_ci")
os.environ.setdefault("SECRET_KEY", "test-secret-key-ci-only-32chars!!")
os.environ.setdefault("ENVIRONMENT", "test")

from app.config import get_settings

get_settings.cache_clear()