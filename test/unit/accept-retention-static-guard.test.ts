// 验收报告留存档规则文本与机械面静态守护（spec 20261219-5832 测试决策 seam 2，票 20261219-48fd）。
//
// 文档半（分档定义 / METHOD / GLOSSARY / 蓝图分档枚举与头部版本行钉点）已由票 20261219-fc7e
// 落盘并由既有锚守护（blueprint-wiring-static-guard / mock-tier-static-guard），本文件不重复钉。
//
// 守护边界（哪些文件哪些句受守护）——被守护文件六份（spec 20261219-a18b / 票 20261219-72d1 扩展）：
// - skills/dev-accept/SKILL.md 两落点：§4.4.2 清扫条（单行长句，以「2. **清扫**」唯一行定位）：
//   正向 = 清扫面收窄表述（tickets / overviews / reviews 枚举 + 验收留存档括注：本次 / 历史轮 /
//   rejected 前轮留盘互引不悬空 + ADR 指针 + 投影不回删）；负向 = 旧删除语义退役字样
//   「与本次验收报告文件」「含本次报告」（旧句独有连续子串，全文负向含 frontmatter 与模板面）。
//   证据形态条（「证据形态 = 实操记录」唯一行定位，spec 20261219-a18b FR-1）：正向 = 取证纪律句
//   两锚（集成级取证命令出具前核套件约束声明、选段输出不作场景判定依据）；无退役句负锚，
//   审计形态 = 逐处删除各恰 1 红。
// - skills/ref-implementation/SKILL.md 第 8 条窄例外句（spec 20261219-a18b FR-2）：正向 = 例外句
//   两锚（守护测试注释与迁移谱系注释豁免产物编号、正文叙事注释仍禁编号）；无退役句负锚，
//   审计形态 = 逐处删除各恰 1 红。
// - skills/dev-ship/SKILL.md 收口序列清扫句：正向 = 「删除该 spec 名下全部过程档：tickets /
//   overviews / reviews；验收报告为验收留存档，收口后留盘、不在清扫面」跨括号整句；
//   负向 = 旧句稳定子串「过程档与验收报告」（全文）。
// - skills/dev-execute/references/run-mechanics.md 两处：§8.7 清扫条（节切片读取面）正向 =
//   留存表述三锚（过程档全删枚举、留盘不删——含重验环前轮 rejected 报告互引不悬空、fulfilled 门
//   停点复审可得 + ADR 指针）；负向 = 旧枚举句稳定子串「全删、含重验环前轮」与「acceptance 报告」
//   ——新句保留「含重验环前轮 rejected 报告」的留存语义，负锚取带「全删、」前缀的独有连续子串防
//   新句误伤；续接判读句（中断续接节，唯一行定位）正向 = 「判据只依 spec done + need 未
//   fulfilled（验收报告留盘，停点复审可得）」跨折行整句；负向 = 「已随清扫删除」（旧前提句
//   稳定子串，盖「报告已随清扫删除」全形态）。
// - docs/adr/0002-process-tier-gitignore-distill.md：frontmatter status: superseded（真
//   frontmatter 解析，非全文 grep——正文引用「status: superseded」字样不算数）+ 正文含指向新
//   ADR 20261219-76b1 的指针（链接文件名独占字面 + ADR 编号）。
// - .sdlc/check.sh spec_residue 段（头注释起至下一函数止，节切片读取面）：正向 = 目录枚举
//   「for dir in overviews」、名下关系注释收窄句「名下关系：ticket / overview 的 spec 字段指向
//   该 spec」、留存档不属残留面注释（含 ADR 指针）；负向 = 旧枚举「for dir in acceptance」与旧
//   注释「ticket / acceptance / overview 的 spec 字段」——切片内注释行本身含「acceptance」
//   （留存档标注），裸词负锚不可用，负锚须带枚举 / 关系结构上下文。assets 副本不重复钉：双份
//   逐字一致由 seam 3 常驻断言（test/unit/worktree-fix-residue-integration.test.ts 整文件 diff）
//   承载，钉活本即钉双份。
//
// 比对形态：run-mechanics 有硬折行，锚词与读取面两侧同规去空白（squeeze）后 includes；
// dev-accept / dev-ship 受守护句为单行长句，同经 squeeze 统一口径（锚词不含跨折行歧义）。
// 负向锚 = 退役句稳定子串（static-anchor-guard 纪律 4），打全文含 frontmatter / 注释面。
//
// 红证义务（static-anchor-guard 纪律 5）：除「改坏受守护文本变红」外，逐处删除每个正向锚的
// 每一处出现、逐个写回每个负向锚，全部变红才算守护成立——本测试落盘时的反向审计在票
// 20261219-48fd 执行（证据见票 Progress）。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (rel: string): string => fs.readFileSync(path.join(packageRoot, rel), 'utf8');

