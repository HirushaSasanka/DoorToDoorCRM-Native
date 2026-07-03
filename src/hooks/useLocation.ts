import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

interface LocationState {
  latitude: number | null;
  longitude: number | null;
  loading: boolean;
  error: string | null;
}

export const useLocation = () => {
  const [state, setState] = useState<LocationState>({
    latitude: null,
    longitude: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let mounted = true;

    const getLocation = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          if (mounted) {
            setState((s) => ({ ...s, loading: false, error: 'Location permission denied' }));
          }
          return;
        }

        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        if (mounted) {
          setState({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
            loading: false,
            error: null,
          });
        }
      } catch (err) {
        if (mounted) {
          setState((s) => ({ ...s, loading: false, error: 'Failed to get location' }));
        }
      }
    };

    getLocation();
    return () => { mounted = false; };
  }, []);

  return state;
};
