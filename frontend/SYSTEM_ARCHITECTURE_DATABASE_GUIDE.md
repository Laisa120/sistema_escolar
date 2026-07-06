# Guia de Arquitetura e Engenharia de Banco de Dados
## Sistema de Gestão Escolar Integrado (SGE)

Este documento descreve detalhadamente a arquitetura operacional da aplicação e fornece um guia abrangente de modelagem de dados físico e conceitual. Atendendo aos requisitos do sistema, a infraestrutura desenhada adota uma abordagem híbrida moderna (**HTAP - Hybrid Transactional/Analytical Processing**), segmentando operações diárias consistentes (via **PostgreSQL**), análise analítica e preditiva em escala (via **ClickHouse**) e rastreabilidade orgânica/comportamental (via **Graph Database**).

---

## 1. Como o Sistema Foi Elaborado (Arquitetura Geral)

O software é uma aplicação web full-stack de alto desempenho focada na automação acadêmica, administrativa e de tesouraria. A estrutura de software foi projetada em camadas:

*   **Interface de Utilizador (Frontend):** Construído com **React e Tailwind CSS**, com animações sofisticadas via `motion` (Framer Motion) e iconografia baseada em `lucide-react`. O design segue princípios de alta fidelidade visual, com tipografia balanceada (Inter para corpo, JetBrains Mono para logs e códigos, display customizado para cabeçalhos) e contrastes meticulosos livres de poluição visual.
*   **Camada de Aplicação e Negócio:** Módulos isolados que representam as principais diretorias da instituição:
    *   *Admissões e Matrículas:* Captação, triagem de candidatos e validação de documentação.
    *   *Diretoria Geral:* Visibilidade estratégica de pautas de aproveitamento, aprovações, contratações e auditoria.
    *   *Acadêmico:* Gestão de cursos, classes, turmas, disciplinas, horários, calendários letivos e conselhos de notas.
    *   *Tesouraria e Financeiro:* Faturamento dinâmico, controlo de propinas com aplicação automática de multas por atraso e deduções por descontos estruturais.
    *   *Biblioteca:* Catálogo de acervo físico e digital com motor de controlo de empréstimos, devoluções e alertas.
    *   *Manutenção e Ativos:* Logística de infraestrutura física, rastreio de desgaste de equipamentos e tickets de correção.
    *   *Segurança e Auditoria:* Rastro digital inviolável (Audit Trail) gravando carimbos temporais, autoria, IP de origem e assinaturas baseadas em SHA-256 para cada alteração operacional.

---

## 2. Modelagem Relacional e Transacional (PostgreSQL)

O **PostgreSQL** serve como a fonte única da verdade (Single Source of Truth) para transações com propriedades **ACID** estritas. 

### Diagrama Entidade-Relacionamento e Tabelas (DDL Completo)

Abaixo está a estrutura física recomendada, com tipos de dados, chaves primárias (PK), chaves estrangeiras (FK), índices de desempenho (Indexes) e restrições de integridade.

#### Tabela 1: `users` (Gerenciamento de Credenciais e Perfis de Acesso)
Armazena a identidade centralizada dos utilizadores logados.
```sql
CREATE TYPE user_role AS ENUM ('STUDENT', 'TEACHER', 'CLERK', 'GENERAL_DIRECTOR', 'SYSADMIN');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    profile_image_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

#### Tabela 2: `courses` (Cursos Acadêmicos)
```sql
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL, -- Ex: LEI, MDCS
    duration_years INT NOT NULL DEFAULT 4,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### Tabela 3: `classes` (Turmas / Salas de Aula)
```sql
CREATE TABLE classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    code VARCHAR(50) UNIQUE NOT NULL, -- Ex: INF-3A-MANHA
    name VARCHAR(100) NOT NULL,
    grade_level VARCHAR(50) NOT NULL, -- Ex: 10º Ano, 3º Ano Universitário
    school_year VARCHAR(20) NOT NULL, -- Ex: 2024.1
    capacity INT NOT NULL DEFAULT 40,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_classes_course ON classes(course_id);
```

