// worktree 约定多仓工作区集成测试（spec 20261205-f264 FR-3 集成场景 13，票 20261205-ef15）。
//
// seam：各成员仓装配的 .sdlc/check.sh `worktree` 子命令外部行为（退出码 + 按行标注 +
// git 盘上事实）。集成形态 = 真实协作者组合：check.sh（票 worktree 正源副本）× git
// worktree/merge-base × 多仓工作区布局——真实协作者组合形态下成立的约定（工单「做什么」），
// 不注入任何替身替掉 git 或 check.sh；受控外部替身 = os.tmpdir() 临时工作区
// （多仓布局的可控重建，零污染真实仓库，stub-fidelity-integration 纪律的取舍留票 Progress）。
//
// fixture 手法先例：worktree-lifecycle-standards.test.ts 临时仓演练段（spawn git +
// git worktree add）、setup-workspace tests/conftest.py build_fixture_repo（.sdlc 装配
// + FIXTURE_CONFIG_SH 字面）。多仓布局按 spec 0009 形态：工作区根下平铺独立仓库——
// 根仓（plain git repo）+ 两成员仓（各装 .sdlc）。
//
// 期望值全部来自 spec 验收场景字面（集成场景 13：各成员仓 `<子仓>-runs/` 独立成立、
// 互不串扰）与 run-mechanics §1 命名字面（`<repo>-runs/<spec-id>-run` / `run/<spec-id>`、
// `adhoc/<slug>`），零实现推导。输出断言按行定位再断子串（parse-normalization 纪律，
// 手法先例：setup-workspace test_worktree_cmd.py _line_of）。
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

// 成员仓 config.sh 字面（期望值来源：conftest.py FIXTURE_CONFIG_SH 既有 fixture 手法；
// worktree 子命令只读 BASE_REF，其余键照搬既有字面保装配同构）。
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

/** git 仓最小提交（init -b main + README + 全量首提交；HEAD 有效是 worktree add 前置）。 */
function initCommittedRepo(parent: string, name: string): string {
  const root = path.join(parent, name);
  spawnSync('git', ['init', '-q', '-b', 'main', name], { cwd: parent, encoding: 'utf8', env: GIT_ENV });
  fs.writeFileSync(path.join(root, 'README.md'), `# ${name}\n`);
  gitRun(root, ['add', '-A']);
  gitRun(root, ['commit', '-q', '-m', 'init']);
  return root;
}

/** 成员仓装配 .sdlc：check.sh 用票 worktree 正源副本（工单约定「可直接复制票 worktree
 * 的 .sdlc」），config.sh 用既有 fixture 字面——worktree 子命令在成员仓读本仓 config.sh
 * （wt_base_ref 对 `$SDL/config.sh`）。装配后一并提交，主树干净（不污染状态信号）。 */
function makeMemberRepo(parent: string, name: string): string {
  const root = initCommittedRepo(parent, name);
  const sdlc = path.join(root, '.sdlc');
  fs.mkdirSync(sdlc, { recursive: true });
  fs.copyFileSync(LIVE_CHECK, path.join(sdlc, 'check.sh'));
  fs.writeFileSync(path.join(sdlc, 'config.sh'), FIXTURE_CONFIG_SH);
  gitRun(root, ['add', '-A']);
  gitRun(root, ['commit', '-q', '-m', 'install .sdlc']);
  return root;
}

interface MultiRepoWorkspace {
  ws: string;
  rootRepo: string;
  alpha: string;
  beta: string;
}

/** 多仓工作区 fixture（spec 0009 形态）：根目录下平铺根仓 + 两成员仓，互为独立 git 仓。
 * mkdtemp 后立即 realpathSync 归一（macOS /var ↔ /private/var symlink；git 记录路径取
 * 物理形态，归一只消环境表示差异——先例：73c7 演练段）。 */
function makeMultiRepoWorkspace(): MultiRepoWorkspace {
  const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'wt-ef15-multi-')));
  const ws = path.join(tmp, 'ws');
  fs.mkdirSync(ws, { recursive: true });
  const rootRepo = initCommittedRepo(ws, 'root-repo');
  const alpha = makeMemberRepo(ws, 'member-alpha');
  const beta = makeMemberRepo(ws, 'member-beta');
  return { ws, rootRepo, alpha, beta };
}

/** 约定现场目录 <repo>-runs/（spec 实现决策 5：与仓库目录平级）。 */
function runsDirOf(repo: string): string {
  return path.join(path.dirname(repo), `${path.basename(repo)}-runs`);
}

