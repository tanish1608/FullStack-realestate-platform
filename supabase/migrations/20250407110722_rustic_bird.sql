/*
  # Real Estate Database Schema Update

  1. Tables
    - `properties`: Core property information
    - `property_images`: Property image storage
  
  2. Security
    - RLS enabled on all tables
    - Policies for public access and owner management
    
  3. Data
    - Demo properties in Bangalore
    - Sample images for each property
*/

-- Create properties table if it doesn't exist
CREATE TABLE IF NOT EXISTS properties (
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
  listing_type text NOT NULL,
  status text NOT NULL DEFAULT 'available',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  owner_id uuid REFERENCES auth.users(id)
);

-- Create property_images table
CREATE TABLE IF NOT EXISTS property_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  url text NOT NULL,
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;

-- Create policies if they don't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'properties' 
    AND policyname = 'Public properties are viewable by everyone'
  ) THEN
    CREATE POLICY "Public properties are viewable by everyone"
      ON properties
      FOR SELECT
      TO public
      USING (status = 'available');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'properties' 
    AND policyname = 'Users can insert their own properties'
  ) THEN
    CREATE POLICY "Users can insert their own properties"
      ON properties
      FOR INSERT
      TO public
      WITH CHECK (auth.uid() = owner_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'properties' 
    AND policyname = 'Users can update their own properties'
  ) THEN
    CREATE POLICY "Users can update their own properties"
      ON properties
      FOR UPDATE
      TO public
      USING (auth.uid() = owner_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'property_images' 
    AND policyname = 'Property images are viewable by everyone'
  ) THEN
    CREATE POLICY "Property images are viewable by everyone"
      ON property_images
      FOR SELECT
      TO public
      USING (true);
  END IF;
END $$;

-- Insert demo properties in Bangalore
INSERT INTO properties (
  title, description, property_type, price, bedrooms, bathrooms, area_sqft,
  address, city, state, zip_code, latitude, longitude, listing_type, status
) VALUES
  (
    'Luxury Apartment in Indiranagar',
    'Modern 3BHK apartment with premium amenities and great connectivity',
    'Apartment',
    15000000,
    3,
    3,
    1800,
    '100 Feet Road, Indiranagar',
    'Bangalore',
    'Karnataka',
    '560038',
    12.9719,
    77.6412,
    'Sale',
    'available'
  ),
  (
    'Premium Villa in Whitefield',
    'Spacious 4BHK villa in gated community with modern amenities',
    'Villa',
    35000000,
    4,
    4.5,
    3200,
    'Prestige Ozone, Whitefield',
    'Bangalore',
    'Karnataka',
    '560066',
    12.9698,
    77.7500,
    'Sale',
    'available'
  ),
  (
    'Modern Apartment in Koramangala',
    'Well-designed 2BHK apartment near tech parks',
    'Apartment',
    12000000,
    2,
    2,
    1200,
    '80 Feet Road, Koramangala',
    'Bangalore',
    'Karnataka',
    '560034',
    12.9352,
    77.6245,
    'Sale',
    'available'
  ),
  (
    'Penthouse in JP Nagar',
    'Luxurious 4BHK penthouse with city views',
    'Apartment',
    45000000,
    4,
    4,
    3500,
    'Brigade Woods, JP Nagar',
    'Bangalore',
    'Karnataka',
    '560078',
    12.9141,
    77.5890,
    'Sale',
    'available'
  ),
  (
    'Commercial Space in MG Road',
    'Prime commercial property in central business district',
    'Commercial',
    80000000,
    null,
    2,
    5000,
    'MG Road',
    'Bangalore',
    'Karnataka',
    '560001',
    12.9756,
    77.6097,
    'Sale',
    'available'
  );

-- Insert some property images
INSERT INTO property_images (property_id, url, is_primary) 
SELECT 
  id,
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80',
  true
FROM properties;