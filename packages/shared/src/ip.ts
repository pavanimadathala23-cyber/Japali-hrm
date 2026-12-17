function isValidIpv4(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;
    const n = Number(part);
    return n >= 0 && n <= 255;
  });
}

function isValidIpv6(ip: string): boolean {
  if (!ip.includes(':')) return false;
  const halves = ip.split('::');
  if (halves.length > 2) return false;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves[1] ? halves[1].split(':') : [];
  if (halves.length === 1 && left.length !== 8) return false;
  if (halves.length === 2 && left.length + right.length >= 8) return false;
  return [...left, ...right].every((g) => /^[0-9a-fA-F]{1,4}$/.test(g));
}

function detectIpVersion(ip: string): 0 | 4 | 6 {
  if (isValidIpv4(ip)) return 4;
  if (isValidIpv6(ip)) return 6;
  return 0;
}

/**
 * Normalizes an IP address (strips IPv6-mapped IPv4 prefix `::ffff:` and zone IDs).
 */
export function normalizeIp(rawIp: string): string {
  const trimmed = rawIp.trim();
  const withoutZone = trimmed.split('%')[0] ?? trimmed;
  if (withoutZone.toLowerCase().startsWith('::ffff:')) {
    const v4 = withoutZone.slice(7);
    if (isValidIpv4(v4)) {
      return v4;
    }
  }
  if (withoutZone === '::1') {
    return '127.0.0.1';
  }
  return withoutZone;
}

function ipv4ToInt(ip: string): number {
  const parts = ip.split('.').map(Number);
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

function ipv6ToBigInt(ip: string): bigint {
  const halves = ip.split('::');
  const left = halves[0] ? halves[0].split(':').filter(Boolean) : [];
  const right = halves[1] ? halves[1].split(':').filter(Boolean) : [];
  const missing = 8 - (left.length + right.length);
  const full = [...left, ...Array<string>(Math.max(0, missing)).fill('0'), ...right];
  return full.reduce((acc, part) => (acc << 16n) + BigInt(parseInt(part || '0', 16)), 0n);
}

/**
 * Checks whether `clientIp` matches any IP or CIDR in `allowedCidrs`.
 * Pure TypeScript (universal across Node.js, Next.js, and React Native).
 */
export function isIpInAllowedCidrs(clientIp: string, allowedCidrs: readonly string[]): boolean {
  const normalizedClient = normalizeIp(clientIp);
  const clientVersion = detectIpVersion(normalizedClient);
  if (clientVersion === 0) return false;

  for (const rawCidr of allowedCidrs) {
    const trimmed = rawCidr.trim();
    if (!trimmed) continue;

    const [rawNetwork, prefixStr] = trimmed.split('/');
    const network = normalizeIp(rawNetwork ?? '');
    const netVersion = detectIpVersion(network);
    if (netVersion === 0 || netVersion !== clientVersion) continue;

    if (prefixStr === undefined) {
      if (normalizedClient === network) return true;
      continue;
    }

    const prefix = Number(prefixStr);
    if (!Number.isInteger(prefix)) continue;

    if (clientVersion === 4) {
      if (prefix < 0 || prefix > 32) continue;
      const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
      if ((ipv4ToInt(normalizedClient) & mask) === (ipv4ToInt(network) & mask)) {
        return true;
      }
    } else if (clientVersion === 6) {
      if (prefix < 0 || prefix > 128) continue;
      const shift = BigInt(128 - prefix);
      if (ipv6ToBigInt(normalizedClient) >> shift === ipv6ToBigInt(network) >> shift) {
        return true;
      }
    }
  }

  return false;
}
