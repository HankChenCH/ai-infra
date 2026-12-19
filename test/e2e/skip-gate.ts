// e2e 环境前置门单点（docs/standards/node-test-skip-gate.md 规则 2：门函数收敛为单点
// helper，不在各文件各写一份）。此前 dsh-plugin-integration / dsh-ts-loading /
// dsh-mcp-e2e-integration / dsh-mcp-web-e2e-integration 四个文件各持一份 assertGate 副本、
// 另有两处内联门块；本文件是它们收敛后的唯一定义，plugin-install e2e 的 node 版本门同点
// 引用。守护测试 test/unit/skip-gate-static-guard.test.ts 静态断言分册门清单内每个应带门
// 文件都调用本函数、assertGate 定义全仓唯一。
//
// 跳过纪律（docs/standards/node-test-skip-gate.md）：门返回 boolean + 测试体内联 return
// 截断——node:test 的 t.skip 只标注不截断，门函数返回 false 时调用方必须立即 return，
// 不满足环境显式报因跳过（不伪绿、不伪红）；门内硬断言（执行体确定性 / 版本对账 /
// engines 下限）照常抛错 = 真失败，不是 skip。
//
// mode 菜单 = 各文件真实门形的穷举（每支都有在用调用方，无投机泛化）：
// - node                 仅 node 版本门（plugin-install e2e：shim 替身，无 registry/pnpm 依赖）
// - official-floor       官方 dsh 版本 + 插件 engines.dsh 下限对账（dsh-ts-loading）
// - package-reconcile    仓库 demo 插件 registry 版本对账 + 执行体确定性 + pnpm（dsh-plugin-integration 主门）
// - manager-reconcile    仓库 dsh-mcp 插件 registry 版本对账 + pnpm（dsh-plugin-integration manager 供给锚）
// - published-reconcile  仓库 dsh-mcp 插件 registry 版本对账（发布对账段，dsh-mcp-e2e-integration）
// - constellation        pnpm + 官方 dsh/manager 兼容星座探测并钉版（dsh-mcp-web-e2e-integration）
// - pinned-constellation pnpm + 显式钉版组合在架探测（dsh-mcp-e2e-integration：版本来自该文件钉版
//                        常量，非运行时浮动发现；钉版失达 = 钉版失效或网络不可达，skip 留因指向复核）

import { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { assertPluginPreconditions, commandExists } from '../../src/kernel/dsh-command.ts';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// 期望值独立来源：包名/版本/engines 运行时读仓库插件包清单，不写死字面量
function readPluginManifest(
  plugin: string,
): { name: string; version: string; engines?: { node?: string; dsh?: string } } {
  return JSON.parse(
    fs.readFileSync(path.join(packageRoot, 'agents', 'dsh', 'plugins', plugin, 'package.json'), 'utf8'),
  );
}
const DEMO_PKG = readPluginManifest('dsh-demo');
const MCP_PKG = readPluginManifest('dsh-mcp');

// 集成 PATH = node bin 目录 + 标准系统目录：npx/npm/pnpm/env node 可解析，官方命令链内部
// 经 sh 拉起包 bin（缺 /bin 时 npm exec 报 spawn sh ENOENT）；三处目录均无 dsh（门内硬断言
// 把关）——执行体必落 npx 回退形态（官方语义），不受本机是否另装有 dsh 影响。
export function integrationPath(): string {
  return [path.dirname(process.execPath), '/usr/bin', '/bin'].join(path.delimiter);
}

// —— 前置门探测（返回结构化结果；不满足 = 已可 skip 报因，门内内联 return）——

// pnpm 探测：官方 `dsh plugin` 命令把安装参数转发给 pnpm（缺 pnpm 时官方命令以退出码 127 失败）；
// 打包段同样经 pnpm pack 执行插件包 prepack 生命周期。
function probePnpm(): string | undefined {
  const probe = spawnSync('pnpm', ['--version'], {
    encoding: 'utf8',
    timeout: 30 * 1000,
    env: { ...process.env, PATH: integrationPath() },
  });
  if (probe.status === 0) return undefined;
  const reason = probe.error?.message ?? `退出码 ${probe.status}`;
  return `前置门：pnpm 不可用（官方 dsh plugin 命令转发 pnpm 执行，PATH=${integrationPath()}）——${reason}`;
}

// registry 探测：官方 @deepseek-ai/dsh 版本。失败 = registry/环境问题，显式报因跳过。
function probeOfficialDshVersion(): { version: string } | { skipReason: string } {
  const probe = spawnSync('npm', ['view', '@deepseek-ai/dsh', 'version'], {
    encoding: 'utf8',
    timeout: 60 * 1000,
    env: { ...process.env, PATH: integrationPath() },
  });
  if (probe.status === 0 && (probe.stdout ?? '').trim().length > 0) {
    return { version: probe.stdout.trim() };
  }
  const reason = probe.error
    ? `npm 不可用（${(probe.error as NodeJS.ErrnoException).code ?? probe.error.message}）`
    : `${probe.stdout ?? ''}${probe.stderr ?? ''}`.trim().split('\n').slice(-3).join('；') || `退出码 ${probe.status}`;
  return { skipReason: `前置门：registry 探测失败（环境问题，非回归）——${reason}` };
}

// registry 探测：仓库插件包发布态。E404 = 待发布（skip 留因）；其余失败 = registry/环境问题。
function probeRegistryVersion(pkgName: string): { published: true; version: string } | { published: false; skipReason: string } {
  const probe = spawnSync('npm', ['view', pkgName, 'version'], { encoding: 'utf8', timeout: 60 * 1000 });
  if (probe.status === 0) {
    return { published: true, version: probe.stdout.trim() };
  }
  const output = `${probe.stderr ?? ''}${probe.stdout ?? ''}`;
  if (/E404|404 .*not found/i.test(output)) {
    return {
      published: false,
      skipReason: `前置门：${pkgName} 尚未发布到 registry（npm view E404）——执行段待发布后运行`,
    };
  }
  const reason = probe.error
    ? `npm 不可用（${(probe.error as NodeJS.ErrnoException).code ?? probe.error.message}）`
    : output.trim().split('\n').slice(-3).join('；') || `退出码 ${probe.status}`;
  return { published: false, skipReason: `前置门：registry 探测失败（环境问题，非回归）——${reason}` };
}

// npm view --json 的结构化探测（pkg 与 field 必须是独立 argv——合并成含空格单参数会被
// npm 当作本地路径解析，真跑实证）；失败按原因分类（registry 不可达 = 环境口径）
function npmViewJson(pkg: string, field?: string): { ok: true; json: unknown } | { ok: false; reason: string } {
  const probe = spawnSync('npm', ['view', pkg, ...(field !== undefined ? [field] : []), '--json'], { encoding: 'utf8', timeout: 60 * 1000 });
  if (probe.status === 0) {
    try {
      return { ok: true, json: JSON.parse(probe.stdout) };
    } catch {
      return { ok: false, reason: `npm view ${pkg} 输出非 JSON——registry 响应异常` };
    }
  }
  const output = `${probe.stderr ?? ''}${probe.stdout ?? ''}`;
  const reason = probe.error
    ? `npm 不可用（${(probe.error as NodeJS.ErrnoException).code ?? probe.error.message}）`
    : output.trim().split('\n').slice(-3).join('；') || `退出码 ${probe.status}`;
  return { ok: false, reason };
}

// 仓库插件包发布态探测：E404 = 待发布（skip 留因）；其余失败 = registry/环境问题
function probePublishedVersion(pkgName: string): { published: true; version: string } | { published: false; skipReason: string } {
  const probe = npmViewJson(pkgName, 'version');
  if (probe.ok) {
    const version = probe.json as unknown;
    if (typeof version !== 'string' || version.length === 0) {
      return { published: false, skipReason: `前置门：npm view ${pkgName} version 输出异常——registry 响应异常` };
    }
    return { published: true, version };
  }
  if (/E404|could not be found|not found/i.test(probe.reason)) {
    return {
      published: false,
      skipReason: `前置门：${pkgName} 尚未发布到 registry（npm view E404）——发布对账段待发布后运行（端到端主流程走本地 tarball 分支不受此门拦截）`,
    };
  }
  return { published: false, skipReason: `前置门：registry 探测失败（环境问题，非回归）——${probe.reason}` };
}

// 显式钉版组合在架探测（版本由调用方钉版常量直供，非运行时浮动发现）：npm 版本一经发布即
// 不可变，失达只有两种成因——网络不可达（环境问题，skip 留因）或钉版依据失效需人工复核重钉。
// 返回值与请求版本比对（registry 异常返回非请求版本同样按失达处置），不做浮动代换。
function probePinnedVersion(pkg: string, version: string): { ok: true } | { ok: false; reason: string } {
  const probe = npmViewJson(`${pkg}@${version}`, 'version');
  if (probe.ok && probe.json === version) {
    return { ok: true };
  }
  const detail = probe.ok
    ? `registry 返回 ${JSON.stringify(probe.json)} ≠ 钉版 ${version}`
    : probe.reason;
  return {
    ok: false,
    reason: `前置门：钉版组合不可达（${pkg}@${version}——${detail}）——网络问题重试即可；钉版被上游移除则人工复核钉版依据后重钉`,
  };
}

/**
 * 兼容星座探测（真跑分支版本口径，ADR ad91）：官方 dsh dist-tags.next 与 manager
 * dist-tags.next 必须同 rc 同版（manager peer 精确钉同 rc 套件，同版组合才满足 peer 星座）。
 * 不满足 = 星座不可达 → skip 留因（spec FR-8 修订句 20261118-2d72 兜底口径），不判失败。
 */
function probeConstellation(): { ok: false; reason: string } | { ok: true; dshVersion: string; managerVersion: string } {
  const dshTags = npmViewJson('@deepseek-ai/dsh', 'dist-tags');
  if (!dshTags.ok) {
    return { ok: false, reason: `前置门：registry 探测失败（环境问题，非回归）——${dshTags.reason}` };
  }
  const next = (dshTags.json as { next?: unknown }).next;
  if (typeof next !== 'string' || !/^\d+\.\d+\.\d+-rc\.\d+$/.test(next)) {
    return {
      ok: false,
      reason: `前置门：官方 dsh 无 next/rc 兼容星座可钉（dist-tags.next=${JSON.stringify(next)}）——latest 主包无兼容 manager（peer 精确钉同 rc 套件），星座不可达期间集成场景以前置门 skip 兜底（spec FR-8 修订句 20261118-2d72）`,
    };
  }
  const managerTags = npmViewJson('@deepseek-ai/dsh-mcp-manager', 'dist-tags');
  if (!managerTags.ok) {
    return { ok: false, reason: `前置门：registry 探测失败（环境问题，非回归）——${managerTags.reason}` };
  }
  const managerNext = (managerTags.json as { next?: unknown }).next;
  if (managerNext !== next) {
    return {
      ok: false,
      reason: `前置门：dsh 与 dsh-mcp-manager 兼容星座不可达（manager dist-tags.next=${JSON.stringify(managerNext)} ≠ dsh next=${next}）——manager peer 精确钉同 rc 套件，同版组合才真跑；错配组合不赌兼容性`,
    };
  }
  return { ok: true, dshVersion: next, managerVersion: managerNext };
}

// 插件 engines.dsh 下限核对（期望值来源 = 仓库插件包清单）：实测官方版本必须满足，
// 否则本次实测对象不是 spec 契约锁定的宿主版本。
// 比较器覆盖本仓实际用到的形态：核心三元组 + semver 预发布（如 0.2.2-rc.1）。
type SemverLike = { core: number[]; pre: string[] };

function parseSemverLike(text: string, what: string): SemverLike {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(text.trim());
  assert.ok(match, `${what}「${text}」不是可比较的 x.y.z[-预发布] 形态`);
  return {
    core: [Number(match[1]), Number(match[2]), Number(match[3])],
    pre: match[4] ? match[4].split('.') : [],
  };
}

// semver 预发布逐段比较：数字段比数值、字母段比字典序、数字段 < 字母段、前缀相等时更长者为大
function comparePre(left: string[], right: string[]): number {
  if (left.length === 0 || right.length === 0) return right.length - left.length; // 无预发布 > 有预发布
  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    const a = left[i];
    const b = right[i];
    if (a === undefined) return -1; // 前缀相等，短者小
    if (b === undefined) return 1;
    const aNum = /^\d+$/.test(a);
    const bNum = /^\d+$/.test(b);
    if (aNum && bNum) {
      const diff = Number(a) - Number(b);
      if (diff !== 0) return diff > 0 ? 1 : -1;
    } else if (aNum !== bNum) {
      return aNum ? -1 : 1; // 数字段 < 字母段
    } else if (a !== b) {
      return a > b ? 1 : -1;
    }
  }
  return 0;
}

