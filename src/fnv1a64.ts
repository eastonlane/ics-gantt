export function fnv1a64(input: string): string {
  let h = 0xcbf29ce4842222n;
  const M = 0xffffffffffffffffn;
  for (let i = 0; i < input.length; i++) {
    h ^= BigInt(input.charCodeAt(i) & 0xff);
    h = (h * 0x100000001b3n) & M;
  }
  return h.toString(16).padStart(16, '0');
}