/** 折行处理：去空白后比对（受守护 Markdown 有硬折行，全文与锚词两侧同规去空白）。 */
const squeeze = (text: string): string => text.replace(/\s/g, '');

interface Surface {
  label: string;
  text: string;
}

const loadSurface = (rel: string): Surface => ({ label: rel, text: read(rel) });

/** 按起止标记切片（位置钉法）；定位点缺失或错序即抛错，不静默退化成全文。 */
function sliceBetween(full: string, startMark: string, endMark: string, label: string): Surface {
  const start = full.indexOf(startMark);
  const end = full.indexOf(endMark, start + 1);
  if (start === -1 || end === -1 || start >= end) {
    throw new Error(`切片定位失败（${startMark} → ${endMark}），${label} 读取面不可信`);
  }
  return { label, text: full.slice(start, end) };
}

/** 真 frontmatter 解析（文件以 --- 行起、至下一个 --- 行止）；缺失即抛错。 */
function frontmatterOf(full: string, label: string): Surface {
  const m = /^---\n([\s\S]*?)\n---/.exec(full);
  if (!m) throw new Error(`${label} frontmatter 缺失，读取面不可信`);
  return { label: `${label}（frontmatter）`, text: m[1] };
}

/** frontmatter 之后的正文读取面（ADR 指针断言只打正文，frontmatter 引用不假绿）。 */
function bodyAfterFrontmatter(full: string, label: string): Surface {
  const m = /^---\n[\s\S]*?\n---\n/.exec(full);
  if (!m) throw new Error(`${label} frontmatter 缺失，正文读取面不可信`);
  return { label: `${label}（正文）`, text: full.slice(m[0].length) };
}

/** 从行集合中抽含锚的唯一行（单行长句定位）；零条或多条命中即抛错。 */
function uniqueLineContaining(surface: Surface, needle: string, label: string): Surface {
  const hits = surface.text.split('\n').filter((line) => line.includes(needle));
  if (hits.length !== 1) {
    throw new Error(`行抽取定位失败：${label} 在 ${surface.label} 命中 ${hits.length} 行（应恰 1 行），读取面不可信`);
  }
  return { label, text: hits[0] };
}

/** 唯一行 + 其后一行的读取面（受守护句跨硬折行时锚词被折行切断，续行并入读取面）；定位失败或无续行即抛错。 */
function uniqueLineWithContinuation(surface: Surface, needle: string, label: string): Surface {
  const lines = surface.text.split('\n');
  const hits = lines.map((line, index) => ({ line, index })).filter((entry) => entry.line.includes(needle));
  if (hits.length !== 1) {
    throw new Error(`行抽取定位失败：${label} 在 ${surface.label} 命中 ${hits.length} 行（应恰 1 行），读取面不可信`);
  }
  const { index } = hits[0];
  if (index + 1 >= lines.length) {
    throw new Error(`${label} 是末行、无续行，读取面不可信`);
  }
  return { label, text: `${lines[index]}\n${lines[index + 1]}` };
}

const devAccept = loadSurface(path.join('skills', 'dev-accept', 'SKILL.md'));
const devShip = loadSurface(path.join('skills', 'dev-ship', 'SKILL.md'));
const runMechanics = loadSurface(path.join('skills', 'dev-execute', 'references', 'run-mechanics.md'));
const adr0002 = loadSurface(path.join('docs', 'adr', '0002-process-tier-gitignore-distill.md'));
const checkSh = loadSurface(path.join('.sdlc', 'check.sh'));

