import AsyncStorage from "@react-native-async-storage/async-storage";
import { StorageKeys } from "./storage";

export async function resetApp(): Promise<void> {
  const keys = Object.values(StorageKeys);
  await AsyncStorage.multiRemove(keys);
  console.log("[reset] cleared keys:", keys.join(", "));
}
