// dsh 官方命令组装器（spec 20261115-495e 实现决策「命令组装与执行」拍板 D2 +「前置检查」异常流 A；
// desktop 保留名拒装分支已随官方 CLI 放行 desktop 插件管理移除——spec 20261119-7a9a，票 20261119-443c）。
// 接口窄：进 执行体探测结果 + profile 名 + 包名，出 官方命令与前置判定。
// 官方命令一律不在套件内实跑——真实执行体由调用方注入（bin 用 runCommand，测试注入桩）。
// profile 与包名作为独立 argv 元素传递，不做 shell 字符串拼接。

import fs from 'node:fs';
import path from 'node:path';

// 官方 @deepseek-ai/dsh 的 node 前置（need 20261115-339e F4；包 engines 与 .nvmrc 已对齐同值）
export const NODE_FLOOR: number[] = [24, 9, 0];

export const DSH_COMMAND = 'dsh';
export const DSH_NPM_PACKAGE = '@deepseek-ai/dsh';

// 显式钉版常量（npx 回退分支唯一版本来源，2026-12-19 起替代裸浮动包名——npm 对 `@*`
// 区间在 prerelease-only registry（本包全部版本皆 -alpha/-rc）结构性 ETARGET：npx 冷缓存
// 解析 `@deepseek-ai/dsh@*` 报 "No matching version found"，官方 latest/next 标签形同虚设，
// 用户 plugin add 与集成链路在 CI 冷缓存必红、暖缓存侥幸过。钉版依据（2026-12-19 实判
// 取证）：latest 与 next 标签同指 0.3.0-rc.4，钉版组合全链路真跑成功（官方命令装插件 +
// profile 启动）；直跑分支不受此常量影响（PATH 上的 dsh 版本由使用者自管）。复核触发点：
// 上游发布 0.3.0 正式版或下一大版本 rc 时，人工 npm view 复核标签后重钉（dsh-mcp e2e
// 钉版常量同款纪律）。
export const DSH_PINNED_VERSION = '0.3.0-rc.4';

// --yes 裁量：npx 对未缓存包在 TTY 下默认弹安装确认，会卡死「免交互/脚本化复现」场景
// （本特性目标即免交互）；只影响 npx 自身的拉取确认，不改变转发的官方命令语义。
export const NPX_LAUNCH_FLAGS: string[] = ['--yes'];

// 执行体 = 官方命令的启动形态：直跑命令 + 前置 launcher 元素（npx 形态含 --yes 与包名）。
export interface Executor {
  command: string;
  launcher: string[];
}

// PATH 探测：逐目录 accessSync(X_OK)。探测结果作为入参注入组装器，测试注入探测结果而非真扫 PATH。
export function commandExists(name: string, { pathEnv = process.env.PATH }: { pathEnv?: string | undefined } = {}): boolean {
  const dirs = (pathEnv ?? '').split(path.delimiter).filter(Boolean);
  return dirs.some((dir) => {
    try {
      fs.accessSync(path.join(dir, name), fs.constants.X_OK);
      return true;
    } catch {
      return false;
    }
  });
}

export function resolveExecutor(dshInPath: boolean): Executor {
  if (dshInPath) {
    return { command: DSH_COMMAND, launcher: [] };
  }
  return { command: 'npx', launcher: [...NPX_LAUNCH_FLAGS, `${DSH_NPM_PACKAGE}@${DSH_PINNED_VERSION}`] };
}

export function buildPluginCommand(executor: Executor, profile: string, packageName: string): {
  command: string;
  args: string[];
} {
  return {
    command: executor.command,
    args: [...executor.launcher, 'plugin', '--profile', profile, 'add', packageName],
  };
}

// 卸载动词与安装同构组装（spec 20261122-edb2 实现决策「plugin 卸载编排」）：官方命令形态
// `dsh plugin --profile <名> remove <包>`，profile 与包名同为独立 argv 元素，不拼 shell 串。
export function buildPluginRemoveCommand(executor: Executor, profile: string, packageName: string): {
  command: string;
  args: string[];
} {
  return {
    command: executor.command,
    args: [...executor.launcher, 'plugin', '--profile', profile, 'remove', packageName],
  };
}

function parseVersionParts(nodeVersion: string): number[] {
  const match = String(nodeVersion).match(/^v?(\d+)\.(\d+)\.(\d+)/);
  if (!match) {
    throw new Error(`无法解析 node 版本：「${nodeVersion}」`);
  }
  return match.slice(1, 4).map(Number);
}

function atLeast(version: number[], floor: number[]): boolean {
  for (let i = 0; i < floor.length; i += 1) {
    if (version[i] !== floor[i]) {
      return version[i] > floor[i];
    }
  }
  return true;
}

// 前置检查（异常流 A）：node 版本必须在任何官方命令执行前核验。profile 为安装请求上下文入参，
// 保留名分支已删（官方 CLI 已放行 desktop 插件管理，spec 20261119-7a9a FR-3）——签名保留 profile
// 以稳住既有调用面（安装内核与集成测试门传整份安装请求），本函数当前只核验 node 版本。
export function assertPluginPreconditions({ nodeVersion }: { nodeVersion: string; profile: string }): void {
  const parts = parseVersionParts(nodeVersion);
  if (!atLeast(parts, NODE_FLOOR)) {
    throw new Error(
      `node 版本 ${nodeVersion} 低于官方 dsh 要求的 ${NODE_FLOOR.join('.')}，拒绝安装插件（官方命令将无法运行）。` +
        `请先升级 node 再重试：fnm use ${NODE_FLOOR.join('.')}，或 nvm install ${NODE_FLOOR.join('.')} && nvm use ${NODE_FLOOR.join('.')}`,
    );
  }
}
