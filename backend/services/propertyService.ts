import { supabase } from '../config';
import type { Property, SearchFilters, PropertyImage } from '../types';

export class PropertyService {
  static async getProperties(filters: SearchFilters) {
    let query = supabase
      .from('properties')
      .select('*', { count: 'exact' })
      .eq('status', 'available');

    // Add viewport bounds filtering
    if (filters.latitude && filters.longitude && filters.zoom) {
      const radiusKm = Math.max(20 - Number(filters.zoom), 1) * 10;
      const degLatKm = 110.574;
      const degLonKm = 111.320 * Math.cos(Number(filters.latitude) * (Math.PI / 180));
      
      const deltaLat = radiusKm / degLatKm;
      const deltaLon = radiusKm / degLonKm;

      query = query
        .gte('latitude', Number(filters.latitude) - deltaLat)
        .lte('latitude', Number(filters.latitude) + deltaLat)
        .gte('longitude', Number(filters.longitude) - deltaLon)
        .lte('longitude', Number(filters.longitude) + deltaLon);
    }

    // Add search filter
    if (filters.search) {
      query = query.or(`city.ilike.%${filters.search}%,address.ilike.%${filters.search}%`);
    }

    // Add price range filter
    if (filters.minPrice) query = query.gte('price', filters.minPrice);
    if (filters.maxPrice) query = query.lte('price', filters.maxPrice);

    // Add property type filter
    if (filters.propertyType?.length) {
      query = query.in('property_type', filters.propertyType);
    }

    // Add bedrooms filter
    if (filters.bedrooms) query = query.gte('bedrooms', filters.bedrooms);

    // Add bathrooms filter
    if (filters.bathrooms) query = query.gte('bathrooms', filters.bathrooms);

    // Add area filter
    if (filters.minArea) query = query.gte('area_sqft', filters.minArea);

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      properties: data as Property[],
      total: count || 0
    };
  }

  static async getPropertyById(id: string) {
    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('*')
      .eq('id', id)
      .single();

    if (propertyError) throw propertyError;

    const { data: images, error: imagesError } = await supabase
      .from('property_images')
      .select('url, is_primary')
      .eq('property_id', id);

    if (imagesError) throw imagesError;

    return {
      ...property,
      images: images || []
    };
  }

  static async createProperty(propertyData: Partial<Property>, userId: string) {
    const { data, error } = await supabase
      .from('properties')
      .insert([{ ...propertyData, owner_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async updateProperty(id: string, propertyData: Partial<Property>, userId: string) {
    // Verify ownership
    const { data: existing } = await supabase
      .from('properties')
      .select('owner_id')
      .eq('id', id)
      .single();

    if (!existing || existing.owner_id !== userId) {
      throw new Error('Unauthorized');
    }

    const { data, error } = await supabase
      .from('properties')
      .update(propertyData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async uploadImages(propertyId: string, files: Express.Multer.File[]) {
    const uploadPromises = files.map(async (file, index) => {
      const { data, error } = await supabase.storage
        .from('property-images')
        .upload(`${propertyId}/${file.originalname}`, file.buffer, {
          contentType: file.mimetype,
        });

      if (error) throw error;

      const { data: publicUrl } = supabase.storage
        .from('property-images')
        .getPublicUrl(data.path);

      return supabase
        .from('property_images')
        .insert({
          property_id: propertyId,
          url: publicUrl.publicUrl,
          is_primary: index === 0,
        });
    });

    await Promise.all(uploadPromises);
  }
}