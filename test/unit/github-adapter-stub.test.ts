// github 适配器进程级替身测试（features 布局投影适配：spec 20261227-9c0f 票 20261227-0001；
// 聚合口径语义不变，上游契约 spec 20261122-cda7，受理判定由目录模式改文件名模式 + 需求文件夹成员资格）。
//
// seam = 适配器外部可观察行为（假 gh PATH 前置）：kind 判定矩阵按文件名模式逐格断言（FR-12）、
// 映射账本新增行用新路径 / 历史行逐字节未改写 / 绑定行照旧落（FR-8）、迁移改路兜底（换路径重投影
// 恒走既有聚合单，时间线不可变）。期望值独立来源 = METHOD §7.1 受理面表 + spec 20261227-9c0f
// 实现决策 5 的文件名模式字面契约，不由实现推导。替身只钉替身契约：真实链路语义由集成级人工段
// 背书（stub-fidelity-integration 纪律）。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ADAPTER = path.join(packageRoot, '.sdlc', 'trackers', 'github.sh');

// ── 假 gh：记录 issue/<verb> 调用序列与 body 摘要后按环境开关回预制结果 ──
const FAKE_GH = `#!/bin/sh
log="\${FAKE_GH_LOG:?}"
if [ "\$1" = "auth" ]; then
  printf 'auth\\tstatus\\n' >> "\$log"
  if [ -n "\${FAKE_GH_FAIL_AUTH:-}" ]; then echo 'fake gh: 模拟未认证' >&2; exit 1; fi
  exit 0
fi
verb="\$2"
body_first=""
body_bytes="0"
prev=""
for a in "\$@"; do
  if [ "\$prev" = "--body-file" ] && [ -f "\$a" ]; then
    body_first="\$(sed -n '1p' "\$a")"
    body_bytes="\$(wc -c < "\$a" | tr -d ' ')"
  fi
  prev="\$a"
done
{
  printf 'issue\\t%s' "\$verb"
  for a in "\$@"; do printf '\\t%s' "\$a"; done
  if [ "\$body_bytes" != "0" ]; then
    printf '\\tBODY_FIRST=%s' "\$body_first"
    printf '\\tBODY_BYTES=%s' "\$body_bytes"
  fi
  printf '\\n'
} >> "\$log"
case "\$verb" in
  create)
    if [ -n "\${FAKE_GH_FAIL_CREATE:-}" ]; then echo 'fake gh: 模拟创建失败' >&2; exit 1; fi
    printf '%s/issues/%s\\n' "\${FAKE_GH_URL_BASE:-https://github.com/acme/widget}" "\${FAKE_GH_NEW_NUM:-42}"
    ;;
  comment) : ;;
  close)
    if [ -n "\${FAKE_GH_FAIL_CLOSE:-}" ]; then echo 'fake gh: 模拟关闭失败（可能已关闭）' >&2; exit 1; fi
    ;;
  edit) : ;;
esac
`;

interface RunResult {
  status: number;
  stderr: string;
  stdout: string;
  log: string[]; // 每行 issue\t<verb>\t<args...>[\tBODY_FIRST=…\tBODY_BYTES=…]
  mapLines: string[];
}

type Kind =
  // features 新契约八形态（需求文件夹内，文件名模式定 kind）
  | 'need' | 'spec' | 'design' | 'research'
  | 'ticket' | 'review' | 'overview' | 'acceptance'
  // 永久旧形态（横切 / 独立产物不迁入需求文件夹，谱系靠文件名前缀）
  | 'adr' | 'independentResearch' | 'legacyFolder' | 'archIndependent'
  // 迁移过渡旧目录形态（expand–contract 并存窗口）
  | 'oldNeed' | 'oldSpec' | 'oldTicket' | 'oldReview'
  | 'oldFormatProcess' | 'legacyPrefixProcess';

