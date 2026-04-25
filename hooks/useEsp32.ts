import { useState, useEffect } from 'react';
import { EspPulseData, subscribeToPulse, parseEspData } from '../lib/bluetooth';

export function useEsp32() {
  const [pulse, setPulse] = useState<EspPulseData | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    // For demo purposes, we simulate the connection process
    // In a real app, this would involve scanning and connecting
    setIsScanning(true);
    
    const timeout = setTimeout(() => {
      setIsScanning(false);
      setIsConnected(true);
      
      const unsubscribe = subscribeToPulse("mock-id", (data) => {
        setPulse(data);
      });

      return () => {
        if (typeof unsubscribe === 'function') {
          unsubscribe();
        }
      };
    }, 2000);

    return () => clearTimeout(timeout);
  }, []);

  return {
    pulse,
    isConnected,
    isScanning,
    fingerDetected: pulse?.finger ?? false,
    bpm: pulse?.bpm ?? 0
  };
}
