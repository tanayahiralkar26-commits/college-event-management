/*
# Create college event management schema

1. New Tables
- `events`: college events with title, description, category (Technical, Cultural, Sports, Workshop, Seminar), venue, event_date, capacity, status (upcoming/completed/cancelled).
- `registrations`: student registrations linked to an event, with student name, email, department.
- `activities`: recent activity feed entries (event created, new registration, event updated) with a type and description.

2. Security
- Enable RLS on all three tables.
- This is a single-tenant, no-sign-in app, so policies allow `anon` + `authenticated` full CRUD (data is intentionally shared/public).
- Grant SELECT/INSERT/UPDATE/DELETE on all tables to `anon` and `authenticated`.

3. Notes
- Seed data included: sample events across categories and dates (past + future), registrations spread across the last 6 months for the analytics chart, and activity feed entries.
*/

CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Technical',
  venue text NOT NULL DEFAULT 'Main Campus',
  event_date timestamptz NOT NULL,
  capacity integer NOT NULL DEFAULT 100,
  status text NOT NULL DEFAULT 'upcoming',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  student_name text NOT NULL,
  student_email text NOT NULL,
  department text NOT NULL DEFAULT 'CSE',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL DEFAULT 'registration',
  description text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_registrations_event ON registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_registrations_created ON registrations(created_at);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON events TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON registrations TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON activities TO anon, authenticated;

DROP POLICY IF EXISTS "public_read_events" ON events;
CREATE POLICY "public_read_events" ON events FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_events" ON events;
CREATE POLICY "public_insert_events" ON events FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_events" ON events;
CREATE POLICY "public_update_events" ON events FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_events" ON events;
CREATE POLICY "public_delete_events" ON events FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_registrations" ON registrations;
CREATE POLICY "public_read_registrations" ON registrations FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_registrations" ON registrations;
CREATE POLICY "public_insert_registrations" ON registrations FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_registrations" ON registrations;
CREATE POLICY "public_update_registrations" ON registrations FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_registrations" ON registrations;
CREATE POLICY "public_delete_registrations" ON registrations FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_activities" ON activities;
CREATE POLICY "public_read_activities" ON activities FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_activities" ON activities;
CREATE POLICY "public_insert_activities" ON activities FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_activities" ON activities;
CREATE POLICY "public_update_activities" ON activities FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_activities" ON activities;
CREATE POLICY "public_delete_activities" ON activities FOR DELETE TO anon, authenticated USING (true);

-- Seed events (relative to now so the dashboard always has upcoming + past events)
INSERT INTO events (title, description, category, venue, event_date, capacity, status)
SELECT * FROM (VALUES
  ('TechFest 2026', 'Annual technology festival with hackathons, robotics contests and startup expo.', 'Technical', 'Main Auditorium', now() + interval '5 days', 500, 'upcoming'),
  ('Cultural Night: Rhythm', 'Music, dance and drama performances by student clubs.', 'Cultural', 'Open Air Theatre', now() + interval '12 days', 800, 'upcoming'),
  ('AI & ML Workshop', 'Hands-on workshop on deep learning fundamentals and model deployment.', 'Workshop', 'CS Lab Block', now() + interval '3 days', 120, 'upcoming'),
  ('Inter-College Sports Meet', 'Athletics, cricket, basketball and badminton tournaments.', 'Sports', 'Sports Complex', now() + interval '20 days', 600, 'upcoming'),
  ('Research Seminar: Quantum Computing', 'Guest lecture series on quantum algorithms and industry applications.', 'Seminar', 'Seminar Hall B', now() + interval '8 days', 150, 'upcoming'),
  ('Startup Pitch Day', 'Student startups pitch to a panel of investors and alumni.', 'Technical', 'Innovation Hub', now() + interval '15 days', 200, 'upcoming'),
  ('Freshers'' Welcome', 'Welcome ceremony and talent showcase for the new batch.', 'Cultural', 'Main Auditorium', now() + interval '25 days', 900, 'upcoming'),
  ('Hackathon: CodeSprint', '24-hour hackathon across web, AI and IoT tracks.', 'Technical', 'CS Lab Block', now() - interval '20 days', 300, 'completed'),
  ('Annual Sports Day', 'Track and field events with inter-department championships.', 'Sports', 'Sports Complex', now() - interval '45 days', 700, 'completed'),
  ('Placement Readiness Seminar', 'Resume building, aptitude prep and mock interviews.', 'Seminar', 'Seminar Hall A', now() - interval '10 days', 180, 'completed'),
  ('Design Thinking Workshop', 'Product design sprint with industry mentors.', 'Workshop', 'Innovation Hub', now() - interval '60 days', 90, 'completed'),
  ('Spring Cultural Fest', 'Three-day fest with concerts, food stalls and art exhibitions.', 'Cultural', 'Campus Grounds', now() - interval '90 days', 1200, 'completed')
) AS seed(title, description, category, venue, event_date, capacity, status)
WHERE NOT EXISTS (SELECT 1 FROM events);

