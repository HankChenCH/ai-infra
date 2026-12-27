// l4-guard.sh 规则 B in-progress 探测双形态实测 + 双份副本逐字一致守护（票 20261227-2ad6）。
//
// seam：hook 脚本外部行为——stdin 收平台载荷（snake_case JSON），放行 = 无输出 exit 0、
// deny = stdout 单行 JSON permissionDecision=deny + stderr 同步一行（hook 头注契约字面，
// 蓝图 §3 L4 / spec 0005 同口径）；双份一致 = dual-copy-assets #1 常驻逐字断言
// （先例 store-sync-static-guard.test.ts 的 md5 归一形态）。
//
// fixture：临时 git 仓 + 票 worktree 正源 hook 装配（先例 check-sh-engines-selfcheck.test.ts
// 的 mkdtemp + realpathSync 手法）；CODE_DIRS="src" 驱动规则 B——本仓 config.sh CODE_DIRS
// 留空（规则 B 作用域仅在消费项目生效），fixture 必须显式给值。
// 期望值全部来自 hook 头注契约与工票验收标准字面（老/新路径 in-progress 放行、两处均无
// deny、非 in-progress 状态不触发放行），零实现推导。
// git 前置门按 docs/standards/node-test-skip-gate.md（t.skip 只标注 + 测试体内联 return）。

import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LIVE_HOOK = path.join(packageRoot, '.sdlc', 'hooks', 'l4-guard.sh');
const ASSETS_HOOK = path.join(
  packageRoot,
  'skills',
  'setup-workspace',
  'assets',
  'hooks',
  'l4-guard.sh',
);

function gitAvailable(): boolean {
  return spawnSync('git', ['--version'], { encoding: 'utf8' }).status === 0;
}

// fixture config.sh 字面：仅 CODE_DIRS 驱动规则 B，其余沿 check-sh 测试先例的极简面。
const FIXTURE_CONFIG_SH = `TRACKER=local
TRACKER_REPO=""
BASE_REF=main
RUN_ENV=local
RUN_PREFIX=""
PKG_MGR=""
CODE_DIRS="src"
CHECK_LINT=""
CHECK_TYPE=""
CHECK_TEST=""
`;

// 双形态探测路径字面（期望来源：工票验收标准——老路径 docs/tickets/*.md、
// 新路径 docs/features/*/ticket-*.md；新路径文件名沿 ticket-<NN>-<slug> 模式表）。
const OLD_TICKET = 'docs/tickets/spec20261227-9c0f-20261227-aaaa-old-path-ticket.md';
const NEW_TICKET = 'docs/features/20261227-e538-need-slug/ticket-01-need-slug.md';

function ticketBody(status: string): string {
  return `---
id: 20261227-aaaa
type: fix
spec: 20261227-9c0f
status: ${status}
blocked-by: []
created: 2026-12-27
---

# 工单
`;
}

/** 临时仓 fixture：真实 git 仓 + 正源 hook 与受控 config.sh 装配 + 指定形态的工单文件。
 * mkdtemp 后立即 realpathSync 归一（macOS /var ↔ /private/var symlink——先例：73c7 演练段）。 */
function makeFixture(t: TestContext, tickets: Array<{ file: string; status: string }>): string {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'l4-guard-hook-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const init = spawnSync('git', ['init', '-q'], { cwd: root });
  assert.equal(
    init.status,
    0,
    `fixture git init 失败（git 门应已拦截环境问题，此处失败为 fixture 自身缺陷）：status=${init.status}，stderr=${init.stderr}`,
  );
  fs.mkdirSync(path.join(root, '.sdlc', 'hooks'), { recursive: true });
  fs.copyFileSync(LIVE_HOOK, path.join(root, '.sdlc', 'hooks', 'l4-guard.sh'));
  fs.chmodSync(path.join(root, '.sdlc', 'hooks', 'l4-guard.sh'), 0o755);
  fs.writeFileSync(path.join(root, '.sdlc', 'config.sh'), FIXTURE_CONFIG_SH);
  fs.mkdirSync(path.join(root, 'src'), { recursive: true });
  for (const tk of tickets) {
    const dest = path.join(root, tk.file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, ticketBody(tk.status));
  }
  return root;
}

function runHook(
  root: string,
  tool: 'Edit' | 'Write',
): { status: number | null; stdout: string; stderr: string } {
  const payload = JSON.stringify({
    tool_name: tool,
    tool_input: { file_path: path.join(root, 'src', 'a.ts') },
  });
  const res = spawnSync('bash', [path.join(root, '.sdlc', 'hooks', 'l4-guard.sh')], {
    cwd: root,
    input: payload,
    encoding: 'utf8',
  });
  return { status: res.status, stdout: res.stdout, stderr: res.stderr };
}

