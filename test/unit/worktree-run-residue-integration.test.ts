// worktree 约定 run/ 现场并存集成测试（spec 20261205-f264 FR-3 集成场景 14 / 实现决策 4，
// 票 20261205-ef15）。
//
// seam：装配 .sdlc 的临时仓上 check.sh `worktree sweep` 外部行为 + git 重入发现面
// （`git worktree list` 中 run/ 前缀分支条目——run-mechanics §1 机械发现条，dev-execute
// 既有语义零改动的核对面）。集成形态 = 真实协作者组合：git 真跑（worktree add / commit /
// merge --no-ff 合回）× check.sh sweep（票 worktree 正源副本）；不 mock git、不注入
// worktree 元数据替身——git 是本场景被验证的真实协作者，注入替身只会断言自己的假设
// （stub-fidelity-integration 判据 1）；受控外部替身 = os.tmpdir() 临时仓（可重建、
// 零污染真实仓库），取舍留票 Progress。
//
// 期望值全部来自 spec 验收场景字面（集成场景 14：合回后 run/ 现场与运行分支被回收、
// 既有重入判定与 §8.6 清理语义不受影响）与 run-mechanics 字面（§1 命名
// `<repo>-runs/<spec-id>-run` / `run/<spec-id>`、§8.4 `merge --no-ff` 合回、§8.6 核对
// 「`git worktree list` 无 run/ 前缀条目、`git branch --list "run/*"` 为空」、
// 「验收未 passed 且合并未执行不清理」），零实现推导。
//
// git 前置门按 docs/standards/node-test-skip-gate.md：门返回 boolean + 测试体内联
// return（t.skip 只标注不截断）。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LIVE_CHECK = path.join(packageRoot, '.sdlc', 'check.sh');

const gitAvailable = (): boolean => spawnSync('git', ['--version'], { encoding: 'utf8' }).status === 0;

/** commit 身份经环境变量注入，不依赖跑测环境的全局 git 配置（先例：73c7 演练段 GIT_ENV）。 */
const GIT_ENV: NodeJS.ProcessEnv = {
  ...process.env,
  GIT_AUTHOR_NAME: 'wt-ef15',
  GIT_AUTHOR_EMAIL: 'wt-ef15@example.com',
  GIT_COMMITTER_NAME: 'wt-ef15',
  GIT_COMMITTER_EMAIL: 'wt-ef15@example.com',
};

/** 在 cwd 跑 git 命令；非零退出即断言失败（stderr 进失败信息——失败可直接定位）。 */
function gitRun(cwd: string, args: string[]): string {
  const res = spawnSync('git', args, { cwd, encoding: 'utf8', env: GIT_ENV });
  assert.equal(res.status, 0, `git ${args.join(' ')} 退出码 ${res.status}（期望 0）：${res.stderr}`);
  return res.stdout;
}

export interface CheckResult {
  status: number;
  out: string;
}

/** 在 cwd 跑该仓装配的 .sdlc/check.sh 子命令；stdout+stderr 合并（pytest repo.run 同口径）。 */
function runCheck(cwd: string, args: string[]): CheckResult {
  const res = spawnSync('bash', [path.join(cwd, '.sdlc', 'check.sh'), ...args], {
    cwd,
    encoding: 'utf8',
    env: process.env,
  });
  return { status: res.status ?? -1, out: `${res.stdout}${res.stderr}` };
}

/** 取输出中含 needle 的那一行（恰一行；按行断子串的定位入口）。 */
function lineOf(out: string, needle: string, label: string): string {
  const hits = out.split('\n').filter((line) => line.includes(needle));
  assert.equal(
    hits.length,
    1,
    `期望恰一行含「${needle}」（${label}），实得 ${hits.length} 行\n输出全文：\n${out}`,
  );
  return hits[0];
}

// 成员仓 config.sh 字面（期望值来源：conftest.py FIXTURE_CONFIG_SH 既有 fixture 手法）。
const FIXTURE_CONFIG_SH = `TRACKER=local
TRACKER_REPO=""
BASE_REF=main
RUN_ENV=local
RUN_PREFIX=""
PKG_MGR=""
CODE_DIRS=""
CHECK_LINT=""
CHECK_TYPE=""
CHECK_TEST=""
`;

interface RunFixture {
  ws: string;
  proj: string;
  runs: string;
}

/** 临时仓 fixture：真实 git 仓 + 票 worktree 正源 check.sh 装配（工单约定「可直接复制
 * 票 worktree 的 .sdlc」），主树干净。mkdtemp 后立即 realpathSync 归一（macOS /var ↔
 * /private/var symlink，git 记录路径取物理形态——先例：73c7 演练段）。 */
function makeRunFixture(): RunFixture {
  const ws = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'wt-ef15-run-')));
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

/** 按 run-mechanics §1 命名建运行现场：`<repo>-runs/<spec-id>-run` + 分支 `run/<spec-id>`。 */
function addRunWorktree(proj: string, runs: string, specId: string): string {
  const site = path.join(runs, `${specId}-run`);
  fs.mkdirSync(path.dirname(site), { recursive: true });
  gitRun(proj, ['worktree', 'add', site, '-b', `run/${specId}`]);
  return site;
}

/** git worktree list 的 run/ 前缀机械发现面（run-mechanics §1：分支以 run/ 开头的条目
 * 即运行；重入判定以该面为准，与 check.sh 无关）。 */
function runEntries(proj: string): string[] {
  return gitRun(proj, ['worktree', 'list'])
    .split('\n')
    .filter((line) => line.includes(' [run/'));
}

// ── FR-3 集成场景 14 第一条：合回后 run/ 现场被 sweep 回收，重入发现面按 §8.6 核对清零 ──

