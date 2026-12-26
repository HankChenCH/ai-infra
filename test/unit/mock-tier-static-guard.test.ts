// 样张保真三档制规则文本静态守护（need 20261220-db3f / spec 20261220-f517 实现决策「规则文本同步
// （R1 + 同步面）」/ 测试决策 seam ①，票 20261220-bd6c；蓝图 v1.72 治理先行同批落锚；前史：
// 样张保真两档制守护，spec 20261205-8685 / 票 20261205-e0d8 / 蓝图 v1.50）。
//
// 守护边界（哪些文件哪些句受守护）——被守护文件六份（蓝图占修订块与规格行两个守护位，共七组）：
// - docs/sdlc-skills-blueprint.md §8 决策点表 dev-overview 出口 cell：样张 UI 分支联动出样契约句
//   （「联动出样」「样张链路」）与「design-* 出口只指路不自动串联」约定就 overview 样张链路的
//   有意变更范围注记句。
// - docs/sdlc-skills-blueprint.md 修订块：v1.50 版本行（两档制前史锚）与 v1.72 版本行（三档制
//   本批——注明 need 20261220-db3f / spec 20261220-f517 / 票 20261220-bd6c）。
// - docs/sdlc-skills-blueprint.md §11.13 dev-clarify 条目：原型调研 × design-ui 联动条（出样
//   高保真级 / 回退澄清级自产 / need 定稿留档动线）。
// - docs/sdlc-skills-blueprint.md §11.22 design-ui 条目：档位判定、双调用方联动入口、手动形态
//   维持预览级、出口运行后复核适配；§11.23 design-deliver 条目：复述形态（零改动仍守护防回退）；
//   §6.5 design 行：assets 目录谱系两形态（design-id 述标定稿 / need-id 澄清期原型留档）。
// - docs/sdlc-skills-blueprint.md §11.26 dev-overview 条目：样张节三档制规格（高保真级首选档 /
//   预览级回退档九要素）、出样次序（引用优先 + 判档）、联动打开、章程改写、复核纪律、错档禁止
//   三档化。
// - docs/blueprints/README.md 共享术语节：「样张」词条三档口径、「保真档位（澄清级 / 预览级 /
//   高保真级）」词条、「高保真级」词条留档物形态；修订记录段 v0.3（前史）与 v0.13（本批）。
// - docs/skills.md（dev-clarify / dev-overview / design-ui / design-deliver 四行描述 + 计数锚：
//   标题总数 42、SKILL.md 链接唯一技能数 42）、README.md（项目状态行：两档制前史句 + 三档制
//   本批句 + 42 总数）、GLOSSARY.md 与 skills/setup-workspace/assets/GLOSSARY.md（overview 词条
//   行三档口径，双副本）。
//
// 比对形态：正向 = 去空白后字面 includes（受守护 Markdown 有硬折行，全文与锚词两侧同规去空白）；
// 负向 = 去空白后零命中。正向锚只打规格行 / 节级读取面（整块剔除头部修订块或按节标题切片）——
// 修订记录不复述退役子串字面；负向打全文含修订块（static-anchor-guard 纪律 3）。
//
// 负向守护面 = 蓝图全文：「单文件零依赖」（§6.5 / §11.23 assets 原型旧口径退役；§11.13 澄清级行
// 「单文件 HTML（CSS/JS 全内联、零外部依赖…」不含该连续子串、主册保真档位词条澄清级定义不在本
// 守护面，两处合法澄清级文本不受误伤）、「沿 dev-clarify 原型规格」（§11.23 旧正源指针退役）、
// 三条两档制退役句稳定子串（本批退役：旧 §8 cell「节 → 引用 assets 原型 + 就地联动
// design-deliver 复述」、旧 §11.26 支①「节 → 样张节直接引用 docs/designs/assets/ 原型路径不自产」
// 与旧支②「② 无 assets → 用 Skill 工具就地联动 design-ui 生成」——各自在蓝图全文唯一落点为被
// 改写的规格行，修订块不复述其字面）。docs/blueprints/README.md 负向：「暂拟」（保真档位词条
// 文件数 ≤5 由暂拟转定稿，主册全文该字样恰此一处）。
//
// 反向审计边界（纪律 5）：本测试落盘批执行——逐处删除每个正向锚词的每一处出现须红、逐个写回每个
// 负向锚须红，红证留票 Progress；守护范围不含 §11.23 触发行「引用 assets 原型的出样第一支」旧措辞
// （语义兼容支①扩展，非退役句）、不含 preview-prototype.md 分册本体（归票 20261220-93bb 走查面）。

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
const section1113 = sectionBetween(blueprint, '### 11.13', '### 11.14', `${blueprintRel}（§11.13 dev-clarify）`);
const section1122 = sectionBetween(blueprint, '### 11.22', '### 11.23', `${blueprintRel}（§11.22 design-ui）`);
const section1123 = sectionBetween(blueprint, '### 11.23', '### 11.24', `${blueprintRel}（§11.23 design-deliver）`);
const section1126 = sectionBetween(blueprint, '### 11.26', '### 11.27', `${blueprintRel}（§11.26 dev-overview）`);

