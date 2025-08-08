import { useState, useCallback } from 'react';
import { Property } from '../types/property';
import { SearchFiltersType } from '../components/SearchFilters';
import { fetchProperties as apiFetchProperties } from '../lib/api';

export const useProperties = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchProperties = useCallback(async (
    viewState: { latitude: number; longitude: number; zoom: number },
    searchQuery: string,
    filters: SearchFiltersType
  ) => {
    try {
      setLoading(true);
      const { properties, total } = await apiFetchProperties(viewState, searchQuery, filters);
      setProperties(properties);
      setTotalCount(total);
    } catch (error) {
      console.error('Error fetching properties:', error);
      setProperties([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  return { properties, loading, totalCount, fetchProperties };
};