// 预览级样张与讲述形态技能文本静态守护（spec 20261205-8685 实现决策「预览级规格分册
// （FR-1/7）」「复核纪律（FR-9）」「联动打开（FR-10）」+ spec 20261226-5078 实现决策
// 「守卫测试翻转（db3f 先例）」，票 20261205-1a42 / 20261226-7726；蓝图 §11.26 dev-overview
// 条目为本票技能文本的规格正源（v1.74 讲述形态重写以它为唯一依据），锚词取 spec 验收
// 场景与实现决策字面（期望值独立来源）。
//
// 守护边界——受守护文件六份：
// - skills/dev-overview/references/preview-prototype.md（预览级规格分册、单一正源）：
//   九要素（结构级变体 / 切换器 / 状态集 / 高密度假数据 / 组件观感手写仿制 / 文件数 ≤5 /
//   零外部依赖相对路径离线 / 临时目录用完即弃 / 复核自查口令）+ 对照公平条款 +
//   挂真路由亮牌支路 + 联动打开条款（工票 1a42 验收标准 1 字面）；联动打开时点随讲述
//   形态改「讲述交付后集中打开全部样张」（v1.74，票 20261226-7726 批）。
// - skills/dev-overview/SKILL.md（v1.74 讲述形态重写，票 20261226-7726）：四段讲述纪律
//   （① 结论先行开场 / ② 旅程轴分端讲述 / ③ 样张段落 / ④ 末尾收口，会话回复一次给全
//   交付）、内部找缝内化（不落盘不作讲述正文节、就地标注、问题清单条目带矩阵定位）、
//   留痕降级（frontmatter + 问题清单拍板记录 + 归置记录，讲述正文不落盘）、收口交互
//   （集中逐条拍板 + 显式确认沉默不算）、重入三支留痕载体、样张 UI 分支出样次序
//   「assets 存在即引用 + 判档」（支①复述分叉与出入归置锚、支②全句含控制权回 overview、
//   hifi 分册指针锚、判档亮牌降档支——票 20261220-93bb 新增受护点）与降级纪律（一次
//   尝试不重试、兜底标「样张未经基线背书」）、联动打开四支 + 集中打开时点、硬纪律③
//   三档制口径（高保真级首选 / 预览级回退全句，禁「引入新范围承诺」保留）、出口门禁
//   复核步骤、分册引用行。
// - skills/design-ui/SKILL.md 与 skills/design-deliver/SKILL.md：正文镜像载体语境词
//   「样张节」「差距清单」零命中（评审 20261226-a767 同步面路由补列——蓝图 §11.22 /
//   §11.23 改写句的技能侧镜像，v1.74 推迟面归本票；联动契约语义零变化，联动契约本体
//   由 design-linkage-preview-static-guard 守护，本文件只打语境词退役负向）。
// - skills/dev-clarify/SKILL.md 与 skills/dev-clarify/references/prototype.md：澄清级零改动
//   （工票 1a42 验收标准 4 字面）——sha256 哈希钉法：need D3「澄清级样品规格一字不动」的字面机械
//   编码，任何字节变更即红；改澄清级必须显式更新哈希并在工票留痕（局限声明：哈希钉法不区分
//   改动性质，合法演进也须走「更新哈希 + 工票注明」通道，这正是防稀释所要的摩擦）。
//
// 比对形态：正向 = 去空白后字面 includes + 恰出现一次（唯一出现钉法——逐处删除红证的机械
// 前提：锚词多处出现时删一处别处仍在即假绿，故每个正向锚取读取面内独占字面，出现 0 次或
// 多于 1 次都红）；负向 = 去空白后零命中。正向锚打全文读取面（各受守护文件均无修订
// 记录块，无「规格行 / 修订块分读取面」问题——mock-tier-static-guard 的修订块剔除形态不
// 适用，先例 blueprint-wiring-static-guard 处理的是蓝图头部修订块）。
//
// 负向守护面 = 五节退役词稳定子串七条：「五节总览」「固定五节」（合成产物形态退役）、
// 「全景一行」「全景矩阵」「黄金场景走查」「差距清单」（退役节名 / 退役清单名——SKILL.md
// 全文零命中：内部找缝为合成期动作不作正文节，讲述语境只称问题清单）、「样张节」（载体
// 语境词退役，一律改「样张段落」）。守护面四文件 = dev-overview SKILL.md（票 7726 验收
// 标准 5）+ preview-prototype.md + design-ui / design-deliver SKILL.md（镜像语境词随批
// 翻转，防回潮）。docs/overviews/ 过程档、docs/specs、docs/needs、docs/research 历史知识档
// 与蓝图修订块历史行不在守护面（历史记录不回改；spec 20261226-5078「有意变更留痕」节口径；
// 蓝图 / 主册 / GLOSSARY / docs/skills.md 面由 overview-pitch-static-guard 守护，check.sh
// overview 节清单归票 20261226-7352，其字面锚随该票节清单翻转同批落盘——见文件尾 check.sh
// 双份锚组）。
//
// 红证义务（docs/standards/static-anchor-guard.md 纪律 5）：每个正向锚逐处删除须红、每个
// 负向锚逐个写回须红、哈希锚任一字节漂移须红——反向审计证据记票 Progress（讲述形态重写
// 批的反向审计在票 20261226-7726 执行）。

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

