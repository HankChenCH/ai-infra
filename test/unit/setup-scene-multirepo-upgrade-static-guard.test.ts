// setup-workspace 安全场景层多仓与升级接线静态守护（spec 20261220-65f5 round 1，票 20261220-57db）。
//
// 守护面（形态沿 setup-security-scene-static-guard 先例：正向锚按读取面比对——SKILL.md §3 节切片 +
// generation.md 两节节切片，截断至同级或更高级标题）：
// 1. SKILL.md §3 生成表多仓行——决策 5 多仓专属行（FR-6：每入册成员子仓库逐仓落骨架册 +
//    场景清单，逐仓扫描画像逐仓生成、同名三态逐仓判定、幂等重装既有场景清单不覆盖、
//    非成员目录零接触）；
// 2. SKILL.md §3 生成表升级行——安全场景层升级重跑行（FR-7 + 安全轴评审判别：骨架册整体
//    替换以场景清单在场为判别、不在盘的同名册按自有册保留、场景清单不覆盖、逐仓同适用 +
//    工作区根不落场景层两文件、收尾口径）；
// 3. generation.md「多仓工作区模式」节逐仓落装条目（FR-6 执行细则：逐仓循环、逐仓画像、
//    逐仓三态、逐仓报告记录）；
// 4. generation.md「安全场景层」节升级语义段（FR-7 执行细则 + 安全轴评审判别三分：
//    在场性判别器原子性论证 / 清单不在盘的同名册按自有册保留 / 清单在而同名册不在补缺拷贝，
//    与既有分支 3 括注「升级重跑整体覆盖」的衔接句 + 多仓逐仓同规则）。
//
// 锚词来源 = spec 实现决策「多仓工作区模式（FR-6）」「升级模式（FR-7）」（A5 判别拍板
// 2026-12-20）与蓝图 §11.1「逐仓与升级」v1.71 字面（static-anchor-guard 纪律 7，期望值
// 独立来源）。
// 折行策略（纪律 7）：锚均取不被被守护文件折行切断的短锚，比对不做去空白归一。
// 守护边界（纪律 5 披露）：受守护面 = 下列 4 测试锚组清单；未钉面（改动不受本测试拦截，
// 靠评审与反向审计批次守护）= 两行的指针尾句细节、generation 逐仓条目的报告话术细节、
// 升级段与单仓三分支的其余衔接措辞。
// 红证义务（纪律 5）：逐锚删除跑红 + 恢复全绿的反向审计在票 Progress 留证。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (rel: string): string => fs.readFileSync(path.join(packageRoot, rel), 'utf8');

/** 按标题行切出 markdown 文件的某节（自 `<前缀><标题>` 行起、至下一个同级或更高级标题前——
 * 任一标题行的 # 数 ≤ 当前层级即截断，防切片吞并后续更高层级标题之外还吞同级内嵌套浅层级内容）。
 * 节标题缺失即抛错——读取面不可信不让它静默退化成全文。 */
function mdSection(full: string, headingLevel: number, titlePrefix: string): string {
  const lines = full.split('\n');
  const heading = '#'.repeat(headingLevel) + ' ';
  const start = lines.findIndex((line) => line.startsWith(`${heading}${titlePrefix}`));
  if (start === -1) {
    throw new Error(`找不到节标题「${heading}${titlePrefix}」，节切片读取面不可信`);
  }
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#{1,6}) /);
    if (m && m[1].length <= headingLevel) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join('\n');
}

function assertAnchored(text: string, label: string, needles: string[]): void {
  for (const needle of needles) {
    assert.ok(text.includes(needle), `${label} 应含锚词「${needle}」`);
  }
}

const skillRel = path.join('skills', 'setup-workspace', 'SKILL.md');
const generationRel = path.join('skills', 'setup-workspace', 'references', 'generation.md');

test('SKILL.md §3 生成表多仓行：决策 5 多仓专属行逐仓落装语义齐备（FR-6）', () => {
  const genTable = mdSection(read(skillRel), 2, '3. 生成与升级');
  assertAnchored(genTable, 'SKILL.md §3 生成表', [
    // 目标列（体例沿既有行「（仅多仓工作区模式）」后缀）
    '安全场景层两文件（决策 5，仅多仓工作区模式）',
    // 行为列核心语义（spec FR-6 实现决策字面）
    '每个入册成员子仓库逐仓落骨架册 + 场景清单',
    '逐仓扫描画像逐仓生成',
    '同名三态逐仓判定',
    '幂等重装既有场景清单不覆盖',
    '非成员目录零接触',
  ]);
});

