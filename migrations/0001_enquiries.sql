-- Cloudflare D1 - v0.4 pre-sales enquiries; NO payment data, NO confirmed bookings.
-- New database only; do not execute blindly on an existing v0.3 database.
CREATE TABLE IF NOT EXISTS enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  product_kind TEXT NOT NULL CHECK(product_kind IN ('pdf_package','research_reference')),
  tour_slug TEXT NOT NULL,
  hotel_tier TEXT CHECK(hotel_tier IN ('economic','comfort','high')),
  adults INTEGER NOT NULL CHECK(adults BETWEEN 1 AND 8),
  single_rooms INTEGER,
  travel_date TEXT NOT NULL,
  name TEXT NOT NULL,
  contact_email TEXT,
  contact_phone TEXT,
  notes TEXT NOT NULL DEFAULT '',
  indicative_total_usd INTEGER,
  locale TEXT NOT NULL DEFAULT 'tr',
  privacy_version TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK(status IN ('pending_review','contacted','quoted','closed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_enquiries_status_created ON enquiries(status,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_reference ON enquiries(reference);