const booklet = (): Surface => ({
  label: 'skills/dev-overview/references/preview-prototype.md（预览级规格分册）',
  text: read(path.join('skills', 'dev-overview', 'references', 'preview-prototype.md')),
});
const overviewSkill = (): Surface => ({
  label: 'skills/dev-overview/SKILL.md',
  text: read(path.join('skills', 'dev-overview', 'SKILL.md')),
});
const designUiSkill = (): Surface => ({
  label: 'skills/design-ui/SKILL.md',
  text: read(path.join('skills', 'design-ui', 'SKILL.md')),
});
const designDeliverSkill = (): Surface => ({
  label: 'skills/design-deliver/SKILL.md',
  text: read(path.join('skills', 'design-deliver', 'SKILL.md')),
});
const clarifySkill = (): Surface => ({
  label: 'skills/dev-clarify/SKILL.md',
  text: read(path.join('skills', 'dev-clarify', 'SKILL.md')),
});
const clarifyPrototype = (): Surface => ({
  label: 'skills/dev-clarify/references/prototype.md',
  text: read(path.join('skills', 'dev-clarify', 'references', 'prototype.md')),
});

/** 折行处理：去空白后比对——硬折行不在锚词里留痕迹。 */
const squeeze = (text: string): string => text.replace(/\s/g, '');

/**
 * 正向：每个读取面都含每个锚词，且恰出现一次（唯一出现钉法——static-anchor-guard 纪律 2
 * 的机械形式：锚词多处出现时「删一处、别处仍在」会遮蔽回退，逐处删除的红证就立不住，
 * 故锚词一律取该读取面内独占的字面；出现 0 次或多于 1 次都点名报错）。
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
  assert.deepEqual(defects, [], `锚词缺失或失唯一——预览级样张 / 讲述形态技能文本回退或措辞漂移：${defects.join('；')}`);
}

/** 负向：每个读取面都不含任何退役锚词；命中时逐条点名读取面与锚词。 */
function assertRetiredAbsent(surfaces: readonly Surface[], anchors: readonly string[]): void {
  const hits = surfaces.flatMap((target) =>
    anchors
      .filter((anchor) => squeeze(target.text).includes(squeeze(anchor)))
      .map((anchor) => `${target.label} 出现「${anchor}」`),
  );
  assert.deepEqual(hits, [], `旧口径回潮或档位污染：${hits.join('；')}`);
}

// ── 正向：预览级分册九要素（工票 1a42 验收标准 1，grep 逐项可核）──

