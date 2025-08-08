/*
  # Add INSERT policy for properties table
  
  1. Security Changes
    - Add policy to allow authenticated users to insert their own properties
    
  2. Notes
    - Policy ensures users can only create properties where they are the owner
    - Matches owner_id with authenticated user's ID
*/

CREATE POLICY "Users can create their own properties"
ON properties
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = owner_id);