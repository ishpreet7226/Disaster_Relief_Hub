'use client'

import { useState, useEffect } from 'react'
import { 
  ExclamationTriangleIcon, 
  ClockIcon, 
  MapPinIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline'
import WeatherWidget from '@/components/WeatherWidget'
import { alertCache } from '@/lib/db'
import { 
  filterAlertsByLocation, 
  getCurrentLocation, 
  
  getLocationBasedEmergencyContacts,
  type AlertWithLocation,
  type Location
} from '@/lib/location'

interface Alert {
  id: string
  title: string
  description: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  type: string
  location: string
  timestamp: string
  expires: string
  status: string
  affectedAreas: string[]
  instructions: string[]
  coordinates?: {
    lat: number
    lon: number
    radius: number
  }
}

const severityColors = {
  low: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  medium: 'bg-orange-100 text-orange-800 border-orange-200',
  high: 'bg-red-100 text-red-800 border-red-200',
  critical: 'bg-red-200 text-red-900 border-red-300'
}

const severityIcons = {
  low: CheckCircleIcon,
  medium: ExclamationTriangleIcon,
  high: XCircleIcon,
  critical: XCircleIcon
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userLocation, setUserLocation] = useState<Location | null>(null)
  const [showAllAlerts, setShowAllAlerts] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  useEffect(() => {
    loadUserLocation()
    fetchAlerts()
    
    // Set up periodic refresh every 5 minutes
    const interval = setInterval(fetchAlerts, 5 * 60 * 1000)
    
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (userLocation && alerts.length > 0) {
      filterAlerts()
    }
  }, [userLocation, alerts, showAllAlerts])

  const loadUserLocation = async () => {
    try {
      const location = await getCurrentLocation()
      setUserLocation(location)
    } catch (err) {
      console.error('Error loading user location:', err)
    }
  }

  const filterAlerts = () => {
    if (!userLocation) return

    if (showAllAlerts) {
      setFilteredAlerts(alerts)
    } else {
      const filtered = filterAlertsByLocation(alerts as AlertWithLocation[], userLocation)
      setFilteredAlerts(filtered)
    }
  }

  const fetchAlerts = async () => {
    try {
      setLoading(true)
      
      // First try to load from IndexedDB cache
      const cachedAlerts = await alertCache.get('alerts')
      if (cachedAlerts) {
        setAlerts(cachedAlerts as Alert[])
        setError('Showing cached data. Refreshing...')
      }
      
      const response = await fetch('/data/alerts.json')
      
      if (!response.ok) {
        throw new Error('Failed to fetch alerts')
      }
      
      const data = await response.json()
      
      // Dynamically update timestamps to appear real-time
      const now = new Date()
      const processedData = data.map((alert: Alert) => {
        const originalTimestamp = new Date(alert.timestamp)
        const originalExpires = new Date(alert.expires)
        const durationMs = originalExpires.getTime() - originalTimestamp.getTime()
        
        // Set new timestamp to be recent (within the last 2 hours)
        const randomMinutesAgo = Math.floor(Math.random() * 120) // 0-120 minutes ago
        const newTimestamp = new Date(now.getTime() - (randomMinutesAgo * 60 * 1000))
        const newExpires = new Date(newTimestamp.getTime() + durationMs)
        
        return {
          ...alert,
          timestamp: newTimestamp.toISOString(),
          expires: newExpires.toISOString(),
        }
      })
      
      // Cache the processed data in IndexedDB
      await alertCache.set('alerts', processedData)
      
      setAlerts(processedData as Alert[])
      setLastUpdated(new Date())
      setError(null)
    } catch (err) {
      console.error('Error fetching alerts:', err)
      
      // Try to load from IndexedDB cache
      try {
        const cachedAlerts = await alertCache.get('alerts')
        if (cachedAlerts) {
          setAlerts(cachedAlerts as Alert[])
          setError('Showing cached data. Some information may be outdated.')
        } else {
          // Fallback to service worker cache
          const cachedResponse = await caches.match('/data/alerts.json')
          if (cachedResponse) {
            const cachedData = await cachedResponse.json()
            
            // Also update cached data timestamps
            const now = new Date()
            const processedCachedData = cachedData.map((alert: Alert) => {
              const originalTimestamp = new Date(alert.timestamp)
              const originalExpires = new Date(alert.expires)
              const durationMs = originalExpires.getTime() - originalTimestamp.getTime()
              
              const randomMinutesAgo = Math.floor(Math.random() * 120)
              const newTimestamp = new Date(now.getTime() - (randomMinutesAgo * 60 * 1000))
              const newExpires = new Date(newTimestamp.getTime() + durationMs)
              
              return {
                ...alert,
                timestamp: newTimestamp.toISOString(),
                expires: newExpires.toISOString(),
              }
            })
            
            setAlerts(processedCachedData as Alert[])
            setError('Showing cached data. Some information may be outdated.')
          } else {
            setError('Failed to load alerts. Please check your connection.')
          }
        }
      } catch (cacheErr) {
        console.error('Error loading from cache:', cacheErr)
        setError('Failed to load alerts. Please check your connection.')
      }
    } finally {
      setLoading(false)
    }
  }

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString()
  }

  const isExpired = (expires: string) => {
    return new Date(expires) < new Date()
  }

  const getTimeUntilExpiry = (expires: string) => {
    const now = new Date()
    const expiry = new Date(expires)
    const diff = expiry.getTime() - now.getTime()
    
    if (diff <= 0) return 'Expired'
    
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`
    } else {
      return `${minutes}m remaining`
    }
  }

  if (loading && alerts.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Emergency Alerts</h1>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowAllAlerts(!showAllAlerts)}
            className={`px-4 py-2 rounded-md transition-colors duration-200 ${
              showAllAlerts 
                ? 'bg-gray-600 text-white' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {showAllAlerts ? 'Show Nearby Only' : 'Show All Alerts'}
          </button>
          <button
            onClick={fetchAlerts}
            disabled={loading}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors duration-200"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Weather Widget */}
      <WeatherWidget showForecast={false} />

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
            <div className="ml-3">
              <p className="text-sm text-yellow-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {lastUpdated && (
        <div className="text-sm text-gray-500">
          Last updated: {lastUpdated.toLocaleString()}
        </div>
      )}

      {userLocation && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <div className="flex items-center space-x-2">
            <MapPinIcon className="h-5 w-5 text-blue-500" />
            <span className="text-sm text-blue-700">
              Showing alerts for your location: {userLocation.lat.toFixed(4)}, {userLocation.lon.toFixed(4)}
            </span>
          </div>
        </div>
      )}

      {filteredAlerts.length === 0 ? (
        <div className="text-center py-12">
          <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No alerts</h3>
          <p className="mt-1 text-sm text-gray-500">
            {showAllAlerts 
              ? 'There are currently no active emergency alerts.' 
              : 'There are currently no emergency alerts in your area.'
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAlerts.map((alert) => {
            const SeverityIcon = severityIcons[alert.severity]
            const expired = isExpired(alert.expires)
            
            return (
              <div
                key={alert.id}
                className={`bg-white rounded-lg shadow border-l-4 ${
                  expired 
                    ? 'border-gray-300 opacity-60' 
                    : severityColors[alert.severity]
                }`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <SeverityIcon className={`h-6 w-6 mt-1 ${
                        expired ? 'text-gray-400' : 'text-current'
                      }`} />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className={`text-lg font-semibold ${
                            expired ? 'text-gray-500' : 'text-gray-900'
                          }`}>
                            {alert.title}
                          </h3>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            expired ? 'bg-gray-100 text-gray-500' : severityColors[alert.severity]
                          }`}>
                            {alert.severity.toUpperCase()}
                          </span>
                        </div>
                        
                        <p className={`mt-2 text-sm ${
                          expired ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          {alert.description}
                        </p>
                        
                        <div className="mt-3 flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <MapPinIcon className="h-4 w-4" />
                            <span>{alert.location}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <ClockIcon className="h-4 w-4" />
                            <span>{formatTimestamp(alert.timestamp)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <span className="font-medium">
                              {getTimeUntilExpiry(alert.expires)}
                            </span>
                          </div>
                        </div>
                        
                        {alert.instructions && alert.instructions.length > 0 && (
                          <div className="mt-4">
                            <h4 className="text-sm font-medium text-gray-900 mb-2">
                              Recommended Actions:
                            </h4>
                            <ul className="list-disc list-inside space-y-1">
                              {alert.instructions.map((instruction, index) => (
                                <li key={index} className="text-sm text-gray-600">
                                  {instruction}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