interface SandboxSpec {
  kind: Kind;
  frontmatterStatus: string;
  mapSeed?: string[]; // 预置 github.map 行
  specAnchor?: 'lineage' | 'legacy'; // 旧目录形态定位链所指的盘上 spec 文件
  failAuth?: boolean;
  failCreate?: boolean;
  failClose?: boolean;
  newNum?: string; // 假 gh create 回报的编号（'oops' 模拟解析失败）
  config?: Partial<Record<'TRACKER_REPO', string>>;
  bodyPadBytes?: number; // 超限截断 fixture
  omitGh?: boolean; // gh 缺失场景（PATH 不含假 gh 与真 gh）
  customBase?: string; // 畸形文件名场景
}

const NEED_DIR = 'docs/features/20261122-f5fc-projection-aggregate-per-need';
const FIXTURES: Record<Kind, { dir: string; base: string }> = {
  need: { dir: NEED_DIR, base: 'need.md' },
  spec: { dir: NEED_DIR, base: 'spec-r1.md' },
  design: { dir: NEED_DIR, base: 'design-aggregate-ledger.md' },
  research: { dir: NEED_DIR, base: 'research-01-projection-note.md' },
  ticket: { dir: NEED_DIR, base: 'ticket-01-aggregate-batch.md' },
  review: { dir: NEED_DIR, base: 'review-01.md' },
  overview: { dir: NEED_DIR, base: 'overview-01.md' },
  acceptance: { dir: NEED_DIR, base: 'acceptance-r1.md' },
  adr: { dir: 'docs/adr', base: 'need20261122-f5fc-20261219-76b1-process-tier-gitignore.md' },
  independentResearch: { dir: 'docs/research', base: '20261122-b001-independent-note.md' },
  legacyFolder: { dir: 'docs/features/legacy', base: '0002-tracker-platform-adapters.md' },
  archIndependent: { dir: 'docs/arch', base: 'arch-20261221-ab12-arch-baseline-audit.md' },
  oldNeed: { dir: 'docs/needs', base: '20261122-f5fc-projection-aggregate-per-need.md' },
  oldSpec: { dir: 'docs/specs', base: 'need20261122-f5fc-20261122-cda7-aggregate-issue-per-need.md' },
  oldTicket: { dir: 'docs/tickets', base: 'spec20261122-cda7-20261122-4295-aggregate-projection-batch.md' },
  oldReview: { dir: 'docs/reviews', base: 'spec20261122-cda7-20261122-d003-review-batch.md' },
  oldFormatProcess: { dir: 'docs/reviews', base: '20261122-c005-old-review.md' },
  legacyPrefixProcess: { dir: 'docs/reviews', base: 'spec0004-20261122-c006-legacy-review.md' },
};

const NEED_REL = `${NEED_DIR}/need.md`;
const OLD_NEED_REL = `docs/needs/20261122-f5fc-projection-aggregate-per-need.md`;
const OLD_SPEC_REL = `docs/specs/need20261122-f5fc-20261122-cda7-aggregate-issue-per-need.md`;
const LEGACY_SPEC_REL = 'docs/specs/0004-tracker-platform-adapters.md';
const NEED_NUM = '7';
const NEW_NUM = '42';
const ISSUE_URL = (num: string): string => `https://github.com/acme/widget/issues/${num}`;
// 新旧两代需求单行（第二列恒自身单号，两代语义同构）
const NEED_ROW_NEW = `${NEED_REL}\t${NEED_NUM}\t${ISSUE_URL(NEED_NUM)}`;
const NEED_ROW_OLD = `${OLD_NEED_REL}\t${NEED_NUM}\t${ISSUE_URL(NEED_NUM)}`;

