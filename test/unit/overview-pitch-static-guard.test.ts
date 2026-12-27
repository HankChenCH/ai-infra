// dev-overview 走查讲标化治理先行静态守护（need 20261226-1a25 / spec 20261226-5078 实现
// 决策「规则文本同步（A2 同步面）」与「守卫测试翻转（db3f 先例）」的同步面负向锚，票
// 20261226-49e3；蓝图 v1.74 治理先行同批落锚）。
//
// 守护边界（哪些文件哪些句受守护）——被守护文件四份（蓝图占修订块 / §8 cell / §11.26 三个
// 守护位，共五组）：
// - docs/sdlc-skills-blueprint.md §11.26 dev-overview 条目：四段讲述合成（结论先行开场 /
//   旅程轴分端 / 样张段落 / 末尾收口）、一次给全交付、留痕降级、全景矩阵内化、收口确认
//   门禁、重入三支、联动打开时点（讲述交付后集中打开）。
// - docs/sdlc-skills-blueprint.md §8 决策点表 dev-overview 行：出口 cell 讲述走查确认句
//   （走查确认语义不变）。
// - docs/sdlc-skills-blueprint.md 修订块：v1.74 版本行（need 20261226-1a25 / spec
//   20261226-5078 / 票 20261226-49e3 溯源）。
// - docs/blueprints/README.md 共享术语节：「总览（overview）」「走查」词条讲述口径与
//   「讲述」词条登记（修订记录段历史行零退役字面——grep 实证——故主册负向打全文）。
// - GLOSSARY.md 与 skills/setup-workspace/assets/GLOSSARY.md：overview 词条行讲述口径
//   （双份一致性由 codeup-projection-sync.test.ts 整文件 diff 承载，此处守护口径行本身
//   在双侧在场）。
// - docs/skills.md：dev-overview 行讲述形态描述。
//
// 比对形态：正向 = 去空白后字面 includes（受守护 Markdown 有硬折行，全文与锚词两侧同规
// 去空白）；负向 = 去空白后零命中。正向锚打规格行 / 节级读取面（蓝图整块剔除头部修订块
// 或按节标题切片；主册词条行抽取）；负向锚打规格行读取面（蓝图剔除修订块——修订块历史行
// 含退役字面，属历史记录不属同步面，v1.50 先例「本记录不复述退役子串字面」只约束新记录行）
// 与主册 / GLOSSARY 双份 / docs/skills.md 全文（static-anchor-guard 纪律 3 的本票落法，
// 边界见各负向用例头注）。
//
// 负向守护面 = 五节退役词稳定子串六条：「五节总览」「固定五节」（合成产物形态退役）、
// 「全景一行」「黄金场景走查」「差距清单」（退役节名 / 退役清单名——「全景矩阵」合法保留
// 为合成期内部找缝工具不作正文节，不在负向面）、「样张节」（载体语境词退役，一律改
// 「样张段落」）。docs/overviews/ 过程档、docs/specs、docs/needs、docs/research 历史知识档
// 与修订块历史行不在守护面（历史记录不回改；spec 20261226-5078「有意变更留痕」节口径）。
//
// 反向审计边界（纪律 5）：本测试落盘批执行——逐处删除每个正向锚词的每一处出现须红、逐个
// 写回每个负向锚到其守护读取面须红，红证留票 Progress；守护范围不含 dev-overview
// SKILL.md 与 check.sh overview 节清单（归票 20261226-7726 / 20261226-7352 实现批翻转）。
// 评审修复批补列推迟同步面（grep 实证在盘、仍不在本测试守护面）：design-ui / design-deliver
// SKILL.md 正文四处镜像载体语境词（归 7726）、docs/METHOD.md + assets/METHOD.md 双份
// validate 行「总览五节」句（归 7352）、skills/setup-workspace/assets/check.sh 五节清单
// 副本（归 7352 双份同批）。
// 次数钉法局限声明（纪律 2）：修订块要点词锚「四段讲述」「留痕降级」在 v1.74 行内多处
// 出现，不承载逐处删除红义务——本用例契约由溯源强钉（v1.74 / need / spec / 票号独占
// 字面）承载。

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

