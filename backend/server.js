import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configure multer for image uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

// Configure CORS with specific options
app.use(cors({
  origin: ['http://localhost:5173', 'https://localhost:5173'], // Allow both HTTP and HTTPS
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(express.json());

// Initialize Supabase client with service role key for admin operations
const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY, // Use service role key instead of anon key
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  }
);

// Routes
app.get('/api/properties', async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      zoom,
      search,
      minPrice,
      maxPrice,
      propertyType,
      bedrooms,
      bathrooms,
      minArea
    } = req.query;

    let query = supabase
      .from('properties')
      .select('*')
      .eq('status', 'available');

    // Add viewport bounds filtering if coordinates are provided
    if (latitude && longitude) {
      const radiusKm = zoom ? Math.max(20 - Number(zoom), 1) * 10 : 10;
      const degLatKm = 110.574;
      const degLonKm = 111.320 * Math.cos(Number(latitude) * (Math.PI / 180));
      
      const deltaLat = radiusKm / degLatKm;
      const deltaLon = radiusKm / degLonKm;

      query = query
        .gte('latitude', Number(latitude) - deltaLat)
        .lte('latitude', Number(latitude) + deltaLat)
        .gte('longitude', Number(longitude) - deltaLon)
        .lte('longitude', Number(longitude) + deltaLon);
    }

    // Add search filter
    if (search) {
      query = query.or(`city.ilike.%${search}%,address.ilike.%${search}%`);
    }

    // Add price range filter
    if (minPrice) query = query.gte('price', minPrice);
    if (maxPrice) query = query.lte('price', maxPrice);

    // Add property type filter
    if (propertyType) {
      const types = Array.isArray(propertyType) ? propertyType : [propertyType];
      query = query.in('property_type', types);
    }

    // Add bedrooms filter
    if (bedrooms) query = query.gte('bedrooms', bedrooms);

    // Add bathrooms filter
    if (bathrooms) query = query.gte('bathrooms', bathrooms);

    // Add area filter
    if (minArea) query = query.gte('area_sqft', minArea);

    const { data, error, count } = await query;

    if (error) throw error;

    res.json({
      properties: data || [],
      total: count || 0
    });
  } catch (error) {
    console.error('Error fetching properties:', error);
    res.status(500).json({ error: 'Failed to fetch properties' });
  }
});

app.get('/api/properties/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data: property, error: propertyError } = await supabase
      .from('properties')
      .select('*')
      .eq('id', id)
      .single();

    if (propertyError) throw propertyError;

    const { data: images, error: imagesError } = await supabase
      .from('property_images')
      .select('url, is_primary')
      .eq('property_id', id);

    if (imagesError) throw imagesError;

    res.json({
      ...property,
      images: images || []
    });
  } catch (error) {
    console.error('Error fetching property:', error);
    res.status(500).json({ error: 'Failed to fetch property' });
  }
});

app.post('/api/properties', async (req, res) => {
  try {
    const propertyData = req.body;
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ error: 'No authorization header' });
    }

    // Extract the token
    const token = authHeader.replace('Bearer ', '');

    // Get user data from the token
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      return res.status(401).json({ error: 'Invalid authentication token' });
    }

    // Validate required fields
    const requiredFields = [
      'title',
      'property_type',
      'price',
      'address',
      'city',
      'state',
      'zip_code',
      'latitude',
      'longitude',
      'listing_type'
    ];

    const missingFields = requiredFields.filter(field => !propertyData[field]);
    if (missingFields.length > 0) {
      return res.status(400).json({
        error: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    // Validate numeric fields
    const numericFields = {
      price: propertyData.price,
      bedrooms: propertyData.bedrooms,
      bathrooms: propertyData.bathrooms,
      area_sqft: propertyData.area_sqft,
      latitude: propertyData.latitude,
      longitude: propertyData.longitude
    };

    for (const [field, value] of Object.entries(numericFields)) {
      if (value !== undefined && value !== null && isNaN(Number(value))) {
        return res.status(400).json({
          error: `Invalid numeric value for field: ${field}`
        });
      }
    }

    // Set the owner_id to the authenticated user's ID
    propertyData.owner_id = user.id;

    // Insert property using the service role client (bypasses RLS)
    const { data, error } = await supabase
      .from('properties')
      .insert([propertyData])
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }

    if (!data) {
      throw new Error('No data returned from property insertion');
    }

    res.status(201).json(data);
  } catch (error) {
    console.error('Error creating property:', error);
    res.status(500).json({ 
      error: 'Failed to create property',
      details: error.message
    });
  }
});

app.post('/api/properties/:id/images', upload.array('images'), async (req, res) => {
  try {
    const { id } = req.params;
    const files = req.files;

    if (!files || files.length === 0) {
      throw new Error('No images uploaded');
    }

    const uploadPromises = files.map(async (file, index) => {
      const { data, error } = await supabase.storage
        .from('property-images')
        .upload(`${id}/${file.originalname}`, file.buffer, {
          contentType: file.mimetype,
        });

      if (error) throw error;

      const { data: publicUrl } = supabase.storage
        .from('property-images')
        .getPublicUrl(data.path);

      return supabase
        .from('property_images')
        .insert({
          property_id: id,
          url: publicUrl.publicUrl,
          is_primary: index === 0,
        });
    });

    await Promise.all(uploadPromises);

    res.status(201).json({ message: 'Images uploaded successfully' });
  } catch (error) {
    console.error('Error uploading images:', error);
    res.status(500).json({ error: 'Failed to upload images' });
  }
});

app.put('/api/properties/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const propertyData = req.body;

    const { data, error } = await supabase
      .from('properties')
      .update(propertyData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error('Error updating property:', error);
    res.status(500).json({ error: 'Failed to update property' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});