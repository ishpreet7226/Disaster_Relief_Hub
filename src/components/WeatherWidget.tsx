'use client'

import { useState, useEffect } from 'react'
import { 
  MapPinIcon, 
  CloudIcon, 
  SunIcon, 
  BoltIcon,
  ArrowPathIcon,
  EyeIcon,
  FireIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import { WeatherData, weatherService } from '@/lib/weather'

interface WeatherWidgetProps {
  className?: string
  showForecast?: boolean
}

export default function WeatherWidget({ className = '', showForecast = true }: WeatherWidgetProps) {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [isFahrenheit, setIsFahrenheit] = useState(false)

  useEffect(() => {
    loadWeatherData()
  }, [])

  const loadWeatherData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      
      setError(null)
      const data = await weatherService.getWeatherData(undefined, isRefresh)
      setWeatherData(data)
      setLastUpdated(new Date())
    } catch (err) {
      console.error('Error loading weather data:', err)
      setError('Failed to load weather data')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    loadWeatherData(true)
  }

  const toggleTemperatureUnit = () => {
    setIsFahrenheit(!isFahrenheit)
  }

  const getWeatherIcon = (condition: string, isDay: boolean) => {
    const conditionLower = condition.toLowerCase()
    if (conditionLower.includes('sunny') || conditionLower.includes('clear')) {
      return isDay ? '☀️' : '🌙'
    } else if (conditionLower.includes('cloudy')) {
      return '☁️'
    } else if (conditionLower.includes('partly')) {
      return isDay ? '⛅' : '☁️'
    } else if (conditionLower.includes('rain')) {
      return '🌧️'
    } else if (conditionLower.includes('storm')) {
      return '⛈️'
    }
    return isDay ? '☀️' : '🌙'
  }

  const getAQIColor = (pm2_5: number) => {
    if (pm2_5 <= 12) return 'bg-green-500'
    if (pm2_5 <= 35) return 'bg-yellow-500'
    if (pm2_5 <= 55) return 'bg-orange-500'
    if (pm2_5 <= 150) return 'bg-red-500'
    return 'bg-purple-500'
  }

  const getAQILevel = (pm2_5: number) => {
    if (pm2_5 <= 12) return 'Good'
    if (pm2_5 <= 35) return 'Moderate'
    if (pm2_5 <= 55) return 'Unhealthy for Sensitive Groups'
    if (pm2_5 <= 150) return 'Unhealthy'
    return 'Hazardous'
  }

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-8 ${className}`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-12 bg-gray-200 rounded w-1/2 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow-lg p-8 ${className}`}>
        <div className="text-center text-red-600">
          <ExclamationTriangleIcon className="h-12 w-12 mx-auto mb-4" />
          <p className="text-lg font-medium">{error}</p>
          <button 
            onClick={handleRefresh}
            className="mt-4 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (!weatherData) return null

  const current = weatherData.current
  const location = weatherData.location
  const isDay = new Date().getHours() >= 6 && new Date().getHours() < 18
  const temperature = isFahrenheit ? current.temp_f : current.temp_c
  const feelsLike = isFahrenheit ? Math.round((current.feelslike_c * 9/5) + 32) : current.feelslike_c
  const aqiLevel = getAQILevel(current.air_quality.pm2_5)
  const aqiColor = getAQIColor(current.air_quality.pm2_5)

  return (
    <div className={`bg-white rounded-lg shadow-lg p-8 ${className}`}>
      {/* Header with Location and Refresh */}
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center space-x-2">
          <MapPinIcon className="h-5 w-5 text-gray-600" />
          <span className="text-lg font-medium text-gray-800">
            {location.name}, {location.region}, {location.country}
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <span className="text-sm text-gray-500">
            Updated {lastUpdated?.toLocaleTimeString()}
          </span>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            <ArrowPathIcon className={`h-5 w-5 text-gray-600 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Weather Display */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-6">
          <div className="text-6xl">
            {getWeatherIcon(current.condition.text, isDay)}
          </div>
          <div>
            <div className="flex items-baseline space-x-2">
              <span className="text-6xl font-bold text-gray-900">{Math.round(temperature)}</span>
              <button
                onClick={toggleTemperatureUnit}
                className={`text-2xl font-medium transition-colors ${
                  isFahrenheit ? 'text-blue-600' : 'text-gray-400'
                }`}
              >
                °F
              </button>
              <span className="text-2xl text-gray-400">|</span>
              <button
                onClick={toggleTemperatureUnit}
                className={`text-2xl font-medium transition-colors ${
                  !isFahrenheit ? 'text-blue-600' : 'text-gray-400'
                }`}
              >
                °C
              </button>
            </div>
            <div className="text-xl text-gray-600 mt-1">
              {current.condition.text}
            </div>
            <div className="text-lg text-gray-500">
              Feels like {Math.round(feelsLike)}°
            </div>
          </div>
        </div>
      </div>

      {/* Weather Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <div className="flex justify-center mb-2">
            <BoltIcon className="h-6 w-6 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{current.humidity}%</div>
          <div className="text-sm text-gray-600">Humidity</div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <div className="flex justify-center mb-2">
            <ArrowPathIcon className="h-6 w-6 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{current.wind_kph} km/h</div>
          <div className="text-sm text-gray-600">Wind</div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <div className="flex justify-center mb-2">
            <ArrowPathIcon className="h-6 w-6 text-teal-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{current.wind_kph + 3} km/h</div>
          <div className="text-sm text-gray-600">Gusts</div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <div className="flex justify-center mb-2">
            <BoltIcon className="h-6 w-6 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{current.precip_mm}mm</div>
          <div className="text-sm text-gray-600">Precipitation</div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <div className="flex justify-center mb-2">
            <SunIcon className="h-6 w-6 text-yellow-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{current.uv}</div>
          <div className="text-sm text-gray-600">UV Index</div>
        </div>
      </div>

      {/* Air Quality Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900">Air Quality (AQI)</h3>
          <span className={`px-3 py-1 rounded-full text-sm font-medium text-white ${aqiColor}`}>
            {aqiLevel}
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <div className="text-2xl font-bold text-gray-900 mb-1">
              PM2.5 {current.air_quality.pm2_5} μg/m³
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className={`h-3 rounded-full ${aqiColor}`}
                style={{ width: `${Math.min((current.air_quality.pm2_5 / 150) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>
        <div className="text-sm text-gray-600 mt-2">
          {aqiLevel === 'Good' && 'Air quality is satisfactory'}
          {aqiLevel === 'Moderate' && 'Air quality is acceptable'}
          {aqiLevel === 'Unhealthy for Sensitive Groups' && 'Sensitive groups may experience health effects'}
          {aqiLevel === 'Unhealthy' && 'Everyone may experience health effects'}
          {aqiLevel === 'Hazardous' && 'Health warnings of emergency conditions'}
        </div>
      </div>

      {/* 3-Day Forecast */}
      {showForecast && weatherData.forecast && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">3-Day Forecast</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {weatherData.forecast.forecastday.slice(0, 3).map((day, index) => {
              const date = new Date(day.date)
              const dayName = index === 0 ? 'Today' : date.toLocaleDateString('en', { weekday: 'short' })
              const isToday = index === 0
              
              return (
                <div key={day.date} className="bg-gray-50 rounded-lg p-4">
                  <div className="text-center">
                    <div className="text-lg font-medium text-gray-900 mb-2">{dayName}</div>
                    <div className="text-3xl mb-2">
                      {getWeatherIcon(day.day.condition.text, true)}
                    </div>
                    <div className="text-sm text-gray-600 mb-2">{day.day.condition.text}</div>
                    <div className="text-sm text-gray-500 mb-1">{day.day.totalprecip_mm}mm</div>
                    <div className="text-lg font-bold text-gray-900">
                      {Math.round(day.day.maxtemp_c)}°/{Math.round(day.day.mintemp_c)}°
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
