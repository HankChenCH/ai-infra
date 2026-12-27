// dev-ship SKILL.md「fix 票合并单向门后清现场」条文静态锚断言（spec 20261213-0935
// 实现决策 5 / 测试决策「条文挂链」seam，票 20261213-2580）。
//
// 治理依据 = 蓝图 v1.60 §11.8「fix 票合并单向门后清现场」段（先改文档再改技能：条文以
// 该段为唯一依据落盘，本测试锚词取 spec 实现决策 5、验收场景 FR-5 与蓝图段字面——
// 期望值独立来源）。
//
// 守护边界（哪些文件哪些句受守护）——被守护文件 skills/dev-ship/SKILL.md 一份：
// - 触发整句（FR-5：fix 票合并〔用户确认的单向门〕后收口序列加三步惯例延伸）；
// - 步骤一（评审报告回主工作区 docs/reviews/，ADR 0003 裁决 4 同款，先于任何现场
//   删除；dev-review 在现场内跑、报告落现场 reviews 目录——spec 决策 2 字面）；
// - 步骤二（主工作区票置 done，盘上落盘不提交 ADR 0003 裁决 3 同款，无 [trivial]
//   提交）；步骤三（清现场：先 remove 后 -d、分支已合并放行、拒删即停问人、
//   prune 兜底、末现场清完目录空移除目录、4410「清」步全套顺序）；
// - 拒删门（-D 与 --force 不进机械路径）；清理门（合并前清理意图被清理门拒绝、
//   验收未 passed 或合并未执行不清理、现场保留供返工）；
// - 非 fix 零 diff 回归锚（feature 票与手动直调路径零改动）。
//
// 比对形态：正向 = 去空白后字面 includes（受守护 Markdown 有硬折行，全文与锚词两侧
// 同规去空白——docs/standards/static-anchor-guard.md 纪律 7；手法先例：
// dev-implement-fix-site.test.ts）。SKILL.md 无修订记录结构（非规格文档），正负向
// 都打全文（static-anchor-guard.md 纪律 3 例外面）。本测试无负向锚（无退役句）。
// 红证义务（static-anchor-guard.md 纪律 5）：独占字面锚逐处删除须红，反向审计证据
// 记票 Progress。位置锚：清现场段挂在 §4.3 收尾承载标题之后、§5 中断与交接之前
// （合并后收口的段位语义）。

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
    `锚词缺失——dev-ship fix 清现场条文回退或措辞漂移：${missing.map((m) => `${label} 缺「${m}」`).join('；')}`,
  );
}

const skillRel = path.join('skills', 'dev-ship', 'SKILL.md');
const skillLabel = 'skills/dev-ship/SKILL.md';

test('SKILL.md 存在 fix 清现场段标题，且挂在 §4.3 收尾承载之后、§5 中断与交接之前（位置契约）', () => {
  const skill = read(skillRel);
  const section43 = '### 4.3 工单 → done 与收尾承载（合并后）';
  const sectionTitle = '### 4.4 fix 票合并单向门后清现场（惯例延伸）';
  const section5 = '## 5. 中断与交接';
  const [at43, atTitle, at5] = [
    squeeze(skill).indexOf(squeeze(section43)),
    squeeze(skill).indexOf(squeeze(sectionTitle)),
    squeeze(skill).indexOf(squeeze(section5)),
  ];
  assert.notEqual(at43, -1, '§4.3 收尾承载标题缺失——读取面不可信');
  assert.notEqual(atTitle, -1, 'fix 清现场段标题缺失——条文未在盘');
  assert.notEqual(at5, -1, '§5 中断与交接标题缺失——读取面不可信');
  assert.ok(
    at43 < atTitle && atTitle < at5,
    `fix 清现场段须挂在 §4.3（index ${at43}）之后、§5（index ${at5}）之前，实得 index ${atTitle}`,
  );
});

test('触发句在场：fix 票合并（用户确认的单向门）后收口序列加三步惯例延伸（FR-5 整链）', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // spec 实现决策 5 字面（触发整句，跨「后」）
    'dev-ship 对 fix 票执行合并（用户确认的单向门）后，收口序列加三步惯例延伸',
  ]);
});

test('步骤一锚在场：同步评审报告回主工作区 reviews、先于任何现场删除（ADR 0003 裁决 4 同款）', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // 步骤①字面（跨括注整句）——落点随票 20261227-2c9f 翻转为需求文件夹口径（features 布局）
    '同步评审报告回主工作区对应需求文件夹（ADR 0003 裁决 4 同款，先于任何现场删除）',
    // spec 实现决策 2 字面（同步的原因面：报告本来落在现场 reviews 目录）——落点随票
    // 20261227-2c9f 评审修复批翻转为现场物化需求文件夹口径
    'dev-review 在现场内跑，评审报告落现场物化的需求文件夹内 review-<NN>.md',
  ]);
});

test('步骤二锚在场：主工作区票置 done、盘上落盘不提交、无 [trivial] 提交（ADR 0003 裁决 3 同款）', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // 蓝图 §11.8 v1.60 步骤②字面（跨括注整句）
    '主工作区票置 done（盘上落盘不提交，ADR 0003 裁决 3 同款）',
    // 工单验收标准 1 字面：无 [trivial] 提交
    '无 `[trivial]` 提交',
  ]);
});

test('步骤三锚在场：清现场先 remove 后 -d、已合并放行拒删即停问人、末现场清完目录空移除目录（4410 清步全套）', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // spec 实现决策 5 字面（顺序整句，跨「后」）
    '先 `git worktree remove` 后 `git branch -d`',
    // 蓝图 §11.8 v1.60 步骤③括注字面（放行与拒删形态）
    '分支已合并放行、拒删即停问人',
    // 4410 U4 全套：prune 兜底悬空元数据（分册清步③字面）
    '顺带 `git worktree prune` 清悬空元数据',
    // 蓝图 §11.8 v1.60 步骤③字面（目录归置）
    '末一个现场清完目录空则移除目录',
    // 蓝图 §11.8 v1.60 步骤③字面（治理依据标注）
    '4410「清」步全套顺序',
  ]);
});

test('拒删门锚在场：-D 与 --force 不进机械路径（FR-5 机械路径约束）', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // 蓝图 §11.8 v1.60 字面（FR-5 验收场景「未出现在任何机械路径」的条文承载）
    '`-D` 与 `--force` 不进机械路径',
  ]);
});

test('清理门锚在场：验收未 passed 或合并未执行不清理、现场保留供返工（FR-5 清理门）', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // spec 实现决策 5 字面（清理门整句）
    '合并前清理意图被清理门拒绝',
    // 蓝图 §11.8 v1.60 字面（门条件整句，跨「——」）
    '验收未 passed 或合并未执行不清理，现场保留供返工',
    // spec 实现决策 5 字面（need E4.1 引用）
    '返工需要现场',
  ]);
});

test('非 fix 回归锚在场：feature 票与手动直调路径零改动、合并路径零 diff（FR-4 形态回归）', () => {
  assertAnchored(read(skillRel), skillLabel, [
    // 工单验收标准 5 字面（非 fix 票合并路径零 diff 回归）
    '非 fix 票合并路径零 diff 回归',
    // spec FR-4 字面（零改动承载句）
    'feature 票与手动直调路径零改动',
  ]);
});
