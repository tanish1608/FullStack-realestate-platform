import { useCallback } from 'react';

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export const useMapBounds = () => {
  const getBoundingBox = useCallback((lat: number, lon: number, radiusKm: number): MapBounds => {
    const latRadian = lat * (Math.PI / 180);
    const degLatKm = 110.574; // km per degree of latitude
    const degLonKm = 111.320 * Math.cos(latRadian); // km per degree of longitude
    
    const deltaLat = radiusKm / degLatKm;
    const deltaLon = radiusKm / degLonKm;

    return {
      north: lat + deltaLat,
      south: lat - deltaLat,
      east: lon + deltaLon,
      west: lon - deltaLon,
    };
  }, []);

  const getIndiaMapBounds = useCallback((): MapBounds => {
    return {
      north: 35.513327,  // Northernmost point of India
      south: 6.747139,   // Southernmost point of India
      east: 97.395561,   // Easternmost point of India
      west: 68.162386,   // Westernmost point of India
    };
  }, []);

  return { getBoundingBox, getIndiaMapBounds };
};