test('SKILL.md §3 生成表升级行：骨架替换以场景清单在场判别/自有册保留/逐仓同适用（FR-7 + 安全轴评审判别）', () => {
  const genTable = mdSection(read(skillRel), 2, '3. 生成与升级');
  assertAnchored(genTable, 'SKILL.md §3 生成表', [
    // 目标列（升级判定条件字面）
    '安全场景层升级重跑',
    '已接入仓库',
    '`.sdlc/check.sh` 在盘',
    // 行为列核心语义（spec FR-7 实现决策 A5 判别字面）；判别主支钉跨箭头整句
    // （条件「在盘 = 套件骨架」与后果「替换」不得拆片段——碎片钉法在规则反转时仍绿，
    // 评审变异实证教训）
    '骨架册整体替换以场景清单在场为判别',
    '在盘 = 套件骨架 → 替换',
    '不在盘的同名册按自有册保留',
    '场景清单不覆盖报告「保留」',
    // 组合语义（Spec 轴评审建议：逐仓同适用 + 工作区根不落）
    '升级模式逐仓同适用',
    '工作区根不落场景层两文件',
    '逐项覆盖/保留/补缺沿用既有收尾口径',
  ]);
});

test('generation.md 多仓工作区模式节含安全场景层逐仓落装条目：逐仓循环与逐仓三态（FR-6）', () => {
  const multirepo = mdSection(read(generationRel), 3, '多仓工作区模式');
  assertAnchored(multirepo, 'generation.md 多仓工作区模式节', [
    // 条目名（决策 5 接线进多仓节的落点）
    '**安全场景层逐仓落装（决策 5 确认生成后执行）**',
    // 逐仓循环语义（spec FR-6 字面：逐仓画像逐仓生成、清单不共享、逐仓三态、幂等、零接触）
    '每个入册成员子仓库的 docs/standards/ 各落骨架册 + 场景清单',
    '逐仓扫描画像逐仓生成',
    '场景清单逐仓不共享',
    '同名三态逐仓判定',
    '既有场景清单不覆盖',
    '非成员目录零接触',
    // 逐仓收尾报告记录
    '收尾报告多仓行',
  ]);
});

test('generation.md 安全场景层节升级语义段：场景清单在场判别三分 + 分支 3 括注衔接 + 多仓逐仓同规则（FR-7 + 安全轴评审判别）', () => {
  const scene = mdSection(read(generationRel), 3, 'docs/standards/ 安全场景层');
  assertAnchored(scene, 'generation.md 安全场景层节', [
    // 升级判定条件（SKILL §1 既有升级模式判定同源）
    '已接入仓库重跑',
    '`.sdlc/check.sh` 在盘',
    // 判别规则（spec FR-7 A5 字面：在场性判别器——原子性论证 + 三分处置）；主支与
    // 第三支各钉跨箭头整句（lead-in「在场为前提」+ 条件与后果不拆片段——碎片钉法
    // 在后果反转时仍绿的评审变异实证教训，与 0fbb FR-5 阻断 1 同型）
    '骨架升级整体替换以场景清单在场为前提',
    '场景清单（security-review-scene.md）与骨架册安装同原子',
    '场景清单在盘即证明同名册为套件骨架（可能旧版）→ 整体替换',
    '场景清单不在盘的同名册一律按自有册保留',
    '场景清单在盘而同名册不在 → 补缺拷贝',
    // （第三支报告话术不单独落锚：'补缺拷贝，收尾报告「覆盖」'与跨箭头锚共享'补缺拷贝'
    // 字面互为兜底零独立守护力——反向审计实证删除互绿，按 0fbb 同句遮蔽先例删弱锚，
    // 收尾口径由下行专属锚承载）
    '逐项覆盖/保留/补缺沿用既有收尾口径',
    // 与分支 3 括注「升级重跑整体覆盖」的衔接（不回改分支 3 字面，升级态消解跳过语义）——
    // 钉升级段独占字面：'升级重跑整体覆盖'裸字面在分支 3 括注既有在盘，裸锚同字面遮蔽
    // （0fbb 同句遮蔽先例），改钉含引用关系的全句
    '本段是分支 3 括注「升级重跑整体覆盖」的执行细则',
    '不再一律跳过拷贝',
    // 多仓逐仓同规则（逐仓清单 = 逐仓痕迹）
    '多仓工作区逐仓同规则',
    '逐仓场景清单即逐仓痕迹',
  ]);
});
