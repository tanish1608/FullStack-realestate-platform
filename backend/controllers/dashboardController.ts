import { Request, Response } from 'express';
import { DashboardService } from '../services/dashboardService';
import type { ApiError } from '../types';

export class DashboardController {
  static async getUserProperties(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const properties = await DashboardService.getUserProperties(userId);
      return res.json(properties);
    } catch (error) {
      console.error('Error fetching user properties:', error);
      const apiError = error as ApiError;
      return res.status(apiError.statusCode || 500).json({ 
        error: apiError.message || 'Failed to fetch user properties' 
      });
    }
  }

  static async getUserFavorites(req: Request, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const favorites = await DashboardService.getUserFavorites(userId);
      return res.json(favorites);
    } catch (error) {
      console.error('Error fetching user favorites:', error);
      const apiError = error as ApiError;
      return res.status(apiError.statusCode || 500).json({ 
        error: apiError.message || 'Failed to fetch user favorites' 
      });
    }
  }
}