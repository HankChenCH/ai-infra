// check.sh all 运行前 engines.node 自检多形态实测（spec 20261219-49c8 FR-5，票 20261219-bc9b）。
//
// 测试面四组形态：① FR-5 三态（低版本报错 / 未声明不变 / 恰等于下限放行）；② 上限形态
// 声明（<25、<=24 无可判定下限不拦）；③ minified 单行键序（engines 块后 / 块前另有
// node 键，下限恒取 engines.node）；④ node 不可核真（PATH 无 node / node --version
// 失败 → fail-loud 报错退出，spec 运行内授权补记钉行为）。
//
// seam：装配 .sdlc 与 package.json 的临时仓上 `check.sh all` 外部行为（退出码 + 输出 +
// 检查循环是否执行）。受控 node 环境 = PATH 注入假 node 包装器（只答 --version：打印
// 受控版本字面或 exit 7）或构造不含 node 的 PATH——全部形态在受控版本下实测，不依赖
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

/** 假 node 包装器 bin 目录：node 只答 --version——缺省打印受控版本字面；给 exitCode 时
 * 以该退出码失败退出（--version 失败态的受控形态，spec 授权补记钉行为）。 */
function makeFakeNodeBin(t: TestContext, version: string, exitCode?: number): string {
  const bin = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'sdlc-fake-node-')));
  t.after(() => fs.rmSync(bin, { recursive: true, force: true }));
  const fake = path.join(bin, 'node');
  const body = exitCode === undefined ? `printf '%s\\n' '${version}'` : `exit ${exitCode}`;
  fs.writeFileSync(fake, `#!/bin/sh\n${body}\n`);
  fs.chmodSync(fake, 0o755);
  return bin;
}

/** 临时仓 fixture：真实 git 仓 + 票 worktree 正源 check.sh 装配 + 受控 package.json。
 * mkdtemp 后立即 realpathSync 归一（macOS /var ↔ /private/var symlink——先例：73c7 演练段）。 */
function makeFixture(
  t: TestContext,
  opts: { packageJson: string; nodeVersion: string; nodeExitCode?: number },
): { proj: string; fakeNodeBin: string } {
  const ws = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'sdlc-engines-')));
  t.after(() => fs.rmSync(ws, { recursive: true, force: true }));
  const proj = path.join(ws, 'proj');
  fs.mkdirSync(path.join(proj, '.sdlc'), { recursive: true });
  spawnSync('git', ['init', '-q', '-b', 'main', 'proj'], { cwd: ws, encoding: 'utf8' });
  fs.copyFileSync(LIVE_CHECK, path.join(proj, '.sdlc', 'check.sh'));
  fs.writeFileSync(path.join(proj, '.sdlc', 'config.sh'), FIXTURE_CONFIG_SH);
  fs.writeFileSync(path.join(proj, 'package.json'), opts.packageJson);
  const fakeNodeBin = makeFakeNodeBin(t, opts.nodeVersion, opts.nodeExitCode);
  return { proj, fakeNodeBin };
}

/** 跑受控环境下的 check.sh all：PATH 由 pathDirs 全量构造（受控 node 环境的注入点——
 * 前置假 node bin 或不含 node 的系统基础路径都经此处注入）。
 * stdout+stderr 合并口径同 worktree-fixture.ts runCheck（该 helper 不支持 env 注入，
 * 本场景必须控 PATH，故就地落本文件局部 helper）。 */
function runAllInControlledEnv(proj: string, pathDirs: string[]): { status: number; out: string } {
  const res = spawnSync('bash', [path.join(proj, '.sdlc', 'check.sh'), 'all'], {
    cwd: proj,
    encoding: 'utf8',
    env: { ...process.env, PATH: pathDirs.join(path.delimiter) },
  });
  return { status: res.status ?? -1, out: `${res.stdout}${res.stderr}` };
}

/** 受控 PATH 下 node 是否不可达（第四态前置门：环境不含 node 才可实测「找不到 node」分支）。 */
function nodeAbsentInPath(pathDirs: string[]): boolean {
  const res = spawnSync('sh', ['-c', 'command -v node >/dev/null 2>&1'], {
    encoding: 'utf8',
    env: { ...process.env, PATH: pathDirs.join(path.delimiter) },
  });
  return res.status !== 0;
}

test('engines.node 下限 24.9.0 而 node 为 22.x：all 报错退出，含当前版本/下限/升级处置，零检查命令执行', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——check.sh 依赖 git rev-parse 定位仓库根，集成实证缺失须补环境后重跑');
    return;
  }
  const { proj, fakeNodeBin } = makeFixture(t, { packageJson: ENGINES_DECL, nodeVersion: 'v22.5.0' });
  const { status, out } = runAllInControlledEnv(proj, [fakeNodeBin, '/usr/bin', '/bin']);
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
  const { status, out } = runAllInControlledEnv(proj, [fakeNodeBin, '/usr/bin', '/bin']);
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
  const { status, out } = runAllInControlledEnv(proj, [fakeNodeBin, '/usr/bin', '/bin']);
  assert.equal(status, 0, `node 恰等于下限应放行（exit 0）\n输出全文：\n${out}`);
  assert.equal(
    out,
    LOOP_ONLY_OUTPUT,
    'node 恰等于下限时输出须为既有检查循环原样（放行执行、零拦截零新增）',
  );
});