#### Tabela 4: `students` (Perfil do Educando)
Estende as informações do utilizador com biografia escolar e estado acadêmico.
```sql
CREATE TYPE student_status AS ENUM ('ACTIVE', 'SUSPENDED', 'INACTIVE', 'GRADUATED');

CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    registry_number VARCHAR(100) UNIQUE NOT NULL, -- Número de Matrícula Única
    current_class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
    birth_date DATE NOT NULL,
    phone_number VARCHAR(30),
    status student_status NOT NULL DEFAULT 'ACTIVE',
    enrollment_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_students_registry ON students(registry_number);
CREATE INDEX idx_students_class ON students(current_class_id);
```

#### Tabela 5: `staff` (Corpo Docente e Administrativo)
```sql
CREATE TABLE staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    employee_code VARCHAR(100) UNIQUE NOT NULL,
    role_title VARCHAR(150) NOT NULL, -- Ex: Diretor Tecnológico, Professor Adjunto
    base_salary NUMERIC(15, 2) NOT NULL,
    admission_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### Tabela 6: `subjects` (Disciplinas Acadêmicas)
```sql
CREATE TABLE subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL, -- Ex: LPROG-1
    weekly_hours INT NOT NULL DEFAULT 4,
    syllabus TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

#### Tabela 7: `grades` (Histórico de Aproveitamento e Notas)
Armazena as avaliações trimestrais/semestrais para pautas integradas.
```sql
CREATE TYPE grade_result AS ENUM ('APPROVED', 'EXAM', 'REPROVED');

CREATE TABLE grades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
    class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
    quarter_1 NUMERIC(4, 2) DEFAULT 0.00 CHECK (quarter_1 >= 0.00 AND quarter_1 <= 20.00),
    quarter_2 NUMERIC(4, 2) DEFAULT 0.00 CHECK (quarter_2 >= 0.00 AND quarter_2 <= 20.00),
    quarter_3 NUMERIC(4, 2) DEFAULT 0.00 CHECK (quarter_3 >= 0.00 AND quarter_3 <= 20.00),
    final_exam NUMERIC(4, 2) DEFAULT 0.00 CHECK (final_exam >= 0.00 AND final_exam <= 20.00),
    calculated_average NUMERIC(4, 2) DEFAULT 0.00,
    result grade_result NOT NULL DEFAULT 'REPROVED',
    recorded_by UUID REFERENCES staff(id),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_student_subject_grade ON grades(student_id, subject_id, class_id);
CREATE INDEX idx_grades_class ON grades(class_id);
```

#### Tabela 8: `finance_payments` (Controlo de Faturamento de Propinas e Propinas)
```sql
CREATE TYPE payment_status AS ENUM ('PENDING', 'PAID', 'OVERDUE', 'CANCELLED');

CREATE TABLE finance_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES students(id) ON DELETE RESTRICT,
    title VARCHAR(255) NOT NULL, -- Ex: Propina - Janeiro 2024
    month_reference INT NOT NULL CHECK (month_reference BETWEEN 1 AND 12),
    year_reference INT NOT NULL,
    base_amount NUMERIC(12, 2) NOT NULL,
    fine_applied NUMERIC(12, 2) DEFAULT 0.00,
    discount_applied NUMERIC(12, 2) DEFAULT 0.00,
    total_paid NUMERIC(12, 2) DEFAULT 0.00,
    due_date DATE NOT NULL,
    payment_date TIMESTAMP WITH TIME ZONE,
    invoice_number VARCHAR(100) UNIQUE,
    status payment_status NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_finance_student ON finance_payments(student_id);
CREATE INDEX idx_finance_status ON finance_payments(status);
CREATE INDEX idx_finance_dates ON finance_payments(due_date, payment_date);
```

#### Tabela 9: `library_loans` (Acervo e Empréstimo de Livros)
```sql
CREATE TYPE loan_status AS ENUM ('BORROWED', 'RETURNED', 'OVERDUE');

CREATE TABLE library_loans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    book_title VARCHAR(255) NOT NULL,
    book_barcode VARCHAR(100) NOT NULL,
    borrowed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expected_return_at TIMESTAMP WITH TIME ZONE NOT NULL,
    returned_at TIMESTAMP WITH TIME ZONE,
    status loan_status NOT NULL DEFAULT 'BORROWED'
);
```

