// 插件安装端到端（票 20261116-ccfb 改写新命令面 plugin add）：临时目录 + 真实 CLI 进程 +
// 真实文件系统（不 mock）。官方执行体在 OS 边界注入：PATH 里放 shim 可执行文件（记录 argv
// 并按官方语义写 profile 两落点），CLI 真实走 PATH 探测 → spawnSync → 对账 → 锁文件全链，
// 绝不实跑官方 dsh/npx。
// 票 20261116-bfcf 硬切：旧旗标 --plugins 路径退役（按未知旗标口径报错，矩阵在 install.test
// 顶层命令面节），本文件只承载 plugin add 新命令面。

import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderTopHelp } from '../../src/program.ts';
import { assertGate } from './skip-gate.ts';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BIN = path.join(packageRoot, 'bin', 'infra.ts');
const PKG = '@hankchen/dsh-demo';
const MCP = '@hankchen/dsh-mcp';
// 插件版本唯一来源 = 仓库插件包 package.json（shim 模拟官方安装当前包的实际版本，
// 断言与之共用；版本升位零改动）
const PLUGIN_VERSION = JSON.parse(
  fs.readFileSync(path.join(packageRoot, 'agents', 'dsh', 'plugins', 'dsh-demo', 'package.json'), 'utf8'),
).version;
const MCP_VERSION = JSON.parse(
  fs.readFileSync(path.join(packageRoot, 'agents', 'dsh', 'plugins', 'dsh-mcp', 'package.json'), 'utf8'),
).version;
// shim 模拟官方 CLI 的运行时版本缺省值单源（Fowler 重复代码基线）：SHIM_BODY 两处缺省
// 与各断言共用同一常量——两处缺省若被各自改动，「同 rc 通过形态」会静默破形；
// SHIM_RUNTIME_VERSION_RE 为正则插值形态（点号转义）。
const SHIM_RUNTIME_VERSION = '0.2.2-rc.5';
const SHIM_RUNTIME_VERSION_RE = SHIM_RUNTIME_VERSION.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// shim 模拟官方命令（docs/plugin-assets.md §2.3 两落点语义 + §2.4 运行时版本面）：
// 记录完整 argv；`--version` 探测按 DSH_SHIM_CLI_VERSION 应答（DSH_SHIM_VERSION_FAIL=1
// 模拟探测失败）；解析 `plugin --profile <名> add <包>` 并写 profile 的 package.json——
// dependencies 追加依赖行（版本 = 仓库对应插件包当前版本，官方装的就是包的实际版本）、
// dsh.profile.bundles 追加包名；装 @hankchen/dsh-mcp 时按官方 pnpm 语义把 manager 解析
// 副本写进 profile 依赖树（版本 = DSH_SHIM_MANAGER_VERSION，缺省同 CLI 探测值 = 同 rc
// 通过形态；'absent' 模拟缺副本）。票 20261122-0204 起 `plugin --profile <名> remove <包>`
// 同款解析：按官方卸载语义删两落点（DSH_SHIM_REMOVE_FAIL_FOR=<包名> 模拟该包卸载非零
// 退出；DSH_SHIM_REMOVE_NOOP=1 模拟成功退出但落点不动——对账失败形态）。dsh 与 npx shim
// 共用本实现。
// shebang 用测试进程的绝对 node 路径：npx 形态测试的 PATH 只有 shim 目录，env node 不可用。
const SHIM_PLUGIN_VERSIONS = { [PKG]: PLUGIN_VERSION, [MCP]: MCP_VERSION };

const SHIM_BODY = (nodeBin: string) => `#!${nodeBin}
const fs = require('node:fs');
const path = require('node:path');
const argv = process.argv.slice(2);
if (process.env.DSH_SHIM_LOG) {
  fs.appendFileSync(process.env.DSH_SHIM_LOG, JSON.stringify(argv) + '\\n');
}
if (argv.includes('--version')) {
  if (process.env.DSH_SHIM_VERSION_FAIL) {
    process.exit(1);
  }
  process.stdout.write((process.env.DSH_SHIM_CLI_VERSION || ${JSON.stringify(SHIM_RUNTIME_VERSION)}) + '\\n');
  process.exit(0);
}
const idx = argv.indexOf('plugin');
if (idx !== -1) {
  const profile = argv[idx + 2];
  const verb = argv[idx + 3];
  const pkgName = argv[idx + 4];
  const dir = path.join(process.env.DSH_HOME, 'profiles', profile);
  fs.mkdirSync(dir, { recursive: true });
  const pkgFile = path.join(dir, 'package.json');
  if (verb === 'remove') {
    if (pkgName && pkgName === process.env.DSH_SHIM_REMOVE_FAIL_FOR) {
      process.stderr.write('npm error simulated remove failure\\n');
      process.exit(1);
    }
    if (process.env.DSH_SHIM_REMOVE_NOOP) {
      process.exit(0);
    }
    if (fs.existsSync(pkgFile)) {
      const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
      if (pkg.dependencies) {
        delete pkg.dependencies[pkgName];
      }
      if (pkg.dsh && pkg.dsh.profile && pkg.dsh.profile.bundles) {
        pkg.dsh.profile.bundles = pkg.dsh.profile.bundles.filter((b) => b !== pkgName);
      }
      fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2));
    }
    process.exit(0);
  }
  const pkg = fs.existsSync(pkgFile) ? JSON.parse(fs.readFileSync(pkgFile, 'utf8')) : { name: profile };
  const versions = ${JSON.stringify(SHIM_PLUGIN_VERSIONS)};
  pkg.dependencies = { ...(pkg.dependencies || {}), [pkgName]: versions[pkgName] || ${JSON.stringify(PLUGIN_VERSION)} };
  pkg.dsh = { ...(pkg.dsh || {}), profile: { bundles: [...((pkg.dsh?.profile?.bundles) || []), pkgName] } };
  fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2));
  if (pkgName === ${JSON.stringify(MCP)} && process.env.DSH_SHIM_MANAGER_VERSION !== 'absent') {
    const mgrDir = path.join(dir, 'node_modules', '@deepseek-ai', 'dsh-mcp-manager');
    fs.mkdirSync(mgrDir, { recursive: true });
    const body = process.env.DSH_SHIM_MANAGER_VERSION === 'corrupt'
      ? '{ not-json'
      : JSON.stringify({ name: '@deepseek-ai/dsh-mcp-manager', version: process.env.DSH_SHIM_MANAGER_VERSION || process.env.DSH_SHIM_CLI_VERSION || ${JSON.stringify(SHIM_RUNTIME_VERSION)} }, null, 2);
    fs.writeFileSync(path.join(mgrDir, 'package.json'), body);
  }
}
process.exit(0);
`;

function makeProject(t: TestContext) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'infra-pluginse2e-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

function makeDshHome(t: TestContext, profiles: string[] = []) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'infra-dshhome-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  for (const name of profiles) {
    fs.mkdirSync(path.join(home, 'profiles', name), { recursive: true });
  }
  return home;
}

function makeShimDir(t: TestContext, names: string[]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'infra-shim-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of names) {
    fs.writeFileSync(path.join(dir, name), SHIM_BODY(process.execPath), { mode: 0o755 });
  }
  return dir;
}

function makeShimLog(t: TestContext) {
  const log = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'infra-shimlog-')), 'calls.log');
  t.after(() => fs.rmSync(path.dirname(log), { recursive: true, force: true }));
  return log;
}

