import React from 'react';
import { Popup } from 'react-map-gl';
import { Link } from 'react-router-dom';
import { Property } from '../types/property';
import { formatPrice } from '../lib/utils/formatters';

interface PropertyPopupProps {
  property: Property;
  onClose: () => void;
}

const PropertyPopup: React.FC<PropertyPopupProps> = ({
  property,
  onClose,
}) => {
  return (
    <Popup
      latitude={property.latitude}
      longitude={property.longitude}
      anchor="top"
      onClose={onClose}
      closeOnClick={false}
    >
      <div className="p-2 max-w-xs">
        <img
          src={property.images?.[0]?.url || "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80"}
          alt={property.title}
          className="w-full h-32 object-cover rounded-lg mb-2"
        />
        <h3 className="font-semibold mb-1">{property.title}</h3>
        <p className="text-blue-600 font-bold mb-1">
          {formatPrice(property.price)}
          {property.listing_type === 'rent' && '/month'}
        </p>
        <div className="text-sm text-gray-600">
          {property.bedrooms && property.bathrooms && (
            <p>{property.bedrooms} beds • {property.bathrooms} baths • {property.area_sqft} sq.ft</p>
          )}
          <p className="mt-1">{property.address}</p>
        </div>
        <Link
          to={`/property/${property.id}`}
          className="block w-full text-center bg-blue-600 text-white py-2 rounded-lg mt-2 text-sm hover:bg-blue-700"
        >
          View Details
        </Link>
      </div>
    </Popup>
  );
};

export default PropertyPopup;