/** 蓝图修订块边界：自 `> 版本 ` 行起、至首个 `## ` 标题之前；定位失败即抛错，不静默。 */
function revisionBounds(full: string): { blockStart: number; blockEnd: number } {
  const lines = full.split('\n');
  const blockStart = lines.findIndex((line) => line.startsWith('> 版本 '));
  const blockEnd = lines.findIndex((line) => line.startsWith('## '));
  if (blockStart === -1 || blockEnd === -1 || blockStart >= blockEnd) {
    throw new Error(
      `蓝图修订块定位失败，读取面不可信：\`> 版本 \` 行下标 ${blockStart}、首个 \`## \` 标题行下标 ${blockEnd}（从 0 起；应为前者 ≥ 0 且小于后者）`,
    );
  }
  return { blockStart, blockEnd };
}

const revisionBlock = (full: string): string => {
  const lines = full.split('\n');
  const { blockStart, blockEnd } = revisionBounds(full);
  return lines.slice(blockStart, blockEnd).join('\n');
};

/** 蓝图规格行（剔除头部修订块）；剔除后仍残留修订记录行即抛错，不静默退化。 */
const blueprintSpecText = (full: string): string => {
  const lines = full.split('\n');
  const { blockStart, blockEnd } = revisionBounds(full);
  const specLines = lines.filter((_, index) => index < blockStart || index >= blockEnd);
  const strayRecords = specLines.filter((line) => line.startsWith('> **v')).length;
  if (strayRecords > 0) {
    throw new Error(`修订记录不在头部块内，规格行读取面不可信：整块剔除后仍有 ${strayRecords} 行以 \`> **v\` 开头`);
  }
  return specLines.join('\n');
};

const blueprintSpec: Surface = { label: `${blueprintRel}（规格行）`, text: blueprintSpecText(blueprint) };
const blueprintRevision: Surface = { label: `${blueprintRel}（修订块）`, text: revisionBlock(blueprint) };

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

const projectMaster = loadSurface(path.join('docs', 'blueprints', 'README.md'));
const termOverviewMaster = uniqueLineContaining(projectMaster, '- **总览（overview）** ——', '主册共享术语节「总览（overview）」词条行');
const termWalkthroughMaster = uniqueLineContaining(projectMaster, '- **走查** ——', '主册共享术语节「走查」词条行');
const termPitchMaster = uniqueLineContaining(projectMaster, '- **讲述** ——', '主册共享术语节「讲述」词条行');

const glossaryLive = loadSurface('GLOSSARY.md');
const glossaryAsset = loadSurface(path.join('skills', 'setup-workspace', 'assets', 'GLOSSARY.md'));
const rowGlossaryOverviewLive = uniqueLineContaining(glossaryLive, '| overview |', 'GLOSSARY.md（overview 词条行）');
const rowGlossaryOverviewAsset = uniqueLineContaining(glossaryAsset, '| overview |', 'assets/GLOSSARY.md（overview 词条行）');

const skillsList = loadSurface(path.join('docs', 'skills.md'));
const rowSkillsOverview = uniqueLineContaining(skillsList, '[dev-overview]', 'docs/skills.md（dev-overview 行）');

/** 折行处理：去空白后比对——硬折行不在锚词里留痕迹。 */
const squeeze = (text: string): string => text.replace(/\s/g, '');

/** 正向：每个读取面都含每个锚词；缺失时逐条点名读取面与锚词。 */
function assertAnchored(surfaces: readonly Surface[], anchors: readonly string[]): void {
  const missing = surfaces.flatMap((target) =>
    anchors
      .filter((anchor) => !squeeze(target.text).includes(squeeze(anchor)))
      .map((anchor) => `${target.label} 缺「${anchor}」`),
  );
  assert.deepEqual(missing, [], `锚词缺失——讲述形态规则文本回退或措辞漂移：${missing.join('；')}`);
}

/** 负向：每个读取面都不含任何退役锚词；命中时逐条点名读取面与锚词。 */
function assertRetiredAbsent(surfaces: readonly Surface[], anchors: readonly string[]): void {
  const hits = surfaces.flatMap((target) =>
    anchors
      .filter((anchor) => squeeze(target.text).includes(squeeze(anchor)))
      .map((anchor) => `${target.label} 出现「${anchor}」`),
  );
  assert.deepEqual(hits, [], `五节旧口径回潮：${hits.join('；')}`);
}

// ── 正向：蓝图修订块 v1.74（本批——讲述形态治理先行溯源）──