function runCliIn(projectRoot: string, args: string[], env: Record<string, string>) {
  const result = spawnSync(process.execPath, [BIN, ...args], {
    cwd: projectRoot,
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
  return { code: result.status, stdout: result.stdout ?? '', stderr: result.stderr ?? '' };
}

function readShimCalls(log: string) {
  return fs
    .readFileSync(log, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

function readLockfileAt(projectRoot: string) {
  return JSON.parse(fs.readFileSync(path.join(projectRoot, '.infra-lock.json'), 'utf8'));
}

// 夹具安装（装出锁文件账面/落点供被测行为使用）：失败即红且消息带输出尾部（复盘 F3，
// 报因可读），不再裸退出码比较
function addFixture(project: string, pkg: string, profile: string, env: Record<string, string>): void {
  const run = runCliIn(project, ['plugin', 'add', pkg, '--profile', profile], env);
  assert.equal(run.code, 0, `夹具安装 ${pkg} → ${profile} 应成功退出${outputTail(run.stdout + run.stderr)}`);
}

// PTY 原始输出含 ANSI 控制序列与折行；断言渲染文本前剥控制序列、压掉空白
const ANSI_RE = /\x1b\[[0-9;?]*[A-Za-z]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g;

function plainText(output: string): string {
  return output.replace(ANSI_RE, '').replace(/\s+/g, '');
}

// 失败断言的消息带 CLI 输出尾部（复盘 F3：裸退出码比较读不到报因）。报因通道经实证双态：
// ✗ 校验错走 stderr，内核失败经 clack 呈现走 stdout（如 node 版本守卫原文）——尾部两通道
// 齐带才可读；空输出显式标注，不留无解释的空尾。
function outputTail(output: string): string {
  const trimmed = output.trim();
  if (trimmed.length === 0) return '；CLI 无输出';
  return `；CLI 输出尾部：\n${trimmed.split('\n').slice(-6).join('\n')}`;
}

// 经 expect(1) 在真实 PTY 中跑交互式 CLI（plugin add 两层：插件勾选 → profile 选择/预置跳过）。
// PATTERNS 与 KEYS 等长：发键前等对应提示文本渲染（盲发节奏会让连发菜单的按键在 prompt
// 切换窗口被吞，见 interactive.exp 头注）。cliArgs 为转交 CLI 的参数（如 "plugin add"）；
// KEYS 记号 DOWN/SPACE/ENTER/CTRLC 外支持 LIT-<文本> 直通（clack.text 字面输入）；
// binPath 可覆盖被测入口（缺省仓库 bin，暂存破损包场景传入暂存 bin）。
function runInteractiveIn(
  projectRoot: string,
  keys: string[],
  env: Record<string, string>,
  patterns: string[] = [],
  cliArgs = '',
  binPath = BIN,
) {
  const keyTokens = keys
    .map((key) => {
      if (key === '\x1b[B') return 'DOWN';
      if (key === ' ') return 'SPACE';
      if (key === '\r') return 'ENTER';
      if (key === '\x03') return 'CTRLC';
      if (key.startsWith('LIT-')) return key;
      throw new Error(`runInteractiveIn 不认识的键：${JSON.stringify(key)}`);
    })
    .join(',');
  const patternTokens = patterns.join(',');
  const result = spawnSync(
    'expect',
    [
      path.join(packageRoot, 'test', 'e2e', 'interactive.exp'),
      process.execPath,
      binPath,
      projectRoot,
      keyTokens,
      patternTokens,
      cliArgs,
    ],
    { cwd: projectRoot, encoding: 'utf8', timeout: 120000, env: { ...process.env, ...env } },
  );
  if (result.status === null || result.error) {
    throw new Error(`expect runner 异常：${result.error?.message ?? 'signal ' + result.signal}`);
  }
  return { code: result.status, output: result.stdout + result.stderr };
}

// 期望值独立来源（spec 20261116-2c58 命令面契约原文，tests 逐字锚定）
const PROFILE_REQUIRED_LISTED = [
  '✗ 插件安装需要 --profile <名> 指定目标 dsh profile。',
  '  既有 profile：dev、work',
  '  示例：npx @hankchen/infra plugin add @hankchen/dsh-demo --profile dev',
].join('\n') + '\n';
const PROFILE_REQUIRED_NONE = [
  '✗ 插件安装需要 --profile <名> 指定目标 dsh profile。',
  '  未发现既有 profile（$DSH_HOME/profiles/，缺省 ~/.dsh/profiles/）——可用任意新名。',
  '  示例：npx @hankchen/infra plugin add @hankchen/dsh-demo --profile dev',
].join('\n') + '\n';
const ERR_PROFILE_VALUE =
  '✗ --profile 需要一个 profile 名（如 plugin add @hankchen/dsh-demo --profile dev）\n';
const ERR_TTY_GUARD =
  '✗ 交互选择需要终端（TTY）；非交互请改用 skill add <名...>、skill add --all、skill remove <名...>、skill remove --all、plugin add <名...> --profile <名>、plugin remove <名...> 或 plugin remove --all\n';

// ---------- [FR-1] plugin add 带名免交互安装全链 ----------

test('[FR-1] dsh 在 PATH（注入 shim）：plugin add 免交互安装全链（argv/两落点/锁文件/摘要）', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'add', PKG, '--profile', 'dev'], {
    DSH_HOME: dshHome,
    DSH_SHIM_LOG: shimLog,
    PATH: `${shimDir}${path.delimiter}${process.env.PATH}`,
  });
  assert.equal(code, 0, `安装应成功退出${outputTail(stdout + stderr)}`);
  assert.match(stdout, new RegExp(PKG.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), '摘要应含插件包名');
  assert.match(
    stdout,
    new RegExp(
      `已安装插件 ${PKG.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}@${PLUGIN_VERSION.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} → dsh profile dev`,
    ),
    '摘要应记插件落盘版本',
  );

  // 执行体收到的命令形态（组装断言在进程边界；spec FR-1 场景原文形态）
  assert.deepEqual(readShimCalls(shimLog), [['plugin', '--profile', 'dev', 'add', PKG]]);

  // profile 两落点齐备（shim 按官方语义写入）
  const profilePkg = JSON.parse(fs.readFileSync(path.join(dshHome, 'profiles', 'dev', 'package.json'), 'utf8'));
  assert.equal(profilePkg.dependencies[PKG], PLUGIN_VERSION);
  assert.deepEqual(profilePkg.dsh.profile.bundles, [PKG]);

  // 锁文件插件区记账
  const lockfile = readLockfileAt(project);
  assert.deepEqual(lockfile.plugins[PKG], { version: PLUGIN_VERSION, profile: 'dev', installedAt: lockfile.plugins[PKG].installedAt });
  assert.match(lockfile.plugins[PKG].installedAt, /^\d{4}-\d{2}-\d{2}T/);
});

test('[FR-4] dsh 不在 PATH（仅 npx shim）：plugin add 自动回退 npx @deepseek-ai/dsh 钉版执行体形态', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['npx']);
  const shimLog = makeShimLog(t);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'add', PKG, '--profile', 'dev'], {
    DSH_HOME: dshHome,
    DSH_SHIM_LOG: shimLog,
    PATH: shimDir, // PATH 里没有 dsh，只有 npx shim
  });
  assert.equal(code, 0, `npx 回退安装应成功退出${outputTail(stdout + stderr)}`);
  // 期望值 = 组装器 npx 分支的钉版形态（显式钉版 2026-12-19 起替代裸浮动包名，
  // 依据与复核触发点见 src/kernel/dsh-command.ts 常量声明处）
  assert.deepEqual(readShimCalls(shimLog), [['--yes', '@deepseek-ai/dsh@0.3.0-rc.4', 'plugin', '--profile', 'dev', 'add', PKG]]);
  const lockfile = readLockfileAt(project);
  assert.deepEqual(Object.keys(lockfile.plugins), [PKG]);
});

