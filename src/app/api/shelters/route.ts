import { NextRequest, NextResponse } from 'next/server'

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
  notes?: string
}

// Simulate real-time shelter data with dynamic occupancy
function generateRealTimeShelters(): Shelter[] {
  const now = new Date()
  const baseShelters = [
    {
      id: '1',
      name: 'Rajpura Community Center',
      address: 'Near Bus Stand, Rajpura, Punjab 140401',
      city: 'Rajpura',
      state: 'Punjab',
      zip: '140401',
      phone: '0172-2704100',
      coordinates: { lat: 30.4784, lng: 76.5925 },
      capacity: 200,
      amenities: [
        'Beds and cots',
        'Food and water',
        'Medical assistance',
        'Pet-friendly',
        'Wheelchair accessible',
        'WiFi',
        'Charging stations',
        'Sanitation facilities'
      ],
      hours: '24/7',
      notes: 'Main emergency shelter in Rajpura with full amenities. Medical staff on-site during emergencies.'
    },
    {
      id: '2',
      name: 'Government Senior Secondary School',
      address: 'Railway Road, Rajpura, Punjab 140401',
      city: 'Rajpura',
      state: 'Punjab',
      zip: '140401',
      phone: '0172-2704101',
      coordinates: { lat: 30.4850, lng: 76.5980 },
      capacity: 150,
      amenities: [
        'Classroom sleeping areas',
        'Cafeteria with food service',
        'Basic medical supplies',
        'Wheelchair accessible',
        'Parking available',
        'Sanitation facilities'
      ],
      hours: '24/7',
      notes: 'School converted to emergency shelter. Limited pet accommodation.'
    },
    {
      id: '3',
      name: 'Gurudwara Sahib Rajpura',
      address: 'Main Bazaar, Rajpura, Punjab 140401',
      city: 'Rajpura',
      state: 'Punjab',
      zip: '140401',
      phone: '0172-2704102',
      coordinates: { lat: 30.4720, lng: 76.5900 },
      capacity: 75,
      amenities: [
        'Langar hall',
        'Kitchen facilities',
        'Basic supplies',
        'Wheelchair accessible',
        'Quiet area for families',
        'Prayer facilities'
      ],
      hours: '6:00 AM - 10:00 PM',
      notes: 'Gurudwara providing basic shelter and langar. Volunteers available for assistance.'
    },
    {
      id: '4',
      name: 'Rajpura Public Library',
      address: 'Near Police Station, Rajpura, Punjab 140401',
      city: 'Rajpura',
      state: 'Punjab',
      zip: '140401',
      phone: '0172-2704103',
      coordinates: { lat: 30.4800, lng: 76.5850 },
      capacity: 100,
      amenities: [
        'Reading room area',
        'Computer access',
        'WiFi',
        'Wheelchair accessible',
        'Quiet study areas',
        'Charging stations'
      ],
      hours: '8:00 AM - 8:00 PM',
      notes: 'Library providing quiet space and internet access. Limited sleeping arrangements.'
    },
    {
      id: '5',
      name: 'Rajpura Sports Complex',
      address: 'Near Railway Station, Rajpura, Punjab 140401',
      city: 'Rajpura',
      state: 'Punjab',
      zip: '140401',
      phone: '0172-2704104',
      coordinates: { lat: 30.4750, lng: 76.6000 },
      capacity: 300,
      amenities: [
        'Large gymnasium',
        'Shower facilities',
        'Food service',
        'Medical station',
        'Pet-friendly area',
        'Wheelchair accessible',
        'Parking',
        'WiFi',
        'Sanitation facilities'
      ],
      hours: '24/7',
      notes: 'Large sports facility with full amenities. Best equipped for long-term shelter needs.'
    },
    {
      id: '6',
      name: 'Bhadson Community Center',
      address: 'Bhadson Village, Near Rajpura, Punjab 140401',
      city: 'Bhadson',
      state: 'Punjab',
      zip: '140401',
      phone: '0172-2704105',
      coordinates: { lat: 30.4600, lng: 76.5800 },
      capacity: 125,
      amenities: [
        'Multi-purpose room',
        'Kitchen',
        'Basic supplies',
        'Wheelchair accessible',
        'Sanitation facilities'
      ],
      hours: '24/7',
      notes: 'Community center for Bhadson village residents.'
    },
    {
      id: '7',
      name: 'Dera Bassi Relief Center',
      address: 'NH-1, Dera Bassi, Punjab 140507',
      city: 'Dera Bassi',
      state: 'Punjab',
      zip: '140507',
      phone: '0172-2704106',
      coordinates: { lat: 30.4500, lng: 76.5500 },
      capacity: 180,
      amenities: [
        'Large hall',
        'Food service',
        'Medical assistance',
        'Wheelchair accessible',
        'Parking',
        'WiFi',
        'Sanitation facilities'
      ],
      hours: '24/7',
      notes: 'Relief center on NH-1 for travelers and local residents.'
    },
    {
      id: '8',
      name: 'Zirakpur Emergency Shelter',
      address: 'Near Zirakpur Bus Stand, Punjab 140603',
      city: 'Zirakpur',
      state: 'Punjab',
      zip: '140603',
      phone: '0172-2704107',
      coordinates: { lat: 30.5000, lng: 76.6200 },
      capacity: 160,
      amenities: [
        'Community hall',
        'Kitchen facilities',
        'Basic medical supplies',
        'Wheelchair accessible',
        'Parking',
        'WiFi'
      ],
      hours: '24/7',
      notes: 'Emergency shelter for Zirakpur area residents and commuters.'
    }
  ]

  // Generate dynamic occupancy and availability
  return baseShelters.map(shelter => {
    // Simulate realistic occupancy patterns
    const occupancyRate = Math.random()
    let currentOccupancy: number
    let availability: string
    let status: string

    if (occupancyRate < 0.3) {
      // Low occupancy
      currentOccupancy = Math.floor(shelter.capacity * occupancyRate)
      availability = 'available'
      status = 'open'
    } else if (occupancyRate < 0.8) {
      // Moderate occupancy
      currentOccupancy = Math.floor(shelter.capacity * occupancyRate)
      availability = 'limited'
      status = 'open'
    } else if (occupancyRate < 0.95) {
      // High occupancy
      currentOccupancy = Math.floor(shelter.capacity * occupancyRate)
      availability = 'limited'
      status = 'open'
    } else {
      // Full capacity
      currentOccupancy = shelter.capacity
      availability = 'full'
      status = 'open'
    }

    // Randomly close some shelters (5% chance)
    if (Math.random() < 0.05) {
      status = 'closed'
      availability = 'unavailable'
    }

    return {
      ...shelter,
      currentOccupancy,
      availability,
      status,
      lastUpdated: new Date(now.getTime() - Math.random() * 60 * 60 * 1000).toISOString() // Random time within last hour
    }
  })
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const city = searchParams.get('city')
    const status = searchParams.get('status')
    const availability = searchParams.get('availability')
    const lat = searchParams.get('lat')
    const lng = searchParams.get('lng')
    const radius = searchParams.get('radius') || '50'

    let shelters = generateRealTimeShelters()

    // Filter by city if provided
    if (city) {
      shelters = shelters.filter(shelter => 
        shelter.city.toLowerCase().includes(city.toLowerCase())
      )
    }

    // Filter by status if provided
    if (status) {
      shelters = shelters.filter(shelter => shelter.status === status)
    }

    // Filter by availability if provided
    if (availability) {
      shelters = shelters.filter(shelter => shelter.availability === availability)
    }

    // Filter by location radius if provided
    if (lat && lng) {
      const userLat = parseFloat(lat)
      const userLng = parseFloat(lng)
      const radiusKm = parseFloat(radius)

      shelters = shelters.filter(shelter => {
        const distance = calculateDistance(
          userLat, userLng,
          shelter.coordinates.lat, shelter.coordinates.lng
        )
        return distance <= radiusKm
      })

      // Sort by distance
      shelters.sort((a, b) => {
        const distanceA = calculateDistance(
          userLat, userLng,
          a.coordinates.lat, a.coordinates.lng
        )
        const distanceB = calculateDistance(
          userLat, userLng,
          b.coordinates.lat, b.coordinates.lng
        )
        return distanceA - distanceB
      })
    }

    return NextResponse.json({
      success: true,
      data: shelters,
      count: shelters.length,
      lastUpdated: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error fetching shelters:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch shelters' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    const requiredFields = ['name', 'address', 'city', 'state', 'phone', 'capacity', 'coordinates']
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    // Create new shelter
    const newShelter: Shelter = {
      id: `shelter-${Date.now()}`,
      name: body.name,
      address: body.address,
      city: body.city,
      state: body.state,
      zip: body.zip || '',
      phone: body.phone,
      capacity: body.capacity,
      currentOccupancy: body.currentOccupancy || 0,
      coordinates: body.coordinates,
      amenities: body.amenities || [],
      hours: body.hours || '24/7',
      status: body.status || 'open',
      availability: body.availability || 'available',
      lastUpdated: new Date().toISOString(),
      notes: body.notes
    }

    // In a real application, you would save this to a database
    return NextResponse.json({
      success: true,
      data: newShelter,
      message: 'Shelter created successfully'
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating shelter:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create shelter' },
      { status: 500 }
    )
  }
}

// Helper function to calculate distance between two coordinates
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}
