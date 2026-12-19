// 验收证据机械门行为测试（spec 20261219-740f 测试决策 seam 3，票 20261219-4c23）：
// check.sh validate 的 acceptance 证据资产存在性校验——引用即校验、零引用合法。
// fixture 沿 worktree 系手法（临时仓 + 拷贝本仓 .sdlc/check.sh + FIXTURE_CONFIG_SH），
// 经 runCheck 跑 validate 断言退出码与输出——seam = validate 子命令的外部可观察行为。
// fixture 归档目录按归档契约形态用报告 ID（20261219-bbbb）造数据；机械门本身不校验
// 目录名与报告 ID 的绑定，ID 绑定由 dev-accept 纪律（静态锚）承载。

import { test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FIXTURE_CONFIG_SH, gitAvailable, runCheck } from './worktree-fixture.ts';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const REPORT_ID = '20261219-bbbb';
const SPEC_ID = '20261219-aaaa';
const REPORT_REL = `docs/acceptance/spec${SPEC_ID}-${REPORT_ID}-accept-evidence-gate.md`;

interface GateCase {
  /** 行名 = 行为（失败直接指路修哪）。 */
  name: string;
  /** 场景结果首行尾缀（证据归档声明的形态差异）。 */
  headerTail: string;
  /** 场景行证据列字面（各介质形态的引用写法）。 */
  sceneLine: string;
  /** 预落盘资产（相对 docs/acceptance/assets/<REPORT_ID>/，契约形态）。 */
  assets: string[];
  wantExit: number;
  /** 期望输出子串（红态须含「证据资产缺失」与引用路径）。 */
  wantOut?: string[];
}

// 用例表即机械门契约：两形态（内嵌图 / 反引号完整路径）× 三结果（缺失红 / 在盘绿 / 零引用绿），
// 期望退出码与输出子串为 spec 验收场景的独立字面（FR-3 四条），非跑实现抄取。
const gateCases: GateCase[] = [  {
    name: '内嵌图引用缺失文件报红并列出引用路径',
    headerTail: '',
    sceneLine:
      '证据：![场景-2](assets/20261219-bbbb/场景-2-登录成功.png) 操作序列：打开登录页输入凭据提交',
    assets: [],
    wantExit: 1,
    wantOut: ['证据资产缺失', 'assets/20261219-bbbb/场景-2-登录成功.png'],
  },
  {
    name: '内嵌图中文名文件真实落盘通过',
    headerTail: '',
    sceneLine:
      '证据：![场景-2](assets/20261219-bbbb/场景-2-登录成功.png) 操作序列：打开登录页输入凭据提交',
    assets: ['场景-2-登录成功.png'],
    wantExit: 0,
  },
  {
    name: '零资产纯 CLI 报告通过（证据列只有命令与输出原样引用）',
    headerTail: '',
    sceneLine: '证据：`pnpm test` 真实运行输出 `7/7 pass`，退出码 0',
    assets: [],
    wantExit: 0,
  },
  {
    name: '首行反引号归档目录声明且目录在盘通过',
    headerTail: '；证据归档 = `docs/acceptance/assets/20261219-bbbb`',
    sceneLine:
      '证据：![场景-2](assets/20261219-bbbb/场景-2-登录成功.png) 操作序列：打开登录页输入凭据提交',
    assets: ['场景-2-登录成功.png'],
    wantExit: 0,
  },
  {
    name: '反引号引用完整路径文件缺失报红',
    headerTail: '',
    sceneLine: '证据：归档于 `docs/acceptance/assets/20261219-bbbb/场景-3-下单成功.png`',
    assets: [],
    wantExit: 1,
    wantOut: ['证据资产缺失', 'docs/acceptance/assets/20261219-bbbb/场景-3-下单成功.png'],
  },
  {
    name: '裸路径文字（非内嵌非反引号）不在机械门识别面，不误红',
    headerTail: '',
    sceneLine: '证据：归档于 docs/acceptance/assets/20261219-bbbb/场景-4-未落盘.png，口径按内嵌或反引号形态取证',
    assets: [],
    wantExit: 0,
  },
  {
    name: '模板占位字面（尖括号占位符与省略号）是说明性引用非真实引用，不误红',
    headerTail: '；证据归档 = `docs/acceptance/assets/<报告ID>/`',
    sceneLine:
      '证据：模板说明字面 ![场景-<N>](assets/<报告ID>/场景-<N>-….png)，按模板替换占位符后取证',
    assets: [],
    wantExit: 0,
  },
];

/** 装配最小 fixture 仓：git init（check.sh ROOT 前置）+ check.sh + config.sh 字面 + 占位 spec + 报告与资产。 */
function writeFixture(root: string, c: GateCase): string {
  const init = spawnSync('git', ['init', '-q'], { cwd: root, encoding: 'utf8' });
  assert.equal(init.status, 0, `fixture 仓 git init 失败：${init.stderr}`);
  fs.mkdirSync(path.join(root, '.sdlc'), { recursive: true });
  fs.copyFileSync(path.join(packageRoot, '.sdlc', 'check.sh'), path.join(root, '.sdlc', 'check.sh'));
  fs.writeFileSync(path.join(root, '.sdlc', 'config.sh'), FIXTURE_CONFIG_SH);
  fs.mkdirSync(path.join(root, 'docs', 'specs'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'docs', 'specs', `${SPEC_ID}-fixturespec.md`),
    `---\nid: ${SPEC_ID}\nstatus: draft\nround: 1\ncreated: 2026-12-19\n---\n# fixture 占位 spec（机械门只查本文件存在）\n`,
  );
  fs.mkdirSync(path.join(root, 'docs', 'acceptance', 'assets', REPORT_ID), { recursive: true });
  fs.writeFileSync(
    path.join(root, ...REPORT_REL.split('/')),
    [
      '---',
      `id: ${REPORT_ID}`,
      'status: draft',
      `spec: ${SPEC_ID}`,
      'round: 1',
      'created: 2026-12-19',
      '---',
      '# 验收证据机械门 fixture 报告',
      '',
      '## 场景结果',
      `验收形态：单上下文降级；承载 = BASE_REF${c.headerTail}`,
      `- 场景一 / FR-1 / ${c.sceneLine} / — / 过`,
      '',
      '## 假设验证',
      '（无）',
      '## 残余风险',
      '无',
      '## 下一轮建议',
      '无',
      '',
    ].join('\n'),
  );
  for (const rel of c.assets) {
    const abs = path.join(root, 'docs', 'acceptance', 'assets', REPORT_ID, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, 'PNG');
  }
  return REPORT_REL;
}

for (const c of gateCases) {
  test(c.name, (t: TestContext) => {
    // git 前置门（node-test-skip-gate 纪律：门只标注，测试体内联 return 不截断其余用例）。
    if (!gitAvailable()) {
      t.skip('git 不可用，fixture 仓无法装配');
      return;
    }
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'accept-evidence-gate-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const reportRel = writeFixture(root, c);
    const res = runCheck(root, ['validate', reportRel]);
    assert.equal(
      res.status,
      c.wantExit,
      `退出码不符（期望 ${c.wantExit}）。输出全文：\n${res.out}`,
    );
    for (const needle of c.wantOut ?? []) {
      assert.ok(
        res.out.includes(needle),
        `输出缺期望子串「${needle}」。输出全文：\n${res.out}`,
      );
    }
  });
}
