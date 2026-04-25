import AsyncStorage from "@react-native-async-storage/async-storage";

export const StorageKeys = {
  wallet: "lw:wallet:v1",
  registration: "lw:registration:v1",
  claimQueue: "lw:claim:queue:v1",
  registerQueue: "lw:register:queue:v1",
  claims: "lw:claims:v1",
  session: "lw:session:v1",
  claimSession: "lw:claim-session:v1",
} as const;

export type StorageKey = (typeof StorageKeys)[keyof typeof StorageKeys];

export async function setItem<T>(key: StorageKey, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function getItem<T>(key: StorageKey): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function removeItem(key: StorageKey): Promise<void> {
  await AsyncStorage.removeItem(key);
}

export async function appendToQueue<T>(key: StorageKey, item: T): Promise<void> {
  const existing = (await getItem<T[]>(key)) ?? [];
  existing.push(item);
  await setItem(key, existing);
}

export async function flushQueue<T>(key: StorageKey): Promise<T[]> {
  const items = (await getItem<T[]>(key)) ?? [];
  await removeItem(key);
  return items;
}