test('[FR-4] 重跑刷新（新形态）：锁文件插件区无重复条目', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  const env = { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` };

  const firstAdd = runCliIn(project, ['plugin', 'add', PKG, '--profile', 'dev'], env);
  assert.equal(firstAdd.code, 0, `首装应成功退出${outputTail(firstAdd.stdout + firstAdd.stderr)}`);
  const secondAdd = runCliIn(project, ['plugin', 'add', PKG, '--profile', 'dev'], env);
  assert.equal(secondAdd.code, 0, `重装应成功退出${outputTail(secondAdd.stdout + secondAdd.stderr)}`);
  const lockfile = readLockfileAt(project);
  assert.deepEqual(Object.keys(lockfile.plugins), [PKG], '重跑不应产生重复条目');
  assert.deepEqual(lockfile.plugins[PKG].profile, 'dev');
  assert.deepEqual(lockfile.plugins[PKG].version, PLUGIN_VERSION);
});

// ---------- [FR-4] plugin add 校验报错路径（文案 = spec 命令面契约原文，逐字节） ----------

test('[FR-4] 缺 --profile 且有既有项：三行结构逐字节（既有列表 + 新形态示例行）', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['work', 'dev']);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'add', PKG], { DSH_HOME: dshHome });
  assert.equal(code, 1, `缺 --profile 应失败退出${outputTail(stdout + stderr)}`);
  assert.equal(stdout, '');
  assert.equal(stderr, PROFILE_REQUIRED_LISTED);
  assert.equal(fs.existsSync(path.join(project, '.infra-lock.json')), false, '报错路径不得写锁文件');
});

test('[FR-4] 缺 --profile 且无既有项：三行结构第二行为任意新名说明行', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t); // 无 profiles 目录

  const { code, stderr } = runCliIn(project, ['plugin', 'add', PKG], { DSH_HOME: dshHome });
  assert.equal(code, 1, `缺 --profile（无既有项）应失败退出${outputTail(stderr)}`);
  assert.equal(stderr, PROFILE_REQUIRED_NONE);
  assert.equal(fs.existsSync(path.join(project, '.infra-lock.json')), false);
});

test('[FR-4] --profile 缺值：spec 契约原文报错（commander 值必需经出口通道转译）', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'add', PKG, '--profile'], { DSH_HOME: dshHome });
  assert.equal(code, 1, `--profile 缺值应失败退出${outputTail(stdout + stderr)}`);
  assert.equal(stdout, '');
  assert.equal(stderr, ERR_PROFILE_VALUE);
  assert.equal(fs.existsSync(path.join(project, '.infra-lock.json')), false);
});

test('[FR-4] plugin add 不存在的插件名：报错列可用插件清单、退出 1、零落盘', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimLog = makeShimLog(t);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'add', '@hankchen/no-such', '--profile', 'dev'], {
    DSH_HOME: dshHome,
    DSH_SHIM_LOG: shimLog,
  });
  assert.equal(code, 1, `未知插件名应失败退出${outputTail(stdout + stderr)}`);
  assert.equal(stdout, '');
  // 期望字面为编目快照（独立来源 = 仓库 agents/dsh/plugins/ 目录事实）：新插件包入编目后
  // 快照随之更新（票 20261117-0ea9：dsh-mcp 入包，可用清单两项，按编目 sort 序）。
  assert.equal(
    stderr,
    `✗ 以下插件不在套件包内：@hankchen/no-such；可用插件：${PKG}、@hankchen/dsh-mcp\n`,
  );
  assert.equal(fs.existsSync(shimLog), false, '未知插件名不得执行官方命令');
  assert.equal(fs.existsSync(path.join(project, '.infra-lock.json')), false);
});

// desktop 放行（spec 20261119-7a9a FR-3，票 20261119-443c）：官方 CLI 已放行 desktop 插件管理
// （2026-11-19 实证），保留名拒装移除——带名路径与 dev profile 全链同款：转发形态、两落点、记账。
test('[FR-3] --profile desktop：照常转发官方命令、两落点对账与锁文件记账', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['desktop']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'add', PKG, '--profile', 'desktop'], {
    DSH_HOME: dshHome,
    DSH_SHIM_LOG: shimLog,
    PATH: `${shimDir}${path.delimiter}${process.env.PATH}`,
  });
  assert.equal(code, 0, `desktop 应照常安装${outputTail(stdout + stderr)}`);
  // 执行体收到的命令形态（官方命令转发替身形态，进程边界断言）
  assert.deepEqual(readShimCalls(shimLog), [['plugin', '--profile', 'desktop', 'add', PKG]]);
  // profile 两落点齐备（shim 按官方语义写入）
  const profilePkg = JSON.parse(fs.readFileSync(path.join(dshHome, 'profiles', 'desktop', 'package.json'), 'utf8'));
  assert.equal(profilePkg.dependencies[PKG], PLUGIN_VERSION);
  assert.deepEqual(profilePkg.dsh.profile.bundles, [PKG]);
  // 锁文件插件区记账照旧
  const lockfile = readLockfileAt(project);
  assert.deepEqual(lockfile.plugins[PKG], {
    version: PLUGIN_VERSION,
    profile: 'desktop',
    installedAt: lockfile.plugins[PKG].installedAt,
  });
  assert.match(lockfile.plugins[PKG].installedAt, /^\d{4}-\d{2}-\d{2}T/);
});

test('[FR-3] 非 TTY plugin add 无参：守卫文案报错、退出 1、零落盘（双命令齐验之 plugin 侧）', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'add'], {});
  assert.equal(code, 1, `非 TTY 无参应失败退出${outputTail(stdout + stderr)}`);
  assert.equal(stdout, '');
  assert.equal(stderr, ERR_TTY_GUARD);
  assert.equal(fs.existsSync(path.join(project, '.infra-lock.json')), false, '守卫路径不得写锁文件');
});

// ---------- [FR-1] plugin add 帮助定稿（票 20261116-bfcf）----------

test('[FR-1] 顶层 --help 含 plugin add 用法示例、不含旧旗标名', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const { code, stdout, stderr } = runCliIn(project, ['--help'], {});
  assert.equal(code, 0, `顶层 --help 应成功退出${outputTail(stdout + stderr)}`);
  assert.equal(stdout, `${renderTopHelp()}\n`, '顶层帮助应全文走 stdout 且恰一尾换行');
  assert.equal(stderr, '');
  for (const needle of [
    'npx @hankchen/infra plugin add @hankchen/dsh-demo --profile dev',
    'plugin add [名...] --profile <名>',
  ]) {
    assert.ok(stdout.includes(needle), `顶层帮助应含 ${needle}`);
  }
  for (const retired of ['--skills', '--plugins']) {
    assert.equal(stdout.includes(retired), false, `顶层帮助不得含旧旗标名 ${retired}`);
  }
  // desktop 放行（spec 20261119-7a9a FR-3）：帮助文案不再含 desktop 拒装表述——desktop 已是
  // 普通 profile 名，帮助对其零表述。
  assert.equal(stdout.includes('desktop'), false, '顶层帮助不得再含 desktop 拒装表述');
});

test('[FR-1] plugin add --help 打印命令级帮助：用法与示例、不含旧旗标名、退出码 0', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'add', '--help'], {});
  assert.equal(code, 0, `plugin add --help 应成功退出${outputTail(stdout + stderr)}`);
  assert.equal(stderr, '');
  for (const needle of ['plugin add [名...]', '--profile <名>', 'plugin add @hankchen/dsh-demo --profile dev']) {
    assert.ok(stdout.includes(needle), `plugin add --help 应含 ${needle}`);
  }
  for (const retired of ['--skills', '--plugins']) {
    assert.equal(stdout.includes(retired), false, `plugin add --help 不得含旧旗标名 ${retired}`);
  }
  assert.equal(stdout.includes('desktop'), false, 'plugin add 帮助不得再含 desktop 拒装表述');
});

test('[FR-1] plugin 无动词打印该命令帮助、退出码 0', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const { code, stdout, stderr } = runCliIn(project, ['plugin'], {});
  assert.equal(code, 0, `plugin 无动词应成功退出${outputTail(stdout + stderr)}`);
  assert.equal(stderr, '');
  assert.ok(stdout.includes('add'), 'plugin 命令帮助应列出 add 动词');
});

// ---------- [FR-1/FR-4] plugin add 交互路径（PTY，两层：插件勾选 → profile）----------

test('[FR-1] PTY plugin add 无参选插件 + 选 profile：shim 调用与所选组合一致、落盘与带名路径一致', async (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const interactiveProject = makeProject(t);
  const interactiveHome = makeDshHome(t, ['work', 'dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const interactiveLog = makeShimLog(t);
  // 插件多选 SPACE 勾选唯一条目 → ENTER 确认（盲发，0.4s 节奏）→ profile 单选渲染后 ENTER 选首个（dev 居首）
  const picked = await runInteractiveIn(
    interactiveProject,
    [' ', '\r', '\r'],
    { DSH_HOME: interactiveHome, DSH_SHIM_LOG: interactiveLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` },
    ['选择要安装的插件', '', '选择目标 dsh profile'],
    'plugin add',
  );
  assert.equal(picked.code, 0, `交互插件安装应成功退出${outputTail(picked.output)}`);
  assert.deepEqual(readShimCalls(interactiveLog), [['plugin', '--profile', 'dev', 'add', PKG]]);

  const namedProject = makeProject(t);
  const namedHome = makeDshHome(t, ['dev']);
  const namedLog = makeShimLog(t);
  const named = runCliIn(namedProject, ['plugin', 'add', PKG, '--profile', 'dev'], {
    DSH_HOME: namedHome,
    DSH_SHIM_LOG: namedLog,
    PATH: `${shimDir}${path.delimiter}${process.env.PATH}`,
  });
  assert.equal(named.code, 0, `带名安装应成功退出${outputTail(named.stdout + named.stderr)}`);

  // 两路径落盘一致：profile package.json 完全一致；锁文件插件区同键同版本同 profile（安装时间除外）
  const a = JSON.parse(fs.readFileSync(path.join(interactiveHome, 'profiles', 'dev', 'package.json'), 'utf8'));
  const b = JSON.parse(fs.readFileSync(path.join(namedHome, 'profiles', 'dev', 'package.json'), 'utf8'));
  assert.deepEqual(a, b);
  const la = readLockfileAt(interactiveProject).plugins;
  const lb = readLockfileAt(namedProject).plugins;
  assert.deepEqual(Object.keys(la), Object.keys(lb));
  for (const name of Object.keys(la)) {
    assert.deepEqual(
      { version: la[name].version, profile: la[name].profile },
      { version: lb[name].version, profile: lb[name].profile },
    );
  }
});