function runAdapter(spec: SandboxSpec): RunResult {
  // mkdtemp 返回逻辑路径（/var/...），适配器用 pwd -P 解析 REPO_ROOT（/private/var/...）——
  // 先 realpath 对齐，否则产物相对路径剥离失败、受理面判定失真（先例 codeup-adapter-stub）
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'github-adapter-')));
  const fakeBin = path.join(root, 'fakebin');
  fs.mkdirSync(fakeBin);
  if (!spec.omitGh) fs.writeFileSync(path.join(fakeBin, 'gh'), FAKE_GH, { mode: 0o755 });
  // 「gh 缺失」场景用受控目录承载 PATH（20261125 排查收口）：旧写法 PATH=/usr/bin:/bin
  // 赌系统无 gh——ubuntu runner 预装真 gh（未认证态）使适配器走「未认证」分支，CI 唯一
  // unit 红且卡死整条流水线（e2e 步从未执行）。注入目录只放脚本 gh 门（command -v 探测）
  // 之前用到的外部命令（github.sh 工具面：dirname/grep/awk），gh 在 PATH 上不可达
  // 即「缺失」语义，与本机/CI 装没装 gh 无关；脚本 gh 前新增外部命令时在此补符号链接。
  const ghlessBin = path.join(root, 'ghlessbin');
  fs.mkdirSync(ghlessBin);
  if (spec.omitGh) {
    // spawnSync 按子进程 env.PATH 解析可执行文件（实测 PATH 不含 bash 即 spawn ENOENT），
    // 受控目录须含 bash 本体：位置取父进程 PATH 解析（spawnSync 不带 env 即查父 PATH）。
    const bashReal = spawnSync('bash', ['-c', 'command -v bash'], { encoding: 'utf8' }).stdout.trim();
    for (const tool of [bashReal, '/usr/bin/dirname', '/usr/bin/grep', '/usr/bin/awk', '/usr/bin/basename', '/usr/bin/env']) {
      fs.symlinkSync(tool, path.join(ghlessBin, path.basename(tool)));
    }
  }
  fs.mkdirSync(path.join(root, '.sdlc', 'trackers'), { recursive: true });
  fs.copyFileSync(ADAPTER, path.join(root, '.sdlc', 'trackers', 'github.sh'));
  fs.writeFileSync(
    path.join(root, '.sdlc', 'config.sh'),
    `TRACKER=github\nTRACKER_REPO="${spec.config?.TRACKER_REPO ?? 'acme/widget'}"\n`,
  );
  if (spec.specAnchor === 'lineage') {
    fs.mkdirSync(path.join(root, 'docs', 'specs'), { recursive: true });
    fs.writeFileSync(path.join(root, OLD_SPEC_REL), '---\nid: 20261122-cda7\nstatus: approved\n---\n# 锚 spec\n');
  } else if (spec.specAnchor === 'legacy') {
    fs.mkdirSync(path.join(root, 'docs', 'specs'), { recursive: true });
    fs.writeFileSync(path.join(root, LEGACY_SPEC_REL), '---\nid: 0004\nstatus: approved\n---\n# legacy 锚\n');
  }
  const fx = FIXTURES[spec.kind];
  fs.mkdirSync(path.join(root, fx.dir), { recursive: true });
  const base = spec.customBase ?? fx.base;
  const rel = path.join(fx.dir, base);
  const pad = spec.bodyPadBytes ? `\n${'x'.repeat(spec.bodyPadBytes)}` : '';
  fs.writeFileSync(
    path.join(root, rel),
    `---\nid: 20261122-f5fc\nstatus: ${spec.frontmatterStatus}\ncreated: 2026-11-22\n---\n# ${spec.kind} 夹具标题\n\n正文。${pad}\n`,
  );
  const mapPath = path.join(root, '.sdlc', 'trackers', 'github.map');
  if (spec.mapSeed !== undefined) fs.writeFileSync(mapPath, spec.mapSeed.join('\n') + '\n');
  const logPath = path.join(root, 'fake-gh.log');

  const env: NodeJS.ProcessEnv = { ...process.env, FAKE_GH_LOG: logPath };
  if (spec.failAuth) env.FAKE_GH_FAIL_AUTH = '1';
  if (spec.failCreate) env.FAKE_GH_FAIL_CREATE = '1';
  if (spec.failClose) env.FAKE_GH_FAIL_CLOSE = '1';
  if (spec.newNum !== undefined) env.FAKE_GH_NEW_NUM = spec.newNum;
  const res = spawnSync('bash', [path.join(root, '.sdlc', 'trackers', 'github.sh'), 'publish', path.join(root, rel)], {
    cwd: root,
    env: spec.omitGh ? { ...process.env, PATH: ghlessBin, FAKE_GH_LOG: logPath } : { ...env, PATH: `${fakeBin}${path.delimiter}${process.env.PATH}` },
    encoding: 'utf-8',
  });

  const result: RunResult = {
    status: res.status ?? -1,
    stderr: res.stderr,
    stdout: res.stdout,
    log: fs.existsSync(logPath) ? fs.readFileSync(logPath, 'utf-8').split('\n').filter((l) => l !== '') : [],
    mapLines: fs.existsSync(mapPath) ? fs.readFileSync(mapPath, 'utf-8').split('\n').filter((l) => l !== '') : [],
  };
  fs.rmSync(root, { recursive: true, force: true });
  return result;
}

