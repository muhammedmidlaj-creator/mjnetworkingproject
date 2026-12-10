/**
 * Quiz + exam bank. Every question is graded on the server from these definitions,
 * so the client cannot simply post a score.
 */
const q = (id, prompt, options, answer, explain) => ({ id, type: 'mcq', prompt, options, answer, explain, points: 1 });
const tf = (id, prompt, answer, explain) => ({ id, type: 'truefalse', prompt, options: ['ശരി', 'തെറ്റ്'], answer: answer ? 0 : 1, explain, points: 1 });
const sub = (id, prompt, network, explain) => ({ id, type: 'subnet', prompt, answer: network, explain, points: 2 });

export const quizzes = [
  {
    id: 'quiz-l1', level: 1, kind: 'quiz', title: 'അടിസ്ഥാന നെറ്റ്‌വർക്കിംഗ് ക്വിസ്', minutes: 8, passScore: 60,
    questions: [
      q('l1q1', 'LAN എന്നത് എന്ത്?', ['ഒരു ചെറിയ ഭൂമിശാസ്ത്ര പരിധിയിലെ നെറ്റ്‌വർക്ക്', 'ആഗോള നെറ്റ്‌വർക്ക്', 'ഒരു പ്രോട്ടോക്കോൾ', 'ഒരു കേബിൾ തരം'], 0, 'LAN = Local Area Network — ഓഫീസ്, വീട്, സ്കൂൾ പോലുള്ള ചെറിയ പരിധി.'),
      q('l1q2', 'Bandwidth എന്നത് എന്ത് അളക്കുന്നു?', ['കാലതാമസം', 'ഒരു സമയത്ത് കൈമാറാൻ കഴിയുന്ന ഡാറ്റയുടെ അളവ്', 'പാക്കറ്റ് നഷ്ടം', 'ഉപകരണങ്ങളുടെ എണ്ണം'], 1, 'Bandwidth = പരമാവധി ശേഷി (bps). Latency = കാലതാമസം.'),
      q('l1q3', 'Client-server മോഡലിൽ ആവശ്യപ്പെടുന്നത് ആര്?', ['സെർവർ', 'ക്ലയന്റ്', 'റൗട്ടർ', 'സ്വിച്ച്'], 1, 'ക്ലയന്റ് ആവശ്യപ്പെടുന്നു, സെർവർ സേവനം നൽകുന്നു.'),
      tf('l1q4', 'Peer-to-peer നെറ്റ്‌വർക്കിൽ ഒരു കേന്ദ്ര സെർവർ നിർബന്ധമാണ്.', false, 'P2P-യിൽ ഓരോ ഉപകരണവും ഒരേ സമയം ക്ലയന്റും സെർവറും ആകാം.'),
    ],
  },
  {
    id: 'quiz-l2', level: 2, kind: 'quiz', title: 'ഉപകരണങ്ങൾ ക്വിസ്', minutes: 8, passScore: 60,
    questions: [
      q('l2q1', 'MAC വിലാസം ഉപയോഗിച്ച് ഫോർവേഡ് ചെയ്യുന്ന ഉപകരണം?', ['ഹബ്', 'റിപ്പീറ്റർ', 'സ്വിച്ച്', 'മോഡം'], 2, 'സ്വിച്ച് Layer 2-ൽ MAC ടേബിൾ ഉപയോഗിക്കുന്നു.'),
      q('l2q2', 'Cat6 UTP-യുടെ നിലവാര ദൂരം?', ['10 മീ', '100 മീ', '500 മീ', '1 കി.മീ'], 1, 'Ethernet UTP പരിധി 100 മീറ്റർ.'),
      q('l2q3', 'ISP സിഗ്നൽ ഡിജിറ്റൽ ആക്കുന്ന ഉപകരണം?', ['റൗട്ടർ', 'സ്വിച്ച്', 'മോഡം', 'AP'], 2, 'മോഡം സിഗ്നൽ രൂപാന്തരീകരണം ചെയ്യുന്നു.'),
      tf('l2q4', 'ഹബ്ബ് collision domain വേർതിരിക്കുന്നു.', false, 'ഹബ്ബ് എല്ലാ പോർട്ടുകളും ഒരേ collision domain പങ്കിടുന്നു.'),
    ],
  },
  {
    id: 'quiz-l3', level: 3, kind: 'quiz', title: 'IP അഡ്രസ്സിംഗ് ക്വിസ്', minutes: 12, passScore: 60,
    questions: [
      q('l3q1', '192.168.10.130/26 ന്റെ നെറ്റ്‌വർക്ക് വിലാസം?', ['192.168.10.0', '192.168.10.64', '192.168.10.128', '192.168.10.192'], 2, 'ബ്ലോക്ക് 64: 128-191 പരിധിയിൽ 130 വരുന്നു.'),
      sub('l3q2', '10.0.0.200/28 ന്റെ നെറ്റ്‌വർക്ക് വിലാസം എഴുതുക.', '10.0.0.192', 'ബ്ലോക്ക് 16: 192-207. 200 അതിൽ ഉൾപ്പെടുന്നു.'),
      q('l3q3', 'സ്വകാര്യ IP ശ്രേണി അല്ലാത്തത്?', ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '8.8.8.0/24'], 3, '8.8.8.8 പൊതു DNS സെർവർ ആണ്.'),
      tf('l3q4', 'APIPA വിലാസം DHCP വിജയിച്ചതിന്റെ സൂചനയാണ്.', false, '169.254.x.x = DHCP ലഭിച്ചില്ല.'),
    ],
  },
  {
    id: 'quiz-l4', level: 4, kind: 'quiz', title: 'OSI / TCP-IP ക്വിസ്', minutes: 10, passScore: 60,
    questions: [
      q('l4q1', 'Layer 3-ലെ PDU?', ['Frame', 'Packet', 'Segment', 'Bit'], 1, 'Network പാളി = packet.'),
      q('l4q2', 'ARP എന്ത് നൽകുന്നു?', ['നാമം → IP', 'IP → MAC', 'MAC → പോർട്ട്', 'പോർട്ട് → നാമം'], 1, 'ARP IPv4-നെ MAC ആക്കുന്നു.'),
      q('l4q3', 'TTL-ന്റെ ജോലി?', ['പാക്കറ്റ് വലിപ്പം', 'ലൂപ്പ് തടയൽ', 'എൻക്രിപ്ഷൻ', 'പോർട്ട് നമ്പർ'], 1, 'ഓരോ ഹോപ്പിലും കുറയുന്നു; 0 ആയാൽ നഷ്ടം.'),
      tf('l4q4', 'Ethernet ഫ്രെയിമിൽ EtherType ഫീൽഡ് ഉണ്ട്.', true, '0x0800 = IPv4, 0x0806 = ARP.'),
    ],
  },
  {
    id: 'quiz-l5', level: 5, kind: 'quiz', title: 'പ്രോട്ടോക്കോൾ ക്വിസ്', minutes: 10, passScore: 60,
    questions: [
      q('l5q1', 'DNS സാധാരണ ഉപയോഗിക്കുന്ന പോർട്ട്?', ['21', '53', '80', '443'], 1, 'DNS പോർട്ട് 53 (UDP, വലിയ മറുപടികൾക്ക് TCP).'),
      q('l5q2', 'വിശ്വാസ്യത ഉറപ്പാക്കുന്ന പ്രോട്ടോക്കോൾ?', ['UDP', 'TCP', 'ICMP', 'ARP'], 1, 'TCP ACK/retransmission ഉപയോഗിക്കുന്നു.'),
      q('l5q3', 'HTTPS ഏത് പോർട്ട്?', ['80', '443', '22', '25'], 1, 'TLS വഴി 443.'),
      tf('l5q4', 'ICMP ഉപയോഗിച്ച് ഡാറ്റ ഫയലുകൾ കൈമാറുന്നു.', false, 'ICMP പിശക്/നില വിവരം മാത്രം.'),
    ],
  },
  {
    id: 'quiz-l6', level: 6, kind: 'quiz', title: 'റൗട്ടിംഗ് / സ്വിച്ചിംഗ് ക്വിസ്', minutes: 10, passScore: 60,
    questions: [
      q('l6q1', 'AD ഏറ്റവും കുറവുള്ള വഴി?', ['RIP', 'OSPF', 'Static', 'eBGP'], 2, 'Static route AD = 1.'),
      q('l6q2', '802.1Q എവിടെ ഉപയോഗിക്കുന്നു?', ['Access port', 'Trunk port', 'Console port', 'WAN port'], 1, 'Trunk-ൽ VLAN ടാഗ്.'),
      q('l6q3', 'STP എന്ത് തടയുന്നു?', ['DNS ലൂപ്പ്', 'സ്വിച്ച് ലൂപ്പ്', 'IP കൂട്ടിയിടി', 'MTU പ്രശ്നം'], 1, 'Broadcast storm തടയുന്നു.'),
      tf('l6q4', 'ACL-ന്റെ അവസാനം എല്ലാം അനുവദിക്കുന്നു.', false, 'Implicit deny all ആണ്.'),
    ],
  },
  {
    id: 'quiz-l7', level: 7, kind: 'quiz', title: 'Linux നെറ്റ്‌വർക്കിംഗ് ക്വിസ്', minutes: 10, passScore: 60,
    questions: [
      q('l7q1', 'IP വിലാസം കാണാൻ?', ['ip addr', 'ls -l', 'df -h', 'cat'], 0, 'ip addr / ip -br addr.'),
      q('l7q2', 'കേൾക്കുന്ന പോർട്ടുകൾ?', ['ss -tuln', 'ping', 'dig', 'uname'], 0, 'ss -tuln TCP/UDP listeners.'),
      q('l7q3', 'DNS പ്രശ്നം ഉറപ്പാക്കാൻ?', ['ping 1.1.1.1 വിജയം + ping example.com പരാജയം', 'ping example.com വിജയം', 'curl -I', 'ip link'], 0, 'IP പോകുന്നു, നാമം പോകുന്നില്ല → DNS.'),
      tf('l7q4', 'ip route add ഉപയോഗിച്ച് ചെയ്യുന്ന മാറ്റം റീബൂട്ടിൽ നിലനിൽക്കും.', false, 'സ്ഥിരമാക്കാൻ nmcli/Netplan വേണം.'),
    ],
  },
  {
    id: 'quiz-l8', level: 8, kind: 'quiz', title: 'പാക്കറ്റ് അനാലിസിസ് ക്വിസ്', minutes: 10, passScore: 60,
    questions: [
      q('l8q1', 'Wireshark-ൽ DNS മാത്രം കാണിക്കാൻ?', ['dns', 'ip.addr==x', 'tcp.port==80', 'http'], 0, '`dns` display filter.'),
      q('l8q2', 'RST പാക്കറ്റ് അർത്ഥമാക്കുന്നത്?', ['വിജയം', 'നിരസിച്ചു/പോർട്ട് ഇല്ല', 'DNS ഉത്തരം', 'TLS ഹാൻഡ്ഷേക്ക്'], 1, 'കണക്ഷൻ നിരസിക്കപ്പെട്ടു.'),
      q('l8q3', 'TCP handshake-ന്റെ രണ്ടാം പാക്കറ്റ്?', ['SYN', 'SYN-ACK', 'ACK', 'FIN'], 1, 'SYN → SYN-ACK → ACK.'),
      tf('l8q4', 'HTTPS ട്രാഫിക്കിൽ ഉള്ളടക്കം നേരിട്ട് വായിക്കാം.', false, 'TLS എൻക്രിപ്ഷൻ ഉള്ളടക്കം മറയ്ക്കുന്നു.'),
    ],
  },
  {
    id: 'quiz-l9', level: 9, kind: 'quiz', title: 'വയർലെസ് ക്വിസ്', minutes: 10, passScore: 60,
    questions: [
      q('l9q1', '2.4 GHz-ൽ non-overlapping ചാനലുകൾ?', ['1,6,11', '1,2,3', '3,6,9', '2,4,6'], 0, '20 MHz അകലം.'),
      q('l9q2', 'ഏറ്റവും സുരക്ഷിതമായ Wi-Fi സുരക്ഷ?', ['WEP', 'WPA', 'WPA2-AES', 'WPA3-SAE'], 3, 'WPA3 ഏറ്റവും പുതിയത്.'),
      q('l9q3', 'Wi-Fi 6 നിലവാരം?', ['802.11n', '802.11ac', '802.11ax', '802.11be'], 2, '802.11ax = Wi-Fi 6.'),
      tf('l9q4', 'ഗസ്റ്റ് നെറ്റ്‌വർക്കിന് ആന്തരിക LAN ആക്സസ് നൽകണം.', false, 'വേർതിരിച്ചിരിക്കണം.'),
    ],
  },
  {
    id: 'quiz-l10', level: 10, kind: 'quiz', title: 'സുരക്ഷാ ക്വിസ്', minutes: 10, passScore: 60,
    questions: [
      q('l10q1', 'Stateful ഫയർവാൾ പ്രധാന സവിശേഷത?', ['കണക്ഷൻ അവസ്ഥ സൂക്ഷിക്കുന്നു', 'MAC നോക്കുന്നു', 'DNS നൽകുന്നു', 'വേഗം കൂട്ടുന്നു'], 0, 'Connection table ഉപയോഗിക്കുന്നു.'),
      q('l10q2', 'IPS-ന്റെ ജോലി?', ['കണ്ടെത്തുക മാത്രം', 'തടയുക', 'ലോഗ് ചെയ്യുക മാത്രം', 'ബാക്കപ്പ്'], 1, 'Inline ആയി തടയുന്നു.'),
      q('l10q3', '3-2-1 ബാക്കപ്പിൽ "1" എന്ത്?', ['1 ഓഫ്സൈറ്റ് പകർപ്പ്', '1 ദിവസം', '1 സർവർ', '1 ഉപയോക്താവ്'], 0, '3 പകർപ്പ്, 2 മാധ്യമം, 1 ഓഫ്സൈറ്റ്.'),
      tf('l10q4', 'അനുമതിയില്ലാതെ മറ്റൊരാളുടെ നെറ്റ്‌വർക്ക് സ്കാൻ ചെയ്യുന്നത് ശരിയാണ്.', false, 'അത് നിയമലംഘനമാണ്.'),
    ],
  },
  {
    id: 'quiz-l11', level: 11, kind: 'quiz', title: 'നൂതന നെറ്റ്‌വർക്കിംഗ് ക്വിസ്', minutes: 10, passScore: 60,
    questions: [
      q('l11q1', 'Gateway redundancy പ്രോട്ടോക്കോൾ?', ['HSRP/VRRP', 'DHCP', 'SMTP', 'NTP'], 0, 'വെർച്വൽ gateway നൽകുന്നു.'),
      q('l11q2', 'SDN-ൽ ഫോർവേഡിംഗ് തീരുമാനം എവിടെ?', ['Application plane', 'Control plane', 'Data plane', 'Physical'], 1, 'Control plane.'),
      q('l11q3', 'IPv6-ൽ ARP-ന്റെ പകരം?', ['ND', 'RARP', 'BOOTP', 'IGMP'], 0, 'Neighbor Discovery.'),
      tf('l11q4', 'ഒരു ലോഡ് ബാലൻസറിനെ സ്വയം HA ആയി കണക്കാക്കാം.', false, 'അതും SPOF ആകാം; redundancy വേണം.'),
    ],
  },
  {
    id: 'quiz-l12', level: 12, kind: 'quiz', title: 'കരിയർ തയ്യാറെടുപ്പ് ക്വിസ്', minutes: 10, passScore: 60,
    questions: [
      q('l12q1', 'NOC എഞ്ചിനീയറുടെ ജോലി?', ['മോണിറ്ററിംഗ്/ഇൻസിഡന്റ്', 'വെബ് ഡിസൈൻ', 'കേബിൾ നിർമ്മാണം', 'ഗെയിം ഡെവലപ്മെന്റ്'], 0, '24x7 നിരീക്ഷണവും പ്രതികരണവും.'),
      q('l12q2', 'CCNA നിലവിലെ കോഡ്?', ['200-301', '640-802', '100-105', '300-101'], 0, '200-301.'),
      q('l12q3', 'ഇന്റർവ്യൂവിന് ഏറ്റവും സഹായകം?', ['ലാബ് പ്രോജക്ടും ഡോക്യുമെന്റേഷനും', 'കൂടുതൽ സർട്ടിഫിക്കറ്റ്', 'കൂടുതൽ ടൂളുകൾ', 'വേഗം സംസാരിക്കൽ'], 0, 'പ്രായോഗിക അനുഭവം.'),
      tf('l12q4', 'MJ Tech Academy സർട്ടിഫിക്കറ്റ് ഒരു ബാഹ്യ അംഗീകൃത സർട്ടിഫിക്കേഷനാണ്.', false, 'ഇത് ഇവിടുത്തെ പഠന നേട്ടത്തിന്റെ തെളിവ് മാത്രമാണ്.'),
    ],
  },
];

