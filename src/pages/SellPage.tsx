import React from 'react';
import { Building, Camera, Users, CheckCircle, Plus, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../lib/hooks/useAuth';

const SellPage = () => {
  const { user } = useAuth();

  const steps = [
    {
      icon: Building,
      title: 'List Your Property',
      description: 'Create a detailed listing with photos and information about your property',
    },
    {
      icon: Camera,
      title: 'Professional Photos',
      description: 'Get professional photography services to showcase your property',
    },
    {
      icon: Users,
      title: 'Connect with Buyers',
      description: 'Reach verified buyers actively looking for properties like yours',
    },
    {
      icon: CheckCircle,
      title: 'Close the Deal',
      description: 'Get support throughout the negotiation and closing process',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Sell Your Property with Confidence
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
          List your property with us and reach thousands of potential buyers. 
          Our expert team will guide you through every step of the selling process.
        </p>
        
        {user ? (
          <div className="space-y-4">
            <Link
              to="/add-property"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Your Property
            </Link>
            <p className="text-sm text-gray-600">
              Welcome back, {user.email}! Ready to list your property?
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <Link
              to="/login"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <LogIn className="h-5 w-5 mr-2" />
              Sign in to List Property
            </Link>
            <p className="text-sm text-gray-600">
              Don't have an account? <Link to="/register" className="text-blue-600 hover:text-blue-700">Register here</Link>
            </p>
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
        {steps.map((step, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow-sm">
            <div className="inline-block p-3 bg-blue-50 rounded-lg mb-4">
              <step.icon className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
            <p className="text-gray-600">{step.description}</p>
          </div>
        ))}
      </div>

      {user && (
        <div className="bg-blue-50 rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-gray-600 mb-6">
            Our team is here to help you every step of the way. Click below to create your property listing.
          </p>
          <Link
            to="/add-property"
            className="inline-flex items-center px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Listing
          </Link>
        </div>
      )}
    </div>
  );
};

export default SellPage;