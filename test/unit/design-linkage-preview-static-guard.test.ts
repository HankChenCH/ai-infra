// design-ui / design-deliver 预览级升级与联动契约静态守护（spec 20261205-8685 实现决策
// 「design-ui 联动形态（FR-5）」「design-deliver 复述形态（FR-6，A2/A3）」「复核纪律（FR-9）」
// 「联动打开（FR-10）」+ 测试决策 seam ①，票 20261205-294c；
// 蓝图 §11.22 design-ui 条目 / §11.23 design-deliver 条目为本票技能文本的规格正源，
// 锚词取 spec 验收场景、实现决策与蓝图条目字面（期望值独立来源）。
// 三档制翻转（need 20261220-db3f / spec 20261220-f517 / 票 20261220-8268）：design-ui
// 原型纪律改档位判定（高保真级分册单一正源 + 预览级回退档）、联动入口扩双调用方、
// 手动形态维持预览级声明——锚词语义随蓝图 §11.22（v1.72）、字面取本技能文本（评审
// 标准轴口径修正：标注「蓝图字面」名不副实处已改「v1.72 语义、SKILL 字面」），红证
// 留票 Progress。
//
// 守护边界——受守护文件五份：
// - skills/design-ui/SKILL.md：原型纪律档位判定（高保真级分册三方引用 + 预览级回退档
//   九要素：分册单一正源引用 + ≥2 结构级变体 + 切换器 + 文件数 ≤5 + 零外部依赖 + 四态
//   含加载态，FR-7/8 字面与蓝图 §11.22 v1.72 语义）、联动形态入口整组（双调用方两口径
//   「用户等价说明」/ 声明档位 / 产出到对应归宿后控制权交还调用方 / 不触发常规出口
//   定稿指路 / 手动形态行为不变且维持预览级，FR-5 字面 + v1.72 语义）、出口样张复核步
//   （含高保真级运行后复核适配）与交付即主动打开（FR-9/10 字面）。
// - skills/design-ui/references/hifi-prototype.md：全量不在本守护面（本票仅钉两 SKILL.md
//   的分册指针行；分册正文契约守护归后续票，头注边界如实声明——评审标准轴建议）。
// - skills/design-deliver/SKILL.md：复述形态整组（只做复述四要素：设计理念 + 打开命令/
//   点哪/看什么/决策点怎么读 / 不建改产物不定稿 / 手动形态职责不变 / 联动交付时主动
//   打开 / 自产兜底不联动，FR-6/10 字面）、assets 原型口径升预览级（分册引用 + 文件数
//   ≤5，FR-8 字面）。
// - skills/dev-overview/references/preview-prototype.md 与 skills/dev-overview/SKILL.md：
//   仅取 FR-9 三分支聚合断言所需的复核条目锚（分册「复核纪律（交付前置）」+ overview
//   出口复核步）——其全量守护归 overview-preview-tier-static-guard（票 20261205-1a42），
//   本测试不重复其边界。
// - skills/dev-clarify/SKILL.md 与 skills/dev-clarify/references/prototype.md：澄清级零
//   改动（FR-7 字面「dev-clarify 对基线零 diff」）——sha256 哈希钉法复用票 20261205-1a42
//   同款基线（20261205-e0d8 合回版实测值；局限声明同前例：哈希钉法不区分改动性质，合法
//   演进也须走「更新哈希 + 工票留痕」通道）。SKILL.md 哈希随票 20261220-8268 显式拍板
//   更新（spec 20261220-f517 FR-1/FR-2：原型调研 × design-ui 联动条与 need 定稿留档步，
//   澄清级规格正文与 references/prototype.md 零改动）；又随同票评审阻断修复更新（Spec
//   轴 20261220-9254 检出 FR-5 dev-clarify 侧接线缺失：联动条补出样后呈现纪律与快照
//   范围括注）。
//
// 比对形态：正向 = 去空白后字面 includes + 恰出现一次（唯一出现钉法——锚词多处出现时
// 「删一处、别处仍在」即假绿，故锚词取读取面内独占字面）；「预览级」一词在 design-ui
// 属跨节关键词（description / 纪律 / 联动形态 / 模板多处合法出现），退化为在位断言
// （≥1 次命中）并在本头注声明局限：次数钉法拦不住「删一处、别处加一份」，由其余独占
// 锚补位。负向 = 去空白后零命中。
//
// 负向守护面 = design-ui / design-deliver 两文件全文，退役锚三个（改前各 ≥1 处命中，
// 现状 grep 实证：design-ui「单文件」×3、「200 行」×2（≤200 行 / 超 200 行）、
// 「沿 dev-clarify 原型规格」×1；design-deliver「单文件」×1、「200 行」×3、「沿
// dev-clarify 原型规格」×1）：
// - 「200 行」——旧行数上限句的稳定子串（static-anchor-guard 纪律 4：覆盖「≤200 行」
//   与「超 200 行」两种历史落点），FR-8 退役锚；
// - 「单文件」——旧单文件口径（description「单文件零依赖」/ 纪律「单文件 HTML」/ 模板
//   注释）的稳定子串，预览级拆分文件相对路径口径取代；
// - 「沿 dev-clarify 原型规格」——旧澄清级正源指针，预览级规格分册取代（手法先例：
//   mock-tier 负向锚同名退役）。
//
// 红证义务（docs/standards/static-anchor-guard.md 纪律 5）：每个正向锚逐处删除须红、
// 每个负向锚逐个写回须红、哈希锚任一字节漂移须红——反向审计证据记票 Progress。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (rel: string): string => fs.readFileSync(path.join(packageRoot, rel), 'utf8');

