import { useCallback, useEffect, useState } from "react";
import {
  generateWallet,
  loadWallet,
  persistWallet,
  type StoredWallet,
} from "../lib/wallet";

export function useWallet() {
  const [wallet, setWallet] = useState<StoredWallet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const existing = await loadWallet();
      setWallet(existing);
      setLoading(false);
    })();
  }, []);

  const createAndStore = useCallback(async (pin: string) => {
    const raw = generateWallet();
    const stored = await persistWallet(raw, pin);
    setWallet(stored);
    return stored;
  }, []);

  return { wallet, loading, createAndStore };
}
