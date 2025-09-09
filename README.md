# Disaster Relief Hub - Progressive Web App

A comprehensive Next.js Progressive Web App for disaster relief management, featuring offline capabilities, real-time alerts, shelter finding, and missing persons tracking.

## Features

### 🚨 Emergency Alerts
- Real-time emergency alerts and warnings
- Location-based filtering
- Offline caching with IndexedDB
- Severity-based color coding
- Automatic refresh and cache management

### 🏠 Shelter Finder
- Interactive map with Leaflet.js
- Real-time shelter availability
- Capacity and occupancy tracking
- Amenities and contact information
- Offline map functionality

### 👥 Missing Persons
- Add and manage missing persons records
- Offline data storage with IndexedDB
- Search and filter capabilities
- Status tracking (missing, found, safe)
- Contact information management

### 🌐 PWA Features
- **Offline Support**: Works without internet connection
- **Installable**: Can be installed on any device
- **Service Worker**: Advanced caching strategies
- **Background Sync**: Data synchronization when online
- **Push Notifications**: Emergency alert notifications
- **Responsive Design**: Works on all screen sizes

## Tech Stack

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **IndexedDB** - Offline data storage (via idb package)
- **Leaflet.js** - Interactive maps
- **Heroicons** - Beautiful SVG icons

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd disaster-relief-hub
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

## PWA Installation

### Desktop (Chrome/Edge)
1. Open the app in your browser
2. Look for the install button in the address bar
3. Click "Install" to add to your desktop

### Mobile (iOS/Android)
1. Open the app in your mobile browser
2. Tap the share button
3. Select "Add to Home Screen"

## Offline Usage

The app is designed to work offline:

- **Alerts**: Cached alerts are available offline
- **Shelters**: Shelter information is cached for offline viewing
- **Missing Persons**: All data is stored locally in IndexedDB
- **Maps**: Basic map functionality works offline (with cached tiles)

## Data Storage

### IndexedDB Structure
- `missingPersons`: Local storage for missing persons data
- `alertCache`: Cached emergency alerts
- `shelterCache`: Cached shelter information

### Service Worker Caching
- Static assets (HTML, CSS, JS)
- API responses
- Images and icons
- Offline fallback pages

## API Integration

The app uses mock JSON files for demonstration:
- `/data/alerts.json` - Emergency alerts
- `/data/shelters.json` - Shelter information

In production, these would be replaced with real API endpoints.

## Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Emergency Contacts

- **Emergency Services**: 911
- **Disaster Relief Hotline**: 1-800-DISASTER
- **FEMA**: 1-800-621-FEMA

---

Built with ❤️ for disaster relief and emergency response.