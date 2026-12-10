export default {
  id: 'l4-osi',
  slug: 'osi-tcpip',
  level: 4,
  title: 'OSI, TCP/IP മോഡലുകൾ',
  tagline: 'ഏഴ് പാളികളിൽ ഡാറ്റ എങ്ങനെ സഞ്ചരിക്കുന്നു',
  description:
    'OSI ഏഴ് പാളികൾ, TCP/IP മോഡൽ, encapsulation, MAC വിലാസം, ARP, Ethernet frame, IP packet, TCP segment, UDP datagram എന്നിവയുടെ ഘടന.',
  icon: 'Layers',
  minutes: 165,
  modules: [
    {
      id: 'l4-m1',
      title: 'പാളികളും മോഡലുകളും',
      description: 'OSI, TCP/IP, encapsulation.',
      lessons: [
        {
          id: 'l4-m1-l1',
          slug: 'osi-seven-layers',
          title: 'OSI ഏഴ് പാളികൾ',
          minutes: 20,
          objectives: [
            'ഏഴ് പാളികളും അവയുടെ ജോലിയും ക്രമത്തിൽ പറയുക',
            'ഓരോ പാളിയിലെയും PDU തിരിച്ചറിയുക',
            'ഒരു തകരാർ ഏത് പാളിയിലാണെന്ന് കണ്ടെത്തുക',
          ],
          blocks: [
            {
              type: 'p',
              text: 'OSI (Open Systems Interconnection) മോഡൽ ഒരു സൈദ്ധാന്തിക റഫറൻസ് മോഡൽ ആണ് — ISO 1984-ൽ നിർവചിച്ചത്. ഇത് ഉപകരണങ്ങളുടെ യഥാർത്ഥ പ്രോട്ടോക്കോൾ അല്ല, പക്ഷേ നെറ്റ്‌വർക്കിംഗ് പഠിക്കാനും തകരാർ കണ്ടെത്താനും ഏറ്റവും നല്ല ചട്ടക്കൂടാണ്.',
            },
            {
              type: 'table',
              headers: ['പാളി', 'പേര്', 'ജോലി', 'PDU', 'ഉദാഹരണം'],
              rows: [
                ['7', 'Application', 'ഉപയോക്തൃ സേവനം', 'Data', 'HTTP, DNS, SMTP'],
                ['6', 'Presentation', 'എൻകോഡിംഗ്, എൻക്രിപ്ഷൻ', 'Data', 'TLS, JPEG, ASCII'],
                ['5', 'Session', 'സെഷൻ നിയന്ത്രണം', 'Data', 'NetBIOS, RPC'],
                ['4', 'Transport', 'End-to-end, പോർട്ട്, പുനഃസ്ഥാപനം', 'Segment', 'TCP, UDP'],
                ['3', 'Network', 'റൂട്ടിംഗ്, IP വിലാസം', 'Packet', 'IP, ICMP'],
                ['2', 'Data Link', 'MAC, ഫ്രെയിം, ലോക്കൽ ഡെലിവറി', 'Frame', 'Ethernet, ARP, PPP'],
                ['1', 'Physical', 'ബിറ്റുകൾ, സിഗ്നൽ, കേബിൾ', 'Bits', 'RJ45, ഫൈബർ, വോൾട്ടേജ്'],
              ],
            },
            {
              type: 'callout',
              tone: 'info',
              title: 'ഓർക്കാൻ എളുപ്പവഴി',
              text: 'മുകളിൽ നിന്ന് താഴേക്ക്: **A**ll **P**eople **S**eem **T**o **N**eed **D**ata **P**rocessing. താഴെ നിന്ന് മുകളിലേക്ക്: Please Do Not Throw Sausage Pizza Away.',
            },
            {
              type: 'diagram',
              kind: 'layers',
              title: 'അയക്കുന്നവനിൽ നിന്ന് സ്വീകരിക്കുന്നവനിലേക്ക്',
              caption: 'അയക്കുന്ന ഭാഗത്ത് മുകളിൽ നിന്ന് താഴേക്ക് encapsulation; സ്വീകരിക്കുന്ന ഭാഗത്ത് താഴെ നിന്ന് മുകളിലേക്ക് decapsulation.',
              data: {
                items: [
                  { label: '7 Application', sub: 'സന്ദേശം ഉണ്ടാക്കുന്നു' },
                  { label: '4 Transport', sub: 'TCP/UDP ഹെഡർ ചേർക്കുന്നു' },
                  { label: '3 Network', sub: 'IP ഹെഡർ ചേർക്കുന്നു' },
                  { label: '2 Data Link', sub: 'Ethernet ഫ്രെയിം + MAC' },
                  { label: '1 Physical', sub: 'ബിറ്റുകൾ കേബിളിൽ' },
                ],
              },
            },
            { type: 'h', text: 'തകരാർ ഏത് പാളിയിൽ?' },
            {
              type: 'list',
              items: [
                'കേബിൾ വലിച്ചിട്ടിട്ടുണ്ടോ? ലിങ്ക് ലൈറ്റ് ഉണ്ടോ? → Layer 1.',
                'സ്വിച്ച് പോർട്ട്, MAC, VLAN → Layer 2.',
                'IP കിട്ടിയില്ല, ping പോകുന്നില്ല, റൂട്ടിംഗ് → Layer 3.',
                'പോർട്ട് തുറന്നിട്ടില്ല, TCP കണക്ഷൻ പരാജയം → Layer 4.',
                'ആപ്ലിക്കേഷൻ ലോഗിൻ, DNS നാമം → Layer 7.',
              ],
            },
          ],
          mistakes: [
            'OSI യഥാർത്ഥ പ്രോട്ടോക്കോൾ ആണെന്ന് കരുതുന്നത് — അത് ഒരു മാതൃക മാത്രമാണ്.',
            'Layer 2-ഉം Layer 3-ഉം കൂട്ടിക്കുഴയ്ക്കുന്നത് (MAC vs IP).',
            'എല്ലാ പ്രശ്നങ്ങളും "ഇന്റർനെറ്റ് കുഴപ്പം" എന്ന് പറഞ്ഞ് അവസാനിപ്പിക്കുന്നത്.',
          ],
          exercises: [
            'നിങ്ങളുടെ Wi-Fi ഓഫ് ചെയ്ത്, ഓരോ പാളിയിൽ എന്ത് സംഭവിക്കുന്നു എന്ന് എഴുതുക.',
            'ping പരാജയപ്പെട്ടാൽ പരിശോധിക്കേണ്ട മൂന്ന് പാളികൾ പട്ടികയാക്കുക.',
          ],
          checks: [
            {
              q: 'IP വിലാസവും റൂട്ടിംഗും ഏത് പാളിയിൽ?',
              options: ['Layer 2', 'Layer 3', 'Layer 4', 'Layer 7'],
              answer: 1,
              explain: 'IP, ICMP, റൂട്ടിംഗ് എന്നിവ Network പാളി (Layer 3).',
            },
            {
              q: 'Transport പാളിയിലെ PDU?',
              options: ['Frame', 'Packet', 'Segment', 'Bit'],
              answer: 2,
              explain: 'TCP-യിൽ segment, UDP-യിൽ datagram; പൊതുവായി Transport PDU = segment.',
            },
          ],
          summary: [
            'OSI-യിൽ ഏഴ് പാളികൾ; ഓരോന്നിനും വ്യക്തമായ ജോലിയും PDU-വും ഉണ്ട്.',
            'Encapsulation മുകളിൽ നിന്ന് താഴേക്ക്, decapsulation താഴെ നിന്ന് മുകളിലേക്ക്.',
            'തകരാർ പരിഹാരം പാളി തിരിച്ച് ചെയ്യുന്നത് വേഗത നൽകുന്നു.',
          ],
        },
        {
          id: 'l4-m1-l2',
          slug: 'tcpip-model-encapsulation',
          title: 'TCP/IP മോഡലും Encapsulation-ഉം',
          minutes: 18,
          objectives: [
            'TCP/IP-യുടെ നാല് പാളികൾ OSI-യുമായി ബന്ധിപ്പിക്കുക',
            'Encapsulation ഘട്ടങ്ങൾ ക്രമത്തിൽ വിശദീകരിക്കുക',
            'MTU, fragmentation എന്നിവയുടെ പ്രഭാവം പറയുക',
          ],
          blocks: [
            {
              type: 'p',
              text: 'ഇന്റർനെറ്റ് യഥാർത്ഥത്തിൽ പ്രവർത്തിക്കുന്നത് TCP/IP മോഡൽ അനുസരിച്ചാണ്: **Application, Transport, Internet, Network Access**. OSI-യുടെ അഞ്ച് മുതൽ ഏഴ് വരെയുള്ള പാളികൾ Application ആയി ചേരുന്നു; ഒന്നും രണ്ടും Network Access ആയി ചേരുന്നു.',
            },
            {
              type: 'steps',
              title: 'ഒരു വെബ് പേജ് ലോഡ് ചെയ്യുമ്പോൾ',
              items: [
                'ബ്രൗസർ `GET /` എന്ന HTTP അഭ്യർത്ഥന ഉണ്ടാക്കുന്നു (Application).',
                'TLS എൻക്രിപ്ഷൻ; TCP സെഗ്മെന്റ് ആക്കുന്നു, സോഴ്സ് പോർട്ട് 49152 (Transport).',
                'ഡെസ്റ്റിനേഷൻ IP ചേർത്ത് പാക്കറ്റ് ഉണ്ടാക്കുന്നു (Internet).',
                'Ethernet ഫ്രെയിമിൽ പൊതിഞ്ഞ് MAC വിലാസങ്ങൾ ചേർക്കുന്നു (Network Access).',
                'കേബിളിലൂടെ/വൈഫൈയിലൂടെ ബിറ്റുകൾ പോകുന്നു.',
              ],
            },
            {
              type: 'p',
              text: '**MTU** (Maximum Transmission Unit) Ethernet-ൽ സാധാരണ 1500 ബൈറ്റ് ആണ്. അതിനേക്കാൾ വലിയ പാക്കറ്റ് ചെറിയ കഷണങ്ങളാക്കുന്നതാണ് **fragmentation**. ഇത് പ്രകടനം കുറയ്ക്കും, അതിനാൽ MTU പ്രശ്നങ്ങൾ (പ്രത്യേകിച്ച് VPN-കളിൽ) ശ്രദ്ധിക്കണം.',
            },
            {
              type: 'callout',
              tone: 'info',
              title: 'Overhead',
              text: 'ഓരോ പാളിയും ഹെഡർ ചേർക്കുന്നു: Ethernet 14 ബൈറ്റ്, IPv4 20 ബൈറ്റ്, TCP 20 ബൈറ്റ്. ഇതാണ് payload-നെക്കാൾ അധികമായി പോകുന്ന "ഭാരം".',
            },
          ],
          mistakes: [
            'OSI-യും TCP/IP-യും പരസ്പരവിരുദ്ധമാണെന്ന് കരുതുന്നത് — TCP/IP OSI-യുടെ പ്രായോഗിക പതിപ്പാണ്.',
            'MTU പ്രശ്നം തിരിച്ചറിയാതെ "വെബ് സൈറ്റ് തുറക്കുന്നില്ല" എന്ന് മാത്രം പറയുന്നത്.',
            'ഹെഡർ ബൈറ്റുകൾ കണക്കിലെടുക്കാതെ throughput കണക്കാക്കുന്നത്.',
          ],
          exercises: [
            'Ethernet frame-ന്റെ ആകെ വലിപ്പം MTU 1500 ആയാൽ എത്ര? (14 ബൈറ്റ് ഹെഡർ + 4 ബൈറ്റ് FCS)',
            'TCP ഉം UDP ഉം ഒരേ പാളിയിൽ ആണോ? വിശദീകരിക്കുക.',
          ],
          checks: [
            {
              q: 'TCP/IP മോഡലിൽ IP ഏത് പാളി?',
              options: ['Application', 'Transport', 'Internet', 'Network Access'],
              answer: 2,
              explain: 'TCP/IP-യിലെ Internet പാളി OSI-യുടെ Network പാളിക്ക് തുല്യമാണ്.',
            },
            {
              q: 'Ethernet-ന്റെ സാധാരണ MTU?',
              options: ['512 ബൈറ്റ്', '1500 ബൈറ്റ്', '9000 ബൈറ്റ്', '64 ബൈറ്റ്'],
              answer: 1,
              explain: 'സാധാരണ Ethernet MTU 1500 ബൈറ്റ് ആണ് (jumbo frames 9000 വരെ).',
            },
          ],
          summary: [
            'TCP/IP നാല് പാളികൾ: Application, Transport, Internet, Network Access.',
            'Encapsulation ഓരോ പാളിയിലും ഹെഡർ ചേർക്കുന്നു.',
            'MTU 1500; വലിയ ഡാറ്റ fragmentation-ന് വിധേയമാകും.',
          ],
        },
      ],
    },
    {
      id: 'l4-m2',
      title: 'ഫ്രെയിമും പാക്കറ്റും',
      description: 'MAC, ARP, ഹെഡർ ഘടനകൾ.',
      lessons: [
        {
          id: 'l4-m2-l1',
          slug: 'mac-arp-frames-packets',
          title: 'MAC, ARP, Ethernet Frame, IP Packet',
          minutes: 20,
          objectives: [
            'Ethernet frame-ന്റെ പ്രധാന ഫീൽഡുകൾ പറയുക',
            'ARP എങ്ങനെ IP-യെ MAC ആക്കി മാറ്റുന്നു എന്ന് വിശദീകരിക്കുക',
            'IPv4 പാക്കറ്റ് ഹെഡറിലെ പ്രധാന ഫീൽഡുകൾ തിരിച്ചറിയുക',
          ],
          blocks: [
            {
              type: 'p',
              text: 'LAN-ൽ ഡാറ്റ യഥാർത്ഥത്തിൽ സഞ്ചരിക്കുന്നത് **Ethernet frames** ആയാണ്. ഓരോ ഫ്രെയിമിലും ലക്ഷ്യ MAC, സോഴ്സ് MAC, ടൈപ്പ്, payload, FCS എന്നിവ ഉണ്ട്. IP വിലാസം മാത്രം അറിഞ്ഞാൽ പോരാ — ലക്ഷ്യ MAC അറിയാൻ **ARP** വേണം.',
            },
            {
              type: 'table',
              headers: ['ഫീൽഡ്', 'വലിപ്പം', 'ജോലി'],
              rows: [
                ['Destination MAC', '6 ബൈറ്റ്', 'ആരാണ് സ്വീകരിക്കേണ്ടത്'],
                ['Source MAC', '6 ബൈറ്റ്', 'ആരാണ് അയച്ചത്'],
                ['EtherType', '2 ബൈറ്റ്', '0x0800 = IPv4, 0x0806 = ARP'],
                ['Payload', '46-1500 ബൈറ്റ്', 'IP പാക്കറ്റ്'],
                ['FCS', '4 ബൈറ്റ്', 'CRC പിശക് പരിശോധന'],
              ],
            },
            { type: 'h', text: 'ARP പ്രവർത്തനം' },
            {
              type: 'steps',
              title: 'PC1 `192.168.1.1`-ന്റെ MAC അറിയണം',
              items: [
                'PC1 broadcast ചെയ്യുന്നു: "192.168.1.1 ആരാണ്? നിങ്ങളുടെ MAC പറയുക" (ARP Request, ലക്ഷ്യം FF:FF:FF:FF:FF:FF).',
                'റൗട്ടർ unicast മറുപടി നൽകുന്നു: "ഞാൻ ആണ്, എന്റെ MAC ഇതാണ്" (ARP Reply).',
                'PC1 ARP cache-ൽ ഇത് സൂക്ഷിക്കുന്നു (കുറച്ച് മിനിറ്റ്).',
                'ഇനി ഫ്രെയിം നേരിട്ട് അയക്കാം.',
              ],
            },
            {
              type: 'code',
              lang: 'bash',
              caption: 'ARP cache കാണാൻ',
              code: 'arp -a\nip neigh show   # Linux',
            },
            {
              type: 'callout',
              tone: 'warn',
              title: 'ARP spoofing',
              text: 'ARP-ന് യാതൊരു സ്ഥിരീകരണവുമില്ല — അതിനാൽ വ്യാജ ARP മറുപടി നൽകി ട്രാഫിക് തിരിച്ചുവിടാം. ഇത് സ്വന്തം ലാബിൽ മാത്രം പഠിക്കുക; മറ്റുള്ളവരുടെ നെറ്റ്‌വർക്കിൽ ഇത് കുറ്റകരമാണ്. Dynamic ARP Inspection (DAI) ഇതിനുള്ള പ്രതിരോധമാണ്.',
            },
            {
              type: 'p',
              text: 'IPv4 ഹെഡറിൽ പ്രധാന ഫീൽഡുകൾ: Version (4), IHL, TTL (ഹോപ്പ് പരിധി — ഓരോ റൗട്ടറിലും കുറയും, 0 ആയാൽ പാക്കറ്റ് നഷ്ടം), Protocol (6=TCP, 17=UDP, 1=ICMP), Source/Destination IP, Checksum. TTL കൊണ്ടാണ് ലൂപ്പ് ഒഴിവാക്കുന്നത്.',
            },
          ],
          mistakes: [
            'ARP-നെ ഒരു റൂട്ടിംഗ് പ്രോട്ടോക്കോൾ എന്ന് കരുതുന്നത് — ഇത് ലോക്കൽ MAC കണ്ടെത്തൽ മാത്രം.',
            'TTL-ന്റെ പ്രാധാന്യം മറക്കുന്നത് (traceroute TTL ഉപയോഗിക്കുന്നു).',
            'EtherType-ഉം Protocol-ഉം കൂട്ടിക്കുഴയ്ക്കുന്നത് (Ethernet vs IP ഹെഡർ).',
          ],
          exercises: [
            'നിങ്ങളുടെ ഉപകരണത്തിൽ `arp -a` ഓടിച്ച് gateway-ന്റെ MAC കണ്ടെത്തുക.',
            'TTL 64-ൽ തുടങ്ങി 5 റൗട്ടർ കടന്നാൽ പുതിയ TTL എത്ര?',
          ],
          checks: [
            {
              q: 'ARP-ന്റെ ജോലി?',
              options: ['IP-യെ MAC ആക്കുക', 'MAC-നെ IP ആക്കുക', 'DNS നാമം കണ്ടെത്തുക', 'പോർട്ട് നമ്പർ കണ്ടെത്തുക'],
              answer: 0,
              explain: 'ARP IPv4 വിലാസത്തിൽ നിന്ന് അതിന്റെ MAC വിലാസം കണ്ടെത്തുന്നു.',
            },
            {
              q: 'IPv4 ഹെഡറിൽ TCP എന്ന് സൂചിപ്പിക്കുന്ന Protocol മൂല്യം?',
              options: ['1', '6', '17', '80'],
              answer: 1,
              explain: 'Protocol 6 = TCP, 17 = UDP, 1 = ICMP.',
            },
          ],
          summary: [
            'Ethernet frame-ൽ MAC വിലാസങ്ങളും EtherType-ഉം FCS-ഉം ഉണ്ട്.',
            'ARP broadcast വഴി IP → MAC മാപ്പിംഗ് കണ്ടെത്തുന്നു.',
            'IP ഹെഡറിൽ TTL, Protocol എന്നിവ പ്രധാനം.',
          ],
        },
      ],
    },
  ],
};
