// worktree 约定 fix/ 现场归属判别与 sweep 回收集成测试（spec 20261213-0935 实现决策
// 4/7，票 20261213-9913，FR-6）。
//
// seam：装配 .sdlc 的临时仓上 check.sh `worktree list` / `worktree sweep` 外部行为
// （fix/ 前缀现场归属反推 + 白名单安全集合判别）。集成形态 = 真实协作者组合：git 真跑
// （worktree add / commit / merge --no-ff 合回）× check.sh（票 worktree 正源副本）；
// 不 mock git、不注入 worktree 元数据替身——git 是本场景被验证的真实协作者，注入替身
// 只会断言自己的假设（stub-fidelity-integration 判据 1）；受控外部替身 = os.tmpdir()
// 临时仓（可重建、零污染真实仓库），取舍留票 Progress。
//
// 期望值全部来自 spec 验收场景字面（FR-6 两条：归属列 fix 且行格式与 run/、adhoc/
// 段一致；已合并且干净 fix 残留被回收 remove + -d、未合并 fix 现场列出不动 exit 0）
// 与实现决策 7（白名单判别零改动——信号判别前缀无关），零实现推导。
//
// 双态一致性静态断言（spec 测试决策 seam 2）：assets 生成源与仓库 .sdlc/check.sh
// 逐字一致（dual-copy-assets #1 常驻逐字一致形态，先例 store-sync-static-guard.test.ts；
// 整文件相等覆盖 worktree 段 seam——两份当前逐字同文，任何一侧单独漂移即红）。
//
// git 前置门按 docs/standards/node-test-skip-gate.md：门返回 boolean + 测试体内联
// return（t.skip 只标注不截断）。
//
// fixture 手法先例：worktree-run-residue-integration.test.ts（f264 的 worktree 子命令
// 判别集成测试，临时仓 + worktree add 同款）；共享 helper 复用 worktree-fixture.ts。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FIXTURE_CONFIG_SH,
  gitAvailable,
  lineOf,
  makeGitEnv,
  makeGitRun,
  runCheck,
} from './worktree-fixture.ts';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LIVE_CHECK = path.join(packageRoot, '.sdlc', 'check.sh');
const ASSET_CHECK = path.join(packageRoot, 'skills', 'setup-workspace', 'assets', 'check.sh');

/** commit 身份值由本文件传入（共享 helper 不硬编码身份；先例：73c7 演练段 GIT_ENV）。 */
const GIT_ENV = makeGitEnv({ name: 'wt-9913', email: 'wt-9913@example.com' });
const gitRun = makeGitRun(GIT_ENV);

interface FixFixture {
  ws: string;
  proj: string;
  runs: string;
}

/** 临时仓 fixture：真实 git 仓 + 票 worktree 正源 check.sh 装配（工单约定「可直接复制
 * 票 worktree 的 .sdlc」），主树干净。mkdtemp 后立即 realpathSync 归一（macOS /var ↔
 * /private/var symlink，git 记录路径取物理形态——先例：73c7 演练段）。 */
function makeFixFixture(): FixFixture {
  const ws = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'wt-9913-fix-')));
  const proj = path.join(ws, 'proj');
  spawnSync('git', ['init', '-q', '-b', 'main', 'proj'], { cwd: ws, encoding: 'utf8', env: GIT_ENV });
  fs.writeFileSync(path.join(proj, 'README.md'), '# proj\n');
  const sdlc = path.join(proj, '.sdlc');
  fs.mkdirSync(sdlc, { recursive: true });
  fs.copyFileSync(LIVE_CHECK, path.join(sdlc, 'check.sh'));
  fs.writeFileSync(path.join(sdlc, 'config.sh'), FIXTURE_CONFIG_SH);
  gitRun(proj, ['add', '-A']);
  gitRun(proj, ['commit', '-q', '-m', 'init']);
  return { ws, proj, runs: path.join(path.dirname(proj), 'proj-runs') };
}

/** 按 spec 20261213-0935 实现决策 4 命名建修复现场：`<repo>-runs/<票ID段>-fix` +
 * 分支 `fix/<票ID段>`（目录名与分支名同构，4410 同构规则实例）。 */
