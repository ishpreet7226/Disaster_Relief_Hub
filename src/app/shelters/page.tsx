'use client'

import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import { 
  MapPinIcon, 
  PhoneIcon, 
  UsersIcon,
  ClockIcon,
  WifiIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline'
import { shelterCache } from '@/lib/db'
import { 
  filterSheltersByLocation, 
  getCurrentLocation, 
  formatDistance,
  type ShelterWithLocation,
  type Location
} from '@/lib/location'

// Dynamically import the map component to avoid SSR issues
const MapComponent = dynamic(() => import('@/components/ShelterMap'), {
  ssr: false,
  loading: () => <div className="h-96 bg-gray-200 rounded-lg animate-pulse" />
})

interface Shelter {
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

export default function SheltersPage() {
  const [shelters, setShelters] = useState<Shelter[]>([])
  const [filteredShelters, setFilteredShelters] = useState<Shelter[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedShelter, setSelectedShelter] = useState<Shelter | null>(null)
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'full'>('all')
  const [userLocation, setUserLocation] = useState<Location | null>(null)
  const [maxDistance, setMaxDistance] = useState<number>(50) // 50km radius
  const [showAllShelters, setShowAllShelters] = useState(false)

  useEffect(() => {
    loadUserLocation()
    fetchShelters()
  }, [])

  useEffect(() => {
    if (userLocation && shelters.length > 0) {
      filterShelters()
    }
  }, [userLocation, shelters, showAllShelters, maxDistance, filterStatus])

  const loadUserLocation = async () => {
    try {
      const location = await getCurrentLocation()
      setUserLocation(location)
    } catch (err) {
      console.error('Error loading user location:', err)
    }
  }

  const filterShelters = () => {
    if (!userLocation) {
      setFilteredShelters(shelters)
      return
    }

    let filtered = shelters

    // Filter by location if not showing all shelters
    if (!showAllShelters) {
      filtered = filterSheltersByLocation(shelters as ShelterWithLocation[], userLocation, maxDistance)
    }

    // Filter by status
    if (filterStatus === 'open') {
      filtered = filtered.filter(shelter => shelter.status === 'open')
    } else if (filterStatus === 'full') {
      filtered = filtered.filter(shelter => shelter.currentOccupancy >= shelter.capacity)
    }

    setFilteredShelters(filtered)
  }

  const fetchShelters = async () => {
    try {
      setLoading(true)
      
      // First try to load from IndexedDB cache
      const cachedShelters = await shelterCache.get('shelters')
      if (cachedShelters) {
        setShelters(cachedShelters as Shelter[])
        setError('Showing cached data. Refreshing...')
      }
      
      // Build query parameters
      const params = new URLSearchParams()
      if (userLocation) {
        params.append('lat', userLocation.lat.toString())
        params.append('lng', userLocation.lon.toString())
        params.append('radius', maxDistance.toString())
      }
      if (filterStatus !== 'all') {
        params.append('status', filterStatus)
      }
      
      const response = await fetch(`/api/shelters?${params.toString()}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch shelters')
      }
      
      const result = await response.json()
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch shelters')
      }
      
      const data = result.data as Shelter[]
      
      // Cache the data in IndexedDB
      await shelterCache.set('shelters', data)
      
      setShelters(data)
      setError(null)
    } catch (err) {
      console.error('Error fetching shelters:', err)
      
      // Try to load from IndexedDB cache
      try {
        const cachedShelters = await shelterCache.get('shelters')
        if (cachedShelters) {
          setShelters(cachedShelters as Shelter[])
          setError('Showing cached data. Some information may be outdated.')
        } else {
          // Fallback to service worker cache
          const cachedResponse = await caches.match('/data/shelters.json')
          if (cachedResponse) {
            const cachedData = await cachedResponse.json()
            setShelters(cachedData)
            setError('Showing cached data. Some information may be outdated.')
          } else {
            setError('Failed to load shelters. Please check your connection.')
          }
        }
      } catch (cacheErr) {
        console.error('Error loading from cache:', cacheErr)
        setError('Failed to load shelters. Please check your connection.')
      }
    } finally {
      setLoading(false)
    }
  }


  const getOccupancyColor = (shelter: Shelter) => {
    const occupancyRate = shelter.currentOccupancy / shelter.capacity
    if (occupancyRate >= 0.9) return 'text-red-600'
    if (occupancyRate >= 0.7) return 'text-yellow-600'
    return 'text-green-600'
  }

  const getOccupancyStatus = (shelter: Shelter) => {
    const occupancyRate = shelter.currentOccupancy / shelter.capacity
    if (occupancyRate >= 0.9) return 'Nearly Full'
    if (occupancyRate >= 0.7) return 'Moderate'
    return 'Available'
  }

  if (loading && shelters.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sky-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-lg shadow-sm">
        <h1 className="text-3xl font-bold text-sky-600">Shelter Finder</h1>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowAllShelters(!showAllShelters)}
            className={`px-4 py-2 rounded-md transition-colors duration-200 ${
              showAllShelters 
                ? 'bg-gray-600 text-white' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {showAllShelters ? 'Show Nearby Only' : 'Show All Shelters'}
          </button>
          <button
            onClick={fetchShelters}
            disabled={loading}
            className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 disabled:opacity-50 transition-colors duration-200"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {userLocation && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <div className="flex items-center space-x-2">
            <MapPinIcon className="h-5 w-5 text-blue-500" />
            <span className="text-sm text-blue-700">
              Showing shelters near your location: {userLocation.lat.toFixed(4)}, {userLocation.lon.toFixed(4)}
            </span>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <MapPinIcon className="h-5 w-5 text-yellow-400" />
            <div className="ml-3">
              <p className="text-sm text-yellow-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Filter Controls */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <span className="text-sm font-medium text-gray-700">Filter by status:</span>
          <div className="flex space-x-2">
            {[
              { value: 'all', label: 'All Shelters' },
              { value: 'open', label: 'Open' },
              { value: 'full', label: 'Nearly Full' }
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setFilterStatus(option.value as 'all' | 'open' | 'full')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${
                  filterStatus === option.value
                    ? 'bg-sky-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Map */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-sky-600">Map View</h2>
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <MapComponent 
              shelters={filteredShelters}
              selectedShelter={selectedShelter}
              onShelterSelect={(shelter) => setSelectedShelter(shelter)}
            />
          </div>
        </div>

        {/* Shelter List */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-sky-600">
            Shelters ({filteredShelters.length})
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredShelters.map((shelter) => (
              <div
                key={shelter.id}
                className={`bg-white rounded-lg shadow border-l-4 ${
                  selectedShelter?.id === shelter.id
                    ? 'border-sky-500 bg-sky-50'
                    : 'border-gray-200 hover:border-gray-300'
                } cursor-pointer transition-colors duration-200`}
                onClick={() => setSelectedShelter(shelter)}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {shelter.name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {shelter.address}, {shelter.city}, {shelter.state} {shelter.zip}
                      </p>
                      
                      <div className="mt-3 flex items-center space-x-4 text-sm">
                        <div className="flex items-center space-x-1">
                          <UsersIcon className="h-4 w-4 text-gray-400" />
                          <span className={getOccupancyColor(shelter)}>
                            {shelter.currentOccupancy}/{shelter.capacity} ({getOccupancyStatus(shelter)})
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <ClockIcon className="h-4 w-4 text-gray-400" />
                          <span>{shelter.hours}</span>
                        </div>
                      </div>
                      
                      <div className="mt-2 flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          shelter.status === 'open' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {shelter.status === 'open' ? (
                            <CheckCircleIcon className="h-3 w-3 mr-1" />
                          ) : (
                            <XCircleIcon className="h-3 w-3 mr-1" />
                          )}
                          {shelter.status}
                        </span>
                      </div>
                      
                      <div className="mt-2">
                        <div className="flex flex-wrap gap-1">
                          {shelter.amenities.slice(0, 3).map((amenity, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-800"
                            >
                              {amenity}
                            </span>
                          ))}
                          {shelter.amenities.length > 3 && (
                            <span className="text-xs text-gray-500">
                              +{shelter.amenities.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="ml-4">
                      <a
                        href={`tel:${shelter.phone}`}
                        className="flex items-center justify-center w-10 h-10 bg-sky-600 text-white rounded-full hover:bg-sky-700 transition-colors duration-200"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <PhoneIcon className="h-5 w-5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Shelter Details */}
      {selectedShelter && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-semibold text-sky-600 mb-4">
            {selectedShelter.name} - Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-sky-600 mb-2">Contact Information</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Address:</strong> {selectedShelter.address}</p>
                <p><strong>City:</strong> {selectedShelter.city}, {selectedShelter.state} {selectedShelter.zip}</p>
                <p><strong>Phone:</strong> <a href={`tel:${selectedShelter.phone}`} className="text-sky-600 hover:text-sky-700">{selectedShelter.phone}</a></p>
                <p><strong>Hours:</strong> {selectedShelter.hours}</p>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-sky-600 mb-2">Capacity & Amenities</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <p><strong>Capacity:</strong> {selectedShelter.capacity} people</p>
                <p><strong>Current Occupancy:</strong> {selectedShelter.currentOccupancy} people</p>
                <p><strong>Status:</strong> <span className={getOccupancyColor(selectedShelter)}>{getOccupancyStatus(selectedShelter)}</span></p>
                <div>
                  <strong>Amenities:</strong>
                  <ul className="list-disc list-inside mt-1">
                    {selectedShelter.amenities.map((amenity, index) => (
                      <li key={index}>{amenity}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
