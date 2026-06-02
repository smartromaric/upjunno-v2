import { useState, useCallback, useRef } from 'react';
import { Platform } from 'react-native';

const GOOGLE_MAPS_API_KEY = 'AIzaSyC7qpjvBbb2Vzh5N88CoxccYDNrqrzZwvY';

interface POI {
  id: string;
  name: string;
  coordinate: { latitude: number; longitude: number };
  type: string;
}

/**
 * Hook pour récupérer les POIs proches du centre de la carte.
 * Ces POIs servent de "points magnétiques" — quand le pin passe proche,
 * on peut snap dessus avec un retour haptique.
 */
export function useNearbyPOIs() {
  const [pois, setPois] = useState<POI[]>([]);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFetchRef = useRef({ lat: 0, lng: 0 });

  const fetchPOIs = useCallback((latitude: number, longitude: number) => {
    // Ne pas refetch si on a pas bougé de plus de ~100m
    const distance = Math.sqrt(
      Math.pow(latitude - lastFetchRef.current.lat, 2) +
      Math.pow(longitude - lastFetchRef.current.lng, 2)
    );
    if (distance < 0.001) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      setLoading(true);
      lastFetchRef.current = { lat: latitude, lng: longitude };

      try {
        // Use Text Search (nouvelle API) ou Nearby Search
        const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=200&type=point_of_interest&key=${GOOGLE_MAPS_API_KEY}&language=fr`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.results) {
          const points: POI[] = data.results.slice(0, 8).map((place: any) => ({
            id: place.place_id,
            name: place.name,
            coordinate: {
              latitude: place.geometry.location.lat,
              longitude: place.geometry.location.lng,
            },
            type: place.types?.[0] || 'place',
          }));
          setPois(points);
        }
      } catch (error) {
        console.warn('Nearby POIs error:', error);
      } finally {
        setLoading(false);
      }
    }, 600); // debounce 600ms
  }, []);

  /**
   * Vérifie si le centre de la carte est proche d'un POI (< 30m).
   * Retourne le POI le plus proche si snap, sinon null.
   */
  const checkSnap = useCallback(
    (latitude: number, longitude: number): POI | null => {
      const SNAP_THRESHOLD = 0.0003; // ~30m
      let closest: POI | null = null;
      let minDist = SNAP_THRESHOLD;

      for (const poi of pois) {
        const dist = Math.sqrt(
          Math.pow(latitude - poi.coordinate.latitude, 2) +
          Math.pow(longitude - poi.coordinate.longitude, 2)
        );
        if (dist < minDist) {
          minDist = dist;
          closest = poi;
        }
      }

      return closest;
    },
    [pois]
  );

  return { pois, loading, fetchPOIs, checkSnap };
}
