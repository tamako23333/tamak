CREATE TABLE IF NOT EXISTS records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  date TEXT NOT NULL,
  test_id TEXT,
  d_mm REAL NOT NULL,
  R_load_ohm REAL NOT NULL,
  U_in_V REAL NOT NULL,
  I_in_A REAL NOT NULL,
  U_out_V REAL NOT NULL,
  I_out_A REAL,
  P_in_W REAL,
  P_out_W REAL,
  eta REAL,
  repeat_no INTEGER DEFAULT 1,
  temp_C REAL,
  notes TEXT
);

CREATE INDEX IF NOT EXISTS idx_records_date ON records(date);
