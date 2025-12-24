users (
  id INTEGER PRIMARY KEY,
  name TEXT,
  email TEXT,
  password TEXT,
  role TEXT
)

reports (
  id INTEGER PRIMARY KEY,
  user_id INTEGER,
  report_type TEXT,
  report_date TEXT,
  file_path TEXT
)

vitals (
  id INTEGER PRIMARY KEY,
  user_id INTEGER,
  vital_type TEXT,
  value TEXT,
  recorded_at TEXT
)

shared_reports (
  id INTEGER PRIMARY KEY,
  report_id INTEGER,
  shared_with INTEGER
)