function satisfiesEngineFloor(version: string, range: string): boolean {
  assert.ok(range.trim().startsWith('>='), `engines.dsh 范围「${range}」超出比较器支持的 >= 形态`);
  const floor = parseSemverLike(range.trim().slice(2), 'engines.dsh 下限');
  const actual = parseSemverLike(version, '官方 dsh 版本');
  for (let i = 0; i < 3; i += 1) {
    if (actual.core[i] !== floor.core[i]) return actual.core[i] > floor.core[i];
  }
  return comparePre(actual.pre, floor.pre) >= 0;
}

// —— 门（返回 boolean；false = 已 t.skip 报因，调用方须立即 return）——

export type AssertGateOptions =
  | { mode: 'node' }
  | { mode: 'official-floor' }
  | { mode: 'package-reconcile' }
  | { mode: 'manager-reconcile' }
  | { mode: 'published-reconcile' }
  | { mode: 'constellation'; onPinned: (dshVersion: string, managerVersion: string) => void }
  | { mode: 'pinned-constellation'; dshVersion: string; managerVersion: string };

export function assertGate(t: TestContext, options: AssertGateOptions): boolean {
  // node 版本门（全模式公共段）：环境级检查，kernel 前置函数的 profile 槽位必填但不参与判定
  try {
    assertPluginPreconditions({ nodeVersion: process.version, profile: 'e2e' });
  } catch (err) {
    t.skip(`前置门（环境问题，非回归）：${err.message}`);
    return false;
  }
  switch (options.mode) {
    case 'node':
      return true;
    case 'official-floor': {
      // 门内硬断言（失败 = 真失败，不是 skip）：执行体形态确定性
      assert.equal(
        commandExists('dsh', { pathEnv: integrationPath() }),
        false,
        '集成 PATH 内不应存在 dsh（否则 npx 执行体形态不确定）——请检查 node 安装目录',
      );
      const registry = probeOfficialDshVersion();
      if ('skipReason' in registry) {
        t.skip(registry.skipReason);
        return false;
      }
      const pnpmReason = probePnpm();
      if (pnpmReason !== undefined) {
        t.skip(pnpmReason);
        return false;
      }
      const floor = DEMO_PKG.engines?.dsh;
      assert.equal(typeof floor, 'string', '仓库插件包清单应声明 engines.dsh 下限');
      assert.ok(
        satisfiesEngineFloor(registry.version, floor as string),
        `官方 dsh 版本（${registry.version}）低于插件 engines.dsh 下限（${floor}）——实测对象漂移，需对齐后再跑集成`,
      );
      return true;
    }
    case 'package-reconcile': {
      assert.equal(
        commandExists('dsh', { pathEnv: integrationPath() }),
        false,
        '集成 PATH 内不应存在 dsh（否则 npx 执行体形态不确定）——请检查 node 安装目录',
      );
      const probe = probeRegistryVersion(DEMO_PKG.name);
      if (!probe.published) {
        t.skip(probe.skipReason);
        return false;
      }
      assert.equal(
        probe.version,
        DEMO_PKG.version,
        `registry 最新版本（${probe.version}）与仓库 ${DEMO_PKG.name} 版本（${DEMO_PKG.version}）不一致——发布漂移，需对齐后再跑集成`,
      );
      const pnpmReason = probePnpm();
      if (pnpmReason !== undefined) {
        t.skip(pnpmReason);
        return false;
      }
      return true;
    }
    case 'manager-reconcile': {
      const probe = probeRegistryVersion(MCP_PKG.name);
      if (!probe.published) {
        t.skip(probe.skipReason);
        return false;
      }
      assert.equal(
        probe.version,
        MCP_PKG.version,
        `registry ${MCP_PKG.name} 版本（${probe.version}）与仓库包（${MCP_PKG.version}）不一致——发布漂移，需对齐后再跑集成`,
      );
      const pnpmReason = probePnpm();
      if (pnpmReason !== undefined) {
        t.skip(pnpmReason);
        return false;
      }
      return true;
    }
    case 'published-reconcile': {
      const probe = probePublishedVersion(MCP_PKG.name);
      if (!probe.published) {
        t.skip(probe.skipReason);
        return false;
      }
      // 发布漂移 = 真失败（339e 集成级口径：registry 最新版本与仓库版本一致）
      assert.equal(
        probe.version,
        MCP_PKG.version,
        `registry 最新版本（${probe.version}）与仓库 ${MCP_PKG.name} 版本（${MCP_PKG.version}）不一致——发布漂移，需对齐后再跑发布对账`,
      );
      return true;
    }
    case 'constellation': {
      const pnpmReason = probePnpm();
      if (pnpmReason !== undefined) {
        t.skip(pnpmReason);
        return false;
      }
      const star = probeConstellation();
      if (!star.ok) {
        t.skip(star.reason);
        return false;
      }
      options.onPinned(star.dshVersion, star.managerVersion);
      return true;
    }
    case 'pinned-constellation': {
      const pnpmReason = probePnpm();
      if (pnpmReason !== undefined) {
        t.skip(pnpmReason);
        return false;
      }
      const dshPin = probePinnedVersion('@deepseek-ai/dsh', options.dshVersion);
      if (!dshPin.ok) {
        t.skip(dshPin.reason);
        return false;
      }
      const managerPin = probePinnedVersion('@deepseek-ai/dsh-mcp-manager', options.managerVersion);
      if (!managerPin.ok) {
        t.skip(managerPin.reason);
        return false;
      }
      return true;
    }
  }
}