function addFixWorktree(proj: string, runs: string, ticketId: string): string {
  const site = path.join(runs, `${ticketId}-fix`);
  fs.mkdirSync(path.dirname(site), { recursive: true });
  gitRun(proj, ['worktree', 'add', site, '-b', `fix/${ticketId}`]);
  return site;
}

/** 对照现场：既有命名段前缀（run/、adhoc/）各建一条，落约定目录（行格式同构断言的
 * 参照列——期望值来自 spec FR-6「输出行格式与 run/、adhoc/ 段一致」字面）。 */
function addPrefixedWorktree(proj: string, runs: string, prefix: string, name: string): string {
  const site = path.join(runs, name);
  fs.mkdirSync(path.dirname(site), { recursive: true });
  gitRun(proj, ['worktree', 'add', site, '-b', `${prefix}/${name}`]);
  return site;
}

/** list 现场行同构模板（行格式一致性 = 既有 printf 结构：标签/路径/分支/归属/信号
 * 五列同序；期望值来自 check.sh 用法注释的输出行格式字面，非实现推导）。 */
const SITE_LINE_SHAPE = /^\[现场\] \S+ 分支=\S+ 归属=\S+ 信号=\S+$/;

// ── FR-6 第一条：fix/ 前缀现场 list 归属列 = fix，行格式与 run/、adhoc/ 段一致 ──

