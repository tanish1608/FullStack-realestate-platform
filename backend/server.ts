import express from 'express';
import cors from 'cors';
import { config } from './config';
import propertyRoutes from './routes/propertyRoutes';
import dashboardRoutes from './routes/dashboardRoutes';

const app = express();

// Middleware
app.use(cors(config.server.cors));
app.use(express.json());

// Routes
app.use('/api/properties', propertyRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Error handling
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something broke!' });
});

// Start server
app.listen(config.server.port, () => {
  console.log(`Server running on port ${config.server.port}`);
});