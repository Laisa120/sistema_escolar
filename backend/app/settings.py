from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Sistema Escolar API"
    database_url: str = "postgresql://sge_admin:change_me_postgres@postgres:5432/sistema_escolar"
    redis_url: str = "redis://redis:6379/0"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"


settings = Settings()
