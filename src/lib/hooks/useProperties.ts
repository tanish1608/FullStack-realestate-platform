import { useState, useCallback } from 'react';
import { Property } from '../../types/property';
import { SearchFiltersType } from '../../components/SearchFilters';
import { fetchProperties as apiFetchProperties } from '../api';

export const useProperties = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProperties = useCallback(async (
    viewState: { latitude: number; longitude: number; zoom: number },
    searchQuery: string,
    filters: SearchFiltersType
  ) => {
    try {
      setLoading(true);
      setError(null);
      const { properties, total } = await apiFetchProperties(viewState, searchQuery, filters);
      setProperties(properties);
      setTotalCount(total);
    } catch (error: any) {
      console.error('Error fetching properties:', error);
      setError(error.message || 'Failed to fetch properties');
      setProperties([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, []);

  return { properties, loading, error, totalCount, fetchProperties };
};