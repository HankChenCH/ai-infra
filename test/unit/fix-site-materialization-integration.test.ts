// fix 现场物化过门 + 并发隔离集成测试（spec 20261213-0935 实现决策 2/3 / 测试决策
// 「物化过门演练」「并发隔离演练」seam，票 20261213-4b7b）。
//
// seam：装配 .sdlc 的临时仓上 commit-msg 门外部行为（现场内 `git commit` 带
// `[#<fix票ID段>]` 的放行面）+ git 双现场隔离面（worktree add / commit / log /
// status 的真实组合）。集成形态 = 真实协作者组合：git 真跑（worktree add / commit）
// × check.sh 票 worktree 正源副本（commit-msg 门经 hook 一行转发）× sdlc-managed
// hook 模板（generation.md 字面）；不 mock git、不 mock 门禁脚本——git 与 check.sh
// 都是被验证的真实协作者（stub-fidelity-integration 判据 1）；受控外部替身 =
// os.tmpdir() 临时仓（可重建、零污染真实仓库），取舍留票 Progress。
//
// 期望值全部来自 spec 实现决策与验收场景字面 + dev-implement/dev-fix 物化契约
// （features 单形态：物化 = 主工作区归属需求文件夹 docs/features/<needId>-<slug>/ 盘上
// 复制进现场——票 20261227-be7a 收缩后 ADR 0003 清单即门禁输入目录全集的需求文件夹
// 形态；老四目录 docs/tickets 等已随存量迁移清空移除）、现场命名 `<repo>-runs/<fix票ID段>-fix/` +
// 分支 `fix/<fix票ID段>`（实现决策 4 = worktree-lifecycle.md 命名表 fix/ 行）、
// 放行面「现场内提交带 [#<fix票ID段>] 过物化 commit-msg 门」（实现决策 2/3）、
// 拦截面「未物化对照组被 commit-msg 门拦截」（ADR 0003 背景节 fail-loud 实证
// 语义——commit-msg 门读当前工作目录盘上过程档）、隔离面「主工作区与对方现场
// 零波及、提交各在各的分支」（FR-1 验收场景第四条 need 痛点四项核销）。
//
// 门禁与 hooks 零改动：本测试是既有机制在 fix 现场场景下的实证与回归面，不是新机械
// 面的开发——写时即绿是预期形态（fixture 复刻真实装配：.gitignore 过程档四组文件
// 模式忽略 + commit-msg hook 一行转发）。
//
// git 前置门按 docs/standards/node-test-skip-gate.md：门返回 boolean + 测试体内联
// return（t.skip 只标注不截断）。共享 helper 复用 test/unit/worktree-fixture.ts
// （commit 身份值由本文件经 makeGitEnv 传入——共享点收敛机制、参数化数据）。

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
  makeGitEnv,
  makeGitRun,
  runCheck,
} from './worktree-fixture.ts';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LIVE_CHECK = path.join(packageRoot, '.sdlc', 'check.sh');

/** commit 身份值由本文件传入（共享 helper 不硬编码身份；先例：73c7 演练段 GIT_ENV）。 */
const GIT_ENV = makeGitEnv({ name: 'fix-4b7b', email: 'fix-4b7b@example.com' });
const gitRun = makeGitRun(GIT_ENV);

/** 物化源 = 归属需求文件夹（features 单形态；ADR 0003 裁决 1 收编的需求文件夹形态）。 */
const NEED_FOLDER = 'docs/features/20261213-455d-fix-session-worktree-isolation';

/** .gitignore 过程档段（仓库根 .gitignore 四组文件模式同款语义——过程档不进 git）。 */
const GITIGNORE_PROCESS = 'docs/features/*/ticket-*.md\ndocs/features/*/review-*.md\ndocs/features/*/overview-*.md\ndocs/features/*/acceptance-*.md\n';

/** commit-msg hook 一行转发模板（setup-workspace references/generation.md 字面，
 * sdlc-managed 标记保留；git worktree 共享主仓 hooks——装一次全现场生效）。 */
const COMMIT_MSG_HOOK = [
  '#!/bin/sh',
  '# sdlc-managed: forward to .sdlc/check.sh（由 setup-workspace 安装，重装会覆盖本文件）',
  'exec "$(git rev-parse --show-toplevel)/.sdlc/check.sh" commit-msg "$@"',
  '',
].join('\n');

