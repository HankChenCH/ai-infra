// 样张保真两档制规则文本静态守护（spec 20261205-8685 实现决策「规则文本同步（R1 + 同步面）」/
// 测试决策 seam ②，票 20261205-e0d8；蓝图 v1.50 治理先行同批落锚）。
//
// 守护边界（哪些文件哪些句受守护）——被守护文件六份：
// - docs/sdlc-skills-blueprint.md §8 决策点表 dev-overview 出口 cell：样张 UI 分支联动出样契约句
//   （工票验收标准 1 字面 grep 词「联动出样」「样张链路」）与「design-* 出口只指路不自动串联」
//   约定就 overview 样张链路的有意变更范围注记句（spec 方案段字面）。
// - docs/sdlc-skills-blueprint.md 修订块：v1.50 版本行注明 spec 20261205-8685 与 §11.26 落点勘误
//   （spec 20261205-8685 原文写「§11.5 dev-overview 条目」节号引用错位——蓝图 §11.5 是 dev-plan
//   条目，dev-overview 从无 §11.x 规格条目，规格落 §11.26 尾追加新立，勘误以 v1.50 修订记录留痕）。
// - docs/sdlc-skills-blueprint.md §11.26 dev-overview 条目（本版新立）：样张预览级规格 / 三支出样
//   次序 / 联动打开 / 章程改写 / 复核纪律五组锚（spec 实现决策与验收场景字面）。
// - docs/sdlc-skills-blueprint.md §11.22 design-ui 条目：原型纪律升预览级、文件数 ≤5、联动形态
//   入口（FR-5 / FR-8 字面）；§11.23 design-deliver 条目：复述形态（FR-6 字面）；§6.5 design 行：
//   assets 原型口径改文件数上限（工票验收标准 2 字面）。
// - docs/blueprints/README.md 共享术语节：「样张」词条含保真档位口径、「保真档位」词条文件数 ≤5
//   定稿口径（工票验收标准 3 字面）；修订记录段 v0.3 行注明 spec 20261205-8685。
// - docs/skills.md（三技能描述 + 计数锚：标题总数 42、SKILL.md 链接数 = 已实现 36——test-* 六技能
//   治理先行建设中行暂指蓝图条目锚无 SKILL.md 链接，六实现票落地后随票翻转升 42、红证留票 Progress）、
//   README.md（项目状态行样张两档制句与 42 总数）、GLOSSARY.md 与
//   skills/setup-workspace/assets/GLOSSARY.md（overview 词条样张口径行，工票验收标准 4–5 字面）。
//
// 比对形态：正向 = 去空白后字面 includes（受守护 Markdown 有硬折行，全文与锚词两侧同规去空白）；
// 负向 = 去空白后零命中。正向锚只打规格行 / 节级读取面（整块剔除头部修订块或按节标题切片）——
// 修订记录不复述退役子串字面（v1.50 行以「旧单文件口径」转述，不写「单文件零依赖」全串），
// 负向打全文含修订块（static-anchor-guard 纪律 3 手法先例：research-linkage-static-guard 同名函数）。
//
// 负向守护面 = 蓝图全文：「单文件零依赖」（§6.5 与 §11.23 的 assets 原型旧口径退役——§11.13
// 澄清级行「单文件 HTML（CSS/JS 全内联、零外部依赖…」不含该连续子串、主册「保真档位」词条的
// 澄清级定义不在本守护面，两处合法澄清级文本不受误伤）与「沿 dev-clarify 原型规格」（§11.23
// 旧正源指针退役——预览级规格分册取代）。docs/blueprints/README.md 负向：「暂拟」（保真档位
// 词条文件数 ≤5 由暂拟转定稿，主册全文该字样恰此一处）。
//
// 红证义务（docs/standards/static-anchor-guard.md 纪律 5）：每个正向锚逐处删除须红、每个负向锚
// 逐个写回须红，证据记票 Progress——本测试落盘时的反向审计在票 20261205-e0d8 执行。
//
// METHOD.md 零改动声明：grep 实证 METHOD（根 + assets 双份）无样张口径行（overview 仅出现在
// 目录树 / 归置原则 / 状态机表 / 投影受理面，均不涉样张保真口径），本票不动 METHOD——双份逐字
// 一致仍由 codeup-projection-sync.test.ts 整文件 diff 承载。

import { test } from 'node:test';
import assert from 'node:assert/strict';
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