const sweepAccept = uniqueLineContaining(devAccept, '2. **清扫**', 'skills/dev-accept/SKILL.md（§4.4.2 清扫条）');
const sweepShip = uniqueLineContaining(devShip, '清扫（删除该 spec 名下全部过程档', 'skills/dev-ship/SKILL.md（收口序列清扫句）');
const section87 = sliceBetween(
  runMechanics.text,
  '### 8.7 passed 收口序列承载与 fulfilled 门',
  '### 8.8 出口报告',
  'run-mechanics.md（§8.7）',
);
const resumeLine = uniqueLineWithContinuation(runMechanics, '判据只依', 'run-mechanics.md（续接判读句）');
const adr0002Frontmatter = frontmatterOf(adr0002.text, 'docs/adr/0002-process-tier-gitignore-distill.md');
const adr0002Body = bodyAfterFrontmatter(adr0002.text, 'docs/adr/0002-process-tier-gitignore-distill.md');
const specResidue = sliceBetween(
  checkSh.text,
  '# spec_residue SPECID',
  '# overview_gate SPEC_ID',
  '.sdlc/check.sh（spec_residue 段）',
);

/** 正向：每个读取面 squeeze 后都含每个锚词；缺失时逐条点名读取面与锚词。 */
function assertAnchored(surfaces: readonly Surface[], anchors: readonly string[]): void {
  const missing = surfaces.flatMap((target) =>
    anchors
      .filter((anchor) => !squeeze(target.text).includes(squeeze(anchor)))
      .map((anchor) => `${target.label} 缺「${anchor}」`),
  );
  assert.deepEqual(
    missing,
    [],
    `锚词缺失——验收留存档规则文本回退或措辞漂移：${missing.join('；')}`,
  );
}

/** 负向：每个读取面 squeeze 后都不含任何退役锚词；命中时逐条点名读取面与锚词。 */
function assertRetiredAbsent(surfaces: readonly Surface[], anchors: readonly string[]): void {
  const hits = surfaces.flatMap((target) =>
    anchors
      .filter((anchor) => squeeze(target.text).includes(squeeze(anchor)))
      .map((anchor) => `${target.label} 出现「${anchor}」`),
  );
  assert.deepEqual(hits, [], `旧删除语义回潮：${hits.join('；')}`);
}

// ── 正向：dev-accept §4.4.2 清扫条留存表述（票验收标准 FR-5 之 dev-accept 锚）──

test('dev-accept 清扫条：清扫面收窄整句在场（tickets / overviews / reviews 枚举 + 验收留存档括注 + ADR 指针 + 投影不回删）', () => {
  assertAnchored([sweepAccept], [
    '删除该 spec 名下全部 tickets、overviews、reviews（"名下"关系与 validate 残留校验同一定义；验收报告为验收留存档',
    '本次、历史轮与重验环前轮 rejected 报告收口后留盘、互引不悬空，不在清扫面（ADR 20261219-76b1）',
    'tracker 投影不回删，映射文件保留',
  ]);
});

test('负向：dev-accept 全文旧删除语义「与本次验收报告文件」「含本次报告」零命中', () => {
  // 两锚为旧清扫条「…reviews 与本次验收报告文件（含本次报告；…」的独有连续子串；
  // 新括注「本次、历史轮…」不含「含本次报告」连续子串，合法留存文本不受误伤。
  assertRetiredAbsent([devAccept], ['与本次验收报告文件', '含本次报告']);
});

// ── 正向：dev-ship 收口序列清扫句（票验收标准 FR-5 之 dev-ship 锚）──

test('dev-ship 收口序列句：过程档三分枚举 + 验收留存档留盘整句在场', () => {
  assertAnchored([sweepShip], [
    '清扫（删除该 spec 名下全部过程档：tickets / overviews / reviews；验收报告为验收留存档，收口后留盘、不在清扫面）',
  ]);
});

test('负向：dev-ship 全文旧句「过程档与验收报告」零命中', () => {
  assertRetiredAbsent([devShip], ['过程档与验收报告']);
});