test('预览级分册：样张形态五要素在盘（结构级变体过相似重做 / 切换器键盘循环不拦焦点 / 状态集下限三态注明加载态 / 高密度假数据 / 组件观感手写仿制）', () => {
  assertAnchored([booklet()], [
    // 变体（spec FR-1 字面「≥2 个结构级变体」+ 工票「过相似重做一条」）
    '≥2 个结构级变体',
    '布局 / 信息层级 / 主操作互异，非换色',
    '过相似重做一条',
    // 切换器（spec FR-1 字面：按钮 + 键盘 ←/→；输入焦点时不拦截）
    '切换器（按钮 + 键盘 ←/→ 循环',
    '输入焦点时不拦截',
    // 状态集下限（spec 方案段字面：正常/空/错误 + design-ui 四态纪律另加加载态）
    '状态集下限正常/空/错误',
    'design-ui 四态纪律另加加载态',
    // 假数据与观感（spec FR-1 字面）
    '高密度假数据',
    '贴合 spec 领域字段',
    '贴近目标项目组件观感',
    '手写仿制',
    '不引组件库',
  ]);
});

test('预览级分册：交付约束四要素在盘（行数上限放开改文件数 ≤5 / 零外部依赖相对路径整体离线 / 临时目录用完即弃不进仓库）', () => {
  assertAnchored([booklet()], [
    // 文件数（need A1 / spec FR-1 字面：行数上限放开，ls | wc -l 可核）
    '行数上限放开',
    '单次样张文件数 ≤5',
    '`ls | wc -l` 可核',
    // 零依赖与离线（工票字面：相对路径整体离线可开、零外部依赖）
    '相对路径整体离线可开',
    '零外部依赖**：不引 CDN/框架/组件库',
    // 临时目录（spec FR-1 字面：落系统临时目录、不进仓库、用完即弃）
    '落系统临时目录、不进仓库、用完即弃',
  ]);
});

test('预览级分册：复核自查口令在盘（交互逐项点通 + 无运行期报错，不过修复重验不进走查）', () => {
  assertAnchored([booklet()], [
    '自查口令',
    '复核纪律（交付前置）',
    '**交互逐项点通**（切换器双向循环、状态集切换、主流程点击）',
    '无运行期报错',
    '修复重验',
  ]);
});

test('预览级分册：对照公平条款在盘（对照时澄清级一侧不偷用预览级样式）', () => {
  assertAnchored([booklet()], [
    '对照公平条款',
    '不偷用预览级样式',
  ]);
});

test('预览级分册：挂真路由亮牌支路在盘（?variant= 切换、无既有页面支路不可用走自含）', () => {
  assertAnchored([booklet()], [
    '挂真路由亮牌支路',
    '`?variant=`',
    'sub-shape A',
    '用完即弃不进提交',
    '支路不可用',
  ]);
});

test('预览级分册：联动打开条款在盘（讲述交付后集中打开全部样张、主动打开呈现、命令文案不是默认交付形态）', () => {
  assertAnchored([booklet()], [
    // 打开时点（v1.74 讲述形态：不再走到样张段落就打开）
    '讲述交付后集中打开全部样张',
    '**主动打开**呈现',
    '命令文案不是默认交付形态',
  ]);
});

// ── 正向：dev-overview SKILL.md 四段讲述纪律（spec 20261226-5078 FR-1，票 20261226-7726）──

test('dev-overview SKILL.md：四段讲述纪律在盘（结论先行开场 / 旅程轴分端 / 样张段落 / 末尾收口，会话回复一次给全交付）', () => {
  assertAnchored([overviewSkill()], [
    // 四段名（spec FR-1 字面：结论先行开场 / 旅程轴分端讲述 / 样张段落 / 末尾收口）
    '① 结论先行开场',
    '② 旅程轴分端讲述',
    '③ 样张段落',
    '④ 末尾收口',
    // 一次给全交付形态（乙方讲标形态）
    '会话回复一次给全交付',
    // 结论先行开场兼长度摘要、不设硬上限（E7 防线）
    '兼长度摘要',
    '不设硬上限',
    // 旅程轴分端 = story mapping，业务逻辑口径 = 用户可见行为 + 关键业务规则
    'story mapping 旅程叙事',
    '用户可见行为 + 关键业务规则，不碰实现机制',
  ]);
});