test('蓝图修订块：v1.74 版本行注明 need 20261226-1a25 / spec 20261226-5078 / 票 20261226-49e3 与讲述形态要点', () => {
  assertAnchored([blueprintRevision], [
    'v1.74',
    'need 20261226-1a25',
    'spec 20261226-5078',
    '20261226-49e3',
    '四段讲述',
    '留痕降级',
    '讲述正文不落盘',
  ]);
});

// ── 正向：蓝图 §11.26 dev-overview 条目（四段讲述合成）──

test('蓝图 §11.26：四段讲述名齐备且一次给全交付（结论先行开场 / 旅程轴分端 / 样张段落 / 末尾收口）', () => {
  assertAnchored([section1126], [
    // 四段名（spec FR-1 验收场景字面：结论先行开场 / 旅程轴分端讲述 / 样张段落 / 末尾收口）
    '① 结论先行开场',
    '② 旅程轴分端讲述',
    '③ 样张段落',
    '④ 末尾收口',
    // 一次给全交付形态（乙方讲标形态）
    '会话回复一次给全交付（乙方讲标形态）',
    // 结论先行开场兼长度摘要、不设硬上限（E7 防线）
    '兼长度摘要',
    '不设硬上限',
    // 旅程轴分端 = story mapping，业务逻辑口径 = 用户可见行为 + 关键业务规则
    'story mapping 旅程叙事',
    '用户可见行为 + 关键业务规则，不碰实现机制',
  ]);
});

test('蓝图 §11.26：留痕降级在场（frontmatter + 问题清单拍板记录 + 归置记录，讲述正文不落盘）', () => {
  assertAnchored([section1126], [
    // 留痕三件套（spec FR-5 验收场景字面；features 布局起留痕落需求文件夹 overview-<NN>.md，票 20261227-0f4e 同批改锚）
    '需求文件夹内 `overview-<NN>.md` 只存 frontmatter（id / spec / status / created / reviewed）+ 问题清单拍板记录 + 归置记录',
    '讲述正文不落盘',
  ]);
});

test('蓝图 §11.26：全景矩阵内化为合成期找缝工具（不落盘不作正文节，就地标注，问题清单条目带矩阵定位）', () => {
  assertAnchored([section1126], [
    // 矩阵内化（spec FR-2 实现决策字面）
    '不落盘、不作讲述正文节',
    '指不回票 / 讲不出的段落讲述中就地标注不藏',
    '问题清单条目 = 矩阵定位 + 缺口一句话 + 归置建议',
  ]);
});

test('蓝图 §11.26：收口确认门禁在场（一次给全交付后集中逐条拍板，沉默不算确认）', () => {
  assertAnchored([section1126], [
    // 收口交互（spec FR-3 实现决策字面）
    '讲述一次给全交付后问题清单集中逐条拍板',
    '沉默不算确认',
    '用户随时提问属正常交互',
  ]);
});

test('蓝图 §11.26：重入三支字面在场（留痕 draft 续接收口 / reviewed 补票回置 / 全覆盖不动）', () => {
  assertAnchored([section1126], [
    // 重入三支（spec FR-7 实现决策字面）
    '① 留痕 draft 在盘 → 读留痕（问题清单拍板记录 + 归置记录）续接收口',
    '讲述按变化面重讲受影响段，不重新全量讲述',
    '② 留痕 reviewed 且矩阵-票集核对指不回新票 → 不重新合成、回置 draft（注明补票回置缘由）重讲一遍 + 新问题清单',
    '回置期间开工门禁照旧拦',
    '③ 留痕 reviewed 且全覆盖 → 留痕不动',
  ]);
});

test('蓝图 §11.26：联动打开时点改为讲述交付后集中打开（样张链路三档制与降级复核纪律保留由 mock-tier-static-guard 守护）', () => {
  assertAnchored([section1126], [
    // 打开时点（spec FR-4 验收场景字面：讲述交付后集中打开全部样张）
    '讲述交付后集中打开全部样张',
  ]);
});

// ── 正向：蓝图 §8 dev-overview 行（出口 cell 措辞对齐，走查确认语义不变）──

test('蓝图 §8 dev-overview 行：讲述走查确认句在场（缝隙归置清零后须用户显式确认才置 reviewed）', () => {
  assertAnchored([row8Overview], [
    // 走查确认语义不变（spec 实现决策「§8 决策点表 dev-overview 出口 cell 措辞对齐（走查确认语义不变）」）
    '讲述走查确认（缝隙归置清零后须用户显式确认才置 reviewed，沉默不算）',
  ]);
});

