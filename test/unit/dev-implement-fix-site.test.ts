// dev-implement SKILL.md「fix 票入口建现场分叉」条文静态锚断言（spec 20261213-0935
// 实现决策 1/2/3/6 / 测试决策「条文挂链」seam，票 20261213-4b7b）。
//
// 治理依据 = 蓝图 v1.60 §11.6「fix 票入口建现场分叉」段（先改文档再改技能：条文以
// 该段为唯一依据落盘，本测试锚词取 spec 验收场景与实现决策字面——期望值独立来源）。
//
// 守护边界（哪些文件哪些句受守护）——被守护文件 skills/dev-implement/SKILL.md 一份：
// - 分叉触发句（FR-1 整链：门禁全过 + 票翻 in-progress 之后、先核对隔离现场）；
// - 四分支整句（FR-1：无现场 → 问人默认建议建 / 用户显式拒绝 → 豁免留痕 Progress /
//   有现场 → 重入续办不重建 / 票 ready 与现场在盘失配亮牌一次按现场对齐）；
// - 物化四目录全集句（FR-1 过门前提，ADR 0003 收编：docs/tickets、docs/reviews、
//   docs/acceptance、docs/overviews + 副本 untracked 不进任何提交 + 清单 = 门禁输入
//   目录全集）；现场推进句（FR-1：改码 / 测试 / 提交 / check.sh all 一律在现场、
//   主工作区零改动、票状态翻转落物化副本、提交带 [#<fix票ID段>] 过物化 commit-msg 门）；
// - 命名同构句（FR-2：目录 <repo>-runs/<fix票ID段>-fix/ ↔ 分支 fix/<fix票ID段>、
//   一侧可机械互推另一侧）；撞名 fail-loud 句（FR-3：建前三查命中即中止、列出
//   现场供选复用 / 清扫 / 换名、不静默覆盖）；
// - feature 票零变化句（FR-4：不建现场、不物化）。
//
// 比对形态：正向 = 去空白后字面 includes（受守护 Markdown 有硬折行，全文与锚词两侧
// 同规去空白——docs/standards/static-anchor-guard.md 纪律 7；手法先例：
// worktree-lifecycle-standards.test.ts）。SKILL.md 无修订记录结构（非规格文档），正负向
// 都打全文（static-anchor-guard.md 纪律 3 例外面）。本测试无负向锚。红证义务
// （static-anchor-guard.md 纪律 5）：独占字面锚逐处删除须红，反向审计证据记票 Progress。
// 位置锚：分叉段挂在入口门禁收尾句之后、§2 装载上下文之前（工单「既有门禁通过、
// 票翻 in-progress 后」的位置语义）。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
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
    `锚词缺失——dev-implement fix 分叉条文回退或措辞漂移：${missing.map((m) => `${label} 缺「${m}」`).join('；')}`,
  );
}

const skillRel = path.join('skills', 'dev-implement', 'SKILL.md');
const skillLabel = 'skills/dev-implement/SKILL.md';

test('SKILL.md 存在 fix 分叉段标题，且挂在入口门禁收尾句之后、§2 装载上下文之前（FR-1 位置契约）', () => {
  const skill = read(skillRel);
  const gateEnd = '全部通过后：立即把工单 frontmatter 的 `status` 改为 `in-progress`。';
  const forkTitle = 'fix 票入口建现场分叉';
  const section2 = '## 2. 装载上下文';
  const [atGateEnd, atFork, atSection2] = [squeeze(skill).indexOf(squeeze(gateEnd)), squeeze(skill).indexOf(squeeze(forkTitle)), squeeze(skill).indexOf(squeeze(section2))];
  assert.notEqual(atGateEnd, -1, '入口门禁收尾句缺失——读取面不可信');
  assert.notEqual(atFork, -1, 'fix 分叉段标题缺失——条文未在盘');
  assert.notEqual(atSection2, -1, '§2 装载上下文标题缺失——读取面不可信');
  assert.ok(
    atGateEnd < atFork && atFork < atSection2,
    `fix 分叉段须挂在入口门禁收尾句（index ${atGateEnd}）之后、§2（index ${atSection2}）之前，实得 index ${atFork}`,
  );
});

test('分叉触发句在场：type: fix 开工在既有入口门禁全过、票翻 in-progress 之后先核对隔离现场（FR-1 整链）', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // spec 实现决策 1 字面（触发整链，跨「之后」整句）
    '工单 `type: fix` 的开工在既有入口门禁（票 ready / spec approved / 依赖齐）全部通过、票翻 in-progress 之后，先核对隔离现场再进实现',
    // 工单验收标准 1 字面：四分支的存在性总括
    'type: fix 开工核对现场四分支',
  ]);
});

