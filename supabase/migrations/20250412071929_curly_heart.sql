/*
  # Fix Properties Table RLS Policies

  1. Changes
    - Add INSERT policy for authenticated users to create properties
    - Ensure owner_id matches authenticated user's ID
  
  2. Security
    - Maintains existing RLS policies
    - Adds specific policy for property creation
    - Ensures users can only create properties they own
*/

-- Add INSERT policy for authenticated users
CREATE POLICY "Users can create properties they own" 
ON properties
FOR INSERT 
TO authenticated
WITH CHECK (
  auth.uid() = owner_id
);