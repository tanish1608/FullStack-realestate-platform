import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, TrendingUp, Home, ChevronRight, Clock, Star, Compass, Shield, PhoneOff, CheckCircle, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Property } from '../types/property';
import PropertyCard from '../components/PropertyCard';
import Map from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

const HomePage = () => {
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([]);
  const [nearbyProperties, setNearbyProperties] = useState<Property[]>([]);
  const [recentProperties, setRecentProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{latitude: number, longitude: number} | null>(null);
  const [popularSearches, setPopularSearches] = useState([
    { id: 1, name: 'Mumbai', count: 1245 },
    { id: 2, name: 'Delhi', count: 987 },
    { id: 3, name: 'Bangalore', count: 876 },
    { id: 4, name: 'Hyderabad', count: 765 },
    { id: 5, name: 'Chennai', count: 654 },
    { id: 6, name: 'Pune', count: 543 }
  ]);
  
  const [compareList, setCompareList] = useState<string[]>([]);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        
        // Get user location if available
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              setUserLocation({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
              });
            },
            (error) => {
              console.error('Error getting location:', error);
            }
          );
        }

        // Fetch featured properties
        const { data: featuredData, error: featuredError } = await supabase
          .from('properties')
          .select(`
            *,
            images:property_images(*)
          `)
          .eq('status', 'available')
          .order('price', { ascending: false })
          .limit(6);

        if (featuredError) throw featuredError;
        setFeaturedProperties(featuredData || []);

        // Fetch recent properties
        const { data: recentData, error: recentError } = await supabase
          .from('properties')
          .select(`
            *,
            images:property_images(*)
          `)
          .eq('status', 'available')
          .order('created_at', { ascending: false })
          .limit(6);

        if (recentError) throw recentError;
        setRecentProperties(recentData || []);

        // Fetch nearby properties (will be updated with actual location later)
        const { data: nearbyData, error: nearbyError } = await supabase
          .from('properties')
          .select(`
            *,
            images:property_images(*)
          `)
          .eq('status', 'available')
          .order('created_at', { ascending: false })
          .limit(6);

        if (nearbyError) throw nearbyError;
        setNearbyProperties(nearbyData || []);

      } catch (error) {
        console.error('Error fetching properties:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  useEffect(() => {
    // Update nearby properties when user location is available
    const updateNearbyProperties = async () => {
      if (!userLocation) return;
      
      try {
        // Calculate a bounding box around the user's location (approximately 10km radius)
        const latDelta = 0.09; // roughly 10km
        const lngDelta = 0.09 / Math.cos(userLocation.latitude * (Math.PI / 180));
        
        const { data, error } = await supabase
          .from('properties')
          .select(`
            *,
            images:property_images(*)
          `)
          .eq('status', 'available')
          .gte('latitude', userLocation.latitude - latDelta)
          .lte('latitude', userLocation.latitude + latDelta)
          .gte('longitude', userLocation.longitude - lngDelta)
          .lte('longitude', userLocation.longitude + lngDelta)
          .limit(6);

        if (error) throw error;
        setNearbyProperties(data || []);
      } catch (error) {
        console.error('Error fetching nearby properties:', error);
      }
    };

    updateNearbyProperties();
  }, [userLocation]);

  const toggleCompare = (propertyId: string) => {
    setCompareList(prevList => {
      if (prevList.includes(propertyId)) {
        return prevList.filter(id => id !== propertyId);
      } else {
        if (prevList.length < 3) {
          return [...prevList, propertyId];
        } else {
          alert('You can compare up to 3 properties at a time');
          return prevList;
        }
      }
    });
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div 
        className="relative h-[600px] bg-cover bg-center"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80")'
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-50">
          <div className="max-w-7xl mx-auto px-4 h-full flex flex-col justify-center">
            <h1 className="text-4xl md:text-6xl text-white font-bold mb-6">
              Find Your Dream Home in India
            </h1>
            <p className="text-xl text-white mb-8 max-w-2xl">
              Discover the perfect property with our modern search experience. 
              Browse through thousands of listings with detailed insights and real-time updates.
            </p>
            
            {/* Search Bar */}
            <div className="bg-white p-4 rounded-lg shadow-lg max-w-3xl">
              <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Enter location or property type..."
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex space-x-2">
                  <select className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Property Type</option>
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="villa">Villa</option>
                    <option value="plot">Plot</option>
                  </select>
                  <Link
                    to="/search"
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition duration-200 flex items-center"
                  >
                    <Search className="h-5 w-5 mr-2" />
                    Search
                  </Link>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-sm text-gray-600">Popular:</span>
                {popularSearches.slice(0, 4).map(search => (
                  <Link 
                    key={search.id} 
                    to={`/search?query=${search.name}`}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    {search.name}
                  </Link>
                ))}
              </div>
            </div>
            
            {/* Save Search Button */}
            <div className="mt-4 flex justify-end max-w-3xl">
              <button className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition duration-200 flex items-center">
                <Star className="h-4 w-4 mr-2" />
                Save this search
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section - Moved up */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8">Why Choose RealtyHub</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-6 bg-blue-50 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="inline-block p-4 bg-blue-100 rounded-full mb-4">
                <MapPin className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Interactive Map Search</h3>
              <p className="text-gray-600">
                Find properties easily with our interactive map interface showing real-time property locations.
              </p>
            </div>

            <div className="text-center p-6 bg-blue-50 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="inline-block p-4 bg-blue-100 rounded-full mb-4">
                <PhoneOff className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Spam Calling</h3>
              <p className="text-gray-600">
                We protect your privacy and ensure you won't receive unwanted calls from multiple agents.
              </p>
            </div>

            <div className="text-center p-6 bg-blue-50 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="inline-block p-4 bg-blue-100 rounded-full mb-4">
                <CheckCircle className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">100% Trusted Listings</h3>
              <p className="text-gray-600">
                All our listings are verified and authentic, ensuring you see only genuine properties.
              </p>
            </div>

            <div className="text-center p-6 bg-blue-50 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="inline-block p-4 bg-blue-100 rounded-full mb-4">
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Ad-Free Experience</h3>
              <p className="text-gray-600">
                Enjoy a clean, ad-free browsing experience focused solely on helping you find your perfect home.
              </p>
            </div>
          </div>

          <div className="mt-12 bg-blue-600 text-white p-8 rounded-lg shadow-md">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="mb-6 md:mb-0 md:mr-8">
                <h3 className="text-2xl font-bold mb-4">Your Safety is Our Priority</h3>
                <p className="text-blue-100 mb-4">
                  Unlike other platforms, we protect you from spam calls, fake listings, and misleading information.
                </p>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <AlertTriangle className="h-5 w-5 mr-2 text-yellow-300" />
                    <span>No Fake Listings</span>
                  </div>
                  <div className="flex items-center">
                    <Shield className="h-5 w-5 mr-2 text-yellow-300" />
                    <span>Verified Owners</span>
                  </div>
                </div>
              </div>
              <Link 
                to="/about/safety"
                className="px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
              >
                Learn More About Our Safety Measures
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Compare Properties Bar (shows when properties are selected) */}
      {compareList.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t z-50 p-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center">
              <span className="font-semibold mr-2">Compare ({compareList.length}/3):</span>
              {featuredProperties
                .filter(property => compareList.includes(property.id))
                .map(property => (
                  <div key={property.id} className="flex items-center mx-2">
                    <img 
                      src={property.images?.[0]?.url || "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80"} 
                      alt={property.title} 
                      className="h-10 w-10 object-cover rounded-md mr-2"
                    />
                    <span className="text-sm truncate max-w-[150px]">{property.title}</span>
                  </div>
                ))}
            </div>
            <div className="flex space-x-2">
              <button 
                onClick={() => setCompareList([])}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100"
              >
                Clear
              </button>
              <Link 
                to={`/compare?ids=${compareList.join(',')}`}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Compare Now
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Featured Properties Section */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Featured Properties</h2>
              <p className="text-gray-600 mt-2">Handpicked properties for you</p>
            </div>
            <Link to="/search" className="text-blue-600 hover:text-blue-800 flex items-center">
              View all <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProperties.map(property => (
                <div key={property.id} className="relative">
                  <PropertyCard
                    property={property}
                    onMouseEnter={() => {}}
                    onMouseLeave={() => {}}
                  />
                  <button 
                    onClick={() => toggleCompare(property.id)}
                    className={`absolute top-2 left-2 p-2 rounded-full ${
                      compareList.includes(property.id) 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-white/80 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      width="16" 
                      height="16" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                    >
                      <path d="M16 3h5v5"></path>
                      <path d="M8 3H3v5"></path>
                      <path d="M3 16v5h5"></path>
                      <path d="M16 21h5v-5"></path>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Properties Near Me Section */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Properties Near You</h2>
              <p className="text-gray-600 mt-2">Discover great options in your neighborhood</p>
            </div>
            <Link to="/search" className="text-blue-600 hover:text-blue-800 flex items-center">
              View all <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </div>

          {userLocation ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-lg overflow-hidden h-[400px]">
                <Map
                  initialViewState={{
                    latitude: userLocation.latitude,
                    longitude: userLocation.longitude,
                    zoom: 12
                  }}
                  style={{ width: '100%', height: '100%' }}
                  mapStyle="mapbox://styles/mapbox/streets-v12"
                  mapboxAccessToken={import.meta.env.VITE_MAPBOX_TOKEN}
                >
                  {/* Map markers would go here */}
                </Map>
              </div>
              <div className="space-y-4 overflow-y-auto max-h-[400px] pr-2">
                {loading ? (
                  <div className="flex justify-center items-center h-full">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
                  </div>
                ) : nearbyProperties.length > 0 ? (
                  nearbyProperties.map(property => (
                    <div key={property.id} className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow flex">
                      <img
                        src={property.images?.[0]?.url || "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80"}
                        alt={property.title}
                        className="w-24 h-24 object-cover rounded-md mr-4"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{property.title}</h3>
                        <p className="text-gray-600 text-sm">{property.address}, {property.city}</p>
                        <p className="text-blue-600 font-bold mt-1">₹{property.price.toLocaleString()}</p>
                        <div className="flex text-sm text-gray-500 mt-1">
                          {property.bedrooms && <span className="mr-3">{property.bedrooms} Beds</span>}
                          {property.bathrooms && <span className="mr-3">{property.bathrooms} Baths</span>}
                          {property.area_sqft && <span>{property.area_sqft} sq.ft</span>}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500">
                    <Compass className="h-12 w-12 mb-2" />
                    <p>No properties found nearby</p>
                    <p className="text-sm">Try expanding your search area</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-8 rounded-lg shadow-sm text-center">
              <Compass className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Enable Location Services</h3>
              <p className="text-gray-600 mb-4">Allow location access to see properties near you</p>
              <button 
                onClick={() => {
                  navigator.geolocation.getCurrentPosition(
                    (position) => {
                      setUserLocation({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude
                      });
                    },
                    (error) => {
                      console.error('Error getting location:', error);
                    }
                  );
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Enable Location
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Recently Added Section */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Recently Added</h2>
              <p className="text-gray-600 mt-2">The latest properties on the market</p>
            </div>
            <Link to="/search?sort=newest" className="text-blue-600 hover:text-blue-800 flex items-center">
              View all <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {recentProperties.map(property => (
                <Link 
                  key={property.id} 
                  to={`/property/${property.id}`}
                  className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="relative h-36">
                    <img
                      src={property.images?.[0]?.url || "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80"}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 bg-blue-600 text-white px-2 py-1 rounded text-xs">
                      {property.listing_type === 'rent' ? 'For Rent' : 'For Sale'}
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                      <p className="text-white font-semibold text-sm truncate">{property.title}</p>
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="text-blue-600 font-bold text-sm">
                      ₹{property.price.toLocaleString()}
                      {property.listing_type === 'rent' && '/month'}
                    </p>
                    <div className="flex items-center text-gray-600 text-xs mt-1">
                      <Clock className="h-3 w-3 mr-1" />
                      <span>Added {new Date(property.created_at || '').toLocaleDateString()}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Popular Searches Section */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Popular Searches</h2>
            <p className="text-gray-600 mt-2">Discover trending locations and property types</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {popularSearches.map(search => (
              <Link 
                key={search.id} 
                to={`/search?query=${search.name}`}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-4 text-center"
              >
                <h3 className="font-semibold text-lg mb-1">{search.name}</h3>
                <p className="text-gray-600 text-sm">{search.count} properties</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">How RealtyHub Works</h2>
          
          <div className="grid md:grid-cols-4 gap-8">
            <div className="relative">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-full text-2xl font-bold mb-4">1</div>
                <h3 className="text-xl font-semibold mb-2">Search Properties</h3>
                <p className="text-gray-600">
                  Browse thousands of verified listings with detailed information and high-quality photos.
                </p>
              </div>
              <div className="hidden md:block absolute top-10 right-0 w-full h-1 bg-blue-200">
                <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-blue-600 rounded-full"></div>
              </div>
            </div>

            <div className="relative">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-full text-2xl font-bold mb-4">2</div>
                <h3 className="text-xl font-semibold mb-2">Connect Directly</h3>
                <p className="text-gray-600">
                  Contact verified owners directly without intermediaries or spam calls.
                </p>
              </div>
              <div className="hidden md:block absolute top-10 right-0 w-full h-1 bg-blue-200">
                <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-blue-600 rounded-full"></div>
              </div>
            </div>

            <div className="relative">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-full text-2xl font-bold mb-4">3</div>
                <h3 className="text-xl font-semibold mb-2">Schedule Visits</h3>
                <p className="text-gray-600">
                  Book property visits at your convenience through our secure platform.
                </p>
              </div>
              <div className="hidden md:block absolute top-10 right-0 w-full h-1 bg-blue-200">
                <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-blue-600 rounded-full"></div>
              </div>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-full text-2xl font-bold mb-4">4</div>
              <h3 className="text-xl font-semibold mb-2">Find Your Home</h3>
              <p className="text-gray-600">
                Make informed decisions with our detailed property information and transparent process.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">What Our Users Say</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-blue-600 font-bold text-xl">R</span>
                </div>
                <div>
                  <h4 className="font-semibold">Rahul Sharma</h4>
                  <p className="text-gray-600 text-sm">Mumbai</p>
                </div>
              </div>
              <p className="text-gray-700">
                "I was tired of getting spam calls from other property sites. RealtyHub was a breath of fresh air with its direct connection to verified owners and no unwanted calls."
              </p>
              <div className="flex text-yellow-400 mt-4">
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-blue-600 font-bold text-xl">P</span>
                </div>
                <div>
                  <h4 className="font-semibold">Priya Patel</h4>
                  <p className="text-gray-600 text-sm">Bangalore</p>
                </div>
              </div>
              <p className="text-gray-700">
                "The map search feature made it so easy to find properties in my preferred neighborhood. I found my dream apartment in just two days!"
              </p>
              <div className="flex text-yellow-400 mt-4">
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                  <span className="text-blue-600 font-bold text-xl">A</span>
                </div>
                <div>
                  <h4 className="font-semibold">Arjun Mehta</h4>
                  <p className="text-gray-600 text-sm">Delhi</p>
                </div>
              </div>
              <p className="text-gray-700">
                "What I love most about RealtyHub is the absence of fake listings. Every property I visited was exactly as described on the platform."
              </p>
              <div className="flex text-yellow-400 mt-4">
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5 fill-current" />
                <Star className="h-5 w-5" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Download App Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-blue-600 rounded-2xl overflow-hidden">
            <div className="flex flex-col md:flex-row">
              <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
                <h2 className="text-3xl font-bold text-white mb-4">Download Our Mobile App</h2>
                <p className="text-blue-100 mb-6">
                  Get instant notifications for new properties, save your searches, and connect with property owners on the go.
                </p>
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                  <a href="#" className="bg-black text-white px-6 py-3 rounded-lg flex items-center justify-center hover:bg-gray-900 transition-colors">
                    <svg className="h-6 w-6 mr-2" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.707,9.293l-5-5c-0.391-0.391-1.023-0.391-1.414,0l-5,5c-0.391,0.391-0.391,1.023,0,1.414 s1.023,0.391,1.414,0L12,7.414l4.293,4.293C16.488,11.902,16.744,12,17,12s0.512-0.098,0.707-0.293 C18.098,11.316,18.098,9.684,17.707,9.293z M12,3c-4.971,0-9,4.029-9,9s4.029,9,9,9s9-4.029,9-9S16.971,3,12,3z M12,19 c-3.86,0-7-3.14-7-7s3.14-7,7-7s7,3.14,7,7S15.86,19,12,19z"></path>
                    </svg>
                    <div>
                      <div className="text-xs">Download on the</div>
                      <div className="text-xl font-semibold">App Store</div>
                    </div>
                  </a>
                  <a href="#" className="bg-black text-white px-6 py-3 rounded-lg flex items-center justify-center hover:bg-gray-900 transition-colors">
                    <svg className="h-6 w-6 mr-2" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3,20.5v-17C3,2.673,3.673,2,4.5,2h15C20.327,2,21,2.673,21,3.5v17c0,0.827-0.673,1.5-1.5,1.5h-15 C3.673,22,3,21.327,3,20.5z M7.5,6C6.673,6,6,6.673,6,7.5S6.673,9,7.5,9S9,8.327,9,7.5S8.327,6,7.5,6z M7.5,11 C6.673,11,6,11.673,6,12.5S6.673,14,7.5,14S9,13.327,9,12.5S8.327,11,7.5,11z M7.5,16c-0.827,0-1.5,0.673-1.5,1.5 S6.673,19,7.5,19S9,18.327,9,17.5S8.327,16,7.5,16z M16.5,6h-5C11.224,6,11,6.224,11,6.5S11.224,7,11.5,7h5 C16.776,7,17,6.776,17,6.5S16.776,6,16.5,6z M16.5,11h-5c-0.276,0-0.5,0.224-0.5,0.5s0.224,0.5,0.5,0.5h5 c0.276,0,0.5-0.224,0.5-0.5S16.776,11,16.5,11z M16.5,16h-5c-0.276,0-0.5,0.224-0.5,0.5s0.224,0.5,0.5,0.5h5 c0.276,0,0.5-0.224,0.5-0.5S16.776,16,16.5,16z"></path>
                    </svg>
                    <div>
                      <div className="text-xs">GET IT ON</div>
                      <div className="text-xl font-semibold">Google Play</div>
                    </div>
                  </a>
                </div>
              </div>
              <div className="md:w-1/2 relative">
                <img 
                  src="https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&q=80" 
                  alt="Mobile app" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-transparent md:bg-none"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;