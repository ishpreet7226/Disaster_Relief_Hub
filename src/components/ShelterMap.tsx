'use client'

import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix for default markers in Leaflet with Next.js
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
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

interface ShelterMapProps {
  shelters: Shelter[]
  selectedShelter: Shelter | null
  onShelterSelect: (shelter: Shelter) => void
}

export default function ShelterMap({ shelters, selectedShelter, onShelterSelect }: ShelterMapProps) {
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return

    // Initialize map centered on Rajpura, Punjab
    const map = L.map('shelter-map').setView([30.4784, 76.5925], 11)
    mapRef.current = map

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map)

    setMapLoaded(true)

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!mapRef.current || !mapLoaded) return

    // Clear existing markers
    markersRef.current.forEach(marker => {
      mapRef.current?.removeLayer(marker)
    })
    markersRef.current = []

    // Add markers for each shelter
    shelters.forEach(shelter => {
      const occupancyRate = shelter.currentOccupancy / shelter.capacity
      
      // Choose marker color based on availability
      let markerColor = 'green'
      if (shelter.availability === 'full') {
        markerColor = 'red'
      } else if (shelter.availability === 'limited') {
        markerColor = 'orange'
      }

      // Create custom icon
      const customIcon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            background-color: ${markerColor};
            width: 30px;
            height: 30px;
            border-radius: 50%;
            border: 3px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 12px;
          ">
            ${shelter.currentOccupancy}
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      })

      const marker = L.marker([shelter.coordinates.lat, shelter.coordinates.lng], {
        icon: customIcon
      })

      // Add popup
      const popupContent = `
        <div style="min-width: 200px;">
          <h3 style="margin: 0 0 8px 0; font-weight: bold; color: #1f2937;">${shelter.name}</h3>
          <p style="margin: 0 0 4px 0; color: #6b7280; font-size: 14px;">${shelter.address}</p>
          <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 14px;">${shelter.phone}</p>
          <div style="margin: 8px 0;">
            <span style="
              display: inline-block;
              padding: 2px 8px;
              border-radius: 12px;
              font-size: 12px;
              font-weight: 500;
              background-color: ${markerColor === 'red' ? '#fef2f2' : markerColor === 'orange' ? '#fff7ed' : '#f0fdf4'};
              color: ${markerColor === 'red' ? '#dc2626' : markerColor === 'orange' ? '#ea580c' : '#16a34a'};
            ">
              ${shelter.currentOccupancy}/${shelter.capacity} - ${shelter.availability}
            </span>
          </div>
          <div style="margin-top: 8px;">
            <strong style="color: #374151;">Amenities:</strong>
            <div style="margin-top: 4px; display: flex; flex-wrap: wrap; gap: 4px;">
              ${shelter.amenities.slice(0, 3).map(amenity => 
                `<span style="
                  background-color: #dbeafe;
                  color: #1e40af;
                  padding: 2px 6px;
                  border-radius: 4px;
                  font-size: 11px;
                ">${amenity}</span>`
              ).join('')}
              ${shelter.amenities.length > 3 ? `<span style="font-size: 11px; color: #6b7280;">+${shelter.amenities.length - 3} more</span>` : ''}
            </div>
          </div>
        </div>
      `

      marker.bindPopup(popupContent)
      
      // Add click handler
      marker.on('click', () => {
        onShelterSelect(shelter)
      })

      if (mapRef.current) {
        marker.addTo(mapRef.current)
      }
      markersRef.current.push(marker)
    })

    // Fit map to show all markers
    if (shelters.length > 0) {
      const group = new L.FeatureGroup(markersRef.current)
      mapRef.current.fitBounds(group.getBounds().pad(0.1))
    }

  }, [shelters, mapLoaded, onShelterSelect])

  useEffect(() => {
    if (!mapRef.current || !selectedShelter) return

    // Find and highlight selected shelter marker
    const selectedMarker = markersRef.current.find(marker => {
      const latLng = marker.getLatLng()
      return Math.abs(latLng.lat - selectedShelter.coordinates.lat) < 0.0001 &&
             Math.abs(latLng.lng - selectedShelter.coordinates.lng) < 0.0001
    })

    if (selectedMarker) {
      selectedMarker.openPopup()
      mapRef.current.setView(selectedMarker.getLatLng(), mapRef.current.getZoom())
    }
  }, [selectedShelter])

  return (
    <div className="relative">
      <div 
        id="shelter-map" 
        className="w-full h-96 rounded-lg"
        style={{ zIndex: 1 }}
      />
      {!mapLoaded && (
        <div className="absolute inset-0 bg-gray-200 rounded-lg flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  )
}