/** 从行集合中抽含锚的唯一行（表格行 / 词条行钉法）；零条或多条命中即抛错。 */
function uniqueLineContaining(surface: Surface, needle: string, label: string): Surface {
  const hits = surface.text.split('\n').filter((line) => line.includes(needle));
  if (hits.length !== 1) {
    throw new Error(`行抽取定位失败：${label} 在 ${surface.label} 命中 ${hits.length} 行（应恰 1 行），读取面不可信`);
  }
  return { label, text: hits[0] };
}

const row8Overview = uniqueLineContaining(section8Overview, '| dev-overview |', `${blueprintRel}（§8 dev-overview 行）`);
const skillsList = loadSurface(path.join('docs', 'skills.md'));
const rowSkillsClarify = uniqueLineContaining(skillsList, '[dev-clarify]', 'docs/skills.md（dev-clarify 行）');
const rowSkillsOverview = uniqueLineContaining(skillsList, '[dev-overview]', 'docs/skills.md（dev-overview 行）');
const rowSkillsUi = uniqueLineContaining(skillsList, '[design-ui]', 'docs/skills.md（design-ui 行）');
const rowSkillsDeliver = uniqueLineContaining(skillsList, '[design-deliver]', 'docs/skills.md（design-deliver 行）');

const projectMaster = loadSurface(path.join('docs', 'blueprints', 'README.md'));
const termMock = uniqueLineContaining(projectMaster, '- **样张** ——', '主册共享术语节「样张」词条行');
const termFidelity = uniqueLineContaining(projectMaster, '- **保真档位（澄清级 / 预览级 / 高保真级）** ——', '主册共享术语节「保真档位」词条行');
const termHifi = uniqueLineContaining(projectMaster, '- **高保真级** ——', '主册共享术语节「高保真级」词条行');

const glossaryLive = loadSurface('GLOSSARY.md');
const glossaryAsset = loadSurface(path.join('skills', 'setup-workspace', 'assets', 'GLOSSARY.md'));
const rowGlossaryOverviewLive = uniqueLineContaining(glossaryLive, '| overview |', 'GLOSSARY.md（overview 词条行）');
const rowGlossaryOverviewAsset = uniqueLineContaining(glossaryAsset, '| overview |', 'assets/GLOSSARY.md（overview 词条行）');

const readme = loadSurface('README.md');

/** 折行处理：去空白后比对——硬折行不在锚词里留痕迹。 */
const squeeze = (text: string): string => text.replace(/\s/g, '');

