/**
 * MJ Tech Academy - shared networking logic.
 * Pure functions used by the browser simulator, the API and the test suite.
 * Everything here is an *educational simulation*; no real packets are sent.
 */

export const DEVICE_TYPES = [
  { type: 'pc', label: 'പി.സി (PC)', layer: 3, canRoute: false },
  { type: 'laptop', label: 'ലാപ്‌ടോപ്പ്', layer: 3, canRoute: false },
  { type: 'server', label: 'സെർവർ', layer: 3, canRoute: false },
  { type: 'switch', label: 'സ്വിച്ച്', layer: 2, canRoute: false },
  { type: 'router', label: 'റൗട്ടർ', layer: 3, canRoute: true },
  { type: 'firewall', label: 'ഫയർവാൾ', layer: 3, canRoute: true },
  { type: 'ap', label: 'ആക്സസ് പോയിന്റ്', layer: 2, canRoute: false },
];

export const DEVICE_TYPE_KEYS = DEVICE_TYPES.map((d) => d.type);

export function deviceMeta(type) {
  return DEVICE_TYPES.find((d) => d.type === type) || DEVICE_TYPES[0];
}

export function isRouterLike(type) {
  return type === 'router' || type === 'firewall';
}

/* ------------------------------------------------------------------ */
/* IPv4 helpers                                                        */
/* ------------------------------------------------------------------ */

export function parseIPv4(input) {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (trimmed === '') return null;
  const parts = trimmed.split('.');
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part[0] === '0') return null;
    const n = Number(part);
    if (n > 255) return null;
    value = value * 256 + n;
  }
  return value;
}

export function isValidIPv4(input) {
  return parseIPv4(input) !== null;
}

export function ipToString(value) {
  const v = Math.max(0, Math.min(4294967295, Math.trunc(value)));
  return [Math.floor(v / 16777216) % 256, Math.floor(v / 65536) % 256, Math.floor(v / 256) % 256, v % 256].join('.');
}

export function parsePrefix(input) {
  if (input === null || input === undefined || input === '') return null;
  const n = Number(String(input).replace('/', '').trim());
  if (!Number.isInteger(n) || n < 0 || n > 32) return null;
  return n;
}

export function prefixToMask(prefix) {
  const p = parsePrefix(prefix);
  if (p === null) return null;
  if (p === 0) return 0;
  return 4294967296 - Math.pow(2, 32 - p);
}

export function maskToPrefix(mask) {
  const value = typeof mask === 'number' ? mask : parseIPv4(mask);
  if (value === null || value === undefined) return null;
  if (value === 0) return 0;
  let prefix = 0;
  let block = 4294967296;
  while (block > 1) {
    block = block / 2;
    if (value >= 4294967296 - block + (block === 4294967296 ? 0 : 0) && value === 4294967296 - block) {
      prefix += 1;
    } else {
      return null;
    }
    if (prefix > 32) return null;
  }
  return prefix;
}

/** Accepts "192.168.1.10", "192.168.1.0/24" or (ip, prefix). */
export function parseCidr(cidr) {
  if (typeof cidr !== 'string') return null;
  const [ipPart, prefixPart] = cidr.split('/');
  const ip = parseIPv4(ipPart);
  if (ip === null) return null;
  let prefix;
  if (prefixPart === undefined) {
    prefix = 24;
  } else {
    prefix = parsePrefix(prefixPart);
    if (prefix === null) return null;
  }
  return { ip, prefix };
}

export function blockSize(prefix) {
  const p = parsePrefix(prefix);
  if (p === null) return null;
  return Math.pow(2, 32 - p);
}

export function networkAddress(ip, prefix) {
  const ipValue = typeof ip === 'number' ? ip : parseIPv4(ip);
  const size = blockSize(prefix);
  if (ipValue === null || size === null) return null;
  return Math.floor(ipValue / size) * size;
}