const loadSurface = (rel: string): Surface => ({ label: rel, text: read(rel) });

const blueprintRel = path.join('docs', 'sdlc-skills-blueprint.md');
const blueprint = read(blueprintRel);

/**
 * 蓝图头部修订块：自 `> 版本 ` 行起、至首个 `## ` 标题之前（blueprint-wiring-static-guard
 * blueprintSpecText 的补读取面——修订记录行断言只打这里，规格行回退不假绿）。
 */
function blueprintRevisionText(full: string): string {
  const lines = full.split('\n');
  const blockStart = lines.findIndex((line) => line.startsWith('> 版本 '));
  const blockEnd = lines.findIndex((line) => line.startsWith('## '));
  if (blockStart === -1 || blockEnd === -1 || blockStart >= blockEnd) {
    throw new Error(
      `蓝图修订块定位失败，修订记录读取面不可信：\`> 版本 \` 行下标 ${blockStart}、首个 \`## \` 标题行下标 ${blockEnd}（从 0 起；应为前者 ≥ 0 且小于后者）`,
    );
  }
  return lines.slice(blockStart, blockEnd).join('\n');
}

const blueprintRevision: Surface = { label: `${blueprintRel}（修订块）`, text: blueprintRevisionText(blueprint) };

/** 蓝图规格行（剔除头部修订块）：正向锚打这里，修订记录复述不假绿。 */
function blueprintSpecText(full: string): string {
  const lines = full.split('\n');
  const blockStart = lines.findIndex((line) => line.startsWith('> 版本 '));
  const blockEnd = lines.findIndex((line) => line.startsWith('## '));
  if (blockStart === -1 || blockEnd === -1 || blockStart >= blockEnd) {
    throw new Error('蓝图修订块定位失败，规格行读取面不可信');
  }
  const specLines = lines.filter((_, index) => index < blockStart || index >= blockEnd);
  const strayRecords = specLines.filter((line) => line.startsWith('> **v')).length;
  if (strayRecords > 0) {
    throw new Error(`修订记录不在头部块内，规格行读取面不可信：整块剔除后仍有 ${strayRecords} 行以 \`> **v\` 开头`);
  }
  return specLines.join('\n');
}

const blueprintSpec: Surface = { label: `${blueprintRel}（规格行）`, text: blueprintSpecText(blueprint) };

/** 按起止标题切片抽取节读取面（位置钉法）；定位点缺失即抛错，不静默退化成全文。 */
function sectionBetween(full: string, startHeading: string, endHeading: string, label: string): Surface {
  const start = full.indexOf(startHeading);
  const end = full.indexOf(endHeading);
  if (start === -1 || end === -1 || start >= end) {
    throw new Error(`节切片定位失败（${startHeading} → ${endHeading}），${label} 读取面不可信`);
  }
  return { label, text: full.slice(start, end) };
}

const section8Overview = sectionBetween(blueprint, '### 决策点全表', '## 9.', `${blueprintRel}（§8 决策点全表）`);
const section65 = sectionBetween(blueprint, '### 6.5', '### 6.6', `${blueprintRel}（§6.5）`);
const section1122 = sectionBetween(blueprint, '### 11.22', '### 11.23', `${blueprintRel}（§11.22 design-ui）`);
const section1123 = sectionBetween(blueprint, '### 11.23', '### 11.24', `${blueprintRel}（§11.23 design-deliver）`);
const section1126 = sectionBetween(blueprint, '### 11.26', '## 12.', `${blueprintRel}（§11.26 dev-overview）`);

/** 从行集合中抽含锚的唯一行（表格行 / 词条行钉法）；零条或多条命中即抛错。 */
function uniqueLineContaining(surface: Surface, needle: string, label: string): Surface {
  const hits = surface.text.split('\n').filter((line) => line.includes(needle));
  if (hits.length !== 1) {
    throw new Error(`行抽取定位失败：${label} 在 ${surface.label} 命中 ${hits.length} 行（应恰 1 行），读取面不可信`);
  }
  return { label, text: hits[0] };
}

const row8Overview = uniqueLineContaining(section8Overview, '| dev-overview |', `${blueprintRel}（§8 dev-overview 行）`);
const rowSkillsOverview = uniqueLineContaining(loadSurface(path.join('docs', 'skills.md')), '[dev-overview]', 'docs/skills.md（dev-overview 行）');
const rowSkillsUi = uniqueLineContaining(loadSurface(path.join('docs', 'skills.md')), '[design-ui]', 'docs/skills.md（design-ui 行）');
const rowSkillsDeliver = uniqueLineContaining(loadSurface(path.join('docs', 'skills.md')), '[design-deliver]', 'docs/skills.md（design-deliver 行）');

