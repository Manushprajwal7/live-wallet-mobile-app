import { useCallback, useEffect, useState } from "react";
import * as LocalAuthentication from "expo-local-authentication";
import { sha256Hex } from "../lib/hash";

export type BiometricState = {
  supported: boolean;
  enrolled: boolean;
  ready: boolean;
  authenticating: boolean;
  authenticated: boolean;
  token?: string;
  error?: string;
};

const initial: BiometricState = {
  supported: false,
  enrolled: false,
  ready: false,
  authenticating: false,
  authenticated: false,
};

export function useBiometric() {
  const [state, setState] = useState<BiometricState>(initial);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [supported, enrolled] = await Promise.all([
        LocalAuthentication.hasHardwareAsync(),
        LocalAuthentication.isEnrolledAsync(),
      ]);
      if (!mounted) return;
      setState((s) => ({ ...s, supported, enrolled, ready: true }));
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const authenticate = useCallback(async (reason = "Verify your identity") => {
    setState((s) => ({ ...s, authenticating: true, error: undefined }));
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: reason,
        cancelLabel: "Cancel",
        disableDeviceFallback: false,
      });
      if (result.success) {
        const token = sha256Hex(`bio:${Date.now()}:${Math.random()}`);
        setState((s) => ({
          ...s,
          authenticating: false,
          authenticated: true,
          token,
        }));
        return { ok: true as const, token };
      }
      const error = "error" in result ? result.error : "Cancelled";
      setState((s) => ({
        ...s,
        authenticating: false,
        authenticated: false,
        error,
      }));
      return { ok: false as const, error };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Biometric failed";
      setState((s) => ({
        ...s,
        authenticating: false,
        authenticated: false,
        error: msg,
      }));
      return { ok: false as const, error: msg };
    }
  }, []);

  const reset = useCallback(() => setState(initial), []);

  return { ...state, authenticate, reset };
}
