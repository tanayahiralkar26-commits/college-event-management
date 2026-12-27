/*
# Add volunteers and club heads to events

1. Modified Tables
- `events`: adds `volunteers` (integer, default 0) — student volunteers assigned to the event — and `committee_heads` (integer, default 0) — organizing committee heads for the event. These power the hero stat cards (Volunteers, Club Heads).

2. Security
- No policy changes: existing RLS policies and table-level grants already cover the new columns.

3. Notes
- Existing seed rows get deterministic values derived from capacity and title so the hero cards show real numbers.
- Idempotent: columns are added with IF NOT EXISTS and values only set where currently 0.
*/

ALTER TABLE events ADD COLUMN IF NOT EXISTS volunteers integer NOT NULL DEFAULT 0;
ALTER TABLE events ADD COLUMN IF NOT EXISTS committee_heads integer NOT NULL DEFAULT 0;

UPDATE events
SET volunteers = GREATEST(4, capacity / 25),
    committee_heads = 2 + (length(title) % 3)
WHERE volunteers = 0;