test('[FR-1] PTY plugin add --profile dev 无名预置：仅提示插件多选、不再提示 profile、shim 用预置 profile', async (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['work', 'dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  // 只发插件多选两键；若实现仍提示 profile 选择，expect 将等不到 EOF 而超时 124 → 本测红
  const picked = await runInteractiveIn(
    project,
    [' ', '\r'],
    { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` },
    ['选择要安装的插件', ''],
    'plugin add --profile dev',
  );
  assert.equal(picked.code, 0, `预置 profile 交互安装应成功退出${outputTail(picked.output)}`);
  assert.match(plainText(picked.output), /已安装插件/, '应走完安装');
  assert.equal(plainText(picked.output).includes('选择目标dshprofile'), false, '预置 profile 时不得渲染 profile 选择提示');
  assert.deepEqual(readShimCalls(shimLog), [['plugin', '--profile', 'dev', 'add', PKG]]);
  const lockfile = readLockfileAt(project);
  assert.deepEqual(lockfile.plugins[PKG].profile, 'dev');
});

test('[FR-1] PTY plugin add 条目以正名呈现、提示为包 description，完成摘要逐条列对账结果', async (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  // 期望字面独立来源：agents/dsh/plugins/dsh-demo/package.json（正名 = name、提示 = description、版本随包）
  const demoPkg = JSON.parse(fs.readFileSync(path.join(packageRoot, 'agents', 'dsh', 'plugins', 'dsh-demo', 'package.json'), 'utf8'));

  const picked = await runInteractiveIn(
    project,
    [' ', '\r', '\r'],
    { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` },
    ['选择要安装的插件', '', '选择目标 dsh profile'],
    'plugin add',
  );
  assert.equal(picked.code, 0, `交互插件安装应成功退出${outputTail(picked.output)}`);

  const plain = plainText(picked.output);
  assert.ok(plain.includes(demoPkg.name), `条目应以正名呈现：${demoPkg.name}`);
  assert.ok(plain.includes(demoPkg.description.replace(/\s+/g, '')), `条目提示应为包 description：${demoPkg.description}`);
  assert.ok(
    plain.includes(`已安装插件${demoPkg.name}@${demoPkg.version}→dshprofiledev（对账：依赖行+bundles行齐备）`),
    '完成摘要应逐条列插件名/版本与对账状态',
  );
});

// desktop 放行（spec 20261119-7a9a FR-3，票 20261119-443c）：交互勾选 desktop 同样放行——
// 交互菜单流程中不再呈现「desktop 拒装」文案（前置保留名报错已随分支删除），安装走完整链。
test('[FR-3] PTY plugin add 交互勾选选 desktop profile：照常安装、shim 调用与所选组合一致、锁文件记账', async (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['desktop', 'dev']); // 按名排序 desktop 居首，回车即选中它
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);

  const picked = await runInteractiveIn(
    project,
    [' ', '\r', '\r'],
    { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` },
    ['选择要安装的插件', '', '选择目标 dsh profile'],
    'plugin add',
  );
  assert.equal(picked.code, 0, `交互勾选 desktop 应照常安装成功${outputTail(picked.output)}`);
  const plain = plainText(picked.output);
  assert.match(plain, /已安装插件/, '应走完安装并呈现完成摘要');
  assert.equal(plain.includes('保留名'), false, '交互流程不得再呈现 desktop 拒装文案');
  assert.deepEqual(readShimCalls(shimLog), [['plugin', '--profile', 'desktop', 'add', PKG]]);
  const lockfile = readLockfileAt(project);
  assert.deepEqual(lockfile.plugins[PKG].profile, 'desktop');
  assert.deepEqual(lockfile.plugins[PKG].version, PLUGIN_VERSION);
});

// ---------- [FR-3] PTY 取消/空选（评审增量 #2，与 skill 侧 install.test 同款口径）----------

test('[FR-3] PTY plugin add 勾选后取消（Ctrl-C）：退出 0 且零落盘、零官方调用', async (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);

  const picked = await runInteractiveIn(
    project,
    ['\x03'],
    { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` },
    ['选择要安装的插件'],
    'plugin add',
  );
  assert.equal(picked.code, 0, `取消应正常退出（现行交互纪律）${outputTail(picked.output)}`);
  assert.equal(fs.existsSync(shimLog), false, '取消不得执行官方命令');
  assert.equal(fs.existsSync(path.join(project, '.infra-lock.json')), false, '取消不得写锁文件');
});

test('[FR-3] PTY plugin add 确认空选：退出 0 且零落盘、零官方调用', async (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);

  const picked = await runInteractiveIn(
    project,
    ['\r'],
    { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` },
    ['选择要安装的插件'],
    'plugin add',
  );
  assert.equal(picked.code, 0, `空选确认应正常退出（现行交互纪律）${outputTail(picked.output)}`);
  assert.equal(fs.existsSync(shimLog), false, '空选不得执行官方命令');
  assert.equal(fs.existsSync(path.join(project, '.infra-lock.json')), false, '空选不得写锁文件');
});

// ---------- [FR-1] PTY 无既有 profile 输入新名（评审增量 #3）----------

test('[FR-1] PTY plugin add 无既有 profile 输入新名：shim 收到该新名 profile、锁文件记账', async (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t); // 无 profiles 目录 → 交互提示输入新名
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  // SPACE 勾选 → ENTER 确认（盲发）→ 文本提示渲染后 LIT- 键入新名 → ENTER 提交（clack.text）
  const picked = await runInteractiveIn(
    project,
    [' ', '\r', 'LIT-infra-new', '\r'],
    { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` },
    ['选择要安装的插件', '', '未发现既有 dsh profile', ''],
    'plugin add',
  );
  assert.equal(picked.code, 0, `输入新名安装应成功退出${outputTail(picked.output)}`);
  assert.deepEqual(readShimCalls(shimLog), [['plugin', '--profile', 'infra-new', 'add', PKG]]);
  const lockfile = readLockfileAt(project);
  assert.deepEqual(lockfile.plugins[PKG].profile, 'infra-new');
});

// ---------- [FR-3|评审增量 #1 守护] 编目失败 = ✗ 通道 + 退出 1（取消/空选外无豁免）----------
// 触发方式：整包暂存到临时目录（node_modules 符号链接带回工具链，dsh-ts-loading 同款）并写坏
// 插件包清单——编目缺陷只可能来自包内容，暂存隔离不触仓库树；编目在首个提示渲染前失败，
// PTY 下等 ✗ 行渲染后补一键（无操作）走 EOF。

