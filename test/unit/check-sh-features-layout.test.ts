// check.sh 五命令 features 布局适配行为测试（spec 20261227-9c0f，票 20261227-ca89）。
//
// seam = check.sh 子命令的外部可观察行为（临时仓 + git init（ROOT 前置）+ 拷贝活本
// .sdlc/check.sh + FIXTURE_CONFIG_SH，经 runCheck 断言退出码与输出），沿
// overview-retention-validate-gate 先例手法。期望值独立来源 = 票 20261227-ca89 验收
// 标准五条字面、spec 验收场景 FR-1/FR-4/FR-7 字面、METHOD §4.2 文件名模式表，非实现推导。
//
// expand–contract 并存（票验收标准 4）：老路径夹具（docs/needs|specs|tickets）与新路径
// 夹具（docs/features/<needId>-<slug>/）同仓共存，五命令对两类路径照常工作；老路径兼容
// 分支的移除归存量迁移收缩票，本测试钉并存面本身。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FIXTURE_CONFIG_SH, gitAvailable, runCheck } from './worktree-fixture.ts';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/** 装配最小 fixture 仓：git init（check.sh ROOT 前置）+ 活本 check.sh + config.sh 字面。 */
function makeFixtureRepo(prefix: string): string {
  assert.ok(gitAvailable(), 'git 不可用，check.sh 行为测试无法装配临时仓');
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), `${prefix}-`)));
  const init = spawnSync('git', ['init', '-q'], { cwd: root, encoding: 'utf8' });
  assert.equal(init.status, 0, `fixture 仓 git init 失败：${init.stderr}`);
  fs.mkdirSync(path.join(root, '.sdlc', 'trackers'), { recursive: true });
  fs.copyFileSync(path.join(packageRoot, '.sdlc', 'check.sh'), path.join(root, '.sdlc', 'check.sh'));
  fs.copyFileSync(path.join(packageRoot, '.sdlc', 'trackers', 'local.sh'), path.join(root, '.sdlc', 'trackers', 'local.sh'));
  fs.writeFileSync(path.join(root, '.sdlc', 'config.sh'), FIXTURE_CONFIG_SH);
  return root;
}

/** 占位存根的 frontmatter id（存根形态：--- / id: X / ---，调用会话整文件覆盖写正文）。 */
function stubId(root: string, rel: string): string {
  const m = /^id: (\S+)$/m.exec(fs.readFileSync(path.join(root, rel), 'utf8'));
  assert.ok(m, `占位存根缺 id 行：${rel}`);
  return m[1];
}

