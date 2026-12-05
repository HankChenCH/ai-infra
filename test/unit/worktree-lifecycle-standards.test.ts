// worktree 全生命周期约定分册静态锚断言（spec 20261205-f264 实现决策 1 / 测试决策
// 「条文挂链」seam，票 20261205-73c7）。
//
// 守护边界（哪些文件哪些句受守护）——被守护文件 docs/standards/worktree-lifecycle.md
// 一份，正向锚 = spec 验收场景与实现决策、need 场景节 U1–U5 用例句与异常句（含
// E1.1 / E1.2 / E4.1 / E4.2 / E5.1 / E5.2）、need FR 条目与拍板句、蓝图主册共享术语节
// 「worktree 全生命周期约定」词条、工单验收标准（期望值独立来源，非实现推导），
// 受守护文本再变时本测试与文档同批改：
// - 位置规则句（FR-1：`<repo>-runs/` 与仓库根平级、toplevel 推导、不落子目录内——E1.2）、
//   命名规则句（FR-2：前缀分段 + 目录名与分支名同构 + 可反推归属）、四步流程句
//   （FR-4：建 / 用 / 清 / 扫）、清步安全句（E4.1 / E4.2：拒删即停问人、`-D` 与
//   `--force` 不进任何机械路径——E4 拍板禁令）、撞名拦截句（E1.1：建前 list 查重、列出现有现场供选
//   复用 / 换名 / 清扫、不静默覆盖）、白名单安全集合句（E5.1：分支已合并 + 无未提交
//   改动 + 悬空元数据；其余一律列出不动由人逐个决定；零误删优先）、野位句
//   （E5.2：野位 worktree 不在 <repo>-runs/、迁移至合规位）。
// - 条文命令锚（FR-1/FR-2 临时仓演练所依赖的可执行步骤字面）：toplevel 推导、
//   worktree add / list / remove / prune、branch -d 及先 worktree 后 branch 顺序句
//   （need U4 字面）——这些命令序列从分册条文消失时，按条文执行的会话无从下手，
//   本组锚即红。
// - 管形态不管时机句（need D6 / spec 实现决策 6：dev-quick-implement 显式实例声明）与
//   run-mechanics 交叉引用句（spec 实现决策 4：分册交叉引用其为 `run/` 实例）。
//
// 比对形态：正向 = 去空白后字面 includes（受守护 Markdown 有硬折行，全文与锚词两侧
// 同规去空白——docs/standards/static-anchor-guard.md 纪律 7；手法先例：
// blueprint-wiring-static-guard.test.ts）。分册无修订记录结构，正负向都打全文
// （static-anchor-guard.md 纪律 3）。本测试无负向锚。红证义务
// （static-anchor-guard.md 纪律 5）：独占字面锚逐处删除须红；存在性锚（清单见下段
// 守护局限）删单处不红、全删才红，红证证据记票 Progress。
//
// 守护局限（纪律 2 声明）：条文命令锚（git worktree add/list/remove/prune、branch -d、
// run/<spec-id>、adhoc/<slug>、dev-execute、手动会话、建前 list 查重、管形态不管时机）
// 与清步安全句「拒删即停问人」（E4.1 / E4.2 字面）在分册多处合法出现，钉「全文至少
// 一份在场」的存在性形态——删任一单处不红、全删才红（反向审计已逐处模拟并记录：删单处
// 仍绿的分布见票 Progress）；命令字面与「拒删即停问人」（清步条文句 + 清步命令注释各
// 一份）是条文多处引用的正当形态，非同句遮蔽。
//
// 临时仓演练测试（FR-1 ×2 / FR-2 ×2，spec 验收场景工单级）随本文件承载：spawn git
// 于 os.tmpdir() 临时仓实证条文步骤——子目录启动 + slug 命名建现场，断言落
// `<toplevel>-runs/adhoc-<slug>/`、分支 `adhoc/<slug>`、目录名分支名同构；预置同名
// 现场后按条文查重步骤中止建现场。git 前置门按
// docs/standards/node-test-skip-gate.md（返回 boolean + 测试体内联 return，非假跳过）。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (rel: string): string => fs.readFileSync(path.join(packageRoot, rel), 'utf8');

/** 折行处理：去空白后比对——硬折行不在锚词里留痕迹。 */
const squeeze = (text: string): string => text.replace(/\s/g, '');

