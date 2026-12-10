/**
 * Educational virtual terminal. Commands are interpreted locally against a simulated
 * host model — no shell is executed and no packets leave the browser.
 */
export const DEFAULT_HOST = {
  hostname: 'mj-lab-pc',
  iface: 'eth0',
  ip: '192.168.1.50',
  mask: '255.255.255.0',
  gateway: '192.168.1.1',
  dns: '192.168.1.1',
  mac: '3c:22:fb:1a:2b:7d',
  wifi: { ssid: 'MJ-LAB', security: 'WPA2-Personal (AES)' },
  arp: [
    { ip: '192.168.1.1', mac: 'a4:2b:8c:11:04:9f', iface: 'eth0' },
    { ip: '192.168.1.20', mac: '00:1b:44:11:3a:b7', iface: 'eth0' },
  ],
  dnsTable: {
    'example.com': '93.184.216.34',
    'mjtechacademy.local': '192.168.1.10',
    'google.com': '142.250.183.14',
  },
};

const OK = '#4ade80';
const ERR = '#f87171';
const DIM = '#93a4bd';
const GOLD = '#e8c468';

export const TERMINAL_COMMANDS = [
  { cmd: 'help', desc: 'ലഭ്യമായ കമാൻഡുകൾ കാണിക്കുന്നു' },
  { cmd: 'clear', desc: 'സ്ക്രീൻ ക്ലിയർ ചെയ്യുന്നു' },
  { cmd: 'hostname', desc: 'ഉപകരണത്തിന്റെ പേര്' },
  { cmd: 'ipconfig', desc: 'Windows-പോലെ IP കോൺഫിഗറേഷൻ' },
  { cmd: 'ip addr', desc: 'Linux-പോലെ ഇന്റർഫേസ് വിലാസം' },
  { cmd: 'ip route', desc: 'റൂട്ടിംഗ് ടേബിൾ' },
  { cmd: 'ping <host>', desc: 'കണക്ടിവിറ്റി പരിശോധന (സിമുലേറ്റ് ചെയ്തത്)' },
  { cmd: 'traceroute <host>', desc: 'വഴി കാണിക്കുന്നു' },
  { cmd: 'nslookup <name>', desc: 'DNS റെസല്യൂഷൻ' },
  { cmd: 'arp -a', desc: 'ARP ടേബിൾ' },
  { cmd: 'netstat', desc: 'കണക്ഷനുകളും പോർട്ടുകളും' },
  { cmd: 'ss -tuln', desc: 'കേൾക്കുന്ന പോർട്ടുകൾ' },
  { cmd: 'curl <url>', desc: 'HTTP അഭ്യർത്ഥന (സിമുലേറ്റ് ചെയ്തത്)' },
];

function line(text, color = '#dbe4f0') {
  return { text, color };
}

function header(state) {
  return line(`[${state.hostname} · സിമുലേറ്റഡ് ടെർമിനൽ]`, GOLD);
}

function isIp(value) {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(value);
}

function reachable(state, target) {
  if (target === state.ip || target === '127.0.0.1' || target === state.gateway) return true;
  if (target.startsWith('192.168.1.')) return true;
  if (target === '10.99.99.99') return false;
  return isIp(target) || true;
}