// ── 正向：主册共享术语节（讲述口径词条批）──

test('主册「总览（overview）」词条：四段方案讲述 + 留痕降级 + 矩阵内化口径在场', () => {
  assertAnchored([termOverviewMaster], [
    '会话内一次给全的四段方案讲述（结论先行开场 / 旅程轴分端 / 样张段落 / 末尾收口）',
    '留痕降级',
    '讲述正文不落盘',
    '全景矩阵为合成期内部找缝工具不作正文节',
  ]);
});

test('主册「走查」词条：听讲述 + 问题清单逐条拍板 + 三路归置口径在场', () => {
  assertAnchored([termWalkthroughMaster], [
    '听一次给全的方案讲述',
    '末尾对问题清单逐条拍板',
    '三路归置（回 dev-spec / 回 dev-plan / 非目标）',
  ]);
});

test('主册「讲述」词条：四段定义齐备 + 不落盘 + 溯源括注在场（双语态登记——共享术语登记主册共享术语节）', () => {
  assertAnchored([termPitchMaster], [
    '会话内一次给全的完整方案讲述（乙方讲标形态）',
    '① 结论先行开场',
    '② 旅程轴分端讲述',
    '③ 样张段落',
    '④ 末尾收口',
    '讲述正文不落盘（留痕降级承载）',
    '首次出现：need 20261226-1a25',
  ]);
});

// ── 正向：GLOSSARY 双副本 overview 词条讲述口径行（一致性由 codeup-projection-sync
// 整文件 diff 承载，此处守护口径行本身在双侧在场）──

test('GLOSSARY 双副本 overview 词条行：讲述口径行双侧在场（活本 + assets）', () => {
  assertAnchored([rowGlossaryOverviewLive, rowGlossaryOverviewAsset], [
    '四段方案讲述（结论先行开场 / 旅程轴分端 / 样张段落 / 末尾收口）',
    '留痕降级',
    '讲述正文不落盘',
  ]);
});

// ── 正向：docs/skills.md dev-overview 行讲述形态描述 ──

test('docs/skills.md dev-overview 行：四段讲述一次给全与留痕降级职责词在场', () => {
  assertAnchored([rowSkillsOverview], [
    '四段讲述一次给全（结论先行开场 / 旅程轴分端 / 样张段落 / 末尾收口）',
    '留痕降级',
    '讲述交付后集中打开',
  ]);
});

// ── 负向：五节退役词同步面清零 ──
// 读取面边界（static-anchor-guard 纪律 5 头注义务）：蓝图负向只打规格行（剔除头部修订块）——
// 修订块历史行（v1.30 / v1.50 / v1.72 等）含退役字面属历史记录不回改、新 v1.74 行不复述退役
// 字面（grep 实证）；主册 / GLOSSARY 双份 / docs/skills.md 打全文（主册修订记录段历史行零退役
// 字面，grep 实证）。docs/overviews/ 过程档、docs/specs、docs/needs、docs/research 历史知识档
// 不在守护面（历史记录不回改）。「全景矩阵」合法保留为内部找缝工具词，不在负向面。

test('负向：蓝图规格行五节退役词零命中（合成形态 / 节名 / 清单名 / 载体语境词退役）', () => {
  assertRetiredAbsent([blueprintSpec], [
    '五节总览',
    '固定五节',
    '全景一行',
    '黄金场景走查',
    '差距清单',
    '样张节',
  ]);
});

test('负向：主册全文五节退役词零命中（词条讲述口径改写后旧节名与旧清单名不回流）', () => {
  assertRetiredAbsent([projectMaster], [
    '五节总览',
    '固定五节',
    '全景一行',
    '黄金场景走查',
    '差距清单',
    '样张节',
  ]);
});

test('负向：GLOSSARY 双份五节退役词零命中（overview 词条讲述口径改写后旧节名不回流）', () => {
  assertRetiredAbsent([glossaryLive, glossaryAsset], [
    '五节总览',
    '固定五节',
    '全景一行',
    '黄金场景走查',
    '差距清单',
    '样张节',
  ]);
});

test('负向：docs/skills.md 全文五节退役词零命中（dev-overview 行讲述形态改写后旧措辞不回流）', () => {
  assertRetiredAbsent([skillsList], [
    '五节总览',
    '固定五节',
    '全景一行',
    '黄金场景走查',
    '差距清单',
    '样张节',
  ]);
});
