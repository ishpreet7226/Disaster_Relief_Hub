import Link from 'next/link'
import {
  ExclamationTriangleIcon,
  MapPinIcon,
  UserGroupIcon,
  ShieldCheckIcon,
  ClockIcon,
  WifiIcon,
  CloudIcon
} from '@heroicons/react/24/outline'
import WeatherWidget from '@/components/WeatherWidget'

const features = [
  {
    name: 'Emergency Alerts',
    description: 'Stay informed with real-time emergency alerts and warnings in your area.',
    icon: ExclamationTriangleIcon,
    href: '/alerts',
    color: 'bg-red-500'
  },
  {
    name: 'Weather & Environment',
    description: 'Monitor live weather conditions, air quality, and environmental alerts.',
    icon: CloudIcon,
    href: '/weather',
    color: 'bg-blue-500'
  },
  {
    name: 'Shelter Finder',
    description: 'Locate nearby emergency shelters with real-time availability and amenities.',
    icon: MapPinIcon,
    href: '/shelters',
    color: 'bg-green-500'
  },
  {
    name: 'Missing Persons',
    description: 'Report and track missing persons with offline-capable data storage.',
    icon: UserGroupIcon,
    href: '/missing-persons',
    color: 'bg-purple-500'
  }
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat'
          }}></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl md:text-6xl">
              Disaster Relief Hub
            </h1>
            <p className="mt-6 max-w-3xl mx-auto text-xl text-gray-600 sm:text-2xl">
              Your comprehensive emergency response companion. Stay safe, stay informed, and stay connected during disasters.
            </p>
            <div className="mt-10 flex justify-center">
              <Link
                href="/alerts"
                className="inline-flex items-center px-8 py-4 border border-transparent text-lg font-medium rounded-md text-white bg-red-600 hover:bg-red-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              >
                <ExclamationTriangleIcon className="h-6 w-6 mr-2" />
                View Emergency Alerts
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Weather Widget */}
        <div className="mb-16">
          <WeatherWidget />
        </div>

        {/* PWA Features */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-16">
          <div className="flex items-center space-x-3 mb-6">
            <ShieldCheckIcon className="h-8 w-8 text-red-500" />
            <h2 className="text-2xl font-bold text-gray-900">Progressive Web App Features</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center space-x-4">
              <WifiIcon className="h-8 w-8 text-blue-500" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Offline Capability</h3>
                <p className="text-gray-600">Works offline with cached data and syncs when connection is restored</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <ShieldCheckIcon className="h-8 w-8 text-red-500" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Installable</h3>
                <p className="text-gray-600">Install on any device for quick access during emergencies</p>
              </div>
            </div>
          </div>
        </div>

        {/* Current Status Dashboard */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Current Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-red-100 rounded-full">
                  <ExclamationTriangleIcon className="h-8 w-8 text-red-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">4</div>
              <div className="text-sm font-medium text-gray-600">Active Alerts</div>
            </div>
            
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-green-100 rounded-full">
                  <MapPinIcon className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">5</div>
              <div className="text-sm font-medium text-gray-600">Available Shelters</div>
            </div>
            
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-purple-100 rounded-full">
                  <UserGroupIcon className="h-8 w-8 text-purple-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">12</div>
              <div className="text-sm font-medium text-gray-600">Missing Persons</div>
            </div>
            
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-blue-100 rounded-full">
                  <ClockIcon className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">&lt; 5min</div>
              <div className="text-sm font-medium text-gray-600">Response Time</div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 mb-16">
          {features.map((feature) => (
            <Link
              key={feature.name}
              href={feature.href}
              className="group relative bg-white p-8 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
            >
              <div className="flex flex-col items-center text-center">
                <div className={`p-4 rounded-lg ${feature.color} text-white mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-red-600 transition-colors">
                  {feature.name}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
                <div className="mt-6 text-red-600 font-medium group-hover:text-red-700">
                  Learn more →
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Emergency Contacts */}
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-8">
          <h3 className="text-2xl font-bold text-red-800 mb-6">Emergency Contacts - Punjab, India</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-lg font-semibold text-red-700 mb-2">Police</div>
              <div className="text-2xl font-bold text-red-600">100</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-red-700 mb-2">Ambulance</div>
              <div className="text-2xl font-bold text-red-600">102</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-red-700 mb-2">Fire Department</div>
              <div className="text-2xl font-bold text-red-600">101</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-red-700 mb-2">Disaster Management</div>
              <div className="text-2xl font-bold text-red-600">108</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-red-700 mb-2">NDRF</div>
              <div className="text-2xl font-bold text-red-600">011-24363260</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-red-700 mb-2">Punjab Disaster</div>
              <div className="text-2xl font-bold text-red-600">0172-2704100</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