interface FixFixture {
  ws: string;
  proj: string;
  runs: string;
}

/** 临时仓 fixture：真实 git 仓 + 票 worktree 正源 check.sh 装配 + .gitignore 过程档
 * 四目录 + commit-msg hook 一行转发，主树干净。mkdtemp 后立即 realpathSync 归一
 * （macOS /var ↔ /private/var symlink——先例：73c7 演练段）。 */
function makeFixFixture(): FixFixture {
  const ws = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'fix-4b7b-')));
  const proj = path.join(ws, 'proj');
  spawnSync('git', ['init', '-q', '-b', 'main', 'proj'], { cwd: ws, encoding: 'utf8', env: GIT_ENV });
  fs.writeFileSync(path.join(proj, 'README.md'), '# proj\n');
  fs.writeFileSync(path.join(proj, '.gitignore'), GITIGNORE_PROCESS);
  const sdlc = path.join(proj, '.sdlc');
  fs.mkdirSync(sdlc, { recursive: true });
  fs.copyFileSync(LIVE_CHECK, path.join(sdlc, 'check.sh'));
  fs.writeFileSync(path.join(sdlc, 'config.sh'), FIXTURE_CONFIG_SH);
  gitRun(proj, ['add', '-A']);
  gitRun(proj, ['commit', '-q', '-m', 'init']);
  // hook 装在 init 提交之后（真实时序：接入时装 hook，工作在其后；装在前面会把
  // 首提交一并拦下——hook 对 init 同样生效的实证形态）
  fs.writeFileSync(path.join(proj, '.git', 'hooks', 'commit-msg'), COMMIT_MSG_HOOK);
  fs.chmodSync(path.join(proj, '.git', 'hooks', 'commit-msg'), 0o755);
  return { ws, proj, runs: path.join(path.dirname(proj), 'proj-runs') };
}

/** 主工作区写一张 in-progress 的 fix 票（features 形态模式表名，NN = 文件夹内同族序号，
 * frontmatter 独立来源；同文件夹多票序号必须互异——模式表 NN 是唯一性载体）。 */
