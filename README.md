# 🍃 Bhoomi Bhojan - Food Waste Redistribution Platform

[![React](https://img.shields.io/badge/React-18.3.1-blue.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0.3-646CFF.svg)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E.svg)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.17-38B2AC.svg)](https://tailwindcss.com/)

> **Redistributing Surplus, Feeding Souls** - A hyper-local food waste redistribution system connecting donors, volunteers, and receivers to prevent food waste and feed those in need.

## 🌟 Features

### 🎯 Multi-Role System
- **Donors** - Submit surplus food donations with location and details
- **Volunteers** - Claim donations, perform quality checks, and deliver food
- **Receivers** - Find nearby food donations and claim them

### 🔐 Secure Authentication
- SMS OTP verification via Supabase Auth + Twilio
- Separate volunteer verification flow
- Session management and persistence
- Dev mode fallback for testing

### 🌍 Hyper-Local Matching
- Geolocation-based donation discovery
- 25km radius for receivers
- 100km radius for facilities
- Google Maps integration for directions

### ✅ Food Quality System
- Comprehensive quality checker
- Time-based safety scoring
- Expiry date validation
- Bad smell detection
- Cooking state assessment

### 🏢 Smart Facility Routing
- Orphanages & Old Age Homes
- Annadashrams & Government Canteens
- Biogas Factories & Biowaste Plants
- Quality-based facility matching

### 🌐 Multilingual Support
- English, Hindi, Telugu, Tamil, Malayalam
- Kannada, Gujarati, Marathi, Punjabi
- Bilingual display mode
- Real-time language switching

### 🎨 Modern UI/UX
- Glassmorphism design
- Smooth animations with Framer Motion
- Responsive mobile-first design
- Animated background effects
- Loading states and transitions

## 🚀 Tech Stack

### Frontend
- **React 18.3.1** - UI library
- **Vite 6.0.3** - Build tool & dev server
- **React Router 7.1.1** - Client-side routing
- **Tailwind CSS 3.4.17** - Utility-first styling
- **Framer Motion 11.15.0** - Animations
- **Lucide React** - Icon library

### Backend
- **Supabase** - Backend as a Service
  - PostgreSQL database
  - Authentication (SMS OTP via Twilio)
  - Real-time subscriptions
  - Row Level Security (RLS)

### UI Components
- **Radix UI** - Accessible component primitives
- **shadcn/ui** - Re-usable component library
- Custom glassmorphic components

## 📁 Project Structure

```
fwdfrontend/
├── src/
│   ├── App.jsx                    # Main React app with routing
│   ├── main.jsx                   # React entry point
│   ├── index.css                  # Global styles
│   │
│   ├── Components/
│   │   ├── AnimatedBackground.jsx # Animated leaf background
│   │   ├── GlassCard.jsx         # Glassmorphic card component
│   │   └── foodqualitychecker.jsx # Food quality assessment
│   │
│   ├── Pages/
│   │   ├── home.jsx              # Landing page
│   │   ├── languageselection.jsx # Language selector
│   │   ├── applogin.jsx          # Login with OTP
│   │   ├── roleselection.jsx     # Role selection screen
│   │   ├── donordashboard.jsx    # Donor interface
│   │   ├── receiverdashboard.jsx # Receiver interface
│   │   └── volunteerdashboard.jsx # Volunteer interface
│   │
│   ├── Backend/
│   │   ├── supabaseConfig.js     # Supabase client setup
│   │   ├── supabaseAdapter.js    # Supabase data operations
│   │   ├── backendAdapter.js     # Backend abstraction layer
│   │   └── base44Client.js       # Mock backend for dev
│   │
│   ├── Utils/
│   │   ├── translations.jsx      # i18n translations
│   │   ├── utils.js              # Utility functions
│   │   └── use-toast.js          # Toast notifications
│   │
│   └── UI Components/            # shadcn/ui components
│       ├── button.jsx
│       ├── input.jsx
│       ├── select.jsx
│       └── ...
│
├── program.html                   # Standalone HTML version
├── index.html                     # Vite entry HTML
├── vite.config.js                # Vite configuration
├── tailwind.config.js            # Tailwind configuration
├── postcss.config.js             # PostCSS configuration
├── package.json                  # Dependencies
└── .env                          # Environment variables
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- Supabase account
- Twilio account (for SMS OTP)

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/bhoomi-bhojan.git
cd bhoomi-bhojan/fwdfrontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Supabase Setup

#### Database Schema
Run the SQL schema from `supabase_setup.sql`:

```sql
-- Tables: profiles, food_entries, facilities
-- Enable Row Level Security (RLS)
-- Set up authentication policies
```

#### Authentication Setup
1. Go to Supabase Dashboard → Authentication → Providers
2. Enable **Phone** provider
3. Configure Twilio credentials:
   - Account SID
   - Auth Token
   - Phone Number

### 5. Start Development Server
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 🎮 Usage

### For Donors
1. Select language
2. Login with mobile number (OTP verification)
3. Choose "Donate Food" role
4. Fill donation details:
   - Food name and type
   - Quantity and unit
   - Pickup address (auto-detect available)
5. Submit donation

### For Volunteers
1. Login and select "Volunteer" role
2. Verify mobile number (separate OTP)
3. View available donations
4. Claim donation for pickup
5. Perform quality check at pickup
6. Mark as delivered

### For Receivers
1. Login and select "Receive Food" role
2. Enable location access
3. Browse nearby donations (within 25km)
4. Select donation
5. Perform quality check
6. Choose destination facility
7. Get directions via Google Maps

## 🔧 Configuration

### Backend Switching
Toggle between mock and Supabase backend:

```env
VITE_USE_MOCK_BACKEND=false  # Use Supabase (production)
VITE_USE_MOCK_BACKEND=true   # Use mock backend (development)
```

### Language Support
Add new languages in `translations.jsx`:

```javascript
export const translations = {
  newLanguage: {
    appName: "App Name",
    // ... other translations
  }
};
```

## 📱 Standalone HTML Version

The project includes a standalone `program.html` file with:
- Complete authentication flow
- Volunteer dashboard
- No build step required
- Direct Supabase integration
- Self-contained CSS and JavaScript

**Usage:**
```bash
# Serve with any static server
npx serve .
# Or open directly in browser
open program.html
```

## 🧪 Testing

### Development Mode
- Uses test OTP: `1234` (localhost only)
- Mock backend available
- Console logging enabled

### Production Mode
- Real SMS OTP via Twilio
- Supabase backend
- Session persistence

## 🚢 Deployment

### Build for Production
```bash
npm run build
```

Output will be in `dist/` directory.

### Deploy to Vercel
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify
```bash
npm install -g netlify-cli
netlify deploy --prod
```

### Environment Variables
Set these in your deployment platform:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Supabase** - Backend infrastructure
- **Twilio** - SMS OTP service
- **shadcn/ui** - UI component library
- **Radix UI** - Accessible primitives
- **Lucide** - Beautiful icons
- **Framer Motion** - Smooth animations

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Email: support@bhoomibhojan.com

## 🗺️ Roadmap

- [ ] Add payment integration for facility charges
- [ ] Implement real-time notifications
- [ ] Add donation history tracking
- [ ] Create admin dashboard
- [ ] Mobile app (React Native)
- [ ] Analytics and reporting
- [ ] Multi-city expansion

---

**Made with ❤️ for a hunger-free world**

*Bhoomi Bhojan - Redistributing Surplus, Feeding Souls*
