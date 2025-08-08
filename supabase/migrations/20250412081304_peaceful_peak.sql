/*
  # Add property images RLS policies

  1. Changes
    - Add function to check property ownership
    - Add RLS policy for inserting property images
    - Add RLS policy for updating property images
    - Add RLS policy for deleting property images

  2. Security
    - Only property owners can insert/update/delete images for their properties
    - Everyone can view property images (existing policy)
*/

-- Function to check if a user owns a property
CREATE OR REPLACE FUNCTION public.is_property_owner(property_id UUID, user_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM properties
    WHERE id = property_id AND owner_id = user_id
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Policy for inserting property images
CREATE POLICY "Users can add images to their properties"
ON public.property_images
FOR INSERT
TO authenticated
WITH CHECK (
  is_property_owner(property_id, auth.uid())
);

-- Policy for updating property images
CREATE POLICY "Users can update images of their properties"
ON public.property_images
FOR UPDATE
TO authenticated
USING (
  is_property_owner(property_id, auth.uid())
)
WITH CHECK (
  is_property_owner(property_id, auth.uid())
);

-- Policy for deleting property images
CREATE POLICY "Users can delete images of their properties"
ON public.property_images
FOR DELETE
TO authenticated
USING (
  is_property_owner(property_id, auth.uid())
);