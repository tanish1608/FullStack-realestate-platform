import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Building, Heart, Search, Plus } from 'lucide-react';
import { useAuth } from '../lib/hooks/useAuth';
import { Property } from '../types/property';
import PropertyCard from '../components/PropertyCard';
import { supabase } from '../lib/supabase';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'properties' | 'favorites' | 'saved-searches'>(
    (searchParams.get('tab') as any) || 'properties'
  );
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchUserData = async () => {
      try {
        setLoading(true);
        setError(null);

        if (activeTab === 'properties') {
          const { data, error: propertiesError } = await supabase
            .from('properties')
            .select(`
              *,
              property_images (*)
            `)
            .eq('owner_id', user.id);

          if (propertiesError) throw propertiesError;

          setProperties(data || []);
        } else if (activeTab === 'favorites') {
          const { data, error: favoritesError } = await supabase
            .from('favorites')
            .select(`
              property:properties (
                *,
                property_images (*)
              )
            `)
            .eq('user_id', user.id);

          if (favoritesError) throw favoritesError;

          const favoriteProperties = data?.map(item => item.property) || [];
          setProperties(favoriteProperties);
        }
      } catch (error: any) {
        console.error('Error fetching user data:', error);
        setError(error.message || 'Failed to fetch data');
        setProperties([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user, activeTab, navigate]);

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
        <button 
          onClick={() => navigate('/add-property')}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Property
        </button>
      </div>

      <div className="flex border-b mb-8">
        <button
          className={`flex items-center px-4 py-2 border-b-2 ${
            activeTab === 'properties'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('properties')}
        >
          <Building className="h-5 w-5 mr-2" />
          My Properties
        </button>
        <button
          className={`flex items-center px-4 py-2 border-b-2 ${
            activeTab === 'favorites'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('favorites')}
        >
          <Heart className="h-5 w-5 mr-2" />
          Favorites
        </button>
        <button
          className={`flex items-center px-4 py-2 border-b-2 ${
            activeTab === 'saved-searches'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => setActiveTab('saved-searches')}
        >
          <Search className="h-5 w-5 mr-2" />
          Saved Searches
        </button>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div>
          {activeTab === 'properties' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">My Listed Properties</h2>
              {properties.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">You haven't listed any properties yet</p>
                  <button
                    onClick={() => navigate('/add-property')}
                    className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Add Your First Property
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {properties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      onMouseEnter={() => {}}
                      onMouseLeave={() => {}}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'favorites' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Favorite Properties</h2>
              {properties.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">You haven't saved any properties yet</p>
                  <button
                    onClick={() => navigate('/search')}
                    className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Search className="h-5 w-5 mr-2" />
                    Browse Properties
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {properties.map((property) => (
                    <PropertyCard
                      key={property.id}
                      property={property}
                      onMouseEnter={() => {}}
                      onMouseLeave={() => {}}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'saved-searches' && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Saved Searches</h2>
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Coming soon!</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;