CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('STUDENT', 'TEACHER', 'CLERK', 'GENERAL_DIRECTOR', 'SYSADMIN');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'student_status') THEN
    CREATE TYPE student_status AS ENUM ('ACTIVE', 'SUSPENDED', 'INACTIVE', 'GRADUATED');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'grade_result') THEN
    CREATE TYPE grade_result AS ENUM ('APPROVED', 'EXAM', 'REPROVED');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_status') THEN
    CREATE TYPE payment_status AS ENUM ('PENDING', 'PAID', 'OVERDUE', 'CANCELLED');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'loan_status') THEN
    CREATE TYPE loan_status AS ENUM ('BORROWED', 'RETURNED', 'OVERDUE');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS users (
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

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  duration_years INT NOT NULL DEFAULT 4,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  code VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  grade_level VARCHAR(50) NOT NULL,
  school_year VARCHAR(20) NOT NULL,
  capacity INT NOT NULL DEFAULT 40,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_classes_course ON classes(course_id);

CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  registry_number VARCHAR(100) UNIQUE NOT NULL,
  current_class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  birth_date DATE NOT NULL,
  phone_number VARCHAR(30),
  status student_status NOT NULL DEFAULT 'ACTIVE',
  enrollment_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_students_registry ON students(registry_number);
CREATE INDEX IF NOT EXISTS idx_students_class ON students(current_class_id);

CREATE TABLE IF NOT EXISTS staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  employee_code VARCHAR(100) UNIQUE NOT NULL,
  role_title VARCHAR(150) NOT NULL,
  base_salary NUMERIC(15, 2) NOT NULL,
  admission_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  weekly_hours INT NOT NULL DEFAULT 4,
  syllabus TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS grades (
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

CREATE UNIQUE INDEX IF NOT EXISTS idx_student_subject_grade ON grades(student_id, subject_id, class_id);
CREATE INDEX IF NOT EXISTS idx_grades_class ON grades(class_id);

CREATE TABLE IF NOT EXISTS finance_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE RESTRICT,
  title VARCHAR(255) NOT NULL,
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

CREATE INDEX IF NOT EXISTS idx_finance_student ON finance_payments(student_id);
CREATE INDEX IF NOT EXISTS idx_finance_status ON finance_payments(status);
CREATE INDEX IF NOT EXISTS idx_finance_dates ON finance_payments(due_date, payment_date);

CREATE TABLE IF NOT EXISTS library_loans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  book_title VARCHAR(255) NOT NULL,
  book_barcode VARCHAR(100) NOT NULL,
  borrowed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  expected_return_at TIMESTAMP WITH TIME ZONE NOT NULL,
  returned_at TIMESTAMP WITH TIME ZONE,
  status loan_status NOT NULL DEFAULT 'BORROWED'
);

CREATE TABLE IF NOT EXISTS audit_trail (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  user_name_fallback VARCHAR(255) NOT NULL,
  user_role_fallback VARCHAR(50) NOT NULL,
  action_type VARCHAR(100) NOT NULL,
  entity_target VARCHAR(100) NOT NULL,
  action_details TEXT NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  sha256_hash CHARACTER(64) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_time ON audit_trail(created_at);