/** runCheck claim 并返回落盘相对路径；非零退出即断言失败。 */
function claim(root: string, args: string[]): string {
  const res = runCheck(root, ['claim', ...args]);
  assert.equal(res.status, 0, `claim ${args.join(' ')} 退出码 ${res.status}（期望 0）：${res.out}`);
  const rel = res.out.trim();
  assert.match(rel, /^docs\//, `claim 返回非仓库相对路径：${res.out}`);
  assert.ok(fs.existsSync(path.join(root, rel)), `claim 返回路径不在盘：${rel}`);
  return rel;
}

/** 新路径产物相对路径 → 需求文件夹相对路径（docs/features/<folder>）。 */
function folderOf(rel: string): string {
  return path.dirname(rel);
}

/** 完整 need 正文（七节 + FR-1..FR-3，validate 需求分支全过）。 */
function needBody(id: string): string {
  return [
    '---',
    `id: ${id}`,
    'status: confirmed',
    'created: 2026-12-27',
    '---',
    `# ${id}: 支付流程`,
    '',
    '## 背景与业务目标',
    '支付闭环。（来源：问题定义）',
    '',
    '## 干系人与用户',
    '买家、商户。',
    '',
    '## 系统能力需求',
    '- FR-1 扫码支付',
    '- FR-2 退款',
    '- FR-3 对账',
    '',
    '## 场景',
    '买家扫码支付成功。',
    '',
    '## 假设与风险',
    '通道费率浮动。',
    '',
    '## 范围与非目标',
    '不做跨境。',
    '',
    '## 开放问题',
    '费率承担方。',
    '',
  ].join('\n');
}

/** 完整 spec 正文（八节 + FR 全覆盖，validate spec 分支全过）。 */
function specBody(id: string, needId: string): string {
  return [
    '---',
    `id: ${id}`,
    'status: approved',
    `need: ${needId}`,
    'round: 1',
    'created: 2026-12-27',
    '---',
    `# ${id}: 支付流程规格`,
    '',
    '## 问题陈述',
    '支付无闭环。',
    '',
    '## 方案',
    '接支付网关。',
    '',
    '## 用户故事',
    '- 作为买家，我要扫码支付。',
    '',
    '## 实现决策',
    '接网关 SDK。',
    '',
    '## 测试决策',
    'stub 网关单测。',
    '',
    '## 验收场景',
    '- [FR-1 | 工单级] Given 下单 When 扫码 Then 支付成功',
    '- [FR-2 | 工单级] Given 已支付 When 申请退款 Then 原路退回',
    '- [FR-3 | 工单级] Given 日终 When 对账 Then 差异为零',
    '',
    '## 非目标',
    '不做跨境。',
    '',
    '## 备注',
    '无。',
    '',
  ].join('\n');
}

/** 完整 ticket 正文（Progress + 验收标准 checkbox，validate ticket 分支全过）。 */
function ticketBody(id: string, specId: string, status: string): string {
  return [
    '---',
    `id: ${id}`,
    'type: feature',
    `spec: ${specId}`,
    `status: ${status}`,
    'blocked-by: []',
    'created: 2026-12-27',
    '---',
    `# ${id}: 扫码支付票`,
    '',
    '**做什么：** 接扫码支付。',
    '',
    '**验收标准：**',
    '- [ ] 支付成功落库',
    '',
    '**Blocked by：** 无',
    '',
    '## Progress',
    '（夹具）',
    '',
  ].join('\n');
}

/** 老路径谱系夹具三件套：old need + 谱系前缀名 spec + 老目录票（expand–contract 并存面）。 */
function writeOldStock(root: string): { needId: string; specId: string; ticketId: string; ticketBase: string } {
  const needId = '20261201-a1b2';
  const specId = '20261202-c3d4';
  const ticketId = '20261205-e5f6';
  const ticketBase = '20261205-e5f6-old-ticket';
  fs.mkdirSync(path.join(root, 'docs', 'needs'), { recursive: true });
  fs.mkdirSync(path.join(root, 'docs', 'specs'), { recursive: true });
  fs.mkdirSync(path.join(root, 'docs', 'tickets'), { recursive: true });
  fs.writeFileSync(path.join(root, 'docs', 'needs', `${needId}-old-flow.md`), needBody(needId));
  fs.writeFileSync(
    path.join(root, 'docs', 'specs', `need${needId}-${specId}-old-checkout.md`),
    specBody(specId, needId),
  );
  fs.writeFileSync(path.join(root, 'docs', 'tickets', `${ticketBase}.md`), ticketBody(ticketId, specId, 'ready'));
  return { needId, specId, ticketId, ticketBase };
}

// ── 验收标准 1：claim need 返回需求文件夹路径且文件夹与占位同时已建（FR-1 形态 + FR-4 时机）──

test('claim need 返回 docs/features/<needId>-<slug>/need.md 且文件夹与占位在盘（FR-1 形态 + FR-4 时机）', () => {
  const root = makeFixtureRepo('ca89-claim-need');
  const rel = claim(root, ['need', 'payment-flow']);
  assert.match(
    rel,
    /^docs\/features\/[0-9]{8}-[0-9a-f]{4}-payment-flow\/need\.md$/,
    `claim need 返回路径形态不符（FR-1）：${rel}`,
  );
  const folder = path.join(root, folderOf(rel));
  assert.ok(fs.statSync(folder).isDirectory(), '需求文件夹未创建（FR-4 时机）');
  assert.ok(fs.existsSync(path.join(folder, 'need.md')), 'need.md 占位未落盘（FR-4 时机）');
  // 存根 frontmatter id 与文件夹 ID 段一致（文件夹名是 need 的命名身份）
  const folderName = path.basename(folder);
  assert.equal(stubId(root, rel), folderName.slice(0, 13), '占位存根 id 与文件夹 ID 段不一致');
});

// ── 验收标准 2：相同 slug 不同 ID 两个需求文件夹并存互不冲突（FR-1 撞名兜底）──

test('claim need 相同 slug 两次取号得两个不同 ID 文件夹并存互不冲突（FR-1 撞名兜底）', () => {
  const root = makeFixtureRepo('ca89-slug-clash');
  const rel1 = claim(root, ['need', 'payment-flow']);
  const rel2 = claim(root, ['need', 'payment-flow']);
  assert.notEqual(folderOf(rel1), folderOf(rel2), '同 slug 两次取号落了同一文件夹');
  assert.match(folderOf(rel1), /^docs\/features\/[0-9]{8}-[0-9a-f]{4}-payment-flow$/);
  assert.match(folderOf(rel2), /^docs\/features\/[0-9]{8}-[0-9a-f]{4}-payment-flow$/);
  assert.notEqual(stubId(root, rel1), stubId(root, rel2), '两次取号 ID 段相同');
  assert.ok(fs.existsSync(path.join(root, rel1)) && fs.existsSync(path.join(root, rel2)), '并存文件夹缺占位');
});

// ── 规范谱系父对落点与模式表命名（spec 实现决策 1 八种）──

test('claim 规范谱系父对落需求文件夹且文件名逐一匹配模式表（知识档与过程档）', () => {
  const root = makeFixtureRepo('ca89-lineage-pairs');
  const needRel = claim(root, ['need', 'payment-flow']);
  const folder = folderOf(needRel);
  const needId = stubId(root, needRel);
  const specRel = claim(root, ['spec', 'checkout', 'need', needId]);
  assert.equal(specRel, `${folder}/spec-r1.md`, 'spec 应落需求文件夹 spec-r<N>.md');
  const specId = stubId(root, specRel);
  assert.equal(claim(root, ['design', 'checkout-ui', 'need', needId]), `${folder}/design-checkout-ui.md`, '首份 design 无序号');
  assert.equal(claim(root, ['design', 'refund-ui', 'need', needId]), `${folder}/design-2-refund-ui.md`, '第二份 design 带序号 2');
  assert.equal(claim(root, ['research', 'gateway-probe', 'need', needId]), `${folder}/research-01-gateway-probe.md`);
  assert.equal(claim(root, ['ticket', 'pay-by-qr', 'spec', specId]), `${folder}/ticket-01-pay-by-qr.md`);
  assert.equal(claim(root, ['review', 'round-one', 'spec', specId]), `${folder}/review-01.md`, 'review 文件名不含 slug（模式表字面）');
  assert.equal(claim(root, ['overview', 'walkthrough', 'spec', specId]), `${folder}/overview-01.md`, 'overview 文件名不含 slug（模式表字面）');
  assert.equal(claim(root, ['acceptance', 'report', 'spec', specId]), `${folder}/acceptance-r1.md`);
});

test('claim 序号递进：文件夹内同族取最大序号 + 1，多轮 spec 与次票顺延（FR-2 多轮命名）', () => {
  const root = makeFixtureRepo('ca89-seq');
  const needRel = claim(root, ['need', 'payment-flow']);
  const folder = folderOf(needRel);
  const needId = stubId(root, needRel);
  assert.equal(claim(root, ['spec', 'round-one', 'need', needId]), `${folder}/spec-r1.md`);
  assert.equal(claim(root, ['spec', 'round-two', 'need', needId]), `${folder}/spec-r2.md`);
  const specId = stubId(root, `${folder}/spec-r1.md`);
  assert.equal(claim(root, ['ticket', 'alpha', 'spec', specId]), `${folder}/ticket-01-alpha.md`);
  assert.equal(claim(root, ['ticket', 'beta', 'spec', specId]), `${folder}/ticket-02-beta.md`);
});

test('claim 2 参与非规范父对维持老目录老命名（expand–contract 老形态兼容）', () => {
  const root = makeFixtureRepo('ca89-legacy-claim');
  const ticketRel = claim(root, ['ticket', 'stray-fix']);
  assert.match(ticketRel, /^docs\/tickets\/[0-9]{8}-[0-9a-f]{4}-stray-fix\.md$/, '2 参票应维持老目录老命名');
  assert.match(claim(root, ['adr', 'cache-note']), /^docs\/adr\/[0-9]{8}-[0-9a-f]{4}-cache-note\.md$/, 'adr 落点不变');
  assert.match(claim(root, ['retro', 'session-42']), /^docs\/retros\/[0-9]{8}-[0-9a-f]{4}-session-42\.md$/, 'retro 落点不变');
  const researchRel = claim(root, ['research', 'solo-probe']);
  assert.match(researchRel, /^docs\/research\/[0-9]{8}-[0-9a-f]{4}-solo-probe\.md$/, '无父调研维持顶层老命名');
  // 非规范父对（票作父）不带谱系前缀、维持老目录——旧调用形态零变化；老形态占位无存根
  // （文件名携带 ID），id 从返回路径文件名取；父产物须已写正文（frontmatter id 是唯一事实源）
  const tid = path.basename(ticketRel, '.md').slice(0, 13);
  fs.writeFileSync(path.join(root, ticketRel), ticketBody(tid, '0001', 'ready'));
  const reviewRel = claim(root, ['review', 'orphan-notes', 'ticket', tid]);
  assert.match(reviewRel, /^docs\/reviews\/[0-9]{8}-[0-9a-f]{4}-orphan-notes\.md$/, '非规范父对 review 维持老目录老命名');
});

test('claim 老路径谱系父对：老 need 的谱系产物落以其文件名命名的需求文件夹（并存期谱系锚归位）', () => {
  const root = makeFixtureRepo('ca89-old-parent');
  const old = writeOldStock(root);
  const ticketRel = claim(root, ['ticket', 'new-ticket', 'spec', old.specId]);
  assert.equal(
    ticketRel,
    `docs/features/${old.needId}-old-flow/ticket-01-new-ticket.md`,
    '老路径 need 的谱系产物应落 <老need文件名去.md> 需求文件夹',
  );
});

// ── 验收标准 3：validate / publish / phase / frontier 在新路径通过、语义与输出格式不变 ──

test('validate 新路径 need/spec/ticket 全过且老路径存量 spec 同样通过（双形态同绿）', () => {
  const root = makeFixtureRepo('ca89-validate-dual');
  const old = writeOldStock(root);
  const needRel = claim(root, ['need', 'payment-flow']);
  const needId = stubId(root, needRel);
  fs.writeFileSync(path.join(root, needRel), needBody(needId));
  const specRel = claim(root, ['spec', 'checkout', 'need', needId]);
  const specId = stubId(root, specRel);
  fs.writeFileSync(path.join(root, specRel), specBody(specId, needId));
  const ticketRel = claim(root, ['ticket', 'pay-by-qr', 'spec', specId]);
  const ticketId = stubId(root, ticketRel);
  fs.writeFileSync(path.join(root, ticketRel), ticketBody(ticketId, specId, 'ready'));

  for (const rel of [needRel, specRel, ticketRel]) {
    const res = runCheck(root, ['validate', rel]);
    assert.equal(res.status, 0, `validate ${rel} 退出码 ${res.status}（期望 0）：${res.out}`);
    assert.ok(res.out.includes('通过'), `validate ${rel} 输出无通过句：${res.out}`);
  }
  const oldSpec = runCheck(root, ['validate', `docs/specs/need${old.needId}-${old.specId}-old-checkout.md`]);
  assert.equal(oldSpec.status, 0, `validate 老路径存量 spec 退出码 ${oldSpec.status}：${oldSpec.out}`);
});

test('validate 需求文件夹内不符合模式表的文件名 fail-loud（形态门负向）与未写正文占位缺 status 报错', () => {
  const root = makeFixtureRepo('ca89-validate-neg');
  const needRel = claim(root, ['need', 'payment-flow']);
  fs.writeFileSync(path.join(root, folderOf(needRel), 'spec-bad.md'), '');
  const res = runCheck(root, ['validate', `${folderOf(needRel)}/spec-bad.md`]);
  assert.notEqual(res.status, 0, '模式表外文件名应 validate 失败');
  assert.ok(res.out.includes('不符合需求文件夹模式表'), `负向输出缺形态门报错：${res.out}`);
  const stubRes = runCheck(root, ['validate', needRel]);
  assert.notEqual(stubRes.status, 0, '未写正文的占位应 validate 失败（缺 status）');
});

test('publish 新路径 spec 经 local 适配器确认在盘（模式表文件名受认）', () => {
  const root = makeFixtureRepo('ca89-publish');
  const needRel = claim(root, ['need', 'payment-flow']);
  const needId = stubId(root, needRel);
  const specRel = claim(root, ['spec', 'checkout', 'need', needId]);
  const specId = stubId(root, specRel);
  fs.writeFileSync(path.join(root, specRel), specBody(specId, needId));
  const res = runCheck(root, ['publish', specRel]);
  assert.equal(res.status, 0, `publish ${specRel} 退出码 ${res.status}：${res.out}`);
  assert.ok(res.out.includes('已在盘上'), `publish 输出缺在盘确认句：${res.out}`);
});

test('phase 双形态输出：老路径 basename 列与需求文件夹 文件夹/文件 列并存，frontier 汇总行形态不变', () => {
  const root = makeFixtureRepo('ca89-phase');
  const old = writeOldStock(root);
  const needRel = claim(root, ['need', 'payment-flow']);
  const needId = stubId(root, needRel);
  fs.writeFileSync(path.join(root, needRel), needBody(needId));
  const specRel = claim(root, ['spec', 'checkout', 'need', needId]);
  const specId = stubId(root, specRel);
  fs.writeFileSync(path.join(root, specRel), specBody(specId, needId));
  const ticketRel = claim(root, ['ticket', 'pay-by-qr', 'spec', specId]);
  const ticketId = stubId(root, ticketRel);
  fs.writeFileSync(path.join(root, ticketRel), ticketBody(ticketId, specId, 'ready'));

  const res = runCheck(root, ['phase']);
  assert.equal(res.status, 0, `phase 退出码 ${res.status}：${res.out}`);
  const lines = res.out.split('\n');
  // 老路径行 = basename（格式不变）；新路径行 = 文件夹/文件名（单文件名去 ID 化不唯一）
  assert.ok(
    lines.some((l) => l.startsWith('need') && l.includes(`${old.needId}-old-flow confirmed`)),
    `phase 老路径 need 行缺失：\n${res.out}`,
  );
  assert.ok(
    lines.some((l) => l.startsWith('need') && l.includes(`${folderOf(needRel).replace('docs/features/', '')}/need confirmed`)),
    `phase 需求文件夹 need 行缺失：\n${res.out}`,
  );
  assert.ok(
    lines.some((l) => l.startsWith('ticket') && l.includes(`${folderOf(ticketRel).replace('docs/features/', '')}/ticket-01-pay-by-qr ready`)),
    `phase 需求文件夹 ticket 行缺失：\n${res.out}`,
  );
  assert.ok(
    lines.some((l) => l.startsWith('spec') && l.includes(`need=${needId}`) && l.includes('round=1') && l.includes('approved')),
    `phase spec 行缺 need=/round= 附属字段：\n${res.out}`,
  );
  assert.ok(
    lines.some((l) => l.startsWith('frontier') && l.includes(`${old.ticketBase}`) && l.includes('ticket-01-pay-by-qr')),
    `phase frontier 汇总行缺双形态票：\n${res.out}`,
  );
});

test('frontier 双形态列出老路径与新路径可开工票，行格式 = basename + 标题（格式不变）', () => {
  const root = makeFixtureRepo('ca89-frontier');
  const old = writeOldStock(root);
  const needRel = claim(root, ['need', 'payment-flow']);
  const needId = stubId(root, needRel);
  const specRel = claim(root, ['spec', 'checkout', 'need', needId]);
  const specId = stubId(root, specRel);
  const ticketRel = claim(root, ['ticket', 'pay-by-qr', 'spec', specId]);
  const ticketId = stubId(root, ticketRel);
  fs.writeFileSync(path.join(root, ticketRel), ticketBody(ticketId, specId, 'ready'));

  const res = runCheck(root, ['frontier']);
  assert.equal(res.status, 0, `frontier 退出码 ${res.status}：${res.out}`);
  assert.ok(res.out.startsWith('frontier：可开工工单'), `frontier 头行形态漂移：${res.out}`);
  const lines = res.out.split('\n');
  const oldLine = lines.find((l) => l.includes(old.ticketBase));
  assert.ok(oldLine !== undefined && oldLine.startsWith(`  ${old.ticketBase}  `), `frontier 老路径票行缺失：\n${res.out}`);
  assert.ok(oldLine.includes(`: 扫码支付票`), `frontier 老路径票标题列缺失：\n${res.out}`);
  const newLine = lines.find((l) => l.includes('ticket-01-pay-by-qr'));
  assert.ok(newLine !== undefined && newLine.startsWith('  ticket-01-pay-by-qr  '), `frontier 新路径票行缺失：\n${res.out}`);
  assert.ok(newLine.includes('扫码支付票'), `frontier 新路径票标题列缺失：\n${res.out}`);
});

test('ticket 子命令接受需求文件夹票的 ID 引用与 basename 回喂，入口校验链路照常', () => {
  const root = makeFixtureRepo('ca89-ticket-cmd');
  const needRel = claim(root, ['need', 'payment-flow']);
  const needId = stubId(root, needRel);
  const specRel = claim(root, ['spec', 'checkout', 'need', needId]);
  const specId = stubId(root, specRel);
  fs.writeFileSync(path.join(root, specRel), specBody(specId, needId));
  const ticketRel = claim(root, ['ticket', 'pay-by-qr', 'spec', specId]);
  const ticketId = stubId(root, ticketRel);
  fs.writeFileSync(path.join(root, ticketRel), ticketBody(ticketId, specId, 'ready'));

  const byId = runCheck(root, ['ticket', ticketId]);
  assert.equal(byId.status, 0, `ticket <ID> 退出码 ${byId.status}：${byId.out}`);
  assert.ok(byId.out.includes('入口校验通过'), `ticket <ID> 输出缺通过句：${byId.out}`);
  const byBase = runCheck(root, ['ticket', 'ticket-01-pay-by-qr']);
  assert.equal(byBase.status, 0, `ticket <模式表 basename> 退出码 ${byBase.status}：${byBase.out}`);
  assert.ok(byBase.out.includes('入口校验通过'), `ticket <basename> 输出缺通过句：${byBase.out}`);
});

// ── 取号原子性在新形态上的承载（ID 分配机制不变，唯一键载体扩为文件夹名 + frontmatter 存根）──

/** 并行跑 check.sh 子命令（noclobber 并发竞态只有在真并行下才可观测）。 */
function spawnCheck(root: string, args: string[]): Promise<{ status: number; out: string }> {
  return new Promise((resolve) => {
    const p = spawn('bash', [path.join(root, '.sdlc', 'check.sh'), ...args], { cwd: root, env: process.env });
    let out = '';
    p.stdout.on('data', (d: Buffer) => { out += d; });
    p.stderr.on('data', (d: Buffer) => { out += d; });
    p.on('close', (code) => resolve({ status: code ?? -1, out }));
  });
}

test('claim need 并发四路各得互异文件夹（noclobber 零协调，恒至互见者让位）', async () => {
  const root = makeFixtureRepo('ca89-concurrent');
  const results = await Promise.all(
    [1, 2, 3, 4].map((i) => spawnCheck(root, ['claim', 'need', `fan-out-${i}`])),
  );
  const rels = results.map((r) => {
    assert.equal(r.status, 0, `并发 claim 退出码 ${r.status}：${r.out}`);
    return r.out.trim();
  });
  const folders = rels.map((rel) => folderOf(rel));
  assert.equal(new Set(folders).size, 4, `并发取号文件夹重复：${folders.join(' ')}`);
  const ids = rels.map((rel) => stubId(root, rel));
  assert.equal(new Set(ids).size, 4, `并发取号 ID 段重复：${ids.join(' ')}`);
  for (const rel of rels) assert.ok(fs.existsSync(path.join(root, rel)), `并发取号占位缺失：${rel}`);
});

test('ticket 子命令对同名票文件名多命中拒绝并列候选清单（评审修复 C：消歧门）', () => {
  const root = makeFixtureRepo('ca89-multi-hit');
  // 两个需求文件夹各落一张同名 ticket-01-pay-by-qr.md（不同 frontmatter id）
  for (const slug of ['payment-flow', 'refund-flow']) {
    const needRel = claim(root, ['need', slug]);
    const needId = stubId(root, needRel);
    const specRel = claim(root, ['spec', 'checkout', 'need', needId]);
    const specId = stubId(root, specRel);
    claim(root, ['ticket', 'pay-by-qr', 'spec', specId]);
  }
  const res = runCheck(root, ['ticket', 'ticket-01-pay-by-qr']);
  assert.notEqual(res.status, 0, '同名票文件名多命中应拒绝');
  assert.ok(res.out.includes('多命中'), `输出缺多命中报因：${res.out}`);
  assert.ok(
    res.out.includes('payment-flow/ticket-01-pay-by-qr') && res.out.includes('refund-flow/ticket-01-pay-by-qr'),
    `候选清单缺两文件夹路径：${res.out}`,
  );
  assert.ok(res.out.includes('限定形态'), `输出缺限定形态指路：${res.out}`);
});

test('ticket 子命令限定形态（<文件夹>/<票名>）回喂命中正确票（评审修复 C：消歧形态）', () => {
  const root = makeFixtureRepo('ca89-qualified');
  const folders: string[] = [];
  const ids: string[] = [];
  for (const slug of ['payment-flow', 'refund-flow']) {
    const needRel = claim(root, ['need', slug]);
    const needId = stubId(root, needRel);
    fs.writeFileSync(path.join(root, needRel), needBody(needId));
    const specRel = claim(root, ['spec', 'checkout', 'need', needId]);
    const specId = stubId(root, specRel);
    fs.writeFileSync(path.join(root, specRel), specBody(specId, needId));
    const ticketRel = claim(root, ['ticket', 'pay-by-qr', 'spec', specId]);
    const ticketId = stubId(root, ticketRel);
    fs.writeFileSync(path.join(root, ticketRel), ticketBody(ticketId, specId, 'ready'));
    folders.push(folderOf(ticketRel).replace('docs/features/', ''));
    ids.push(ticketId);
  }
  // 限定形态分别命中各自文件夹的同名票（消歧正确性按工单 id 断言）
  for (let i = 0; i < 2; i += 1) {
    const res = runCheck(root, ['ticket', `${folders[i]}/ticket-01-pay-by-qr`]);
    assert.equal(res.status, 0, `限定形态回喂退出码 ${res.status}：${res.out}`);
    assert.ok(res.out.includes(`✓ 工单 ${ids[i]} 就绪`), `限定形态未命中正确票（期望 ${ids[i]}）：${res.out}`);
  }
  // 带 .md 尾同判
  const resMd = runCheck(root, ['ticket', `${folders[1]}/ticket-01-pay-by-qr.md`]);
  assert.equal(resMd.status, 0, `带 .md 尾限定形态退出码 ${resMd.status}：${resMd.out}`);
  assert.ok(resMd.out.includes(`✓ 工单 ${ids[1]} 就绪`), `带 .md 尾未命中正确票：${resMd.out}`);
});

test('local.sh publish 文件名内嵌控制字符（LF）拒绝受理（评审修复 A：白名单前控制字符门）', () => {
  const root = makeFixtureRepo('ca89-lf-reject');
  const badRel = `docs/features/pay/ticket-01-bad${'\n'}name.md`;
  fs.mkdirSync(path.join(root, 'docs', 'features', 'pay'), { recursive: true });
  fs.writeFileSync(path.join(root, badRel), 'x');
  const res = spawnSync('bash', [path.join(root, '.sdlc', 'trackers', 'local.sh'), 'publish', badRel], {
    cwd: root,
    encoding: 'utf8',
    env: process.env,
  });
  assert.equal(res.status, 1, `LF 文件名应拒绝（exit 1），实得 ${res.status}`);
  assert.ok(`${res.stdout}${res.stderr}`.includes('控制字符'), `输出缺控制字符报因：${res.stdout}${res.stderr}`);
});

test('claim 全盘 ID 查重：需求文件夹名已占用同 ID 段时重掷（新形态 ID 载体入查重面）', () => {
  const root = makeFixtureRepo('ca89-id-dedup');
  // 种子：需求文件夹名携带今日 ID 段 <today>-dead（占位存根 id 同值），新形态唯一键载体。
  // 日期取本地时区（Date 本地 getter 拼 YYYYMMDD），与 check.sh `date +%Y%m%d` 同口径——
  // toISOString 的 UTC 日期在跨日窗口（UTC 已翻日而本地未翻）会与 claim 实际取号日期错位。
  const now = new Date();
  const today = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const seededFolder = path.join(root, 'docs', 'features', `${today}-dead-probe`);
  fs.mkdirSync(seededFolder, { recursive: true });
  fs.writeFileSync(path.join(seededFolder, 'need.md'), `---\nid: ${today}-dead\n---\n`);
  // 受控 od 替身：首掷 dead（必撞种子），次掷 c3d4（空闲）——重掷路径确定性可达
  const fakebin = path.join(root, 'fakebin');
  fs.mkdirSync(fakebin, { recursive: true });
  const seqFile = path.join(root, 'odseq');
  fs.writeFileSync(seqFile, 'dead\nc3d4\n');
  fs.writeFileSync(
    path.join(fakebin, 'od'),
    ['#!/bin/sh', `seqfile="${seqFile}"`, 'n="$(sed -n \'1p\' "$seqfile")"',
      'if [ -n "$n" ]; then', '  sed -i.bak 1d "$seqfile" && rm -f "$seqfile.bak"', '  printf \'%s\\n\' "$n"', '  exit 0', 'fi',
      'exec /usr/bin/od "$@"', ''].join('\n'),
  );
  fs.chmodSync(path.join(fakebin, 'od'), 0o755);
  const res = spawnSync('bash', [path.join(root, '.sdlc', 'check.sh'), 'claim', 'need', 'dedup-probe'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, PATH: `${fakebin}:${process.env.PATH}` },
  });
  assert.equal(res.status, 0, `claim 退出码 ${res.status}：${res.stdout}${res.stderr}`);
  const rel = res.stdout.trim();
  assert.ok(rel.includes(`${today}-c3d4-dedup-probe`), `撞号未重掷到空闲段（期望 c3d4）：${rel}`);
  assert.ok(!rel.includes(`${today}-dead`), `已占用 ID 段被复用：${rel}`);
});