test('[FR-3] PTY plugin add 编目失败：✗ 通道退出 1、零官方调用、零锁文件', async (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'infra-stagedefect-'));
  t.after(() => fs.rmSync(stage, { recursive: true, force: true }));
  const staged = path.join(stage, 'package');
  fs.cpSync(packageRoot, staged, {
    recursive: true,
    filter: (source) => {
      const rel = path.relative(packageRoot, source);
      if (rel === '') return true;
      const top = rel.split(path.sep)[0];
      return ['package.json', 'bin', 'src', 'skills', 'agents'].includes(top) && !source.includes('node_modules');
    },
  });
  fs.symlinkSync(path.join(packageRoot, 'node_modules'), path.join(staged, 'node_modules'), 'dir');
  fs.writeFileSync(path.join(staged, 'agents', 'dsh', 'plugins', 'dsh-demo', 'package.json'), '{ not-json');

  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);

  const picked = await runInteractiveIn(
    project,
    ['\r'],
    { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` },
    ['编目发现缺陷'],
    'plugin add',
    path.join(staged, 'bin', 'infra.ts'),
  );
  const output = picked.output.replace(ANSI_RE, '');
  assert.equal(picked.code, 1, `编目失败应按错误口径退出 1（非取消豁免的 0）${outputTail(picked.output)}`);
  assert.match(output, /编目发现缺陷/, '应经 ✗ 通道点名编目缺陷');
  assert.equal(fs.existsSync(shimLog), false, '编目失败不得执行官方命令');
  assert.equal(fs.existsSync(path.join(project, '.infra-lock.json')), false, '编目失败不得写锁文件');
});

// ---------- [FR-2] 顶层旧旗标 --plugins 按未知旗标口径报错（硬切；矩阵在 install.test）----------

test('[FR-2] 旧旗标 --plugins x --profile dev：未知旗标口径、退出 1、零落盘、零官方调用', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimLog = makeShimLog(t);

  const { code, stdout, stderr } = runCliIn(project, ['--plugins', PKG, '--profile', 'dev'], {
    DSH_HOME: dshHome,
    DSH_SHIM_LOG: shimLog,
  });
  assert.equal(code, 1, `旧旗标应按未知旗标口径失败退出${outputTail(stdout + stderr)}`);
  assert.equal(stdout, '');
  assert.equal(stderr, '✗ 未知旗标「--plugins」；运行 --help 查看全部命令与用法\n');
  assert.equal(fs.existsSync(shimLog), false, '旧旗标输入不得执行任何官方命令');
  assert.equal(fs.existsSync(path.join(project, '.infra-lock.json')), false);
});

// ---------- [FR-4/FR-5/FR-6] 装后就绪核验（spec 20261119-7a9a 就绪核验契约，票 20261119-9bd3）----------
// dsh-mcp 安装触发 manager 就绪核验（探测替身 = shim 应答 --version；manager 副本替身 = shim
// 按 pnpm 语义写依赖树）。demo 安装不核验（既有 FR-1 断言 shim 调用恰一笔已守护该范围）。

test('[FR-4] plugin add @hankchen/dsh-mcp（同 rc）：完成摘要含运行时与 manager 两版本号、退出零', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'add', MCP, '--profile', 'dev'], {
    DSH_HOME: dshHome,
    DSH_SHIM_LOG: shimLog,
    PATH: `${shimDir}${path.delimiter}${process.env.PATH}`,
  });
  assert.equal(code, 0, `同 rc 安装应成功退出${outputTail(stdout + stderr)}`);
  // shim 收到两笔调用：先官方安装、后 --version 探测（探测沿安装同款执行体）
  assert.deepEqual(readShimCalls(shimLog), [['plugin', '--profile', 'dev', 'add', MCP], ['--version']]);
  // 完成摘要报告两版本号（shim 缺省：CLI 探测值 = manager 副本版本 = SHIM_RUNTIME_VERSION）
  const plain = plainText(stdout);
  assert.ok(plain.includes('就绪核验通过'), `摘要应含就绪核验通过：${stdout}`);
  assert.ok(plain.includes(`运行时dsh${SHIM_RUNTIME_VERSION}`), '摘要应含运行时版本号');
  assert.ok(plain.includes(`manager${SHIM_RUNTIME_VERSION}`), '摘要应含 manager 解析版本号');
});

test('[FR-5] plugin add @hankchen/dsh-mcp（异 rc）：退出非零 + 三段处方与 README 恢复配方逐段一致', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'add', MCP, '--profile', 'dev'], {
    DSH_HOME: dshHome,
    DSH_SHIM_LOG: shimLog,
    DSH_SHIM_MANAGER_VERSION: '0.2.2-rc.2',
    PATH: `${shimDir}${path.delimiter}${process.env.PATH}`,
  });
  assert.equal(code, 1, `异 rc 应 fail-loud 退出非零${outputTail(stdout + stderr)}`);
  assert.match(stderr, /✗ 装后就绪核验未通过/, '应经 ✗ 通道点名核验未通过');
  assert.match(stderr, new RegExp(`运行时 dsh ${SHIM_RUNTIME_VERSION_RE} 与 manager 解析版 0\\.2\\.2-rc\\.2 不同版`), '头行应报告两版本号');
  // 三段处方（段 1 覆盖写法 / 段 2 补装并重装依赖 / 段 3 重载指引）——锚词与可复制替换值
  assert.match(stderr, /overrides:/, '段 1 应含覆盖配置写法');
  assert.match(stderr, new RegExp(`'@deepseek-ai/dsh-mcp-manager': ${SHIM_RUNTIME_VERSION_RE}`), '段 1 应钉运行时同版（可复制 YAML）');
  assert.match(stderr, /重装 profile 依赖/, '段 2 应含 README 段 2 锚词');
  assert.ok(
    stderr.includes(`pnpm --dir "${dshHome}${path.sep}profiles${path.sep}dev" add @deepseek-ai/dsh-mcp-manager@${SHIM_RUNTIME_VERSION}`),
    '段 2 应是可复制命令（profile 实路径 + 运行时同版）',
  );
  assert.match(stderr, /plugin_manager set_plugin/, '段 3 应含重载指引工具路径');
  assert.match(stderr, /GUI/, '段 3 应含重载指引 GUI 途径');
  // 安装事实不回吐：spinner 停止语已呈现、锁文件已记账（核验失败是装后门槛，不是安装失败）
  assert.match(plainText(stdout), /安装完成/, '安装完成语应已呈现');
  const lockfile = readLockfileAt(project);
  assert.equal(lockfile.plugins[MCP].profile, 'dev', '安装应已记账');
  // fail-loud 不虚构通过
  assert.equal(stdout.includes('核验通过') || stderr.includes('核验通过'), false, '失败路径全文不得含「核验通过」');
});

test('[FR-5] plugin add @hankchen/dsh-mcp（缺副本）：退出非零 + 三段处方（缺 manager 口径）', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);

  const { code, stderr } = runCliIn(project, ['plugin', 'add', MCP, '--profile', 'dev'], {
    DSH_HOME: dshHome,
    DSH_SHIM_LOG: shimLog,
    DSH_SHIM_MANAGER_VERSION: 'absent',
    PATH: `${shimDir}${path.delimiter}${process.env.PATH}`,
  });
  assert.equal(code, 1, `缺 manager 副本应 fail-loud 退出非零${outputTail(stderr)}`);
  assert.match(stderr, /✗ 装后就绪核验未通过/, '应经 ✗ 通道点名核验未通过');
  assert.match(stderr, new RegExp(`缺 @deepseek-ai/dsh-mcp-manager 解析副本.*运行时 dsh ${SHIM_RUNTIME_VERSION_RE}`), '头行应点名缺副本并带运行时版本');
  assert.match(stderr, /overrides:/, '段 1 应含覆盖配置写法');
  assert.match(stderr, new RegExp(`add @deepseek-ai/dsh-mcp-manager@${SHIM_RUNTIME_VERSION_RE}`), '段 2 补装应钉运行时同版');
  assert.match(stderr, /plugin_manager set_plugin/, '段 3 应含重载指引');
  const lockfile = readLockfileAt(project);
  assert.equal(lockfile.plugins[MCP].profile, 'dev', '安装应已记账（缺副本也是装后事实）');
});

test('[FR-5] plugin add @hankchen/dsh-mcp（副本损坏）：退出非零 + headline 按实报因（评审建议 3 报因粒度）', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'add', MCP, '--profile', 'dev'], {
    DSH_HOME: dshHome,
    DSH_SHIM_LOG: shimLog,
    DSH_SHIM_MANAGER_VERSION: 'corrupt',
    PATH: `${shimDir}${path.delimiter}${process.env.PATH}`,
  });
  assert.equal(code, 1, `副本损坏应 fail-loud 退出非零${outputTail(stdout + stderr)}`);
  assert.match(stderr, /✗ 装后就绪核验未通过/, '应经 ✗ 通道点名核验未通过');
  assert.match(stderr, new RegExp(`解析副本损坏.*运行时 dsh ${SHIM_RUNTIME_VERSION_RE}`), '头行应按实报因（副本损坏）并带运行时版本');
  assert.match(stderr, /overrides:/, '处方照常呈现');
  assert.equal(stdout.includes('核验通过') || stderr.includes('核验通过'), false, '失败路径全文不得含「核验通过」');
  const lockfile = readLockfileAt(project);
  assert.equal(lockfile.plugins[MCP].profile, 'dev', '安装应已记账');
});

test('[FR-6] plugin add @hankchen/dsh-mcp（探测失败）：警告 + 继续完成安装退出零 + 手工核验途径，全文无核验通过', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'add', MCP, '--profile', 'dev'], {
    DSH_HOME: dshHome,
    DSH_SHIM_LOG: shimLog,
    DSH_SHIM_VERSION_FAIL: '1',
    PATH: `${shimDir}${path.delimiter}${process.env.PATH}`,
  });
  assert.equal(code, 0, `探测失败应降级为警告继续安装（退出零）${outputTail(stdout + stderr)}`);
  assert.match(stderr, /⚠.*探测失败/, '应输出降级警告');
  assert.match(stderr, /手工核验/, '警告应含手工核验途径提示');
  assert.match(plainText(stdout), /已安装插件/, '安装应继续完成并呈现摘要');
  assert.equal(stdout.includes('核验通过') || stderr.includes('核验通过'), false, '全文不得含「核验通过」字样（不虚构通过）');
  // 探测确实发生过（失败于 shim 边界），安装与探测两笔调用都在
  assert.deepEqual(readShimCalls(shimLog), [['plugin', '--profile', 'dev', 'add', MCP], ['--version']]);
  const lockfile = readLockfileAt(project);
  assert.equal(lockfile.plugins[MCP].profile, 'dev', '安装应照常记账');
});

// ---------- [FR-2] plugin remove/rm 卸载全链（spec 20261122-edb2，票 20261122-0204）----------
// 装→卸两落点一致（dependencies 依赖行、dsh.profile.bundles 行）+ 锁文件清账骨架保留
// （FR-5）+ 拒卸/中止/对账失败三错误路径。期望值独立来源 = spec 验收场景原文形态字面。

test('[FR-2] plugin rm 装后卸全链：shim 收到 remove 形态、两落点消失、锁文件清账且骨架保留、退出 0', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  const env = { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` };

  const setupAdd = runCliIn(project, ['plugin', 'add', PKG, '--profile', 'dev'], env);
  assert.equal(setupAdd.code, 0, `装侧夹具应成功退出${outputTail(setupAdd.stdout + setupAdd.stderr)}`);
  const before = readLockfileAt(project);
  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'rm', PKG], env);
  assert.equal(code, 0, `卸载应成功退出${outputTail(stdout + stderr)}`);

  // 执行体收到的命令形态（spec FR-2 场景原文形态：profile 与包名独立 argv 元素）
  assert.deepEqual(readShimCalls(shimLog), [
    ['plugin', '--profile', 'dev', 'add', PKG],
    ['plugin', '--profile', 'dev', 'remove', PKG],
  ]);

  // profile 两落点消失（shim 按官方卸载语义删行）
  const profilePkg = JSON.parse(fs.readFileSync(path.join(dshHome, 'profiles', 'dev', 'package.json'), 'utf8'));
  assert.equal(profilePkg.dependencies[PKG], undefined, '依赖行应消失');
  assert.deepEqual(profilePkg.dsh.profile.bundles, [], 'bundles 行应不含该包');

  // 锁文件 plugins 清账；package/packageVersion/skills 骨架保留（FR-5：最后一次卸载后账全空）
  const lockfile = readLockfileAt(project);
  assert.deepEqual(lockfile.plugins, {}, '锁文件 plugins 应清账');
  assert.equal(lockfile.package, before.package);
  assert.equal(lockfile.packageVersion, before.packageVersion, '骨架 packageVersion 保留');
  assert.deepEqual(lockfile.skills, {}, 'skills 记账为空对象（骨架保留）');

  const output = plainText(stdout + stderr);
  assert.match(output, new RegExp(`已卸载插件${PKG.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}←dshprofiledev`), '摘要应列插件与 profile');
  assert.match(output, /对账：依赖行\+bundles行已消失/, '摘要应记对账结果');
  assert.match(output, /记账：\.infra-lock\.json/, '摘要应含记账更新行');
});