// ── 正向：dev-overview SKILL.md 内部找缝内化（FR-2）──

test('dev-overview SKILL.md：内部找缝内化在盘（不落盘不作讲述正文节、就地标注不藏、问题清单条目带矩阵定位）', () => {
  assertAnchored([overviewSkill()], [
    // 矩阵内化（spec FR-2 实现决策字面）
    '不落盘、不作讲述正文节',
    '指不回票 / 讲不出的段落讲述中就地标注不藏',
    '问题清单条目 = 矩阵定位 + 缺口一句话 + 归置建议',
  ]);
});

// ── 正向：dev-overview SKILL.md 留痕模板（FR-5）──

test('dev-overview SKILL.md：留痕降级在盘（frontmatter + 问题清单拍板记录 + 归置记录，模板两节在盘）', () => {
  assertAnchored([overviewSkill()], [
    // 留痕三件套（spec FR-5 验收场景字面，蓝图 §11.26 留痕降级句）——落点随票 20261227-2c9f
    // 翻转为需求文件夹 overview 留痕口径（features 布局）
    '需求文件夹内 overview 留痕只存 frontmatter（id / spec / status / created / reviewed）+ 问题清单拍板记录 + 归置记录',
    // 模板两节节名（spec FR-5 实现决策字面：问题清单拍板记录、归置记录）
    '## 问题清单拍板记录',
    '## 归置记录',
  ]);
});

// ── 正向：dev-overview SKILL.md 收口交互（FR-3）──

test('dev-overview SKILL.md：收口交互在盘（讲述一次给全交付后集中逐条拍板、随时提问属正常交互、沉默不算确认、落点在 spec 与工单）', () => {
  assertAnchored([overviewSkill()], [
    // 收口交互（spec FR-3 实现决策字面）
    '讲述一次给全交付后问题清单集中逐条拍板',
    '用户随时提问属正常交互',
    '沉默不算',
    // 三路归置落点（0012 纪律逐字同义保留）
    '落点永远在 spec 与工单上',
  ]);
});

// ── 正向：dev-overview SKILL.md 重入三支（FR-7）──

test('dev-overview SKILL.md：重入三支在盘（读留痕续接收口按变化面重讲 / 回置 draft 重讲一遍新问题清单 / 全覆盖留痕不动）', () => {
  assertAnchored([overviewSkill()], [
    // 三支跨箭头整句锚（static-anchor-guard 纪律 1——条件半句必须入锚防碎片遮蔽，评审
    // 20261226-a336 阻断 1：后果半句碎片钉法下三支条件互换仍绿；字面 = SKILL.md §1.4）
    '① 既有 draft → 读留痕（问题清单拍板记录 + 归置记录）续接收口',
    '② 既有 reviewed → 收口前先核对内部找缝定位与盘上票集',
    '③ 既有 reviewed 且核对全覆盖（无补票）→ 留痕不动（不回置、不重合成）',
    // 后果细节辅助锚（整句锚的条件-后果配对补强）
    '讲述按变化面重讲受影响段，不重新全量讲述',
    '注明补票回置缘由',
    '重讲一遍 + 新问题清单',
    '回置期间开工门禁照旧拦',
  ]);
});

// ── 正向：dev-overview SKILL.md 出样次序（工票 1a42 验收标准 2 前半；三档制翻转——票 20261220-93bb，
// 字面 = 蓝图 §11.26 v1.72 出样次序行；载体语境词随讲述形态翻转——票 20261226-7726）──

