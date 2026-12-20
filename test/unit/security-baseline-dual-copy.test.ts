// 安全审查基线册双份资产守护 + 场景层术语与规格锚（spec 20261220-65f5，票 20261220-36a9）。
//
// 双份契约：docs/standards/security-review.md 是骨架册正源活本，skills/setup-workspace/
// assets/standards/security-review.md 是随包分发拷贝——首个「本仓正源 ↔ assets 拷贝」双份
// 标准册（dual-copy-assets 纪律：改动落活本、assets 整文件复制同步；发布面另有 verify-pack
// 第四查逐字一致拒发布）。期望值独立来源 = 骨架册正源文件本体（整文件 diff，非实现推导）。
// 术语契约：共享术语登记蓝图主册共享术语节（GLOSSARY.md 迁册声明），GLOSSARY 双份零改动、
// 词条回流任一份即单源破坏（迁册守卫形态）。
// （手法先例：codeup-projection-sync.test.ts「分发副本逐字同文」整文件 diff、
// blueprint-wiring-static-guard.test.ts 规格行读取面 / 主册词条锚 / 迁册防回流守卫。）
//
// 读取面口径（docs/standards/static-anchor-guard.md 纪律 2/3）：
// - 蓝图正向锚只打规格行——整块剔除头部修订块（自 `> 版本 ` 行起、至首个 `## ` 标题之前）。
//   v1.70 修订记录逐字复述了 §11.1 条目的锚句（「首个「本仓正源 ↔ assets 拷贝」双份标准册」
//   等两处同文）：读全文的话 §11.1 条目整体回退、只留修订记录时正向断言假绿。定位点缺失
//   或剔除后仍留修订记录行即抛错，不让读取面静默退化成全文。
// - 「发布面 verify-pack 第四查」短锚规格行读取面消不掉同句遮蔽（§13.1 同句在正文不在
//   修订块）——按独占字面钉「发布面 verify-pack 第四查（正源与拷贝逐字相等」（§11.1 行内
//   独占括注形态；§13.1 同句为「…第四查与开发面…」无括注，不满足长锚）。
// - 主册与 GLOSSARY 无修订记录结构，打全文。
//
// 守护边界（static-anchor-guard.md 纪律 5，反向审计在票 20261220-36a9 评审修复批执行）：
// 蓝图 §11.1 锚组 9 处逐一全文件删除跑红（含修订记录与 §13.1 同文处的逐处删除）、主册
// 词条锚组 6 处逐一删除跑红、GLOSSARY 防回流 2 负向锚 × 2 文件逐一写回跑红，恢复全绿；
// 清单穷尽面 = 本文件三条测试的全部锚词，蓝图其余章节锚不在本测试面（归各守护测试）。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (rel: string): string => fs.readFileSync(path.join(packageRoot, rel), 'utf8');
const exists = (rel: string): boolean => fs.existsSync(path.join(packageRoot, rel));

const blueprintRel = path.join('docs', 'sdlc-skills-blueprint.md');

/**
 * 蓝图规格行读取面：整块剔除头部修订块——自 `> 版本 ` 行起、至首个 `## ` 标题之前。
 * 读取面不可信时一律抛错，不让它静默退化成全文（定位点缺失或次序颠倒、剔除后仍有
 * 修订记录行——修订块整体挪去别处或版本行与修订记录之间插进二级标题）。
 * （手法先例：blueprint-wiring-static-guard.test.ts 同名函数。）
 */
function blueprintSpecText(full: string): string {
  const lines = full.split('\n');
  const blockStart = lines.findIndex((line) => line.startsWith('> 版本 '));
  const blockEnd = lines.findIndex((line) => line.startsWith('## '));
  if (blockStart === -1 || blockEnd === -1 || blockStart >= blockEnd) {
    throw new Error(
      `蓝图修订块定位失败，规格行读取面不可信：\`> 版本 \` 行下标 ${blockStart}、首个 \`## \` 标题行下标 ${blockEnd}（从 0 起；应为前者 ≥ 0 且小于后者）`,
    );
  }
  const specLines = lines.filter((_, index) => index < blockStart || index >= blockEnd);
  const strayRecords = specLines.filter((line) => line.startsWith('> **v')).length;
  if (strayRecords > 0) {
    throw new Error(`修订记录不在头部块内，规格行读取面不可信：整块剔除后仍有 ${strayRecords} 行以 \`> **v\` 开头`);
  }
  return specLines.join('\n');
}

const baselineLive = path.join('docs', 'standards', 'security-review.md');
const baselineAsset = path.join('skills', 'setup-workspace', 'assets', 'standards', 'security-review.md');

