import { supabase } from '../config';

export class DashboardService {
  static async getUserProperties(userId: string) {
    try {
      const { data, error } = await supabase
        .from('properties')
        .select(`
          *,
          images:property_images(*)
        `)
        .eq('owner_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error fetching properties:', error);
        throw { 
          statusCode: 500, 
          message: 'Database error while fetching properties' 
        };
      }

      return data || [];
    } catch (error) {
      console.error('Error in getUserProperties:', error);
      throw error;
    }
  }

  static async getUserFavorites(userId: string) {
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select(`
          properties:property_id (
            *,
            images:property_images(*)
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error fetching favorites:', error);
        throw { 
          statusCode: 500, 
          message: 'Database error while fetching favorites' 
        };
      }

      // Transform favorites data to get the property objects
      const favoriteProperties = data
        ?.map(f => f.properties)
        .filter(Boolean);

      return favoriteProperties || [];
    } catch (error) {
      console.error('Error in getUserFavorites:', error);
      throw error;
    }
  }
}