// ── 正向：run-mechanics §8.7 清扫条留存表述（票验收标准 FR-5 之 run-mechanics 枚举句锚）──

test('run-mechanics §8.7 清扫条：过程档全删枚举与验收报告留盘互引整句在场（含 fulfilled 门复审可得与 ADR 指针）', () => {
  assertAnchored([section87], [
    '该 spec 名下 tickets / overviews / reviews **全删**',
    '验收报告为验收留存档**留盘不删——含重验环前轮 rejected 报告**，新旧互引不悬空',
    '蒸馏折回后报告在盘、fulfilled 门停点复审可得（ADR 20261219-76b1）',
  ]);
});

test('负向：run-mechanics 全文旧枚举句「全删、含重验环前轮」「acceptance 报告」零命中', () => {
  // 「全删、含重验环前轮」为旧句「acceptance 报告**全删、含重验环前轮 rejected 报告**」独有连续
  // 子串——新句保留「含重验环前轮 rejected 报告」留存语义但无「全删、」前缀，不受误伤；
  // 「acceptance 报告」为旧枚举句与旧判读面共用的稳定子串，全文（含 §8.2 同步路径的
  // docs/acceptance/ 合法引用）零命中——路径引用形态为「acceptance/」，不含该连续子串。
  assertRetiredAbsent([runMechanics], ['全删、含重验环前轮', 'acceptance 报告']);
});

// ── 正向：run-mechanics 续接判读句（票验收标准 FR-5 之判读句锚）──

test('run-mechanics 续接判读句：判据只依 spec done + need 未 fulfilled（验收报告留盘停点复审可得）跨折行整句在场', () => {
  assertAnchored([resumeLine], [
    '判据只依 spec done + need 未 fulfilled（验收报告留盘，停点复审可得）',
  ]);
});

test('负向：run-mechanics 全文旧前提「已随清扫删除」零命中（判读句不再依赖报告已删）', () => {
  // 「已随清扫删除」为旧句「passed 报告已随清扫删除时以…」的稳定子串，取短不取全——盖任何
  // 带主语变体的前提句回潮形态。
  assertRetiredAbsent([runMechanics], ['已随清扫删除']);
});

// ── 正向：ADR 0002 superseded 指向新 ADR（票验收标准 FR-6 之 ADR 锚）──

test('ADR 0002 frontmatter status: superseded，正文含指向 ADR 20261219-76b1 的指针', () => {
  assertAnchored([adr0002Frontmatter], ['status: superseded']);
  assertAnchored([adr0002Body], [
    '20261219-76b1-accept-report-retention-tiering.md',
    'ADR 20261219-76b1',
  ]);
});

// ── 正向：check.sh spec_residue 残留面收窄（票验收标准 FR-2/FR-6 之机械面锚）──
// 锚随票 20261227-ca89 评审修复 E-1 改写：空壳「for dir in overviews」枚举退役，overview
// 纳入残留扫描的语义由 scan_type 双形态遍历承载（评审修复批显式拍板，先观察红再收口）。

test('check.sh spec_residue：overview 经 scan_type 双形态遍历纳入扫描、名下关系注释收窄、留存档不属残留面注释在场', () => {
  assertAnchored([specResidue], [
    'done < <(scan_type overview)',
    '名下关系：ticket / overview 的 spec 字段指向该 spec',
    '验收报告（acceptance）为验收留存档、收口后留盘，不属残留扫描面（ADR 20261219-76b1）',
  ]);
});

test('负向：check.sh spec_residue 段旧枚举「for dir in acceptance」「for dir in overviews」与旧名下关系「ticket / acceptance / overview 的 spec 字段」零命中', () => {
  // 切片内留存档注释行本身含「acceptance」词，裸词负锚不可用；各锚均带枚举 / 关系结构
  // 上下文，只在旧口径回潮时命中（「for dir in overviews」为评审修复 E-1 退役的空壳枚举）。
  assertRetiredAbsent([specResidue], [
    'for dir in acceptance',
    'for dir in overviews',
    'ticket / acceptance / overview 的 spec 字段',
  ]);
});

// ── 正向：dev-accept 取证纪律句（spec 20261219-a18b / 票 20261219-72d1 之 FR-1 锚）──

