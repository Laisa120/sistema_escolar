from __future__ import annotations

import json
import uuid
from typing import Any

import redis
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr

from .db import get_conn
from .settings import settings


app = FastAPI(title=settings.app_name)
cache = redis.from_url(settings.redis_url, decode_responses=True)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class LoginPayload(BaseModel):
    email: EmailStr
    password: str
    role: str
    institution_type: str


class InstitutionRegistrationPayload(BaseModel):
    nome: str
    sigla: str | None = None
    tipo: str
    natureza: str
    nif: str
    fundacao: str | None = None
    provincia: str | None = None
    municipio: str | None = None
    bairro: str | None = None
    rua: str | None = None
    numero: str | None = None
    telPrincipal: str
    telAlt: str | None = None
    emailInst: EmailStr
    website: str | None = None
    nomeDiretor: str
    biDiretor: str
    telDiretor: str | None = None
    emailDiretor: EmailStr
    alvara: str | None = None
    emissao: str | None = None
    validade: str | None = None
    entidade: str | None = None
    niveis: list[str] = []
    cursos: str | None = None
    propina: str | None = None
    multa: str | None = None
    diaLimite: str | None = None
    inicioAulas: str | None = None
    fimAulas: str | None = None
    divisao: str
    password: str
    termsAccepted: bool


class EntityPayload(BaseModel):
    data: dict[str, Any]


def row_to_user(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": str(row["id"]),
        "name": row["name"],
        "email": row["email"],
        "role": row["role"],
        "institution": {
            "id": str(row["institution_id"]),
            "name": row["institution_name"],
            "type": row["institution_type"],
        },
    }


def get_entities(kind: str) -> list[dict[str, Any]]:
    cached = cache.get(f"entities:{kind}")
    if cached:
        return json.loads(cached)

    with get_conn() as conn:
        rows = conn.execute(
            """
            SELECT id, data
            FROM app_entities
            WHERE kind = %s
            ORDER BY sort_order, created_at, id
            """,
            (kind,),
        ).fetchall()

    data = [{"id": str(row["id"]), **row["data"]} for row in rows]
    cache.setex(f"entities:{kind}", 60, json.dumps(data))
    return data


@app.get("/health")
def health() -> dict[str, str]:
    with get_conn() as conn:
        conn.execute("SELECT 1")
    cache.ping()
    return {"status": "ok"}


@app.post("/auth/login")
def login(payload: LoginPayload) -> dict[str, Any]:
    with get_conn() as conn:
        row = conn.execute(
            """
            SELECT u.id, u.name, u.email, u.role, i.id AS institution_id,
                   i.name AS institution_name, i.type AS institution_type
            FROM app_users u
            JOIN institutions i ON i.id = u.institution_id
            WHERE u.email = %s AND u.role = %s AND i.type = %s
            """,
            (payload.email, payload.role, payload.institution_type),
        ).fetchone()

        if not row:
            institution = conn.execute(
                """
                SELECT id, name, type
                FROM institutions
                WHERE type = %s
                ORDER BY created_at
                LIMIT 1
                """,
                (payload.institution_type,),
            ).fetchone()
            if not institution:
                institution = conn.execute(
                    """
                    INSERT INTO institutions (name, type, email, metadata)
                    VALUES (%s, %s, %s, %s)
                    RETURNING id, name, type
                    """,
                    (
                        default_institution_name(payload.institution_type),
                        payload.institution_type,
                        f"geral@{payload.institution_type.lower()}.local",
                        json.dumps({"source": "auto-created-on-login"}),
                    ),
                ).fetchone()

            display_name = " ".join(part.capitalize() for part in payload.email.split("@")[0].replace(".", " ").split())
            row = conn.execute(
                """
                INSERT INTO app_users (institution_id, name, email, role, password_hash)
                VALUES (%s, %s, %s, %s, crypt(%s, gen_salt('bf')))
                RETURNING id, name, email, role, institution_id,
                  (SELECT name FROM institutions WHERE id = app_users.institution_id) AS institution_name,
                  (SELECT type FROM institutions WHERE id = app_users.institution_id) AS institution_type
                """,
                (institution["id"], display_name or "Usuário EduGestão", payload.email, payload.role, payload.password),
            ).fetchone()

    token = str(uuid.uuid4())
    user = row_to_user(row)
    cache.setex(f"session:{token}", 86400, json.dumps(user))
    return {"token": token, "user": user}