export function broadcastAddress(ip, prefix) {
  const net = networkAddress(ip, prefix);
  const size = blockSize(prefix);
  if (net === null || size === null) return null;
  return net + size - 1;
}

export function subnetInfo(ipInput, prefixInput) {
  const parsed = typeof ipInput === 'string' && ipInput.includes('/') ? parseCidr(ipInput) : null;
  const ipValue = parsed ? parsed.ip : typeof ipInput === 'number' ? ipInput : parseIPv4(ipInput);
  const prefix = parsed ? parsed.prefix : parsePrefix(prefixInput);
  if (ipValue === null || prefix === null) return null;
  const size = blockSize(prefix);
  const net = Math.floor(ipValue / size) * size;
  const bcast = net + size - 1;
  const total = size;
  let usable;
  if (prefix === 32) usable = 1;
  else if (prefix === 31) usable = 2;
  else usable = Math.max(0, total - 2);
  return {
    input: `${ipToString(ipValue)}/${prefix}`,
    ip: ipToString(ipValue),
    prefix,
    mask: ipToString(prefixToMask(prefix)),
    network: ipToString(net),
    broadcast: ipToString(bcast),
    firstHost: ipToString(prefix >= 31 ? net : net + 1),
    lastHost: ipToString(prefix >= 31 ? bcast : bcast - 1),
    totalAddresses: total,
    usableHosts: usable,
    wildcard: ipToString(4294967295 - prefixToMask(prefix)),
    cidr: `${ipToString(net)}/${prefix}`,
    isPrivate: isPrivateIP(ipValue),
  };
}

export function sameSubnet(ipA, ipB, prefix) {
  const a = typeof ipA === 'number' ? ipA : parseIPv4(ipA);
  const b = typeof ipB === 'number' ? ipB : parseIPv4(ipB);
  const p = parsePrefix(prefix);
  if (a === null || b === null || p === null) return false;
  return networkAddress(a, p) === networkAddress(b, p);
}

export function isPrivateIP(ipValue) {
  const ip = typeof ipValue === 'number' ? ipValue : parseIPv4(ipValue);
  if (ip === null) return false;
  const a = Math.floor(ip / 16777216) % 256;
  const b = Math.floor(ip / 65536) % 256;
  if (a === 10) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  return false;
}

export function ipKind(ipValue) {
  const ip = typeof ipValue === 'number' ? ipValue : parseIPv4(ipValue);
  if (ip === null) return 'invalid';
  const a = Math.floor(ip / 16777216) % 256;
  const b = Math.floor(ip / 65536) % 256;
  if (ip === 0) return 'unspecified';
  if (a === 127) return 'loopback';
  if (a === 169 && b === 254) return 'link-local';
  if (a >= 224 && a <= 239) return 'multicast';
  if (a >= 240) return 'reserved';
  if (isPrivateIP(ip)) return 'private';
  return 'public';
}

/** Simple VLSM helper: sort requirements (largest first) and allocate inside a parent block. */
export function vlsmAllocate(parentCidr, requirements) {
  const parent = parseCidr(parentCidr);
  if (!parent) return { error: 'invalid-parent', allocations: [] };
  const base = networkAddress(parent.ip, parent.prefix);
  const parentSize = blockSize(parent.prefix);
  const sorted = [...requirements]
    .map((r, index) => ({ ...r, index }))
    .sort((x, y) => y.hosts - x.hosts);
  const allocations = [];
  let cursor = base;
  for (const req of sorted) {
    const hosts = Math.max(1, Math.trunc(Number(req.hosts) || 0));
    let needed = hosts + 2;
    let prefix = 32;
    while (prefix > 0 && blockSize(prefix) < needed) prefix -= 1;
    const size = blockSize(prefix);
    if (size > parentSize || cursor + size > base + parentSize) {
      allocations.push({ ...req, error: 'no-space' });
      continue;
    }
    allocations.push({
      name: req.name,
      hosts,
      prefix,
      size,
      cidr: `${ipToString(cursor)}/${prefix}`,
      network: ipToString(cursor),
      broadcast: ipToString(cursor + size - 1),
      firstHost: ipToString(cursor + 1),
      lastHost: ipToString(cursor + size - 2),
      mask: ipToString(prefixToMask(prefix)),
    });
    cursor += size;
  }
  const used = cursor - base;
  return {
    parent: `${ipToString(base)}/${parent.prefix}`,
    allocations,
    freeAddresses: parentSize - used,
    freePercent: Math.round(((parentSize - used) / parentSize) * 1000) / 10,
  };
}