test('上限形态声明（<25、<=24）：无可判定下限，all 放行零拦截照常执行检查循环', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——check.sh 依赖 git rev-parse 定位仓库根，集成实证缺失须补环境后重跑');
    return;
  }
  // 期望值来自语义事实：上限声明只封顶不设下限，其覆盖内版本均合法——
  // <25 覆盖 24.x、<=24 覆盖 23.x，逐行取覆盖内版本受控实测（误提取上限为下限即红）。
  const cases = [
    { name: '<25 声明 + node 24.9.0（覆盖内）放行', decl: '<25', nodeVersion: 'v24.9.0' },
    { name: '<=24 声明 + node 23.5.0（覆盖内）放行', decl: '<=24', nodeVersion: 'v23.5.0' },
  ];
  for (const c of cases) {
    const pkg = `{"name": "sdlc-selfcheck-fixture", "engines": {"node": "${c.decl}"}}\n`;
    const { proj, fakeNodeBin } = makeFixture(t, { packageJson: pkg, nodeVersion: c.nodeVersion });
    const { status, out } = runAllInControlledEnv(proj, [fakeNodeBin, '/usr/bin', '/bin']);
    assert.equal(status, 0, `${c.name}：上限形态不应被提取成下限误拦（exit 0）\n输出全文：\n${out}`);
    assert.equal(out, LOOP_ONLY_OUTPUT, `${c.name}：输出须为检查循环原样（零拦截零新增）`);
  }
});

test('minified 单行声明且 engines 同行另有 node 键：下限恒取 engines.node（块前/块后键序均然）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——check.sh 依赖 git rev-parse 定位仓库根，集成实证缺失须补环境后重跑');
    return;
  }
  // 期望值独立于实现：engines.node = ">=24.9.0" 是唯一有效下限声明，同行 dependencies
  // 的 "node": "0.1.2" 是依赖键非声明（块前/块后皆然）——node 22.5.0 必须被拦。
  const cases = [
    { name: 'engines 块后另有 node 键', pkg: '{"name":"x","engines":{"node":">=24.9.0"},"dependencies":{"node":"0.1.2"}}\n' },
    { name: 'engines 前方同行另有 node 键', pkg: '{"dependencies":{"node":"0.1.2"},"engines":{"node":">=24.9.0"}}\n' },
  ];
  for (const c of cases) {
    const { proj, fakeNodeBin } = makeFixture(t, { packageJson: c.pkg, nodeVersion: 'v22.5.0' });
    const { status, out } = runAllInControlledEnv(proj, [fakeNodeBin, '/usr/bin', '/bin']);
    assert.notEqual(status, 0, `${c.name}：node 22.5.0 低于 engines.node 下限应被拦（exit 非 0）\n输出全文：\n${out}`);
    assert.ok(
      out.includes('24.9.0'),
      `${c.name}：报错下限值应取 engines.node 的 24.9.0（误取依赖版本 0.1.2 即 fail-open）\n输出全文：\n${out}`,
    );
    assert.ok(!out.includes('0.1.2'), `${c.name}：报错输出不得出现依赖版本 0.1.2\n输出全文：\n${out}`);
    assert.ok(
      !out.includes('== CHECK_'),
      `${c.name}：报错退出时不得执行任何检查命令（发现检查表头行）\n输出全文：\n${out}`,
    );
  }
});

test('声明 engines.node 而 node --version 失败：all 报错退出含失败退出码与声明值且零检查命令执行', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——check.sh 依赖 git rev-parse 定位仓库根，集成实证缺失须补环境后重跑');
    return;
  }
  // 受控形态：假 node shim exit 7（spec 授权补记钉的另一半——--version 失败同样 fail-loud）。
  const { proj, fakeNodeBin } = makeFixture(t, { packageJson: ENGINES_DECL, nodeVersion: 'unused', nodeExitCode: 7 });
  const { status, out } = runAllInControlledEnv(proj, [fakeNodeBin, '/usr/bin', '/bin']);
  assert.notEqual(status, 0, `node --version 失败应报错退出（exit 非 0）\n输出全文：\n${out}`);
  assert.ok(
    out.includes('退出码 7'),
    `报错输出应含失败退出码 7\n输出全文：\n${out}`,
  );
  assert.ok(
    out.includes('无法核验'),
    `报错输出应含「无法核验」字面（fail-loud，不静默放行）\n输出全文：\n${out}`,
  );
  assert.ok(
    out.includes('>=24.9.0'),
    `报错输出应含 engines.node 声明值 >=24.9.0\n输出全文：\n${out}`,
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

test('声明 engines.node 而 PATH 无 node：all 报错退出含「找不到 node」且零检查命令执行（第四态）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——check.sh 依赖 git rev-parse 定位仓库根，集成实证缺失须补环境后重跑');
    return;
  }
  // 受控 PATH = 空 bin + 系统基础路径（git/awk/bash 供给，node 排除）；
  // 环境前置门：该 PATH 下 node 不可达才可实测（node-test-skip-gate：skip 留因）。
  const emptyBin = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'sdlc-no-node-')));
  t.after(() => fs.rmSync(emptyBin, { recursive: true, force: true }));
  const pathDirs = [emptyBin, '/usr/bin', '/bin'];
  if (!nodeAbsentInPath(pathDirs)) {
    t.skip('报因：受控 PATH（/usr/bin:/bin）可达 node——第四态「找不到 node」分支无法实测，须补隔离环境后重跑');
    return;
  }
  const { proj } = makeFixture(t, { packageJson: ENGINES_DECL, nodeVersion: 'v22.5.0' });
  const { status, out } = runAllInControlledEnv(proj, pathDirs);
  assert.notEqual(status, 0, `声明 engines.node 而 PATH 无 node 应报错退出（exit 非 0）\n输出全文：\n${out}`);
  assert.ok(
    out.includes('找不到 node'),
    `报错输出应含「找不到 node」（fail-loud，不静默放行）\n输出全文：\n${out}`,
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