test('分支一（默认建议建）与分支二（显式豁免留痕 Progress）整句在场（FR-1 异常流）', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // spec 实现决策 1 字面：无现场 → 问人（跨箭头整句）
    '无现场 → 问人',
    // spec FR-1 验收场景字面：默认建议建现场
    '默认建议建现场',
    // spec 实现决策 1 / 验收场景字面：显式拒绝 → 豁免（跨箭头整句）
    '用户显式拒绝 → 豁免：票 Progress 留痕「用户显式豁免，主工作区直修」',
    // spec 决策 6 字面：并发互踩风险亮牌一次
    '并发互踩风险亮牌一次',
    // spec 决策 6 字面：行为零变化 + 风险单向落在豁免侧
    '走现行主工作区路径、行为零变化',
    '风险单向落在豁免侧',
    // 工单验收标准 1 字面：豁免会话不建现场不物化
    '豁免会话不建现场、不物化',
  ]);
});

test('分支三（现场在盘重入续办不重建）与分支四（票状态失配亮牌一次对齐）整句在场（FR-1 重入）', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // spec 实现决策 1 字面：有现场 → 视为重入续办（跨箭头整句）
    '有现场 → 视为重入续办',
    // spec FR-1 验收场景字面：不重建现场、进既有现场续办
    '进既有现场、不重建',
    // spec 实现决策 1 字面：失配态亮牌一次并按现场对齐（工单验收标准「失配亮牌对齐」）
    '票 ready 但现场在盘的失配态亮牌一次，按现场续办并把票对齐 in-progress',
  ]);
});

test('建前三查句与撞名 fail-loud 句在场（FR-3）：查重 → add → 核对，命中即中止列现场供选', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // spec 实现决策 1 字面：建步三查整链（工单「建前三查 → add → 核对」）
    '建前 `git worktree list` 查重 → `git worktree add` → 建后核对条目在位',
    // spec FR-3 验收场景字面：命中即中止并列出现场供选（fail-loud，不静默覆盖）
    '查重命中即中止建现场',
    '列出现场供选复用 / 清扫 / 换名',
    '不静默覆盖',
  ]);
});

test('命名同构句在场（FR-2）：目录 <fix票ID段>-fix/ ↔ 分支 fix/<fix票ID段> 可机械互推', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // spec 实现决策 4 / FR-2 验收场景字面：目录与分支命名（同构）
    '目录 `<repo>-runs/<fix票ID段>-fix/`、分支 `fix/<fix票ID段>`',
    // spec FR-2 验收场景字面：可机械互推（同构）
    '目录名与分支名同构',
    '一侧可机械互推另一侧',
  ]);
});

test('物化四目录全集句与副本 untracked 语义在场（FR-1 过门前提，ADR 0003 收编）', () => {
  // 物化落点随票 20261227-2c9f 评审修复批翻转为需求文件夹口径（features 布局；物化细则
  // 引 run-mechanics §3/§4 既有成文），锚同批翻转。
  assertAnchored(read(skillRel), skillLabel, [
    // spec 实现决策 3 字面（features 口径）：物化动作与落点
    '物化过程档',
    '归属 spec 所在需求文件夹',
    'docs/features/<needId>-<slug>/',
    // spec 实现决策 3 字面：盘上复制进现场 + untracked 不进任何提交
    '盘上复制进现场',
    'untracked、不进任何提交',
    // ADR 0003 裁决 1 字面：清单 = 门禁输入目录全集，不新增不改清单
    '清单 = 门禁输入目录全集',
    '不新增不改清单',
  ]);
});

test('现场推进句在场（FR-1）：改码测试提交全量门禁一律在现场、主工作区零改动、提交带 [#<fix票ID段>] 过物化门', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // spec 实现决策 2 字面：现场推进整句
    '实现、测试、提交、`check.sh all` 一律在现场目录内进行，主工作区保持零改动',
    // spec 实现决策 2 字面：票状态翻转落物化副本
    '票状态翻转落在物化副本上',
    // spec 实现决策 3 字面：提交形态过物化 commit-msg 门
    '现场内提交带 `[#<fix票ID段>]` 过物化 commit-msg 门',
    // spec 实现决策 2 字面：dev-review 在现场内跑（评审报告落点随评审修复批翻转为
    // 现场物化需求文件夹口径，票 20261227-2c9f）
    'dev-review 在现场内跑，评审报告落现场物化的需求文件夹内 review-<NN>.md',
  ]);
});

test('feature 票零变化句在场（FR-4）：不建现场不物化，现状路径零变化', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // spec 实现决策 1 / FR-4 验收场景字面：feature 票与手动直调路径零改动
    'feature 票与手动直调路径零改动',
    // spec FR-4 验收场景字面：不建现场不物化——接前文形态（纪律 2 位置独占：
    // 裸「不建现场、不物化」在豁免括注「豁免会话不建现场、不物化」另有一份，
    // 删分叉处那份仍绿；接前文「路径零改动：」限定后独占分叉句那一份）
    '路径零改动：不建现场、不物化',
    // spec 实现决策 1 字面：dev-fix 出口契约零改动（非目标回归面在条文中的声明）
    'dev-fix 出口契约零改动',
  ]);
});