const projectMaster = loadSurface(path.join('docs', 'blueprints', 'README.md'));
const termMock = uniqueLineContaining(projectMaster, '- **样张** ——', '主册共享术语节「样张」词条行');
const termFidelity = uniqueLineContaining(projectMaster, '- **保真档位（澄清级 / 预览级）** ——', '主册共享术语节「保真档位」词条行');

const glossaryLive = loadSurface('GLOSSARY.md');
const glossaryAsset = loadSurface(path.join('skills', 'setup-workspace', 'assets', 'GLOSSARY.md'));
const rowGlossaryOverviewLive = uniqueLineContaining(glossaryLive, '| overview |', 'GLOSSARY.md（overview 词条行）');
const rowGlossaryOverviewAsset = uniqueLineContaining(glossaryAsset, '| overview |', 'assets/GLOSSARY.md（overview 词条行）');

const readme = loadSurface('README.md');
const skillsList = loadSurface(path.join('docs', 'skills.md'));

/** 折行处理：去空白后比对——硬折行不在锚词里留痕迹。 */
const squeeze = (text: string): string => text.replace(/\s/g, '');

/** 正向：每个读取面都含每个锚词；缺失时逐条点名读取面与锚词。 */
function assertAnchored(surfaces: readonly Surface[], anchors: readonly string[]): void {
  const missing = surfaces.flatMap((target) =>
    anchors
      .filter((anchor) => !squeeze(target.text).includes(squeeze(anchor)))
      .map((anchor) => `${target.label} 缺「${anchor}」`),
  );
  assert.deepEqual(missing, [], `锚词缺失——样张两档制规则文本回退或措辞漂移：${missing.join('；')}`);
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

// ── 正向：蓝图修订块 v1.50（工票验收标准 3 后半——修订记录新版本行注明 spec 20261205-8685）──

test('蓝图修订块：v1.50 版本行注明 spec 20261205-8685，§11.26 落点与 §11.5 节号勘误留痕', () => {
  assertAnchored([blueprintRevision], [
    'v1.50',
    'spec 20261205-8685',
    // 节号勘误（spec 原文「§11.5 dev-overview 条目」引用错位，落 §11.26 新立——勘误以修订记录留痕）
    '§11.26',
    '§11.5',
  ]);
});

test('蓝图版本行随最新修订升至 1.64', () => {
  // 版本行钉点随最新修订同批更新（受守护文本再变时本测试与文档同批改；现为 v1.64，技能描述瘦身标准先行——description 收敛为职责句+触发句，spec 20261219-51cc / 票 20261219-bcae）
  assertAnchored([{ label: `${blueprintRel}（版本行）`, text: blueprint.split('\n').find((line) => line.startsWith('> 版本 ')) ?? '' }], ['版本 1.64']);
});

// ── 正向：蓝图 §8 dev-overview 出口 cell（工票验收标准 1——联动出样契约与变更范围注记）──

test('蓝图 §8 dev-overview 行：样张 UI 分支联动出样契约与「design-* 出口只指路不自动串联」变更范围注记在场（grep「联动出样」「样张链路」可核）', () => {
  assertAnchored([row8Overview], [
    '联动出样',
    '样张链路',
    // 变更范围注记（spec 方案段字面：约定就 overview 样张链路有意变更并同批修订）
    '「design-\\* 出口只指路不自动串联」约定就 overview 样张链路有意变更',
    // 三支各钉跨箭头整句（static-anchor-guard 纪律 1）
    'design 产物含「界面设计」节 → 引用 assets 原型 + 就地联动 design-deliver 复述',
    '无 assets → 就地联动 design-ui 生成预览级样张',
    '联动被拒或不可用 → 自产预览级兜底',
    // 降级纪律（spec R2 字面：每支联动一次尝试，被拒不重试直落兜底）
    '每支联动一次尝试，被拒不重试直落兜底',
  ]);
});

// ── 正向：蓝图 §11.26 dev-overview 条目（本版新立；spec 实现决策字面锚）──

test('蓝图 §11.26 dev-overview 条目：样张 UI 分支预览级规格五要素齐备（结构级变体 / 切换器 / 状态集 / 高密度假数据 / 组件观感）', () => {
  assertAnchored([section1126], [
    '≥2 个结构级变体',
    '切换器（按钮 + 键盘 ←/→ 循环',
    '正常/空/错误',
    '高密度假数据',
    '贴近目标项目组件观感',
  ]);
});

test('蓝图 §11.26 dev-overview 条目：文件数上限、零外部依赖、临时目录用完即弃口径在场（预览级规格，行数上限放开）', () => {
  assertAnchored([section1126], [
    '文件数 ≤5',
    '零外部依赖',
    '落系统临时目录不进仓库用完即弃',
  ]);
});

test('蓝图 §11.26 dev-overview 条目：三支出样次序三支整句与兜底标注在场', () => {
  assertAnchored([section1126], [
    '① design 产物含「界面设计」节 → 样张节直接引用 docs/designs/assets/ 原型路径不自产，走查时就地调 design-deliver 复述设计理念与使用方法',
    '② 无 assets → 用 Skill 工具就地联动 design-ui 生成（调用携带 spec 编号与样张范围），产出落临时目录后控制权回 overview',
    '③ 联动被拒或不可用 → overview 自产预览级兜底，差距清单标注「样张未经基线背书」，走查不中断',
    '每支联动一次尝试，被拒不重试直落兜底',
  ]);
});

test('蓝图 §11.26 dev-overview 条目：联动打开句在场（执行会话主动打开呈现，命令文案不是默认交付形态）', () => {
  assertAnchored([section1126], [
    '走查到样张节或联动交付时执行会话主动打开呈现',
    '命令文案不是默认交付形态',
    '回退给打开命令并说明原因',
  ]);
});

test('蓝图 §11.26 dev-overview 条目：章程改写句在场（保真两档制、不引入新范围承诺保留、挂真路由亮牌制可选支路）', () => {
  assertAnchored([section1126], [
    '预览级',
    '「禁高保真视觉稿」旧口径就样张节废止',
    '不引入新范围承诺',
    '样张里未决格子以决策点形式逐个指回差距清单，拍板落回 spec 与工单而不是总览里',
    '挂真路由为亮牌制可选支路',
    '用完即弃不进提交',
  ]);
});

test('蓝图 §11.26 dev-overview 条目：复核纪律句在场（交互逐项点通 + 无运行期报错，不过修复重验不进走查）', () => {
  assertAnchored([section1126], [
    '交互逐项点通',
    '无运行期报错',
    '不过修复重验后才进走查',
  ]);
});

// ── 正向：蓝图 §11.22 design-ui 条目（原型纪律升预览级 + 联动形态入口）──

test('蓝图 §11.22 design-ui 条目：原型纪律升预览级与文件数 ≤5 在场，预览级规格分册单一正源指针在位', () => {
  assertAnchored([section1122], [
    '原型纪律升预览级',
    '文件数 ≤5',
    '预览级',
  ]);
});

test('蓝图 §11.22 design-ui 条目：联动形态入口整句在场（用户等价说明口径承载、控制权交还、不触发常规出口的定稿指路）', () => {
  assertAnchored([section1122], [
    '约束输入取 spec 实现决策 + need FR + 用户走查原话（即「用户等价说明」口径）',
    '产出预览级样张与决策要点清单后控制权交还 overview',
    '联动模式不触发本技能常规出口的 design-deliver 定稿指路',
  ]);
});

// ── 正向：蓝图 §11.23 design-deliver 条目（复述形态，工票验收标准 2 之「复述形态」锚）──

test('蓝图 §11.23 design-deliver 条目：复述形态整句在场（设计理念与使用方法，不建改 design 产物、不定稿述标）', () => {
  assertAnchored([section1123], [
    '复述形态',
    '只做复述——样张的设计理念与使用方法',
    '不建改 design 产物、不定稿述标',
  ]);
});

// ── 正向：蓝图 §6.5 design 行（assets 原型口径改文件数上限，工票验收标准 2 之「文件数上限」锚）──

test('蓝图 §6.5 design 行：assets 原型预览级口径与文件数 ≤5 在场（行数上限口径退役）', () => {
  assertAnchored([section65], [
    '预览级',
    '文件数 ≤5',
  ]);
});

// ── 负向：旧口径退役（蓝图全文含修订块——v1.50 行只转述不复述退役子串字面）──

test('负向：蓝图全文「单文件零依赖」「沿 dev-clarify 原型规格」旧原型口径零命中（澄清级合法文本不在子串命中面）', () => {
  // 「单文件零依赖」是 assets 原型旧口径的稳定子串（§6.5 / §11.23 两处退役）；§11.13 澄清级
  // 行写作「单文件 HTML（CSS/JS 全内联、零外部依赖…」，主册保真档位词条澄清级定义不在本守护
  // 面——两处合法澄清级文本均不含该连续子串，不受误伤。
  // 「沿 dev-clarify 原型规格」是 §11.23 旧正源指针，预览级规格分册取代后全文零命中。
  assertRetiredAbsent([{ label: `${blueprintRel}（全文，含修订块）`, text: blueprint }], [
    '单文件零依赖',
    '沿 dev-clarify 原型规格',
  ]);
});

test('负向：蓝图 §11.23 节「四态、单文件零依赖」旧括注整段退役（预览级口径取代）', () => {
  // 旧括注「可点 HTML 原型（四态、单文件零依赖，沿 dev-clarify 原型规格）」整段退役的节级守卫——
  // 全文负向已拦连续子串，此处补节级读取面防他节回流措辞。
  assertRetiredAbsent([section1123], ['单文件零依赖，沿 dev-clarify 原型规格']);
});

// ── 正向：主册共享术语节（工票验收标准 3——「样张」词条含保真档位口径）──

test('主册共享术语节「样张」词条：保真档位口径在场（UI 分支预览级 + 澄清级专属边界）', () => {
  assertAnchored([termMock], [
    '保真档位',
    '预览级',
    '澄清级',
  ]);
});

test('主册共享术语节「保真档位」词条：文件数 ≤5 定稿口径在场', () => {
  assertAnchored([termFidelity], ['文件数 ≤5']);
});

test('负向：主册全文「暂拟」零命中（保真档位词条文件数上限由暂拟转定稿）', () => {
  assertRetiredAbsent([projectMaster], ['暂拟']);
});

test('主册修订记录段：v0.3 行注明 spec 20261205-8685 与样张词条档位对齐', () => {
  const revision = sectionBetween(projectMaster.text, '## 修订记录段', '## 待回写漂移', '主册修订记录段');
  assertAnchored([revision], ['v0.3', 'spec 20261205-8685', '样张']);
});

// ── 正向：docs/skills.md 三技能描述（工票验收标准 5 前半）──

test('docs/skills.md dev-overview 行：样张出样职责词在场', () => {
  assertAnchored([rowSkillsOverview], ['样张']);
});

test('docs/skills.md design-ui 行：原型预览级词在场', () => {
  assertAnchored([rowSkillsUi], ['预览级']);
});

test('docs/skills.md design-deliver 行：复述形态词在场', () => {
  assertAnchored([rowSkillsDeliver], ['复述']);
});

test('docs/skills.md：SKILL.md 链接唯一技能数 = 42（test-* 六技能 round 1 交付翻指 SKILL.md 同批翻转），标题计数 42', () => {
  const names = [...skillsList.text.matchAll(/skills\/([a-z-]+)\/SKILL\.md/g)].map((m) => m[1]);
  assert.equal(
    new Set(names).size,
    42,
    `docs/skills.md SKILL.md 链接唯一技能数应为 42（42 = 36 round 1 前已实现 + test-* 六技能随 spec 20261212-f428 round 1 交付翻指），实际 ${new Set(names).size}`,
  );
  assert.equal(skillsList.text.includes('技能清单（42 个）'), true, 'docs/skills.md 标题计数应保持「技能清单（42 个）」（42 = 全部已实现）');
});

// ── 正向：README 项目状态行（工票验收标准 5 前半——README 面落点）──

test('README：样张两档制交付句在场且技能总数 42（36 已实现 + test-* 六技能治理先行建设中）', () => {
  assertAnchored([readme], [
    '样张',
    'spec 20261205-8685',
    '42 个技能',
  ]);
});

// ── 正向：GLOSSARY 双副本 overview 词条样张口径行（工票验收标准 4——双副本随改口径行；一致性
// 由 codeup-projection-sync.test.ts 整文件 diff 承载，此处守护口径行本身在双侧在场）──

test('GLOSSARY 双副本 overview 词条行：样张保真两档制口径行双侧在场（活本 + assets）', () => {
  assertAnchored([rowGlossaryOverviewLive, rowGlossaryOverviewAsset], ['保真两档制', '预览级']);
});
