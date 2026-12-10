import test from 'node:test';
import assert from 'node:assert/strict';

import { courses, lessons, lessonBySlug, courseBySlug } from '../shared/content/index.js';
import {
  broadcastAddress, isValidIPv4, maskToPrefix, networkAddress, parseCidr, sameSubnet, subnetInfo, vlsmAllocate,
} from '../shared/net.js';
import { DEFAULT_HOST, packetSamples, runCommand, terminalChallenges } from '../shared/labs.js';
import { missions } from '../shared/data/missions.js';
import { quizzes, finalExam, normalizeSubnetAnswer } from '../shared/data/quizzes.js';

const freshState = () => ({ ...DEFAULT_HOST, arp: DEFAULT_HOST.arp.map((entry) => ({ ...entry })) });

test('IPv4 parsing rejects malformed input and accepts normal addresses', () => {
  assert.equal(isValidIPv4('192.168.1.1'), true);
  assert.equal(isValidIPv4('255.255.255.255'), true);
  assert.equal(isValidIPv4('256.1.1.1'), false);
  assert.equal(isValidIPv4('192.168.1'), false);
  assert.equal(isValidIPv4('not-an-ip'), false);
});

test('subnet math produces network, broadcast and usable hosts', () => {
  const info = subnetInfo('192.168.10.34/26');
  assert.equal(info.network, '192.168.10.0');
  assert.equal(info.broadcast, '192.168.10.63');
  assert.equal(info.firstHost, '192.168.10.1');
  assert.equal(info.lastHost, '192.168.10.62');
  assert.equal(info.usableHosts, 62);
  assert.equal(info.mask, '255.255.255.192');
  assert.equal(info.wildcard, '0.0.0.63');

  const slash30 = subnetInfo('10.0.0.5', 30);
  assert.equal(slash30.cidr, '10.0.0.4/30');
  assert.equal(slash30.usableHosts, 2);
  assert.equal(slash30.isPrivate, true);

  assert.equal(subnetInfo('192.168.1.1/24').totalAddresses, 256);
  assert.equal(subnetInfo('bad-ip/24'), null);
});

test('mask conversion and same-subnet detection agree with CIDR boundaries', () => {
  assert.equal(maskToPrefix('255.255.255.0'), 24);
  assert.equal(maskToPrefix('255.255.255.240'), 28);
  assert.equal(maskToPrefix('255.255.0.0'), 16);
  assert.equal(maskToPrefix('255.0.255.0'), null, 'non-contiguous masks are invalid');
  assert.equal(maskToPrefix('255.255.255.255'), 32);
  assert.equal(maskToPrefix('0.0.0.0'), 0);
  assert.equal(parseCidr('172.16.5.9/20').prefix, 20);
  assert.equal(parseCidr('172.16.5.9').prefix, 24);
  assert.equal(networkAddress('172.16.5.9', 20), networkAddress('172.16.15.254', 20));
  assert.equal(broadcastAddress('172.16.5.9', 20), broadcastAddress('172.16.15.254', 20));

  assert.equal(sameSubnet('192.168.1.10', '192.168.1.200', 24), true);
  assert.equal(sameSubnet('192.168.1.10', '192.168.1.200', 26), false);
  assert.equal(sameSubnet('192.168.1.10', '10.0.0.10', 8), false);
});

test('VLSM allocation keeps blocks inside the parent network and non-overlapping', () => {
  const plan = vlsmAllocate('192.168.1.0/24', [100, 50, 25]);
  assert.equal(plan.parent, '192.168.1.0/24');
  assert.equal(plan.allocations.length, 3);

  let previousEnd = -1;
  for (const allocation of plan.allocations) {
    const net = parseCidr(allocation.cidr);
    const end = net.ip + allocation.size - 1;
    assert.ok(net.ip > previousEnd, 'allocations must not overlap and must be ordered');
    assert.ok(end <= 192 * 16777216 + 168 * 65536 + 1 * 256 + 255, 'allocation must stay inside parent');
    previousEnd = end;
  }
  assert.equal(plan.freeAddresses, 256 - plan.allocations.reduce((sum, a) => sum + a.size, 0));
});

test('terminal answers commands locally with Malayalam explanations', () => {
  const state = freshState();

  const help = runCommand('help', state);
  assert.ok(help.lines.some((line) => line.text.includes('ipconfig')));
  assert.ok(help.lines.length > 5, 'help should list every supported command');

  const ipconfig = runCommand('ipconfig', state);
  const ipconfigText = ipconfig.lines.map((line) => line.text).join('\n');
  assert.match(ipconfigText, /192\.168\.1\.50/);
  assert.match(ipconfigText, /255\.255\.255\.0/);

  const ping = runCommand('ping 192.168.1.1', state);
  const pingText = ping.lines.map((line) => line.text).join('\n');
  assert.match(pingText, /bytes from 192\.168\.1\.1/);
  assert.match(pingText, /0% packet loss/);
  assert.ok(ping.explain.length > 0);

  const failing = runCommand('ping 10.99.99.99', state);
  assert.match(failing.lines.map((line) => line.text).join('\n'), /100% packet loss|unreachable|Request timed out/i);

  const unknown = runCommand('rm -rf /', state);
  assert.match(unknown.lines.map((line) => line.text).join('\n'), /command not found/);
  assert.ok(unknown.explain.includes('ലഭ്യമല്ല'));

  assert.equal(runCommand('   ', state).lines.length, 0);
  for (const challenge of terminalChallenges) {
    assert.ok(challenge.answer && challenge.explain, 'each terminal challenge needs an answer and explanation');
  }
});