/** 建一个现场（缺省落约定 runs 目录），返回其路径（手法先例：conftest _add_worktree）。 */
function addWorktree(repo: string, dirName: string, branch: string, base?: string): string {
  const site = path.join(base ?? runsDirOf(repo), dirName);
  fs.mkdirSync(path.dirname(site), { recursive: true });
  gitRun(repo, ['worktree', 'add', '-b', branch, site]);
  return site;
}

// ── FR-3 集成场景 13 第一条：各成员仓 <子仓>-runs/ 独立成立，list 各见各的 ──

test('多仓工作区 list：各成员仓 <子仓>-runs/ 独立推导、归属各自反推、互不见对方现场（FR-3 集成场景 13）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——多仓集成测试不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const { ws, rootRepo, alpha, beta } = makeMultiRepoWorkspace();
  try {
    // Given：两成员仓各按使用路径建现场（alpha = dev-execute 形态、beta = 手动 adhoc 形态）
    const alphaRuns = runsDirOf(alpha);
    const betaRuns = runsDirOf(beta);
    const alphaSite = addWorktree(alpha, '20261205-f264-run', 'run/20261205-f264');
    const betaSite = addWorktree(beta, 'adhoc-fix-header', 'adhoc/fix-header');
    assert.notEqual(alphaRuns, betaRuns, '两成员仓约定目录不得同径');
    assert.ok(fs.existsSync(alphaRuns) && fs.existsSync(betaRuns), '各成员仓 <子仓>-runs/ 须独立成立');

    // When：在成员仓 alpha 内跑 list
    const alphaList = runCheck(alpha, ['worktree', 'list']);
    // Then：exit 0；表头约定目录 = alpha 自己的 <子仓>-runs/（toplevel 推导不漂到根仓）
    assert.equal(alphaList.status, 0, `成员仓 list 应只读放行\n输出全文：\n${alphaList.out}`);
    const alphaHeader = lineOf(alphaList.out, '约定目录', 'alpha 表头');
    assert.ok(
      alphaHeader.includes(`约定目录 ${alphaRuns}；基准分支 main`),
      `alpha 表头约定目录须为 ${alphaRuns}\n表头：${alphaHeader}`,
    );
    // Then：alpha 现场按行标出（run/ 前缀反推 dev-execute）
    const alphaLine = lineOf(alphaList.out, alphaSite, 'alpha 现场');
    assert.ok(alphaLine.startsWith('[现场] '), `alpha 现场行应带 [现场] 标\n行：${alphaLine}`);
    assert.ok(alphaLine.includes('分支=run/20261205-f264'), `alpha 现场分支列缺失\n行：${alphaLine}`);
    assert.ok(alphaLine.includes('归属=dev-execute'), `run/ 前缀归属未反推 dev-execute\n行：${alphaLine}`);
    // Then：互不见对方现场——alpha 输出零 beta 痕迹
    assert.ok(!alphaList.out.includes(betaSite), `alpha list 不得出现 beta 现场 ${betaSite}\n输出全文：\n${alphaList.out}`);
    assert.ok(
      !alphaList.out.includes('member-beta-runs'),
      `alpha list 不得出现 beta 约定目录\n输出全文：\n${alphaList.out}`,
    );

    // When/Then：beta 对称成立（adhoc 前缀反推 adhoc；零 alpha 痕迹）
    const betaList = runCheck(beta, ['worktree', 'list']);
    assert.equal(betaList.status, 0, `成员仓 list 应只读放行\n输出全文：\n${betaList.out}`);
    const betaHeader = lineOf(betaList.out, '约定目录', 'beta 表头');
    assert.ok(
      betaHeader.includes(`约定目录 ${betaRuns}；基准分支 main`),
      `beta 表头约定目录须为 ${betaRuns}\n表头：${betaHeader}`,
    );
    const betaLine = lineOf(betaList.out, betaSite, 'beta 现场');
    assert.ok(betaLine.includes('分支=adhoc/fix-header'), `beta 现场分支列缺失\n行：${betaLine}`);
    assert.ok(betaLine.includes('归属=adhoc'), `adhoc/ 前缀归属未反推 adhoc\n行：${betaLine}`);
    assert.ok(!betaList.out.includes(alphaSite), `beta list 不得出现 alpha 现场 ${alphaSite}\n输出全文：\n${betaList.out}`);
    assert.ok(!betaList.out.includes('member-alpha-runs'), 'beta list 不得出现 alpha 约定目录');

    // 根仓视角零串扰：根仓的 worktree 清单只含自己，<根仓>-runs/ 未被成员操作凭空造出
    const rootList = gitRun(rootRepo, ['worktree', 'list']);
    assert.ok(!rootList.includes(alphaSite) && !rootList.includes(betaSite), '根仓 worktree list 不得含成员仓现场');
    assert.ok(!fs.existsSync(runsDirOf(rootRepo)), '根仓 <repo>-runs/ 不得被成员仓操作凭空创建');
    assert.ok(fs.existsSync(ws), '工作区根仍在（fixture 自检）');
  } finally {
    fs.rmSync(path.dirname(ws), { recursive: true, force: true });
  }
});

