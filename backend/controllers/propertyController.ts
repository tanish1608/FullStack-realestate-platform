import { Request, Response } from 'express';
import { PropertyService } from '../services/propertyService';
import type { ApiError, SearchFilters } from '../types';

export class PropertyController {
  static async getProperties(req: Request, res: Response) {
    try {
      const filters: SearchFilters = {
        latitude: req.query.latitude ? Number(req.query.latitude) : undefined,
        longitude: req.query.longitude ? Number(req.query.longitude) : undefined,
        zoom: req.query.zoom ? Number(req.query.zoom) : undefined,
        search: req.query.search as string,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        propertyType: req.query.propertyType ? (req.query.propertyType as string).split(',') : undefined,
        bedrooms: req.query.bedrooms ? Number(req.query.bedrooms) : undefined,
        bathrooms: req.query.bathrooms ? Number(req.query.bathrooms) : undefined,
        minArea: req.query.minArea ? Number(req.query.minArea) : undefined,
      };

      const result = await PropertyService.getProperties(filters);
      res.json(result);
    } catch (error) {
      const apiError = error as ApiError;
      res.status(apiError.statusCode || 500).json({ 
        error: apiError.message || 'Failed to fetch properties' 
      });
    }
  }

  static async getProperty(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const property = await PropertyService.getPropertyById(id);
      res.json(property);
    } catch (error) {
      const apiError = error as ApiError;
      res.status(apiError.statusCode || 500).json({ 
        error: apiError.message || 'Failed to fetch property' 
      });
    }
  }

  static async createProperty(req: Request, res: Response) {
    try {
      const propertyData = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const property = await PropertyService.createProperty(propertyData, userId);
      res.status(201).json(property);
    } catch (error) {
      const apiError = error as ApiError;
      res.status(apiError.statusCode || 500).json({ 
        error: apiError.message || 'Failed to create property' 
      });
    }
  }

  static async uploadImages(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return res.status(400).json({ error: 'No images uploaded' });
      }

      await PropertyService.uploadImages(id, files);
      res.status(201).json({ message: 'Images uploaded successfully' });
    } catch (error) {
      const apiError = error as ApiError;
      res.status(apiError.statusCode || 500).json({ 
        error: apiError.message || 'Failed to upload images' 
      });
    }
  }
}