/** 正向：读取面含每个锚词；缺失时逐条点名读取面与锚词。 */
function assertAnchored(text: string, label: string, anchors: readonly string[]): void {
  const missing = anchors.filter((anchor) => !squeeze(text).includes(squeeze(anchor)));
  assert.deepEqual(
    missing,
    [],
    `锚词缺失——worktree 约定分册回退或措辞漂移：${missing.map((m) => `${label} 缺「${m}」`).join('；')}`,
  );
}

const handbookRel = path.join('docs', 'standards', 'worktree-lifecycle.md');
const handbookLabel = 'docs/standards/worktree-lifecycle.md';

test('分册存在且可读（文件缺失即红——约定条文是本票的第一交付物）', () => {
  const handbook = read(handbookRel);
  assert.ok(squeeze(handbook).length > 0, `${handbookLabel} 为空`);
});

test('分册位置规则句在场：凡建 worktree 必落仓库同级 <repo>-runs/、toplevel 推导、不落子目录内（FR-1 / E1.2）', () => {
  assertAnchored(read(handbookRel), handbookLabel, [
    // 蓝图主册共享术语节「worktree 全生命周期约定」词条字面（FR-1 规则本体）
    '凡建 git worktree 必落仓库同级 `<repo>-runs/` 目录',
    // spec 实现决策 5 字面：与仓库目录平级
    '与仓库目录平级',
    // need E1.2 字面：子目录启动机械自兜
    '仓库根按 `git rev-parse --show-toplevel` 推导',
    // spec FR-1 验收场景第二条字面：现场落仓库同级、不落子目录内
    '现场落仓库同级，不落子目录内',
    // need U1 前置字面：<repo>-runs/ 不存在则先建，机械自兜
    '不存在则先建',
  ]);
});

test('分册命名规则句在场：前缀分段（run/ adhoc/）+ 目录名与分支名同构 + 可反推归属（FR-2）', () => {
  assertAnchored(read(handbookRel), handbookLabel, [
    // spec FR-2 / 实现决策 1 字面
    '分支前缀按使用路径分段',
    '目录名与分支名同构',
    // need FR-2 字面：从名字反推归属与用途
    '从名字反推归属',
    // spec FR-2 前缀分段字面（两条使用路径各有归属标注）
    'run/<spec-id>',
    'adhoc/<slug>',
    'dev-execute',
    '手动会话',
  ]);
});

test('分册建用清扫四步流程句在场（FR-4），含建前 list 查重与撞名拦截步骤（E1.1）', () => {
  assertAnchored(read(handbookRel), handbookLabel, [
    // spec 实现决策 1 字面：四步流程
    '建 / 用 / 清 / 扫四步流程',
    // 工单验收标准字面：撞名拦截步骤（建前 list 查重）
    '建前 list 查重',
    // spec FR-2 验收场景第二条字面：拦截处置三选呈现
    '列出现有现场供选复用 / 换名 / 清扫',
    '不静默覆盖',
  ]);
});

test('分册清步安全句在场（E4.1 / E4.2 / E4 拍板）：拒删即停问人、`-D` 与 `--force` 不进任何机械路径', () => {
  assertAnchored(read(handbookRel), handbookLabel, [
    // need E4.1 / E4.2 异常句与 spec 非目标「E4 拍板禁止」句字面：强删禁令——独占
    // 字面锚，逐处删除须红（分册「机械/路径」间硬折行由 squeeze 归一，全文恰一份）
    '`-D` 与 `--force` 不进任何机械路径',
    // need E4.1 / E4.2 字面：拒删即停问人（分册两份合法在场——清步条文句 + 清步命令
    // 注释，存在性形态，见头注守护局限段）
    '拒删即停问人',
  ]);
});

test('分册白名单安全集合定义句在场（E5.1）：三要素可清、其余列出不动由人逐个决定', () => {
  assertAnchored(read(handbookRel), handbookLabel, [
    // need E5.1 字面：安全集合三要素
    '分支已合并 + 无未提交改动 + 悬空元数据',
    // need E5.1 字面：非安全项处置
    '其余一律列出不动，由人逐个决定',
    // need E5.1 字面：取舍声明
    '零误删优先',
  ]);
});

test('分册野位非法性与迁移指引句在场（E5.2）', () => {
  assertAnchored(read(handbookRel), handbookLabel, [
    // need E5.2 字面：野位定义
    '野位 worktree（不在 `<repo>-runs/`）',
    // need E5.2 字面：迁移指引
    '迁移至合规位',
  ]);
});