test('dev-accept 取证纪律句：集成级取证命令出具前核套件约束声明、选段输出不作判定依据（证据形态条）', () => {
  assertAnchored([loadSurface('skills/dev-accept/SKILL.md')], [
    '集成级场景取证命令出具 / 执行前，先读目标测试套件的执行约束声明',
    '选段输出不得作场景判定依据',
  ]);
});
// ── 正向：ref-implementation 注释标准窄例外句（spec 20261219-a18b / 票 20261219-72d1 之 FR-2 锚）──

test('ref-implementation 注释标准第 8 条窄例外句：守护测试与迁移谱系注释豁免产物编号、正文叙事仍禁编号', () => {
  assertAnchored([loadSurface('skills/ref-implementation/SKILL.md')], [
    '守护测试注释与迁移谱系注释中的产物编号',
    '正文叙事注释仍禁编号',
  ]);
});

// ── 验收证据纪律组（spec 20261219-740f / 票 20261219-4c23）：分派表句、模板行、
//    run-mechanics 回填句、check.sh 机械段——守护边界四落点，钉法沿本文件既有形态。
//    未钉面（显式声明，非穷尽守护）：蓝图 §6.5/§11.9 的分派表枚举句、dev-ship Evidence
//    节、主册走查轴词条句不在守护边界——蓝图侧仅版本行钉点（枚举句单独回退三钉点不红），
//    蓝图与技能的一致性由 dev-accept 使用方走查轴人工对照承载；740f 批锚的反向审计
//    红证留痕见票 20261219-4c23 Progress（16/16 各恰 1 红）。

const devAcceptEvidence = uniqueLineContaining(devAccept, '**证据形态 = 实操记录', 'skills/dev-accept/SKILL.md（证据形态条）');
const devAcceptFormLine = uniqueLineWithContinuation(devAccept, '验收形态：<每轴恰一个隔离验收代理', 'skills/dev-accept/SKILL.md（报告形态行）');
const devAcceptTemplateRow = uniqueLineWithContinuation(devAccept, '（逐条：场景 / FR / 证据（自动化场景：承载测试名与真实运行输出', 'skills/dev-accept/SKILL.md（报告证据列行）');
const runMechanicsBackfill = sliceBetween(
  runMechanics.text,
  '**停回主会话细则',
  '**验收报告同步阶段**',
  'run-mechanics.md（停回主会话细则段）',
);
const checkShEvidenceGate = sliceBetween(
  checkSh.text,
  '# --- 证据资产存在性',
  '\n    design)',
  '.sdlc/check.sh（validate 证据资产段）',
);

test('dev-accept 证据形态条：按介质分派取材 + 纯叙述不得判过 + 归档契约句在场（spec 20261219-740f FR-1/FR-2 锚）', () => {
  // 归档落点锚随票 20261227-2c9f 翻转（features 布局：验收证据归需求文件夹 assets/，
  // spec 实现决策 1「assets/ 子目录沿现状」；机械门兼容 assets/<id>/ 相对形态不变）。
  assertAnchored([devAcceptEvidence], [
    '按介质分派的可复核实物，纯叙述不得判过',
    'Web 界面场景：每条 ≥1 张关键态截图落盘',
    '文件名"场景-<N>-<说明>"前缀绑定该场景行',
    '证据附件统一归档需求文件夹 `assets/<验收报告ID>/`',
    '报告首行尾缀"证据归档 = `assets/<报告ID>`（零资产可省，反引号形态便于机械门校验）"',
  ]);
});

test('负向：dev-accept 全文旧「实操记录原样引用」证据口径零命中（分派表化后旧句退役）', () => {
  // 旧句「实操记录原样引用（截图路径、操作序列、命令与输出）」的稳定子串——
  // §3.88 核销句「实操记录加声明中的人工理由」不含该连续子串，合法留存文本不受误伤。
  assertRetiredAbsent([devAccept], ['实操记录原样引用']);
});