/** 读取面：label 进失败信息（哪个文件、哪种读取面），text 是全文。 */
interface Surface {
  label: string;
  text: string;
}

const designUi = (): Surface => ({
  label: 'skills/design-ui/SKILL.md',
  text: read(path.join('skills', 'design-ui', 'SKILL.md')),
});
const designDeliver = (): Surface => ({
  label: 'skills/design-deliver/SKILL.md',
  text: read(path.join('skills', 'design-deliver', 'SKILL.md')),
});
const previewBooklet = (): Surface => ({
  label: 'skills/dev-overview/references/preview-prototype.md（预览级规格分册）',
  text: read(path.join('skills', 'dev-overview', 'references', 'preview-prototype.md')),
});
const overviewSkill = (): Surface => ({
  label: 'skills/dev-overview/SKILL.md',
  text: read(path.join('skills', 'dev-overview', 'SKILL.md')),
});

/** 折行处理：去空白后比对——硬折行不在锚词里留痕迹。 */
const squeeze = (text: string): string => text.replace(/\s/g, '');

/**
 * 正向（唯一出现钉法）：每个读取面都含每个锚词，且恰出现一次；出现 0 次或多于 1 次
 * 都点名报错（static-anchor-guard 纪律 2 的机械形式，先例：overview-preview-tier-static-guard
 * 同名函数）。
 */
function assertAnchored(surfaces: readonly Surface[], anchors: readonly string[]): void {
  const defects = surfaces.flatMap((target) =>
    anchors.flatMap((anchor) => {
      const count = squeeze(target.text).split(squeeze(anchor)).length - 1;
      if (count === 1) return [];
      return [
        count === 0
          ? `${target.label} 缺「${anchor}」`
          : `${target.label}「${anchor}」出现 ${count} 次（应恰 1 次——唯一出现钉法，多处出现会遮蔽逐处删除红证）`,
      ];
    }),
  );
  assert.deepEqual(defects, [], `锚词缺失或失唯一——design-ui/design-deliver 预览级与联动契约回退或措辞漂移：${defects.join('；')}`);
}

/** 正向（在位钉法）：每个读取面至少含每个锚词一次——仅用于跨节多现的合法关键词。 */
function assertPresent(surfaces: readonly Surface[], anchors: readonly string[]): void {
  const missing = surfaces.flatMap((target) =>
    anchors
      .filter((anchor) => !squeeze(target.text).includes(squeeze(anchor)))
      .map((anchor) => `${target.label} 缺「${anchor}」`),
  );
  assert.deepEqual(missing, [], `锚词缺失——预览级口径回退：${missing.join('；')}`);
}

/** 负向：每个读取面都不含任何退役锚词；命中时逐条点名读取面与锚词。 */
function assertRetiredAbsent(surfaces: readonly Surface[], anchors: readonly string[]): void {
  const hits = surfaces.flatMap((target) =>
    anchors
      .filter((anchor) => squeeze(target.text).includes(squeeze(anchor)))
      .map((anchor) => `${target.label} 出现「${anchor}」`),
  );
  assert.deepEqual(hits, [], `旧口径回潮：${hits.join('；')}`);
}

// ── FR-7：design-ui 预览级口径关键词齐（分册引用 + 文件数上限 + 联动 + 复核 + 打开）──

test('design-ui 原型纪律档位判定：高保真级与预览级两分册单一正源引用与文件数 ≤5 在场（v1.72 / FR-7/8）', () => {
  assertAnchored([designUi()], [
    // 高保真级分册引用（v1.72 语义：三方引用单一正源）
    '沿 skills/design-ui/references/hifi-prototype.md',
    '高保真级规格分册、单一正源，dev-clarify / dev-overview / design-ui 三方',
    // 预览级分册引用（回退档，引用形态：沿 <路径> 规格执行，先例 dev-overview SKILL.md 同款）
    '沿 skills/dev-overview/references/preview-prototype.md',
    '预览级规格分册、单一正源',
    // 文件数上限（need A1 / spec FR-1 字面：行数上限放开，ls | wc -l 可核）
    '文件数 ≤5',
    '`ls | wc -l` 可核',
    '拆分文件用相对路径整体离线可开',
  ]);
});

