# FullStack Real Estate Platform

A modern, full-stack real estate platform built with React, TypeScript, and Supabase. This application provides a comprehensive solution for property listings, search, user management, and interactive mapping features.

<!-- Add banner image here -->

![Platform Banner](./docs/images/home.jpg)
![Features Overview](./docs/images/why.jpg)
![Buy properties page](./docs/images/buy.jpg)
![Sell Properties page](./docs/images/sell.jpg)

## 🚀 Features

### Core Functionality

- **Property Listings**: Browse, search, and filter properties with advanced criteria
- **Interactive Maps**: Mapbox integration with property markers and geographical data
- **User Authentication**: Secure login/registration with Supabase Auth
- **Property Management**: Add, edit, and manage property listings
- **Dashboard**: Comprehensive user dashboard for property owners and agents
- **Property Comparison**: Side-by-side property comparison tool
- **Favorites System**: Save and manage favorite properties
- **Agent Profiles**: Connect with real estate agents

### Technical Features

- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Real-time Updates**: Live data synchronization with Supabase
- **File Upload**: Image upload for property listings
- **Geographic Data**: KML/GeoJSON support for location mapping
- **State Management**: Zustand for efficient state management
- **TypeScript**: Full type safety across the application

<!-- Add features showcase images here -->



## 🛠️ Tech Stack

### Frontend

- **React 18** - Modern React with hooks and functional components
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Mapbox GL** - Interactive maps and geolocation
- **Lucide React** - Modern icon library
- **Zustand** - Lightweight state management

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web application framework
- **TypeScript** - Server-side type safety
- **Supabase** - Backend-as-a-Service (Database, Auth, Storage)
- **Multer** - File upload middleware
- **CORS** - Cross-origin resource sharing

### Database & Services

- **Supabase (PostgreSQL)** - Primary database
- **Supabase Auth** - Authentication service
- **Supabase Storage** - File storage service


## 📋 Prerequisites

Before running this application, ensure you have:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Supabase account** and project
- **Mapbox account** and API key

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/tanish1608/FullStack-realestate-platform.git
cd FullStack-realestate-platform
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Mapbox Configuration
VITE_MAPBOX_TOKEN=your_mapbox_access_token

# Server Configuration
PORT=3001
```

### 4. Database Setup

Run the Supabase migrations:

```bash
# If using Supabase CLI
supabase db push

# Or manually run the migration files in supabase/migrations/
```

### 5. Start Development Servers

```bash
# Start both frontend and backend
npm run dev

# Or start individually
npm run dev:frontend  # Frontend on http://localhost:5173
npm run dev:backend   # Backend on http://localhost:3001
```


## 📁 Project Structure

```
FullStack-RealestatePlatform/
├── backend/                 # Express.js backend
│   ├── config/             # Configuration files
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   └── types/             # TypeScript types
├── src/                   # React frontend
│   ├── components/        # Reusable components
│   ├── pages/            # Page components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities and configurations
│   ├── types/            # TypeScript interfaces
│   └── utils/            # Helper functions
├── supabase/             # Database migrations
└── public/               # Static assets
```

## 🔧 Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run dev:frontend` - Start only the frontend (Vite)
- `npm run dev:backend` - Start only the backend (Express)
- `npm run build` - Build the application for production
- `npm run lint` - Run ESLint for code quality
- `npm run preview` - Preview the production build

## 📊 Database Schema

The application uses the following main tables:

- **properties** - Property listings and details
- **users** - User profiles and authentication
- **favorites** - User favorite properties
- **agents** - Real estate agent profiles
- **property_images** - Property photo storage



## 🗺️ API Endpoints

### Properties

- `GET /api/properties` - Get all properties
- `POST /api/properties` - Create new property
- `GET /api/properties/:id` - Get property by ID
- `PUT /api/properties/:id` - Update property
- `DELETE /api/properties/:id` - Delete property

### Dashboard

- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/properties` - Get user's properties


## 🎨 UI Components

### Main Components

- **PropertyCard** - Property listing display
- **SearchFilters** - Advanced search functionality
- **PropertyMarker** - Map markers for properties
- **Navbar** - Navigation component
- **SearchBar** - Property search interface

### Pages

- **HomePage** - Landing page with featured properties
- **SearchPage** - Property search and filtering
- **PropertyDetails** - Detailed property view
- **DashboardPage** - User dashboard
- **AddPropertyPage** - Property listing creation


## 🔐 Authentication

The application uses Supabase Auth for user management:

- Email/password authentication
- Session management
- Protected routes
- User profile management

## 📱 Responsive Design

The platform is fully responsive and optimized for:

- **Desktop** (1024px+)
- **Tablet** (768px - 1023px)
- **Mobile** (320px - 767px)


## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify)

1. Build the project: `npm run build`
2. Deploy the `dist` folder
3. Configure environment variables

### Backend Deployment (Railway/Heroku)

1. Deploy the backend folder
2. Set environment variables
3. Configure database connection


## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Tanish Vardhineni**

- GitHub: [@tanish1608](https://github.com/tanish1608)
- LinkedIn: [Your LinkedIn Profile]

## 🙏 Acknowledgments

- [Supabase](https://supabase.com/) for the backend infrastructure
- [Mapbox](https://www.mapbox.com/) for mapping services
- [Tailwind CSS](https://tailwindcss.com/) for the UI framework
- [React](https://reactjs.org/) community for excellent documentation

## 📞 Support

If you have any questions or need help, please:

1. Check the [Issues](https://github.com/tanish1608/FullStack-realestate-platform/issues) page
2. Create a new issue if your question isn't answered
3. Reach out via email or LinkedIn

---

**Built with ❤️ using modern web technologies**
