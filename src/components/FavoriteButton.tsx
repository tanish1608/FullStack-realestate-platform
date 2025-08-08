import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { useAuth } from '../lib/hooks/useAuth';
import { supabase } from '../lib/supabase';

interface FavoriteButtonProps {
  propertyId: string;
  className?: string;
}

const FavoriteButton: React.FC<FavoriteButtonProps> = ({ propertyId, className }) => {
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkFavoriteStatus = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('favorites')
          .select('id')
          .eq('user_id', user.id)
          .eq('property_id', propertyId)
          .limit(1);

        if (error) throw error;
        setIsFavorite(data && data.length > 0);
      } catch (error) {
        console.error('Error checking favorite status:', error);
      } finally {
        setLoading(false);
      }
    };

    checkFavoriteStatus();
  }, [propertyId, user]);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      // Redirect to login or show login modal
      return;
    }

    try {
      setLoading(true);

      if (isFavorite) {
        // Remove from favorites
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('property_id', propertyId);

        if (error) throw error;
        setIsFavorite(false);
      } else {
        // Add to favorites
        const { error } = await supabase
          .from('favorites')
          .insert({
            user_id: user.id,
            property_id: propertyId
          });

        if (error) throw error;
        setIsFavorite(true);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggleFavorite}
      disabled={loading}
      className={`group relative p-2 rounded-full transition-colors ${
        isFavorite
          ? 'bg-red-100 text-red-600'
          : 'bg-white/80 text-gray-600 hover:bg-red-100 hover:text-red-600'
      } ${className}`}
    >
      <Heart
        className={`h-5 w-5 ${loading ? 'animate-pulse' : ''}`}
        fill={isFavorite ? 'currentColor' : 'none'}
      />
      <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
        {isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      </span>
    </button>
  );
};

export default FavoriteButton;