test('packet samples expose Ethernet, IP and transport layers for the analysis lab', () => {
  assert.ok(packetSamples.length >= 5);
  for (const packet of packetSamples) {
    assert.ok(packet.protocol, 'packet needs a protocol');
    assert.ok(packet.src && packet.dst, 'packet needs addresses');
    assert.ok(packet.ethernet?.srcMac && packet.ethernet?.dstMac, 'packet needs MAC addresses');
    // ARP runs directly over Ethernet, so an ARP sample legitimately has no IP header.
    assert.ok((packet.ip?.src && packet.ip?.dst) || packet.arp, 'packet needs an IP header or an ARP payload');
    assert.ok(packet.explain.length > 10, 'packet needs an explanation');
  }
  assert.ok(packetSamples.some((packet) => packet.dns), 'DNS sample required');
  assert.ok(packetSamples.some((packet) => packet.tcp), 'TCP sample required');
});

test('curriculum covers all 12 levels with complete Malayalam lessons', () => {
  assert.equal(courses.length, 12);
  assert.deepEqual(courses.map((course) => course.level).sort((a, b) => a - b), Array.from({ length: 12 }, (_, i) => i + 1));

  for (const course of courses) {
    assert.ok(course.title && course.tagline && course.description, `${course.slug} needs title, tagline and description`);
    assert.ok(course.modules.length >= 1, `${course.slug} needs at least one module`);
    assert.ok(course.modules.some((module) => module.lessons.length > 0), `${course.slug} needs lessons`);
  }

  assert.ok(lessons.length >= 30, 'expected a full curriculum');
  for (const lesson of lessons) {
    assert.ok(lesson.title && lesson.slug && lesson.courseId, 'lesson identity required');
    assert.ok(lesson.minutes > 0, `${lesson.slug} needs a duration`);
    assert.ok(lesson.objectives.length >= 2, `${lesson.slug} needs learning objectives`);
    assert.ok(lesson.blocks.length >= 4, `${lesson.slug} needs detailed content blocks`);
    assert.ok(lesson.mistakes.length >= 1, `${lesson.slug} needs common mistakes`);
    assert.ok(lesson.exercises.length >= 1, `${lesson.slug} needs practical exercises`);
    assert.ok(lesson.checks.length >= 1, `${lesson.slug} needs knowledge checks`);
    assert.ok(lesson.summary, `${lesson.slug} needs a summary`);
    assert.ok(lessonBySlug[lesson.slug], 'lesson slug index must resolve');
    assert.ok(courseBySlug[lesson.courseSlug], 'lesson must belong to an indexed course');
    for (const check of lesson.checks) {
      assert.ok(Array.isArray(check.options) && check.options.length >= 2, 'check needs options');
      assert.ok(Number.isInteger(check.answer) && check.answer >= 0 && check.answer < check.options.length, 'check answer must be a valid option index');
    }
  }
});

test('missions and quizzes are gradable: every answer index is valid', () => {
  assert.equal(missions.length, 10);
  for (const mission of missions) {
    assert.ok(mission.steps.length >= 3, `${mission.id} needs multiple steps`);
    for (const step of mission.steps) {
      assert.ok(step.options.length >= 2);
      assert.ok(Number.isInteger(step.answer) && step.answer >= 0 && step.answer < step.options.length, `${step.id} answer out of range`);
      assert.ok(step.hint && step.explain);
    }
  }

  assert.ok(quizzes.length >= 12);
  for (const quiz of quizzes) {
    assert.ok(quiz.questions.length >= 4, `${quiz.id} needs questions`);
  }
  assert.ok(finalExam.questions.length >= 30, 'final exam needs a broad question bank');

  const everyQuestion = [...quizzes.flatMap((quiz) => quiz.questions), ...finalExam.questions];
  assert.equal(new Set(everyQuestion.map((question) => question.id)).size, everyQuestion.length, 'question ids must be unique across all quizzes');

  for (const question of everyQuestion) {
    assert.ok(question.prompt && question.explain, `${question.id} needs prompt and explanation`);
    if (question.type === 'subnet') {
      assert.equal(typeof question.answer, 'string', `${question.id} subnet answer must be a CIDR string`);
      assert.ok(normalizeSubnetAnswer(question.answer).length > 0, `${question.id} needs a subnet answer`);
      continue;
    }
    assert.ok(question.options.length >= 2, `${question.id} needs options`);
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length, `${question.id} answer does not match its options`);
  }
});