export function runCommand(raw, state) {
  const input = String(raw || '').trim();
  const next = { ...state, arp: [...state.arp] };
  if (!input) return { lines: [], state: next, explain: '' };
  const [cmd, ...args] = input.split(/\s+/);
  const arg = args.join(' ');
  const lower = cmd.toLowerCase();

  switch (lower) {
    case 'help':
      return {
        lines: [
          header(next),
          line('ലഭ്യമായ കമാൻഡുകൾ:', GOLD),
          ...TERMINAL_COMMANDS.map((c) => line(`  ${c.cmd.padEnd(20, ' ')} ${c.desc}`)),
          line(''),
          line('എല്ലാ ഫലങ്ങളും സിമുലേറ്റ് ചെയ്തതാണ് — യഥാർത്ഥ നെറ്റ്‌വർക്ക് ട്രാഫിക് ഇല്ല.', DIM),
        ],
        state: next,
        explain: 'help എന്നത് ലഭ്യമായ കമാൻഡുകളുടെ പട്ടിക കാണിക്കുന്നു. ഓരോ കമാൻഡും യഥാർത്ഥ ടൂളിന്റെ ഔട്ട്പുട്ട് അനുകരിക്കുന്നു.',
      };
    case 'clear':
      return { lines: [], state: next, clear: true, explain: 'സ്ക്രീൻ ക്ലിയർ ചെയ്തു.' };
    case 'hostname':
      return { lines: [line(next.hostname)], state: next, explain: 'ഉപകരണത്തിന്റെ നെറ്റ്‌വർക്ക് നാമം. DNS/DHCP-യിൽ ഇത് ഉപയോഗിക്കുന്നു.' };
    case 'ipconfig':
      return {
        lines: [
          line(''),
          line(`Ethernet adapter ${next.iface}:`, GOLD),
          line(''),
          line('   Connection-specific DNS Suffix  . : mjlab.local'),
          line('   Description . . . . . . . . . . . : Simulated NIC'),
          line(`   Physical Address. . . . . . . . . : ${next.mac.replace(/:/g, '-')}`),
          line(`   IPv4 Address. . . . . . . . . . . : ${next.ip}(Preferred)`),
          line(`   Subnet Mask . . . . . . . . . . . : ${next.mask}`),
          line(`   Default Gateway . . . . . . . . . : ${next.gateway}`),
          line(`   DNS Servers . . . . . . . . . . . : ${next.dns}`),
          line(''),
          line('   DHCP Enabled. . . . . . . . . . . : Yes'),
        ],
        state: next,
        explain: 'ipconfig Windows-ൽ IP, mask, gateway, DNS എന്നിവ കാണിക്കുന്നു. IPv4 Address ഇല്ലാതെ 169.254.x.x കണ്ടാൽ DHCP പരാജയം.',
      };
    case 'ip':
      if (args[0] === 'addr' || args[0] === 'a' || args[0] === 'address') {
        return {
          lines: [
            line(`2: ${next.iface}: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP`, GOLD),
            line(`    link/ether ${next.mac} brd ff:ff:ff:ff:ff:ff`),
            line(`    inet ${next.ip}/24 brd 192.168.1.255 scope global dynamic ${next.iface}`),
            line(`       valid_lft 86390sec preferred_lft 86390sec`),
          ],
          state: next,
          explain: '`ip addr` Linux-ൽ ഇന്റർഫേസ്, MAC, IP, അവസ്ഥ എന്നിവ കാണിക്കുന്നു. /24 എന്നത് subnet mask 255.255.255.0.',
        };
      }
      if (args[0] === 'route' || args[0] === 'r') {
        return {
          lines: [
            line('default via 192.168.1.1 dev eth0 proto dhcp metric 100', GOLD),
            line('192.168.1.0/24 dev eth0 proto kernel scope link src ' + next.ip),
            line('192.168.1.1 dev eth0 scope link'),
          ],
          state: next,
          explain: 'default route (0.0.0.0/0) എന്നത് "അറിയാത്ത ലക്ഷ്യങ്ങൾ ഇവിടെ അയക്കുക" എന്നാണ് — അതാണ് gateway.',
        };
      }
      return { lines: [line('ഉപയോഗം: ip addr | ip route', ERR)], state: next, explain: 'ഈ സിമുലേറ്ററിൽ ip addr, ip route എന്നിവ മാത്രം ലഭ്യം.' };
    case 'ping': {
      const target = arg || '';
      if (!target) return { lines: [line('ഉപയോഗം: ping <host അല്ലെങ്കിൽ IP>', ERR)], state: next, explain: 'പിങ് ചെയ്യാൻ ഒരു ലക്ഷ്യം നൽകണം.' };
      const ipTarget = isIp(target) ? target : next.dnsTable[target];
      if (!ipTarget) {
        return {
          lines: [line(`ping: ${target}: Name or service not known`, ERR), line('', DIM), line('DNS റെസല്യൂഷൻ പരാജയപ്പെട്ടു.', DIM)],
          state: next,
          explain: 'പേര് IP ആക്കാൻ കഴിഞ്ഞില്ല — DNS പ്രശ്നം. IP നേരിട്ട് ping ചെയ്ത് പരിശോധിക്കുക.',
        };
      }
      if (!reachable(next, ipTarget)) {
        return {
          lines: [
            line(`PING ${ipTarget} 56(84) bytes of data.`),
            line('Request timeout for icmp_seq 0', ERR),
            line('Request timeout for icmp_seq 1', ERR),
            line(`--- ${ipTarget} ping statistics ---`),
            line('2 packets transmitted, 0 received, 100% packet loss', ERR),
          ],
          state: next,
          explain: '100% packet loss — ലക്ഷ്യം എത്തുന്നില്ല. റൂട്ടിംഗ്, ഫയർവാൾ അല്ലെങ്കിൽ ഉപകരണം ഓഫ് ആണോ എന്ന് പരിശോധിക്കുക.',
        };
      }
      const times = [1.2, 0.9, 1.4, 1.1];
      return {
        lines: [
          line(`PING ${ipTarget} 56(84) bytes of data.`),
          ...times.map((t, i) => line(`64 bytes from ${ipTarget}: icmp_seq=${i + 1} ttl=64 time=${t} ms`)),
          line(`--- ${ipTarget} ping statistics ---`),
          line('4 packets transmitted, 4 received, 0% packet loss', OK),
          line('rtt min/avg/max/mdev = 0.912/1.152/1.404/0.180 ms'),
        ],
        state: next,
        explain: 'പിങ് ICMP Echo Request അയച്ച് Echo Reply കാത്തിരിക്കുന്നു. reply വന്നാൽ ലക്ഷ്യം എത്തുന്നു എന്ന് ഉറപ്പ്.',
      };
    }
    case 'traceroute':
    case 'tracert': {
      const target = arg || '1.1.1.1';
      const hops = [
        `1  192.168.1.1 (192.168.1.1)  1.102 ms  1.004 ms  0.988 ms`,
        `2  10.20.0.1 (10.20.0.1)  8.441 ms  8.210 ms  8.900 ms`,
        `3  103.21.44.9 (103.21.44.9)  14.220 ms  13.870 ms  14.010 ms`,
        `4  ${isIp(target) ? target : '1.1.1.1'}  (${isIp(target) ? target : '1.1.1.1'})  18.334 ms  18.001 ms  17.994 ms`,
      ];
      return {
        lines: [line(`traceroute to ${target}, 30 hops max`), ...hops.map((h) => line(h)), line('Trace complete.', OK)],
        state: next,
        explain: 'TTL 1,2,3... എന്നിങ്ങനെ വർദ്ധിപ്പിച്ച് ഓരോ ഹോപ്പിൽ നിന്നും ICMP Time Exceeded വാങ്ങുന്നു. അങ്ങനെ വഴി അറിയുന്നു.',
      };
    }
    case 'nslookup': {
      const name = arg;
      if (!name) return { lines: [line('ഉപയോഗം: nslookup <domain>', ERR)], state: next, explain: 'ഒരു ഡൊമെയ്ൻ നാമം നൽകുക.' };
      const answer = next.dnsTable[name];
      if (!answer) {
        return {
          lines: [line(`Server:  ${next.dns}`), line('Address:  ' + next.dns + '#53'), line(''), line(`** server can't find ${name}: NXDOMAIN`, ERR)],
          state: next,
          explain: 'NXDOMAIN = ആ പേര് നിലവിലില്ല അല്ലെങ്കിൽ DNS സെർവർ മറുപടി നൽകിയില്ല.',
        };
      }
      return {
        lines: [
          line(`Server:  ${next.dns}`),
          line(`Address:  ${next.dns}#53`),
          line(''),
          line(`Non-authoritative answer:`),
          line(`Name:    ${name}`),
          line(`Address: ${answer}`, OK),
        ],
        state: next,
        explain: 'DNS നാമത്തെ IP ആക്കി മാറ്റുന്നു. ഇത് പ്രവർത്തിക്കുന്നില്ലെങ്കിൽ DNS സെർവർ/പോർട്ട് 53 പ്രശ്നം.',
      };
    }
    case 'arp': {
      return {
        lines: [
          line('Address          HWtype  HWaddress           Flags Mask            Iface', GOLD),
          ...next.arp.map((entry) => line(`${entry.ip.padEnd(16)} ether   ${entry.mac}   C     ${entry.iface.padEnd(16)} ${entry.iface}`)),
        ],
        state: next,
        explain: 'ARP ടേബിൾ IP-യും MAC-ഉം ബന്ധിപ്പിക്കുന്നു. ഒരേ IP-ക്ക് രണ്ട് MAC കണ്ടാൽ IP conflict സൂചന.',
      };
    }
    case 'netstat':
      return {
        lines: [
          line('Active Internet connections', GOLD),
          line('Proto Recv-Q Send-Q Local Address           Foreign Address         State'),
          line('tcp        0      0 192.168.1.50:51244      142.250.183.14:443      ESTABLISHED'),
          line('tcp        0      0 192.168.1.50:51245      93.184.216.34:80        TIME_WAIT'),
          line('udp        0      0 192.168.1.50:5353       0.0.0.0:*'),
          line('tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN', OK),
        ],
        state: next,
        explain: 'netstat കണക്ഷനുകളും കേൾക്കുന്ന പോർട്ടുകളും കാണിക്കുന്നു. LISTEN = സേവനം കാത്തിരിക്കുന്നു.',
      };
    case 'ss':
      return {
        lines: [
          line('Netid State  Local Address:Port    Peer Address:Port', GOLD),
          line('tcp   LISTEN 0.0.0.0:22            0.0.0.0:*'),
          line('tcp   LISTEN 127.0.0.1:631         0.0.0.0:*'),
          line('udp   UNCONN 0.0.0.0:68            0.0.0.0:*'),
          line('tcp   ESTAB  192.168.1.50:51244    142.250.183.14:443'),
        ],
        state: next,
        explain: 'ss ആധുനിക Linux ടൂൾ — netstat-ന്റെ വേഗതയേറിയ പകരം. -tuln = TCP/UDP listening, numeric.',
      };
    case 'curl': {
      const url = arg || 'http://example.com';
      const host = url.replace(/^https?:\/\//, '').split('/')[0];
      const ip = next.dnsTable[host];
      if (!ip) {
        return { lines: [line(`curl: (6) Could not resolve host: ${host}`, ERR)], state: next, explain: 'DNS റെസല്യൂഷൻ പരാജയം — ഹോസ്റ്റ് കണ്ടെത്താനായില്ല.' };
      }
      const secure = url.startsWith('https://');
      return {
        lines: [
          line(`*   Trying ${ip}:${secure ? 443 : 80}...`),
          line(`* Connected to ${host} (${ip}) port ${secure ? 443 : 80}`),
          line(secure ? '* TLS 1.3 handshake completed (simulated)' : '* (plain HTTP — എൻക്രിപ്ഷൻ ഇല്ല)'),
          line('> GET / HTTP/1.1'),
          line(`> Host: ${host}`),
          line('< HTTP/1.1 200 OK', OK),
          line('< Content-Type: text/html; charset=UTF-8'),
          line('< Content-Length: 1256'),
          line('<html><title>Simulated response</title><body>MJ Tech Academy lab response</body></html>'),
        ],
        state: next,
        explain: secure
          ? 'HTTPS-ൽ TLS handshake-ന് ശേഷം എൻക്രിപ്റ്റ് ചെയ്ത ഡാറ്റ കൈമാറുന്നു (443).'
          : 'HTTP-യിൽ ഉള്ളടക്കം എൻക്രിപ്ഷൻ ഇല്ലാതെ പോകുന്നു (80) — ഇത് സുരക്ഷിതമല്ല.',
      };
    }
    default:
      return {
        lines: [line(`${cmd}: command not found`, ERR), line('`help` ടൈപ്പ് ചെയ്ത് ലഭ്യമായ കമാൻഡുകൾ കാണുക.', DIM)],
        state: next,
        explain: 'ഈ സിമുലേറ്ററിൽ ആ കമാൻഡ് ലഭ്യമല്ല. സുരക്ഷയ്ക്കായി ഒരു പരിമിത കമാൻഡ് സെറ്റ് മാത്രമാണ് ഉള്ളത്.',
      };
  }
}

export const terminalChallenges = [
  { id: 'tc1', prompt: 'ഉപകരണത്തിന്റെ IP, mask, gateway കണ്ടെത്തുക.', commands: ['ipconfig'], answer: 'ipconfig (അല്ലെങ്കിൽ ip addr)', explain: 'ipconfig IP, mask, gateway, DNS എല്ലാം ഒരുമിച്ച് കാണിക്കുന്നു.' },
  { id: 'tc2', prompt: 'ഗേറ്റ്‌വേ എത്തുന്നുണ്ടോ എന്ന് പരിശോധിക്കുക.', commands: ['ping 192.168.1.1'], answer: 'ping 192.168.1.1', explain: 'gateway ping വിജയിച്ചാൽ LAN ശരി; പരാജയമെങ്കിൽ ലോക്കൽ പ്രശ്നം.' },
  { id: 'tc3', prompt: 'example.com-ന്റെ IP കണ്ടെത്തുക.', commands: ['nslookup example.com'], answer: 'nslookup example.com', explain: 'DNS റെസല്യൂഷൻ പരിശോധിക്കുന്നു.' },
  { id: 'tc4', prompt: 'റൂട്ടിംഗ് ടേബിൾ കാണുക.', commands: ['ip route'], answer: 'ip route', explain: 'default route = gateway.' },
  { id: 'tc5', prompt: 'കേൾക്കുന്ന TCP പോർട്ടുകൾ കാണുക.', commands: ['ss -tuln'], answer: 'ss -tuln', explain: 'LISTEN സ്റ്റേറ്റിലുള്ള പോർട്ടുകൾ.' },
  { id: 'tc6', prompt: 'ഒരു HTTPS വെബ് അഭ്യർത്ഥന അനുകരിക്കുക.', commands: ['curl https://example.com'], answer: 'curl https://example.com', explain: 'TLS handshake + HTTP 200 സിമുലേഷൻ.' },
];

/* ------------------------------ packet lab ------------------------------ */

export const packetSamples = [
  {
    id: 'p1', no: 1, time: '0.000000', protocol: 'DNS', length: 74,
    src: '192.168.1.50', dst: '192.168.1.1', info: 'Standard query A example.com',
    ethernet: { dstMac: 'a4:2b:8c:11:04:9f', srcMac: '3c:22:fb:1a:2b:7d', type: '0x0800 (IPv4)' },
    ip: { version: 4, ihl: 5, ttl: 128, protocol: 17, src: '192.168.1.50', dst: '192.168.1.1', totalLength: 60 },
    udp: { srcPort: 53124, dstPort: 53, length: 40 },
    dns: { id: '0x1a2b', flags: '0x0100 Standard query, recursion desired', questions: 1, qname: 'example.com', qtype: 'A', qclass: 'IN' },
    explain: 'ക്ലയന്റ് ലോക്കൽ DNS സെർവറിനോട് example.com-ന്റെ IPv4 വിലാസം ചോദിക്കുന്നു. UDP പോർട്ട് 53 ഉപയോഗിക്കുന്നു.',
  },
  {
    id: 'p2', no: 2, time: '0.004120', protocol: 'DNS', length: 90,
    src: '192.168.1.1', dst: '192.168.1.50', info: 'Standard query response A 93.184.216.34',
    ethernet: { dstMac: '3c:22:fb:1a:2b:7d', srcMac: 'a4:2b:8c:11:04:9f', type: '0x0800 (IPv4)' },
    ip: { version: 4, ihl: 5, ttl: 64, protocol: 17, src: '192.168.1.1', dst: '192.168.1.50', totalLength: 76 },
    udp: { srcPort: 53, dstPort: 53124, length: 56 },
    dns: { id: '0x1a2b', flags: '0x8180 Standard query response, no error', answers: 1, answer: 'example.com A 93.184.216.34', ttl: 3600 },
    explain: 'DNS സെർവർ മറുപടി നൽകുന്നു: example.com → 93.184.216.34, TTL 3600 സെക്കൻഡ് (cache സമയം).',
  },
  {
    id: 'p3', no: 3, time: '0.005001', protocol: 'TCP', length: 74,
    src: '192.168.1.50', dst: '93.184.216.34', info: '53125 → 443 [SYN] Seq=0 Win=64240 Len=0',
    ethernet: { dstMac: 'a4:2b:8c:11:04:9f', srcMac: '3c:22:fb:1a:2b:7d', type: '0x0800 (IPv4)' },
    ip: { version: 4, ihl: 5, ttl: 64, protocol: 6, src: '192.168.1.50', dst: '93.184.216.34', totalLength: 60 },
    tcp: { srcPort: 53125, dstPort: 443, seq: 0, ack: 0, flags: 'SYN', window: 64240, mss: 1460 },
    explain: 'TCP three-way handshake-ന്റെ ആദ്യ ഘട്ടം. SYN = "കണക്ഷൻ തുടങ്ങാം". MSS 1460 = Ethernet MTU 1500 - 20 (IP) - 20 (TCP).',
  },
  {
    id: 'p4', no: 4, time: '0.019884', protocol: 'TCP', length: 74,
    src: '93.184.216.34', dst: '192.168.1.50', info: '443 → 53125 [SYN, ACK] Seq=0 Ack=1 Win=65535 Len=0',
    ethernet: { dstMac: '3c:22:fb:1a:2b:7d', srcMac: '00:1b:44:11:3a:b7', type: '0x0800 (IPv4)' },
    ip: { version: 4, ihl: 5, ttl: 54, protocol: 6, src: '93.184.216.34', dst: '192.168.1.50', totalLength: 60 },
    tcp: { srcPort: 443, dstPort: 53125, seq: 0, ack: 1, flags: 'SYN, ACK', window: 65535 },
    explain: 'സെർവർ സമ്മതം അറിയിക്കുന്നു (SYN-ACK). TTL 54 — ഇത് യഥാർത്ഥ സെർവർ ഹോപ്പ് എണ്ണം കാണിക്കുന്നു.',
  },
  {
    id: 'p5', no: 5, time: '0.020412', protocol: 'TCP', length: 66,
    src: '192.168.1.50', dst: '93.184.216.34', info: '53125 → 443 [ACK] Seq=1 Ack=1 Win=64240 Len=0',
    ethernet: { dstMac: '00:1b:44:11:3a:b7', srcMac: '3c:22:fb:1a:2b:7d', type: '0x0800 (IPv4)' },
    ip: { version: 4, ihl: 5, ttl: 64, protocol: 6, src: '192.168.1.50', dst: '93.184.216.34', totalLength: 52 },
    tcp: { srcPort: 53125, dstPort: 443, seq: 1, ack: 1, flags: 'ACK', window: 64240 },
    explain: 'ഹാൻഡ്ഷേക്ക് പൂർത്തിയായി — ഇനി ഡാറ്റ അയക്കാം. HTTPS ആയതിനാൽ അടുത്തത് TLS ClientHello.',
  },
  {
    id: 'p6', no: 6, time: '0.021003', protocol: 'TLSv1.3', length: 571,
    src: '192.168.1.50', dst: '93.184.216.34', info: 'Client Hello (SNI=example.com)',
    ethernet: { dstMac: '00:1b:44:11:3a:b7', srcMac: '3c:22:fb:1a:2b:7d', type: '0x0800 (IPv4)' },
    ip: { version: 4, ihl: 5, ttl: 64, protocol: 6, src: '192.168.1.50', dst: '93.184.216.34', totalLength: 557 },
    tcp: { srcPort: 53125, dstPort: 443, flags: 'PSH, ACK', window: 64240 },
    tls: { record: 'Handshake', handshake: 'Client Hello', sni: 'example.com', versions: 'TLS 1.3', cipherSuites: 'TLS_AES_128_GCM_SHA256' },
    explain: 'TLS ഹാൻഡ്ഷേക്ക് ആരംഭം. SNI-യിൽ ഡൊമെയ്ൻ പേരുണ്ട് (അതിനാൽ ഇത് ഇപ്പോഴും ദൃശ്യമാണ്), പക്ഷേ HTTP ഉള്ളടക്കം എൻക്രിപ്റ്റ് ചെയ്യപ്പെടും.',
  },
  {
    id: 'p7', no: 7, time: '0.142771', protocol: 'HTTP', length: 412,
    src: '192.168.1.50', dst: '93.184.216.34', info: 'GET / HTTP/1.1 (simulated plain HTTP)',
    ethernet: { dstMac: '00:1b:44:11:3a:b7', srcMac: '3c:22:fb:1a:2b:7d', type: '0x0800 (IPv4)' },
    ip: { version: 4, ihl: 5, ttl: 64, protocol: 6, src: '192.168.1.50', dst: '93.184.216.34', totalLength: 398 },
    tcp: { srcPort: 53126, dstPort: 80, flags: 'PSH, ACK', window: 64240 },
    http: { method: 'GET', uri: '/', version: 'HTTP/1.1', host: 'example.com', userAgent: 'Mozilla/5.0 (lab)', headers: ['Accept: text/html', 'Accept-Encoding: gzip'] },
    explain: 'എൻക്രിപ്ഷൻ ഇല്ലാത്ത HTTP അഭ്യർത്ഥന — Wireshark-ൽ മുഴുവൻ ഉള്ളടക്കവും വായിക്കാം. അതുകൊണ്ടാണ് HTTPS ഉപയോഗിക്കുന്നത്.',
  },
  {
    id: 'p8', no: 8, time: '0.291004', protocol: 'ICMP', length: 98,
    src: '192.168.1.50', dst: '1.1.1.1', info: 'Echo (ping) request id=0x0001 seq=1/256 ttl=64',
    ethernet: { dstMac: 'a4:2b:8c:11:04:9f', srcMac: '3c:22:fb:1a:2b:7d', type: '0x0800 (IPv4)' },
    ip: { version: 4, ihl: 5, ttl: 64, protocol: 1, src: '192.168.1.50', dst: '1.1.1.1', totalLength: 84 },
    icmp: { type: 8, code: 0, id: '0x0001', sequence: 1, dataLength: 56 },
    explain: 'ICMP Echo Request (type 8). ലക്ഷ്യം Echo Reply (type 0) അയക്കും. ICMP-യിൽ ഡാറ്റ കൈമാറ്റം സാധ്യമല്ല.',
  },
  {
    id: 'p9', no: 9, time: '0.312556', protocol: 'ICMP', length: 98,
    src: '1.1.1.1', dst: '192.168.1.50', info: 'Echo (ping) reply id=0x0001 seq=1/256 ttl=57',
    ethernet: { dstMac: '3c:22:fb:1a:2b:7d', srcMac: 'a4:2b:8c:11:04:9f', type: '0x0800 (IPv4)' },
    ip: { version: 4, ihl: 5, ttl: 57, protocol: 1, src: '1.1.1.1', dst: '192.168.1.50', totalLength: 84 },
    icmp: { type: 0, code: 0, id: '0x0001', sequence: 1, dataLength: 56 },
    explain: 'Echo Reply (type 0) — ലക്ഷ്യം എത്തി. TTL 57 എന്നത് ഏകദേശം 7 ഹോപ്പ് സഞ്ചരിച്ചു എന്ന് സൂചിപ്പിക്കുന്നു.',
  },
  {
    id: 'p10', no: 10, time: '0.455221', protocol: 'ARP', length: 42,
    src: '192.168.1.50', dst: '192.168.1.1', info: 'Who has 192.168.1.1? Tell 192.168.1.50',
    ethernet: { dstMac: 'ff:ff:ff:ff:ff:ff', srcMac: '3c:22:fb:1a:2b:7d', type: '0x0806 (ARP)' },
    arp: { opcode: 1, senderMac: '3c:22:fb:1a:2b:7d', senderIp: '192.168.1.50', targetMac: '00:00:00:00:00:00', targetIp: '192.168.1.1' },
    explain: 'ARP broadcast — ഗേറ്റ്‌വേയുടെ MAC ആവശ്യപ്പെടുന്നു. ഇത് ലോക്കൽ ലിങ്കിൽ മാത്രം പോകുന്നു (റൗട്ടർ കടക്കില്ല).',
  },
];

export const packetExercises = [
  { id: 'pe1', prompt: 'DNS ക്വറി മാത്രം കാണിക്കാൻ ഏത് ഫിൽട്ടർ?', options: ['dns', 'tcp.port==80', 'ip.addr==1.1.1.1', 'icmp'], answer: 0, explain: '`dns` display filter എല്ലാ DNS ട്രാഫിക്കും കാണിക്കുന്നു.' },
  { id: 'pe2', prompt: 'TLS/HTTPS ട്രാഫിക് മാത്രം കാണിക്കാൻ?', options: ['tcp.port==443', 'udp.port==53', 'http', 'arp'], answer: 0, explain: 'HTTPS പോർട്ട് 443 (TCP).' },
  { id: 'pe3', prompt: 'TCP handshake-ന്റെ ക്രമം?', options: ['SYN → SYN-ACK → ACK', 'ACK → SYN → FIN', 'SYN → ACK → SYN', 'FIN → ACK → RST'], answer: 0, explain: 'മൂന്ന് ഘട്ട handshake.' },
  { id: 'pe4', prompt: 'ARP എവിടെ വരെ സഞ്ചരിക്കുന്നു?', options: ['ലോക്കൽ broadcast domain വരെ', 'ഇന്റർനെറ്റ് വരെ', 'DNS സെർവർ വരെ', 'റൗട്ടറിനപ്പുറം'], answer: 0, explain: 'ARP broadcast ലോക്കൽ ലിങ്കിൽ മാത്രം.' },
  { id: 'pe5', prompt: 'Retransmission കൂടുതലായാൽ എന്ത്?', options: ['പാക്കറ്റ് നഷ്ടം/കാലതാമസം', 'DNS വിജയം', 'TLS പരാജയം', 'MTU വലുത്'], answer: 0, explain: 'TCP നഷ്ടപ്പെട്ട സെഗ്മെന്റ് വീണ്ടും അയക്കുന്നു.' },
];
