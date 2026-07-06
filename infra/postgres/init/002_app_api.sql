CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS institutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  acronym VARCHAR(50),
  type VARCHAR(50) NOT NULL CHECK (type IN ('UNIVERSITY', 'HIGH_SCHOOL', 'PRIMARY')),
  nature VARCHAR(80),
  nif VARCHAR(30) UNIQUE,
  phone VARCHAR(50),
  email VARCHAR(255),
  address TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS app_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(80) NOT NULL,
  password_hash TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (institution_id, email, role)
);

CREATE TABLE IF NOT EXISTS app_entities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID REFERENCES institutions(id) ON DELETE CASCADE,
  kind VARCHAR(120) NOT NULL,
  data JSONB NOT NULL,
  sort_order INT NOT NULL DEFAULT 100,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_app_entities_kind ON app_entities(kind, sort_order, created_at);
CREATE INDEX IF NOT EXISTS idx_app_entities_data ON app_entities USING GIN(data);

INSERT INTO institutions (name, acronym, type, nature, nif, phone, email, address, metadata)
VALUES
  ('Universidade de Luanda', 'ULDA', 'UNIVERSITY', 'Privada', '500000001', '+244 923 000 001', 'geral@ulda.ao', 'Luanda, Angola', '{"themeColor":"#2563EB"}'),
  ('Complexo Médio Técnico de Luanda', 'CMTL', 'HIGH_SCHOOL', 'Privada', '500000002', '+244 923 000 002', 'geral@cmtl.ao', 'Luanda, Angola', '{"themeColor":"#2E7D32"}'),
  ('Colégio Primário Primeiros Passos', 'CPPP', 'PRIMARY', 'Privada', '500000003', '+244 923 000 003', 'geral@cppp.ao', 'Luanda, Angola', '{"themeColor":"#0D9488"}')
ON CONFLICT (nif) DO NOTHING;

INSERT INTO app_users (institution_id, name, email, role, password_hash)
SELECT id, 'Diretor Geral', 'diretor@edugestao.ao', 'DIRECTOR', crypt('admin12345', gen_salt('bf'))
FROM institutions
WHERE type = 'HIGH_SCHOOL'
ON CONFLICT DO NOTHING;

