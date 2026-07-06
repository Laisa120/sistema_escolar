# Infraestrutura Local

Este diretório contém a infraestrutura inicial do Sistema Escolar:

- PostgreSQL para dados transacionais.
- ClickHouse para dados analíticos.
- FastAPI para as APIs do sistema.
- Redis para cache, sessões e filas.
- Volumes Docker persistentes para manter os dados entre reinícios.

## Subir os bancos

Na raiz do projeto:

```bash
cp .env.example .env
DOCKER_API_VERSION=1.44 docker-compose up -d
```

Depois ajuste as senhas no `.env` quando for usar em ambiente real.

## Verificar estado

```bash
DOCKER_API_VERSION=1.44 docker-compose ps
DOCKER_API_VERSION=1.44 docker-compose logs -f postgres
DOCKER_API_VERSION=1.44 docker-compose logs -f clickhouse
```

## Conexões locais

PostgreSQL:

```bash
psql postgresql://sge_admin:change_me_postgres@localhost:5433/sistema_escolar
```

ClickHouse HTTP:

```bash
curl "http://localhost:8123/?user=analytics_admin&password=change_me_clickhouse&query=SELECT%201"
```

ClickHouse native:

```bash
clickhouse-client --host localhost --port 9000 --user analytics_admin --password change_me_clickhouse
```

## Persistência dos dados

Os dados ficam nos volumes nomeados do Docker:

- `sistema_escolar_postgres_data`
- `sistema_escolar_clickhouse_data`
- `sistema_escolar_clickhouse_logs`
- `sistema_escolar_redis_data`

Para reiniciar containers sem apagar dados:

```bash
DOCKER_API_VERSION=1.44 docker-compose down
DOCKER_API_VERSION=1.44 docker-compose up -d
```

Para apagar tudo, incluindo dados persistidos:

```bash
DOCKER_API_VERSION=1.44 docker-compose down -v
```
