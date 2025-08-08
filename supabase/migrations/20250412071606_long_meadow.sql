/*
  # Fix Properties RLS Policies

  1. Changes
    - Drop existing INSERT policies
    - Create new INSERT policy for authenticated users
    - Ensure proper owner_id validation
  
  2. Security
    - Enable RLS (already enabled)
    - Add policy for authenticated users to insert properties
    - Maintain existing SELECT and UPDATE policies
*/

-- Drop existing INSERT policies
DROP POLICY IF EXISTS "Users can create their own properties" ON properties;
DROP POLICY IF EXISTS "Users can insert their own properties" ON properties;

-- Create new INSERT policy for authenticated users
CREATE POLICY "Users can create properties" ON properties
  FOR INSERT 
  TO authenticated
  WITH CHECK (
    auth.uid() = owner_id
  );