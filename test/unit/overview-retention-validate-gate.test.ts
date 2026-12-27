// overview 留痕节清单 validate 红绿双向 + overview_gate 两态行为测试（spec 20261226-5078
// 测试决策 seam ③④，票 20261226-7352；spec 修订三路由注：双侧 fixture 归本票同批落盘）。
//
// seam ③ 红绿双向：check.sh validate overview 分支节清单 = 留痕两节（问题清单拍板记录 |
// 归置记录，节名 = dev-overview SKILL.md 留痕模板字面）——留痕模板 fixture validate 过、
// 五节旧模板 fixture validate 不过（节清单翻转双向实证：翻转前本组用例红、翻转后绿）。
// seam ④ 门禁零改动行为实证：overview_gate 只读 frontmatter 不查节清单——留痕文件
// draft 拦（exit 非零并指路 /dev-overview）、reviewed 放行、单票豁免，两态行为与改前
// 一致（本组用例翻转前后同绿即「零改动」的行为证据面）。
//
// fixture 沿 worktree 系手法（临时仓 + git init（check.sh ROOT 前置）+ 拷贝本仓
// .sdlc/check.sh + FIXTURE_CONFIG_SH），经 runCheck 跑 validate / ticket 断言退出码与
// 输出——seam = check.sh 子命令的外部可观察行为。期望值独立来源 = spec FR-6 验收场景
// 字面（留痕过 / 五节不过 / draft 拦并指路 / reviewed 放行 / 单票豁免）与 dev-overview
// SKILL.md 留痕模板节名，非实现推导。

import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FIXTURE_CONFIG_SH, gitAvailable, runCheck } from './worktree-fixture.ts';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** 留痕模板总览（dev-overview SKILL.md 留痕模板形态：frontmatter + 问题清单拍板记录 + 归置记录）。 */
function retentionOverview(id: string, status: 'draft' | 'reviewed'): string {
  const frontmatter = [
    '---',
    `id: ${id}`,
    'spec: 0001',
    `status: ${status}`,
    'created: 2026-12-26',
  ];
  if (status === 'reviewed') frontmatter.push('reviewed: 2026-12-26');
  frontmatter.push('---');
  return [
    frontmatter.join('\n'),
    `# ${id}: 结账规格总览（spec 0001 讲述留痕）`,
    '',
    '## 问题清单拍板记录',
    '- FR-2 优惠码减免口径：need 0001 FR-2 与 spec 0001 验收场景 FR-2 措辞一致性待确认 → 归置建议：走查拍板 → 用户拍板：维持 spec 0001 验收场景 FR-2 字面（来源：need 0001 FR-2；spec 0001 验收场景 FR-2）。',
    '无缺口：一键结算与开票经逐格定位指回 ticket 0001–0002（来源：need 0001 FR-1–FR-2、FR-10）。',
    '',
    '## 归置记录',
    '- FR-2 优惠码口径拍板 → spec 0001 验收场景 FR-2 措辞确认',
    '',
  ].join('\n');
}

/** 五节旧模板总览（翻转前五节清单的全齐形态——翻转后应 validate 不过）。 */
function fiveSectionOverview(id: string): string {
  return [
    '---',
    `id: ${id}`,
    'spec: 0001',
    'status: draft',
    'created: 2026-12-26',
    '---',
    `# ${id}: 结账规格总览（五节旧模板）`,
    '',
    '## 全景一行',
    '一键结算 + 优惠码 + 电子发票。（来源：spec 0001 方案）',
    '',
    '## 全景矩阵',
    '| actor | FR | 场景 | 票号 |',
    '|---|---|---|---|',
    '| 买家 | FR-1 | 一键结算 | ticket 0001 |',
    '| 买家 | FR-2 | 优惠码减免 | ticket 0002 |',
    '',
    '## 黄金场景走查',
    '你把商品加入购物车点结算，订单生成。（来源：spec 0001 验收场景 FR-1）',
    '',
    '## 样张',
    'CLI 类 → 输出样例。（来源：spec 0001 实现决策）',
    '',
    '## 差距清单',
    '- 无',
    '',
  ].join('\n');
}

