'use client'

import { useState, useEffect } from 'react'
import { 
  MapPinIcon, 
  ArrowPathIcon,
  CloudIcon,
  SunIcon,
  BoltIcon,
  FireIcon,
  EyeIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import WeatherWidget from '@/components/WeatherWidget'
import { WeatherData, weatherService } from '@/lib/weather'

export default function WeatherPage() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  useEffect(() => {
    loadWeatherData()
    
    // Set up periodic refresh every 10 minutes
    const interval = setInterval(loadWeatherData, 10 * 60 * 1000)
    
    return () => clearInterval(interval)
  }, [])

  const loadWeatherData = async () => {
    try {
      setLoading(true)
      const data = await weatherService.getWeatherData()
      setWeatherData(data)
      setLastUpdated(new Date())
      setError(null)
    } catch (err) {
      console.error('Error loading weather data:', err)
      setError('Failed to load weather data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getWeatherAlerts = () => {
    if (!weatherData) return []

    const alerts = []

    // Air Quality Alert
    if (weatherData.current.air_quality.pm2_5 > 50) {
      alerts.push({
        id: 'air-quality',
        title: 'Air Quality Alert',
        description: `High levels of air pollution detected (PM2.5: ${weatherData.current.air_quality.pm2_5} μg/m³). Consider staying indoors and using air purifiers.`,
        severity: weatherData.current.air_quality.pm2_5 > 100 ? 'high' : 'medium',
        type: 'air_quality',
        timestamp: new Date().toISOString()
      })
    }

    // High Wind Alert
    if (weatherData.current.wind_kph > 30) {
      alerts.push({
        id: 'high-wind',
        title: 'High Wind Warning',
        description: `Strong winds detected (${weatherData.current.wind_kph} km/h). Secure outdoor objects and avoid unnecessary travel.`,
        severity: weatherData.current.wind_kph > 50 ? 'high' : 'medium',
        type: 'wind',
        timestamp: new Date().toISOString()
      })
    }

    // Heat Alert
    if (weatherData.current.temp_c > 35) {
      alerts.push({
        id: 'heat-warning',
        title: 'Heat Warning',
        description: `High temperature detected (${weatherData.current.temp_c}°C). Stay hydrated and avoid prolonged outdoor activities.`,
        severity: weatherData.current.temp_c > 40 ? 'high' : 'medium',
        type: 'temperature',
        timestamp: new Date().toISOString()
      })
    }

    // Heavy Rain Alert
    if (weatherData.current.precip_mm > 10) {
      alerts.push({
        id: 'heavy-rain',
        title: 'Heavy Rain Warning',
        description: `Heavy precipitation detected (${weatherData.current.precip_mm}mm). Be cautious of flooding and slippery conditions.`,
        severity: weatherData.current.precip_mm > 25 ? 'high' : 'medium',
        type: 'precipitation',
        timestamp: new Date().toISOString()
      })
    }

    return alerts
  }

  const weatherAlerts = getWeatherAlerts()

  if (loading && !weatherData) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-lg shadow-sm">
        <h1 className="text-3xl font-bold text-sky-600">Weather & Environmental Conditions</h1>
        <button
          onClick={loadWeatherData}
          disabled={loading}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors duration-200"
        >
          <ArrowPathIcon className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {lastUpdated && (
        <div className="text-sm text-gray-500">
          Last updated: {lastUpdated.toLocaleString()}
        </div>
      )}

      {/* Main Weather Widget */}
      <WeatherWidget />

      {/* Weather Alerts */}
      {weatherAlerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Weather Alerts</h2>
          {weatherAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`bg-white rounded-lg shadow border-l-4 ${
                alert.severity === 'high' 
                  ? 'border-red-500 bg-red-50' 
                  : 'border-yellow-500 bg-yellow-50'
              }`}
            >
              <div className="p-4">
                <div className="flex items-start space-x-3">
                  <ExclamationTriangleIcon className={`h-6 w-6 mt-1 ${
                    alert.severity === 'high' ? 'text-red-500' : 'text-yellow-500'
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {alert.title}
                      </h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        alert.severity === 'high' 
                          ? 'bg-red-100 text-red-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {alert.severity.toUpperCase()}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">
                      {alert.description}
                    </p>
                    <div className="mt-2 text-xs text-gray-500">
                      {new Date(alert.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Environmental Data */}
      {weatherData && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Environmental Data</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Air Quality Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>PM2.5:</span>
                  <span className="font-medium">{weatherData.current.air_quality.pm2_5} μg/m³</span>
                </div>
                <div className="flex justify-between">
                  <span>PM10:</span>
                  <span className="font-medium">N/A</span>
                </div>
                <div className="flex justify-between">
                  <span>O₃:</span>
                  <span className="font-medium">N/A</span>
                </div>
                <div className="flex justify-between">
                  <span>NO₂:</span>
                  <span className="font-medium">N/A</span>
                </div>
                <div className="flex justify-between">
                  <span>CO:</span>
                  <span className="font-medium">N/A</span>
                </div>
                <div className="flex justify-between">
                  <span>SO₂:</span>
                  <span className="font-medium">N/A</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Weather Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Temperature:</span>
                  <span className="font-medium">{weatherData.current.temp_c}°C</span>
                </div>
                <div className="flex justify-between">
                  <span>Feels Like:</span>
                  <span className="font-medium">{weatherData.current.feelslike_c}°C</span>
                </div>
                <div className="flex justify-between">
                  <span>Humidity:</span>
                  <span className="font-medium">{weatherData.current.humidity}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Pressure:</span>
                  <span className="font-medium">N/A</span>
                </div>
                <div className="flex justify-between">
                  <span>UV Index:</span>
                  <span className="font-medium">{weatherData.current.uv}</span>
                </div>
                <div className="flex justify-between">
                  <span>Precipitation:</span>
                  <span className="font-medium">{weatherData.current.precip_mm}mm</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Wind Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Speed:</span>
                  <span className="font-medium">{weatherData.current.wind_kph} km/h</span>
                </div>
                <div className="flex justify-between">
                  <span>Direction:</span>
                  <span className="font-medium">N/A</span>
                </div>
                <div className="flex justify-between">
                  <span>Gusts:</span>
                  <span className="font-medium">N/A</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