-- Seed registrations spread across the last 6 months for the analytics chart
DO $$
DECLARE
  ev RECORD;
  names text[] := ARRAY['Aarav Sharma','Diya Patel','Rohan Mehta','Ananya Iyer','Karthik Reddy','Sneha Nair','Vikram Singh','Priya Das','Arjun Kapoor','Meera Joshi','Rahul Verma','Ishita Rao','Aditya Kumar','Neha Gupta','Siddharth Menon','Kavya pillai','Tanvi Shah','Nikhil Bose','Riya Malhotra','Dev Patel','Sara Khan','Manish Tiwari','Pooja Hegde','Yash Agarwal'];
  depts text[] := ARRAY['CSE','ECE','Mechanical','Civil','IT','MBA'];
  i int;
  n int;
  offset_days int;
BEGIN
  IF (SELECT count(*) FROM registrations) = 0 THEN
    FOR ev IN SELECT id, event_date FROM events LOOP
      n := 8 + floor(random() * 18)::int;
      FOR i IN 1..n LOOP
        offset_days := (10 + floor(random() * 80))::int;
        INSERT INTO registrations (event_id, student_name, student_email, department, created_at)
        VALUES (
          ev.id,
          names[1 + floor(random() * array_length(names,1))::int] || ' ' || i,
          'student' || floor(random()*9000+1000)::text || '@college.edu',
          depts[1 + floor(random() * array_length(depts,1))::int],
          ev.event_date - (offset_days || ' days')::interval
        );
      END LOOP;
    END LOOP;
  END IF;
END $$;

-- Seed activity feed
INSERT INTO activities (type, description, created_at)
SELECT * FROM (VALUES
  ('event', 'New event "TechFest 2026" published with 500 seats', now() - interval '2 hours'),
  ('registration', 'Diya Patel registered for AI & ML Workshop', now() - interval '5 hours'),
  ('registration', 'Rohan Mehta registered for TechFest 2026', now() - interval '9 hours'),
  ('event', 'Venue updated for Cultural Night: Rhythm to Open Air Theatre', now() - interval '1 day'),
  ('registration', 'Ananya Iyer registered for Inter-College Sports Meet', now() - interval '1 day 3 hours'),
  ('event', 'New event "Freshers'' Welcome" announced', now() - interval '2 days'),
  ('registration', '18 new registrations for Hackathon: CodeSprint in the last 24h', now() - interval '2 days 6 hours'),
  ('event', 'Research Seminar: Quantum Computing speaker confirmed', now() - interval '3 days'),
  ('registration', 'Kavya pillai registered for Startup Pitch Day', now() - interval '4 days'),
  ('event', 'Placement Readiness Seminar completed with 165 attendees', now() - interval '6 days')
) AS seed(type, description, created_at)
WHERE NOT EXISTS (SELECT 1 FROM activities);