test('[FR-2] plugin rm 未记账名：✗ 含该名与已装插件→profile 清单并指路 plugin ls、退出 1、零落盘、shim 零调用', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  const env = { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` };

  addFixture(project, PKG, 'dev', env);
  const lockBefore = fs.readFileSync(path.join(project, '.infra-lock.json'), 'utf8');
  const removeLog = makeShimLog(t); // 卸载段换新日志：文件未建 = shim 零调用

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'rm', '@hankchen/no-such'], {
    DSH_HOME: dshHome,
    DSH_SHIM_LOG: removeLog,
    PATH: `${shimDir}${path.delimiter}${process.env.PATH}`,
  });
  assert.equal(code, 1, `未记账名应失败退出${outputTail(stdout + stderr)}`);
  assert.equal(stdout, '', '错误走 stderr，stdout 空');
  assert.match(stderr, /@hankchen\/no-such/, '报错应点名未记账名');
  assert.match(stderr, new RegExp(`已装：${PKG.replace('/', '\\/')} → dev`), '报错应列已装插件→profile 清单');
  assert.match(stderr, /plugin ls/, '报错应指路 plugin ls');
  assert.equal(fs.existsSync(removeLog), false, '拒绝路径不得执行官方命令');
  assert.equal(fs.readFileSync(path.join(project, '.infra-lock.json'), 'utf8'), lockBefore, '拒绝路径零落盘');
  assert.equal(JSON.parse(lockBefore).plugins[PKG].profile, 'dev', '已记账项不卸');
});

test('[FR-2] plugin rm --profile 覆盖：转发用覆盖 profile、锁文件清账面记录、摘要注明覆盖', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev', 'test']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  const env = { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` };

  addFixture(project, PKG, 'dev', env);
  const lockBefore = readLockfileAt(project);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'rm', PKG, '--profile', 'test'], env);
  assert.equal(code, 0, `覆盖卸载应成功退出${outputTail(stdout + stderr)}`);

  // 转发用覆盖 profile（spec：官方命令转发与卸后对账都用给定 profile）
  assert.deepEqual(readShimCalls(shimLog).slice(-1), [['plugin', '--profile', 'test', 'remove', PKG]]);
  // 锁文件仍清该名账面记录（账面单条目结构，覆盖卸后即无账）
  const lockfile = readLockfileAt(project);
  assert.deepEqual(lockfile.plugins, {}, '锁文件应清该名账面记录');
  assert.equal(lockfile.packageVersion, lockBefore.packageVersion, '骨架 packageVersion 保留');
  // 账面 profile dev 的落点不得被动（覆盖语义只落 test）
  const devPkg = JSON.parse(fs.readFileSync(path.join(dshHome, 'profiles', 'dev', 'package.json'), 'utf8'));
  assert.equal(devPkg.dependencies[PKG], PLUGIN_VERSION, '账面 profile 落点不得被动');
  // 摘要注明 profile 覆盖
  const output = plainText(stdout + stderr);
  assert.match(output, /已卸载插件.*←dshprofiletest（--profile覆盖账面dev）/ , '摘要应注明覆盖与账面值');
});

test('[FR-2] plugin remove --all 跨 profile 全卸：逐条按各自账面 profile、退出 0；再卸空账提示退 0 零落盘', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev', 'test']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  const env = { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` };

  // 账 2 条跨 profile：PKG→dev、MCP→test（后装条目在账面各记各的 profile）
  addFixture(project, PKG, 'dev', env);
  addFixture(project, MCP, 'test', env);
  assert.equal(Object.keys(readLockfileAt(project).plugins).length, 2);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'remove', '--all'], env);
  assert.equal(code, 0, `全卸应成功退出：${stderr}`);
  assert.deepEqual(readShimCalls(shimLog).slice(-2), [
    ['plugin', '--profile', 'dev', 'remove', PKG],
    ['plugin', '--profile', 'test', 'remove', MCP],
  ], '应逐条按各自账面 profile 转发');
  const devPkg = JSON.parse(fs.readFileSync(path.join(dshHome, 'profiles', 'dev', 'package.json'), 'utf8'));
  const testPkg = JSON.parse(fs.readFileSync(path.join(dshHome, 'profiles', 'test', 'package.json'), 'utf8'));
  assert.equal(devPkg.dependencies[PKG], undefined, 'dev 落点应消失');
  assert.equal(testPkg.dependencies[MCP], undefined, 'test 落点应消失');
  assert.deepEqual(readLockfileAt(project).plugins, {}, '两账均清');
  // plainText 已压掉空白：项数括注随行内口径（2项）锚定
  assert.match(plainText(stdout + stderr), /卸载完成（2项）/, '摘要应记卸载项数');

  // 再卸空账：提示退 0、零落盘、零官方调用（shim 日志不再新增行）
  const callsBefore = readShimCalls(shimLog).length;
  const lockBefore = fs.readFileSync(path.join(project, '.infra-lock.json'), 'utf8');
  const second = runCliIn(project, ['plugin', 'remove', '--all'], env);
  assert.equal(second.code, 0, `空账 --all 应退 0（A1 拍板同构）${outputTail(second.stdout + second.stderr)}`);
  assert.match(plainText(second.stdout + second.stderr), /没有已装插件可卸/, '空账应提示');
  assert.equal(readShimCalls(shimLog).length, callsBefore, '空账路径不得执行官方命令');
  assert.equal(fs.readFileSync(path.join(project, '.infra-lock.json'), 'utf8'), lockBefore, '空账路径不得改锁文件');
});

