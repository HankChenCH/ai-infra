// 描述结构契约机械门（spec 20261219-51cc 实现决策 6：只守结构契约，不做词面黑名单）。
// seam = skills/*/SKILL.md 的 frontmatter description（安装器编目读侧的输入）+ src/kernel/catalog.ts
// 读侧（读 SKILL.md 前 2048 字符取 description 行作菜单提示）。
// 期望值独立来源 = docs/standards/skill-description.md「体量」节：硬上限 200 字、单行；
// 两段式契约：非参考技能含触发句（「当用户」或「当测试人员」）、参考技能含身份句
//（「内部参考」与「不独立响应」）。「写什么」（流程/衔接/划界不进描述）由评审标准轴把关，本门不判词面。
// 拒绝形态常驻本文件钉住（证伪形态门纪律：门烂成恒过即在此红；先例 dep-gate.test.ts——
// 拒绝形态单测与全仓零误报同文件，fixture 不落仓库树）。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listEntries, readDescriptions } from '../../src/kernel/catalog.ts';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SKILLS_ROW = { sourceDir: 'skills' };
const HARD_LIMIT = 200;
const REF_IDENTITY_PHRASES = ['内部参考', '不独立响应'];
const TRIGGER_PHRASES = ['当用户', '当测试人员'];

// ---------- 判定逻辑（测试内纯函数，零运行代码面）----------

// 从 SKILL.md 原文提取 description 值：裸标量单行取行内值（去首尾空白，与编目读侧同值）；
// 块标量（>- / >+ / | 系，即 YAML 折叠块/字面块）取块内各行拼接——提取出的是含换行的多行值，
// 判定函数以「须单行」拒绝：折叠块写法进不了门。
function extractDescription(raw: string): string {
  const lines = raw.split('\n');
  const start = lines.findIndex((line) => /^description:/.test(line));
  if (start < 0) {
    return '';
  }
  const inline = lines[start].match(/^description:[ \t]+(.+?)[ \t]*$/);
  if (!inline) {
    return '';
  }
  const header = inline[1];
  if (/^[>|][+-]?$/.test(header)) {
    const blockLines: string[] = [];
    for (let i = start + 1; i < lines.length; i++) {
      if (!/^[ \t]/.test(lines[i])) {
        break;
      }
      blockLines.push(lines[i].replace(/^[ \t]+/, ''));
    }
    return blockLines.join('\n');
  }
  return header;
}

// 结构契约判定：返回违规清单（空 = 放行）。失败信息报技能名与缺项/实际字数。
function judgeDescription(skillName: string, description: string, isReference: boolean): string[] {
  if (description === '') {
    return [`${skillName}：description 为空`];
  }
  const violations: string[] = [];
  if (description.includes('\n')) {
    violations.push(`${skillName}：description 须单行（实为 ${description.split('\n').length} 行，YAML 折叠块写法违规）`);
  }
  const length = [...description].length;
  if (length > HARD_LIMIT) {
    violations.push(`${skillName}：description 超硬上限 ${HARD_LIMIT} 字（实际 ${length} 字）`);
  }
  if (isReference) {
    for (const phrase of REF_IDENTITY_PHRASES) {
      if (!description.includes(phrase)) {
        violations.push(`${skillName}：参考技能缺身份句「${phrase}」`);
      }
    }
  } else if (!TRIGGER_PHRASES.some((phrase) => description.includes(phrase))) {
    violations.push(`${skillName}：非参考技能缺触发句（「当用户」或「当测试人员」）`);
  }
  return violations;
}

function skillMdRaw(skillName: string): string {
  return fs.readFileSync(path.join(packageRoot, 'skills', skillName, 'SKILL.md'), 'utf8');
}

// ---------- 全仓零误报：42 个技能全过结构契约 ----------

