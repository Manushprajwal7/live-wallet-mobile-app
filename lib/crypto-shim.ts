import * as ExpoCrypto from "expo-crypto";

if (!(globalThis as any).crypto) {
  (globalThis as any).crypto = {};
}

if (typeof (globalThis as any).crypto.getRandomValues !== "function") {
  (globalThis as any).crypto.getRandomValues = function <T extends ArrayBufferView>(array: T): T {
    const bytes = ExpoCrypto.getRandomBytes(array.byteLength);
    const view = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
    for (let i = 0; i < view.length; i++) view[i] = bytes[i];
    return array;
  };
  console.log("[crypto-shim] installed getRandomValues via expo-crypto");
} else {
  console.log("[crypto-shim] crypto.getRandomValues already present");
}
