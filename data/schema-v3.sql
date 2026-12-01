-- Cloudflare D1: draft enquiry storage (not payment records)
CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  tour_slug TEXT NOT NULL,
  hotel_tier TEXT NOT NULL CHECK (hotel_tier IN ('economic','comfort','high')),
  adults INTEGER NOT NULL,
  single_rooms INTEGER,
  travel_date TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  notes TEXT,
  indicative_total_usd INTEGER,
  status TEXT NOT NULL DEFAULT 'pending_review',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_enquiries_status_created ON enquiries(status,created_at);
