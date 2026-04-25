import { ethers } from "ethers";

export function sha256Hex(input: string): string {
  const bytes = ethers.toUtf8Bytes(input);
  return ethers.sha256(bytes);
}

export function compositeHash(parts: {
  biometricToken: string;
  bpmSignature: string;
  pinHash: string;
}): string {
  return sha256Hex(
    `${parts.biometricToken}:${parts.bpmSignature}:${parts.pinHash}`,
  );
}

export function hashPin(pin: string, salt = "livewallet-v1"): string {
  return sha256Hex(`${salt}:${pin}`);
}
