import { supabase } from './supabase';

const API_URL = 'http://localhost:5000/api';

export const fetchProperties = async (
  viewState: { latitude: number; longitude: number; zoom: number },
  searchQuery: string,
  filters: any
) => {
  try {
    // Calculate the visible map bounds based on zoom level
    const radiusKm = Math.max(20 - Number(viewState.zoom), 1) * 10;
    const degLatKm = 110.574;
    const degLonKm = 111.320 * Math.cos(Number(viewState.latitude) * (Math.PI / 180));
    
    const deltaLat = radiusKm / degLatKm;
    const deltaLon = radiusKm / degLonKm;

    // First fetch properties within the visible bounds
    let query = supabase
      .from('properties')
      .select('*')
      .eq('status', 'available')
      .gte('latitude', viewState.latitude - deltaLat)
      .lte('latitude', viewState.latitude + deltaLat)
      .gte('longitude', viewState.longitude - deltaLon)
      .lte('longitude', viewState.longitude + deltaLon);

    // Add search filter if provided
    if (searchQuery) {
      query = query.or(`city.ilike.%${searchQuery}%,address.ilike.%${searchQuery}%`);
    }

    // Add price range filter
    if (filters.priceRange[0] > 0) {
      query = query.gte('price', filters.priceRange[0]);
    }
    if (filters.priceRange[1] > 0) {
      query = query.lte('price', filters.priceRange[1]);
    }

    // Add property type filter
    if (filters.propertyType.length > 0) {
      query = query.in('property_type', filters.propertyType);
    }

    // Add bedrooms filter
    if (filters.bedrooms) {
      query = query.gte('bedrooms', filters.bedrooms);
    }

    // Add bathrooms filter
    if (filters.bathrooms) {
      query = query.gte('bathrooms', filters.bathrooms);
    }

    // Add area filter
    if (filters.minArea) {
      query = query.gte('area_sqft', filters.minArea);
    }

    const { data: properties, error: propertiesError } = await query;

    if (propertiesError) throw propertiesError;

    // Then fetch images for the filtered properties
    const { data: images, error: imagesError } = await supabase
      .from('property_images')
      .select('*')
      .in('property_id', properties.map(p => p.id));

    if (imagesError) throw imagesError;

    // Combine properties with their images
    const propertiesWithImages = properties.map(property => ({
      ...property,
      images: images.filter(img => img.property_id === property.id)
    }));
    
    return {
      properties: propertiesWithImages,
      total: propertiesWithImages.length
    };
  } catch (error) {
    console.error('Error fetching properties:', error);
    throw error;
  }
};

export const fetchProperty = async (id: string) => {
  try {
    // Fetch property details
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('*')
      .eq('id', id)
      .single();

    if (propertyError) throw propertyError;

    // Fetch property images
    const { data: images, error: imagesError } = await supabase
      .from('property_images')
      .select('*')
      .eq('property_id', id);

    if (imagesError) throw imagesError;

    return {
      ...property,
      images: images || []
    };
  } catch (error) {
    console.error('Error fetching property:', error);
    throw error;
  }
};

export const createProperty = async (propertyData: any, images: File[]) => {
  try {
    // Get the current session from Supabase
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session) {
      throw new Error('Could not retrieve session: ' + sessionError?.message);
    }

    // First create the property
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .insert([{ ...propertyData, owner_id: session.user.id }])
      .select()
      .single();

    if (propertyError) throw propertyError;

    // Then upload images if any
    if (images.length > 0) {
      const imageUploads = await Promise.all(
        images.map(async (file, index) => {
          const fileExt = file.name.split('.').pop();
          const fileName = `${property.id}/${Date.now()}-${index}.${fileExt}`;

          const { error: uploadError, data } = await supabase.storage
            .from('property-images')
            .upload(fileName, file);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('property-images')
            .getPublicUrl(fileName);

          return supabase
            .from('property_images')
            .insert({
              property_id: property.id,
              url: publicUrl,
              is_primary: index === 0
            });
        })
      );

      // Check for any upload errors
      const uploadError = imageUploads.find(result => result.error);
      if (uploadError) throw uploadError.error;
    }

    // Fetch the property again with images
    return await fetchProperty(property.id);
  } catch (error) {
    console.error('Error creating property:', error);
    throw error;
  }
};

export const updateProperty = async (id: string, propertyData: any, newImages?: File[]) => {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session) {
      throw new Error('Could not retrieve session: ' + sessionError?.message);
    }

    // Update property details
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .update(propertyData)
      .eq('id', id)
      .select()
      .single();

    if (propertyError) throw propertyError;

    // Upload new images if any
    if (newImages?.length) {
      const imageUploads = await Promise.all(
        newImages.map(async (file, index) => {
          const fileExt = file.name.split('.').pop();
          const fileName = `${property.id}/${Date.now()}-${index}.${fileExt}`;

          const { error: uploadError, data } = await supabase.storage
            .from('property-images')
            .upload(fileName, file);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('property-images')
            .getPublicUrl(fileName);

          return supabase
            .from('property_images')
            .insert({
              property_id: property.id,
              url: publicUrl,
              is_primary: index === 0
            });
        })
      );

      // Check for any upload errors
      const uploadError = imageUploads.find(result => result.error);
      if (uploadError) throw uploadError.error;
    }

    // Fetch the updated property with images
    return await fetchProperty(property.id);
  } catch (error) {
    console.error('Error updating property:', error);
    throw error;
  }
};

// Authentication
export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
};

export const signUp = async (email: string, password: string, userData: any) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: userData,
    },
  });

  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const getCurrentUser = async () => {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  return session?.user || null;
};