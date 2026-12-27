// test/unit worktree 系集成测试共享 fixture helper（票 20261205-ef15 评审建议采纳：
// 两新测试文件间重复 helper 收敛单点化；仓内先例形态：test/e2e/dsh-mcp-pack-lock.ts）。
//
// 消费方 = worktree-multirepo-integration.test.ts / worktree-run-residue-integration.test.ts /
// worktree-fix-residue-integration.test.ts / fix-site-materialization-integration.test.ts /
// overview-retention-validate-gate.test.ts / check-sh-features-layout.test.ts
//（票 20261227-ca89 评审修复 E-5 补记）。
// 边界：worktree-lifecycle-standards.test.ts 的第三份同构属前置票 73c7 已合回改动面，
// 零触碰——该跨票收敛留档不采纳，待其归属票自身的处置轮次。
//
// 非 .test.ts 后缀：不被 `node --test test/unit/*.test.ts` glob 当测试执行。
//
// commit 身份不在本模块硬编码：GIT_ENV 经 makeGitEnv 由调用方传身份值（两消费方各自
// 声明），共享点收敛在机制、参数化在数据（先例：73c7 演练段 GIT_ENV）。

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

/** git 前置门（node-test-skip-gate 纪律：门只返回 boolean，测试体内联 return）。 */
export function gitAvailable(): boolean {
  return spawnSync('git', ['--version'], { encoding: 'utf8' }).status === 0;
}

/** commit 身份（author + committer 同值）。 */
export interface GitCommitIdentity {
  name: string;
  email: string;
}

/** commit 身份经环境变量注入，不依赖跑测环境的全局 git 配置。 */
export function makeGitEnv(identity: GitCommitIdentity): NodeJS.ProcessEnv {
  return {
    ...process.env,
    GIT_AUTHOR_NAME: identity.name,
    GIT_AUTHOR_EMAIL: identity.email,
    GIT_COMMITTER_NAME: identity.name,
    GIT_COMMITTER_EMAIL: identity.email,
  };
}

/** 在 cwd 跑 git 命令；非零退出即断言失败（stderr 进失败信息——失败可直接定位）。
 * 工厂形态：身份 env 由调用方经 makeGitEnv 构造后绑定，测试文件内调用点签名不变。 */
export function makeGitRun(env: NodeJS.ProcessEnv): (cwd: string, args: string[]) => string {
  return (cwd, args) => {
    const res = spawnSync('git', args, { cwd, encoding: 'utf8', env });
    assert.equal(res.status, 0, `git ${args.join(' ')} 退出码 ${res.status}（期望 0）：${res.stderr}`);
    return res.stdout;
  };
}

export interface CheckResult {
  status: number;
  out: string;
}

/** 在 cwd 跑该仓装配的 .sdlc/check.sh 子命令；stdout+stderr 合并（pytest repo.run 同口径）。 */
export function runCheck(cwd: string, args: string[]): CheckResult {
  const res = spawnSync('bash', [path.join(cwd, '.sdlc', 'check.sh'), ...args], {
    cwd,
    encoding: 'utf8',
    env: process.env,
  });
  return { status: res.status ?? -1, out: `${res.stdout}${res.stderr}` };
}

/** 取输出中含 needle 的那一行（恰一行；按行断子串的定位入口）。 */
export function lineOf(out: string, needle: string, label: string): string {
  const hits = out.split('\n').filter((line) => line.includes(needle));
  assert.equal(
    hits.length,
    1,
    `期望恰一行含「${needle}」（${label}），实得 ${hits.length} 行\n输出全文：\n${out}`,
  );
  return hits[0];
}

// 临时仓 config.sh 字面（期望值来源：setup-workspace tests/conftest.py FIXTURE_CONFIG_SH
// 既有 fixture 手法；worktree 子命令只读 BASE_REF，其余键照搬既有字面保装配同构）。
export const FIXTURE_CONFIG_SH = `TRACKER=local
TRACKER_REPO=""
BASE_REF=main
RUN_ENV=local
RUN_PREFIX=""
PKG_MGR=""
CODE_DIRS=""
CHECK_LINT=""
CHECK_TYPE=""
CHECK_TEST=""
`;