#### Tabela 10: `audit_trail` (Logs Robustos de Segurança / Selo Audit)
Evidencia conformidade regulatória para modificações severas no sistema.
```sql
CREATE TABLE audit_trail (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    user_name_fallback VARCHAR(255) NOT NULL,
    user_role_fallback VARCHAR(50) NOT NULL,
    action_type VARCHAR(100) NOT NULL, -- Ex: UPDATE_GRADE, APPROVE_PAYMENT
    entity_target VARCHAR(100) NOT NULL, -- Nome da tabela ou estrutura afetada
    action_details TEXT NOT NULL, -- Histórico completo em formato string ou JSON
    ip_address VARCHAR(45) NOT NULL,
    sha256_hash CHARACTER(64) NOT NULL, -- Assinatura física do log para evitar adulterações
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_time ON audit_trail(created_at);
```

---

## 3. Banco de Dados Analítico (ClickHouse)

O **ClickHouse** é ideal para geração de relatórios de tesouraria de alta velocidade, estatísticas de aprovação escolar ao longo das décadas, previsão de evasão escolar (machine learning preditivo) e análise de gargalos em infraestrutura física.

Abaixo estão os esquemas e motores adequados no ClickHouse.

#### Tabela Analítica 1: `fact_student_grades_snapshots` (Histórico Decoupled de Notas)
Otimizado para detecção de tendências de notas, médias de classes instantâneas e médias geométricas de cursos.

```sql
CREATE TABLE analytics.fact_student_grades_snapshots (
    event_date Date,
    student_id UUID,
    course_id UUID,
    class_id UUID,
    subject_id UUID,
    teacher_id UUID,
    average_score Decimal(5, 2),
    highest_score Decimal(5, 2),
    submissions_on_time UInt8,
    submissions_late UInt8,
    active_minutes_on_lms UInt16
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(event_date)
ORDER BY (course_id, class_id, subject_id, student_id);
```

#### Tabela Analítica 2: `fact_financial_transactions` (Cubo de Rentabilidade e Inadimplência)
Análise de tesouraria, velocidade de recebimentos, previsão de fluxo de caixa futuro e impacto financeiro das multas regulatórias.

```sql
CREATE TABLE analytics.fact_financial_transactions (
    transaction_time DateTime,
    payment_id UUID,
    student_id UUID,
    course_id UUID,
    month_reference UInt8,
    year_reference UInt16,
    base_amount Decimal128(2),
    fine_applied Decimal128(2),
    discount_applied Decimal128(2),
    total_paid Decimal128(2),
    days_overdue UInt32,
    payment_channel LowCardinality(String), -- Ex: Multicaixa, Transferência, Depósito
    clerk_id UUID
) ENGINE = MergeTree()
PARTITION BY toYear(transaction_time)
ORDER BY (course_id, payment_channel, student_id);
```

#### Tabela Analítica 3: `attendance_and_interaction_log` (Sinais Operacionais Prévios à Desistência)
Rastreamento diário de presença física e engajamento para alimentar modelos preditivos de deserção escolar.

```sql
CREATE TABLE analytics.attendance_and_interaction_log (
    timestamp DateTime,
    student_id UUID,
    class_id UUID,
    status Enum8('ABSENT' = 0, 'PRESENT' = 1, 'LATE' = 2, 'JUSTIFIED' = 3),
    arrival_delay_seconds UInt32,
    participated_in_extra_activity UInt8 -- 0 ou 1
) ENGINE = ReplacingMergeTree(timestamp)
PARTITION BY toYYYYMMDD(timestamp)
ORDER BY (class_id, student_id);
```

---

## 4. Banco de Dados Baseado em Grafos (Graph Database)

Os bancos de dados relacionais e em colunas falham em calcular de forma otimizada redes de recomendação pedagógica, graus de parentesco complexos e cadeias de pré-requisitos. O modelo de Grafos desempenha esse papel resolvendo caminhos mais curtos com rapidez.

### Estrutura de Vértices (Nodes / Nós) e Arestas (Edges / Conexões)