// ── FR-3 集成场景 13 第二条：sweep 互不串扰——一方安全集合回收不触碰另一方现场 ──

test('多仓工作区 sweep：成员仓各收各的安全集合，未合并现场留在他仓不被误删（FR-3 集成场景 13）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——多仓集成测试不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const { ws, alpha, beta } = makeMultiRepoWorkspace();
  try {
    // Given：alpha 有一个安全现场（分支已合并回本仓 main + 工作树干净），beta 有一个
    // 未合并现场（分支领先本仓 main，工作树干净）——互不串扰的最锐利形态：
    // 一方可收、一方必须留，sweep 交叉跑后两断言同时成立才算不串扰。
    const alphaSite = addWorktree(alpha, 'adhoc-done-a', 'adhoc/done-a');
    fs.writeFileSync(path.join(alphaSite, 'feature.txt'), 'done\n');
    gitRun(alphaSite, ['add', '-A']);
    gitRun(alphaSite, ['commit', '-q', '-m', 'done work']);
    gitRun(alpha, ['merge', '-q', 'adhoc/done-a']);
    const betaSite = addWorktree(beta, 'adhoc-wip-b', 'adhoc/wip-b');
    fs.writeFileSync(path.join(betaSite, 'wip.txt'), 'wip\n');
    gitRun(betaSite, ['add', '-A']);
    gitRun(betaSite, ['commit', '-q', '-m', 'wip']);

    // When：alpha 内跑 sweep
    const alphaSweep = runCheck(alpha, ['worktree', 'sweep']);
    // Then：alpha 安全现场被回收（worktree remove + 分支 -d）
    assert.equal(alphaSweep.status, 0, `alpha sweep 应 exit 0\n输出全文：\n${alphaSweep.out}`);
    const alphaLine = lineOf(alphaSweep.out, alphaSite, 'alpha 回收行');
    assert.ok(alphaLine.includes('[回收]'), `alpha 安全现场未标回收\n行：${alphaLine}`);
    assert.ok(alphaLine.includes('分支 adhoc/done-a 已删'), `alpha 分支未随现场删除标注\n行：${alphaLine}`);
    assert.ok(!fs.existsSync(alphaSite), 'alpha 安全现场目录未被移除');
    assert.ok(!gitRun(alpha, ['branch', '--list', 'adhoc/done-a']).trim(), 'alpha 分支 adhoc/done-a 未删');
    // Then：互不串扰——alpha sweep 输出零 beta 痕迹，beta 现场与分支原样在盘
    assert.ok(!alphaSweep.out.includes(betaSite), `alpha sweep 不得触碰/提及 beta 现场 ${betaSite}\n输出全文：\n${alphaSweep.out}`);
    assert.ok(fs.existsSync(betaSite), 'beta 未合并现场被 alpha sweep 误删');
    assert.ok(gitRun(beta, ['branch', '--list', 'adhoc/wip-b']).trim(), 'beta 未合并分支被误删');

    // When：beta 内跑 sweep
    const betaSweep = runCheck(beta, ['worktree', 'sweep']);
    // Then：beta 未合并现场保留并标出（E4.1 同款安全语义），exit 0
    assert.equal(betaSweep.status, 0, `beta sweep 应 exit 0\n输出全文：\n${betaSweep.out}`);
    const betaLine = lineOf(betaSweep.out, betaSite, 'beta 保留行');
    assert.ok(betaLine.includes('[保留]'), `beta 未合并现场未标保留\n行：${betaLine}`);
    assert.ok(betaLine.includes('未合并提交'), `beta 未合并信号未标注\n行：${betaLine}`);
    assert.ok(fs.existsSync(betaSite), 'beta 未合并现场被误删');
    // Then：互不串扰的反向——beta sweep 输出零 alpha 痕迹，alpha 已收现场不复活
    assert.ok(!betaSweep.out.includes(alphaSite), `beta sweep 不得提及 alpha 现场 ${alphaSite}\n输出全文：\n${betaSweep.out}`);
    assert.ok(!fs.existsSync(alphaSite), 'alpha 已回收现场在 beta sweep 后复活');
  } finally {
    fs.rmSync(path.dirname(ws), { recursive: true, force: true });
  }
});