test('design-ui 预览级口径：预览级关键词跨节在位（描述 / 纪律 / 联动形态 / 模板——多现合法，在位钉法）', () => {
  // 「预览级」在 design-ui 属跨节关键词，多处合法出现（头注局限声明），退化为在位断言。
  assertPresent([designUi()], ['预览级', '零外部依赖']);
});

// ── FR-5：design-ui 联动形态入口整组（spec 实现决策 FR-5 字面锚）──

test('design-ui 联动形态入口：双调用方两口径（「用户等价说明」口径）与声明档位在盘（v1.72 / FR-5）', () => {
  assertAnchored([designUi()], [
    // 联动形态节头（触发面：overview 无留档判档联动 + clarify 原型调研出样）
    '联动形态（被 dev-overview 或 dev-clarify 联动调用时）',
    // 两口径（spec FR-5 字面扩双调用方，v1.72 语义）
    'dev-overview 口径 = spec 实现决策 + need FR + 用户走查原话',
    'dev-clarify 口径 = need FR + 用户原话',
    '「用户等价说明」口径',
    // 声明档位（v1.72 字面）
    '两方调用均随调声明档位',
  ]);
});

test('design-ui 联动形态入口：产出到对应归宿后控制权交还调用方且不触发常规出口的 design-deliver 定稿指路，手动形态行为不变且维持预览级在盘', () => {
  assertAnchored([designUi()], [
    // 控制权交还（v1.72 语义：对应归宿——预览级临时目录 / 高保真级项目内临时入口）
    '产出到对应归宿后控制权交还调用方',
    // 不触发定稿指路（spec FR-5 字面：联动模式不触发其常规出口的 design-deliver 定稿指路）
    '联动模式不触发本技能常规出口的 design-deliver 定稿指路',
    // 手动形态不变（spec FR-5 字面：手动形态行为不变）
    '手动形态行为不变',
    // 手动形态维持预览级（v1.72 语义：述标链升高保真归下一轮候选）
    '手动形态（brief 述标链）维持预览级不变，升高保真归下一轮候选',
  ]);
});

// ── FR-8：design-ui / design-deliver 上限条款 grep 双向断言（旧行数句零命中、新文件数句命中）──

test('FR-8 双向：design-ui 与 design-deliver 各恰一处「文件数 ≤5」新句在场（删除即红）', () => {
  assertAnchored([designUi(), designDeliver()], ['文件数 ≤5']);
});

test('design-deliver assets 口径升预览级：分册引用与结构级变体/切换器口径在场（FR-8，行数上限退役）', () => {
  assertAnchored([designDeliver()], [
    '沿 skills/dev-overview/references/preview-prototype.md',
    '≥2 个结构级变体',
    '切换器（按钮 + 键盘 ←/→ 循环）',
    '`ls | wc -l` 可核',
  ]);
});

test('负向：design-ui / design-deliver 全文旧行数句与旧单文件口径、旧澄清级指针零命中（FR-8 退役三锚）', () => {
  // 三个退役锚改前各 ≥1 处命中（现状 grep 实证，见头注），预览级口径落地后两文件全文零命中：
  // - 「200 行」——旧行数上限稳定子串（≤200 行 / 超 200 行两落点）；
  // - 「单文件」——旧单文件口径稳定子串（description / 纪律 / 模板注释）；
  // - 「沿 dev-clarify 原型规格」——旧澄清级正源指针，预览级规格分册取代。
  assertRetiredAbsent([designUi(), designDeliver()], [
    '200 行',
    '单文件',
    '沿 dev-clarify 原型规格',
  ]);
});

// ── FR-6：design-deliver 复述形态整组（spec 实现决策 FR-6 字面锚）──

test('design-deliver 复述形态：只做复述四要素在盘（设计理念 + 打开命令/点哪/看什么/决策点怎么读）', () => {
  assertAnchored([designDeliver()], [
    // 复述形态节头（触发面：引用 assets 原型的出样第一支）
    '复述形态（被 dev-overview 联动调用时）',
    // 只做复述（spec FR-6 字面：只做复述——设计理念与使用方法）
    '只做复述',
    '样张的设计理念与使用方法',
    // 使用方法四要素（spec FR-6 字面：打开命令、点哪、看什么、决策点怎么读）
    '打开命令、点哪、看什么、决策点怎么读',
  ]);
});

