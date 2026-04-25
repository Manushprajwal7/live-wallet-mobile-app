import { useState, useEffect, useCallback } from 'react';
import { EspPulseData, subscribeToPulse } from '../lib/bluetooth';

export type PulseHookState = {
  bpm: number;
  raw: number;
  finger: boolean;
  live: boolean;
  connecting: boolean;
  source: "device" | "simulation" | null;
  error?: string;
};

export function usePulse() {
  const [state, setState] = useState<PulseHookState>({
    bpm: 0,
    raw: 0,
    finger: false,
    live: false,
    connecting: false,
    source: null,
  });

  const connect = useCallback(async () => {
    setState(s => ({ ...s, connecting: true, error: undefined }));
    
    try {
      const unsubscribe = await subscribeToPulse((data) => {
        setState({
          bpm: data.bpm,
          raw: data.raw,
          finger: data.finger,
          live: true,
          connecting: false,
          source: "device"
        });
      });
      return unsubscribe;
    } catch (err) {
      console.error("Connection failed:", err);
      setState(s => ({ ...s, connecting: false, error: "Failed to connect to ESP32" }));
      return () => {};
    }
  }, []);

  return { 
    ...state, 
    connect,
    fingerDetected: state.finger,
    isReady: state.live && state.finger && state.bpm > 0
  };
}
