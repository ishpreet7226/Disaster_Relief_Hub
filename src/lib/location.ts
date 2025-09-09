export interface Location {
  lat: number
  lon: number
  accuracy?: number
}

export interface AlertWithLocation {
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

export interface ShelterWithLocation {
  id: string
  name: string
  address: string
  city: string
  state: string
  zip: string
  phone: string
  capacity: number
  currentOccupancy: number
  coordinates: {
    lat: number
    lng: number
  }
  amenities: string[]
  hours: string
  status: string
  lastUpdated: string
  availability: string
}

// Default location - Rajpura, Punjab, India
const DEFAULT_LOCATION: Location = {
  lat: 30.4784,
  lon: 76.5925,
  accuracy: 100
}

export const getCurrentLocation = (): Promise<Location> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      // Fallback to default location (Rajpura, Punjab)
      resolve(DEFAULT_LOCATION)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          accuracy: position.coords.accuracy
        })
      },
      (error) => {
        // Fallback to default location (Rajpura, Punjab) on error
        console.warn('Geolocation failed, using default location:', error)
        resolve(DEFAULT_LOCATION)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    )
  })
}

export const getDefaultLocation = (): Location => {
  return DEFAULT_LOCATION
}

export const filterAlertsByLocation = (
  alerts: AlertWithLocation[],
  userLocation: Location,
  maxDistanceKm: number = 50
): AlertWithLocation[] => {
  return alerts.filter(alert => {
    if (!alert.coordinates) return true // Include alerts without coordinates
    
    const distance = calculateDistance(
      userLocation.lat,
      userLocation.lon,
      alert.coordinates.lat,
      alert.coordinates.lon
    )
    
    return distance <= maxDistanceKm
  })
}

export const filterSheltersByLocation = (
  shelters: ShelterWithLocation[],
  userLocation: Location,
  maxDistanceKm: number = 50
): ShelterWithLocation[] => {
  return shelters.filter(shelter => {
    const distance = calculateDistance(
      userLocation.lat,
      userLocation.lon,
      shelter.coordinates.lat,
      shelter.coordinates.lng
    )
    
    return distance <= maxDistanceKm
  })
}

export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371 // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

export const formatDistance = (distanceKm: number): string => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m`
  }
  return `${distanceKm.toFixed(1)}km`
}

export const getLocationBasedEmergencyContacts = (location: Location) => {
  // India-specific emergency contacts
  return {
    emergency: '100', // Police
    medical: '102', // Ambulance
    fire: '101', // Fire Department
    disaster: '108', // Disaster Management
    ndrf: '011-24363260', // National Disaster Response Force
    stateDisaster: '0172-2704100' // Punjab State Disaster Management Authority
  }
}