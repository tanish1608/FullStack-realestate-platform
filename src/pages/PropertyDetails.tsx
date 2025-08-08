import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Home, Bed, Bath, Square, Heart, Calendar, IndianRupee } from 'lucide-react';
import { supabase } from '../lib/supabase';
import Map, { Marker } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

interface Property {
  id: string;
  title: string;
  description: string;
  property_type: string;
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
  listing_type: string;
  created_at: string;
  images: { url: string; is_primary: boolean }[];
}

const PropertyDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [viewState, setViewState] = useState({
    zoom: 15
  });
  const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN;

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const { data: propertyData, error: propertyError } = await supabase
          .from('properties')
          .select('*')
          .eq('id', id)
          .single();

        if (propertyError) throw propertyError;

        const { data: imagesData, error: imagesError } = await supabase
          .from('property_images')
          .select('url, is_primary')
          .eq('property_id', id);

        if (imagesError) throw imagesError;

        setProperty({
          ...propertyData,
          images: imagesData || []
        });

        setViewState(prev => ({
          ...prev,
          latitude: propertyData.latitude,
          longitude: propertyData.longitude
        }));
      } catch (error) {
        console.error('Error fetching property:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProperty();
    }
  }, [id]);

  const handleMapError = (event: any) => {
    console.error('Map error:', event);
    setMapError('Failed to load map. Please check your internet connection and try again.');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Property Not Found</h1>
        <p className="text-gray-600 mb-8">The property you're looking for doesn't exist or has been removed.</p>
        <Link to="/search" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
          Back to Search
        </Link>
      </div>
    );
  }

  const formatPrice = (price: number) => {
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(2)} Cr`;
    } else if (price >= 100000) {
      return `₹${(price / 100000).toFixed(2)} Lac`;
    }
    return `₹${price.toLocaleString()}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Property Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">{property.title}</h1>
          <div className="flex items-center text-gray-600">
            <MapPin className="h-5 w-5 mr-2" />
            <span>{property.address}, {property.city}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-blue-600 mb-2">
            {formatPrice(property.price)}
          </div>
          <button className="flex items-center space-x-2 text-red-600">
            <Heart className="h-5 w-5" />
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* Property Images */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <img
          src={property.images[0]?.url || "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80"}
          alt="Property Main"
          className="w-full h-[400px] object-cover rounded-lg"
        />
        <div className="grid grid-cols-2 gap-4">
          {[...Array(4)].map((_, index) => (
            <img
              key={index}
              src={property.images[index + 1]?.url || "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80"}
              alt={`Property ${index + 2}`}
              className="w-full h-[190px] object-cover rounded-lg"
            />
          ))}
        </div>
      </div>

      {/* Property Details */}
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">Property Details</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="flex items-center space-x-2">
                <Bed className="h-5 w-5 text-gray-600" />
                <span>{property.bedrooms} Bedrooms</span>
              </div>
              <div className="flex items-center space-x-2">
                <Bath className="h-5 w-5 text-gray-600" />
                <span>{property.bathrooms} Bathrooms</span>
              </div>
              <div className="flex items-center space-x-2">
                <Square className="h-5 w-5 text-gray-600" />
                <span>{property.area_sqft} sq.ft</span>
              </div>
              <div className="flex items-center space-x-2">
                <Home className="h-5 w-5 text-gray-600" />
                <span>{property.property_type}</span>
              </div>
            </div>
            <div className="prose max-w-none">
              <p className="text-gray-600">{property.description}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">Location</h2>
            <div className="h-[400px] rounded-lg overflow-hidden relative">
              {mapError && (
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-md">
                  {mapError}
                </div>
              )}
              {mapboxToken && (
                <Map
                  {...viewState}
                  onMove={evt => setViewState(evt.viewState)}
                  onError={handleMapError}
                  mapStyle="mapbox://styles/mapbox/streets-v12"
                  mapboxAccessToken={mapboxToken}
                  reuseMaps
                  crossSourceCollisions={false}
                >
                  <Marker
                    latitude={property.latitude}
                    longitude={property.longitude}
                    anchor="bottom"
                  >
                    <div className="bg-blue-600 p-2 rounded-full">
                      <Home className="h-4 w-4 text-white" />
                    </div>
                  </Marker>
                </Map>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">Additional Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium text-gray-900">Property Type</h3>
                <p className="text-gray-600">{property.property_type}</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Listing Type</h3>
                <p className="text-gray-600">{property.listing_type}</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Year Built</h3>
                <p className="text-gray-600">2020</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Parking</h3>
                <p className="text-gray-600">2 Cars</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
            <h2 className="text-xl font-semibold mb-4">Contact Agent</h2>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={4}
                  defaultValue={`Hi, I'm interested in ${property.title}. Please contact me with more information.`}
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition duration-200"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;