const callsOf = (r: RunResult, verb: string): string[] =>
  r.log.filter((l) => l.split('\t')[0] === 'issue' && l.split('\t')[1] === verb);
const fieldOf = (line: string, key: string): string =>
  line.split('\t').find((f) => f.startsWith(`${key}=`))?.slice(key.length + 1) ?? '';

// ── FR-12 kind 判定矩阵（文件名模式逐格，features 新契约）──

test('判定矩阵 knowledge 组：spec-*/design-*/research-* 按文件名判知识档，评论进聚合单、绑定行用新路径', () => {
  for (const kind of ['spec', 'design', 'research'] as const) {
    const r = runAdapter({ kind, frontmatterStatus: 'draft', mapSeed: [NEED_ROW_NEW] });
    assert.equal(r.status, 0, `${kind} 应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
    assert.equal(callsOf(r, 'create').length, 0, `${kind} 评论形态不得新建`);
    assert.equal(callsOf(r, 'close').length, 0, `${kind} 评论形态不得关闭（触发面仅 need）`);
    const comments = callsOf(r, 'comment');
    assert.equal(comments.length, 1, `${kind} 应恰一次评论，实际：${JSON.stringify(r.log)}`);
    assert.ok(comments[0].split('\t').includes(NEED_NUM), `${kind} 评论应挂聚合单 #${NEED_NUM}`);
    const fx = FIXTURES[kind];
    const row = r.mapLines.find((l) => l.startsWith(`${fx.dir}/${fx.base}`));
    assert.ok(row !== undefined, `${kind} 账本应有新路径绑定行，实际：${JSON.stringify(r.mapLines)}`);
    assert.equal(row.split('\t')[1], NEED_NUM, '知识档绑定行第二列应记需求单单号');
    assert.equal(row.split('\t')[2], '', '评论形态绑定行第三列应留空');
    assert.equal(r.mapLines.length, 2, `${kind} 账本应为需求单行 + 一条新增绑定行，实际：${JSON.stringify(r.mapLines)}`);
    assert.equal(r.mapLines[0], NEED_ROW_NEW, '既有需求单行应逐字节保留（历史行未改写）');
  }
});

test('判定矩阵 process 组：review-*/overview-*/acceptance-* 按文件名判过程档，needId 走文件夹成员资格、绑定行照旧落', () => {
  for (const kind of ['review', 'overview', 'acceptance'] as const) {
    const r = runAdapter({ kind, frontmatterStatus: 'draft', mapSeed: [NEED_ROW_NEW] });
    assert.equal(r.status, 0, `${kind} 应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
    assert.equal(callsOf(r, 'create').length, 0, `${kind} 过程档评论形态不得新建`);
    const comments = callsOf(r, 'comment');
    assert.equal(comments.length, 1, `${kind} 应恰一次评论，实际：${JSON.stringify(r.log)}`);
    assert.ok(comments[0].split('\t').includes(NEED_NUM), `${kind} 评论应挂聚合单 #${NEED_NUM}`);
    const fx = FIXTURES[kind];
    const row = r.mapLines.find((l) => l.startsWith(`${fx.dir}/${fx.base}`));
    assert.ok(row !== undefined, `${kind} 账本应有新路径绑定行，实际：${JSON.stringify(r.mapLines)}`);
    assert.equal(row.split('\t')[1], NEED_NUM, '过程档绑定行第二列应记需求单单号');
    assert.equal(r.mapLines[0], NEED_ROW_NEW, '既有需求单行应逐字节保留（历史行未改写）');
  }
});

test('判定矩阵 ticket-*.md：按文件名判票，不入聚合投影且零调用零记账', () => {
  const r = runAdapter({ kind: 'ticket', frontmatterStatus: 'ready' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.ok(r.stderr.includes('票不入聚合投影'), `stderr 应说明票跳过，实际：${r.stderr}`);
  assert.ok(r.stderr.includes('commit'), `stderr 应说明审计留痕转 commit 引用，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, `零平台调用，实际：${JSON.stringify(r.log)}`);
  assert.equal(r.mapLines.length, 0, '票不得进账本');
});

// ── need 形态（features need.md）──

test('publish need.md 首投：一次建单（标题=一级标题、正文首行盘上指针）+ 需求单行三字段用新路径', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const creates = callsOf(r, 'create');
  assert.equal(creates.length, 1, `应恰一次建单，实际调用日志：${JSON.stringify(r.log)}`);
  assert.ok(creates[0].includes('need 夹具标题'), `标题应取产物一级标题，实际：${creates[0]}`);
  assert.ok(fieldOf(creates[0], 'BODY_FIRST').startsWith(`> 盘上产物：${NEED_REL}`), `正文首行应为盘上指针行，实际：${fieldOf(creates[0], 'BODY_FIRST')}`);
  assert.equal(r.mapLines.length, 1, `账本应新增一行，实际：${JSON.stringify(r.mapLines)}`);
  assert.equal(r.mapLines[0], `${NEED_REL}\t${NEW_NUM}\t${ISSUE_URL(NEW_NUM)}`);
  assert.equal(callsOf(r, 'close').length, 0, '活跃态不得关闭');
});

test('publish need.md status=fulfilled：建单后 close --reason completed 附注评', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'fulfilled' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const closes = callsOf(r, 'close');
  assert.equal(closes.length, 1, `应恰一次关闭，实际：${JSON.stringify(r.log)}`);
  assert.ok(closes[0].includes('completed'), `reason 应为 completed，实际：${closes[0]}`);
  assert.ok(closes[0].includes('产物已终态收口'), '关闭应附注评');
});

test('publish need.md status=rejected：close --reason not_planned', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'rejected' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const closes = callsOf(r, 'close');
  assert.equal(closes.length, 1, `应恰一次关闭，实际：${JSON.stringify(r.log)}`);
  assert.ok(closes[0].includes('not_planned'), `reason 应为 not_planned，实际：${closes[0]}`);
});

test('publish need.md 重投（新路径行已存在）：向既有单追加评论，零编辑零新建、账本不变', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed', mapSeed: [NEED_ROW_NEW] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.equal(callsOf(r, 'create').length, 0, '重投不得新建');
  assert.equal(callsOf(r, 'edit').length, 0, '时间线不可变：不得调用编辑接口');
  const comments = callsOf(r, 'comment');
  assert.equal(comments.length, 1, `应恰一次评论，实际：${JSON.stringify(r.log)}`);
  assert.ok(comments[0].split('\t').includes(NEED_NUM), `评论应挂既有单 #${NEED_NUM}，实际：${comments[0]}`);
  assert.deepEqual(r.mapLines, [NEED_ROW_NEW], '账本行数应不变');
});

test('迁移改路兜底：旧路径需求单行在账、新路径 need.md 重投——恒走既有聚合单，账本零改动', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed', mapSeed: [NEED_ROW_OLD] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.equal(callsOf(r, 'create').length, 0, '同产物换路径重投影不得新建聚合单（时间线不可变）');
  const comments = callsOf(r, 'comment');
  assert.equal(comments.length, 1, `应恰一次评论，实际：${JSON.stringify(r.log)}`);
  assert.ok(comments[0].split('\t').includes(NEED_NUM), `评论应落既有聚合单 #${NEED_NUM}，实际：${comments[0]}`);
  assert.deepEqual(r.mapLines, [NEED_ROW_OLD], '账本应零改动（历史行未改写、已记账产物不重复记账）');
});

test('已关闭聚合单重复终态 publish：关闭非零留痕 stderr，仍 exit 0 且评论已追加', () => {
  const r = runAdapter({
    kind: 'need',
    frontmatterStatus: 'fulfilled',
    mapSeed: [NEED_ROW_NEW],
    failClose: true,
  });
  assert.equal(r.status, 0, `关闭失败应留痕不阻断，实际 exit ${r.status}`);
  assert.ok(r.stderr.includes('终态关闭失败'), `stderr 应留痕，实际：${r.stderr}`);
  assert.equal(callsOf(r, 'comment').length, 1, '重复 publish 仍应追加评论');
  assert.deepEqual(r.mapLines, [NEED_ROW_NEW], '账本行数应不变');
});

// ── FR-8 知识档评论形态与账本共账 ──

test('publish 知识档而账本无其需求单行：警告先投影对应 need、零调用 exit 0', () => {
  const r = runAdapter({ kind: 'spec', frontmatterStatus: 'draft', mapSeed: [] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('先投影对应 need'), `stderr 应指明先投影 need，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, '零平台调用');
});

test('旧代际账本共存：定位恒走需求单行（非旧自身单号 99），历史行逐字节保留，新增绑定行用新路径', () => {
  const r = runAdapter({
    kind: 'spec',
    frontmatterStatus: 'approved',
    mapSeed: [`${OLD_NEED_REL}\t${NEED_NUM}\t`, `${OLD_SPEC_REL}\t99\t`],
  });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const comments = callsOf(r, 'comment');
  assert.equal(comments.length, 1, '应追加评论');
  assert.ok(comments[0].split('\t').includes(NEED_NUM), `评论应落聚合单 #${NEED_NUM}（非旧单 99），实际：${comments[0]}`);
  assert.equal(r.mapLines.length, 3, '账本 = 两条历史行 + 一条新路径绑定行');
  assert.deepEqual(r.mapLines.slice(0, 2), [`${OLD_NEED_REL}\t${NEED_NUM}\t`, `${OLD_SPEC_REL}\t99\t`], '历史行应逐字节保留');
  assert.ok(r.mapLines[2].startsWith(`${FIXTURES.spec.dir}/`), `新增绑定行应用新路径，实际：${r.mapLines[2]}`);
  assert.equal(r.mapLines[2].split('\t')[1], NEED_NUM, '新绑定行第二列应记需求单单号');
});

test('横切 adr（旧形态 need 谱系前缀）：知识档评论进聚合单，绑定行按盘上路径记账', () => {
  const r = runAdapter({ kind: 'adr', frontmatterStatus: 'accepted', mapSeed: [NEED_ROW_NEW] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const comments = callsOf(r, 'comment');
  assert.equal(comments.length, 1, `应恰一次评论，实际：${JSON.stringify(r.log)}`);
  assert.ok(comments[0].split('\t').includes(NEED_NUM), '评论应挂聚合单');
  assert.equal(callsOf(r, 'close').length, 0, '知识档终态不触发关闭');
  const fx = FIXTURES.adr;
  const row = r.mapLines.find((l) => l.startsWith(`${fx.dir}/${fx.base}`));
  assert.ok(row !== undefined, `账本应有 adr 行，实际：${JSON.stringify(r.mapLines)}`);
  assert.equal(row.split('\t')[1], NEED_NUM, 'adr 绑定行第二列应记需求单单号');
});

test('publish 独立知识档（顶层 research/ 无谱系）：跳过并说明无 need 谱系，零调用', () => {
  const r = runAdapter({ kind: 'independentResearch', frontmatterStatus: 'accepted' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('无 need 谱系'), `stderr 应说明无谱系跳过，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, '零平台调用');
});

test('publish legacy 归置产物（需求文件夹无 ID 段）：跳过并说明无 need 谱系，零调用', () => {
  const r = runAdapter({ kind: 'legacyFolder', frontmatterStatus: 'approved' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('无 need 谱系'), `stderr 应说明无谱系跳过，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, '零平台调用');
});

test('publish arch 独立审查档（docs/arch/ 过受理门、无谱系）：按独立知识档跳过，零调用零记账', () => {
  const r = runAdapter({ kind: 'archIndependent', frontmatterStatus: 'accepted', mapSeed: [NEED_ROW_NEW] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.ok(r.stderr.includes('无 need 谱系'), `stderr 应说明无谱系跳过，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, '零平台调用');
  assert.deepEqual(r.mapLines, [NEED_ROW_NEW], '账本除种子需求单行外零新增');
});

// ── 迁移过渡旧目录形态（expand–contract 并存窗口，行为零变化）──

test('旧目录形态：old need 精确行重投评论、账本不变', () => {
  const r = runAdapter({ kind: 'oldNeed', frontmatterStatus: 'confirmed', mapSeed: [NEED_ROW_OLD] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.equal(callsOf(r, 'create').length, 0, '重投不得新建');
  const comments = callsOf(r, 'comment');
  assert.equal(comments.length, 1, `应恰一次评论，实际：${JSON.stringify(r.log)}`);
  assert.ok(comments[0].split('\t').includes(NEED_NUM), '评论应挂既有单');
  assert.deepEqual(r.mapLines, [NEED_ROW_OLD], '账本应不变');
});

test('旧目录形态：old need 无账本行照常建单记账（旧行为零变化）', () => {
  const r = runAdapter({ kind: 'oldNeed', frontmatterStatus: 'confirmed' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.equal(callsOf(r, 'create').length, 1, '应建单');
  assert.equal(r.mapLines.length, 1, '账本应新增一行');
  assert.equal(r.mapLines[0].split('\t')[0], OLD_NEED_REL, '账本行首列应为旧路径');
});

test('旧目录形态：旧 spec（need 谱系前缀）评论进聚合单并记账', () => {
  const r = runAdapter({ kind: 'oldSpec', frontmatterStatus: 'approved', mapSeed: [NEED_ROW_OLD] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const comments = callsOf(r, 'comment');
  assert.equal(comments.length, 1, `应恰一次评论，实际：${JSON.stringify(r.log)}`);
  assert.ok(comments[0].split('\t').includes(NEED_NUM), '评论应挂聚合单');
  const row = r.mapLines.find((l) => l.startsWith(`${FIXTURES.oldSpec.dir}/`));
  assert.ok(row !== undefined, `账本应有旧路径 spec 行，实际：${JSON.stringify(r.mapLines)}`);
  assert.equal(row.split('\t')[1], NEED_NUM, '绑定行第二列应记需求单单号');
});

test('旧目录形态：旧评审（spec 名义归属定位链）评论进聚合单并记账', () => {
  const r = runAdapter({
    kind: 'oldReview',
    frontmatterStatus: 'draft',
    mapSeed: [NEED_ROW_OLD],
    specAnchor: 'lineage',
  });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const comments = callsOf(r, 'comment');
  assert.equal(comments.length, 1, `应恰一次评论，实际：${JSON.stringify(r.log)}`);
  assert.ok(comments[0].split('\t').includes(NEED_NUM), '评论应挂聚合单');
  const row = r.mapLines.find((l) => l.startsWith(`${FIXTURES.oldReview.dir}/`));
  assert.ok(row !== undefined, `账本应有旧路径评审行，实际：${JSON.stringify(r.mapLines)}`);
  assert.equal(row.split('\t')[1], NEED_NUM, '绑定行第二列应记需求单单号');
});

test('旧目录形态：过程档定位不到其 spec 文件——警告缺环 exit 0、零调用', () => {
  const r = runAdapter({ kind: 'oldReview', frontmatterStatus: 'draft', mapSeed: [NEED_ROW_OLD] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('找不到'), `stderr 应指明定位缺环，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, '零平台调用');
});

test('旧目录形态：过程档所指 spec 为 legacy 无谱系——警告 legacy 链不解析 exit 0、零调用', () => {
  const r = runAdapter({
    kind: 'legacyPrefixProcess',
    frontmatterStatus: 'draft',
    mapSeed: [NEED_ROW_OLD],
    specAnchor: 'legacy',
  });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('legacy'), `stderr 应说明 legacy 链不解析，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, '零平台调用');
});

test('旧目录形态：旧取号过程档（文件名无 spec 前缀）——警告定位链缺环 exit 0、零调用', () => {
  const r = runAdapter({
    kind: 'oldFormatProcess',
    frontmatterStatus: 'draft',
    mapSeed: [NEED_ROW_OLD],
    specAnchor: 'lineage',
  });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('spec 名义归属前缀'), `stderr 应说明无名义归属前缀，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, '零平台调用');
});

test('旧目录形态：旧取号票跳过——stderr 说明票不入聚合投影且审计留痕转 commit 引用', () => {
  const r = runAdapter({ kind: 'oldTicket', frontmatterStatus: 'ready' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.ok(r.stderr.includes('票不入聚合投影'), `stderr 应说明票跳过，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, '零平台调用');
  assert.equal(r.mapLines.length, 0, '票不得进账本');
});

// ── 基础设施与错误路径 ──

test('gh 缺失：明确警告跳过 exit 0、零调用', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed', omitGh: true });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('gh 未安装'), `stderr 应点名 gh 缺失，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, '零平台调用');
});

test('gh 未认证：明确警告跳过 exit 0、零调用', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed', failAuth: true });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('未认证'), `stderr 应点名未认证，实际：${r.stderr}`);
  assert.equal(r.log.filter((l) => !l.startsWith('auth')).length, 0, '除认证探测外零调用');
});

test('gh 建单失败：警告跳过不记账 exit 0', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed', failCreate: true });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('创建失败'), `stderr 应说明创建失败，实际：${r.stderr}`);
  assert.equal(r.mapLines.length, 0, '失败不得记账');
});

test('gh 建单输出无法解析编号：警告跳过不记账、文案指明人工核对', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed', newNum: 'oops' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('无法从 gh 输出解析 issue 编号'), `stderr 应说明解析失败，实际：${r.stderr}`);
  assert.ok(r.stderr.includes('人工核对'), '文案应指明人工核对（单可能已创建）');
  assert.equal(r.mapLines.length, 0, '失败不得记账');
});

test('文件名不符合产物命名：调用错误 exit 1', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed', customBase: 'badname.md' });
  assert.equal(r.status, 1, `畸形名应 exit 1，实际 ${r.status}，stderr：${r.stderr}`);
});

test('文件名含控制字符（内嵌 LF）：白名单前拒入 exit 1', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed', customBase: 'bad\nname.md' });
  assert.equal(r.status, 1, `控制字符名应 exit 1，实际 ${r.status}，stderr：${r.stderr}`);
  assert.ok(r.stderr.includes('控制字符'), `stderr 应点名控制字符拒入，实际：${r.stderr}`);
});

test('正文超 60000 字节：截断注记、投影不因超限失败', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed', bodyPadBytes: 61000 });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const creates = callsOf(r, 'create');
  assert.equal(creates.length, 1, '超限仍应建单');
  const bytes = Number(fieldOf(creates[0], 'BODY_BYTES'));
  assert.ok(bytes < 61000, `正文应被截断（原始 61000+），实际 ${bytes} 字节`);
  assert.ok(bytes > 60000, `截断应保留至上限附近，实际 ${bytes} 字节`);
});