test('dev-overview SKILL.md：出样次序整句在场（assets 存在即引用 / 判档联动生成高保真级 / 预览级回退兜底标「样张未经基线背书」）', () => {
  // 支各钉跨箭头整句（static-anchor-guard 纪律 1；字面 = 蓝图 §11.26 出样次序行，语境词
  // 随讲述形态改写：样张节→样张段落、差距清单→问题清单）
  assertAnchored([overviewSkill()], [
    '① assets 存在（need 名下留档原型或 design 产物 assets，同位同权）→ 样张段落直接引用不自产，不联动不重做',
    '复述分叉：design 档走查时就地调 design-deliver 复述设计理念与使用方法，need 档样张段落自述使用方法与拍板要点',
    '走查发现原型与 spec 出入 → 问题清单三路归置（回 dev-spec），不现场改原型、不现场重出样',
    // 支②全句整句钉（static-anchor-guard 纪律 1——碎片锚止于括注会让「控制权回 overview、
    // 用完即弃」契约静默失守，票 20261220-93bb 标准轴阻断检出）
    '② 无留档原型 → 判档：有样式依赖可同源 → 用 Skill 工具就地联动 design-ui 生成高保真级样张（调用携带 spec 编号与样张范围并声明档位），产出落临时目录后控制权回 overview、用完即弃',
    // 高保真级分册指针（票 20261220-93bb 验收标准：dev-overview 侧指针归本票）
    '高保真级规格分册、单一正源，dev-clarify / dev-overview / design-ui 三方',
    'greenfield 或依赖对齐不可用 → 亮牌降预览级：就地联动 design-ui 生成预览级样张',
    '③ 联动被拒或不可用 → overview 自产预览级兜底，问题清单标注「样张未经基线背书」，走查不中断',
    // 降级纪律（spec R2 字面：一次尝试不重试）
    '每支联动一次尝试，被拒不重试直落兜底',
  ]);
});

test('dev-overview SKILL.md：预览级分册单一正源引用行在场（引用形态先例：沿 <路径> 规格执行）', () => {
  assertAnchored([overviewSkill()], [
    // 引用形态先例同构（design-ui 引 dev-clarify 澄清级规格的「沿 <路径> 规格执行」形态）；
    // 「单一正源」随三档制双分册括注多处合法出现，改钉预览级括注独占字面（票 20261220-93bb）
    '沿 skills/dev-overview/references/preview-prototype.md',
    '预览级规格分册、单一正源',
  ]);
});

// ── 正向：dev-overview SKILL.md 联动打开四支 + 集中打开时点（工票 1a42 验收标准 3 + spec
// 20261226-5078 FR-4 打开时点翻转）──

test('dev-overview SKILL.md：联动打开四支在场（浏览器能力优先 / open / xdg-open / 失败回退并说明）且时点为讲述交付后集中打开，命令文案不是默认交付形态', () => {
  assertAnchored([overviewSkill()], [
    // 打开时点（v1.74 讲述形态：不再走到样张段落就打开）
    '讲述交付后集中打开全部样张',
    '主动打开',
    '宿主有浏览器控制能力',
    'open（macOS）',
    'xdg-open（Linux）',
    '回退给打开命令并说明原因',
    '命令文案不是默认交付形态',
  ]);
});

// ── 正向：dev-overview SKILL.md 硬纪律③三档制口径（工票 1a42 验收标准 2 后半；票 20261220-93bb 翻转，
// 载体语境词随讲述形态翻转——票 20261226-7726）──

test('dev-overview SKILL.md：硬纪律③三档制口径（高保真级首选 / 预览级回退，目的是预估实现形态，禁「引入新范围承诺」保留、决策点逐个指回问题清单）', () => {
  assertAnchored([overviewSkill()], [
    '样张保真档位（三档制）',
    // 全句锚（去空白比对化解折行，头注已声明；截断锚会让「亮牌降档」静默失守——票 20261220-93bb 标准轴建议采纳）
    '高保真级为有样式依赖项目的首选出样档，预览级为回退档（greenfield 或依赖对齐不可用时亮牌降档）',
    '预估实现形态',
    // 禁「引入新范围承诺」保留（spec FR-7 / §11.26 章程改写字面）
    '不引入新范围承诺',
    '样张里未决格子以决策点形式逐个指回问题清单',
  ]);
});

// ── 正向：dev-overview SKILL.md 出口门禁复核步骤（FR-9）──