```
                       [ Encarregado ] (Parent)
                              |
                              |  - [:PARENT_OF { degree: 'Father' }]
                              v
   [ Disciplina (A) ] ---> [ Aluno ] ---- [:ENROLLED_IN] ----> [ Turma/Classe ]
          |                   |
          | - [:REQUIRES]      |  - [:ATTENDS_LECTURE { seat: 12 }]
          v                   v
   [ Disciplina (B) ] <--- [ Professor ] <--- [:REPORTS_TO] -- [ Diretor Geral ]
                         (TEACHES)
```

### Definições Físicas do Modelo de Grafos

#### Nós (Vertices / Labels)
1.  **Student (Aluno):** `{ id: 'uuid', name: 'string', enrollment_year: 2024 }`
2.  **Parent (Encarregado):** `{ id: 'uuid', name: 'string', document_id: 'string', work_phone: 'string' }`
3.  **Teacher (Professor):** `{ id: 'uuid', name: 'string', specialty: 'string' }`
4.  **Subject (Cadeira/Disciplina):** `{ code: 'string', name: 'string', credits: 6 }`
5.  **Classroom (Turma/Sala):** `{ id: 'uuid', section: 'A', shifts: 'Morning' }`
6.  **Director (Diretor Geral):** `{ id: 'uuid', name: 'string' }`

#### Arestas (Edges / Relationships / Propriedades)
1.  `[:PARENT_OF { authority_level: 'High', legal_guardian: true }]` (Conecta Parent a Student)
2.  `[:ENROLLED_IN { status: 'ACTIVE', year: 2024 }]` (Conecta Student a Classroom)
3.  `[:TEACHES { semester: '1º Semestre', workload_hours: 80 }]` (Conecta Teacher a Subject)
4.  `[:REQUIRED_BY { minimum_grade_needed: 10 }]` (Conecta Subject a Subject - Modela a dependência de cadeiras / pré-requisitos)
5.  `[:COMPLETED_SUBJECT { grade_obtained: 15.4, school_year: 2023 }]` (Conecta Student a Subject)
6.  `[:INTERFLOWS_SIBLINGS]` (Conecta dois Alunos, traçando relações familiares para descontos automáticos de coparentalidade na Tesouraria)

### Exemplo de Consulta de Rastreamento Pedagógico (Neo4j Cypher)

Para encontrar qual é o encarregado de educação de qualquer aluno que obteve nota reprovativa inferior a 10 valores em uma disciplina que tem como pré-requisito a cadeira de "Lógica de Programação":

```cypher
MATCH (p:Parent)-[:PARENT_OF]->(s:Student)-[c:COMPLETED_SUBJECT]->(sub:Subject)
MATCH (sub)-[:REQUIRED_BY]->(prereq:Subject { name: "Lógica de Programação" })
WHERE c.grade_obtained < 10.0
RETURN p.name AS Encarregado, p.work_phone AS Telefone, s.name AS Aluno, sub.name AS Disciplina, c.grade_obtained AS Nota;
```

---

## 5. Arquitetura de Sincronização (Pipeline de Dados)

Os três sistemas de banco de dados interagem de maneira complementar:

```
[ Frontend: React - SGE ]
         |
         | (Escritas operacionais rápidas: ACID)
         v
  [(1) PostgreSQL (Prod)]
         |
         | (Sincronização agendada / CDC - Debezium + Kafka)
         |-------------------------------------------------------|
         v                                                       v
  [(2) ClickHouse (Analítico)]                            [(3) Graph DB (Relacional)]
  - Relatórios de Tesouraria em Milissegundos             - Mapeamento Familiar complexo
  - Inteligência Artificial Preditiva de Notas            - Requisitos de Matérias/Grade
  - Estatísticas Trimestrais de Turmas                   - Relações Hierárquicas
```

1.  **CDC (Change Data Capture):** Cada inserção de pagamento de propina ou alteração de nota no PostgreSQL dispara uma mensagem assíncrona.
2.  **Analytical Ingestion:** ClickHouse lê os logs de transação e compacta os dados para queries colunares massivas sem impactar as buscas operacionais cotidianas nos terminais das Secretarias.
3.  **Graph Ingestion:** Atualizações familiares e novas matrículas são indexadas como vértices para controle de redundância, descontos por irmão matriculado e verificação imediata de conformidade acadêmica curricular.
