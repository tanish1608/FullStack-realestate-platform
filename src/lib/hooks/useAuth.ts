import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import { getCurrentUser } from '../api';

export const useAuth = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error('Auth check failed:', error);
        setUser(null);
      }
    };

    checkAuth();
  }, [setUser]);

  const requireAuth = (callback: () => void) => {
    if (!user) {
      navigate('/login');
      return;
    }
    callback();
  };

  return { user, requireAuth };
};