import { StorageKeys, getItem, setItem, removeItem } from "./storage";

export type ClaimDraft = {
  scannedAddress?: string;
  biometricToken?: string;
  biometricVerified?: boolean;
  bpm?: number;
  bpmSignature?: string;
  pulseSource?: "device" | "simulation";
  pin?: string;
  latitude?: number;
  longitude?: number;
  accuracy?: number;
  livenessChallengePassed?: boolean;
  fingerDetected?: boolean;
};

const KEY = StorageKeys.claimSession;

export async function loadClaimDraft(): Promise<ClaimDraft> {
  return (await getItem<ClaimDraft>(KEY)) ?? {};
}

export async function updateClaimDraft(
  patch: Partial<ClaimDraft>,
): Promise<ClaimDraft> {
  const current = await loadClaimDraft();
  const next = { ...current, ...patch };
  await setItem(KEY, next);
  return next;
}

export async function clearClaimDraft(): Promise<void> {
  await removeItem(KEY);
}