test('[FR-2] shim 模拟卸载非零退出：批量中止报已完成/未完成清单、已完成账面清理保留、失败项未动、退出 1', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  const env = { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` };

  addFixture(project, PKG, 'dev', env);
  addFixture(project, MCP, 'dev', env);

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'rm', `${PKG},${MCP}`], {
    ...env,
    DSH_SHIM_REMOVE_FAIL_FOR: MCP, // 第二条失败
  });
  assert.equal(code, 1, `单条失败应中止退出 1${outputTail(stdout + stderr)}`);
  const output = plainText(stdout + stderr);
  assert.match(output, /卸载中止/, '报错应点名中止');
  assert.match(output, /已完成：@hankchen\/dsh-demo/, '报错须含已完成清单');
  assert.match(output, /未完成：@hankchen\/dsh-mcp/, '报错须含未完成清单');
  // 调用数：装 PKG + 装 MCP（add + 就绪 --version 探测两笔）+ 卸 PKG + 卸 MCP（失败）= 5；
  // 失败后不再有后续调用
  assert.deepEqual(readShimCalls(shimLog).slice(-2), [
    ['plugin', '--profile', 'dev', 'remove', PKG],
    ['plugin', '--profile', 'dev', 'remove', MCP],
  ], '最后两笔应为逐条卸载转发');
  assert.equal(readShimCalls(shimLog).length, 5, '失败后不应继续执行后续官方命令');
  const lockfile = readLockfileAt(project);
  assert.deepEqual(Object.keys(lockfile.plugins), [MCP], '已完成项账面清理保留、失败项未动');
  const profilePkg = JSON.parse(fs.readFileSync(path.join(dshHome, 'profiles', 'dev', 'package.json'), 'utf8'));
  assert.equal(profilePkg.dependencies[PKG], undefined, '已完成项两落点已消失');
  assert.equal(profilePkg.dependencies[MCP], MCP_VERSION, '失败项落点未动');
});

test('[FR-2] shim 成功退出但两落点仍在：对账失败报错、账面保留、退出 1', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  const env = { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` };

  addFixture(project, PKG, 'dev', env);
  const lockBefore = fs.readFileSync(path.join(project, '.infra-lock.json'), 'utf8');

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'rm', PKG], { ...env, DSH_SHIM_REMOVE_NOOP: '1' });
  assert.equal(code, 1, `对账失败应退出 1${outputTail(stdout + stderr)}`);
  // 内核失败经 spinner + clack.log.error 呈现（stdout 通道；与安装失败路径同流）
  const output = plainText(stdout + stderr);
  assert.match(output, /卸载对账失败/, '报错应点名卸载对账失败');
  assert.match(output, /dsh\.profile\.bundles/, '报错应点名仍在的落点');
  assert.equal(fs.readFileSync(path.join(project, '.infra-lock.json'), 'utf8'), lockBefore, '对账失败账面保留');
});

test('[FR-2] 非 TTY plugin remove 无参：守卫文案（更新版含 plugin remove 形态）报错、退出 1、零落盘', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'remove'], {});
  assert.equal(code, 1, `非 TTY 无参应失败退出${outputTail(stdout + stderr)}`);
  assert.equal(stdout, '');
  assert.equal(stderr, ERR_TTY_GUARD);
  assert.equal(fs.existsSync(path.join(project, '.infra-lock.json')), false, '守卫路径不得写锁文件');
});

test('[FR-4] plugin remove --help 打印命令级帮助：用法与示例；plugin 无动词帮助列出 remove 动词', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'remove', '--help'], {});
  assert.equal(code, 0, `plugin remove --help 应成功退出${outputTail(stdout + stderr)}`);
  assert.equal(stderr, '');
  for (const needle of ['plugin remove [名...]', '--all', '--profile <名>', 'plugin remove @hankchen/dsh-demo']) {
    assert.ok(stdout.includes(needle), `plugin remove --help 应含 ${needle}`);
  }
  const bare = runCliIn(project, ['plugin'], {});
  assert.equal(bare.code, 0, `plugin 无动词应成功退出${outputTail(bare.stdout + bare.stderr)}`);
  assert.ok(bare.stdout.includes('remove'), 'plugin 命令帮助应列出 remove 动词');
});

test('[FR-4] 顶层 --help 含 plugin remove/rm 用法形态', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const { code, stdout, stderr } = runCliIn(project, ['--help'], {});
  assert.equal(code, 0, `顶层 --help 应成功退出${outputTail(stdout + stderr)}`);
  for (const needle of [
    'npx @hankchen/infra plugin rm @hankchen/dsh-demo',
    'plugin remove [名...] [--all]',
  ]) {
    assert.ok(stdout.includes(needle), `顶层帮助应含 ${needle}`);
  }
});

// ---------- [FR-2] plugin remove 交互路径（PTY，单层：已装插件勾选，账面定位 profile）----------

const REMOVE_PLUGIN_PICK_PATTERN = '选择要卸载的插件';