test('fix/ 前缀现场 list 归属列显示 fix，输出行格式与 run/、adhoc/ 段同构（FR-6）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——fix/ 现场集成测试不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const { ws, proj, runs } = makeFixFixture();
  try {
    // Given：一条 fix 修复现场（新建未动工：分支即基准分支后代、工作树干净——信号=（无））
    // 与两条既有段对照现场（run/ → dev-execute、adhoc/ → adhoc，同盘同列）
    const fixSite = addFixWorktree(proj, runs, '20261213-9913');
    const runSite = addPrefixedWorktree(proj, runs, 'run', '20261213-9913-run');
    const adhocSite = addPrefixedWorktree(proj, runs, 'adhoc', 'adhoc-demo');

    // When：list（只读）
    const list = runCheck(proj, ['worktree', 'list']);
    // Then：exit 0，fix 现场归属列 = fix、四列结构齐备
    assert.equal(list.status, 0, `list 应只读放行\n输出全文：\n${list.out}`);
    const fixLine = lineOf(list.out, fixSite, 'fix 现场行');
    assert.ok(fixLine.includes('[现场]'), `fix 现场行缺 [现场] 标签\n行：${fixLine}`);
    assert.ok(fixLine.includes('分支=fix/20261213-9913'), `fix 现场行分支列失真\n行：${fixLine}`);
    assert.ok(fixLine.includes('归属=fix'), `fix/ 前缀归属未反推 fix\n行：${fixLine}`);
    assert.ok(fixLine.includes('信号=（无）'), `干净 fix 现场信号列失真\n行：${fixLine}`);
    // Then：行格式与 run/、adhoc/ 段同构——同一模板五列同序，既有段归属零变化（FR-6
    // 行格式一致 + run/、adhoc/ 段回归在 seam 上的直接证据）
    const runLine = lineOf(list.out, runSite, 'run 现场行');
    const adhocLine = lineOf(list.out, adhocSite, 'adhoc 现场行');
    assert.ok(runLine.includes('归属=dev-execute'), `run/ 段归属判别被波及\n行：${runLine}`);
    assert.ok(adhocLine.includes('归属=adhoc'), `adhoc/ 段归属判别被波及\n行：${adhocLine}`);
    for (const [label, line] of [
      ['fix 现场行', fixLine],
      ['run 现场行', runLine],
      ['adhoc 现场行', adhocLine],
    ] as const) {
      assert.match(line, SITE_LINE_SHAPE, `${label}脱离既有行格式模板\n行：${line}`);
    }
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

// ── FR-6 第二条之一：已合并且无未提交改动的 fix 残留现场被 sweep 回收 ──

test('已合并且无未提交改动的 fix 残留现场：sweep 回收（worktree remove + 分支已删）且 exit 0（FR-6）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——fix/ 现场集成测试不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const { ws, proj, runs } = makeFixFixture();
  try {
    // Given：忘清的 fix 残留——真实形态的合并后残余：现场提交 → merge --no-ff 合回
    // BASE_REF，现场留在盘上（分支已合并、工作树干净）
    const site = addFixWorktree(proj, runs, '20261213-a1b2');
    fs.writeFileSync(path.join(site, 'fix.txt'), 'shipped\n');
    gitRun(site, ['add', '-A']);
    gitRun(site, ['commit', '-q', '-m', '[#20261213-a1b2] fix branch work']);
    gitRun(proj, ['merge', '--no-ff', 'fix/20261213-a1b2', '-m', 'merge fix']);
    assert.ok(fs.existsSync(path.join(proj, 'fix.txt')), 'merge 后 main 工作树须含合入内容');

    // When：sweep
    const sweep = runCheck(proj, ['worktree', 'sweep']);
    // Then：现场被回收（remove + 分支 fix/20261213-a1b2 已删），exit 0
    assert.equal(sweep.status, 0, `sweep 应 exit 0\n输出全文：\n${sweep.out}`);
    const reclaimLine = lineOf(sweep.out, site, '回收行');
    assert.ok(reclaimLine.includes('[回收]'), `fix 残留现场未标回收\n行：${reclaimLine}`);
    assert.ok(
      reclaimLine.includes('分支 fix/20261213-a1b2 已删'),
      `fix 分支未随现场删除标注\n行：${reclaimLine}`,
    );
    assert.ok(!fs.existsSync(site), '已合并 fix 残留现场目录未被移除');
    assert.ok(!gitRun(proj, ['branch', '--list', 'fix/20261213-a1b2']).trim(), '已合并 fix 分支未删');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

// ── FR-6 第二条之二：未合并 fix 现场列出不动且 exit 0（白名单语义回归）──

test('未合并 fix 现场：sweep 列出保留不动且 exit 0（FR-6 白名单语义回归）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——fix/ 现场集成测试不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const { ws, proj, runs } = makeFixFixture();
  try {
    // Given：在办 fix 现场——分支领先 BASE_REF（未合并）、工作树干净（E4.1 同款：
    // 返工需要现场，不在安全集合）
    const site = addFixWorktree(proj, runs, '20261213-c3d4');
    fs.writeFileSync(path.join(site, 'wip.txt'), 'wip\n');
    gitRun(site, ['add', '-A']);
    gitRun(site, ['commit', '-q', '-m', '[#20261213-c3d4] wip on fix branch']);

    // When：sweep
    const sweep = runCheck(proj, ['worktree', 'sweep']);
    // Then：现场列出保留并标「未合并提交」、分支与目录不动、exit 0
    assert.equal(sweep.status, 0, `sweep 应 exit 0\n输出全文：\n${sweep.out}`);
    const keepLine = lineOf(sweep.out, site, '保留行');
    assert.ok(keepLine.includes('[保留]'), `未合并 fix 现场未标保留\n行：${keepLine}`);
    assert.ok(keepLine.includes('未合并提交'), `未合并信号未标注\n行：${keepLine}`);
    assert.ok(fs.existsSync(site), '未合并 fix 现场被误删');
    assert.ok(gitRun(proj, ['branch', '--list', 'fix/20261213-c3d4']).trim(), '未合并 fix 分支被误删');
    // 辅助核对：同一在办现场 list 反推归属 fix（list/sweep 判别同源，FR-6 归属列）
    const list = runCheck(proj, ['worktree', 'list']);
    assert.equal(list.status, 0, `list 应只读放行\n输出全文：\n${list.out}`);
    assert.ok(
      lineOf(list.out, site, 'list 现场').includes('归属=fix'),
      '未合并 fix 现场归属列未反推 fix',
    );
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

// ── 双态一致性（spec 测试决策 seam 2）：assets 生成源 ↔ 仓库 .sdlc/check.sh ──

test('check.sh 双态逐字一致：assets 生成源与仓库 .sdlc/check.sh 无漂移（worktree 段 seam，dual-copy-assets #1）', () => {
  const live = fs.readFileSync(LIVE_CHECK, 'utf8');
  const asset = fs.readFileSync(ASSET_CHECK, 'utf8');
  assert.equal(
    live,
    asset,
    'check.sh 双份漂移：仓库 .sdlc/check.sh 与 skills/setup-workspace/assets/check.sh 须逐字一致' +
      '（dual-copy-assets #1：改一处须整文件复制同步另一处；本票 worktree 段双态 seam）',
  );
});
