/*
  # Fix Properties RLS Policies

  1. Changes
    - Drop existing INSERT policy that's not working
    - Create new INSERT policy for authenticated users
    - Ensure authenticated users can only create properties where they are the owner
  
  2. Security
    - Enable RLS on properties table (in case it was disabled)
    - Add policy for authenticated users to insert their own properties
*/

-- Enable RLS
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Drop existing INSERT policy if it exists
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Users can create properties" ON properties;
EXCEPTION
  WHEN undefined_object THEN
    NULL;
END $$;

-- Create new INSERT policy
CREATE POLICY "Users can create properties"
ON properties
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = owner_id
);

-- Ensure SELECT policy exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'properties' 
    AND cmd = 'SELECT'
  ) THEN
    CREATE POLICY "Public properties are viewable by everyone"
    ON properties
    FOR SELECT
    USING (status = 'available');
  END IF;
END $$;