test('分册条文命令锚在场：四步流程的可执行步骤命令字面（FR-1/FR-2 演练依赖）', () => {
  assertAnchored(read(handbookRel), handbookLabel, [
    'git rev-parse --show-toplevel',
    'git worktree add',
    'git worktree list',
    'git worktree remove',
    'git branch -d',
    'git worktree prune',
    // need U4 字面：清理顺序（worktree 占用的分支删不动）
    '先 `git worktree remove` 后 `git branch -d`',
  ]);
});

test('分册管形态不管时机句与 dev-execute 交叉引用句在场（need D6 / spec 实现决策 4 与 6）', () => {
  assertAnchored(read(handbookRel), handbookLabel, [
    // need D6 字面：约定管形态不管时机
    '管形态不管时机',
    // spec 实现决策 6 字面：dev-quick-implement 显式实例声明
    'dev-quick-implement',
    // spec 实现决策 4 字面：分册交叉引用 dev-execute 既有条文为 run/ 实例
    'run-mechanics',
  ]);
});

// ── CODING_STANDARDS.md 索引挂链（FR-4）──

test('CODING_STANDARDS.md 索引含分册行，格式同既有索引条目（FR-4）', () => {
  const index = read('CODING_STANDARDS.md');
  // 格式契约 = 既有条目形态：`- [分册名](docs/standards/分册名) —— 一句摘要`
  const entryLines = index
    .split('\n')
    .filter((line) => /^- \[.+?\]\(docs\/standards\/.+?\.md\) —— /.test(line));
  assert.ok(
    entryLines.some((line) => line.includes('worktree-lifecycle.md')),
    `CODING_STANDARDS.md 索引缺 worktree-lifecycle.md 行（或行不符既有条目格式「- [名](docs/standards/名.md) —— 摘要」），现存条目行：${JSON.stringify(entryLines)}`,
  );
});

// ── AGENTS.md 常规区指针行与哨兵块零触碰（FR-4）──

/** 提取 AGENTS.md 哨兵块（`<!-- sdlc:begin` 行起、`<!-- sdlc:end -->` 行止，含两端）。
 * 定位点缺失或哨兵块多份一律抛错，不静默（手法先例：blueprint-wiring-static-guard.test.ts
 * 双份资产断言的哨兵块提取）。 */
function sentinelBlock(agentsRaw: string): string[] {
  const lines = agentsRaw.split('\n');
  const begins = lines
    .map((line, i) => (line.trimStart().startsWith('<!-- sdlc:begin') ? i : -1))
    .filter((i) => i >= 0);
  const ends = lines
    .map((line, i) => (line.trim() === '<!-- sdlc:end -->' ? i : -1))
    .filter((i) => i >= 0);
  if (begins.length !== 1 || ends.length !== 1) {
    throw new Error(
      `AGENTS.md 哨兵块定位失败：begin ${begins.length} 份、end ${ends.length} 份（须恰各一份）`,
    );
  }
  const [begin, end] = [begins[0], ends[0]];
  if (begin >= end) throw new Error(`AGENTS.md 哨兵块次序颠倒：begin ${begin} ≥ end ${end}`);
  return lines.slice(begin, end + 1);
}

// 哨兵块金样 = 开工时盘上哨兵区逐行字面（GLOSSARY「哨兵块」：由 setup-workspace 管理，
// 本票改动面声明哨兵块 diff 为零）。setup-workspace 正当更新哨兵块时须同批改本数组
// （文件即契约，同 ci-workflow.test.ts 步骤链先例）。
const SENTINEL_GOLDEN = [
  '<!-- sdlc:begin 由 setup-workspace 管理，勿在此块内手改 -->',
  '## 开发流程（强制，不可协商）',
  '完整规则见 docs/METHOD.md，术语与状态定义见 GLOSSARY.md。',
  '- 改动源码前必须存在 status: approved 的 spec 与对应工单；小修走 [trivial] 豁免（retro 审计）。',
  '- 提交必须通过 .sdlc/check.sh；禁止 --no-verify。',
  '- 评审标准轴依据 CODING_STANDARDS.md 及其索引的 docs/standards/ 文件。',
  '- 不确定当前阶段就运行 /sdlc，不要凭记忆推进。',
  '<!-- sdlc:end -->',
];

