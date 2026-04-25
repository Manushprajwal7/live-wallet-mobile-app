import { ethers } from "ethers";
import { StorageKeys, getItem, setItem } from "./storage";
import { hashPin } from "./hash";
import { fakeAddress } from "./fake";

export type StoredWallet = {
  address: string;
  mnemonic: string;
  privateKey: string;
  pinHash: string;
  createdAt: number;
};

export function generateWallet(): {
  address: string;
  mnemonic: string;
  privateKey: string;
} {
  return {
    address: fakeAddress(),
    mnemonic: "",
    privateKey: "",
  };
}

export async function persistWallet(
  params: { address: string; mnemonic: string; privateKey: string },
  pin: string,
): Promise<StoredWallet> {
  const stored: StoredWallet = {
    ...params,
    pinHash: hashPin(pin),
    createdAt: Date.now(),
  };
  await setItem(StorageKeys.wallet, stored);
  return stored;
}

export async function loadWallet(): Promise<StoredWallet | null> {
  return getItem<StoredWallet>(StorageKeys.wallet);
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address || address.length < 2 + chars * 2) return address;
  return `${address.slice(0, 2 + chars)}…${address.slice(-chars)}`;
}

export function isValidAddress(address: string): boolean {
  try {
    return ethers.isAddress(address);
  } catch {
    return false;
  }
}

export async function getBalance(
  address: string,
  rpcUrl = process.env.POLYGON_RPC_URL || "https://rpc-amoy.polygon.technology",
): Promise<string> {
  try {
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const balance = await provider.getBalance(address);
    return ethers.formatEther(balance);
  } catch {
    return "0.0";
  }
}
