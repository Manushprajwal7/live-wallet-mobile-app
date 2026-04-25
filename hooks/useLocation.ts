import { useCallback, useState } from "react";
import * as Location from "expo-location";

export type LocationResult = {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
};

export function useLocation() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LocationResult | null>(null);
  const [error, setError] = useState<string | undefined>();

  const capture = useCallback(async (): Promise<LocationResult | null> => {
    setLoading(true);
    setError(undefined);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== "granted") {
        setError("Location permission denied");
        setLoading(false);
        return null;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const captured: LocationResult = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy ?? 0,
        timestamp: pos.timestamp,
      };
      setResult(captured);
      setLoading(false);
      return captured;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Location failed";
      setError(msg);
      setLoading(false);
      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(undefined);
  }, []);

  return { loading, result, error, capture, reset };
}
