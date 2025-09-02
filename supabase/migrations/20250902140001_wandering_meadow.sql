/*
  # Create events table

  1. New Tables
    - `events`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `description` (text, nullable)
      - `category` (text, not null)
      - `date` (timestamp, not null)
      - `location_lat` (double precision, not null)
      - `location_lng` (double precision, not null)
      - `location_name` (text, not null)
      - `creator_id` (uuid, foreign key to users)
      - `max_participants` (integer, default 10)
      - `created_at` (timestamp, default now)
      - `updated_at` (timestamp, default now)

  2. Security
    - Enable RLS on `events` table
    - Add policy for authenticated users to read all events
    - Add policy for users to create events
    - Add policy for creators to update their own events
    - Add policy for creators to delete their own events

  3. Indexes
    - Add index on creator_id for faster queries
    - Add index on date for timeline ordering
    - Add index on location for spatial queries
*/

-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL,
  date timestamptz NOT NULL,
  location_lat double precision NOT NULL,
  location_lng double precision NOT NULL,
  location_name text NOT NULL,
  creator_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  max_participants integer DEFAULT 10,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can read events"
  ON events
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create events"
  ON events
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update own events"
  ON events
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = creator_id);

CREATE POLICY "Creators can delete own events"
  ON events
  FOR DELETE
  TO authenticated
  USING (auth.uid() = creator_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS events_creator_id_idx ON events(creator_id);
CREATE INDEX IF NOT EXISTS events_date_idx ON events(date);
CREATE INDEX IF NOT EXISTS events_location_idx ON events(location_lat, location_lng);

-- Create trigger for updated_at
CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();