function writeFixTicket(proj: string, ticketId: string, seq: string): string {
  const rel = path.join(...NEED_FOLDER.split('/'), `ticket-${seq}-fix-header.md`);
  fs.mkdirSync(path.dirname(path.join(proj, rel)), { recursive: true });
  fs.writeFileSync(
    path.join(proj, rel),
    `---\nid: ${ticketId}\ntype: fix\nspec: 20261213-0935\nstatus: in-progress\ncreated: 2026-12-13\n---\n# ${ticketId}: 演练票（fixture 独立构造，非实现推导）\n`,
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

/** 物化需求文件夹：主工作区盘上复制进现场，文件夹不存在则跳过（ADR 0003 裁决 1 的
 * features 形态——清单 = 门禁输入目录全集的需求文件夹收口）。 */
function materialize(proj: string, site: string): void {
  const src = path.join(proj, ...NEED_FOLDER.split('/'));
  const dst = path.join(site, ...NEED_FOLDER.split('/'));
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.cpSync(src, dst, { recursive: true });
}

// ── 物化过门演练（放行组）：物化后现场内提交带 [#<fix票ID段>] 过 commit-msg 门 ──

test('物化后现场内提交带 [#<fix票ID段>] 放行、提交落 fix/ 分支，物化副本 untracked（FR-1 物化过门）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——fix 现场物化过门演练不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const ticketId = '20261213-c0de';
  const { ws, proj, runs } = makeFixFixture();
  try {
    // Given：主工作区 fix 票翻 in-progress（需求文件夹在盘）→ 建现场 → 物化
    writeFixTicket(proj, ticketId, '01');
    fs.writeFileSync(
      path.join(proj, ...NEED_FOLDER.split('/'), 'review-01.md'),
      '# 评审占位（文件夹内其他过程档与票同文件夹物化）\n',
    );
    const site = addFixWorktree(proj, runs, ticketId);
    materialize(proj, site);
    // 命名同构核对（FR-2：目录名与分支名机械互推）——期望值钉真实 git 状态：
    // 实际 HEAD 分支由 symbolic-ref 读出（期望 = 分册命名规则字面 fix/<票ID段>），
    // 再按同构规则互推目录基名与实际现场路径比对（两侧均 git 实况，消除
    // 「同由 ticketId 常量经同一模板推出」的自证循环——评审 20261213 标准轴建议 2）
    const headBranch = gitRun(site, ['symbolic-ref', '--short', 'HEAD']).trim();
    assert.equal(headBranch, `fix/${ticketId}`, `现场 HEAD 须在 fix/<票ID段> 分支，实际：${headBranch}`);
    assert.equal(
      headBranch.split('/')[1] + '-fix',
      path.basename(site),
      `分支第二段 ↔ 目录基名须机械互推（翻转形同构）：分支 ${headBranch} vs 目录 ${path.basename(site)}`,
    );
    // 物化面核对：需求文件夹副本在盘；副本被 .gitignore 四组模式忽略（untracked 语义——git status 干净）
    assert.ok(fs.existsSync(path.join(site, ...NEED_FOLDER.split('/'))), `现场须已物化 ${NEED_FOLDER}`);
    assert.ok(
      fs.existsSync(path.join(site, ...NEED_FOLDER.split('/'), 'ticket-01-fix-header.md')),
      '现场物化副本须含 fix 票文件',
    );
    assert.ok(
      fs.existsSync(path.join(site, ...NEED_FOLDER.split('/'), 'review-01.md')),
      '现场物化副本须含文件夹内其余过程档',
    );
    assert.equal(
      gitRun(site, ['status', '--porcelain']).trim(),
      '',
      `物化副本须 untracked 不进 git 状态面（.gitignore 忽略形态），实际：\n${gitRun(site, ['status', '--porcelain'])}`,
    );
    // When：现场目录内改码 + 提交（hook 经一行转发调现场内 check.sh，读现场物化副本）
    fs.writeFileSync(path.join(site, 'fix.txt'), 'fixed\n');
    gitRun(site, ['add', '-A']);
    gitRun(site, ['commit', '-q', '-m', `[#${ticketId}] 修复 fix.txt 缺失`]);
    // Then：提交落 fix/ 分支；主工作区 main 分支零混入
    const siteLog = gitRun(site, ['log', `fix/${ticketId}`, '--format=%s']);
    assert.ok(
      siteLog.includes(`[#${ticketId}] 修复 fix.txt 缺失`),
      `fix/ 分支须含现场提交，实际：\n${siteLog}`,
    );
    assert.ok(
      fs.existsSync(path.join(site, 'fix.txt')),
      '提交内容须落现场工作树',
    );
    const mainLog = gitRun(proj, ['log', 'main', '--format=%s']);
    assert.ok(!mainLog.includes(`[#${ticketId}]`), '主工作区 main 不得混入现场提交');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

// ── 物化过门演练（未物化对照组）：commit-msg 门 fail-loud 拦截（ADR 0003 语义回归）──

test('未物化对照组：现场内提交被 commit-msg 门拦截并点名工单不存在，提交不产生（fail-loud）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——未物化对照组演练不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const ticketId = '20261213-dead';
  const { ws, proj, runs } = makeFixFixture();
  try {
    // Given：主工作区票在盘（in-progress）但现场未物化——需求文件夹不在现场
    writeFixTicket(proj, ticketId, '01');
    const site = addFixWorktree(proj, runs, ticketId);
    assert.ok(!fs.existsSync(path.join(site, ...NEED_FOLDER.split('/'))), '对照组前置：现场未物化');
    // When：现场内提交（hook 调现场内 check.sh——现场无物化文件夹可读）
    fs.writeFileSync(path.join(site, 'fix.txt'), 'fixed\n');
    gitRun(site, ['add', '-A']);
    const res = spawnSync('git', ['commit', '-m', `[#${ticketId}] 修复 fix.txt 缺失`], {
      cwd: site,
      encoding: 'utf8',
      env: GIT_ENV,
    });
    // Then：拦截（非零退出）+ 拦截信息点名工单不存在 + 提交未产生
    assert.notEqual(res.status, 0, `未物化现场的提交应被 commit-msg hook 拦截，实际 exit ${res.status}`);
    const gateOut = `${res.stdout}${res.stderr}`;
    assert.ok(
      gateOut.includes(`提交引用的工单 ${ticketId} 不存在`),
      `拦截信息须点名工单不存在（fail-loud 可定位），实际输出：\n${gateOut}`,
    );
    const siteLog = gitRun(site, ['log', `fix/${ticketId}`, '--format=%s']);
    assert.ok(!siteLog.includes(`[#${ticketId}]`), '拦截后不得产生提交');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});

// ── 并发隔离演练（双现场 fixture）：各自提交各自过门，主工作区与对方现场零波及 ──

test('并发隔离：双 fix 现场各自提交各自过门，主工作区与对方现场零波及、提交各在各的分支（FR-1 痛点四项核销）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——双现场并发隔离演练不可跑，集成实证缺失须补环境后重跑');
    return;
  }
  const ticketA = '20261213-c0de';
  const ticketB = '20261213-beef';
  const { ws, proj, runs } = makeFixFixture();
  try {
    // Given：两张 fix 票各翻 in-progress，双现场各自建场各自物化（真实并发形态）
    writeFixTicket(proj, ticketA, '01');
    writeFixTicket(proj, ticketB, '02');
    const siteA = addFixWorktree(proj, runs, ticketA);
    const siteB = addFixWorktree(proj, runs, ticketB);
    materialize(proj, siteA);
    materialize(proj, siteB);
    // When：两现场各自改码、各自提交（各自过各自的 commit-msg 门——hook 各自读
    // 各自现场的物化副本）；并各在各自现场内显式跑一次门禁命令
    fs.writeFileSync(path.join(siteA, 'feature-a.txt'), 'a\n');
    gitRun(siteA, ['add', '-A']);
    gitRun(siteA, ['commit', '-q', '-m', `[#${ticketA}] A 现场修复`]);
    fs.writeFileSync(path.join(siteB, 'feature-b.txt'), 'b\n');
    gitRun(siteB, ['add', '-A']);
    gitRun(siteB, ['commit', '-q', '-m', `[#${ticketB}] B 现场修复`]);
    const msgA = path.join(ws, 'msg-a.txt');
    fs.writeFileSync(msgA, `[#${ticketA}] A 现场修复\n`);
    const gateA = runCheck(siteA, ['commit-msg', msgA]);
    assert.equal(gateA.status, 0, `A 现场内门禁须通过\n输出：\n${gateA.out}`);
    const msgB = path.join(ws, 'msg-b.txt');
    fs.writeFileSync(msgB, `[#${ticketB}] B 现场修复\n`);
    const gateB = runCheck(siteB, ['commit-msg', msgB]);
    assert.equal(gateB.status, 0, `B 现场内门禁须通过\n输出：\n${gateB.out}`);
    // Then：提交各在各的分支——A 提交只在 fix/A、B 提交只在 fix/B
    const logA = gitRun(siteA, ['log', `fix/${ticketA}`, '--format=%s']);
    const logB = gitRun(siteB, ['log', `fix/${ticketB}`, '--format=%s']);
    assert.ok(logA.includes(`[#${ticketA}]`) && !logA.includes(`[#${ticketB}]`), `A 分支须只含 A 提交\n${logA}`);
    assert.ok(logB.includes(`[#${ticketB}]`) && !logB.includes(`[#${ticketA}]`), `B 分支须只含 B 提交\n${logB}`);
    // Then：主工作区零波及——main 工作树无两现场改动文件、git 状态干净、分支零混入
    assert.ok(!fs.existsSync(path.join(proj, 'feature-a.txt')), '主工作区不得出现 A 现场改动文件');
    assert.ok(!fs.existsSync(path.join(proj, 'feature-b.txt')), '主工作区不得出现 B 现场改动文件');
    assert.equal(
      gitRun(proj, ['status', '--porcelain']).trim(),
      '',
      '主工作区 git 状态须干净（零改动）',
    );
    const mainLog = gitRun(proj, ['log', 'main', '--format=%s']);
    assert.ok(!mainLog.includes(`[#${ticketA}]`) && !mainLog.includes(`[#${ticketB}]`), 'main 不得混入任一现场提交');
    // Then：对方现场零波及——A 现场无 B 的改动文件且状态干净，反之亦然
    assert.ok(!fs.existsSync(path.join(siteA, 'feature-b.txt')), 'A 现场不得出现 B 现场改动文件');
    assert.ok(!fs.existsSync(path.join(siteB, 'feature-a.txt')), 'B 现场不得出现 A 现场改动文件');
    assert.equal(gitRun(siteA, ['status', '--porcelain']).trim(), '', 'A 现场 git 状态须干净');
    assert.equal(gitRun(siteB, ['status', '--porcelain']).trim(), '', 'B 现场 git 状态须干净');
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
});
