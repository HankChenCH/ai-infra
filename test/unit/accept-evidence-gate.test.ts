// 验收证据机械门行为测试（spec 20261219-740f 测试决策 seam 3，票 20261219-4c23；
// 收紧面 = fix 票 20261219-4c9f）：check.sh validate 的 acceptance 证据资产校验三规则——
// ① 引用即校验：内嵌图 / 反引号路径（相对或完整）引用的文件须在盘，缺失报红；
// ② 图片必内嵌：图片类归档资产只认 ![…](assets/…) 图片语法，路径文字（裸写 / 反引号 /
//    Markdown 链接）报红——路径文字不是内嵌，预览不出图；
// ③ 有图必内嵌：归档目录含图片而场景结果节零内嵌图报红。
// 零引用零资产合法（纯 CLI / 文档型报告不被迫带资产）。
// fixture 沿 worktree 系手法（临时仓 + 拷贝本仓 .sdlc/check.sh + FIXTURE_CONFIG_SH），
// 经 runCheck 跑 validate 断言退出码与输出——seam = validate 子命令的外部可观察行为。
// fixture 归档目录按归档契约形态用报告 ID（20261219-bbbb）造数据；目录名与报告 ID 的绑定
// 由 dev-accept 纪律承载——规则③按 frontmatter id 定位归档目录，契约形态下二者同值。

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
  /** 期望输出子串（缺失红含「证据资产缺失」、须内嵌红含「须内嵌图形态」，两类均带引用路径；
   *  零内嵌红含「归档目录含图片而场景结果节无内嵌图」）。 */
  wantOut?: string[];
}

