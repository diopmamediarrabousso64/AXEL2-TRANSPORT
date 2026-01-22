'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { MapPin, Navigation, Car, Users, Activity, RefreshCw, Locate } from 'lucide-react'

interface DriverPosition {
  id: string
  name: string
  lat: number
  lng: number
  status: 'ONLINE' | 'ON_RIDE' | 'OFFLINE'
  vehicleType: 'VTC_AXEL' | 'TAXI_JAUNE'
}

interface GeoMapProps {
  currentUserRole?: string
  showTraffic?: boolean
  onDriverClick?: (driver: DriverPosition) => void
}

export default function GeoMap({
  currentUserRole = 'CLIENT',
  showTraffic = true,
  onDriverClick,
}: GeoMapProps) {
  const [drivers, setDrivers] = useState<DriverPosition[]>([])
  const [selectedDriver, setSelectedDriver] = useState<DriverPosition | null>(null)
  const [trafficLevel, setTrafficLevel] = useState<'FAIBLE' | 'MOYEN' | 'ÉLEVÉ' | 'CRITIQUE'>('MOYEN')
  const [loading, setLoading] = useState(true)

  // Simulated drivers for demo
  useEffect(() => {
    const demoDrivers: DriverPosition[] = [
      { id: '1', name: 'Driver Test', lat: 14.7167, lng: -17.4677, status: 'ONLINE', vehicleType: 'VTC_AXEL' },
      { id: '2', name: 'Ibrahima N.', lat: 14.7150, lng: -17.4650, status: 'ONLINE', vehicleType: 'VTC_AXEL' },
      { id: '3', name: 'Mame Diarra', lat: 14.7133, lng: -17.4623, status: 'ONLINE', vehicleType: 'TAXI_JAUNE' },
      { id: '4', name: 'Pape Malick', lat: 14.7117, lng: -17.4597, status: 'ON_RIDE', vehicleType: 'VTC_AXEL' },
      { id: '5', name: 'Aminata Ba', lat: 14.7100, lng: -17.4570, status: 'ONLINE', vehicleType: 'VTC_AXEL' },
      { id: '6', name: 'Moussa F.', lat: 14.7083, lng: -17.4543, status: 'ONLINE', vehicleType: 'TAXI_JAUNE' },
    ]

    setDrivers(demoDrivers)
    setLoading(false)

    // Simulate real-time updates
    const interval = setInterval(() => {
      setDrivers(prev => prev.map(driver => ({
        ...driver,
        lat: driver.lat + (Math.random() - 0.5) * 0.0005,
        lng: driver.lng + (Math.random() - 0.5) * 0.0005,
      })))

      // Update traffic
      const levels: Array<'FAIBLE' | 'MOYEN' | 'ÉLEVÉ' | 'CRITIQUE'> = ['FAIBLE', 'MOYEN', 'ÉLEVÉ', 'CRITIQUE']
      setTrafficLevel(levels[Math.floor(Math.random() * levels.length)])
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const handleDriverClick = (driver: DriverPosition) => {
    setSelectedDriver(driver)
    onDriverClick?.(driver)
  }

  const getTrafficColor = (level: string) => {
    switch (level) {
      case 'FAIBLE': return 'bg-emerald-500'
      case 'MOYEN': return 'bg-yellow-500'
      case 'ÉLEVÉ': return 'bg-orange-500'
      case 'CRITIQUE': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getDriverColor = (driver: DriverPosition) => {
    const isVTC = driver.vehicleType === 'VTC_AXEL'
    const isOnline = driver.status !== 'OFFLINE'
    return isVTC ? 'bg-emerald-500' : 'bg-yellow-500'
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="relative">
          {/* Map Container */}
          <div className="w-full h-96 bg-gradient-to-br from-emerald-100 via-emerald-50 to-blue-50 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800 relative overflow-hidden">
            
            {/* Grid Lines */}
            <div className="absolute inset-0 opacity-10">
              {[...Array(10)].map((_, i) => (
                <div
                  key={`h-${i}`}
                  className="absolute w-full border-t border-slate-600"
                  style={{ top: `${i * 10}%` }}
                />
              ))}
              {[...Array(10)].map((_, i) => (
                <div
                  key={`v-${i}`}
                  className="absolute h-full border-l border-slate-600"
                  style={{ left: `${i * 10}%` }}
                />
              ))}
            </div>

            {/* Location Labels */}
            {['Dakar Plateau', 'Sacré-Cœur', 'Mermoz', 'Almadies', 'Yoff'].map((location, i) => (
              <div
                key={location}
                className="absolute text-xs font-medium text-slate-600 dark:text-slate-400 bg-white/80 dark:bg-slate-700/80 px-2 py-1 rounded"
                style={{
                  left: `${15 + (i % 3) * 25}%`,
                  top: `${15 + Math.floor(i / 3) * 30}%`,
                }}
              >
                {location}
              </div>
            ))}

            {/* Driver Markers */}
            {drivers.map((driver) => {
              const x = ((driver.lng + 17.4677) / 0.02) * 100
              const y = ((14.7167 - driver.lat) / 0.01) * 100

              return (
                <div
                  key={driver.id}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-110"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                  }}
                  onClick={() => handleDriverClick(driver)}
                >
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white shadow-lg"
                    style={{ backgroundColor: getDriverColor(driver) }}
                  >
                    <Car className="w-5 h-5" />
                  </div>
                  {driver.status === 'ON_RIDE' && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white" />
                  )}
                </div>
              )
            })}

            {/* Loading Overlay */}
            {loading && (
              <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 flex items-center justify-center">
                <RefreshCw className="h-8 w-8 animate-spin text-emerald-500" />
              </div>
            )}

            {/* Traffic Info */}
            {showTraffic && (
              <div className="absolute top-4 right-4 bg-white dark:bg-slate-800 rounded-lg shadow-lg p-3 z-10">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                  <span className="text-sm font-medium">Trafic en direct</span>
                  <RefreshCw
                    className="h-3 w-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    onClick={() => setTrafficLevel(trafficLevel === 'MOYEN' ? 'FAIBLE' : 'MOYEN')}
                  />
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <div className={`w-3 h-3 rounded-full ${getTrafficColor(trafficLevel)}`} />
                  <span className="text-sm">{trafficLevel}</span>
                </div>
              </div>
            )}

            {/* Driver Info Popup */}
            {selectedDriver && (
              <div className="absolute bottom-4 left-4 bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4 z-10 max-w-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{selectedDriver.name}</span>
                  <button
                    onClick={() => setSelectedDriver(null)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-lg"
                  >
                    ✕
                  </button>
                </div>
                <div className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Car className="h-3 w-3" />
                    <span>{selectedDriver.vehicleType === 'VTC_AXEL' ? 'VTC AXEL' : 'Taxi Jaune'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Locate className="h-3 w-3" />
                    <span>
                      {selectedDriver.lat.toFixed(4)}, {selectedDriver.lng.toFixed(4)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${selectedDriver.status === 'ONLINE' ? 'bg-emerald-500' : 'bg-blue-500'}`} />
                    <span>{selectedDriver.status === 'ONLINE' ? 'Disponible' : 'En course'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Legend */}
            <div className="absolute bottom-4 right-4 bg-white dark:bg-slate-800 rounded-lg shadow-lg p-3 z-10">
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span>VTC AXEL</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <span>Taxi Jaune</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-700" />
                  <span>En course</span>
                </div>
              </div>
            </div>

            {/* Center Icon */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-0">
              <MapPin className="h-12 w-12 text-slate-400 opacity-30" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