test('dev-accept 报告模板行：首行证据归档声明与证据列分派口径在场（spec 20261219-740f FR-2 模板锚）', () => {
  // 首行证据归档锚随票 20261227-2c9f 翻转为需求文件夹 assets/ 相对形态（同上）。
  assertAnchored([devAcceptFormLine], [
    '；证据归档 = `assets/<报告ID>`（零资产可省）',
  ]);
  assertAnchored([devAcceptTemplateRow], [
    '人工场景按介质分派取材、纯叙述不得判过',
    'Web：关键态截图落盘 assets/<报告ID>/（文件名"场景-<N>-<说明>"前缀绑定场景行）+ 场景行内嵌相对路径',
  ]);
});

test('run-mechanics 停回主会话细则段：浏览器走查回填句含落盘归档与场景行内嵌语义（spec 20261219-740f FR-1 锚）', () => {
  assertAnchored([runMechanicsBackfill], [
    '截图按证据归档契约落',
    '并在场景行内嵌，同 dev-accept「证据形态」条分派表',
  ]);
});

test('负向：run-mechanics 全文旧回填句「作答回填，其余介质场景」零命中（插注后旧连续子串退役）', () => {
  assertRetiredAbsent([runMechanics], ['作答回填，其余介质场景']);
});

test('check.sh 证据资产段：引用即校验、两形态缺失报错、形态不可解析显式报错在场（spec 20261219-740f FR-3 机械面锚）', () => {
  assertAnchored([checkShEvidenceGate], [
    '引用即校验，零引用合法不强制带资产',
    '证据资产缺失（内嵌图须为在盘文件）',
    '证据资产缺失（引用路径不在盘）',
    '证据资产引用形态不可解析',
  ]);
});

// ── 内嵌形态收紧组（fix 票 20261219-4c9f）：「场景行内嵌」写死为 Markdown 图片语法。
//    守护边界四落点：dev-accept 证据形态条与报告模板行、run-mechanics 回填句（纪律文本三处，
//    正向 = 图片语法形态字面 + 「路径文字不算内嵌」）；check.sh 证据资产段（机械面，正向 =
//    图片必内嵌 / 有图必内嵌两条报错；负向 = 旧识别面注释「识别两形态」——收紧为三形态后退役）。
//    锚词取蓝图 v1.67 修订记录①②的字面；蓝图 §5.4/§6.5/§11.9 规格行沿上组声明不在守护边界
//    （蓝图侧仅版本行钉点）；assets 副本沿上组口径不重复钉。反向审计红证留票 Progress。

test('dev-accept 证据形态条：内嵌写死为 Markdown 图片语法、路径文字不算内嵌（fix 票 20261219-4c9f 锚）', () => {
  assertAnchored([devAcceptEvidence], [
    '内嵌 = Markdown 图片语法 `![场景-<N>](assets/<报告ID>/场景-<N>-<说明>.png)`',
    '路径文字不算内嵌',
  ]);
});

test('dev-accept 报告模板行：证据列内嵌形态为 Markdown 图片语法、路径文字不算内嵌（fix 票 20261219-4c9f 模板锚）', () => {
  assertAnchored([devAcceptTemplateRow], [
    '内嵌 = Markdown 图片语法 `![场景-<N>](assets/<报告ID>/场景-<N>-<说明>.png)`',
    '路径文字不算内嵌',
  ]);
});

test('run-mechanics 停回主会话细则段：回填句写明内嵌为 Markdown 图片语法、路径文字不算内嵌（fix 票 20261219-4c9f 锚）', () => {
  assertAnchored([runMechanicsBackfill], [
    '内嵌 = Markdown 图片语法 `![场景-<N>](assets/<报告ID>/场景-<N>-<说明>.png)`',
    '路径文字不算内嵌',
  ]);
});

test('check.sh 证据资产段：图片必内嵌与有图必内嵌两条报错在场（fix 票 20261219-4c9f 机械面锚）', () => {
  assertAnchored([checkShEvidenceGate], [
    '图片证据须内嵌图形态',
    '证据归档目录含图片而场景结果节无内嵌图',
  ]);
});

test('负向：check.sh 证据资产段旧识别面注释「识别两形态」零命中（收紧为三形态后退役）', () => {
  assertRetiredAbsent([checkShEvidenceGate], ['识别两形态']);
});