@app.post("/institutions/register")
def register_institution(payload: InstitutionRegistrationPayload) -> dict[str, Any]:
    if not payload.termsAccepted:
        raise HTTPException(status_code=400, detail="Os termos de responsabilidade precisam ser aceitos.")

    institution_type = infer_institution_type(payload.niveis, payload.tipo)
    metadata = payload.model_dump()
    metadata.pop("password", None)

    with get_conn() as conn:
        existing = conn.execute("SELECT id FROM institutions WHERE nif = %s", (payload.nif,)).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="Já existe uma instituição com este NIF.")

        institution = conn.execute(
            """
            INSERT INTO institutions (name, acronym, type, nature, nif, phone, email, address, metadata)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING id, name, type
            """,
            (
                payload.nome,
                payload.sigla,
                institution_type,
                payload.natureza,
                payload.nif,
                payload.telPrincipal,
                payload.emailInst,
                ", ".join(filter(None, [payload.rua, payload.numero, payload.bairro, payload.municipio, payload.provincia])),
                json.dumps(metadata),
            ),
        ).fetchone()

        user = conn.execute(
            """
            INSERT INTO app_users (institution_id, name, email, role, password_hash)
            VALUES (%s, %s, %s, 'DIRECTOR', crypt(%s, gen_salt('bf')))
            RETURNING id, name, email, role, institution_id,
              (SELECT name FROM institutions WHERE id = app_users.institution_id) AS institution_name,
              (SELECT type FROM institutions WHERE id = app_users.institution_id) AS institution_type
            """,
            (institution["id"], payload.nomeDiretor, payload.emailDiretor, payload.password),
        ).fetchone()

    token = str(uuid.uuid4())
    session_user = row_to_user(user)
    cache.setex(f"session:{token}", 86400, json.dumps(session_user))
    cache.delete("entities:institutions")
    return {"token": token, "user": session_user, "institution": institution}


@app.get("/bootstrap")
def bootstrap() -> dict[str, Any]:
    kinds = [
        "academic_field_lists",
        "academic_modules",
        "approvals",
        "audit_logs",
        "chart_school",
        "chart_university",
        "communications",
        "dashboard_metrics",
        "enrollments",
        "guardian_chats",
        "infrastructure_areas",
        "library_books",
        "maintenance_logs",
        "staff",
        "teacher_chats",
        "teachers",
        "general_chats",
    ]
    return {kind: get_entities(kind) for kind in kinds}


@app.get("/entities/{kind}")
def list_entities(kind: str) -> list[dict[str, Any]]:
    return get_entities(kind)


@app.post("/entities/{kind}", status_code=201)
def create_entity(kind: str, payload: EntityPayload) -> dict[str, Any]:
    with get_conn() as conn:
        row = conn.execute(
            """
            INSERT INTO app_entities (kind, data)
            VALUES (%s, %s)
            RETURNING id, data
            """,
            (kind, json.dumps(payload.data)),
        ).fetchone()
    cache.delete(f"entities:{kind}")
    return {"id": str(row["id"]), **row["data"]}


def infer_institution_type(levels: list[str], fallback: str) -> str:
    text = " ".join(levels + [fallback]).lower()
    if "superior" in text or "univers" in text:
        return "UNIVERSITY"
    if "prim" in text or "colégio" in text or "colegio" in text:
        return "PRIMARY"
    return "HIGH_SCHOOL"


def default_institution_name(institution_type: str) -> str:
    return {
        "UNIVERSITY": "Universidade de Luanda",
        "PRIMARY": "Colégio Primário Primeiros Passos",
        "HIGH_SCHOOL": "Complexo Médio Técnico de Luanda",
    }.get(institution_type, "EduGestão")
