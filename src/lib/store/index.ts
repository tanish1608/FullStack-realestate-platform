import { create } from 'zustand';
import { User } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
}

interface PropertyState {
  selectedProperty: any | null;
  setSelectedProperty: (property: any | null) => void;
}

interface FilterState {
  filters: any;
  setFilters: (filters: any) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));

export const usePropertyStore = create<PropertyState>((set) => ({
  selectedProperty: null,
  setSelectedProperty: (property) => set({ selectedProperty: property }),
}));

export const useFilterStore = create<FilterState>((set) => ({
  filters: {
    priceRange: [0, 0],
    propertyType: [],
    bedrooms: null,
    bathrooms: null,
    minArea: null,
  },
  setFilters: (filters) => set({ filters }),
}));