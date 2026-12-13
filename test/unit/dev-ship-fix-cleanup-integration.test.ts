// fix 票合并后清现场三步收口 fixture 演练（spec 20261213-0935 实现决策 5 / 测试决策
// 「清理门 fixture 演练」seam，票 20261213-2580）。
//
// seam：临时仓上三步收口的机械底座——盘上文件同步（评审报告回主工作区）、盘上
// frontmatter 翻转（票置 done）、git 真实组合（worktree remove / branch -d / prune
// 的放行面与拒删面）。dev-ship 是技能条文不是脚本：条文面（三步顺序、清理门、
// -D/--force 禁令）由 dev-ship-fix-cleanup.test.ts 静态锚承载；本文件验证条文所依赖
// 的机械事实与合并后终态（FR-5 验收场景第一、三、四条的机械承载）。不 mock git——
// git 是被验证的真实协作者（stub-fidelity-integration 判据 1）；受控外部替身 =
// os.tmpdir() 临时仓（可重建、零污染真实仓库），取舍留票 Progress。
//
// 期望值全部来自 spec 验收场景 FR-5 字面：合并后「评审报告同步回主工作区、主工作区
// 票置 done（无豁免通道提交）、现场按先 remove 后 -d 清理，`git worktree list` 与
// 目录均无该现场痕迹」（场景一）、「现场分支未合并或有未提交改动，git 拒删即停
// 问人，`-D` 与 `--force` 未出现在任何机械路径」（场景三）——拒删面 = 拒删即停后
// 现场与工作零损失（不安全态下 git 机械底座不破坏任何东西）。「验收未 passed 或
// 合并未执行不清理」的条文门本身归静态锚，本文件的机械态对应物 = 分支未合并 /
// 现场有未提交改动（seam 分界见各演练 Given 注释）。
//
// 写时即绿是预期形态（fixture 复刻真实 git 语义，先例：fix-site-materialization-
// integration.test.ts「门禁与 hooks 零改动」同款声明）——本文件是既有 git 机制在
// fix 清现场场景下的实证与回归面，不是新机械面的开发。
//
// git 前置门按 docs/standards/node-test-skip-gate.md：门返回 boolean + 测试体内联
// return（t.skip 只标注不截断）。共享 helper 复用 test/unit/worktree-fixture.ts。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gitAvailable, makeGitEnv, makeGitRun } from './worktree-fixture.ts';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** commit 身份值由本文件传入（共享 helper 不硬编码身份；先例：4b7b 演练段 GIT_ENV）。 */
const GIT_ENV = makeGitEnv({ name: 'ship-2580', email: 'ship-2580@example.com' });
const gitRun = makeGitRun(GIT_ENV);

const TODAY = '2026-12-13';

/** .gitignore 过程档段（ADR 0002 真实装配形态：过程档 gitignore 化——现场物化副本与
 * 评审报告在 docs/reviews 等过程目录内，对 git「干净」，`worktree remove` 无需强制
 * 旗标即可放行；先例：fix-site-materialization-integration.test.ts GITIGNORE_PROCESS）。 */
const GITIGNORE_PROCESS = 'docs/tickets/\ndocs/reviews/\ndocs/acceptance/\ndocs/overviews/\n';

interface CleanupFixture {
  ws: string;
  proj: string;
  runs: string;
}

/** 临时仓 fixture：真实 git 仓（main 分支）+ runs 目录。mkdtemp 后立即 realpathSync
 * 归一（macOS /var ↔ /private/var symlink——先例：4b7b 演练段）。 */
function makeCleanupFixture(): CleanupFixture {
  const ws = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ship-2580-')));
  const proj = path.join(ws, 'proj');
  spawnSync('git', ['init', '-q', '-b', 'main', 'proj'], { cwd: ws, encoding: 'utf8', env: GIT_ENV });
  fs.writeFileSync(path.join(proj, 'README.md'), '# proj\n');
  fs.writeFileSync(path.join(proj, '.gitignore'), GITIGNORE_PROCESS);
  gitRun(proj, ['add', '-A']);
  gitRun(proj, ['commit', '-q', '-m', 'init']);
  return { ws, proj, runs: path.join(path.dirname(proj), 'proj-runs') };
}

