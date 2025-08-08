import React from 'react';
import { Marker } from 'react-map-gl';
import { MapPin } from 'lucide-react';
import { Property } from '../types/property';
import { formatPrice } from '../utils/formatters';

interface PropertyMarkerProps {
  property: Property;
  isSelected: boolean;
  onClick: () => void;
  showPrice: boolean;
  mapZoom: number;
}

const PropertyMarker: React.FC<PropertyMarkerProps> = ({
  property,
  isSelected,
  onClick,
  showPrice,
  mapZoom,
}) => {
  // Determine marker size and visibility based on zoom level
  const getMarkerStyle = () => {
    if (mapZoom <= 6) {
      // State level view - show small dots
      return {
        size: 4,
        showIcon: false,
      };
    } else if (mapZoom <= 10) {
      // City level view - show medium dots
      return {
        size: 6,
        showIcon: false,
      };
    } else {
      // Neighborhood level - show full markers with icons
      return {
        size: 8,
        showIcon: true,
      };
    }
  };

  const markerStyle = getMarkerStyle();

  return (
    <Marker
      latitude={property.latitude}
      longitude={property.longitude}
      anchor="bottom"
    >
      <div 
        onClick={onClick}
        className={`cursor-pointer transition-all duration-200 ${
          isSelected ? 'scale-125' : ''
        }`}
      >
        {markerStyle.showIcon ? (
          <MapPin 
            className={`h-8 w-8 ${
              isSelected 
                ? 'text-blue-600' 
                : 'text-red-500'
            }`}
          />
        ) : (
          <div 
            className={`rounded-full ${
              isSelected 
                ? 'bg-blue-600' 
                : 'bg-red-500'
            }`}
            style={{
              width: `${markerStyle.size * 2}px`,
              height: `${markerStyle.size * 2}px`,
            }}
          />
        )}
        {showPrice && markerStyle.showIcon && (
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-white text-gray-900 px-2 py-1 rounded shadow-md text-sm font-semibold whitespace-nowrap border border-gray-200">
            {formatPrice(property.price)}
          </div>
        )}
      </div>
    </Marker>
  );
};

export default PropertyMarker;