/*
  # Add storage policies for property images

  1. Changes
    - Enable RLS for storage bucket
    - Add policies for property image management
    - Allow public read access to property images

  2. Security
    - Allow authenticated users to upload images
    - Allow property owners to manage their images
    - Allow public to read property images
*/

-- Enable RLS for storage.objects (if not already enabled)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to upload files to property-images bucket
CREATE POLICY "Allow authenticated users to upload property images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'property-images'
  AND storage.extension(name) IN ('jpg', 'jpeg', 'png', 'gif', 'webp')
);

-- Allow property owners to manage their uploaded files
CREATE POLICY "Allow property owners to manage their images"
ON storage.objects
FOR ALL
TO authenticated
USING (
  bucket_id = 'property-images'
  AND split_part(name, '/', 1) IN (
    SELECT id::text 
    FROM properties 
    WHERE owner_id = auth.uid()
  )
);

-- Allow public to read property images
CREATE POLICY "Allow public to read property images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'property-images');