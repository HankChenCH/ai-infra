// 依赖方向机械门的拒绝/放行形态（证伪形态常驻：门烂成恒过即在此红）。
// spec 20261206-091d / 票 20261206-badb 判据①落支——基线规则③精确化口径的 grep 可判定
// 表达式（.sdlc/dep-gate.sh）注册于 config.sh CHECK_LINT，本测试钉它的三形态拒绝与全仓
// 零误报。seam = 门脚本的外部可观察行为（退出码 + 门红清单），对齐 publish-gate.test.ts 先例。
// fixture 违规性的独立来源 = docs/standards/architecture.md 规则③条文（非门自身逻辑）：
//   「unit 测试对 kernel 模块的 import 行须指向模块入口文件且仅消费其 export 声明符号——
//     绕入口路径取内部、消费非导出符号即违规；直拷内部实现不经 import 行，同样违规」
// fixture 树走 mkdtemp 临时形态（内核入口 + 违规/修复两态测试文件），不落仓库 test/ 面——
// 全仓零误报断言（本文件首测）恒以真实仓库树为对象，fixture 不污染门禁绿面。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const GATE = path.join(packageRoot, '.sdlc', 'dep-gate.sh');

function runGate(target: string): { status: number; stdout: string } {
  const result = spawnSync('bash', [GATE, target], { encoding: 'utf8' });
  return { status: result.status ?? -1, stdout: `${result.stdout ?? ''}${result.stderr ?? ''}` };
}

// fixture 内核模块：公共导出 readLockfile + 私有实现 writeAtomicLockfile（体行供形态3直拷）。
// 其违规性按规则③条文独立判定：writeAtomicLockfile 无 export 声明 = 模块私有。
function writeKernelEntry(root: string): void {
  fs.mkdirSync(path.join(root, 'src', 'kernel'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'src', 'kernel', 'lockfile.ts'),
    [
      'export function readLockfile(projectRoot: string): { version: string } | null {',
      "  return { version: '1.0.0' };",
      '}',
      'function writeAtomicLockfile(target: string, payload: string): void {',
      "  const staging = target + '.staging-tmp-file';",
      '  fs.writeFileSync(staging, payload);',
      '}',
      '',
    ].join('\n'),
  );
}

// 违规态 fixture：形态1（绕入口路径）+ 形态2（消费非导出符号）+ 形态3（直拷体行，无 import 行）。
function writeRedFixtures(root: string): void {
  fs.mkdirSync(path.join(root, 'test'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'test', 'bad-direct.test.ts'),
    [
      "import { readLockfile } from '../src/kernel/lockfile/internal.ts';",
      "import { writeAtomicLockfile } from '../src/kernel/lockfile.ts';",
      '',
    ].join('\n'),
  );
  fs.writeFileSync(
    path.join(root, 'test', 'copy-internal.test.ts'),
    "// 无 import 行——直拷 kernel 私有实现 writeAtomicLockfile 的体行\n" +
      "const staging = target + '.staging-tmp-file';\n",
  );
}

// 修复态 fixture：绕入口→入口、非导出→导出、删直拷体行改公共面断言。
function writeGreenFixtures(root: string): void {
  fs.writeFileSync(
    path.join(root, 'test', 'bad-direct.test.ts'),
    "import { readLockfile } from '../src/kernel/lockfile.ts';\n",
  );
  fs.writeFileSync(
    path.join(root, 'test', 'copy-internal.test.ts'),
    "import { readLockfile } from '../src/kernel/lockfile.ts';\n",
  );
}

test('全仓零误报：机械门对本仓库 test 树全量放行（14 个 kernel 直测文件在扫描面内）', () => {
  const result = runGate(packageRoot);
  assert.equal(
    result.status,
    0,
    `全仓应零违规（规则③精确化口径下 14 个 kernel 直测文件全放行），实际退出 ${result.status}：\n${result.stdout}`,
  );
  assert.match(result.stdout, /零违规/, '绿面输出带零违规摘要');
  assert.match(result.stdout, /kernel 模块 14 个/, '14 个 kernel 模块全部入扫描面');
});

test('三形态拒绝：fixture 红——门红逐条含文件与违反条款，退出 1', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dep-gate-red-'));
  try {
    writeKernelEntry(root);
    writeRedFixtures(root);
    const red = runGate(root);
    assert.equal(red.status, 1, `违规 fixture 应被门拒绝退出 1，实际 ${red.status}：\n${red.stdout}`);
    assert.match(
      red.stdout,
      /bad-direct\.test\.ts:1 形态1（绕入口路径 import）.*lockfile\/internal\.ts.*规则③：import 行须指向模块入口文件/,
      '形态1 红输出 = 文件:行 + 绕入口条款',
    );
    assert.match(
      red.stdout,
      /bad-direct\.test\.ts:2 形态2（消费非导出符号）.*writeAtomicLockfile.*规则③：仅消费模块 export 声明符号/,
      '形态2 红输出 = 文件:行 + 私有符号 + 非导出条款',
    );
    assert.match(
      red.stdout,
      /copy-internal\.test\.ts:2 形态3（直拷内部实现）.*writeAtomicLockfile.*规则③：直拷内部实现同样违规/,
      '形态3 红输出 = 文件:行 + 直拷条款',
    );
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('修复转绿：同一 fixture 改走入口 + 导出符号 + 删直拷体行后零违规退出 0', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dep-gate-green-'));
  try {
    writeKernelEntry(root);
    writeRedFixtures(root);
    assert.equal(runGate(root).status, 1, '前置：fixture 处于违规态（红）——修复前门必红');
    writeGreenFixtures(root);
    const green = runGate(root);
    assert.equal(green.status, 0, `修复后应转绿，实际退出 ${green.status}：\n${green.stdout}`);
    assert.match(green.stdout, /零违规/, '修复后绿面输出带零违规摘要');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
