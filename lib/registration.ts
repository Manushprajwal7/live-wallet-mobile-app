import { StorageKeys, getItem, setItem } from "./storage";

export type RegistrationDraft = {
  biometricAuthenticated?: boolean;
  biometricToken?: string;
  bpm?: number;
  bpmSignature?: string;
  pulseSource?: "device" | "simulation";
  latitude?: number;
  longitude?: number;
  accuracy?: number;
  locationTimestamp?: number;
  pin?: string;
  compositeHash?: string;
  walletAddress?: string;
  completedAt?: number;
};

const DRAFT_KEY = StorageKeys.session;

export async function loadDraft(): Promise<RegistrationDraft> {
  return (await getItem<RegistrationDraft>(DRAFT_KEY)) ?? {};
}

export async function updateDraft(
  patch: Partial<RegistrationDraft>,
): Promise<RegistrationDraft> {
  const current = await loadDraft();
  const next = { ...current, ...patch };
  await setItem(DRAFT_KEY, next);
  return next;
}

export async function clearDraft(): Promise<void> {
  await setItem(DRAFT_KEY, {});
}