test('design-deliver 复述形态：不建改 design 产物、不定稿述标、手动形态职责不变、自产兜底不联动在盘', () => {
  assertAnchored([designDeliver()], [
    // 不建改产物（spec FR-6 字面）
    '不建改 design 产物、不定稿述标',
    // 手动形态不变（spec FR-6 字面：手动形态职责不变）
    '手动形态职责不变',
    // 兜底边界（spec FR-6 字面：自产兜底路径无 design 产物可述，由 overview 样张节自述）
    '自产兜底路径无 design 产物可述',
  ]);
});

// ── FR-10：联动交付主动打开（design-deliver 复述形态侧 + design-ui 手动交付侧）──

test('联动交付主动打开：design-deliver 复述形态与 design-ui 手动交付各钉主动打开纪律', () => {
  assertAnchored([designDeliver()], [
    // 复述形态联动交付（spec FR-10 字面：联动交付时执行会话主动打开）
    '联动交付时主动打开',
    '回退给打开命令并说明原因',
    '命令文案不是默认交付形态',
  ]);
  assertAnchored([designUi()], [
    // 手动形态交付（spec FR-10 字面：design-ui 手动形态交付原型时同样主动打开）
    '交付即主动打开',
  ]);
});

// ── FR-9：复核条目三分支齐（预览级分册 + dev-overview 出口 + design-ui 出口）──

test('FR-9 三分支：复核条目在预览级分册 + dev-overview 出口 + design-ui 出口三处齐（交互逐项点通 + 无运行期报错）', () => {
  const branchAnchors = ['交互逐项点通', '无运行期报错'];
  // 三分支各自在位（≥1 次；分册「交互逐项点通」在复核纪律与自查口令两节合法多现，
  // 头注局限声明同前）；design-ui 出口侧为本票新增，缺失即红。
  assertPresent([previewBooklet(), overviewSkill(), designUi()], branchAnchors);
  assertAnchored([previewBooklet()], ['复核纪律（交付前置）']);
  assertAnchored([designUi()], ['样张复核（交付前置，与 dev-overview 同口径）']);
});

// ── 出口适配高保真档（v1.72 语义：随调用方链路归宿 + 运行后复核；票 20261220-8268 审计补锚）──

test('design-ui 出口适配高保真档：随调用方链路归宿与运行后复核口径在场', () => {
  assertAnchored([designUi()], [
    '高保真级原型随调用方链路走——澄清期随 dev-clarify 拍板留档、走查期控制权回 overview',
    '高保真级为运行后复核——dev server 运行、控制台零报错',
  ]);
});

// ── FR-7：dev-clarify 澄清级规格零改动（sha256 哈希钉法，复用票 20261205-1a42 基线）──

test('dev-clarify 澄清级规格零改动：SKILL.md 与 references/prototype.md 对基线哈希逐字节钉死', () => {
  // 基线 = 票 20261205-1a42 开工版（20261205-e0d8 合回 HEAD）实测值，本票开工时 shasum
  // 复核一致（FR-7 字面「dev-clarify 对基线零 diff」）。任何字节变更即红——改澄清级必须
  // 显式更新哈希并在工票留痕（need D3「澄清级样品规格一字不动」的机械编码）。
  // SKILL.md 哈希随票 20261209-5b3d 显式拍板更新（spec 20261209-4ad3 实现决策「修订重入
  // 增量」：§1 重入判定新增修订支一处行级增量，工票留痕）；又随票 20261219-fc6f 更新
  //（spec 20261219-51cc FR-3：frontmatter description 行按附录 A 逐字重写，澄清级规格
  // 正文零改动）；又随票 20261227-2c9f 更新（spec 20261227-9c0f：features 布局路径表述
  // ——入口门禁与装载两处 docs/needs 目录行、§3 高保真留档 assets 行、§4 调研联动三处
  // 需求文件夹口径，澄清级规格正文零改动）；又随票 20261227-ca89 评审修复 F 更新（§2
  // 取号成稿条「frontmatter `id` 从 claim 占位存根读取」改述——评审修复批显式点名行；
  // 合回解冲突后哈希取 2c9f+修复F 叠加态实测值）；prototype.md 基线未动。
  const baseline: readonly (readonly [string, string])[] = [
    ['skills/dev-clarify/SKILL.md', '44d74c26847d4250df7a888a2b5d3af538c4f71713cb4be728335e0d95b1c173'],
    ['skills/dev-clarify/references/prototype.md', '2fcdfaec1ef16f5fa1ef894e8956f7f44e5fe52d5940f1dbb840f783517e1611'],
  ];
  const drifted = baseline.flatMap(([rel, expected]) => {
    const actual = createHash('sha256').update(read(rel), 'utf8').digest('hex');
    return actual === expected ? [] : [`${rel} 哈希漂移：期望 ${expected}，实际 ${actual}（澄清级规格一字不动，除非工票显式拍板改澄清级并更新本锚）`];
  });
  assert.deepEqual(drifted, [], `澄清级规格被改动（need D3 一字不动）：${drifted.join('；')}`);
});
