import React from 'react';
import { Star, MapPin, Phone, Mail } from 'lucide-react';

const AgentsPage = () => {
  const agents = [
    {
      name: 'Sarah Johnson',
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80',
      rating: 4.9,
      reviews: 124,
      location: 'Indiranagar, Bangalore',
      specialization: 'Luxury Properties',
      experience: '8 years',
      properties: 156,
    },
    {
      name: 'Michael Chen',
      photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80',
      rating: 4.8,
      reviews: 98,
      location: 'Whitefield, Bangalore',
      specialization: 'Residential Properties',
      experience: '6 years',
      properties: 112,
    },
    {
      name: 'Priya Patel',
      photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80',
      rating: 4.7,
      reviews: 86,
      location: 'HSR Layout, Bangalore',
      specialization: 'Commercial Properties',
      experience: '5 years',
      properties: 89,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Find the Perfect Real Estate Agent
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Connect with experienced agents who can help you navigate the real estate market
          and find your dream property.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {agents.map((agent, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="relative">
              <img
                src={agent.photo}
                alt={agent.name}
                className="w-full h-64 object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                <h3 className="text-xl font-semibold text-white">{agent.name}</h3>
                <div className="flex items-center text-white">
                  <Star className="h-4 w-4 text-yellow-400 mr-1" />
                  <span>{agent.rating}</span>
                  <span className="mx-1">•</span>
                  <span>{agent.reviews} reviews</span>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex items-center text-gray-600 mb-2">
                <MapPin className="h-4 w-4 mr-2" />
                <span>{agent.location}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">Specialization</p>
                  <p className="font-medium">{agent.specialization}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Experience</p>
                  <p className="font-medium">{agent.experience}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Properties Sold</p>
                  <p className="font-medium">{agent.properties}</p>
                </div>
              </div>

              <div className="flex space-x-2">
                <button className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700">
                  <Phone className="h-4 w-4" />
                  <span>Call</span>
                </button>
                <button className="flex-1 flex items-center justify-center space-x-2 border border-blue-600 text-blue-600 py-2 px-4 rounded-lg hover:bg-blue-50">
                  <Mail className="h-4 w-4" />
                  <span>Email</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AgentsPage;