test('骨架册双份逐字一致：docs/standards/security-review.md 活本与 assets 拷贝（整文件 diff，不等即红）', () => {
  // 缺失面先行点名（整文件复制的另一半不在盘 = 分发缺口），双份齐备后再逐字比对
  for (const rel of [baselineLive, baselineAsset]) {
    assert.ok(exists(rel), `骨架册双份缺件：${rel} 不在盘（assets 拷贝须整文件复制自正源 ${baselineLive}，缺失即随包分发缺口）`);
  }
  assert.equal(
    read(baselineAsset),
    read(baselineLive),
    `骨架册双份漂移：${baselineLive} 与 ${baselineAsset} 应逐字一致（改动落正源活本，assets 用整文件复制同步，dual-copy-assets #4）`,
  );
});

test('蓝图 §11.1 安全场景层规格条在场：双份资产、决策 5、三态、逐仓、升级语义锚齐备（规格行读取面）', () => {
  // 正向锚只打规格行（剔除头部修订块，v1.70 修订记录逐字复述条目锚句——全文读取会假绿）；
  // 「发布面 verify-pack 第四查」以 §11.1 行内独占括注字面钉（§13.1 同句遮蔽，规格行消不掉）
  const blueprintSpec = blueprintSpecText(read(blueprintRel));
  for (const needle of [
    // 条目名（字面含票号后缀，唯一命中 §11.1 条目行——修订记录引文无此后缀形态）
    '安全场景层（决策 5，spec 20261220-65f5）',
    // 双份骨架册 + 双查守护（后者为 §11.1 行内独占字面，§13.1 同句不带括注）
    '首个「本仓正源 ↔ assets 拷贝」双份标准册',
    '发布面 verify-pack 第四查（正源与拷贝逐字相等',
    // 决策 5 挂载语义与默认建议
    '独立决策点（不扩展决策 3「编码标准来源」',
    // 同名三态三支
    '已有自有完整安全标准册（同名 security-review.md）→ 不拷骨架、不生成场景清单',
    '已有同名场景清单 → 不覆盖',
    '拷骨架 + 按画像生成（报告「补缺/覆盖」）',
    // 逐仓与升级语义（v1.71 升级判别句随蓝图同批翻转：整体替换以场景清单在场为前提判别，
    // 自有册保留支为判别器关键语义锚）
    '逐仓扫描画像逐仓落装',
    '升级重跑骨架册整体替换以场景清单在场为前提判别',
    '场景清单不在盘的同名册一律按自有册保留',
  ]) {
    assert.ok(blueprintSpec.includes(needle), `蓝图 §11.1 安全场景层条目应含 ${needle}`);
  }
});

test('蓝图主册共享术语节：「场景适用性清单」「休眠类别」词条在场且含四段固定与休眠判据语义（迁册后单源）', () => {
  const master = read(path.join('docs', 'blueprints', 'README.md'));
  for (const needle of [
    // 「场景适用性清单」词条：四段固定 + 槽位接入零改动（spec 验收场景关键句字面）
    '- **场景适用性清单** —— setup-workspace 安全场景层按仓库扫描画像生成的项目级安全审查裁准文档',
    '经 dev-review 轴定义行「项目安全标准册（存在时装载）」槽位接入安全轴',
    // 「休眠类别」词条：正面证据制判据 + 过期信号 + 核验义务不豁免
    '- **休眠类别** —— 安全审查基线册八类适用面中项目不可达的类别',
    '判据 = 该类全部适用面无任何正面信号',
    '存疑不休眠',
    '休眠不豁免核验义务',
  ]) {
    assert.ok(master.includes(needle), `蓝图主册共享术语节应含 ${needle}`);
  }
});

test('迁册守卫：「场景适用性清单」「休眠类别」词条行在根与 assets GLOSSARY 零命中（回流即红）', () => {
  // 共享术语登记主册共享术语节（GLOSSARY.md 迁册声明）——词条行回流任一份 GLOSSARY
  // 即破坏单源登记（blueprint-wiring-static-guard 迁册守卫同法）；GLOSSARY 双份内容
  // 零改动，既有双份逐字一致断言（codeup-projection-sync）保持绿
  for (const glossary of ['GLOSSARY.md', path.join('skills', 'setup-workspace', 'assets', 'GLOSSARY.md')]) {
    const text = read(glossary);
    for (const needle of ['- **场景适用性清单**', '- **休眠类别**']) {
      assert.equal(
        text.includes(needle),
        false,
        `${glossary} 应零命中词条行「${needle}」（共享术语登记主册共享术语节，回流即单源破坏）`,
      );
    }
  }
});
