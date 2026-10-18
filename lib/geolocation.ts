export type GeolocationResult = {
  lat: number
  lng: number
  accuracy: number
}

export type GeolocationErrorCode =
  | "unsupported"
  | "denied"
  | "unavailable"
  | "timeout"

export class GeolocationError extends Error {
  code: GeolocationErrorCode

  constructor(code: GeolocationErrorCode, message: string) {
    super(message)
    this.code = code
    this.name = "GeolocationError"
  }
}

const GEO_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 20000,
  maximumAge: 0,
}

function mapError(error: GeolocationPositionError): GeolocationError {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return new GeolocationError(
        "denied",
        "Location access was blocked. Allow location in your browser settings, or enter your address above."
      )
    case error.POSITION_UNAVAILABLE:
      return new GeolocationError(
        "unavailable",
        "Your device could not determine your location. Try again or enter your address above."
      )
    case error.TIMEOUT:
      return new GeolocationError(
        "timeout",
        "Finding your location took too long. Try again or enter your address above."
      )
    default:
      return new GeolocationError(
        "unavailable",
        "Unable to use your location. Enter your address above instead."
      )
  }
}

export function getCurrentLocation(): Promise<GeolocationResult> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      reject(
        new GeolocationError(
          "unsupported",
          "Your browser does not support location services. Enter your address above instead."
        )
      )
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        })
      },
      (error) => reject(mapError(error)),
      GEO_OPTIONS
    )
  })
}
