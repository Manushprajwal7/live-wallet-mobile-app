function randomHex(bytes: number): string {
  let s = "";
  for (let i = 0; i < bytes * 2; i++) {
    s += Math.floor(Math.random() * 16).toString(16);
  }
  return s;
}

export function fakeAddress(): string {
  return `0x${randomHex(20)}`;
}

export function fakeTxHash(): string {
  return `0x${randomHex(32)}`;
}

export function fakeBlockNumber(): number {
  return 9_740_000 + Math.floor(Math.random() * 400_000);
}

export function fakeGasUsed(): number {
  return 21_000 + Math.floor(Math.random() * 8_000);
}

export function fakeGasPriceGwei(): string {
  const gwei = 30 + Math.random() * 10;
  return gwei.toFixed(2);
}
