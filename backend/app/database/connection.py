import os
from pathlib import Path

from sqlalchemy import create_engine, text


class Settings:
    def __init__(self):
        database_url = os.getenv("DATABASE_URL")
        if database_url is None:
            env_file = Path(".env")
            if env_file.is_file():
                for line in env_file.read_text().splitlines():
                    key, separator, value = line.partition("=")
                    if separator and key.strip() == "DATABASE_URL":
                        database_url = value.strip().strip("\"'")
                        break

        if not database_url:
            raise ValueError("DATABASE_URL must be set in the environment or .env file")

        self.database_url = database_url


settings = Settings()

engine = create_engine(
    settings.database_url,
    pool_pre_ping=True,
)


def test_connection():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    return True
