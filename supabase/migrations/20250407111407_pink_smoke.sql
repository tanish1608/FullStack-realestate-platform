/*
  # Add more properties in Bangalore

  1. New Properties
    - Add 10 more properties across different Bangalore neighborhoods
    - Include varied property types and price ranges
    - Add realistic coordinates for accurate map display

  2. Changes
    - Insert new property records
    - Add corresponding property images
*/

-- Insert more demo properties in different Bangalore areas
INSERT INTO properties (
  title, description, property_type, price, bedrooms, bathrooms, area_sqft,
  address, city, state, zip_code, latitude, longitude, listing_type, status
) VALUES
  (
    'Garden Apartment in Richmond Town',
    'Beautiful 3BHK apartment with private garden space and modern amenities',
    'Apartment',
    18500000,
    3,
    3.5,
    2100,
    'Richmond Road',
    'Bangalore',
    'Karnataka',
    '560025',
    12.9667,
    77.6099,
    'Sale',
    'available'
  ),
  (
    'Smart Home in HSR Layout',
    'Fully automated 4BHK villa with solar panels and modern security systems',
    'Villa',
    42000000,
    4,
    4,
    3800,
    'Sector 2, HSR Layout',
    'Bangalore',
    'Karnataka',
    '560102',
    12.9116,
    77.6474,
    'Sale',
    'available'
  ),
  (
    'Lake View Apartment in Hebbal',
    'Premium 3BHK apartment overlooking Hebbal Lake with luxury amenities',
    'Apartment',
    16500000,
    3,
    3,
    1950,
    'Hebbal Lake Road',
    'Bangalore',
    'Karnataka',
    '560024',
    13.0355,
    77.5939,
    'Sale',
    'available'
  ),
  (
    'Eco-friendly Villa in Yelahanka',
    'Sustainable 4BHK villa with rainwater harvesting and organic garden',
    'Villa',
    28000000,
    4,
    4.5,
    4200,
    'New Town, Yelahanka',
    'Bangalore',
    'Karnataka',
    '560064',
    13.0994,
    77.5967,
    'Sale',
    'available'
  ),
  (
    'Luxury Penthouse in Sadashivanagar',
    'Exclusive 5BHK penthouse with private pool and terrace garden',
    'Apartment',
    95000000,
    5,
    5.5,
    6500,
    'Sadashivanagar Main Road',
    'Bangalore',
    'Karnataka',
    '560080',
    13.0048,
    77.5800,
    'Sale',
    'available'
  ),
  (
    'Modern Office Space in Electronic City',
    'Ready-to-move office space with modern infrastructure',
    'Commercial',
    45000000,
    null,
    4,
    4000,
    'Phase 1, Electronic City',
    'Bangalore',
    'Karnataka',
    '560100',
    12.8399,
    77.6770,
    'Sale',
    'available'
  ),
  (
    'Compact Studio in Marathahalli',
    'Well-designed studio apartment perfect for professionals',
    'Apartment',
    4500000,
    1,
    1,
    500,
    'Outer Ring Road, Marathahalli',
    'Bangalore',
    'Karnataka',
    '560037',
    12.9591,
    77.6974,
    'Sale',
    'available'
  ),
  (
    'Family Home in Malleswaram',
    'Traditional 3BHK house with modern amenities in prime location',
    'House',
    22000000,
    3,
    3,
    2200,
    '8th Cross, Malleswaram',
    'Bangalore',
    'Karnataka',
    '560003',
    13.0027,
    77.5705,
    'Sale',
    'available'
  ),
  (
    'Premium Villa in Dollars Colony',
    'Luxurious 4BHK villa with home theater and gym',
    'Villa',
    55000000,
    4,
    4.5,
    4800,
    'Dollars Colony, RMV 2nd Stage',
    'Bangalore',
    'Karnataka',
    '560094',
    13.0282,
    77.5705,
    'Sale',
    'available'
  ),
  (
    'Retail Space in Jayanagar',
    'Prime retail space in busy shopping district',
    'Commercial',
    35000000,
    null,
    2,
    2000,
    '4th Block, Jayanagar',
    'Bangalore',
    'Karnataka',
    '560041',
    12.9252,
    77.5844,
    'Sale',
    'available'
  );

-- Insert property images for new properties
INSERT INTO property_images (property_id, url, is_primary) 
SELECT 
  id,
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80',
  true
FROM properties 
WHERE created_at > (SELECT MAX(created_at) FROM property_images);