test('[FR-2] PTY plugin remove 无参勾选 2 项（账面 profile 不同）：确认摘要列「插件→profile」、执行与所选一致', async (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const interactiveProject = makeProject(t);
  const dshHome = makeDshHome(t, ['dev', 'test']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  const env = { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` };
  addFixture(interactiveProject, PKG, 'dev', env);
  addFixture(interactiveProject, MCP, 'test', env);

  // 菜单按名排序两项（demo 在前、mcp 在后）：SPACE 勾选当前项 → DOWN 移动 → SPACE 勾选 →
  // ENTER 确认。账面为源（A2 拍板）：无独立 profile 选择步，仅一层插件多选
  const picked = await runInteractiveIn(
    interactiveProject,
    [' ', '\x1b[B', ' ', '\r'],
    env,
    [REMOVE_PLUGIN_PICK_PATTERN],
    'plugin remove',
  );
  assert.equal(picked.code, 0, `交互卸载应成功退出${outputTail(picked.output)}`);
  const plain = plainText(picked.output);
  assert.ok(
    plain.includes(`已选2项：${PKG}→dev、${MCP}→test`),
    `确认摘要应列「插件→profile」：${plain}`,
  );
  assert.equal(plain.includes('选择目标dshprofile'), false, '不得渲染独立 profile 选择步（A2 拍板）');
  assert.deepEqual(readShimCalls(shimLog).slice(-2), [
    ['plugin', '--profile', 'dev', 'remove', PKG],
    ['plugin', '--profile', 'test', 'remove', MCP],
  ], '执行应与所选一致（各按账面 profile）');
  assert.deepEqual(readLockfileAt(interactiveProject).plugins, {}, '两项账面均清');
});

test('[FR-2] PTY plugin remove 勾选后取消（Ctrl-C）：退出 0 且零落盘、零官方调用', async (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  const env = { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` };
  addFixture(project, PKG, 'dev', env);
  const lockBefore = fs.readFileSync(path.join(project, '.infra-lock.json'), 'utf8');
  const profileBefore = fs.readFileSync(path.join(dshHome, 'profiles', 'dev', 'package.json'), 'utf8');
  const removeLog = makeShimLog(t);

  const picked = await runInteractiveIn(
    project,
    ['\x03'],
    { DSH_HOME: dshHome, DSH_SHIM_LOG: removeLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` },
    [REMOVE_PLUGIN_PICK_PATTERN],
    'plugin remove',
  );
  assert.equal(picked.code, 0, `取消应正常退出（现行交互纪律）${outputTail(picked.output)}`);
  assert.equal(fs.existsSync(removeLog), false, '取消不得执行官方命令');
  assert.equal(fs.readFileSync(path.join(project, '.infra-lock.json'), 'utf8'), lockBefore, '取消不得改锁文件');
  assert.equal(
    fs.readFileSync(path.join(dshHome, 'profiles', 'dev', 'package.json'), 'utf8'),
    profileBefore,
    '取消不得动 profile 落点',
  );
});

test('[FR-2] PTY plugin remove 确认空选：退出 0 且零落盘、零官方调用', async (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev']);
  const shimDir = makeShimDir(t, ['dsh']);
  const shimLog = makeShimLog(t);
  const env = { DSH_HOME: dshHome, DSH_SHIM_LOG: shimLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` };
  addFixture(project, PKG, 'dev', env);
  const lockBefore = fs.readFileSync(path.join(project, '.infra-lock.json'), 'utf8');
  const removeLog = makeShimLog(t);

  const picked = await runInteractiveIn(
    project,
    ['\r'],
    { DSH_HOME: dshHome, DSH_SHIM_LOG: removeLog, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` },
    [REMOVE_PLUGIN_PICK_PATTERN],
    'plugin remove',
  );
  assert.equal(picked.code, 0, `空选确认应正常退出（现行交互纪律）${outputTail(picked.output)}`);
  assert.equal(fs.existsSync(removeLog), false, '空选不得执行官方命令');
  assert.equal(fs.readFileSync(path.join(project, '.infra-lock.json'), 'utf8'), lockBefore, '空选不得改锁文件');
});

// ---------- [FR-3/FR-4] 清单样张与别名矩阵（spec 20261122-edb2，票 20261122-64e9）----------
// plugin ls 列锁文件 plugins 账面（按 profile 分组，名@版本 + 安装时间）、plugin ls-remote
// 列包内编目插件（正名 + 描述）。期望值独立来源 = 账面记录既有字段（装出 fixture 后读
// 锁文件）与仓库 agents/<宿主>/plugins/ 两级枚举直接读各包 package.json（不经编目模块）。

function catalogPluginsIndependently(): Array<{ name: string; description: string }> {
  const agentsRoot = path.join(packageRoot, 'agents');
  const plugins: Array<{ name: string; description: string }> = [];
  for (const host of fs.readdirSync(agentsRoot).sort()) {
    const hostDir = path.join(agentsRoot, host);
    if (!fs.statSync(hostDir).isDirectory() || !fs.existsSync(path.join(hostDir, 'plugins'))) continue;
    for (const dir of fs.readdirSync(path.join(hostDir, 'plugins')).sort()) {
      const pkg = JSON.parse(fs.readFileSync(path.join(hostDir, 'plugins', dir, 'package.json'), 'utf8'));
      plugins.push({ name: pkg.name, description: typeof pkg.description === 'string' ? pkg.description : '' });
    }
  }
  return plugins.sort((a, b) => (a.name < b.name ? -1 : 1));
}

test('[FR-3] plugin ls-remote 样张：包内编目插件（正名 + 描述）、退出 0', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const entries = catalogPluginsIndependently();
  const rows = entries.map((entry) =>
    entry.description === '' ? `  ${entry.name}` : `  ${entry.name}  ${entry.description}`,
  );
  const expected = `可装插件（${entries.length} 项，按名排序）：\n${rows.join('\n')}\n`;

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'ls-remote'], {});
  assert.equal(code, 0, `ls-remote 应成功退出${outputTail(stdout + stderr)}`);
  assert.equal(stderr, '');
  assert.equal(stdout, expected, '可装插件应与 agents/<宿主>/plugins/ 枚举逐字节一致（正名 + 描述）');
});

test('[FR-3] plugin ls 账空：恰输出「（无已装插件）」、退出 0、零落盘', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'ls'], {});
  assert.equal(code, 0, `ls 账空应恰输出无插件提示${outputTail(stdout + stderr)}`);
  assert.equal(stdout, '（无已装插件）\n');
  assert.equal(stderr, '');
  assert.equal(fs.existsSync(path.join(project, '.infra-lock.json')), false, '纯读不得写锁文件');
});

test('[FR-3] plugin ls 样张：shim 装 2 项跨 profile，按 profile 分组列 名@版本 + 安装时间、退出 0', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const dshHome = makeDshHome(t, ['dev', 'test']);
  const shimDir = makeShimDir(t, ['dsh']);
  const env = { DSH_HOME: dshHome, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` };
  addFixture(project, PKG, 'dev', env);
  addFixture(project, MCP, 'test', env);
  const lockfile = readLockfileAt(project);
  // 期望值独立来源：账面记录既有字段（version/installedAt）；组行按 profile 名排序
  const expected =
    `已装插件（2 项，按 profile 分组）：\n` +
    `  dev（1 项）：\n    ${PKG}@${lockfile.plugins[PKG].version}  ${lockfile.plugins[PKG].installedAt}\n` +
    `  test（1 项）：\n    ${MCP}@${lockfile.plugins[MCP].version}  ${lockfile.plugins[MCP].installedAt}\n`;

  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'ls'], env);
  assert.equal(code, 0, `ls 样张应成功退出${outputTail(stdout + stderr)}`);
  assert.equal(stderr, '');
  assert.equal(stdout, expected, '样张应逐字节（profile 组行 + 名@版本 + 安装时间）');
});

test('[FR-4] plugin list --help：用法 + 示例 + 别名行、退出 0、零落盘', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const project = makeProject(t);
  const { code, stdout, stderr } = runCliIn(project, ['plugin', 'list', '--help'], {});
  assert.equal(code, 0, `plugin list --help 应成功退出${outputTail(stdout + stderr)}`);
  assert.equal(stderr, '');
  for (const needle of ['用法：npx @hankchen/infra plugin list', '示例：', '别名：ls——plugin ls 与 plugin list 行为逐字节一致']) {
    assert.ok(stdout.includes(needle), `plugin list --help 应含 ${needle}`);
  }
  assert.equal(fs.existsSync(path.join(project, '.infra-lock.json')), false);
});

test('[FR-4] 别名矩阵（plugin 侧）：ls/list、ls-remote/list-remote、rm/remove 各跑一次行为逐字节一致', (t) => {
  if (!assertGate(t, { mode: 'node' })) return;
  const byteSame = (
    a: { code: number | null; stdout: string; stderr: string },
    b: { code: number | null; stdout: string; stderr: string },
    label: string,
  ) => {
    assert.deepEqual(
      { code: a.code, stdout: a.stdout, stderr: a.stderr },
      { code: b.code, stdout: b.stdout, stderr: b.stderr },
      `别名与主名行为应逐字节一致（${label}）`,
    );
  };

  // ls vs list：同构空账项目各跑一次
  const lsProject = makeProject(t);
  const listProject = makeProject(t);
  byteSame(runCliIn(lsProject, ['plugin', 'ls'], {}), runCliIn(listProject, ['plugin', 'list'], {}), 'plugin ls / plugin list');

  // ls-remote vs list-remote：纯读包内编目，同项目跑两遍
  const remoteProject = makeProject(t);
  byteSame(
    runCliIn(remoteProject, ['plugin', 'ls-remote'], {}),
    runCliIn(remoteProject, ['plugin', 'list-remote'], {}),
    'plugin ls-remote / plugin list-remote',
  );

  // rm vs remove：两同构项目 shim 装同款再各卸一次（三通道逐字节 + 两落点都真消失）
  const shimDir = makeShimDir(t, ['dsh']);
  const rmHome = makeDshHome(t, ['dev']);
  const removeHome = makeDshHome(t, ['dev']);
  const rmProject = makeProject(t);
  const removeProject = makeProject(t);
  const mkEnv = (home: string) => ({ DSH_HOME: home, PATH: `${shimDir}${path.delimiter}${process.env.PATH}` });
  addFixture(rmProject, PKG, 'dev', mkEnv(rmHome));
  addFixture(removeProject, PKG, 'dev', mkEnv(removeHome));
  byteSame(
    runCliIn(rmProject, ['plugin', 'rm', PKG], mkEnv(rmHome)),
    runCliIn(removeProject, ['plugin', 'remove', PKG], mkEnv(removeHome)),
    'plugin rm / plugin remove',
  );
  for (const [home, project] of [
    [rmHome, rmProject],
    [removeHome, removeProject],
  ] as Array<[string, string]>) {
    const profilePkg = JSON.parse(fs.readFileSync(path.join(home, 'profiles', 'dev', 'package.json'), 'utf8'));
    assert.equal(profilePkg.dependencies[PKG], undefined, '依赖行应消失');
    assert.deepEqual(profilePkg.dsh.profile.bundles, [], 'bundles 行应不含该包');
    assert.deepEqual(readLockfileAt(project).plugins, {}, '锁文件 plugins 应清账');
  }
});