INSERT INTO app_entities (kind, sort_order, data)
VALUES
('dashboard_metrics', 1, '{"title":"Alunos Matriculados","value":"1.248","description":"+12% vs 2023","icon":"Users"}'),
('dashboard_metrics', 2, '{"title":"Total Professores","value":"84","icon":"Users2"}'),
('dashboard_metrics', 3, '{"title":"Total Funcionários","value":"32","icon":"Briefcase"}'),
('dashboard_metrics', 4, '{"title":"Total de Turmas","value":"48","icon":"School"}'),
('dashboard_metrics', 5, '{"title":"Total de Cursos","value":"12","icon":"GraduationCap"}'),
('chart_university', 1, '{"name":"Eng. Civil","students":450}'),
('chart_university', 2, '{"name":"Medicina","students":380}'),
('chart_university', 3, '{"name":"Direito","students":510}'),
('chart_university', 4, '{"name":"Informática","students":420}'),
('chart_university', 5, '{"name":"Economia","students":300}'),
('chart_school', 1, '{"name":"10ª Classe","students":220}'),
('chart_school', 2, '{"name":"11ª Classe","students":195}'),
('chart_school', 3, '{"name":"12ª Classe","students":180}'),
('chart_school', 4, '{"name":"9ª Classe","students":240}'),
('staff', 1, '{"name":"Maria Isabel","dept":"Secretaria","role":"Secretária","status":"Activo","email":"maria.isabel@edugestao.ao","phone":"+244 923 111 222","salary":"150.000","startDate":"2024-02-15"}'),
('staff', 2, '{"name":"José Manuel","dept":"Finanças","role":"Contabilista","status":"Activo","email":"jose.manuel@edugestao.ao","phone":"+244 912 333 444","salary":"320.000","startDate":"2023-08-10"}'),
('staff', 3, '{"name":"Carlos Pedro","dept":"Logística","role":"Monitor","status":"Férias","email":"carlos.pedro@edugestao.ao","phone":"+244 944 555 666","salary":"110.000","startDate":"2025-01-05"}'),
('teachers', 1, '{"name":"Manuel Ramos","subjects":"Matemática, Física","classes":"10A, 10B, 11A","load":"18h/semana","status":"Ativo","email":"manuel.ramos@edugestao.ao","phone":"+244 923 111 222","degree":"Mestrado"}'),
('teachers', 2, '{"name":"Ana Paula Sambo","subjects":"Língua Port., Inglês","classes":"7A, 8B, 9A","load":"22h/semana","status":"Ativo","email":"ana.sambo@edugestao.ao","phone":"+244 912 333 444","degree":"Licenciatura"}'),
('teachers', 3, '{"name":"Sílvio Bento","subjects":"Informática","classes":"10A, 11A, 12A","load":"16h/semana","status":"Ativo","email":"silvio.bento@edugestao.ao","phone":"+244 944 555 666","degree":"Licenciatura"}'),
('enrollments', 1, '{"name":"João Paulo Muanda","processNo":"2024001","course":"II Ciclo - Ciências","class":"10ª A","status":"Activo","color":"bg-green-100 text-green-700","birthDate":"2008-03-12","nationality":"Angolana","bi":"009823423LA045","guardian":"António Muanda","relation":"Pai","phone":"+244 923 000 000"}'),
('enrollments', 2, '{"name":"Maria Isabel Santos","processNo":"2024002","course":"II Ciclo - Artes","class":"11ª B","status":"Pendente","color":"bg-orange-100 text-orange-700","birthDate":"2007-06-05","nationality":"Angolana","bi":"009121422LA032","guardian":"Rita Santos","relation":"Mãe","phone":"+244 912 111 222"}'),
('enrollments', 3, '{"name":"Alberto Silva","processNo":"2024003","course":"Ensino Primário","class":"5ª C","status":"Activo","color":"bg-green-100 text-green-700","birthDate":"2012-08-23","nationality":"Angolana","bi":"008123123LA002","guardian":"Carlos Silva","relation":"Pai","phone":"+244 944 555 666"}'),
('approvals', 1, '{"title":"Aprovação de Compra: 20 Laptops Lab","dept":"Compras / TI","val":"12.4M Kz","type":"Equipamento","urgency":"Alta","status":"Pendente","requester":"Prof. Amílcar Silva","date":"25 Mai 2026","description":"Aquisição de laptops para renovação do laboratório de informática.","comments":"Cotação realizada com três fornecedores.","documents":["cotacao_laptops_pcnet.pdf","relatorio_necessidade_lab.pdf"]}'),
('approvals', 2, '{"title":"Candidatura de Bolsa: Mérito Académico","dept":"Acção Social","val":"100% Isenção","type":"Bolsa","urgency":"Média","status":"Pendente","requester":"Dra. Sofia Mendes","date":"23 Mai 2026","description":"Isenção integral para alunos destacados.","comments":"Candidatos cumprem os critérios internos.","documents":["pauta_notas_bolseiros.pdf"]}'),
('audit_logs', 1, '{"user":"Admin: Director Geral","role":"Administrador","action":"Alteração de Permissões","type":"Sistema","entity":"Usuário: Prof. Arlindo","time":"04/05/2024 13:45:22","ip":"197.83.2.14","color":"text-blue-500","severity":"ALTA"}'),
('audit_logs', 2, '{"user":"Dra. Maria Isabel","role":"Direcção Financeira","action":"Validação de Isenção","type":"Financeiro","entity":"Processo #FA-2024-124","time":"04/05/2024 13:15:08","ip":"197.83.5.10","color":"text-green-500","severity":"MÉDIA"}'),
('communications', 1, '{"title":"Suspensão de Aulas - Feriado","public":"Toda a Comunidade","time":"Hoje, 09:30","status":"Entregue","type":"Aviso","content":"Informamos que não haverá aulas na próxima sexta-feira devido ao feriado nacional.","via":["Sistema","E-mail"]}'),
('general_chats', 1, '{"id":"gc1","name":"Turma 10ª A","msg":"Aviso sobre prova amanhã...","time":"10:45","unread":true,"messages":[{"sender":"Sistema","text":"Aviso enviado com sucesso.","time":"10:45"}]}'),
('teacher_chats', 1, '{"id":"C1","name":"Turma 10ª A - Geral","type":"Turma","lastMsg":"Professor, quando será o próximo teste?","time":"09:45","unread":3,"avatar":"Users2","messages":[{"sender":"Estudante","text":"Professor, quando será o próximo teste?","time":"09:45"}]}'),
('guardian_chats', 1, '{"id":"1","name":"Prof. António Pedro (Matemática)","type":"TEACHER","lastMsg":"O Carlos teve um excelente desempenho no teste.","time":"10:30","unread":1,"avatar":"User","messages":[{"sender":"Prof. António","text":"O Carlos teve um excelente desempenho no teste.","time":"10:30"}]}'),
('library_books', 1, '{"title":"Cálculo Diferencial e Integral","author":"James Stewart","subject":"Matemática","type":"Livro Físico","isbn":"978-8522112586","status":"Disponível","returnDate":null,"color":"text-green-600 border-green-100 bg-green-50","year":"2013","copies":5,"description":"Livro clássico de Cálculo Diferencial e Integral com aplicações."}'),
('library_books', 2, '{"title":"Física para Cientistas e Engenheiros","author":"Tipler & Mosca","subject":"Física","type":"Livro Físico","isbn":"978-8521631521","status":"Indisponível","returnDate":"15 Mai 2026","color":"text-red-600 border-red-100 bg-red-50","year":"2009","copies":0,"description":"Conceitos fundamentais da física clássica e moderna."}'),
('infrastructure_areas', 1, '{"title":"Salas de Aula","total":42,"sub":"3 em manutenção","icon":"School","color":"text-blue-500","bg":"bg-blue-50","details":"Salas distribuídas nos blocos A e B.","items":["Sala A1 - Bloco A","Sala A2 - Bloco A","Sala A3 - Bloco A (Manutenção)"]}'),
('infrastructure_areas', 2, '{"title":"Laboratórios","total":6,"sub":"TI, Química, Física","icon":"Box","color":"text-emerald-500","bg":"bg-emerald-50","details":"Laboratórios especializados para aulas práticas.","items":["Laboratório de Informática 1","Laboratório de Química","Laboratório de Física"]}'),
('maintenance_logs', 1, '{"item":"Ar Condicionado - Sala 12","issue":"Não refrigera","date":"Hoje, 09:12","status":"Em reparo","priority":"Alta"}'),
('maintenance_logs', 2, '{"item":"Projetor - Lab Informática","issue":"Lâmpada fundida","date":"Ontem","status":"Pendente","priority":"Média"}'),
('academic_modules', 1, '{"title":"Cursos","count":"12 Activos","icon":"GraduationCap","color":"text-blue-500","bg":"bg-blue-50"}'),
('academic_modules', 2, '{"title":"Classes","count":"13 Níveis","icon":"School","color":"text-primary-green","bg":"bg-green-50"}'),
('academic_modules', 3, '{"title":"Turmas","count":"48 Grupos","icon":"Users","color":"text-orange-500","bg":"bg-orange-50"}'),
('academic_field_lists', 1, '{"Cursos":[{"id":"1","name":"Engenharia Informática","code":"ENG-INF","qty":"120 alunos","details":"Turno Diurno • Duração: 5 anos"}],"Classes":[{"id":"1","name":"10ª Classe","code":"CL-10","qty":"400 alunos","details":"Ensino Geral Secundário"}],"Turmas":[{"id":"1","name":"Informática A - Manhã","code":"INF-A-M","qty":"35 alunos","details":"Sala 12 • Coord: Prof. João"}],"Disciplinas":[{"id":"1","name":"Matemática Discreta","code":"MAT-DIS","qty":"60 horas","details":"Área Científica de Informática"}],"Calendário Escolar":[{"id":"1","name":"1º Semestre 2024","code":"CAL-2024-1","qty":"Ativo","details":"Início: Fevereiro • Término: Junho"}],"Horários":[{"id":"1","name":"Horário Geral - Turno Manhã","code":"HOR-M","qty":"Válido","details":"07h30 às 12h45 • Segunda a Sexta"}]}')
ON CONFLICT DO NOTHING;
