export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      properties: {
        Row: {
          id: string
          title: string
          description: string | null
          property_type: string
          price: number
          bedrooms: number | null
          bathrooms: number | null
          area_sqft: number | null
          address: string
          city: string
          state: string
          zip_code: string
          latitude: number
          longitude: number
          listing_type: string
          status: string
          created_at: string | null
          updated_at: string | null
          owner_id: string | null
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          property_type: string
          price: number
          bedrooms?: number | null
          bathrooms?: number | null
          area_sqft?: number | null
          address: string
          city: string
          state: string
          zip_code: string
          latitude: number
          longitude: number
          listing_type: string
          status?: string
          created_at?: string | null
          updated_at?: string | null
          owner_id?: string | null
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          property_type?: string
          price?: number
          bedrooms?: number | null
          bathrooms?: number | null
          area_sqft?: number | null
          address?: string
          city?: string
          state?: string
          zip_code?: string
          latitude?: number
          longitude?: number
          listing_type?: string
          status?: string
          created_at?: string | null
          updated_at?: string | null
          owner_id?: string | null
        }
      }
      property_images: {
        Row: {
          id: string
          property_id: string
          url: string
          is_primary: boolean
          created_at: string | null
        }
        Insert: {
          id?: string
          property_id: string
          url: string
          is_primary?: boolean
          created_at?: string | null
        }
        Update: {
          id?: string
          property_id?: string
          url?: string
          is_primary?: boolean
          created_at?: string | null
        }
      }
    }
  }
}