test('dev-overview SKILL.md：出口门禁复核步骤在场（交互逐项点通 + 无运行期报错，不过修复重验不进走查）', () => {
  assertAnchored([overviewSkill()], [
    '交互逐项点通',
    '无运行期报错',
    '修复重验',
  ]);
});

// ── 负向：dev-overview SKILL.md 澄清级旧口径退役（FR-7 + FR-10）──

test('负向：dev-overview SKILL.md 澄清级旧口径五锚零命中（保真度 JBGE / ≤200 行 / 高保真视觉稿 / 旧正源指针 / 样张给出打开命令）', () => {
  // 五个退役锚改前各 ≥1 处命中（票 1a42 开工时现状文本实证），预览级口径落地后全文零命中：
  // - 「保真度 JBGE」「≤200 行」「高保真视觉稿」——FR-7 章程改写三件；
  // - 「沿 skills/dev-clarify/references/prototype.md」——旧正源指针，预览级分册取代；
  // - 「样张给出打开命令」——FR-10 旧走查句，联动打开取代。
  assertRetiredAbsent([overviewSkill()], [
    '保真度 JBGE',
    '≤200 行',
    '高保真视觉稿',
    '沿 skills/dev-clarify/references/prototype.md',
    '样张给出打开命令',
  ]);
});

// ── 负向：五节退役词同步面清零（spec 20261226-5078 FR-6 / 票 20261226-7726 验收标准 5–6）──
// 读取面边界（static-anchor-guard 纪律 5 头注义务）：四文件均无修订记录块，负向打全文。
// 锚面区分（评审 20261226-a336 建议项补声明）：「样张节」「差距清单」两条载体语境词
// 在四读取面改前各 ≥1 处命中（改前现状文本实证：design-ui 样张节×2 差距清单×1 /
// design-deliver 样张节×2 差距清单×0 / 预览级分册样张节×2 差距清单×1 / SKILL.md 旧版
// 多处），属改后清零型负向；「五节总览」「固定五节」「全景一行」「全景矩阵」「黄金场景
// 走查」五条合成形态 / 节名退役词在 design-ui / design-deliver / 预览级分册三面改前即
// 零命中、仅在 dev-overview SKILL.md 旧版命中，在该三面属防回潮型负向（矩阵内化为
// 合成期动作，讲述语境不作正文节）。design-ui / design-deliver 为评审 20261226-a767
// 路由补列的镜像载体语境词（v1.74 推迟面）。蓝图 / 主册 / GLOSSARY / docs/skills.md
// 面由 overview-pitch-static-guard 守护；check.sh overview 节清单归票 20261226-7352；
// 历史知识档与修订块历史行不在守护面。

test('负向：dev-overview SKILL.md、预览级分册与 design-ui / design-deliver 五节退役词七锚零命中（合成形态 / 节名 / 清单名 / 载体语境词退役）', () => {
  assertRetiredAbsent([overviewSkill(), booklet(), designUiSkill(), designDeliverSkill()], [
    '五节总览',
    '固定五节',
    '全景一行',
    '全景矩阵',
    '黄金场景走查',
    '差距清单',
    '样张节',
  ]);
});

// ── 负向：dev-clarify 档位污染守护 ──

test('负向：dev-clarify SKILL.md 与澄清级分册零「预览级」字样（档位污染守护）', () => {
  assertRetiredAbsent([clarifySkill(), clarifyPrototype()], ['预览级']);
});

// ── 正向：dev-clarify 澄清级规格零改动（工票 1a42 验收标准 4，sha256 哈希钉法）──

