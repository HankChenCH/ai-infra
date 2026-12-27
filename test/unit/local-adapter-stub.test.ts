// local 适配器进程级替身测试（features 布局投影适配：spec 20261227-9c0f 票 20261227-0001
// 实现，票 20261227-be7a 收缩摘除老谱系 ID 名过渡兼容段）。
//
// seam = 适配器外部可观察行为：文件名受理门与 exit 码、stdout 文案。期望值独立来源 =
// METHOD §4.2 文件名模式表与 spec 20261227-9c0f 实现决策 5（受理判定按文件名模式、投影
// 语义不变），不由实现推导。local 腿无外发动作（docs/ 即真相源），适配器只做受理确认；
// 放行去 ID 化产物名 + 横切独立产物旧 ID 名（adr / 独立调研，永久形态）+ arch- 独立审查
// 档名，畸形名调用错误 exit 1 不因 TRACKER=local 放宽（spec 0017 决策 7 沿革）。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ADAPTER = path.join(packageRoot, '.sdlc', 'trackers', 'local.sh');

interface RunResult {
  status: number;
  stderr: string;
  stdout: string;
}

function runAdapter(args: string[]): RunResult {
  const res = spawnSync('bash', [ADAPTER, ...args], { encoding: 'utf-8' });
  return { status: res.status ?? -1, stderr: res.stderr, stdout: res.stdout };
}

/** 在临时目录落一个产物夹具文件并以其路径调用 publish。 */
function publishFixture(base: string): RunResult {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'local-adapter-'));
  try {
    const file = path.join(root, base);
    fs.writeFileSync(file, '---\nid: 20261227-f5fc\nstatus: draft\n---\n# 夹具\n\n正文。\n');
    return runAdapter(['publish', file]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test('新契约八形态文件名逐一放行：exit 0 并确认在盘（去 ID 化产物名受理门）', () => {
  for (const base of [
    'need.md',
    'spec-r1.md',
    'design-doc-layout.md',
    'design-2-doc-layout.md',
    'ticket-01-tracker-kind.md',
    'review-01.md',
    'overview-01.md',
    'acceptance-r1.md',
    'research-01-projection-note.md',
  ]) {
    const r = publishFixture(base);
    assert.equal(r.status, 0, `${base} 应放行 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
    assert.ok(r.stdout.includes('已在盘上'), `${base} stdout 应确认产物在盘，实际：${r.stdout}`);
  }
});

test('横切独立产物旧 ID 名放行（adr / 独立调研 / arch- 独立审查档，永久形态）', () => {
  for (const base of [
    '0001-tracker.md',
    '20261029-a1b2-tracker.md',
    'adr20261227-f5fc-20261219-76b1-cache-note.md',
    'arch-20261221-ab12-arch-baseline-audit.md',
  ]) {
    const r = publishFixture(base);
    assert.equal(r.status, 0, `${base} 应放行 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
    assert.ok(r.stdout.includes('已在盘上'), `${base} stdout 应确认产物在盘，实际：${r.stdout}`);
  }
});

test('老谱系 ID 名（need/spec/design 谱系前缀）拒绝受理（老目录兼容随收缩摘除）', () => {
  for (const base of [
    'spec20261219-740f-20261219-4c9f-accept-evidence-inline-embed.md',
    'need20261227-f5fc-20261219-76b1-process-tier-gitignore.md',
  ]) {
    const r = publishFixture(base);
    assert.equal(r.status, 1, `${base} 应拒绝 exit 1，实际 ${r.status}，stdout：${r.stdout}`);
    assert.ok(r.stderr.includes('文件名不符合产物命名'), `${base} stderr 应点名畸形名，实际：${r.stderr}`);
  }
});

test('畸形文件名：调用错误 exit 1 且 stderr 点名，不因 TRACKER=local 放宽', () => {
  const r = publishFixture('badname.md');
  assert.equal(r.status, 1, `畸形名应 exit 1，实际 ${r.status}`);
  assert.ok(r.stderr.includes('文件名不符合产物命名'), `stderr 应点名畸形名，实际：${r.stderr}`);
});

test('文件名含控制字符（内嵌 LF）：白名单前拒入 exit 1', () => {
  const r = publishFixture('bad\nname.md');
  assert.equal(r.status, 1, `控制字符名应 exit 1，实际 ${r.status}`);
  assert.ok(r.stderr.includes('控制字符'), `stderr 应点名控制字符拒入，实际：${r.stderr}`);
});

test('publish 缺文件：调用错误 exit 1', () => {
  const r = runAdapter(['publish', '/nonexistent-path/no-such-need.md']);
  assert.equal(r.status, 1, `缺文件应 exit 1，实际 ${r.status}`);
  assert.ok(r.stderr.includes('找不到产物文件'), `stderr 应点名缺文件，实际：${r.stderr}`);
});

test('未知子命令：调用错误 exit 1', () => {
  const r = runAdapter(['frobnicate', 'some-file.md']);
  assert.equal(r.status, 1, `未知子命令应 exit 1，实际 ${r.status}`);
  assert.ok(r.stderr.includes('未知子命令'), `stderr 应点名未知子命令，实际：${r.stderr}`);
});
