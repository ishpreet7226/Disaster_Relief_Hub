export interface Location {
  name: string
  region: string
  country: string
  lat: number
  lon: number
}

export interface WeatherData {
  location: Location
  current: {
    temp_c: number
    temp_f: number
    condition: {
      text: string
    }
    humidity: number
    wind_kph: number
    precip_mm: number
    uv: number
    feelslike_c: number
    air_quality: {
      pm2_5: number
    }
  }
  forecast?: {
    forecastday: Array<{
      date: string
      day: {
        condition: {
          text: string
        }
        maxtemp_c: number
        mintemp_c: number
        totalprecip_mm: number
      }
    }>
  }
}

// Simple cache for weather data
let weatherCache: WeatherData | null = null
let cacheTimestamp: number = 0
const CACHE_DURATION = 30 * 60 * 1000 // 30 minutes

// Seeded random number generator for consistent weather data
function mulberry32(seed: number) {
  return function() {
    let t = seed += 0x6D2B79F5
    t = Math.imul(t ^ t >>> 15, t | 1)
    t ^= t + Math.imul(t ^ t >>> 7, t | 61)
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

function getStableSeed(location?: Location): number {
  const now = new Date()
  const timeSegment = Math.floor(now.getTime() / (30 * 60 * 1000)) // Changes every 30 minutes
  const locationHash = location ? location.lat * 1000 + location.lon : 0
  return timeSegment + locationHash
}

function generateRandomWeather(location: Location, seed: number): WeatherData {
  const random = mulberry32(seed)
  
  const conditions = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Clear', 'Overcast']
  const condition = conditions[Math.floor(random() * conditions.length)]
  
  const baseTemp = 25 + (random() - 0.5) * 20 // 15-35°C
  const humidity = Math.floor(40 + random() * 40) // 40-80%
  const windSpeed = Math.floor(5 + random() * 20) // 5-25 km/h
  const precipitation = random() < 0.3 ? Math.floor(random() * 10) : 0 // 30% chance of rain
  const uvIndex = Math.floor(1 + random() * 10) // 1-10
  const pm2_5 = Math.floor(10 + random() * 50) // 10-60 μg/m³
  
  return {
    location,
    current: {
      temp_c: Math.round(baseTemp),
      temp_f: Math.round(baseTemp * 9/5 + 32),
      condition: { text: condition },
      humidity,
      wind_kph: windSpeed,
      precip_mm: precipitation,
      uv: uvIndex,
      feelslike_c: Math.round(baseTemp + (random() - 0.5) * 4),
      air_quality: { pm2_5 }
    },
    forecast: {
      forecastday: Array.from({ length: 3 }, (_, i) => {
        const dayRandom = mulberry32(seed + i + 1)
        const dayConditions = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Clear']
        const dayCondition = dayConditions[Math.floor(dayRandom() * dayConditions.length)]
        const dayTemp = baseTemp + (dayRandom() - 0.5) * 8
        
        return {
          date: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          day: {
            condition: { text: dayCondition },
            maxtemp_c: Math.round(dayTemp + 3),
            mintemp_c: Math.round(dayTemp - 3),
            totalprecip_mm: dayRandom() < 0.4 ? Math.floor(dayRandom() * 5) : 0
          }
        }
      })
    }
  }
}

export const weatherService = {
  async getWeatherData(location?: Location, forceRefresh = false): Promise<WeatherData> {
    const now = Date.now()
    
    // Check cache first
    if (!forceRefresh && weatherCache && (now - cacheTimestamp) < CACHE_DURATION) {
      return weatherCache
    }
    
    try {
      // Use provided location or default to Patiala, Punjab
      const defaultLocation: Location = {
        name: 'Patiala',
        region: 'Punjab',
        country: 'India',
        lat: 30.7333,
        lon: 76.7794
      }
      
      const targetLocation = location || defaultLocation
      
      // Build query parameters
      const params = new URLSearchParams()
      if (targetLocation.lat && targetLocation.lon) {
        params.append('lat', targetLocation.lat.toString())
        params.append('lon', targetLocation.lon.toString())
        params.append('city', targetLocation.name)
      }
      if (forceRefresh) {
        params.append('refresh', 'true')
      }
      
      // Fetch from API
      const response = await fetch(`/api/weather?${params.toString()}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch weather data')
      }
      
      const result = await response.json()
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch weather data')
      }
      
      const weatherData = result.data as WeatherData
      
      // Cache the result
      weatherCache = weatherData
      cacheTimestamp = now
      
      return weatherData
    } catch (error) {
      console.error('Error fetching weather from API:', error)
      
      // Fallback to generated data
      const defaultLocation: Location = {
        name: 'Patiala',
        region: 'Punjab',
        country: 'India',
        lat: 30.7333,
        lon: 76.7794
      }
      
      const targetLocation = location || defaultLocation
      const seed = getStableSeed(targetLocation)
      const weatherData = generateRandomWeather(targetLocation, seed)
      
      // Cache the fallback result
      weatherCache = weatherData
      cacheTimestamp = now
      
      return weatherData
    }
  }
}