/** ticket 夹具票（gate 只读 frontmatter；ready 态触发入口链与 overview_gate）。 */
function gateTicket(id: string, specId: string): string {
  return [
    '---',
    `id: ${id}`,
    'type: feature',
    `spec: ${specId}`,
    'status: ready',
    'blocked-by: []',
    'created: 2026-12-26',
    '---',
    `# ${id}: gate 夹具票`,
    '',
    '**做什么：** gate 夹具（门禁只读 frontmatter）',
    '',
    '**验收标准：**',
    '- [ ] 夹具行为成立',
    '',
    '**Blocked by：** 无',
    '',
    '## Progress',
    '（夹具）',
    '',
  ].join('\n');
}

/** 装配最小 fixture 仓：git init（check.sh ROOT 前置）+ check.sh + config.sh 字面。 */
function makeFixtureRepo(prefix: string): string {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), `${prefix}-`)));
  const init = spawnSync('git', ['init', '-q'], { cwd: root, encoding: 'utf8' });
  assert.equal(init.status, 0, `fixture 仓 git init 失败：${init.stderr}`);
  fs.mkdirSync(path.join(root, '.sdlc'), { recursive: true });
  fs.copyFileSync(path.join(packageRoot, '.sdlc', 'check.sh'), path.join(root, '.sdlc', 'check.sh'));
  fs.writeFileSync(path.join(root, '.sdlc', 'config.sh'), FIXTURE_CONFIG_SH);
  return root;
}

/** 写 approved spec（features 形态：需求文件夹内 spec-r1.md；validate 侧只核 spec 引用存在）。 */
function writeApprovedSpec(root: string, specId: string): void {
  const folder = path.join(root, 'docs', 'features', `${specId}-gate-fixture`);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(
    path.join(folder, 'spec-r1.md'),
    `---\nid: ${specId}\nstatus: approved\nround: 1\ncreated: 2026-12-26\n---\n# ${specId}: gate 夹具规格\n`,
  );
}

/** 写 approved spec 与其名下 ready 票（features 形态同文件夹；≥2 票触发 overview_gate，
 * 单票豁免支用 1 票仓）。票 frontmatter id 与 spec id 解冲突（同文件夹 id 索引唯一），
 * 引用参数走 ref_key 规整（<id>-<slug> 尾合法）。 */
function writeSpecAndTickets(root: string, specId: string, tickets: Array<{ id: string; slug: string }>): void {
  writeApprovedSpec(root, specId);
  const folder = path.join(root, 'docs', 'features', `${specId}-gate-fixture`);
  fs.mkdirSync(folder, { recursive: true });
  tickets.forEach((tk, i) => {
    const nn = String(i + 1).padStart(2, '0');
    fs.writeFileSync(path.join(folder, `ticket-${nn}-${tk.slug}.md`), gateTicket(tk.id, specId));
  });
}

/** 写 overview（features 形态：需求文件夹内 overview-<NN>.md；folder 含 ID 段即可独立成夹具仓）。 */
function writeOverview(root: string, folderId: string, body: string): void {
  const folder = path.join(root, 'docs', 'features', `${folderId}-fixture`);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'overview-01.md'), body);
}

// ── seam ③：validate 红绿双向（节清单翻转实证）──

test('留痕模板总览过 validate（draft 态：frontmatter + 问题清单拍板记录 + 归置记录齐备）', (t) => {
  if (!gitAvailable()) {
    t.skip('git 不可用，fixture 仓无法装配');
    return;
  }
  const root = makeFixtureRepo('ov-7352-retention');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  writeApprovedSpec(root, '0001');
  writeOverview(root, '7001', retentionOverview('7011', 'draft'));
  const res = runCheck(root, ['validate', 'docs/features/7001-fixture/overview-01.md']);
  assert.equal(res.status, 0, `留痕模板应 validate 通过。输出全文：\n${res.out}`);
  assert.ok(res.out.includes('通过（overview）'), `应报通过（overview）。输出全文：\n${res.out}`);
});

