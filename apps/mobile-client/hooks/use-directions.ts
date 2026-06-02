import { useState, useEffect } from 'react';

const GOOGLE_MAPS_API_KEY = 'AIzaSyC7qpjvBbb2Vzh5N88CoxccYDNrqrzZwvY';

interface LatLng {
  latitude: number;
  longitude: number;
}

interface DirectionsResult {
  coordinates: LatLng[];
  distance: string;
  duration: string;
  loading: boolean;
}

/**
 * Décode une polyline encodée Google (algorithme standard).
 * https://developers.google.com/maps/documentation/utilities/polylinealgorithm
 */
function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let shift = 0;
    let result = 0;
    let byte: number;

    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;

    shift = 0;
    result = 0;

    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);

    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;

    points.push({
      latitude: lat / 1e5,
      longitude: lng / 1e5,
    });
  }

  return points;
}

/**
 * Hook qui récupère l'itinéraire réel via Google Directions API.
 * Retourne les coordonnées de la polyline qui suit les routes.
 */
export function useDirections(origin: LatLng, destination: LatLng): DirectionsResult {
  const [coordinates, setCoordinates] = useState<LatLng[]>([]);
  const [distance, setDistance] = useState('');
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchRoute() {
      try {
        const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&mode=driving&key=${GOOGLE_MAPS_API_KEY}`;

        const response = await fetch(url);
        const data = await response.json();

        if (cancelled) return;

        if (data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          const points = decodePolyline(route.overview_polyline.points);
          setCoordinates(points);

          if (route.legs && route.legs.length > 0) {
            setDistance(route.legs[0].distance.text);
            setDuration(route.legs[0].duration.text);
          }
        }
      } catch (error) {
        console.warn('Directions API error:', error);
        // Fallback: ligne directe
        setCoordinates([origin, destination]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchRoute();

    return () => {
      cancelled = true;
    };
  }, [origin.latitude, origin.longitude, destination.latitude, destination.longitude]);

  return { coordinates, distance, duration, loading };
}