test('AGENTS.md 常规区（哨兵块之前）含指向分册的指针行（FR-4）', () => {
  const agentsRaw = read('AGENTS.md');
  const lines = agentsRaw.split('\n');
  const sentinelStart = lines.findIndex((line) => line.trimStart().startsWith('<!-- sdlc:begin'));
  assert.ok(sentinelStart >= 0, 'AGENTS.md 哨兵块 begin 缺失——读取面不可信');
  const regularZone = lines.slice(0, sentinelStart).join('\n');
  assert.ok(
    squeeze(regularZone).includes(squeeze('docs/standards/worktree-lifecycle.md')),
    'AGENTS.md 常规区缺指向 worktree-lifecycle.md 的指针行——非技能驱动的手动会话没有约定入口',
  );
});

test('AGENTS.md 哨兵块内容逐行等于开工时金样（零触碰护栏，机械 diff）', () => {
  const block = sentinelBlock(read('AGENTS.md'));
  assert.deepEqual(
    block,
    SENTINEL_GOLDEN,
    `AGENTS.md 哨兵区被改动——哨兵块由 setup-workspace 管理，其余路径不得触碰：\n实际：${JSON.stringify(block)}`,
  );
});

// ── 临时仓演练（FR-1 ×2 / FR-2 ×2，spec 验收场景工单级）：spawn git 于 os.tmpdir()
// 临时仓，按分册条文步骤序列逐步执行——演练实证的是「条文步骤链在真实 git 上产生
// spec 预期形态」，期望值全部来自 spec 验收场景字面（落位 <toplevel>-runs/、分支
// adhoc/<slug>、目录名分支名同构、撞名查重命中即中止），非实现推导。产物全在系统
// 临时目录，零污染仓库。git 前置门按 docs/standards/node-test-skip-gate.md：
// 门返回 boolean + 测试体内联 return（t.skip 只标注不截断）。

const gitAvailable = (): boolean => spawnSync('git', ['--version'], { encoding: 'utf8' }).status === 0;

/** commit 身份经环境变量注入，不依赖跑测环境的全局 git 配置。 */
const GIT_ENV: NodeJS.ProcessEnv = {
  ...process.env,
  GIT_AUTHOR_NAME: 'wt-drill',
  GIT_AUTHOR_EMAIL: 'wt-drill@example.com',
  GIT_COMMITTER_NAME: 'wt-drill',
  GIT_COMMITTER_EMAIL: 'wt-drill@example.com',
};

/** 在 cwd 跑 git 命令；非零退出即断言失败（stderr 进失败信息——失败可直接定位）。 */
function gitRun(cwd: string, args: string[]): string {
  const res = spawnSync('git', args, { cwd, encoding: 'utf8', env: GIT_ENV });
  assert.equal(res.status, 0, `git ${args.join(' ')} 退出码 ${res.status}（期望 0）：${res.stderr}`);
  return res.stdout;
}

/** 临时仓 fixture：mkdtemp 下 git init + 首提交（HEAD 有效是 worktree add 前置）+
 * docs/ 子目录（演练「子目录启动」）。返回的 root 即演练中的仓库根。 */
function makeTempRepo(): { tmp: string; root: string; subdir: string } {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wt-73c7-'));
  const root = path.join(tmp, 'demo-repo');
  fs.mkdirSync(root, { recursive: true });
  gitRun(tmp, ['init', '-q', 'demo-repo']);
  fs.writeFileSync(path.join(root, 'README.md'), '# demo\n');
  gitRun(root, ['add', '.']);
  gitRun(root, ['commit', '-q', '-m', 'init']);
  const subdir = path.join(root, 'docs');
  fs.mkdirSync(subdir);
  return { tmp, root, subdir };
}

