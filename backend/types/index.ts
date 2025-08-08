export interface Property {
  id: string;
  title: string;
  description?: string;
  property_type: string;
  price: number;
  bedrooms?: number;
  bathrooms?: number;
  area_sqft?: number;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  latitude: number;
  longitude: number;
  listing_type: string;
  status: string;
  owner_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PropertyImage {
  id: string;
  property_id: string;
  url: string;
  is_primary: boolean;
  created_at?: string;
}

export interface SearchFilters {
  minPrice?: number;
  maxPrice?: number;
  propertyType?: string[];
  bedrooms?: number;
  bathrooms?: number;
  minArea?: number;
  search?: string;
  latitude?: number;
  longitude?: number;
  zoom?: number;
}

export interface ApiError extends Error {
  statusCode?: number;
}