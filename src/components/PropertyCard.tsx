import React, { useState } from 'react';
import { MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Property } from '../types/property';
import { formatPrice } from '../lib/utils/formatters';
import FavoriteButton from './FavoriteButton';

interface PropertyCardProps {
  property: Property;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onMouseEnter,
  onMouseLeave,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = property.images || [];
  const defaultImage = "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80";

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % Math.max(images.length, 1));
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => 
      prev === 0 ? Math.max(images.length - 1, 0) : prev - 1
    );
  };

  return (
    <Link 
      to={`/property/${property.id}`}
      className="block bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="relative group">
        <img
          src={images[currentImageIndex]?.url || defaultImage}
          alt={property.title}
          className="w-full h-48 object-cover"
        />
        
        {/* Image Navigation */}
        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            
            {/* Image Counter */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white px-2 py-1 rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity">
              {currentImageIndex + 1} / {images.length}
            </div>
          </>
        )}

        {/* Favorite Button */}
        <FavoriteButton
          propertyId={property.id}
          className="absolute top-2 right-2"
        />

        <div className="absolute top-2 left-2 bg-blue-600 text-white px-2 py-1 rounded text-sm">
          {property.listing_type === 'rent' ? 'For Rent' : 'For Sale'}
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-2">{property.title}</h3>
        <p className="text-2xl font-bold text-blue-600 mb-2">
          {formatPrice(property.price)}
          {property.listing_type === 'rent' && '/month'}
        </p>
        <div className="flex items-center text-gray-600 mb-2">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="text-sm">{property.address}, {property.city}</span>
        </div>
        <div className="flex space-x-4 text-sm text-gray-600">
          {property.bedrooms && <span>{property.bedrooms} Beds</span>}
          {property.bathrooms && <span>{property.bathrooms} Baths</span>}
          {property.area_sqft && <span>{property.area_sqft} sq.ft</span>}
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;