test('dev-clarify 澄清级规格零改动：SKILL.md 与 references/prototype.md 对基线哈希逐字节钉死', () => {
  // 基线 = 票 20261205-1a42 开工版（20261205-e0d8 合回 HEAD，git log 实证 dev-clarify 自
  // 20261124-b584 起未动、工作树干净）；哈希取开工时 shasum -a 256 实测值。
  // 任何字节变更（含空白、换行）即红——改澄清级必须显式更新哈希并在工票留痕（need D3
  // 「澄清级样品规格一字不动」的机械编码；局限声明见文件头注）。
  // SKILL.md 哈希随票 20261209-5b3d 显式拍板更新（spec 20261209-4ad3 实现决策「修订重入
  // 增量」：§1 重入判定新增修订支一处行级增量，工票留痕）；又随票 20261219-fc6f 更新
  //（spec 20261219-51cc FR-3：frontmatter description 行按附录 A 逐字重写，澄清级规格
  // 正文零改动）；又随票 20261220-8268 更新（spec 20261220-f517 FR-1/FR-2：§3 原型调研
  // × design-ui 联动条 + §4.3 定稿留档步，澄清级规格正文与 references/prototype.md 零
  // 改动）；又随同票评审阻断修复更新（Spec 轴 20261220-9254 检出 FR-5 dev-clarify 侧
  // 接线缺失：联动条补出样后呈现纪律与快照范围括注）；又随票 20261227-2c9f 更新
  //（spec 20261227-9c0f：features 布局路径表述——入口门禁与装载两处 docs/needs 目录行、
  // §3 高保真留档 assets 行、§4 调研联动三处需求文件夹口径，澄清级规格正文与
  // references/prototype.md 零改动）；prototype.md 基线未动。
  const baseline: readonly (readonly [string, string])[] = [
    // SKILL.md 哈希随票 20261227-ca89 评审修复 F 更新：§2 取号成稿条「frontmatter `id`
    // 从 claim 占位存根读取」改述（features 布局下 need.md 不含 ID 段）——评审修复批
    // 显式点名行，属工票显式拍板的澄清级改动；合回解冲突后哈希取 2c9f+修复F 叠加态
    // 实测值（2c9f 路径表述行见上文锚史）；prototype.md 未动。
    ['skills/dev-clarify/SKILL.md', '44d74c26847d4250df7a888a2b5d3af538c4f71713cb4be728335e0d95b1c173'],
    ['skills/dev-clarify/references/prototype.md', '2fcdfaec1ef16f5fa1ef894e8956f7f44e5fe52d5940f1dbb840f783517e1611'],
  ];
  const drifted = baseline.flatMap(([rel, expected]) => {
    const actual = createHash('sha256').update(read(rel), 'utf8').digest('hex');
    return actual === expected ? [] : [`${rel} 哈希漂移：期望 ${expected}，实际 ${actual}（澄清级规格一字不动，除非工票显式拍板改澄清级并更新本锚）`];
  });
  assert.deepEqual(drifted, [], `澄清级规格被改动（need D3 一字不动）：${drifted.join('；')}`);
});

// ── check.sh overview 节清单字面锚（seam ① 新增锚，spec 20261226-5078 修订三路由注：
// 随票 20261226-7352 节清单翻转同批落盘；锚形态先例 run-mechanics-gate-discipline 锚
// check.sh）──
// 守护面 = 活本 .sdlc/check.sh 与双份副本 skills/setup-workspace/assets/check.sh：留痕
// 节清单字面各恰一处（唯一出现钉法），五节旧清单字面零命中（旧节清单回潮即红）。红绿
// 双证：翻转前正向锚缺、负向锚命中（本组用例红），节清单翻转后转绿。

const liveCheck = (): Surface => ({
  label: '.sdlc/check.sh（活本）',
  text: read(path.join('.sdlc', 'check.sh')),
});
const assetCheck = (): Surface => ({
  label: 'skills/setup-workspace/assets/check.sh（双份副本）',
  text: read(path.join('skills', 'setup-workspace', 'assets', 'check.sh')),
});

test('check.sh overview 节清单为留痕节清单字面（活本与 assets 双份各恰一处：问题清单拍板记录|归置记录）', () => {
  assertAnchored([liveCheck(), assetCheck()], [
    'check_sections "$file" "问题清单拍板记录|归置记录"',
  ]);
});

test('check.sh overview 五节清单字面退役（活本与 assets 双份零命中——旧节清单回潮即红）', () => {
  assertRetiredAbsent([liveCheck(), assetCheck()], [
    '全景一行|全景矩阵|黄金场景走查|样张|差距清单',
  ]);
});
