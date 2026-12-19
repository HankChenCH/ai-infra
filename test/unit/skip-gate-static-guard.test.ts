// 门覆盖守护测试（docs/standards/node-test-skip-gate.md「门覆盖面与守护」规则 2/3）：
// 分册门清单是「哪些文件必须带环境前置门」的唯一在册载体，但清单写「全部」不等于每个
// 文件都有门——没有机械守护的标准只覆盖到作者记得的文件（实录：plugin-install e2e 曾
// 无门，node < 24.9 下同一原因在四个带门文件呈 skip、在该文件呈 25 条红）。本测试静态
// 断言三件事：
// 1. 清单内每个「带门」行的承载文件都调用单点门函数 assertGate——缺门即红并报文件名；
// 2. assertGate 定义全仓唯一（分册规则 2 收敛态：唯一定义在 test/e2e/skip-gate.ts，
//    票 20261219-1d10）；
// 3. 「待补门」行必须写明承载票号（分册规则 3：不得静默缺行）。
// 清单本身直接从分册 markdown 表解析——分册是清单正源，测试不另抄一份清单副本（抄副本
// 会让分册加行时守护静默漏新文件）。
//
// 红证义务（static-anchor-guard 纪律 5）：移除一处门调用观察红、恢复后绿（票
// 20261219-1d10 Progress 留证）。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const HANDBOOK_REL = path.join('docs', 'standards', 'node-test-skip-gate.md');

// 检索式拆写构造：本文件源码不得自命中「定义唯一」扫描（扫描面含 test/ 自身）
const GATE_DEF_RE = new RegExp(['function', 'assertGate'].join('\\s+'));
const SELF = fileURLToPath(import.meta.url);

interface GateRow {
  precondition: string;
  status: string;
  files: string[];
}

// 解析分册「门覆盖面与守护」节的门清单表：| 环境前置 | 现状 | 承载文件 |
function parseGateTable(markdown: string): GateRow[] {
  const tableStart = markdown.indexOf('| 环境前置 | 现状 | 承载文件 |');
  assert.ok(tableStart !== -1, '分册应含门清单表头「| 环境前置 | 现状 | 承载文件 |」——表结构变了须同步改本守护测试');
  const rows: GateRow[] = [];
  for (const line of markdown.slice(tableStart).split('\n').slice(1)) {
    if (!line.startsWith('|')) break; // 表结束
    if (/^\|\s*-/.test(line)) continue; // 分隔行
    const cells = line.split('|').map((cell) => cell.trim()).filter((cell) => cell.length > 0);
    assert.ok(
      cells.length >= 3,
      `分册门清单行应有三列（环境前置/现状/承载文件），实际：${line}`,
    );
    const files = [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((token) => token.endsWith('.test.ts'));
    rows.push({ precondition: cells[0], status: cells[1], files });
  }
  return rows;
}

// 承载文件 token 可能是仓库相对路径或裸文件名（e2e 清单行混用两种写法）——逐候选解析
function resolveListedFile(token: string): string | undefined {
  for (const dir of ['', 'test/e2e', 'test/unit']) {
    const candidate = path.join(packageRoot, dir, token);
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

function collectTsFiles(root: string): string[] {
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.ts')) files.push(full);
    }
  };
  walk(root);
  return files;
}

test('分册门清单内每个带门文件的每个测试都过单点门：文件须引用 skip-gate 并调用 assertGate，缺门即红并报文件名', () => {
  const markdown = fs.readFileSync(path.join(packageRoot, HANDBOOK_REL), 'utf8');
  const missing: string[] = [];
  for (const row of parseGateTable(markdown)) {
    if (!row.status.includes('带门') || row.status.includes('待补门')) continue; // 待补门/无门行不要求
    for (const token of row.files) {
      const file = resolveListedFile(token);
      if (file === undefined) {
        missing.push(`${token}（清单行标注带门，但文件不存在——承载文件移动/改名时须同步分册清单）`);
        continue;
      }
      const source = fs.readFileSync(file, 'utf8');
      if (!source.includes("from './skip-gate.ts'")) {
        missing.push(`${path.relative(packageRoot, file)}（须从单点 test/e2e/skip-gate.ts 引入门函数，不得本文件自写一份）`);
        continue;
      }
      if (!/assertGate\s*\(/.test(source)) {
        missing.push(
          `${path.relative(packageRoot, file)}（环境前置「${row.precondition}」清单标注带门，但文件内无 assertGate 调用——` +
            `须在测试体内联截断：if (!assertGate(t, { mode: … })) return; 写法见分册「纪律」节）`,
        );
      }
    }
  }
  assert.deepEqual(missing, [], `门清单缺门（docs/standards/node-test-skip-gate.md 门清单有文件未带门）：\n${missing.join('\n')}`);
});

test('assertGate 定义全仓唯一（收敛态：唯一定义在 test/e2e/skip-gate.ts）', () => {
  const roots = ['src', 'bin', 'scripts', 'test'].map((dir) => path.join(packageRoot, dir));
  const defs: string[] = [];
  for (const root of roots) {
    for (const file of collectTsFiles(root)) {
      if (file === SELF) continue; // 本文件检索式拆写，不会自命中，稳妥起见仍排除
      const matches = fs.readFileSync(file, 'utf8').match(new RegExp(GATE_DEF_RE.source, 'g'));
      if (matches) defs.push(`${path.relative(packageRoot, file)}（${matches.length} 处）`);
    }
  }
  assert.deepEqual(
    defs,
    [path.join('test', 'e2e', 'skip-gate.ts') + '（1 处）'],
    'assertGate 应收敛为全仓唯一定义（分册规则 2），出现第二份副本即收敛破形：\n' +
      `${defs.join('\n')}\n唯一正源：test/e2e/skip-gate.ts（mode 菜单穷举各文件门形）`,
  );
});

test('待补门行必须写明承载票号（不得静默缺行）', () => {
  const markdown = fs.readFileSync(path.join(packageRoot, HANDBOOK_REL), 'utf8');
  const silent: string[] = [];
  for (const row of parseGateTable(markdown)) {
    if (!row.status.includes('待补门')) continue;
    if (!/\d{8}-[0-9a-f]{4}/.test(row.status)) {
      silent.push(`环境前置「${row.precondition}」的待补门行缺承载票号（现状列：${row.status}）`);
    }
  }
  assert.deepEqual(silent, [], `待补门行必须写明承载票号（分册规则 3）：\n${silent.join('\n')}`);
});