export const finalExam = {
  id: 'exam-final',
  level: 0,
  kind: 'exam',
  title: 'ഫൈനൽ പരീക്ഷ — നെറ്റ്‌വർക്കിംഗ് പ്രൊഫഷണൽ',
  minutes: 30,
  passScore: 70,
  questionCount: 20,
  // Final-exam copies get their own ids so `questions.id` stays unique across
  // every quiz (the database stores all questions in one table).
  questions: quizzes.flatMap((quiz) =>
    quiz.questions.map((question) => ({ ...question, id: `exam-${question.id}` })),
  ),
};

export const allQuizzes = [...quizzes, finalExam];
export const quizById = Object.fromEntries(allQuizzes.map((quiz) => [quiz.id, quiz]));

/** Deterministic-ish shuffle for random exam selection. */
export function pickExamQuestions(seed = Date.now()) {
  const pool = [...finalExam.questions];
  let state = seed % 2147483647 || 1;
  for (let i = pool.length - 1; i > 0; i -= 1) {
    state = (state * 16807) % 2147483647;
    const j = state % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, finalExam.questionCount);
}

export function normalizeSubnetAnswer(value) {
  return String(value || '').trim().replace(/\s+/g, '');
}

export function gradeAnswer(question, answer) {
  if (!question) return false;
  if (question.type === 'subnet') return normalizeSubnetAnswer(answer) === normalizeSubnetAnswer(question.answer);
  return Number(answer) === Number(question.answer);
}

/** Server-side grading. answers = { [questionId]: number|string } */
export function gradeAttempt(quizId, answers = {}, questionOverride = null) {
  const quiz = quizById[quizId];
  const questions = questionOverride || quiz?.questions || [];
  const results = questions.map((question) => ({
    id: question.id,
    correct: gradeAnswer(question, answers[question.id]),
    explain: question.explain,
    correctAnswer: question.answer,
  }));
  const earned = results.reduce((sum, r, i) => sum + (r.correct ? questions[i].points || 1 : 0), 0);
  const total = questions.reduce((sum, question) => sum + (question.points || 1), 0);
  const score = total ? Math.round((earned / total) * 100) : 0;
  return { score, earned, total, results, passed: score >= (quiz?.passScore || 60) };
}