// 期望形态（hook 头注契约字面）：放行 = 无输出 exit 0；deny = stdout 单行 JSON
// permissionDecision=deny + stderr 同步一行；两种判定退出码均为 0（平台契约）。
function assertAllowed(where: string, res: { status: number | null; stdout: string }): void {
  assert.equal(res.status, 0, `${where}：hook 退出码应为 0`);
  assert.equal(res.stdout, '', `${where}：放行 = 无输出（实际 stdout：${JSON.stringify(res.stdout)}）`);
}

function assertDenied(
  where: string,
  res: { status: number | null; stdout: string; stderr: string },
): void {
  assert.equal(res.status, 0, `${where}：hook 退出码应为 0`);
  assert.ok(
    res.stdout.trim().length > 0,
    `${where}：deny 应有 stdout JSON（实际 stdout 为空——多为 hook 异常提前退出放行，stderr：${res.stderr.trim() || '（空）'}）`,
  );
  const lines = res.stdout.trim().split('\n');
  assert.equal(lines.length, 1, `${where}：deny 应为 stdout 单行 JSON（实际 ${lines.length} 行）`);
  const verdict = JSON.parse(lines[0]) as { permissionDecision?: string };
  assert.equal(verdict.permissionDecision, 'deny', `${where}：permissionDecision 应为 deny`);
  assert.ok(res.stderr.includes('L4 deny'), `${where}：stderr 应同步一行 deny 日志`);
}

test('l4-guard.sh 双份副本逐字一致（.sdlc/hooks 正源 = setup-workspace assets 分发副本）', () => {
  const hash = (file: string) => createHash('md5').update(fs.readFileSync(file)).digest('hex');
  const live = hash(LIVE_HOOK);
  const assets = hash(ASSETS_HOOK);
  assert.equal(
    assets,
    live,
    `l4-guard.sh 双份漂移（正源 md5 ${live} ≠ 分发副本 md5 ${assets}）：\n` +
      `修法：改正本（${LIVE_HOOK}）后整文件复制到分发副本（${ASSETS_HOOK}）`,
  );
});

test('老路径 docs/tickets in-progress 票使规则 B 放行（双形态不破老形态）', (t: TestContext) => {
  if (!gitAvailable()) {
    t.skip('报因：git 不可用，fixture 仓建不起来（环境问题，非回归）');
    return;
  }
  const root = makeFixture(t, [{ file: OLD_TICKET, status: 'in-progress' }]);
  assertAllowed('老路径 in-progress', runHook(root, 'Edit'));
});

test('新路径 docs/features ticket in-progress 票使规则 B 放行（老目录缺席时新形态独立生效）', (t: TestContext) => {
  if (!gitAvailable()) {
    t.skip('报因：git 不可用，fixture 仓建不起来（环境问题，非回归）');
    return;
  }
  const root = makeFixture(t, [{ file: NEW_TICKET, status: 'in-progress' }]);
  assertAllowed('新路径 in-progress', runHook(root, 'Edit'));
});

test('两处均无 in-progress 票时规则 B 照旧 deny', (t: TestContext) => {
  if (!gitAvailable()) {
    t.skip('报因：git 不可用，fixture 仓建不起来（环境问题，非回归）');
    return;
  }
  const root = makeFixture(t, []);
  assertDenied('两处均无票', runHook(root, 'Edit'));
});

test('两处均只有非 in-progress 状态票时 deny（探测读 status 而非仅文件存在）', (t: TestContext) => {
  if (!gitAvailable()) {
    t.skip('报因：git 不可用，fixture 仓建不起来（环境问题，非回归）');
    return;
  }
  const root = makeFixture(t, [
    { file: OLD_TICKET, status: 'ready' },
    { file: NEW_TICKET, status: 'implemented' },
  ]);
  assertDenied('两处均非在办', runHook(root, 'Edit'));
});

test('过渡窗混合形态：老路径非在办 + 新路径 in-progress 仍放行（非在办老票不遮蔽新票）', (t: TestContext) => {
  if (!gitAvailable()) {
    t.skip('报因：git 不可用，fixture 仓建不起来（环境问题，非回归）');
    return;
  }
  const root = makeFixture(t, [
    { file: OLD_TICKET, status: 'ready' },
    { file: NEW_TICKET, status: 'in-progress' },
  ]);
  assertAllowed('混合形态', runHook(root, 'Edit'));
});

test('过渡窗混合形态：老路径 in-progress + 新路径非在办仍放行（非在办新票不遮蔽老票）', (t: TestContext) => {
  if (!gitAvailable()) {
    t.skip('报因：git 不可用，fixture 仓建不起来（环境问题，非回归）');
    return;
  }
  const root = makeFixture(t, [
    { file: OLD_TICKET, status: 'in-progress' },
    { file: NEW_TICKET, status: 'implemented' },
  ]);
  assertAllowed('对称混合形态', runHook(root, 'Edit'));
});