test('全仓零误报：42 个技能 description 全过结构契约（非空/单行/≤200 字/触发句或身份句）', () => {
  const names = listEntries(packageRoot, SKILLS_ROW);
  assert.equal(names.length, 42, '编目枚举应恰为 42 个技能目录——技能增删须同批更新蓝图 skills 入口主册计数并过本门');
  const violations: string[] = [];
  for (const name of names) {
    violations.push(...judgeDescription(name, extractDescription(skillMdRaw(name)), name.startsWith('ref-')));
  }
  assert.deepEqual(
    violations,
    [],
    `42 条 description 应全过结构契约，实际违规 ${violations.length} 条：\n${violations.join('\n')}`,
  );
});

// ---------- 拒绝形态（fixture 钉住，常驻拒绝校验）----------

test('201 字夹具被拒绝：报技能名与实际字数；恰 200 字放行（硬上限边界）', () => {
  const stem = '当用户说"超长"时使用。';
  const over201 = stem + '字'.repeat(201 - [...stem].length);
  assert.equal([...over201].length, 201, '夹具构造自证：201 字');
  assert.deepEqual(judgeDescription('fixture-long', over201, false), [
    'fixture-long：description 超硬上限 200 字（实际 201 字）',
  ]);
  const at200 = stem + '字'.repeat(HARD_LIMIT - [...stem].length);
  assert.deepEqual(judgeDescription('fixture-boundary', at200, false), [], '恰 200 字应放行');
});

test('YAML 折叠块（多行）夹具被拒绝：报「须单行」', () => {
  const folded = ['---', 'name: fixture-folded', 'description: >-', '  折叠块职责句：把事情做完。', '  当用户说"多行"时使用。', '---', '', '# 正文'].join('\n');
  const description = extractDescription(folded);
  assert.match(description, /\n/, '夹具构造自证：块标量提取出多行值');
  const violations = judgeDescription('fixture-folded', description, false);
  assert.equal(violations.length, 1, `折叠块应只报单行违规，实际：\n${violations.join('\n')}`);
  assert.match(violations[0], /fixture-folded.*须单行/);
});

test('非参考技能缺触发句夹具被拒绝：报缺触发句', () => {
  const violations = judgeDescription('fixture-no-trigger', '职责句：把事情做完并落盘。', false);
  assert.deepEqual(violations, ['fixture-no-trigger：非参考技能缺触发句（「当用户」或「当测试人员」）']);
});

test('参考技能缺身份句夹具被拒绝：报所缺的身份句', () => {
  const violations = judgeDescription('ref-fixture', '定义什么是好的测试：只测外部行为。', true);
  assert.equal(violations.length, 2, `两条身份句各自缺项，实际：\n${violations.join('\n')}`);
  assert.match(violations[0], /缺身份句「内部参考」/);
  assert.match(violations[1], /缺身份句「不独立响应」/);
});

test('description 为空夹具被拒绝：报为空', () => {
  assert.deepEqual(judgeDescription('fixture-empty', '', false), ['fixture-empty：description 为空']);
});

// ---------- 真实读链：安装器编目读侧不回归（现状即成立的守护）----------

test('编目读链：对仓库 42 技能取得的提示与 SKILL.md description 行逐字一致、不含替换符', () => {
  const names = listEntries(packageRoot, SKILLS_ROW);
  const catalogued = readDescriptions(packageRoot, SKILLS_ROW, names);
  const drifts: string[] = [];
  for (const name of names) {
    const expected = extractDescription(skillMdRaw(name));
    const actual = catalogued[name] ?? '';
    if (actual !== expected) {
      drifts.push(`${name}：编目读侧取得的提示与 description 行不一致——\n  期望（SKILL.md 原行）：${expected.slice(0, 80)}…\n  实际（读窗 2048 字符）：${actual.slice(0, 80)}…`);
    }
    if (actual.includes('\uFFFD')) {
      drifts.push(`${name}：编目读侧取得的提示含替换符 U+FFFD（读窗截断或解析漂移）`);
    }
    if (actual === '') {
      drifts.push(`${name}：编目读侧取得空提示——description 行缺失或落在读窗外`);
    }
  }
  assert.deepEqual(drifts, [], `编目读链应逐字一致且无替换符，实际漂移 ${drifts.length} 条：\n${drifts.join('\n')}`);
});
