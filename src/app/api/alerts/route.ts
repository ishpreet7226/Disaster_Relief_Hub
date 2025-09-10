import { NextRequest, NextResponse } from 'next/server'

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

// Simulate real-time alert generation
function generateRealTimeAlerts(): Alert[] {
  const now = new Date()
  const alerts: Alert[] = []

  // Generate weather-based alerts
  const weatherAlerts = [
    {
      id: 'weather-1',
      title: 'Monsoon Alert - Heavy Rainfall Expected',
      description: 'Heavy rainfall and thunderstorms expected in Rajpura and surrounding areas. Potential flooding in low-lying areas.',
      severity: 'high' as const,
      type: 'weather',
      location: 'Rajpura, Punjab',
      affectedAreas: ['Rajpura', 'Patiala', 'Ambala', 'Chandigarh'],
      instructions: [
        'Avoid low-lying areas and waterlogged streets',
        'Do not drive through flooded areas',
        'Stay indoors during heavy rainfall',
        'Keep emergency supplies ready',
        'Monitor IMD weather updates'
      ],
      coordinates: { lat: 30.4784, lon: 76.5925, radius: 25 }
    },
    {
      id: 'weather-2',
      title: 'Heat Wave Warning',
      description: 'Extreme heat conditions expected in Punjab region. Temperature may reach 45°C.',
      severity: 'high' as const,
      type: 'weather',
      location: 'Punjab Region',
      affectedAreas: ['Rajpura', 'Patiala', 'Chandigarh', 'Ambala'],
      instructions: [
        'Stay indoors during peak hours (11 AM - 4 PM)',
        'Drink plenty of water',
        'Wear light, loose clothing',
        'Avoid outdoor activities',
        'Check on elderly and vulnerable people'
      ],
      coordinates: { lat: 30.4784, lon: 76.5925, radius: 50 }
    }
  ]

  // Generate infrastructure alerts
  const infrastructureAlerts = [
    {
      id: 'infra-1',
      title: 'Power Grid Maintenance - PSPCL',
      description: 'Scheduled maintenance by Punjab State Power Corporation Limited causing power outage in Rajpura and nearby villages.',
      severity: 'medium' as const,
      type: 'infrastructure',
      location: 'Rajpura, Punjab',
      affectedAreas: ['Rajpura', 'Bhadson', 'Dera Bassi', 'Zirakpur'],
      instructions: [
        'Use backup power sources if available',
        'Conserve mobile phone battery',
        'Report power emergencies to PSPCL helpline: 1912',
        'Keep emergency lights ready'
      ],
      coordinates: { lat: 30.4784, lon: 76.5925, radius: 15 }
    },
    {
      id: 'infra-2',
      title: 'NH-1 Highway Closure',
      description: 'National Highway 1 closed near Rajpura due to road construction. Heavy traffic expected on alternative routes.',
      severity: 'medium' as const,
      type: 'transportation',
      location: 'NH-1, Rajpura',
      affectedAreas: ['NH-1', 'Rajpura Bypass', 'Patiala Road'],
      instructions: [
        'Use alternative routes via Patiala or Ambala',
        'Allow extra travel time for Delhi-Chandigarh route',
        'Follow traffic police directions',
        'Avoid peak hours if possible'
      ],
      coordinates: { lat: 30.4784, lon: 76.5925, radius: 10 }
    }
  ]

  // Generate emergency alerts
  const emergencyAlerts = [
    {
      id: 'emergency-1',
      title: 'Emergency Relief Center Open',
      description: 'Emergency relief center opened at Rajpura Community Center due to recent flooding in nearby villages.',
      severity: 'medium' as const,
      type: 'shelter',
      location: 'Rajpura Community Center',
      affectedAreas: ['Rajpura', 'Bhadson', 'Dera Bassi', 'Zirakpur'],
      instructions: [
        'Bring essential items only',
        'Pets are welcome',
        'Check in at the main entrance',
        'Follow staff instructions for safety',
        'Contact: 0172-2704100 for assistance'
      ],
      coordinates: { lat: 30.4784, lon: 76.5925, radius: 20 }
    }
  ]

  // Combine all alerts and add timestamps
  const allAlerts = [...weatherAlerts, ...infrastructureAlerts, ...emergencyAlerts]
  
  allAlerts.forEach(alert => {
    const randomMinutesAgo = Math.floor(Math.random() * 120) // 0-120 minutes ago
    const timestamp = new Date(now.getTime() - (randomMinutesAgo * 60 * 1000))
    const expires = new Date(timestamp.getTime() + (24 * 60 * 60 * 1000)) // 24 hours later
    
    alerts.push({
      ...alert,
      timestamp: timestamp.toISOString(),
      expires: expires.toISOString(),
      status: 'active'
    })
  })

  return alerts
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const location = searchParams.get('location')
    const severity = searchParams.get('severity')
    const type = searchParams.get('type')

    let alerts = generateRealTimeAlerts()

    // Filter by location if provided
    if (location) {
      alerts = alerts.filter(alert => 
        alert.location.toLowerCase().includes(location.toLowerCase()) ||
        alert.affectedAreas.some(area => 
          area.toLowerCase().includes(location.toLowerCase())
        )
      )
    }

    // Filter by severity if provided
    if (severity) {
      alerts = alerts.filter(alert => alert.severity === severity)
    }

    // Filter by type if provided
    if (type) {
      alerts = alerts.filter(alert => alert.type === type)
    }

    // Sort by timestamp (newest first)
    alerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

    return NextResponse.json({
      success: true,
      data: alerts,
      count: alerts.length,
      lastUpdated: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error fetching alerts:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch alerts' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    const requiredFields = ['title', 'description', 'severity', 'type', 'location']
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    // Create new alert
    const newAlert: Alert = {
      id: `alert-${Date.now()}`,
      title: body.title,
      description: body.description,
      severity: body.severity,
      type: body.type,
      location: body.location,
      timestamp: new Date().toISOString(),
      expires: body.expires || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      affectedAreas: body.affectedAreas || [],
      instructions: body.instructions || [],
      coordinates: body.coordinates
    }

    // In a real application, you would save this to a database
    // For now, we'll just return the created alert
    return NextResponse.json({
      success: true,
      data: newAlert,
      message: 'Alert created successfully'
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating alert:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create alert' },
      { status: 500 }
    )
  }
}