/** 主工作区写一张 in-progress 的 fix 票（frontmatter 独立来源，非实现推导）。 */
function writeFixTicket(proj: string, ticketId: string): string {
  const rel = path.join('docs', 'tickets', `${ticketId}-fix-header.md`);
  fs.mkdirSync(path.dirname(path.join(proj, rel)), { recursive: true });
  fs.writeFileSync(
    path.join(proj, rel),
    `---\nid: ${ticketId}\ntype: fix\nspec: 20261213-0935\nstatus: in-progress\ncreated: ${TODAY}\n---\n# ${ticketId}: 演练票（fixture 独立构造）\n`,
  );
  return rel;
}

/** 按分册命名建 fix 现场：`<repo>-runs/<fix票ID段>-fix/` + 分支 `fix/<fix票ID段>`
 * （worktree-lifecycle.md 命名表 fix/ 行字面，目录名分支名同构）。 */
function addFixWorktree(proj: string, runs: string, ticketId: string): string {
  const site = path.join(runs, `${ticketId}-fix`);
  fs.mkdirSync(runs, { recursive: true });
  gitRun(proj, ['worktree', 'add', site, '-b', `fix/${ticketId}`]);
  return site;
}

/** 现场内修复提交（fix 工作的真实承载：提交在 fix/ 分支上）。 */
function commitFixWork(site: string, ticketId: string): string {
  const fixFile = path.join(site, 'fix.txt');
  fs.writeFileSync(fixFile, 'fixed\n');
  gitRun(site, ['add', '-A']);
  gitRun(site, ['commit', '-q', '-m', `[#${ticketId}] 修复 fix.txt 缺失`]);
  return fixFile;
}

/** 现场内评审报告（spec 决策 2：dev-review 在现场内跑，报告落现场的 reviews 目录）。 */
function writeReviewReport(site: string, ticketId: string): string {
  const rel = path.join('docs', 'reviews', `${ticketId}-review.md`);
  fs.mkdirSync(path.dirname(path.join(site, rel)), { recursive: true });
  fs.writeFileSync(
    path.join(site, rel),
    `---\nid: ${ticketId}-review\nstatus: approved\nbranch: fix/${ticketId}\ncreated: ${TODAY}\n---\n# 评审 approved（fixture 独立构造）\n`,
  );
  return rel;
}

// ── 演练一：合并后三步收口终态（FR-5 场景一 / 工单验收标准 2）──