/** 正向：每个读取面都含每个锚词；缺失时逐条点名读取面与锚词。 */
function assertAnchored(surfaces: readonly Surface[], anchors: readonly string[]): void {
  const missing = surfaces.flatMap((target) =>
    anchors
      .filter((anchor) => !squeeze(target.text).includes(squeeze(anchor)))
      .map((anchor) => `${target.label} 缺「${anchor}」`),
  );
  assert.deepEqual(missing, [], `锚词缺失——样张三档制规则文本回退或措辞漂移：${missing.join('；')}`);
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

// ── 正向：蓝图修订块 v1.50（两档制前史锚，历史记录不回改）──

test('蓝图修订块：v1.50 版本行注明 spec 20261205-8685，§11.26 落点与 §11.5 节号勘误留痕', () => {
  assertAnchored([blueprintRevision], [
    'v1.50',
    'spec 20261205-8685',
    // 节号勘误（spec 原文「§11.5 dev-overview 条目」引用错位，落 §11.26 新立——勘误以修订记录留痕）
    '§11.26',
    '§11.5',
  ]);
});

// ── 正向：蓝图修订块 v1.72（本批——三档制治理先行）──

test('蓝图修订块：v1.72 版本行注明 need 20261220-db3f / spec 20261220-f517 / 票 20261220-bd6c 与三档制要点', () => {
  assertAnchored([blueprintRevision], [
    'v1.72',
    'need 20261220-db3f',
    'spec 20261220-f517',
    '20261220-bd6c',
    '保真三档制',
    'assets 存在即引用',
    '高保真级',
    '源码快照 + 运行说明落 docs/designs/assets/<need-id>/',
  ]);
});

test('蓝图版本行随最新修订升至 1.74', () => {
  // 版本行钉点随最新修订同批更新（受守护文本再变时本测试与文档同批改；现为 v1.74，
  // dev-overview 走查讲标化治理先行——四段讲述形态规格落册与留痕降级，票 20261226-49e3）
  assertAnchored([{ label: `${blueprintRel}（版本行）`, text: blueprint.split('\n').find((line) => line.startsWith('> 版本 ')) ?? '' }], ['版本 1.74']);
});

// ── 正向：蓝图 §8 dev-overview 出口 cell（联动出样契约与变更范围注记）──

test('蓝图 §8 dev-overview 行：样张 UI 分支联动出样契约与「design-* 出口只指路不自动串联」变更范围注记在场', () => {
  assertAnchored([row8Overview], [
    '联动出样',
    '样张链路',
    // 变更范围注记
    '「design-\\* 出口只指路不自动串联」约定就 overview 样张链路有意变更',
    // 引用优先支（跨箭头整句，static-anchor-guard 纪律 1；载体语境词随 v1.74 讲述形态改写）
    'assets 存在（need 名下留档原型或 design 产物 assets，同位同权）→ 样张段落直接引用 + 不联动不重做',
    // 判档两支整句
    '无留档原型 → 判档：有样式依赖可同源 → 就地联动 design-ui 生成高保真级样张',
    'greenfield 或依赖对齐不可用 → 亮牌降预览级 → 就地联动 design-ui 生成预览级样张',
    // 兜底与降级纪律
    '联动再败 → 自产预览级兜底',
    '每支联动一次尝试，被拒不重试直落兜底',
  ]);
});

// ── 正向：蓝图 §11.13 dev-clarify 条目（原型调研 × design-ui 联动 + 定稿留档步）──

test('蓝图 §11.13 dev-clarify 条目：原型调研联动出高保真级与被拒回退澄清级自产在场', () => {
  assertAnchored([section1113], [
    '原型调研 × design-ui 联动（出样高保真级',
    '调用携带 need 编号与决策点范围，调用方声明档位 = 高保真级',
    '联动被拒或不可用 → 回校准阶梯④澄清级自产并亮牌说明',
    '出样拍板照旧写回 need 场景节',
  ]);
});

test('蓝图 §11.13 dev-clarify 条目：need 定稿留档动线在场（源码快照 + 运行说明、修订同步改、未引用保留）', () => {
  assertAnchored([section1113], [
    'need 定稿时对经拍板确认的高保真原型执行留档——源码快照 + 运行说明落',
    '路径记入 need 正文',
    'need 修订重入且修订涉及原型 → assets 内同步修改并重走确认',
    '未被下游引用的原型按 assets 知识档语义保留、不主动清理',
    '澄清级样品不留档（用完即弃不变）',
  ]);
});

test('蓝图 §11.13 dev-clarify 条目：决策点② 定稿批留档指针在场（澄清级规格与阶梯④纪律零改动不被本条触碰）', () => {
  assertAnchored([section1113], [
    '同批对经拍板确认的高保真原型执行留档（原型调研 × design-ui 联动线',
  ]);
});

// ── 正向：蓝图 §11.26 dev-overview 条目（样张节三档制规格）──

test('蓝图 §11.26 dev-overview 条目：三档制规格句在场（高保真级首选档 / 预览级回退档 / 留档物形态）', () => {
  assertAnchored([section1126], [
    '样张段落（UI 分支三档制规格）',
    '高保真级首选档——有样式依赖项目的出样档',
    '与目标项目同款依赖同源样式、项目内临时入口 dev server 运行、留档物为源码快照 + 运行说明',
    '规格沿高保真级规格分册',
    '预览级回退档——greenfield 或依赖对齐不可用时亮牌降档出样',
  ]);
});

test('蓝图 §11.26 dev-overview 条目：预览级九要素在场（结构级变体 / 切换器 / 状态集 / 高密度假数据 / 组件观感）', () => {
  assertAnchored([section1126], [
    '≥2 个结构级变体',
    '切换器（按钮 + 键盘 ←/→ 循环',
    '正常/空/错误',
    '高密度假数据',
    '贴近目标项目组件观感',
    '文件数 ≤5',
    // 样张节独占字面（带括注）——章程改写句「预览级「零外部依赖」口径…有意推翻」含裸「零外部依赖」，
    // 裸锚会被其兜绿（static-anchor-guard 纪律 2 同句遮蔽，票 20261220-bd6c 标准轴阻断检出）
    '零外部依赖（不引 CDN/框架/组件库）',
    '落系统临时目录不进仓库用完即弃',
  ]);
});

test('蓝图 §11.26 dev-overview 条目：出样次序（引用优先 + 判档）三支整句与兜底标注在场', () => {
  assertAnchored([section1126], [
    '出样次序（引用优先 + 判档判定）',
    '① assets 存在（need 名下留档原型或 design 产物 assets，同位同权）→ 样张段落直接引用不自产，不联动不重做',
    '复述分叉：design 档走查时就地调 design-deliver 复述设计理念与使用方法，need 档样张段落自述使用方法与拍板要点',
    '走查发现原型与 spec 出入 → 问题清单三路归置（回 dev-spec），不现场改原型、不现场重出样',
    '② 无留档原型 → 判档：有样式依赖可同源 → 用 Skill 工具就地联动 design-ui 生成高保真级样张（调用携带 spec 编号与样张范围并声明档位）',
    'greenfield 或依赖对齐不可用 → 亮牌降预览级：就地联动 design-ui 生成预览级样张',
    '③ 联动被拒或不可用 → overview 自产预览级兜底，问题清单标注「样张未经基线背书」，走查不中断',
    '每支联动一次尝试，被拒不重试直落兜底',
  ]);
});

test('蓝图 §11.26 dev-overview 条目：联动打开句在场（讲述交付后集中打开全部样张，命令文案不是默认交付形态）', () => {
  assertAnchored([section1126], [
    '讲述交付后集中打开全部样张',
    '执行会话主动打开呈现',
    '命令文案不是默认交付形态',
    '回退给打开命令并说明原因',
  ]);
});

test('蓝图 §11.26 dev-overview 条目：章程改写句在场（保真三档制、预览级零依赖口径有意推翻范围、澄清级不动）', () => {
  assertAnchored([section1126], [
    '章程改写（保真三档制）',
    '澄清级一字不动',
    '高保真级为首选出样档',
    '预览级「零外部依赖」口径就联动生成支被 spec 20261220-f517 有意推翻',
    '高保真级复用目标项目既有依赖树与样式配置，mock/stub 不接真数据禁令保留',
    '预览级转回退档（greenfield / 依赖对齐不可用时亮牌降档）',
    '「禁高保真视觉稿」旧口径就样张段落废止',
    '不引入新范围承诺',
    '样张里未决格子以决策点形式逐个指回问题清单，拍板落回 spec 与工单而不是讲述里',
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

test('蓝图 §11.26 dev-overview 条目：错档禁止三档化（澄清级提问工具 / 高保真级首选 / 预览级回退档）', () => {
  assertAnchored([section1126], [
    '保真档位错档——澄清级是提问工具，高保真级是首选走查样张、预览级是回退档',
  ]);
});

// ── 正向：蓝图 §11.22 design-ui 条目（档位判定 + 双调用方联动 + 手动形态预览级）──

test('蓝图 §11.22 design-ui 条目：原型纪律档位判定与高保真级分册单一正源指针在位', () => {
  assertAnchored([section1122], [
    '原型纪律改档位判定（保真三档制）',
    '联动调用方随调用声明档位（高保真级 / 预览级），本技能按声明档位执行',
    '高保真级规格以独立 references 分册承载、单一正源，dev-clarify / dev-overview / design-ui 三方引用之',
    '预览级规格沿预览级规格分册（回退档——greenfield 或依赖对齐不可用时亮牌降档）',
    '文件数 ≤5',
  ]);
});

test('蓝图 §11.22 design-ui 条目：双调用方联动入口整句在场（两口径、声明档位、控制权交还、不触发定稿指路）', () => {
  assertAnchored([section1122], [
    '联动形态（被 dev-overview 或 dev-clarify 联动调用时）',
    'dev-overview 口径 = spec 实现决策 + need FR + 用户走查原话',
    'dev-clarify 口径 = need FR + 用户原话',
    '调用方随调用声明档位，产出对应档位样张与决策要点清单后控制权交还调用方',
    '联动模式不触发本技能常规出口的 design-deliver 定稿指路',
    '手动形态（brief 述标链）维持预览级不变，升高保真归下一轮候选',
  ]);
});

test('蓝图 §11.22 design-ui 条目：出口适配高保真档（运行后复核——dev server 运行、控制台零报错）', () => {
  assertAnchored([section1122], [
    '高保真级原型随调用方链路走——澄清期随 dev-clarify 拍板留档、走查期控制权回 overview',
    '高保真级为运行后复核——dev server 运行、控制台零报错',
  ]);
});

// ── 正向：蓝图 §11.23 design-deliver 条目（复述形态，零改动仍守护防回退）──

test('蓝图 §11.23 design-deliver 条目：复述形态整句在场（设计理念与使用方法，不建改 design 产物、不定稿述标）', () => {
  assertAnchored([section1123], [
    '复述形态',
    '只做复述——样张的设计理念与使用方法',
    '不建改 design 产物、不定稿述标',
  ]);
});

// ── 正向：蓝图 §6.5 design 行（assets 目录谱系两形态）──

test('蓝图 §6.5 design 行：assets 目录谱系两形态在场（design-id 述标定稿 / need-id 澄清期留档）与预览级口径保持', () => {
  assertAnchored([section65], [
    '预览级',
    '文件数 ≤5',
    'assets 目录谱系含两形态——design-id（述标定稿原型，经 design-deliver 定稿）与 need-id（澄清期原型留档：源码快照 + 运行说明，随 need 定稿落盘、不经 design-deliver）',
  ]);
});

// ── 负向：旧口径退役（蓝图全文含修订块——修订块不复述退役子串字面）──

test('负向：蓝图全文两档制退役句与旧原型口径零命中（澄清级合法文本不在子串命中面）', () => {
  // 「单文件零依赖」是 assets 原型旧口径的稳定子串（§6.5 / §11.23 两处退役）；§11.13 澄清级
  // 行写作「单文件 HTML（CSS/JS 全内联、零外部依赖…」，主册保真档位词条澄清级定义不在本守护
  // 面——两处合法澄清级文本均不含该连续子串，不受误伤。
  // 「沿 dev-clarify 原型规格」是 §11.23 旧正源指针，预览级规格分册取代后全文零命中。
  // 三条两档制退役句稳定子串（v1.72 本批退役）：旧 §8 cell 引用支半句、旧 §11.26 支① / 支②
  // 整句——各自唯一落点为被改写的规格行，修订块不复述其字面（v1.50 行以「assets 引用」转述，
  // 不含下列连续子串）。
  assertRetiredAbsent([{ label: `${blueprintRel}（全文，含修订块）`, text: blueprint }], [
    '单文件零依赖',
    '沿 dev-clarify 原型规格',
    '节 → 引用 assets 原型 + 就地联动 design-deliver 复述',
    '节 → 样张节直接引用 docs/designs/assets/ 原型路径不自产',
    '② 无 assets → 用 Skill 工具就地联动 design-ui 生成',
  ]);
});

test('负向：蓝图 §11.23 节「四态、单文件零依赖」旧括注整段退役（预览级口径取代）', () => {
  // 旧括注「可点 HTML 原型（四态、单文件零依赖，沿 dev-clarify 原型规格）」整段退役的节级守卫——
  // 全文负向已拦连续子串，此处补节级读取面防他节回流措辞。
  assertRetiredAbsent([section1123], ['单文件零依赖，沿 dev-clarify 原型规格']);
});

// ── 正向：主册共享术语节（三档制词条批）──

test('主册共享术语节「样张」词条：保真三档制口径在场（高保真级首选 / 预览级回退 / 澄清级专属边界）', () => {
  assertAnchored([termMock], [
    '保真档位三档',
    '高保真级首选',
    '预览级回退',
    '澄清级规格专属 dev-clarify 校准阶梯',
    '留档物源码快照 + 运行说明落 docs/designs/assets/<need-id>/',
  ]);
});

test('主册共享术语节「保真档位」词条：三档定义齐备（澄清级 JBGE / 预览级回退档 / 高保真级首选档）', () => {
  assertAnchored([termFidelity], [
    '三档规格',
    '高保真级 = 首选档，dev-clarify 原型调研联动与 dev-overview 联动生成支用（有样式依赖项目）',
    'mock/stub 不接真数据',
    '留档物源码快照 + 运行说明落 docs/designs/assets/<need-id>/',
    '三档制随 need 20261220-db3f 扩档、spec 20261220-f517 治理先行对齐',
  ]);
});

test('主册共享术语节「高保真级」词条：留档物形态与 spec 谱系括注在场', () => {
  assertAnchored([termHifi], [
    '源码快照 + 运行说明（落 docs/designs/assets/<need-id>/）',
    '词条登记随澄清期双语态登记，三档制规格随 spec 20261220-f517 治理先行对齐',
  ]);
});

test('负向：主册全文「暂拟」零命中（保真档位词条文件数上限由暂拟转定稿，历史状态不回潮）', () => {
  assertRetiredAbsent([projectMaster], ['暂拟']);
});

test('主册修订记录段：v0.3 前史行与本批 v0.24 / v0.25 行各自注明对应 spec', () => {
  const revision = sectionBetween(projectMaster.text, '## 修订记录段', '## 待回写漂移', '主册修订记录段');
  assertAnchored([revision], [
    'v0.3',
    'spec 20261205-8685',
    '样张',
    'v0.24',
    'v0.25',
    'spec 20261220-f517',
    '保真三档制词条批',
  ]);
});

// ── 正向：docs/skills.md 四技能描述行 ──

test('docs/skills.md dev-clarify 行：原型调研联动 design-ui 与定稿留档职责词在场', () => {
  assertAnchored([rowSkillsClarify], ['design-ui', '高保真', '留档']);
});

test('docs/skills.md dev-overview 行：样张出样职责词与三档制口径在场', () => {
  assertAnchored([rowSkillsOverview], ['样张', '保真三档制', 'assets 存在即引用']);
});

test('docs/skills.md design-ui 行：原型档位判定词在场（高保真级首选 / 预览级回退）', () => {
  assertAnchored([rowSkillsUi], ['预览级', '高保真级首选']);
});

test('docs/skills.md design-deliver 行：复述形态词在场', () => {
  assertAnchored([rowSkillsDeliver], ['复述']);
});

test('docs/skills.md：SKILL.md 链接唯一技能数 = 42，标题计数 42', () => {
  const names = [...skillsList.text.matchAll(/skills\/([a-z-]+)\/SKILL\.md/g)].map((m) => m[1]);
  assert.equal(
    new Set(names).size,
    42,
    `docs/skills.md SKILL.md 链接唯一技能数应为 42，实际 ${new Set(names).size}`,
  );
  assert.equal(skillsList.text.includes('技能清单（42 个）'), true, 'docs/skills.md 标题计数应保持「技能清单（42 个）」（42 = 全部已实现）');
});

// ── 正向：README 项目状态行（两档制前史句 + 三档制本批句并存）──

test('README：样张两档制前史句与三档制交付句在场且技能总数 42', () => {
  assertAnchored([readme], [
    '样张',
    'spec 20261205-8685',
    'spec 20261220-f517',
    '42 个技能',
  ]);
});

// ── 正向：GLOSSARY 双副本 overview 词条样张口径行（三档口径；一致性由
// codeup-projection-sync.test.ts 整文件 diff 承载，此处守护口径行本身在双侧在场）──

test('GLOSSARY 双副本 overview 词条行：样张保真三档制口径行双侧在场（活本 + assets）', () => {
  assertAnchored([rowGlossaryOverviewLive, rowGlossaryOverviewAsset], ['保真三档制', '预览级', '高保真级首选']);
});
