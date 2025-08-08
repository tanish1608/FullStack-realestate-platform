/*
  # Fix properties policy for authenticated users

  1. Changes
    - Add policy for authenticated users to insert their own properties
    - Check if policy exists before creating
    
  2. Security
    - Policy ensures users can only insert properties where they are the owner
    - Maintains existing RLS policies
*/

DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'properties' 
    AND policyname = 'Users can insert their own properties'
  ) THEN
    CREATE POLICY "Users can insert their own properties"
      ON properties
      FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = owner_id);
  END IF;
END $$;