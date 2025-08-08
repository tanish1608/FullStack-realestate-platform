/*
  # Create storage bucket for property images

  1. Storage Configuration
    - Creates a 'property-images' bucket for storing property images
    - Sets up public access for reading images
    - Enables authenticated users to upload images
  
  2. Security
    - Enables RLS policies for storage objects
    - Allows public read access to all files in the bucket
    - Allows authenticated users to upload image files
    - Restricts file types to images only
    - Allows users to delete their own uploads
*/

-- Create bucket for property images if it doesn't exist
insert into storage.buckets (id, name, public)
values ('property-images', 'property-images', true)
on conflict (id) do nothing;

-- Enable RLS
alter table storage.objects enable row level security;

-- Allow public read access to files
create policy "Public Access"
on storage.objects for select
using ( bucket_id = 'property-images' );

-- Allow authenticated users to upload files
create policy "Authenticated users can upload images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'property-images'
  and array_to_string(storage.foldername(name), '/') = 'property-images'
  and (
    storage.extension(name) in ('jpg', 'jpeg', 'png', 'gif', 'webp')
  )
);

-- Allow users to delete their own uploads
create policy "Users can delete own uploads"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'property-images'
  and auth.uid() = owner
);