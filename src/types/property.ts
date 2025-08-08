export interface PropertyImage {
  id: string;
  url: string;
  is_primary: boolean;
  property_id: string;
  created_at?: string;
}

export interface Property {
  id: string;
  title: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area_sqft: number;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  latitude: number;
  longitude: number;
  property_type: string;
  listing_type: string;
  description?: string;
  images?: PropertyImage[];
  created_at?: string;
  updated_at?: string;
  owner_id?: string;
}