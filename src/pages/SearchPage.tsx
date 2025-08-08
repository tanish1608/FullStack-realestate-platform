import React, { useState, useCallback, useEffect } from 'react';
import Map, { Source, Layer, MapLayerMouseEvent } from 'react-map-gl';
import type { ViewStateChangeEvent } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

import SearchHeader from '../components/SearchHeader';
import SearchResults from '../components/SearchResults';
import PropertyMarker from '../components/PropertyMarker';
import PropertyPopup from '../components/PropertyPopup';
import { SearchFilters, type SearchFilters as SearchFiltersType } from '../components/SearchFilters';
import { useProperties } from '../hooks/useProperties';
import { useMapBounds } from '../hooks/useMapBounds';
import { convertKMLToGeoJSON } from '../utils/kmlToGeoJson';
import type { Property } from '../types/property';

const SearchPage = () => {
  const { getIndiaMapBounds } = useMapBounds();
  const indiaBounds = getIndiaMapBounds();
  
  const [viewState, setViewState] = useState({
    latitude: 20.5937,  // Center of India
    longitude: 78.9629, // Center of India
    zoom: 4,           // Initial zoom level to show all of India
    ...indiaBounds
  });

  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [showPrices, setShowPrices] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [statesGeoJson, setStatesGeoJson] = useState(null);
  
  const [filters, setFilters] = useState<SearchFiltersType>({
    priceRange: [0, 0],
    propertyType: [],
    bedrooms: null,
    bathrooms: null,
    minArea: null,
  });

  const { properties, loading, totalCount, fetchProperties } = useProperties();
  const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN;

  useEffect(() => {
    const loadStatesBoundaries = async () => {
      try {
        const kmlUrl = '/india-states.kml';
        const geoJson = await convertKMLToGeoJSON(kmlUrl);
        if (geoJson) {
          setStatesGeoJson(geoJson);
        }
      } catch (error) {
        console.error('Failed to load state boundaries:', error);
      }
    };

    loadStatesBoundaries();
  }, []);

  const handleFilterChange = useCallback((newFilters: SearchFiltersType) => {
    setFilters(newFilters);
    fetchProperties(viewState, '', newFilters);
  }, [fetchProperties, viewState]);

  useEffect(() => {
    setShowPrices(viewState.zoom > 10);
  }, [viewState.zoom]);

  const handleMapMove = useCallback((event: ViewStateChangeEvent) => {
    setViewState(event.viewState);
  }, []);

  const handleMapMoveEnd = useCallback(() => {
    fetchProperties(viewState, '', filters);
  }, [fetchProperties, viewState, filters]);

  const handleMapError = useCallback((event: any) => {
    console.error('Map error:', event);
    setMapError('Failed to load map. Please check your internet connection and try again.');
  }, []);

  const handleStateClick = useCallback((event: MapLayerMouseEvent) => {
    if (!event.features?.length) return;
    
    const feature = event.features[0];
    const stateName = feature.properties?.name;
    
    if (!stateName) return;

    const coordinates = feature.geometry.coordinates[0];
    if (!coordinates || !coordinates.length) return;

    const bounds = coordinates.reduce(
      (acc, coord) => {
        return {
          minLng: Math.min(acc.minLng, coord[0]),
          maxLng: Math.max(acc.maxLng, coord[0]),
          minLat: Math.min(acc.minLat, coord[1]),
          maxLat: Math.max(acc.maxLat, coord[1]),
        };
      },
      {
        minLng: Infinity,
        maxLng: -Infinity,
        minLat: Infinity,
        maxLat: -Infinity,
      }
    );

    const centerLng = (bounds.minLng + bounds.maxLng) / 2;
    const centerLat = (bounds.minLat + bounds.maxLat) / 2;

    setSelectedState(stateName);
    setViewState(prev => ({
      ...prev,
      latitude: centerLat,
      longitude: centerLng,
      zoom: 6,
      transitionDuration: 1000
    }));
  }, []);

  const handleSearchLocation = useCallback((location: string) => {
    // Add logic to geocode the location and update the map view
  }, []);

  const handleMapLoad = useCallback(() => {
    setMapLoaded(true);
    setMapError(null);
  }, []);

  const stateLayerStyle = {
    id: 'state-fills',
    type: 'fill',
    paint: {
      'fill-color': 'transparent',
      'fill-opacity': 0,
    },
  } as const;

  const stateLineLayerStyle = {
    id: 'state-borders',
    type: 'line',
    paint: {
      'line-color': '#3b82f6',
      'line-width': 1,
      'line-opacity': ['case', ['boolean', ['==', ['get', 'name'], selectedState || ''], false], 0, 0.2],
    },
  } as const;

  const stateSelectedLayerStyle = {
    id: 'state-selected-border',
    type: 'line',
    paint: {
      'line-color': '#3b82f6',
      'line-width': 2,
    },
    filter: ['==', 'name', selectedState || ''],
  } as const;

  if (!mapboxToken) {
    return (
      <div className="flex h-[calc(100vh-64px)] items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Map Configuration Required</h2>
          <p className="text-gray-600">Please add your Mapbox token to the environment variables.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)]">
      <SearchHeader 
        onOpenFilters={() => setIsFiltersOpen(true)} 
        filters={filters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearchLocation}
      />
      
      <div className="flex h-[calc(100%-48px)]">
        <div className="w-[580px] flex flex-col bg-white border-r">
          <SearchResults
            properties={properties}
            loading={loading}
            onPropertyHover={setSelectedProperty}
            totalResults={totalCount}
          />
        </div>

        <div className="flex-1 relative">
          {mapError && (
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-md">
              {mapError}
            </div>
          )}
          
          <Map
            {...viewState}
            onMove={handleMapMove}
            onMoveEnd={handleMapMoveEnd}
            onLoad={handleMapLoad}
            onError={handleMapError}
            onClick={handleStateClick}
            mapStyle="mapbox://styles/mapbox/streets-v12"
            mapboxAccessToken={mapboxToken}
            minZoom={4}
            maxZoom={20}
            interactiveLayerIds={['state-fills']}
            crossSourceCollisions={false}
            reuseMaps
          >
            {mapLoaded && statesGeoJson && (
              <Source
                id="india-states"
                type="geojson"
                data={statesGeoJson}
              >
                <Layer {...stateLayerStyle} />
                <Layer {...stateLineLayerStyle} />
                <Layer {...stateSelectedLayerStyle} />
              </Source>
            )}

            {properties.map((property) => (
              <PropertyMarker
                key={property.id}
                property={property}
                isSelected={selectedProperty?.id === property.id}
                onClick={() => setSelectedProperty(property)}
                showPrice={showPrices}
                mapZoom={viewState.zoom}
              />
            ))}

            {selectedProperty && (
              <PropertyPopup
                property={selectedProperty}
                onClose={() => setSelectedProperty(null)}
              />
            )}
          </Map>

          <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg p-4">
            <p className="text-sm font-medium">Map data ©2025 Mapbox</p>
          </div>
        </div>
      </div>

      <SearchFilters
        isOpen={isFiltersOpen}
        onClose={() => setIsFiltersOpen(false)}
        filters={filters}
        onFilterChange={handleFilterChange}
      />
    </div>
  );
};

export default SearchPage;