import { sha256Hex } from "./hash";

// WIFI ONLY VERSION - NO BLUETOOTH IMPORTS TO PREVENT EXPO GO CRASHES
const MOCK_MODE = process.env.EXPO_PUBLIC_MOCK !== "false";
const ESP32_IP = process.env.EXPO_PUBLIC_ESP32_IP || "192.168.4.1";

export type EspPulseData = {
  bpm: number;
  raw: number;
  finger: boolean;
  timestamp: number;
};

export function parseEspData(data: string): EspPulseData | null {
  try {
    const parts = data.split(",");
    const bpmStr = parts[0].split(":")[1];
    const rawStr = parts[1].split(":")[1];
    const fingerStr = parts[2].split(":")[1];
    
    return {
      bpm: Math.floor(parseFloat(bpmStr)),
      raw: parseInt(rawStr),
      finger: fingerStr === "1",
      timestamp: Date.now()
    };
  } catch (e) {
    return null;
  }
}

export async function subscribeToPulse(
  onData: (data: EspPulseData) => void
) {
  if (MOCK_MODE) {
    console.log("Running in MOCK_MODE. No real WiFi connection attempted.");
    const interval = setInterval(() => {
      onData({
        bpm: Math.floor(65 + Math.random() * 20),
        raw: Math.floor(2000 + Math.random() * 500),
        finger: true,
        timestamp: Date.now()
      });
    }, 1500);
    return () => clearInterval(interval);
  }

  console.log(`Attempting WiFi WebSocket connection to: ws://${ESP32_IP}:81`);
  
  return new Promise<() => void>((resolve, reject) => {
    try {
      const ws = new WebSocket(`ws://${ESP32_IP}:81`);

      ws.onopen = () => {
        console.log("SUCCESS: Connected to ESP32 via WiFi");
        resolve(() => ws.close());
      };

      ws.onmessage = (e) => {
        if (typeof e.data === 'string') {
          const parsed = parseEspData(e.data);
          if (parsed) onData(parsed);
        }
      };

      ws.onerror = (e) => {
        console.error("WiFi Connection Error. Is your phone on the LiveWallet WiFi?", e);
        reject(e);
      };

      ws.onclose = (e) => {
        console.log("WiFi Connection Closed");
      };
    } catch (e) {
      console.error("Failed to create WebSocket:", e);
      reject(e);
    }
  });
}

export function generateMockPulse() {
  const bpm = Math.floor(60 + Math.random() * 31);
  const signature = sha256Hex(`pulse:${bpm}:${Date.now()}:${Math.random()}`);
  return {
    bpm,
    signature,
    timestamp: Date.now(),
    source: "simulation" as const,
  };
}
