import { useState, useCallback } from 'react'

interface Coords {
  latitude: number
  longitude: number
}

interface GeolocationState {
  coords: Coords | null
  loading: boolean
  error: string | null
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    coords: null,
    loading: false,
    error: null,
  })

  const capture = useCallback(() => {
    if (!navigator.geolocation) {
      setState(s => ({ ...s, error: 'Geolocation not supported' }))
      return
    }
    setState(s => ({ ...s, loading: true, error: null }))
    navigator.geolocation.getCurrentPosition(
      pos => {
        setState({
          coords: {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          },
          loading: false,
          error: null,
        })
      },
      err => {
        setState({ coords: null, loading: false, error: err.message })
      },
      { timeout: 8000 },
    )
  }, [])

  return { ...state, capture }
}
