import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Property } from '../types/property';
import { ArrowLeft, Check, X } from 'lucide-react';

const ComparePage = () => {
  const location = useLocation();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        const searchParams = new URLSearchParams(location.search);
        const propertyIds = searchParams.get('ids')?.split(',') || [];

        if (propertyIds.length === 0) {
          setError('No properties selected for comparison');
          return;
        }

        const { data, error } = await supabase
          .from('properties')
          .select(`
            *,
            images:property_images(*)
          `)
          .in('id', propertyIds);

        if (error) throw error;
        setProperties(data || []);
      } catch (err: any) {
        console.error('Error fetching properties:', err);
        setError(err.message || 'Failed to fetch properties');
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [location.search]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Error</h1>
        <p className="text-gray-600 mb-8">{error}</p>
        <Link to="/search" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Search
        </Link>
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">No Properties Selected</h1>
        <p className="text-gray-600 mb-8">Please select properties to compare</p>
        <Link to="/search" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
          <ArrowLeft className="h-5 w-5 mr-2" />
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
      <div className="flex items-center mb-8">
        <Link to="/search" className="text-blue-600 hover:text-blue-800 flex items-center mr-4">
          <ArrowLeft className="h-5 w-5 mr-1" />
          Back to Search
        </Link>
        <h1 className="text-2xl font-bold">Compare Properties</h1>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead>
            <tr>
              <th className="py-4 px-6 bg-gray-50 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-b">
                Feature
              </th>
              {properties.map(property => (
                <th key={property.id} className="py-4 px-6 bg-gray-50 text-left text-sm font-medium text-gray-500 uppercase tracking-wider border-b border-l">
                  <div className="flex flex-col items-center">
                    <img
                      src={property.images?.[0]?.url || "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80"}
                      alt={property.title}
                      className="w-24 h-24 object-cover rounded-lg mb-2"
                    />
                    <span>{property.title}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="py-4 px-6 border-b font-medium">Price</td>
              {properties.map(property => (
                <td key={property.id} className="py-4 px-6 border-b border-l text-center">
                  <span className="font-bold text-blue-600">{formatPrice(property.price)}</span>
                  {property.listing_type === 'rent' && <span className="text-gray-500">/month</span>}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 px-6 border-b font-medium">Property Type</td>
              {properties.map(property => (
                <td key={property.id} className="py-4 px-6 border-b border-l text-center">
                  {property.property_type}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 px-6 border-b font-medium">Bedrooms</td>
              {properties.map(property => (
                <td key={property.id} className="py-4 px-6 border-b border-l text-center">
                  {property.bedrooms || 'N/A'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 px-6 border-b font-medium">Bathrooms</td>
              {properties.map(property => (
                <td key={property.id} className="py-4 px-6 border-b border-l text-center">
                  {property.bathrooms || 'N/A'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 px-6 border-b font-medium">Area (sq.ft)</td>
              {properties.map(property => (
                <td key={property.id} className="py-4 px-6 border-b border-l text-center">
                  {property.area_sqft ? property.area_sqft.toLocaleString() : 'N/A'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 px-6 border-b font-medium">Location</td>
              {properties.map(property => (
                <td key={property.id} className="py-4 px-6 border-b border-l text-center">
                  {property.city}, {property.state}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 px-6 border-b font-medium">Listing Type</td>
              {properties.map(property => (
                <td key={property.id} className="py-4 px-6 border-b border-l text-center">
                  {property.listing_type === 'rent' ? 'For Rent' : 'For Sale'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 px-6 border-b font-medium">Furnished</td>
              {properties.map(property => (
                <td key={property.id} className="py-4 px-6 border-b border-l text-center">
                  {property.furnished ? (
                    <Check className="h-5 w-5 text-green-500 mx-auto" />
                  ) : (
                    <X className="h-5 w-5 text-red-500 mx-auto" />
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 px-6 border-b font-medium">Year Built</td>
              {properties.map(property => (
                <td key={property.id} className="py-4 px-6 border-b border-l text-center">
                  {property.year_built || 'N/A'}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 px-6 font-medium">Action</td>
              {properties.map(property => (
                <td key={property.id} className="py-4 px-6 border-l text-center">
                  <Link 
                    to={`/property/${property.id}`}
                    className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    View Details
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComparePage;