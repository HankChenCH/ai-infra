// check.sh all 运行前 engines.node 自检三态实测（spec 20261219-49c8 FR-5，票 20261219-bc9b）。
//
// seam：装配 .sdlc 与 package.json 的临时仓上 `check.sh all` 外部行为（退出码 + 输出 +
// 检查循环是否执行）。受控 node 环境 = PATH 注入假 node 包装器（只答 --version，打印受控
// 版本字面）——三态（低版本报错 / 未声明不变 / 恰等于下限放行）在受控版本下实测，不依赖
// 跑测机器的 node 版本；受控外部替身 = os.tmpdir() 临时仓 + 假 node（stub-fidelity-
// integration 纪律的取舍留票 Progress）。
//
// 期望值全部来自 spec FR-5 验收场景字面与 FR-5 三条工单验收标准（下限 24.9.0、升级处置
// 命令形态沿安装内核 CLI 版本守卫先例 src/kernel/dsh-command.ts：fnm use / nvm install
// && nvm use），零实现推导；状态②的「逐字一致」期望 = cmd_all 既有检查循环的文档化输出
// 形态（表头行 / 命令输出 / ✓ 全量检查通过），与实现解耦。
//
// fixture 手法先例：worktree-multirepo-integration.test.ts（临时仓 + 票 worktree 正源
// check.sh 装配 + FIXTURE_CONFIG_SH 字面）；git 前置门按 docs/standards/node-test-skip-gate.md
// （门返回 boolean + t.skip 标注 + 测试体内联 return）。

import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LIVE_CHECK = path.join(packageRoot, '.sdlc', 'check.sh');

function gitAvailable(): boolean {
  return spawnSync('git', ['--version'], { encoding: 'utf8' }).status === 0;
}

// 临时仓 config.sh 字面：CHECK_TEST 用 echo 产出可断言标记行——状态②③据此断言检查循环
// 照常执行，状态①据此断言零检查命令执行（标记行与表头行均不得出现）。
const FIXTURE_CONFIG_SH = `TRACKER=local
TRACKER_REPO=""
BASE_REF=main
RUN_ENV=local
RUN_PREFIX=""
PKG_MGR=""
CODE_DIRS=""
CHECK_LINT=""
CHECK_TYPE=""
CHECK_TEST="echo check-ran-marker"
`;

// 状态②③的期望输出（期望来源：cmd_all 检查循环既有文档化行为——表头行、命令 stdout、
// 收尾行，逐行手写；未声明 engines.node 时自检不得新增任何一行）。
const LOOP_ONLY_OUTPUT = [
  '== CHECK_TEST: echo check-ran-marker ==',
  'check-ran-marker',
  '✓ 全量检查通过',
  '',
].join('\n');

// engines.node 声明字面（期望来源：spec FR-5 场景字面「engines.node 下限 24.9.0」，
// 同形态先例 = 本仓 package.json engines.node ">=24.9.0"）。
const ENGINES_DECL = '{"name": "sdlc-selfcheck-fixture", "engines": {"node": ">=24.9.0"}}\n';
const NO_ENGINES_DECL = '{"name": "sdlc-selfcheck-fixture"}\n';

/** 假 node 包装器 bin 目录：node 一律打印受控版本字面（check.sh 自检只调 node --version）。 */
function makeFakeNodeBin(t: TestContext, version: string): string {
  const bin = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'sdlc-fake-node-')));
  t.after(() => fs.rmSync(bin, { recursive: true, force: true }));
  const fake = path.join(bin, 'node');
  fs.writeFileSync(fake, `#!/bin/sh\nprintf '%s\\n' '${version}'\n`);
  fs.chmodSync(fake, 0o755);
  return bin;
}

/** 临时仓 fixture：真实 git 仓 + 票 worktree 正源 check.sh 装配 + 受控 package.json。
 * mkdtemp 后立即 realpathSync 归一（macOS /var ↔ /private/var symlink——先例：73c7 演练段）。 */
function makeFixture(
  t: TestContext,
  opts: { packageJson: string; nodeVersion: string },
): { proj: string; fakeNodeBin: string } {
  const ws = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'sdlc-engines-')));
  t.after(() => fs.rmSync(ws, { recursive: true, force: true }));
  const proj = path.join(ws, 'proj');
  fs.mkdirSync(path.join(proj, '.sdlc'), { recursive: true });
  spawnSync('git', ['init', '-q', '-b', 'main', 'proj'], { cwd: ws, encoding: 'utf8' });
  fs.copyFileSync(LIVE_CHECK, path.join(proj, '.sdlc', 'check.sh'));
  fs.writeFileSync(path.join(proj, '.sdlc', 'config.sh'), FIXTURE_CONFIG_SH);
  fs.writeFileSync(path.join(proj, 'package.json'), opts.packageJson);
  const fakeNodeBin = makeFakeNodeBin(t, opts.nodeVersion);
  return { proj, fakeNodeBin };
}

/** 跑受控环境下的 check.sh all：PATH 前置假 node bin（受控 node 环境的注入点）。
 * stdout+stderr 合并口径同 worktree-fixture.ts runCheck（该 helper 不支持 env 注入，
 * 本场景必须控 PATH，故就地落本文件局部 helper）。 */
function runAllInControlledEnv(proj: string, fakeNodeBin: string): { status: number; out: string } {
  const res = spawnSync('bash', [path.join(proj, '.sdlc', 'check.sh'), 'all'], {
    cwd: proj,
    encoding: 'utf8',
    env: { ...process.env, PATH: `${fakeNodeBin}${path.delimiter}${process.env.PATH ?? ''}` },
  });
  return { status: res.status ?? -1, out: `${res.stdout}${res.stderr}` };
}

test('engines.node 下限 24.9.0 而 node 为 22.x：all 报错退出，含当前版本/下限/升级处置，零检查命令执行', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——check.sh 依赖 git rev-parse 定位仓库根，集成实证缺失须补环境后重跑');
    return;
  }
  const { proj, fakeNodeBin } = makeFixture(t, { packageJson: ENGINES_DECL, nodeVersion: 'v22.5.0' });
  const { status, out } = runAllInControlledEnv(proj, fakeNodeBin);
  assert.notEqual(status, 0, `node 低于 engines.node 下限时 all 应报错退出（非 0）\n输出全文：\n${out}`);
  assert.ok(
    out.includes('v22.5.0'),
    `报错输出应含当前 node 版本字面 v22.5.0\n输出全文：\n${out}`,
  );
  assert.ok(out.includes('24.9.0'), `报错输出应含 engines.node 下限值 24.9.0\n输出全文：\n${out}`);
  assert.ok(
    out.includes('fnm use 24.9.0'),
    `报错输出应含升级处置命令（先例形态 fnm use <下限>）\n输出全文：\n${out}`,
  );
  assert.ok(
    out.includes('nvm install 24.9.0'),
    `报错输出应含升级处置命令（先例形态 nvm install <下限> && nvm use <下限>）\n输出全文：\n${out}`,
  );
  assert.ok(
    !out.includes('== CHECK_'),
    `报错退出时不得执行任何检查命令（发现检查表头行）\n输出全文：\n${out}`,
  );
  assert.ok(
    !out.includes('check-ran-marker'),
    `报错退出时不得执行任何检查命令（发现检查标记行）\n输出全文：\n${out}`,
  );
});

test('未声明 engines.node：all 行为与现状逐字一致（检查循环照常，零新增输出零拦截）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——check.sh 依赖 git rev-parse 定位仓库根，集成实证缺失须补环境后重跑');
    return;
  }
  const { proj, fakeNodeBin } = makeFixture(t, { packageJson: NO_ENGINES_DECL, nodeVersion: 'v22.5.0' });
  const { status, out } = runAllInControlledEnv(proj, fakeNodeBin);
  assert.equal(status, 0, `未声明 engines.node 时 all 应原样放行（exit 0）\n输出全文：\n${out}`);
  assert.equal(
    out,
    LOOP_ONLY_OUTPUT,
    '未声明 engines.node 时输出须与既有检查循环逐字一致（不新增输出、不拦截）',
  );
});

test('node 恰等于 engines.node 下限（24.9.0）：all 放行照常执行检查循环', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——check.sh 依赖 git rev-parse 定位仓库根，集成实证缺失须补环境后重跑');
    return;
  }
  const { proj, fakeNodeBin } = makeFixture(t, { packageJson: ENGINES_DECL, nodeVersion: 'v24.9.0' });
  const { status, out } = runAllInControlledEnv(proj, fakeNodeBin);
  assert.equal(status, 0, `node 恰等于下限应放行（exit 0）\n输出全文：\n${out}`);
  assert.equal(
    out,
    LOOP_ONLY_OUTPUT,
    'node 恰等于下限时输出须为既有检查循环原样（放行执行、零拦截零新增）',
  );
});