test('留痕模板总览过 validate（reviewed 态：状态机两态合法不受节清单翻转影响）', (t) => {
  if (!gitAvailable()) {
    t.skip('git 不可用，fixture 仓无法装配');
    return;
  }
  const root = makeFixtureRepo('ov-7352-retention-reviewed');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  writeApprovedSpec(root, '0001');
  writeOverview(root, '7002', retentionOverview('7012', 'reviewed'));
  const res = runCheck(root, ['validate', 'docs/features/7002-fixture/overview-01.md']);
  assert.equal(res.status, 0, `reviewed 留痕应 validate 通过。输出全文：\n${res.out}`);
  assert.ok(res.out.includes('通过（overview）'), `应报通过（overview）。输出全文：\n${res.out}`);
});

test('五节旧模板总览 validate 不过（节清单翻转红证：缺留痕两节逐节点名）', (t) => {
  if (!gitAvailable()) {
    t.skip('git 不可用，fixture 仓无法装配');
    return;
  }
  const root = makeFixtureRepo('ov-7352-five-section');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  writeOverview(root, '7003', fiveSectionOverview('7013'));
  const res = runCheck(root, ['validate', 'docs/features/7003-fixture/overview-01.md']);
  assert.equal(res.status, 1, `五节旧模板应 validate 不过（缺留痕两节）。输出全文：\n${res.out}`);
  assert.ok(
    res.out.includes('缺必填节：## 问题清单拍板记录'),
    `应点名缺问题清单拍板记录。输出全文：\n${res.out}`,
  );
  assert.ok(
    res.out.includes('缺必填节：## 归置记录'),
    `应点名缺归置记录。输出全文：\n${res.out}`,
  );
});

// ── seam ④：overview_gate 两态 + 单票豁免（门禁零改动行为实证）──

test('overview_gate：留痕总览 draft 拦（exit 非零并指路 /dev-overview）', (t) => {
  if (!gitAvailable()) {
    t.skip('git 不可用，fixture 仓无法装配');
    return;
  }
  const root = makeFixtureRepo('ov-7352-gate-draft');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  writeSpecAndTickets(root, '0001', [{ id: '0090', slug: 'cart' }, { id: '0091', slug: 'promo' }]);
  writeOverview(root, '7004', retentionOverview('7014', 'draft'));
  const res = runCheck(root, ['ticket', '0090-cart']);
  assert.equal(res.status, 1, `留痕 draft 应拦下开工。输出全文：\n${res.out}`);
  assert.ok(res.out.includes('还是 draft'), `应点名总览还是 draft。输出全文：\n${res.out}`);
  assert.ok(res.out.includes('/dev-overview'), `应指路 /dev-overview。输出全文：\n${res.out}`);
});

test('overview_gate：留痕总览 reviewed 放行（同一留痕文件翻态后门禁解锁）', (t) => {
  if (!gitAvailable()) {
    t.skip('git 不可用，fixture 仓无法装配');
    return;
  }
  const root = makeFixtureRepo('ov-7352-gate-reviewed');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  writeSpecAndTickets(root, '0001', [{ id: '0090', slug: 'cart' }, { id: '0091', slug: 'promo' }]);
  writeOverview(root, '7005', retentionOverview('7015', 'reviewed'));
  const res = runCheck(root, ['ticket', '0090-cart']);
  assert.equal(res.status, 0, `留痕 reviewed 应放行开工。输出全文：\n${res.out}`);
  assert.ok(res.out.includes('已 reviewed'), `应报总览已 reviewed。输出全文：\n${res.out}`);
});

test('overview_gate：单票 spec 免总览门禁（无总览文件照常放行）', (t) => {
  if (!gitAvailable()) {
    t.skip('git 不可用，fixture 仓无法装配');
    return;
  }
  const root = makeFixtureRepo('ov-7352-gate-solo');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  writeSpecAndTickets(root, '0002', [{ id: '0092', slug: 'solo' }]);
  const res = runCheck(root, ['ticket', '0092-solo']);
  assert.equal(res.status, 0, `单票 spec 应豁免放行。输出全文：\n${res.out}`);
  assert.ok(res.out.includes('单票，免总览门禁'), `应标明单票豁免。输出全文：\n${res.out}`);
});