// 用例表即机械门契约：三规则 × 五形态（内嵌图 / 反引号相对路径 / 反引号完整路径 / 裸路径 /
// Markdown 链接）× 结果（缺失红 / 须内嵌红 / 零内嵌红 / 在盘绿 / 零资产绿）。期望退出码与
// 输出子串为 spec 验收场景（FR-3 四条）与 fix 票修法的独立字面，非跑实现抄取。
// 图片类 = png / jpg / jpeg / gif / webp / svg；非图片归档件（大体量响应体等）沿用反引号路径引用。
// 「修前放行面」行 = fix 票钉住的缺陷：路径文字代替内嵌时收紧前 validate rc 0，收紧后报红。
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
    // 存在性校验以非图片归档件取证：图片类反引号引用归下方「须内嵌图形态」行管辖。
    name: '反引号完整路径引用非图片归档件缺失报红',
    headerTail: '',
    sceneLine: '证据：响应体归档于 `docs/acceptance/assets/20261219-bbbb/场景-3-响应体.json`',
    assets: [],
    wantExit: 1,
    wantOut: ['证据资产缺失', 'docs/acceptance/assets/20261219-bbbb/场景-3-响应体.json'],
  },
  {
    name: '非图片归档件反引号相对路径在盘通过（大体量响应体引用形态合法）',
    headerTail: '',
    sceneLine: '证据：响应体归档 `assets/20261219-bbbb/场景-4-响应体.json`',
    assets: ['场景-4-响应体.json'],
    wantExit: 0,
  },
  {
    name: '零资产报告声明归档目录且目录为空通过（有图必内嵌不误伤零资产）',
    headerTail: '；证据归档 = `docs/acceptance/assets/20261219-bbbb`',
    sceneLine: '证据：`pnpm test` 真实运行输出 `7/7 pass`，退出码 0',
    assets: [],
    wantExit: 0,
  },
  {
    name: '归档目录仅有隐藏文件（.DS_Store）不算有图片，通过',
    headerTail: '；证据归档 = `docs/acceptance/assets/20261219-bbbb`',
    sceneLine: '证据：`pnpm test` 真实运行输出 `7/7 pass`，退出码 0',
    assets: ['.DS_Store'],
    wantExit: 0,
  },
  {
    name: '内嵌图在盘时归档目录另有未引用图片不报红（有图必内嵌只约束零内嵌）',
    headerTail: '',
    sceneLine:
      '证据：![场景-2](assets/20261219-bbbb/场景-2-登录成功.png) 操作序列：打开登录页输入凭据提交',
    assets: ['场景-2-登录成功.png', '场景-5-其他态.png'],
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
  // ── 修前放行面（fix 票钉住的缺陷：路径文字代替内嵌，validate 不校验不报红）──
  {
    name: '裸相对路径引用在盘截图报红——路径文字不是内嵌，预览不出图',
    headerTail: '；证据归档 = `docs/acceptance/assets/20261219-bbbb`',
    sceneLine: '证据：assets/20261219-bbbb/场景-6-登录成功.png，回填后文档串元素数 3',
    assets: ['场景-6-登录成功.png'],
    wantExit: 1,
    wantOut: ['须内嵌图形态', 'assets/20261219-bbbb/场景-6-登录成功.png'],
  },
  {
    name: '裸完整路径引用未落盘截图报红，不因文件缺失降级为存在性校验',
    headerTail: '',
    sceneLine: '证据：归档于 docs/acceptance/assets/20261219-bbbb/场景-7-未落盘.png',
    assets: [],
    wantExit: 1,
    wantOut: ['须内嵌图形态', 'docs/acceptance/assets/20261219-bbbb/场景-7-未落盘.png'],
  },
  {
    name: '反引号相对路径引用在盘截图报红——反引号包裹的路径文字仍不是内嵌',
    headerTail: '',
    sceneLine: '证据：`assets/20261219-bbbb/场景-8-登录成功.png` 操作序列：打开登录页输入凭据提交',
    assets: ['场景-8-登录成功.png'],
    wantExit: 1,
    wantOut: ['须内嵌图形态', 'assets/20261219-bbbb/场景-8-登录成功.png'],
  },
  {
    name: '反引号完整路径引用在盘截图报红——「存在即过」旧口径对图片退役',
    headerTail: '',
    sceneLine: '证据：归档于 `docs/acceptance/assets/20261219-bbbb/场景-9-登录成功.png`',
    assets: ['场景-9-登录成功.png'],
    wantExit: 1,
    wantOut: ['须内嵌图形态', 'docs/acceptance/assets/20261219-bbbb/场景-9-登录成功.png'],
  },
  {
    name: 'Markdown 链接引用在盘截图报红——链接可点不是内嵌图',
    headerTail: '',
    sceneLine: '证据：[登录成功截图](assets/20261219-bbbb/场景-10-登录成功.png)',
    assets: ['场景-10-登录成功.png'],
    wantExit: 1,
    wantOut: ['须内嵌图形态', 'assets/20261219-bbbb/场景-10-登录成功.png'],
  },
  {
    name: '反引号相对路径引用非图片归档件缺失报红（相对形态入存在性校验）',
    headerTail: '',
    sceneLine: '证据：响应体归档 `assets/20261219-bbbb/场景-11-响应体.json`',
    assets: [],
    wantExit: 1,
    wantOut: ['证据资产缺失', 'assets/20261219-bbbb/场景-11-响应体.json'],
  },
  {
    name: '归档目录含图片而场景结果节零内嵌图报红（有图必内嵌）',
    headerTail: '；证据归档 = `docs/acceptance/assets/20261219-bbbb`',
    sceneLine: '证据：截图已归档，操作序列：打开登录页输入凭据提交',
    assets: ['场景-12-登录成功.png'],
    wantExit: 1,
    wantOut: ['归档目录含图片而场景结果节无内嵌图'],
  },
  // ── 归档目录锚定面（评审 20261219-e9a2 阻断修复）：识别面只认本报告归档目录，
  //    非归档的 assets 路径与内嵌图的合法变体不得由绿转红；变体的存在性校验同样生效。──
  {
    name: 'CLI 输出摘引含构建产物图片路径不误红（dist/assets/<段>/… 非本报告归档目录）',
    headerTail: '',
    sceneLine: '证据：`pnpm build` 输出 `dist/assets/index-abc123/main.png`，退出码 0',
    assets: [],
    wantExit: 0,
  },
  {
    name: '日志摘引里的非归档图片路径不误红（screenshots/assets/<段>/…）',
    headerTail: '',
    sceneLine: '证据：截图工具输出「已保存 screenshots/assets/run-01/首页.png」，退出码 0',
    assets: [],
    wantExit: 0,
  },
  {
    name: 'design 原型内嵌图不误红（docs/designs/assets/ 非本报告归档目录）',
    headerTail: '',
    sceneLine: '证据：![原型](docs/designs/assets/20261219-ab12/原型.png) 述标对照',
    assets: [],
    wantExit: 0,
  },
  {
    name: 'design 原型内嵌图不计入证据内嵌（归档目录有图而零证据内嵌仍报红）',
    headerTail: '',
    sceneLine: '证据：![原型](docs/designs/assets/20261219-ab12/原型.png) 述标对照',
    assets: ['场景-13-登录成功.png'],
    wantExit: 1,
    wantOut: ['归档目录含图片而场景结果节无内嵌图'],
  },
  {
    name: '带 title 的内嵌图在盘通过（目标带双引号 title 的合法形态）',
    headerTail: '',
    sceneLine:
      '证据：![登录成功](assets/20261219-bbbb/场景-14-登录成功.png "登录后首页") 操作序列：打开登录页输入凭据提交',
    assets: ['场景-14-登录成功.png'],
    wantExit: 0,
  },
  {
    name: 'alt 含配对方括号的内嵌图在盘通过',
    headerTail: '',
    sceneLine: '证据：![状态 [成功]](assets/20261219-bbbb/场景-15-登录成功.png)',
    assets: ['场景-15-登录成功.png'],
    wantExit: 0,
  },
  {
    name: '带 title 的内嵌图缺失报红（变体的存在性校验同样生效）',
    headerTail: '',
    sceneLine: '证据：![登录成功](assets/20261219-bbbb/场景-16-未落盘.png "登录后首页")',
    assets: [],
    wantExit: 1,
    wantOut: ['证据资产缺失', 'assets/20261219-bbbb/场景-16-未落盘.png'],
  },
  {
    name: '大写扩展名的图片路径文字同样报红（扩展名不区分大小写）',
    headerTail: '',
    sceneLine: '证据：`assets/20261219-bbbb/场景-17-登录成功.PNG` 操作序列：打开登录页输入凭据提交',
    assets: ['场景-17-登录成功.PNG'],
    wantExit: 1,
    wantOut: ['须内嵌图形态', 'assets/20261219-bbbb/场景-17-登录成功.PNG'],
  },
  {
    name: '归档目录仅有大写扩展名图片而零内嵌图报红',
    headerTail: '；证据归档 = `docs/acceptance/assets/20261219-bbbb`',
    sceneLine: '证据：截图已归档，操作序列：打开登录页输入凭据提交',
    assets: ['场景-18-登录成功.PNG'],
    wantExit: 1,
    wantOut: ['归档目录含图片而场景结果节无内嵌图'],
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
      '## 安全组合走查',
      '轴执行形态：无子代理降级；判定 diff = BASE_REF',
      '命中面：无 / 命中类别：∅',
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
