import { useState, useCallback, useRef } from 'react';

const GOOGLE_MAPS_API_KEY = 'AIzaSyC7qpjvBbb2Vzh5N88CoxccYDNrqrzZwvY';

interface GeocodedAddress {
  shortName: string;  // Ex: "Rue B86"
  fullName: string;   // Ex: "Appartement Kevine Ghoussoub"
  formatted: string;  // Ex: "Rue B86, Abidjan"
}

/**
 * Hook de reverse geocoding — convertit des coordonnées en adresse lisible.
 * Debounce intégré pour ne pas spammer l'API pendant le drag de la carte.
 */
export function useReverseGeocode() {
  const [address, setAddress] = useState<GeocodedAddress>({
    shortName: 'Abidjan',
    fullName: 'Déplacez la carte pour choisir',
    formatted: 'Abidjan, Côte d\'Ivoire',
  });
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const geocode = useCallback((latitude: number, longitude: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}&language=fr`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.results && data.results.length > 0) {
          const result = data.results[0];
          const components = result.address_components || [];

          const route = components.find((c: any) => c.types.includes('route'))?.long_name || '';
          const locality = components.find((c: any) => c.types.includes('locality'))?.long_name || '';
          const sublocality = components.find((c: any) => c.types.includes('sublocality'))?.long_name || '';
          const neighborhood = components.find((c: any) => c.types.includes('neighborhood'))?.long_name || '';

          const poi = data.results.find((r: any) =>
            r.types.includes('point_of_interest') ||
            r.types.includes('establishment') ||
            r.types.includes('premise')
          );

          setAddress({
            shortName: route || sublocality || locality || 'Position',
            fullName: poi?.name || neighborhood || result.formatted_address?.split(',')[0] || '',
            formatted: result.formatted_address || '',
          });
        }
      } catch (error) {
        console.warn('Reverse geocoding error:', error);
      } finally {
        setLoading(false);
      }
    }, 400); // debounce 400ms
  }, []);

  return { address, loading, geocode };
}