test('合回后 run/ 现场：sweep 回收现场与运行分支，git 重入发现面对该运行清零（FR-3 集成场景 14 / §8.6 核对）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——run/ 现场集成测试不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const { ws, proj, runs } = makeRunFixture();
  try {
    // Given：dev-execute 真实形态的合回后残余——真跑 worktree add → 现场提交 →
    // §8.4 merge --no-ff 合回 BASE_REF，运行现场留在盘上（分支已合并、工作树干净）
    const site = addRunWorktree(proj, runs, '20261205-f264');
    fs.writeFileSync(path.join(site, 'feature.txt'), 'shipped\n');
    gitRun(site, ['add', '-A']);
    gitRun(site, ['commit', '-q', '-m', '[#20261205-ef15] run branch work']);
    gitRun(proj, ['merge', '--no-ff', 'run/20261205-f264', '-m', 'merge run']);
    // 合回真发生（断言流过边界的结果，不只在分支拓扑上转圈）
    assert.ok(fs.existsSync(path.join(proj, 'feature.txt')), 'merge 后 main 工作树须含合入内容');

    // 重入判定语义核对（sweep 前，同一 fixture）：run/ 前缀条目在 git worktree list
    // 上机械可见——dev-execute 既有发现面原样成立（实现决策 4「零改动」的核对点）
    assert.equal(runEntries(proj).length, 1, `合回后残余运行须恰一条 run/ 前缀条目\n${gitRun(proj, ['worktree', 'list'])}`);

    // When：sweep
    const sweep = runCheck(proj, ['worktree', 'sweep']);
    // Then：现场与运行分支被回收（worktree remove + branch -d——§8.6 同款动作）
    assert.equal(sweep.status, 0, `sweep 应 exit 0\n输出全文：\n${sweep.out}`);
    const reclaimLine = lineOf(sweep.out, site, '回收行');
    assert.ok(reclaimLine.includes('[回收]'), `run/ 现场未标回收\n行：${reclaimLine}`);
    assert.ok(
      reclaimLine.includes('分支 run/20261205-f264 已删'),
      `运行分支未随现场删除标注\n行：${reclaimLine}`,
    );
    assert.ok(!fs.existsSync(site), '合回后 run/ 现场目录未被移除');
    assert.ok(!gitRun(proj, ['branch', '--list', 'run/20261205-f264']).trim(), '运行分支 run/20261205-f264 未删');
    // Then：§8.6 核对形态——`git worktree list` 无该 run/ 条目、`git branch --list "run/*"` 为空
    assert.ok(!gitRun(proj, ['worktree', 'list']).includes('run/20261205-f264'), 'git worktree list 仍含已收运行条目');
    assert.equal(gitRun(proj, ['branch', '--list', 'run/*']).trim(), '', 'git branch --list "run/*" 非空（§8.6 核对不通过）');
    assert.equal(runEntries(proj).length, 0, 'run/ 前缀机械发现面未清零');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

// ── FR-3 集成场景 14 第二条：未合并 run/ 现场保留标未合并、重入发现面保持可见 ──

test('未合并 run/ 现场：sweep 保留并标未合并，git 重入发现面保持可见（FR-3 集成场景 14 / §8.6 互补）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——run/ 现场集成测试不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const { ws, proj, runs } = makeRunFixture();
  try {
    // Given：验收未 passed 的在办运行——分支领先 BASE_REF（未合并）、工作树干净
    const site = addRunWorktree(proj, runs, '20261205-4410');
    fs.writeFileSync(path.join(site, 'wip.txt'), 'wip\n');
    gitRun(site, ['add', '-A']);
    gitRun(site, ['commit', '-q', '-m', 'wip on run branch']);
    assert.equal(runEntries(proj).length, 1, '在办运行须恰一条 run/ 前缀条目（发现面成立）');

    // When：sweep
    const sweep = runCheck(proj, ['worktree', 'sweep']);
    // Then：现场保留并标「未合并提交」（E4.1 同款安全语义——「验收未 passed 且合并
    // 未执行不清理」的机械互补面），exit 0
    assert.equal(sweep.status, 0, `sweep 应 exit 0\n输出全文：\n${sweep.out}`);
    const keepLine = lineOf(sweep.out, site, '保留行');
    assert.ok(keepLine.includes('[保留]'), `未合并 run/ 现场未标保留\n行：${keepLine}`);
    assert.ok(keepLine.includes('未合并提交'), `未合并信号未标注\n行：${keepLine}`);
    assert.ok(fs.existsSync(site), '未合并 run/ 现场被误删');
    assert.ok(gitRun(proj, ['branch', '--list', 'run/20261205-4410']).trim(), '未合并运行分支被误删');
    // Then：重入判定语义不受 sweep 影响——run/ 前缀条目仍在 git worktree list 上
    // 机械可见（中断续接前提成立：worktree 未清 → 从 §8.6 清理续起）
    const discovered = runEntries(proj);
    assert.equal(discovered.length, 1, `在办运行 sweep 后须仍恰一条 run/ 前缀条目\n${gitRun(proj, ['worktree', 'list'])}`);
    assert.ok(
      discovered[0].includes(` [run/20261205-4410]`),
      `发现面条目分支列失真\n行：${discovered[0]}`,
    );
    // 辅助核对：check.sh list 对同一现场反推归属 dev-execute（前缀反推与发现面同源）
    const list = runCheck(proj, ['worktree', 'list']);
    assert.equal(list.status, 0, `list 应只读放行\n输出全文：\n${list.out}`);
    assert.ok(
      lineOf(list.out, site, 'list 现场').includes('归属=dev-execute'),
      'run/ 前缀归属未反推 dev-execute',
    );
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});
