export default {
  id: 'l5-protocols',
  slug: 'network-protocols',
  level: 5,
  title: 'നെറ്റ്‌വർക്ക് പ്രോട്ടോക്കോളുകൾ',
  tagline: 'TCP, UDP, DNS, HTTP — ഇന്റർനെറ്റിന്റെ ഭാഷ',
  description:
    'TCP/UDP വ്യത്യാസം, three-way handshake, DNS റെസല്യൂഷൻ, DHCP, HTTP/HTTPS, FTP/SFTP, SSH, ഇമെയിൽ പ്രോട്ടോക്കോളുകൾ, ICMP, SNMP, NTP.',
  icon: 'Network',
  minutes: 170,
  modules: [
    {
      id: 'l5-m1',
      title: 'Transport പ്രോട്ടോക്കോളുകൾ',
      description: 'TCP-യുടെ വിശ്വാസ്യതയും UDP-യുടെ വേഗവും.',
      lessons: [
        {
          id: 'l5-m1-l1',
          slug: 'tcp-vs-udp',
          title: 'TCP vs UDP',
          minutes: 20,
          objectives: [
            'TCP three-way handshake ഘട്ടങ്ങൾ പറയുക',
            'TCP-യുടെ വിശ്വാസ്യത സംവിധാനങ്ങൾ വിശദീകരിക്കുക',
            'ഏത് ആപ്ലിക്കേഷന് ഏത് പ്രോട്ടോക്കോൾ എന്ന് തിരഞ്ഞെടുക്കുക',
          ],
          blocks: [
            {
              type: 'p',
              text: 'Transport പാളിയിൽ രണ്ട് പ്രധാന പ്രോട്ടോക്കോളുകൾ: **TCP** (Transmission Control Protocol) വിശ്വാസ്യത ഉറപ്പാക്കുന്നു, **UDP** (User Datagram Protocol) വേഗതയ്ക്ക് മുൻഗണന നൽകുന്നു. പോർട്ട് നമ്പർ ഉപയോഗിച്ചാണ് ഒരേ ഉപകരണത്തിലെ വ്യത്യസ്ത ആപ്ലിക്കേഷനുകൾ വേർതിരിക്കുന്നത്.',
            },
            {
              type: 'steps',
              title: 'TCP three-way handshake',
              items: [
                '**SYN** — ക്ലയന്റ്: "സംസാരിക്കാം, എന്റെ ആദ്യ സീക്വൻസ് നമ്പർ X".',
                '**SYN-ACK** — സെർവർ: "ശരി, എന്റെ നമ്പർ Y, നിന്റെ X+1 കിട്ടി".',
                '**ACK** — ക്ലയന്റ്: "Y+1 കിട്ടി, തുടങ്ങാം".',
                'ശേഷം ഡാറ്റ കൈമാറ്റം; അവസാനം FIN/ACK ഉപയോഗിച്ച് കണക്ഷൻ അവസാനിപ്പിക്കുന്നു.',
              ],
            },
            {
              type: 'table',
              headers: ['സവിശേഷത', 'TCP', 'UDP'],
              rows: [
                ['കണക്ഷൻ', 'Connection-oriented (handshake)', 'Connectionless'],
                ['വിശ്വാസ്യത', 'ACK, retransmission, ordering', 'ഉറപ്പില്ല'],
                ['വേഗത', 'കുറവ് (overhead കൂടുതൽ)', 'കൂടുതൽ'],
                ['ഹെഡർ', '20-60 ബൈറ്റ്', '8 ബൈറ്റ്'],
                ['ഉപയോഗം', 'HTTP, SSH, FTP, SMTP', 'DNS, DHCP, VoIP, വീഡിയോ ഗെയിമിംഗ്'],
              ],
            },
            {
              type: 'p',
              text: 'TCP-യിൽ **flow control** (window size) സ്വീകരിക്കുന്നവൻ വേഗത നിർദ്ദേശിക്കുന്നു, **congestion control** (slow start, AIMD) നെറ്റ്‌വർക്ക് തിരക്ക് അനുസരിച്ച് അയക്കുന്ന വേഗത കുറയ്ക്കുന്നു. UDP-യിൽ ഇതൊന്നും ഇല്ല — ആപ്ലിക്കേഷൻ തന്നെ കൈകാര്യം ചെയ്യണം.',
            },
            {
              type: 'table',
              headers: ['പോർട്ട്', 'സേവനം', 'പ്രോട്ടോക്കോൾ'],
              rows: [
                ['20/21', 'FTP (data/control)', 'TCP'],
                ['22', 'SSH', 'TCP'],
                ['23', 'Telnet (അപകടകരം)', 'TCP'],
                ['25/587', 'SMTP', 'TCP'],
                ['53', 'DNS', 'UDP (TCP-യും)'],
                ['67/68', 'DHCP', 'UDP'],
                ['80/443', 'HTTP/HTTPS', 'TCP'],
                ['110/143/993/995', 'POP3/IMAP/secure', 'TCP'],
                ['123', 'NTP', 'UDP'],
                ['161/162', 'SNMP', 'UDP'],
              ],
            },
          ],
          mistakes: [
            'DNS എപ്പോഴും UDP മാത്രമാണെന്ന് കരുതുന്നത് — വലിയ മറുപടികൾക്കും zone transfer-നും TCP ഉപയോഗിക്കുന്നു.',
            'UDP വിശ്വാസയോഗ്യമല്ല എന്നത് "ഉപയോഗിക്കാൻ പാടില്ല" എന്ന് തെറ്റിദ്ധരിക്കുന്നത്.',
            'Telnet പോലുള്ള എൻക്രിപ്ഷൻ ഇല്ലാത്ത പ്രോട്ടോക്കോൾ ഉൽപ്പാദനത്തിൽ ഉപയോഗിക്കുന്നത്.',
          ],
          exercises: [
            'നിങ്ങളുടെ സിസ്റ്റത്തിൽ `netstat -an` അല്ലെങ്കിൽ `ss -tuln` ഓടിച്ച് തുറന്ന പോർട്ടുകൾ കണ്ടെത്തുക.',
            'ഒരു വീഡിയോ കോൾ ആപ്പ് UDP ഉപയോഗിക്കുന്നത് എന്തുകൊണ്ട്?',
          ],
          checks: [
            {
              q: 'TCP handshake-ന്റെ ശരിയായ ക്രമം?',
              options: ['ACK, SYN, SYN-ACK', 'SYN, SYN-ACK, ACK', 'SYN, ACK, SYN-ACK', 'SYN-ACK, SYN, ACK'],
              answer: 1,
              explain: 'ക്ലയന്റ് SYN, സെർവർ SYN-ACK, ക്ലയന്റ് ACK.',
            },
            {
              q: 'DHCP ഏത് പോർട്ട് ഉപയോഗിക്കുന്നു?',
              options: ['53', '67/68', '80', '123'],
              answer: 1,
              explain: 'DHCP സെർവർ 67, ക്ലയന്റ് 68 — UDP.',
            },
          ],
          summary: [
            'TCP വിശ്വാസ്യതയും ക്രമവും ഉറപ്പാക്കുന്നു; UDP വേഗവും കുറഞ്ഞ overhead-ഉം നൽകുന്നു.',
            'Three-way handshake: SYN → SYN-ACK → ACK.',
            'പോർട്ട് നമ്പറുകൾ ആപ്ലിക്കേഷനുകളെ തിരിച്ചറിയിക്കുന്നു.',
          ],
        },
      ],
    },
    {
      id: 'l5-m2',
      title: 'നാമവും വിലാസവും',
      description: 'DNS, DHCP.',
      lessons: [
        {
          id: 'l5-m2-l1',
          slug: 'dns-dhcp',
          title: 'DNS റെസല്യൂഷനും DHCP-യും',
          minutes: 19,
          objectives: [
            'DNS റെസല്യൂഷൻ ഘട്ടങ്ങൾ ക്രമത്തിൽ വിശദീകരിക്കുക',
            'പ്രധാന DNS റെക്കോർഡ് തരങ്ങൾ തിരിച്ചറിയുക',
            'DHCP lease, relay എന്നിവയുടെ ജോലി പറയുക',
          ],
          blocks: [
            {
              type: 'p',
              text: '`google.com` എന്ന നാമം ബ്രൗസർ ഉപയോഗിക്കുന്നു, പക്ഷേ നെറ്റ്‌വർക്കിന് IP വേണം. ഈ മാറ്റം ചെയ്യുന്നതാണ് **DNS** — ഇന്റർനെറ്റിന്റെ ഫോൺ ബുക്ക്.',
            },
            {
              type: 'steps',
              title: 'ഒരു DNS ക്വറി എങ്ങനെ പോകുന്നു?',
              items: [
                'ബ്രൗസർ ലോക്കൽ കാഷെ പരിശോധിക്കുന്നു.',
                'ഇല്ലെങ്കിൽ OS-ന്റെ resolver (റൗട്ടറിൽ നിന്ന് കിട്ടിയ DNS സെർവർ) ചോദിക്കുന്നു.',
                'Recursive resolver root സെർവറിനോട് ചോദിക്കുന്നു → TLD (.com) → authoritative (google.com).',
                'ഉത്തരം TTL-നൊപ്പം കാഷെ ചെയ്യുന്നു; അടുത്ത തവണ വേഗത്തിൽ കിട്ടും.',
              ],
            },
            {
              type: 'table',
              headers: ['റെക്കോർഡ്', 'അർത്ഥം', 'ഉദാഹരണം'],
              rows: [
                ['A', 'നാമം → IPv4', 'example.com → 93.184.216.34'],
                ['AAAA', 'നാമം → IPv6', 'example.com → 2606:2800::1'],
                ['CNAME', 'ഒരു നാമത്തിന്റെ അപരനാമം', 'www → example.com'],
                ['MX', 'മെയിൽ സെർവർ', 'mail.example.com (10)'],
                ['TXT', 'ടെക്സ്റ്റ് വിവരം (SPF, DKIM)', 'v=spf1 ...'],
                ['NS', 'അധികാരമുള്ള നെയിം സെർവർ', 'ns1.example.com'],
                ['PTR', 'IP → നാമം (reverse)', '34.216.184.93 → example.com'],
              ],
            },
            { type: 'h', text: 'DHCP കൂടുതൽ വിശദമായി' },
            {
              type: 'p',
              text: 'DHCP സെർവർ ഒരു **scope** (വിലാസ പരിധി) നിർവചിക്കുന്നു, ഓരോ ക്ലയന്റിനും **lease** (കാലാവധി) നൽകുന്നു. വലിയ നെറ്റ്‌വർക്കിൽ DHCP സെർവർ വേറെ subnet-ൽ ആണെങ്കിൽ **DHCP relay** (ip helper-address) വേണം, കാരണം broadcast റൗട്ടറിലൂടെ പോകില്ല. Reservation ഉപയോഗിച്ച് പ്രിന്ററിനും സർവർക്കും സ്ഥിരമായ വിലാസം നൽകാം.',
            },
            {
              type: 'code',
              lang: 'bash',
              caption: 'DNS പരിശോധിക്കാൻ',
              code: 'nslookup example.com\n# അല്ലെങ്കിൽ\ndig example.com A +short\nresolvectl status   # systemd-resolved DNS കാണാൻ',
            },
          ],
          mistakes: [
            'DNS പ്രശ്നം ഇന്റർനെറ്റ് പ്രശ്നമാണെന്ന് കരുതുന്നത് (ping IP-യിൽ പോകുമ്പോൾ DNS പരിശോധിക്കുക).',
            'TTL വളരെ കൂടുതൽ നൽകുന്നത് — മാറ്റങ്ങൾ പ്രാബല്യത്തിൽ വരാൻ സമയമെടുക്കും.',
            'രണ്ട് DHCP സെർവർ ഒരേ scope നൽകുന്നത് — IP കൂട്ടിയിടിക്കും.',
          ],
          exercises: [
            '`nslookup` ഉപയോഗിച്ച് മൂന്ന് വെബ്‌സൈറ്റുകളുടെ IP കണ്ടെത്തുക.',
            'നിങ്ങളുടെ ഉപകരണത്തിന്റെ DHCP lease കാലാവധി കണ്ടെത്തുക.',
          ],
          checks: [
            {
              q: 'നാമത്തെ IPv4 വിലാസമാക്കുന്ന റെക്കോർഡ്?',
              options: ['AAAA', 'CNAME', 'A', 'MX'],
              answer: 2,
              explain: 'A റെക്കോർഡ് IPv4, AAAA IPv6.',
            },
            {
              q: 'DHCP broadcast വേറെ subnet-ലേക്ക് എത്തിക്കാൻ?',
              options: ['NAT', 'DHCP relay / ip helper-address', 'STP', 'VLAN trunk'],
              answer: 1,
              explain: 'റൗട്ടറിൽ ip helper-address കോൺഫിഗർ ചെയ്ത് DHCP റിലേ ഉണ്ടാക്കുന്നു.',
            },
          ],
          summary: [
            'DNS നാമത്തെ IP ആക്കുന്നു; A, AAAA, CNAME, MX, TXT പ്രധാന റെക്കോർഡുകൾ.',
            'Recursive resolver + കാഷെ + TTL വേഗത നൽകുന്നു.',
            'DHCP scope, lease, reservation, relay എന്നിവ മനസ്സിലാക്കുക.',
          ],
        },
      ],
    },
    {
      id: 'l5-m3',
      title: 'ആപ്ലിക്കേഷൻ പ്രോട്ടോക്കോളുകൾ',
      description: 'HTTP, മെയിൽ, ഫയൽ, മോണിറ്ററിംഗ്.',
      lessons: [
        {
          id: 'l5-m3-l1',
          slug: 'http-https-email-icmp-snmp-ntp',
          title: 'HTTP/HTTPS, ഇമെയിൽ, FTP/SFTP, SSH, ICMP, SNMP, NTP',
          minutes: 22,
          objectives: [
            'HTTP മെത്തേഡുകളും സ്റ്റാറ്റസ് കോഡുകളും പറയുക',
            'HTTPS-ൽ TLS എന്ത് നൽകുന്നു എന്ന് വിശദീകരിക്കുക',
            'ഇമെയിൽ, ഫയൽ, മോണിറ്ററിംഗ് പ്രോട്ടോക്കോളുകൾ താരതമ്യം ചെയ്യുക',
          ],
          blocks: [
            {
              type: 'p',
              text: '**HTTP** ഒരു request-response പ്രോട്ടോക്കോൾ ആണ്. മെത്തേഡുകൾ: GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS. സ്റ്റാറ്റസ് കോഡുകൾ: 2xx വിജയം, 3xx റീഡയറക്ട്, 4xx ക്ലയന്റ് പിശക് (401 അനുമതിയില്ല, 403 വിലക്ക്, 404 ഇല്ല), 5xx സെർവർ പിശക്.',
            },
            {
              type: 'p',
              text: '**HTTPS** = HTTP + TLS. TLS മൂന്ന് കാര്യങ്ങൾ നൽകുന്നു: എൻക്രിപ്ഷൻ (ഉള്ളടക്കം മറയ്ക്കുന്നു), ഇന്റഗ്രിറ്റി (മാറ്റം കണ്ടെത്തുന്നു), ഓതന്റിക്കേഷൻ (സർട്ടിഫിക്കറ്റ് വഴി സെർവർ ആരാണെന്ന് ഉറപ്പ്). പോർട്ട് 443.',
            },
            {
              type: 'table',
              headers: ['പ്രോട്ടോക്കോൾ', 'പോർട്ട്', 'ജോലി', 'ശ്രദ്ധിക്കേണ്ടത്'],
              rows: [
                ['HTTP', '80', 'വെബ്', 'എൻക്രിപ്ഷൻ ഇല്ല'],
                ['HTTPS', '443', 'വെബ് (TLS)', 'സർട്ടിഫിക്കറ്റ് കാലാവധി'],
                ['FTP', '20/21', 'ഫയൽ കൈമാറ്റം', 'എൻക്രിപ്ഷൻ ഇല്ല — ഒഴിവാക്കുക'],
                ['SFTP', '22', 'ഫയൽ കൈമാറ്റം (SSH വഴി)', 'സുരക്ഷിതം'],
                ['SSH', '22', 'വിദൂര ഷെൽ', 'key അധിഷ്ഠിത ലോഗിൻ'],
                ['SMTP', '25/587', 'മെയിൽ അയക്കൽ', '587 STARTTLS'],
                ['POP3', '110/995', 'മെയിൽ ഡൗൺലോഡ്', '995 = SSL'],
                ['IMAP', '143/993', 'മെയിൽ സിങ്ക്', '993 = SSL'],
                ['ICMP', '—', 'ping, error റിപ്പോർട്ട്', 'ഫയർവാൾ ബ്ലോക്ക് ചെയ്യാറുണ്ട്'],
                ['SNMP', '161/162', 'ഉപകരണ മോണിറ്ററിംഗ്', 'v3 ഉപയോഗിക്കുക'],
                ['NTP', '123', 'സമയ സമന്വയം', 'സർട്ടിഫിക്കറ്റ്/ലോഗ് കൃത്യത'],
              ],
            },
            {
              type: 'callout',
              tone: 'info',
              title: 'ICMP എന്തിന്?',
              text: 'ICMP ഡാറ്റ കൊണ്ടുപോകുന്നില്ല — പിശകുകളും നിലവിവരങ്ങളും അറിയിക്കുന്നു. `ping` Echo Request/Reply ഉപയോഗിക്കുന്നു, `traceroute` TTL കൂട്ടി കൂട്ടി പോകുന്നു.',
            },
            {
              type: 'code',
              lang: 'bash',
              caption: 'സുരക്ഷിത ഫയൽ കൈമാറ്റം',
              code: '# SFTP സെഷൻ\nsftp user@192.168.1.50\n# അല്ലെങ്കിൽ ഒരു ഫയൽ മാത്രം\nscp report.pdf user@192.168.1.50:/home/user/',
            },
          ],
          mistakes: [
            'FTP ഉൽപ്പാദനത്തിൽ ഉപയോഗിക്കുന്നത് — പാസ്‌വേഡ് പ്ലെയിൻ ടെക്സ്റ്റായി പോകും; SFTP ഉപയോഗിക്കുക.',
            '404-ഉം 403-ഉം കൂട്ടിക്കുഴയ്ക്കുന്നത് (ഇല്ല vs അനുമതിയില്ല).',
            'NTP ക്രമീകരിക്കാത്തത് — ലോഗ് സമയവും സർട്ടിഫിക്കറ്റ് പരിശോധനയും പരാജയപ്പെടും.',
          ],
          exercises: [
            'ഒരു വെബ് സൈറ്റിന്റെ HTTP ഹെഡറുകൾ ബ്രൗസർ DevTools-ൽ പരിശോധിക്കുക.',
            '`ping` ഉം `traceroute` ഉം തമ്മിലുള്ള വ്യത്യാസം എഴുതുക.',
          ],
          checks: [
            {
              q: 'HTTPS ഏത് പോർട്ട്?',
              options: ['80', '443', '8080', '22'],
              answer: 1,
              explain: 'HTTPS ഡിഫോൾട്ട് പോർട്ട് 443 (TLS).',
            },
            {
              q: 'സുരക്ഷിത ഫയൽ കൈമാറ്റത്തിന് ഏത്?',
              options: ['FTP', 'TFTP', 'SFTP', 'Telnet'],
              answer: 2,
              explain: 'SFTP SSH-യുടെ മുകളിൽ പ്രവർത്തിക്കുന്നു; എൻക്രിപ്ഷൻ ഉണ്ട്.',
            },
          ],
          summary: [
            'HTTP request-response; HTTPS TLS എൻക്രിപ്ഷൻ നൽകുന്നു.',
            'SFTP/SSH സുരക്ഷിതം; FTP/Telnet ഒഴിവാക്കുക.',
            'ICMP പിശക്/നില വിവരം; SNMP മോണിറ്ററിംഗ്; NTP സമയം.',
          ],
        },
      ],
    },
  ],
};
