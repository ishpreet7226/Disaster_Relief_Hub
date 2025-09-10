import { NextRequest, NextResponse } from 'next/server'

interface Location {
  name: string
  region: string
  country: string
  lat: number
  lon: number
}

interface WeatherData {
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

// Simulate real-time weather data with realistic patterns
function generateRealTimeWeather(location: Location): WeatherData {
  const now = new Date()
  const hour = now.getHours()
  
  // Generate stable but realistic weather based on location and time
  const seed = Math.floor(location.lat * 1000 + location.lon) + Math.floor(now.getTime() / (30 * 60 * 1000))
  const random = (seed: number) => {
    let x = Math.sin(seed) * 10000
    return x - Math.floor(x)
  }

  // Time-based temperature variation
  const baseTemp = 25 + Math.sin((hour - 6) * Math.PI / 12) * 8 // 17-33°C range
  const tempVariation = (random(seed) - 0.5) * 6 // ±3°C variation
  const temp_c = Math.round(baseTemp + tempVariation)
  
  // Weather conditions based on season and time
  const conditions = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Clear', 'Overcast']
  const conditionIndex = Math.floor(random(seed + 1) * conditions.length)
  const condition = conditions[conditionIndex]
  
  // Humidity varies with temperature and condition
  let humidity = 40 + (random(seed + 2) * 40) // 40-80%
  if (condition.includes('Cloudy') || condition.includes('Overcast')) {
    humidity += 20
  }
  humidity = Math.min(95, Math.max(20, Math.floor(humidity)))
  
  // Wind speed varies with time and season
  const windSpeed = 5 + random(seed + 3) * 20 // 5-25 km/h
  
  // Precipitation based on humidity and condition
  let precipitation = 0
  if (humidity > 80 && (condition.includes('Cloudy') || condition.includes('Overcast'))) {
    precipitation = random(seed + 4) * 15 // 0-15mm
  }
  precipitation = Math.floor(precipitation)
  
  // UV index based on time and condition
  let uvIndex = Math.floor(1 + (hour - 6) / 2) // Higher during day
  if (condition.includes('Cloudy') || condition.includes('Overcast')) {
    uvIndex = Math.floor(uvIndex * 0.5)
  }
  uvIndex = Math.min(10, Math.max(1, uvIndex))
  
  // Air quality (PM2.5) varies with weather and location
  let pm2_5 = 10 + random(seed + 5) * 40 // 10-50 μg/m³
  if (condition.includes('Overcast') || humidity > 80) {
    pm2_5 += 20 // Higher pollution in humid/overcast conditions
  }
  pm2_5 = Math.floor(pm2_5)
  
  // Generate 3-day forecast
  const forecast = {
    forecastday: Array.from({ length: 3 }, (_, i) => {
      const daySeed = seed + i + 10
      const dayTemp = temp_c + (random(daySeed) - 0.5) * 8
      const dayConditions = ['Sunny', 'Partly Cloudy', 'Cloudy', 'Clear']
      const dayCondition = dayConditions[Math.floor(random(daySeed + 1) * dayConditions.length)]
      const dayPrecip = random(daySeed + 2) < 0.3 ? random(daySeed + 3) * 10 : 0
      
      return {
        date: new Date(now.getTime() + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        day: {
          condition: { text: dayCondition },
          maxtemp_c: Math.round(dayTemp + 3),
          mintemp_c: Math.round(dayTemp - 3),
          totalprecip_mm: Math.floor(dayPrecip)
        }
      }
    })
  }

  return {
    location,
    current: {
      temp_c,
      temp_f: Math.round(temp_c * 9/5 + 32),
      condition: { text: condition },
      humidity,
      wind_kph: Math.floor(windSpeed),
      precip_mm: precipitation,
      uv: uvIndex,
      feelslike_c: Math.round(temp_c + (random(seed + 6) - 0.5) * 4),
      air_quality: { pm2_5 }
    },
    forecast
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const lat = searchParams.get('lat')
    const lon = searchParams.get('lon')
    const city = searchParams.get('city')
    const forceRefresh = searchParams.get('refresh') === 'true'

    // Use provided coordinates or default to Patiala, Punjab
    let location: Location
    if (lat && lon) {
      location = {
        name: city || 'Current Location',
        region: 'Punjab',
        country: 'India',
        lat: parseFloat(lat),
        lon: parseFloat(lon)
      }
    } else {
      location = {
        name: 'Patiala',
        region: 'Punjab',
        country: 'India',
        lat: 30.7333,
        lon: 76.7794
      }
    }

    const weatherData = generateRealTimeWeather(location)

    return NextResponse.json({
      success: true,
      data: weatherData,
      lastUpdated: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error fetching weather data:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch weather data' },
      { status: 500 }
    )
  }
}