/* ------------------------------------------------------------------ */
/* Topology validation & simulated ping                                */
/* ------------------------------------------------------------------ */

export function emptyTopology() {
  return { nodes: [], links: [] };
}

export function makeNode(type, index = 0) {
  const meta = deviceMeta(type);
  return {
    id: `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: `${meta.label.split(' ')[0]}-${index + 1}`,
    type,
    ip: '',
    prefix: 24,
    gateway: '',
    vlan: 1,
    x: 80 + ((index * 140) % 640),
    y: 80 + Math.floor(index / 5) * 120,
  };
}

export function validateTopology(topology) {
  const issues = [];
  const nodes = topology?.nodes || [];
  const links = topology?.links || [];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const ipOwner = new Map();

  for (const node of nodes) {
    const isL2 = !deviceMeta(node.type).canRoute && node.type !== 'pc' && node.type !== 'laptop' && node.type !== 'server';
    if (!isL2) {
      if (!node.ip) {
        issues.push({ nodeId: node.id, code: 'no-ip', message: `${node.name}: IP വിലാസം നൽകിയിട്ടില്ല.` });
      } else if (!isValidIPv4(node.ip)) {
        issues.push({ nodeId: node.id, code: 'bad-ip', message: `${node.name}: IP വിലാസം അസാധുവാണ്.` });
      } else if (ipKind(node.ip) === 'loopback' || ipKind(node.ip) === 'multicast' || ipKind(node.ip) === 'reserved') {
        issues.push({ nodeId: node.id, code: 'bad-range', message: `${node.name}: ഈ റേഞ്ചിൽ ഹോസ്റ്റ് IP നൽകാൻ പാടില്ല.` });
      }
      if (parsePrefix(node.prefix) === null) {
        issues.push({ nodeId: node.id, code: 'bad-prefix', message: `${node.name}: Subnet mask അസാധുവാണ്.` });
      }
      if (node.ip && isValidIPv4(node.ip) && parsePrefix(node.prefix) !== null) {
        const net = networkAddress(node.ip, node.prefix);
        const bcast = broadcastAddress(node.ip, node.prefix);
        const value = parseIPv4(node.ip);
        if (node.prefix <= 30 && (value === net || value === bcast)) {
          issues.push({ nodeId: node.id, code: 'network-address', message: `${node.name}: ഇത് network/broadcast വിലാസമാണ്, ഹോസ്റ്റിന് നൽകാനാവില്ല.` });
        }
        if (node.gateway) {
          if (!isValidIPv4(node.gateway)) {
            issues.push({ nodeId: node.id, code: 'bad-gateway', message: `${node.name}: Gateway വിലാസം അസാധുവാണ്.` });
          } else if (!sameSubnet(node.gateway, node.ip, node.prefix)) {
            issues.push({ nodeId: node.id, code: 'gateway-subnet', message: `${node.name}: Gateway ഇതേ subnet-ൽ അല്ല.` });
          }
        }
        const key = `${value}/${node.prefix}`;
        if (ipOwner.has(key)) {
          issues.push({ nodeId: node.id, code: 'duplicate-ip', message: `${node.name}: ${node.ip} ഇതിനകം ${ipOwner.get(key)} ഉപയോഗിക്കുന്നു (Duplicate IP).` });
        } else {
          ipOwner.set(key, node.name);
        }
      }
    }
    const degree = links.filter((l) => l.a === node.id || l.b === node.id).length;
    if (degree === 0) {
      issues.push({ nodeId: node.id, code: 'isolated', message: `${node.name}: ഒരു കേബിളും ബന്ധിപ്പിച്ചിട്ടില്ല.` });
    }
  }

  for (const link of links) {
    if (!byId.has(link.a) || !byId.has(link.b)) {
      issues.push({ linkId: link.id, code: 'dangling-link', message: 'ബന്ധിപ്പിച്ച ഉപകരണം കണ്ടെത്താനായില്ല.' });
    }
  }
  return { issues, ok: issues.filter((i) => i.code !== 'isolated').length === 0 };
}

function adjacency(topology) {
  const map = new Map();
  for (const node of topology.nodes || []) map.set(node.id, []);
  for (const link of topology.links || []) {
    if (!map.has(link.a) || !map.has(link.b)) continue;
    map.get(link.a).push(link.b);
    map.get(link.b).push(link.a);
  }
  return map;
}

function findPath(topology, srcId, dstId) {
  const adj = adjacency(topology);
  const prev = new Map([[srcId, null]]);
  const queue = [srcId];
  while (queue.length) {
    const current = queue.shift();
    if (current === dstId) break;
    for (const next of adj.get(current) || []) {
      if (!prev.has(next)) {
        prev.set(next, current);
        queue.push(next);
      }
    }
  }
  if (!prev.has(dstId)) return null;
  const path = [];
  let cursor = dstId;
  while (cursor !== null && cursor !== undefined) {
    path.unshift(cursor);
    cursor = prev.get(cursor);
  }
  return path;
}

/**
 * Simulated ping. Returns { ok, hops, reason, detail }.
 * The model: L2 switches bridge one broadcast domain, routers/firewalls need
 * an interface in the destination subnet and the host needs a correct gateway.
 */
export function simulatePing(topology, srcId, dstId) {
  const nodes = topology?.nodes || [];
  const src = nodes.find((n) => n.id === srcId);
  const dst = nodes.find((n) => n.id === dstId);
  if (!src || !dst) return { ok: false, reason: 'not-found', detail: 'ഉപകരണങ്ങൾ കണ്ടെത്താനായില്ല.' };
  if (src.id === dst.id) return { ok: false, reason: 'self', detail: 'ഒരേ ഉപകരണത്തിലേക്ക് ping അയക്കേണ്ടതില്ല.' };

  for (const node of [src, dst]) {
    if (!isValidIPv4(node.ip || '')) {
      return { ok: false, reason: 'invalid-ip', detail: `${node.name}: സാധുവായ IP വിലാസം ഇല്ല.` };
    }
    if (parsePrefix(node.prefix) === null) {
      return { ok: false, reason: 'invalid-prefix', detail: `${node.name}: subnet mask ശരിയല്ല.` };
    }
  }

  const path = findPath(topology, srcId, dstId);
  if (!path) {
    return { ok: false, reason: 'no-path', detail: 'ഭൗതിക കണക്ഷൻ ഇല്ല — കേബിൾ/ലിങ്ക് ബന്ധിപ്പിക്കുക.' };
  }

  const hops = [];
  let current = src;
  for (let i = 1; i < path.length; i += 1) {
    const next = nodes.find((n) => n.id === path[i]);
    const crossesL3 = isRouterLike(next.type) || isRouterLike(current.type);

    if (next.vlan && current.vlan && next.vlan !== current.vlan && !isRouterLike(next.type) && !isRouterLike(current.type)) {
      return {
        ok: false,
        reason: 'vlan-mismatch',
        hops,
        detail: `${current.name} (VLAN ${current.vlan}) → ${next.name} (VLAN ${next.vlan}): VLAN വ്യത്യസ്തമാണ്, ട്രാഫിക് കടക്കില്ല.`,
      };
    }

    if (crossesL3) {
      const gateway = isRouterLike(current.type) ? next.ip : current.gateway;
      if (!isRouterLike(current.type)) {
        if (!gateway) {
          return { ok: false, reason: 'no-gateway', hops, detail: `${current.name}: default gateway നൽകിയിട്ടില്ല.` };
        }
        if (!isValidIPv4(gateway)) {
          return { ok: false, reason: 'bad-gateway', hops, detail: `${current.name}: gateway വിലാസം അസാധുവാണ്.` };
        }
        if (!sameSubnet(gateway, current.ip, current.prefix)) {
          return { ok: false, reason: 'gateway-subnet', hops, detail: `${current.name}: gateway ഇതേ subnet-ൽ അല്ല (${gateway}).` };
        }
        if (isRouterLike(next.type) && next.ip && !sameSubnet(next.ip, gateway, current.prefix)) {
          return { ok: false, reason: 'gateway-mismatch', hops, detail: `${current.name}: gateway ${gateway}, പക്ഷേ ${next.name}-ന്റെ വിലാസം ${next.ip}.` };
        }
      }
      if (next.type === 'firewall') {
        const policy = next.policy || 'allow';
        if (policy === 'deny') {
          return { ok: false, reason: 'firewall-blocked', hops, detail: `${next.name}: ഫയർവാൾ ഈ ട്രാഫിക് തടയുന്നു (simulated deny rule).` };
        }
      }
      hops.push({
        from: current.name,
        to: next.name,
        via: isRouterLike(next.type) ? 'L3 ഹോപ്പ്' : 'L3 ഹോപ്പ്',
        note: `${current.name} ${current.ip} → ${next.name} ${next.ip || '—'}`,
      });
    } else {
      hops.push({
        from: current.name,
        to: next.name,
        via: 'L2 സ്വിച്ച്/കേബിൾ',
        note: `${current.name} → ${next.name} (ഒരേ broadcast domain)`,
      });
    }
    current = next;
  }

  if (!sameSubnet(src.ip, dst.ip, src.prefix)) {
    // Destination in a different subnet: the traffic must have crossed a router.
    const crossed = path.some((id) => isRouterLike((nodes.find((n) => n.id === id) || {}).type));
    if (!crossed) {
      return {
        ok: false,
        reason: 'different-subnet',
        hops,
        detail: `${src.ip}/${src.prefix} ഉം ${dst.ip}/${dst.prefix} ഉം വ്യത്യസ്ത subnet-ുകളാണ്; ഇടയിൽ ഒരു റൗട്ടർ ഇല്ല.`,
      };
    }
    const router = nodes.filter((n) => path.includes(n.id) && isRouterLike(n.type)).pop();
    if (router && dst.ip) {
      const hasInterface = sameSubnet(router.ip, dst.ip, dst.prefix);
      if (!hasInterface) {
        return {
          ok: false,
          reason: 'no-route',
          hops,
          detail: `${router.name}: ${dst.ip}/${dst.prefix} subnet-ലേക്ക് ഇന്റർഫേസ്/റൂട്ട് ഇല്ല.`,
        };
      }
    }
  }

  return {
    ok: true,
    reason: 'ok',
    hops,
    detail: `${src.name} (${src.ip}) → ${dst.name} (${dst.ip}) കണക്ഷൻ വിജയകരം (simulated).`,
  };
}

/** Device configuration checklist used by the simulator UI. */
export function deviceConfigCheck(node) {
  const issues = [];
  if (!node.ip) issues.push('IP വിലാസം നൽകുക');
  else if (!isValidIPv4(node.ip)) issues.push('IP ഫോർമാറ്റ് ശരിയല്ല');
  if (parsePrefix(node.prefix) === null) issues.push('Subnet mask ശരിയല്ല');
  if (!isRouterLike(node.type) && node.ip && node.prefix && node.gateway && !sameSubnet(node.gateway, node.ip, node.prefix)) {
    issues.push('Gateway ഇതേ subnet-ൽ അല്ല');
  }
  return issues;
}
