// Mock BSV-style blockchain. Generates deterministic-looking hashes and
// simulates node creation. Purely client-side, for MVP demo.

export function randomHex(len: number): string {
  const chars = "0123456789abcdef";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * 16)];
  return out;
}

export function generateNodeHash(): string {
  return randomHex(64);
}

export function generateContractAddress(): string {
  return "0x" + randomHex(40);
}

export function generatePaymail(firstName: string, lastName: string): string {
  const base = (firstName + lastName)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const suffix = randomHex(4);
  return `${base}.${suffix}@assetyzer.io`;
}

export function shortHash(hash: string, head = 8, tail = 6): string {
  if (hash.length <= head + tail) return hash;
  return `${hash.slice(0, head)}…${hash.slice(-tail)}`;
}

// Approximate block height — grows over time so it feels alive.
export function currentBlockHeight(): number {
  const genesis = new Date("2009-01-03").getTime();
  const blocksPerMs = 1 / (10 * 60 * 1000); // ~one block per 10 min
  return Math.floor((Date.now() - genesis) * blocksPerMs);
}

export function explorerUrl(hash: string): string {
  // Whatsonchain-style URL pattern (link is decorative — purely for demo).
  return `https://whatsonchain.com/tx/${hash}`;
}