test('演练：仓库子目录启动按条文建现场——落 <toplevel>-runs/adhoc-<slug>/、分支 adhoc/<slug>、目录名分支名同构（FR-1 ×2 / FR-2）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——临时仓演练不可跑，条文实证缺失须补环境后重跑');
    return;
  }
  const { tmp, root, subdir } = makeTempRepo();
  try {
    // 条文步骤①（E1.2 机械自兜）：从仓库子目录推导仓库根。
    // 两侧都经 fs.realpathSync 归一（macOS /var 是 /private/var 的 symlink，git 返回
    // realpath 形态；归一只消环境表示差异，不改语义：toplevel 指向同一仓库根）。
    const toplevel = gitRun(subdir, ['rev-parse', '--show-toplevel']).trim();
    assert.equal(
      fs.realpathSync(toplevel),
      fs.realpathSync(root),
      '子目录启动时 toplevel 须推导到仓库根',
    );
    // 条文步骤②（建前 list 查重）：无同名现场，放行
    const probe = gitRun(root, ['worktree', 'list']);
    assert.ok(!probe.includes('adhoc/fix-header'), '预检不应有同名现场');
    // 条文步骤③：建现场——位置 = toplevel 同级 <repo>-runs/，命名同构（FR-1/FR-2 字面）；
    // 路径按推导出的 toplevel 拼（与 git 记录形态同口径，避开 /var ↔ /private/var symlink）
    const runsDir = path.join(path.dirname(toplevel), `${path.basename(toplevel)}-runs`);
    const wtDir = path.join(runsDir, 'adhoc-fix-header');
    gitRun(root, ['worktree', 'add', wtDir, '-b', 'adhoc/fix-header']);
    // FR-1 断言 ①：现场落 <toplevel>-runs/ 且 worktree list 可见该条目
    assert.ok(fs.existsSync(wtDir), `现场目录须落于仓库同级 <repo>-runs/：${wtDir}`);
    const list = gitRun(root, ['worktree', 'list']);
    assert.ok(
      list.includes(`${wtDir}`) && list.includes('[adhoc/fix-header]'),
      `git worktree list 须含现场目录与 [adhoc/fix-header] 条目，实际：${list}`,
    );
    // FR-1 断言 ②：现场落仓库同级，不落子目录内（子目录启动推导到仓库根后建同级）
    assert.ok(
      !fs.existsSync(path.join(subdir, 'adhoc-fix-header')),
      '现场不得落仓库子目录内（E1.2）',
    );
    assert.ok(!list.includes(path.join(subdir, 'adhoc-fix-header')), 'worktree list 无子目录现场条目');
    // FR-2 断言：目录名与分支名同构（分支 slash 段 ↔ 目录名连字符段，机械还原）
    assert.equal(
      'adhoc/fix-header'.replace('/', '-'),
      path.basename(wtDir),
      '目录基名须等于分支名 slash 段换连字符（同构）',
    );
    assert.equal(
      path.basename(wtDir).replace('-', '/'),
      'adhoc/fix-header',
      '目录基名可机械还原分支名（反推归属）',
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('演练：预置同名现场后按条文查重步骤命中即中止建现场，现有现场不被覆盖（E1.1 不静默覆盖）', (t) => {
  if (!gitAvailable()) {
    t.skip('报因：PATH 无 git——临时仓演练不可跑，条文实证缺失须补环境后重跑');
    return;
  }
  const { tmp, root } = makeTempRepo();
  try {
    // 预置：已有 adhoc/fix-header 现场（FR-2 撞名场景的 Given）
    const runsDir = path.join(path.dirname(root), `${path.basename(root)}-runs`);
    const wtDir = path.join(runsDir, 'adhoc-fix-header');
    gitRun(root, ['worktree', 'add', wtDir, '-b', 'adhoc/fix-header']);
    const beforeListLines = gitRun(root, ['worktree', 'list']).split('\n').filter((l) => l.trim());
    const beforeBranches = gitRun(root, ['branch', '--list', 'adhoc/fix-header'])
      .split('\n')
      .filter((l) => l.trim());
    assert.equal(beforeBranches.length, 1, `预置后同名分支恰一个，实际：${JSON.stringify(beforeBranches)}`);
    // 按条文再建同名现场：步骤① 建前 list 查重 → 必须命中
    const probe = gitRun(root, ['worktree', 'list']);
    assert.ok(
      probe.includes('adhoc/fix-header'),
      `条文查重步骤须能发现同名现场，实际 list：${probe}`,
    );
    // 步骤② 命中 → 中止建现场（不执行 worktree add）：列出现有现场供选复用 / 换名 / 清扫。
    // 中止的机械证据 = 盘上现场形态前后一致（条目数与分支数不变、现场目录仍在）。
    const afterListLines = gitRun(root, ['worktree', 'list']).split('\n').filter((l) => l.trim());
    assert.equal(
      afterListLines.length,
      beforeListLines.length,
      `查重命中后中止，worktree 条目数不得变化：前 ${beforeListLines.length} 行、后 ${afterListLines.length} 行`,
    );
    const afterBranches = gitRun(root, ['branch', '--list', 'adhoc/fix-header'])
      .split('\n')
      .filter((l) => l.trim());
    assert.equal(
      afterBranches.length,
      1,
      `同名分支仍恰一个（未被静默覆盖重建），实际：${JSON.stringify(afterBranches)}`,
    );
    assert.ok(fs.existsSync(wtDir), '现有现场目录仍在盘（未被覆盖）');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
