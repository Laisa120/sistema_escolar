CREATE DATABASE IF NOT EXISTS analytics;

CREATE TABLE IF NOT EXISTS analytics.fact_student_grades_snapshots (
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

CREATE TABLE IF NOT EXISTS analytics.fact_financial_transactions (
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
  payment_channel LowCardinality(String),
  clerk_id UUID
) ENGINE = MergeTree()
PARTITION BY toYear(transaction_time)
ORDER BY (course_id, payment_channel, student_id);

CREATE TABLE IF NOT EXISTS analytics.attendance_and_interaction_log (
  timestamp DateTime,
  student_id UUID,
  class_id UUID,
  status Enum8('ABSENT' = 0, 'PRESENT' = 1, 'LATE' = 2, 'JUSTIFIED' = 3),
  arrival_delay_seconds UInt32,
  participated_in_extra_activity UInt8
) ENGINE = ReplacingMergeTree(timestamp)
PARTITION BY toYYYYMMDD(timestamp)
ORDER BY (class_id, student_id);
