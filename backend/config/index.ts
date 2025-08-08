import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

// Environment variables validation
const requiredEnvVars = [
  'VITE_SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'VITE_MAPBOX_TOKEN'
];

requiredEnvVars.forEach(envVar => {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
});

export const config = {
  supabase: {
    url: process.env.VITE_SUPABASE_URL!,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY!
  },
  mapbox: {
    token: process.env.VITE_MAPBOX_TOKEN!
  },
  server: {
    port: process.env.PORT || 3000,
    cors: {
      origin: ['http://localhost:5173', 'https://localhost:5173'],
      credentials: true
    }
  }
};

// Initialize Supabase client with service role key
export const supabase = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  }
);