test('合并后三步收口：评审报告回主工作区 reviews 可见、票 frontmatter done、worktree list 与目录均无现场痕迹', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——清现场三步收口演练不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const ticketId = '20261213-c0de';
  const { ws, proj, runs } = makeCleanupFixture();
  try {
    // Given：fix 票 in-progress → 现场 → 修复提交 → 评审报告落现场 reviews；
    // 合并已执行（主工作区 merge fix/ 分支——dev-ship §4.2 单向门之后的机械态）。
    // 验收 passed 前置由条文门承载（静态锚），此处 Given 注释声明其成立。
    const ticketRel = writeFixTicket(proj, ticketId);
    const site = addFixWorktree(proj, runs, ticketId);
    commitFixWork(site, ticketId);
    const reviewRel = writeReviewReport(site, ticketId);
    gitRun(proj, ['merge', '--no-ff', '-m', `Merge branch 'fix/${ticketId}'`, `fix/${ticketId}`]);
    // 前置核对：评审报告此刻只在现场（待同步）；票还是 in-progress；报告内容快照
    // （现场稍后被清，期望值先取独立来源）
    assert.ok(fs.existsSync(path.join(site, reviewRel)), '前置：评审报告在现场 reviews 目录');
    assert.ok(!fs.existsSync(path.join(proj, reviewRel)), '前置：主工作区尚无评审报告');
    const reportSnapshot = fs.readFileSync(path.join(site, reviewRel), 'utf8');

    // When（§4.4 三步，顺序固定）：
    // ① 同步评审报告回主工作区 docs/reviews/（先于任何现场删除）
    fs.mkdirSync(path.dirname(path.join(proj, reviewRel)), { recursive: true });
    fs.cpSync(path.join(site, reviewRel), path.join(proj, reviewRel));
    // ② 主工作区票置 done（盘上落盘，不走豁免通道提交）
    const ticketPath = path.join(proj, ticketRel);
    const flipped = fs
      .readFileSync(ticketPath, 'utf8')
      .replace('status: in-progress', `status: done\ndone: ${TODAY}`);
    fs.writeFileSync(ticketPath, flipped);
    // ③ 清现场：先 remove 后 -d（已合并放行），prune 兜底，末现场清完目录空移除目录
    gitRun(proj, ['worktree', 'remove', site]);
    gitRun(proj, ['branch', '-d', `fix/${ticketId}`]);
    gitRun(proj, ['worktree', 'prune']);
    assert.equal(fs.readdirSync(runs).length, 0, '末一个现场清完：runs 目录应为空');
    fs.rmSync(runs, { recursive: true });

    // Then：评审报告在主工作区 reviews 目录可见（与清理前现场报告快照同文）
    const synced = fs.readFileSync(path.join(proj, reviewRel), 'utf8');
    assert.ok(
      synced.includes('status: approved') && synced === reportSnapshot,
      '主工作区评审报告须可见且与现场报告同文',
    );
    // Then：主工作区票 frontmatter done（独立读取断言，非实现推导）
    const ticketText = fs.readFileSync(ticketPath, 'utf8');
    assert.ok(ticketText.includes('status: done'), '主工作区票 frontmatter 须 status: done');
    assert.ok(ticketText.includes(`done: ${TODAY}`), '主工作区票须追加 done 日期');
    assert.ok(!ticketText.includes('status: in-progress'), 'in-progress 须已翻转');
    // Then：git worktree list 与目录均无该现场痕迹
    const wtList = gitRun(proj, ['worktree', 'list']);
    assert.ok(
      !wtList.includes(`${ticketId}-fix`) && !wtList.includes(`fix/${ticketId}`),
      `worktree list 须无现场痕迹，实际：\n${wtList}`,
    );
    assert.ok(!fs.existsSync(site), '现场目录须已移除');
    assert.ok(!fs.existsSync(runs), '末现场清完目录空：runs 目录须移除');
    // Then：分支已删（rev-parse 独立核对）；合并事实在主分支日志可查
    const branchProbe = spawnSync('git', ['rev-parse', '--verify', `refs/heads/fix/${ticketId}`], {
      cwd: proj, encoding: 'utf8', env: GIT_ENV,
    });
    assert.notEqual(branchProbe.status, 0, `fix/ 分支须已删除，实际 rev-parse exit ${branchProbe.status}`);
    const mainLog = gitRun(proj, ['log', 'main', '--format=%s']);
    assert.ok(mainLog.includes(`Merge branch 'fix/${ticketId}'`), '主分支须含合并提交（合并已执行证据）');
    assert.ok(mainLog.includes(`[#${ticketId}]`), '修复提交须经合并进入主分支');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

// ── 演练二：清理门机械底座——现场有未提交改动时 worktree remove 拒删、现场零损失
// （FR-5 场景三前半 / 工单验收标准 4；门条件「验收未 passed 或合并未执行不清理」的
// 条文面归静态锚，此处机械态 = 不安全现场，git 拒删即停、现场保留）──

test('现场有未提交改动时 worktree remove 拒删：目录与改动原样保留、worktree list 仍可见', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——未提交改动拒删演练不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const ticketId = '20261213-beef';
  const { ws, proj, runs } = makeCleanupFixture();
  try {
    // Given：现场有修复提交 + 一处未提交改动（改已跟踪文件不提交）；分支未合并、
    // 验收未 passed（不安全态——清理门条件不成立）
    writeFixTicket(proj, ticketId);
    const site = addFixWorktree(proj, runs, ticketId);
    const fixFile = commitFixWork(site, ticketId);
    fs.writeFileSync(fixFile, 'rework in progress\n');
    // When：清理机械路径第一步（不带任何强制旗标）
    const remove = spawnSync('git', ['worktree', 'remove', site], {
      cwd: proj, encoding: 'utf8', env: GIT_ENV,
    });
    // Then：git 拒删（非零退出）——拒删即停，现场原样保留供返工
    assert.notEqual(
      remove.status,
      0,
      `现场有未提交改动时 worktree remove 须拒删，实际 exit ${remove.status}`,
    );
    assert.ok(fs.existsSync(site), '拒删后现场目录须保留');
    assert.equal(
      fs.readFileSync(fixFile, 'utf8'),
      'rework in progress\n',
      '未提交改动须原样保留（零损失）',
    );
    const wtList = gitRun(proj, ['worktree', 'list']);
    assert.ok(wtList.includes(`${ticketId}-fix`), '拒删后 worktree list 须仍可见现场');
    const branchProbe = spawnSync('git', ['rev-parse', '--verify', `refs/heads/fix/${ticketId}`], {
      cwd: proj, encoding: 'utf8', env: GIT_ENV,
    });
    assert.equal(branchProbe.status, 0, '拒删即停：分支不得被删');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

// ── 演练三：拒删门——分支未合并时 branch -d 拒删停问人、分支与工作零损失
// （FR-5 场景三后半 / 工单验收标准 4；-D/--force 不出现在机械路径 = 拒删被尊重，
// 条文面归静态锚）──

test('分支未合并时 branch -d 拒删：分支保留、修复提交零损失（拒删即停问人）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——未合并分支拒删演练不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const ticketId = '20261213-face';
  const { ws, proj, runs } = makeCleanupFixture();
  try {
    // Given：现场干净（全部已提交）但分支未合并（合并未执行——清理门条件不成立）。
    // 未合并判据 = `merge-base --is-ancestor fix/<票> main` 非零（fix 尖端不是 main
    // 祖先；共享 init 祖先不算合并——is-ancestor 方向语义，勿用 merge-base 哈希比对）。
    writeFixTicket(proj, ticketId);
    const site = addFixWorktree(proj, runs, ticketId);
    commitFixWork(site, ticketId);
    const ancestorProbe = spawnSync(
      'git', ['merge-base', '--is-ancestor', `fix/${ticketId}`, 'main'],
      { cwd: proj, encoding: 'utf8', env: GIT_ENV },
    );
    assert.notEqual(ancestorProbe.status, 0, '前置：分支须未合并进 main（fix 尖端非 main 祖先）');
    // When：现场移除成功（干净）后删分支（不带 -D——机械路径无强制旗标）
    gitRun(proj, ['worktree', 'remove', site]);
    const del = spawnSync('git', ['branch', '-d', `fix/${ticketId}`], {
      cwd: proj, encoding: 'utf8', env: GIT_ENV,
    });
    // Then：git 拒删（非零退出）——未合并分支不可安全回收，停问人
    assert.notEqual(del.status, 0, `未合并分支 branch -d 须拒删，实际 exit ${del.status}`);
    const branchProbe = spawnSync('git', ['rev-parse', '--verify', `refs/heads/fix/${ticketId}`], {
      cwd: proj, encoding: 'utf8', env: GIT_ENV,
    });
    assert.equal(branchProbe.status, 0, '拒删后分支须保留');
    const branchLog = gitRun(proj, ['log', `fix/${ticketId}`, '--format=%s']);
    assert.ok(branchLog.includes(`[#${ticketId}]`), '修复提交须零损失留在分支上');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

// ── 演练四：顺序门——worktree 占用分支时 branch -d 先行被拒（4410 U4：顺序不能反；
// 分支已合并仍拒 = 拒因是占用而非合并状态，隔离两种拒因）──

test('worktree 占用分支时 branch -d 先行被拒：已合并分支同样拒删，顺序不能反', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——顺序门演练不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const ticketId = '20261213-d00d';
  const { ws, proj, runs } = makeCleanupFixture();
  try {
    // Given：现场在盘，分支已合并（占位拒因与合并状态隔离）
    writeFixTicket(proj, ticketId);
    const site = addFixWorktree(proj, runs, ticketId);
    commitFixWork(site, ticketId);
    gitRun(proj, ['merge', '--no-ff', '-m', `Merge branch 'fix/${ticketId}'`, `fix/${ticketId}`]);
    // When：顺序颠倒——先 branch -d（worktree 仍占用该分支）
    const del = spawnSync('git', ['branch', '-d', `fix/${ticketId}`], {
      cwd: proj, encoding: 'utf8', env: GIT_ENV,
    });
    // Then：git 拒删（非零退出）——分支被 worktree 占用，先 remove 后 -d 顺序不能反
    assert.notEqual(del.status, 0, `worktree 占用分支时 branch -d 须拒删，实际 exit ${del.status}`);
    const branchProbe = spawnSync('git', ['rev-parse', '--verify', `refs/heads/fix/${ticketId}`], {
      cwd: proj, encoding: 'utf8', env: GIT_ENV,
    });
    assert.equal(branchProbe.status, 0, '拒删后分支须保留');
    assert.ok(fs.existsSync(site), '拒删后现场须保留');
    const wtList = gitRun(proj, ['worktree', 'list']);
    assert.ok(wtList.includes(`${ticketId}-fix`), '拒删后现场仍须在 worktree list');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});
