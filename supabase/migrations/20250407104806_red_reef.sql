/*
  # Initial Schema for Real Estate Platform

  1. New Tables
    - properties
      - Basic property information
      - Location data
      - Pricing and availability
    - amenities
      - List of possible amenities
    - property_amenities
      - Junction table for property-amenity relationships
    - saved_searches
      - User saved search preferences
    - favorites
      - User favorited properties

  2. Security
    - Enable RLS on all tables
    - Policies for authenticated users
*/

-- Properties Table
CREATE TABLE properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  property_type text NOT NULL,
  price numeric NOT NULL,
  bedrooms integer,
  bathrooms numeric,
  area_sqft numeric,
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  zip_code text NOT NULL,
  latitude numeric NOT NULL,
  longitude numeric NOT NULL,
  listing_type text NOT NULL, -- 'sale' or 'rent'
  status text NOT NULL DEFAULT 'available',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  owner_id uuid REFERENCES auth.users(id)
);

-- Amenities Table
CREATE TABLE amenities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  icon text,
  created_at timestamptz DEFAULT now()
);

-- Property Amenities Junction Table
CREATE TABLE property_amenities (
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  amenity_id uuid REFERENCES amenities(id) ON DELETE CASCADE,
  PRIMARY KEY (property_id, amenity_id)
);

-- Saved Searches Table
CREATE TABLE saved_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  search_params jsonb NOT NULL,
  name text,
  created_at timestamptz DEFAULT now()
);

-- Favorites Table
CREATE TABLE favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, property_id)
);

-- Enable Row Level Security
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE amenities ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_amenities ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Public properties are viewable by everyone"
  ON properties FOR SELECT
  USING (status = 'available');

CREATE POLICY "Users can insert their own properties"
  ON properties FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own properties"
  ON properties FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Amenities are viewable by everyone"
  ON amenities FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Property amenities are viewable by everyone"
  ON property_amenities FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can manage their saved searches"
  ON saved_searches FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their favorites"
  ON favorites FOR ALL
  USING (auth.uid() = user_id);

-- Insert some initial amenities
INSERT INTO amenities (name, icon) VALUES
  ('Parking', 'car'),
  ('Swimming Pool', 'pool'),
  ('Gym', 'dumbbell'),
  ('Security', 'shield'),
  ('Air Conditioning', 'wind'),
  ('Furnished', 'sofa'),
  ('Pet Friendly', 'paw'),
  ('Garden', 'flower'),
  ('Elevator', 'elevator'),
  ('Balcony', 'home');