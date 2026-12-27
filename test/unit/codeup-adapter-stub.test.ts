// codeup 适配器进程级替身测试（features 布局投影适配：spec 20261227-9c0f 票 20261227-0001；
// 上游契约 spec 20261119-20b1 / 20261122-cda7 聚合口径语义不变，受理判定由目录模式改
// 文件名模式 + 需求文件夹成员资格）。
//
// seam = 适配器外部可观察行为（先例：spec 0004 以 PATH 替身断言适配器调用面，该套件形态
// 已随测试框架迁移演进，本轮新落执行器）：以假 curl（PATH 前置）钉住调用序列、退出码、
// stderr 文案与映射文件副作用。期望值独立来源 = METHOD §7.1 受理面表 + spec 20261227-9c0f
// 实现决策 5 的文件名模式字面契约（创建 category=Req、终态关闭 {"status":"100014"} /
// {"status":"141230"}、映射三字段记账、幂等追加、受理面跳过），不由实现推导。替身只钉替身
// 契约：真实链路语义由集成级人工段背书（stub-fidelity-integration 纪律）。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const ADAPTER = path.join(packageRoot, '.sdlc', 'trackers', 'codeup.sh');

// ── 假 curl：记录 <method>\t<url>\t<data> 后回预制 200 响应；FAKE_CURL_FAIL_METHOD 命中即模拟网络失败 ──
const FAKE_CURL = `#!/bin/sh
log="\${FAKE_CURL_LOG:?}"
body="\${FAKE_CURL_BODY:?}"
method=POST; url=''; data=''
while [ $# -gt 0 ]; do
  case "$1" in
    -X) method=$2; shift 2 ;;
    --data) data=$2; shift 2 ;;
    -H|--header|-w|--write-out) shift 2 ;;
    -*) shift ;;
    *) [ -z "$url" ] && url=$1; shift ;;
  esac
done
printf '%s\\t%s\\t%s\\n' "$method" "$url" "$data" >> "$log"
if [ -n "\${FAKE_CURL_FAIL_METHOD:-}" ] && [ "$method" = "$FAKE_CURL_FAIL_METHOD" ]; then
  echo 'fake curl: 模拟平台非零（网络失败）' >&2
  exit 22
fi
cat "$body"
printf '\\n200'
`;

// 预制响应体：create 调用从中解析 workitemIdentifier，其余调用不读内容
const CANNED_BODY = '{"workitemIdentifier":"REQWID-1","success":true}\n';

interface RunResult {
  status: number;
  stderr: string;
  stdout: string;
  log: string[]; // 每行 <method>\t<url>\t<data>
  mapLines: string[];
}

type Kind =
  // features 新契约八形态（需求文件夹内，文件名模式定 kind）
  | 'need' | 'spec' | 'design' | 'research'
  | 'ticket' | 'review' | 'overview' | 'acceptance'
  // 永久旧形态（横切 / 独立产物不迁入需求文件夹，谱系靠文件名前缀）
  | 'adr' | 'independentResearch' | 'legacyFolder' | 'archIndependent'
  // 迁移过渡旧目录形态（expand–contract 并存窗口）
  | 'oldNeed' | 'oldSpec' | 'oldTicket';

interface SandboxSpec {
  kind: Kind;
  frontmatterStatus: string;
  mapSeed?: string[]; // 预置 codeup.map 行
  failMethod?: string; // 命中该 HTTP method 即模拟非零
  config?: Partial<Record<'TRACKER_REPO' | 'CODEUP_TOKEN' | 'CODEUP_ASSIGNEE' | 'CODEUP_WORKITEM_TYPE', string>>;
  customBase?: string; // 畸形文件名场景
}

const CONFIG_DEFAULTS = {
  TRACKER_REPO: 'org1/space1',
  CODEUP_TOKEN: 'pt-test',
  CODEUP_ASSIGNEE: 'user-1',
  CODEUP_WORKITEM_TYPE: 'req-type-1',
} as const;

const NEED_DIR = 'docs/features/20261119-f5fc-codeup-mcp-projection';
const FIXTURES: Record<Kind, { dir: string; base: string }> = {
  need: { dir: NEED_DIR, base: 'need.md' },
  spec: { dir: NEED_DIR, base: 'spec-r1.md' },
  design: { dir: NEED_DIR, base: 'design-codeup-projection.md' },
  research: { dir: NEED_DIR, base: 'research-01-codeup-note.md' },
  ticket: { dir: NEED_DIR, base: 'ticket-01-codeup-batch.md' },
  review: { dir: NEED_DIR, base: 'review-01.md' },
  overview: { dir: NEED_DIR, base: 'overview-01.md' },
  acceptance: { dir: NEED_DIR, base: 'acceptance-r1.md' },
  adr: { dir: 'docs/adr', base: 'need20261119-f5fc-20261119-20b1-codeup-mcp-projection.md' },
  independentResearch: { dir: 'docs/research', base: '20261110-36c4-independent-note.md' },
  legacyFolder: { dir: 'docs/features/legacy', base: '0002-tracker-platform-adapters.md' },
  archIndependent: { dir: 'docs/arch', base: 'arch-20261221-ab12-arch-baseline-audit.md' },
  oldNeed: { dir: 'docs/needs', base: '20261119-f5fc-codeup-mcp-projection.md' },
  oldSpec: { dir: 'docs/specs', base: 'need20261119-f5fc-20261119-20b1-codeup-mcp-projection.md' },
  oldTicket: { dir: 'docs/tickets', base: 'spec20261119-20b1-20261119-2521-codeup-mcp-projection.md' },
};

const NEED_REL = `${NEED_DIR}/need.md`;
const OLD_NEED_REL = `docs/needs/20261119-f5fc-codeup-mcp-projection.md`;
const OLD_SPEC_REL = `docs/specs/need20261119-f5fc-20261119-20b1-codeup-mcp-projection.md`;
// 新旧两代需求单行（第二列恒自身工作项标识，两代语义同构）
const NEED_ROW_NEW = `${NEED_REL}\tREQWID-1\t`;
const NEED_ROW_OLD = `${OLD_NEED_REL}\tREQWID-1\t`;

function runAdapter(spec: SandboxSpec): RunResult {
  // mkdtemp 返回逻辑路径（/var/...），适配器用 pwd -P 解析 REPO_ROOT（/private/var/...）——
  // 先 realpath 对齐，否则产物相对路径剥离失败、受理面判定失真
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'codeup-adapter-')));
  const fakeBin = path.join(root, 'fakebin');
  fs.mkdirSync(fakeBin);
  fs.writeFileSync(path.join(fakeBin, 'curl'), FAKE_CURL, { mode: 0o755 });
  fs.mkdirSync(path.join(root, '.sdlc', 'trackers'), { recursive: true });
  fs.copyFileSync(ADAPTER, path.join(root, '.sdlc', 'trackers', 'codeup.sh'));
  fs.writeFileSync(
    path.join(root, '.sdlc', 'config.sh'),
    `TRACKER=codeup\n${Object.entries({ ...CONFIG_DEFAULTS, ...spec.config })
      .map(([k, v]) => `${k}="${v}"`)
      .join('\n')}\n`,
  );
  const fx = FIXTURES[spec.kind];
  fs.mkdirSync(path.join(root, fx.dir), { recursive: true });
  const base = spec.customBase ?? fx.base;
  const fileRel = path.join(fx.dir, base);
  fs.writeFileSync(
    path.join(root, fileRel),
    `---\nid: 20261119-f5fc\nstatus: ${spec.frontmatterStatus}\ncreated: 2026-11-19\n---\n# ${spec.kind} 夹具标题\n\n正文。\n`,
  );
  const mapPath = path.join(root, '.sdlc', 'trackers', 'codeup.map');
  if (spec.mapSeed !== undefined) {
    fs.writeFileSync(mapPath, spec.mapSeed.join('\n') + '\n');
  }
  const logPath = path.join(root, 'fake-curl.log');
  const bodyPath = path.join(root, 'fake-curl-body.json');
  fs.writeFileSync(bodyPath, CANNED_BODY);

  const res = spawnSync('bash', [path.join(root, '.sdlc', 'trackers', 'codeup.sh'), 'publish', path.join(root, fileRel)], {
    cwd: root,
    env: {
      ...process.env,
      PATH: `${fakeBin}${path.delimiter}${process.env.PATH}`,
      FAKE_CURL_LOG: logPath,
      FAKE_CURL_BODY: bodyPath,
      ...(spec.failMethod ? { FAKE_CURL_FAIL_METHOD: spec.failMethod } : {}),
    },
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

// 端点形态照旧契约：spaceIdentifier 在请求体内，URL 只含 organizationId（先例：spec 0004 适配器）
const CREATE_URL = 'https://devops.cn-hangzhou.aliyuncs.com/organization/org1/workitem';
const COMMENT_URL = 'https://devops.cn-hangzhou.aliyuncs.com/organization/org1/workitems/comment';
const CLOSE_URL = 'https://devops.cn-hangzhou.aliyuncs.com/organization/org1/workitem/REQWID-1';

const callsTo = (log: RunResult['log'], url: string): string[] => log.filter((l) => l.split('\t')[1] === url);
const callsWithMethod = (log: RunResult['log'], method: string): string[] => log.filter((l) => l.split('\t')[0] === method);

// ── FR-12 kind 判定矩阵（文件名模式逐格，features 新契约；codeup 腿过程档全不入云效）──

test('判定矩阵 knowledge 组：spec-*/design-*/research-* 按文件名判知识档，评论进需求单、绑定行用新路径', () => {
  for (const kind of ['spec', 'design', 'research'] as const) {
    const r = runAdapter({ kind, frontmatterStatus: 'draft', mapSeed: [NEED_ROW_NEW] });
    assert.equal(r.status, 0, `${kind} 应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
    assert.equal(callsTo(r.log, CREATE_URL).length, 0, `${kind} 评论形态不得新建工作项`);
    const comments = callsTo(r.log, COMMENT_URL);
    assert.equal(comments.length, 1, `${kind} 应恰一次评论调用，实际：${JSON.stringify(r.log)}`);
    assert.ok(comments[0].includes('"workitemIdentifier":"REQWID-1"'), `${kind} 评论应挂 need 需求单下`);
    assert.ok(comments[0].includes('"formatType":"MARKDOWN"'), `${kind} 评论应为 MARKDOWN 形态`);
    const fx = FIXTURES[kind];
    const row = r.mapLines.find((l) => l.startsWith(`${fx.dir}/${fx.base}`));
    assert.ok(row !== undefined, `${kind} 映射应有新路径绑定行，实际：${JSON.stringify(r.mapLines)}`);
    assert.equal(row.split('\t')[1], 'REQWID-1', '知识档绑定行第二列应记其承载 need 的工作项标识');
    assert.equal(r.mapLines.length, 2, `${kind} 映射应为 need 行 + 一条新增绑定行，实际：${JSON.stringify(r.mapLines)}`);
    assert.equal(r.mapLines[0], NEED_ROW_NEW, '既有 need 行应逐字节保留（历史行未改写）');
  }
});

test('判定矩阵 process 组：ticket-*/review-*/overview-*/acceptance-* 按文件名判过程档，全不入云效', () => {
  for (const kind of ['ticket', 'review', 'overview', 'acceptance'] as const) {
    const r = runAdapter({ kind, frontmatterStatus: 'ready', mapSeed: [NEED_ROW_NEW] });
    assert.equal(r.status, 0, `${kind} 应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
    assert.ok(r.stderr.includes('过程档不入云效'), `${kind} stderr 应说明过程档跳过，实际：${r.stderr}`);
    assert.equal(r.log.length, 0, `${kind} 不得有任何 HTTP 调用，实际：${JSON.stringify(r.log)}`);
    assert.equal(r.mapLines.length, 1, `${kind} 不得进映射（仅保留种子 need 行）`);
    assert.equal(r.mapLines[0], NEED_ROW_NEW, '既有 need 行应逐字节保留');
  }
});

// ── need 形态（features need.md）──

test('publish need.md（活跃态）：一次建单（category=Req）+ 一次评论、无状态更新调用、映射新增一行用新路径', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const creates = callsTo(r.log, CREATE_URL);
  assert.equal(creates.length, 1, `应恰一次 CreateWorkitemV2，实际调用日志：${JSON.stringify(r.log)}`);
  assert.ok(creates[0].includes('"category":"Req"'), `建单应 category=Req，实际：${creates[0]}`);
  const comments = callsTo(r.log, COMMENT_URL);
  assert.equal(comments.length, 1, `应恰一次评论调用，实际调用日志：${JSON.stringify(r.log)}`);
  assert.ok(comments[0].includes('盘上产物：docs/features/'), '评论正文首行应带盘上指针');
  assert.equal(callsWithMethod(r.log, 'PUT').length, 0, '活跃态不得有状态更新调用');
  assert.equal(r.mapLines.length, 1, `映射应新增一行，实际：${JSON.stringify(r.mapLines)}`);
  assert.equal(r.mapLines[0].split('\t')[0], NEED_REL);
  assert.equal(r.mapLines[0].split('\t')[1], 'REQWID-1', '映射第二列应记响应中的工作项标识');
});

test('publish need.md（status=done）：终态关闭调用收到 {"status":"100014"}', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'done' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const closes = callsTo(r.log, CLOSE_URL);
  assert.equal(closes.length, 1, `应恰一次终态关闭调用，实际调用日志：${JSON.stringify(r.log)}`);
  assert.equal(closes[0].split('\t')[0], 'PUT', '关闭应为 PUT UpdateWorkitem');
  assert.equal(closes[0].split('\t')[2], '{"status":"100014"}', `关闭体应为已完成状态，实际：${closes[0]}`);
});

test('publish need.md（status=rejected）：终态关闭调用收到 {"status":"141230"}', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'rejected' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const closes = callsTo(r.log, CLOSE_URL);
  assert.equal(closes.length, 1, `应恰一次终态关闭调用，实际调用日志：${JSON.stringify(r.log)}`);
  assert.equal(closes[0].split('\t')[2], '{"status":"141230"}', `关闭体应为已取消状态，实际：${closes[0]}`);
});

test('已关闭工作项重复终态 publish：关闭非零按失败留痕，仍 exit 0', () => {
  const r = runAdapter({
    kind: 'need',
    frontmatterStatus: 'done',
    mapSeed: [NEED_ROW_NEW],
    failMethod: 'PUT',
  });
  assert.equal(r.status, 0, `关闭失败应留痕不阻断，实际 exit ${r.status}`);
  assert.ok(r.stderr.includes('终态关闭失败'), `stderr 应留痕关闭失败，实际：${r.stderr}`);
  assert.equal(callsTo(r.log, COMMENT_URL).length, 1, '重复 publish 仍应追加评论');
  assert.deepEqual(r.mapLines, [NEED_ROW_NEW], '映射行数应不变');
});

test('publish need.md 重投（新路径行已存在）：幂等追加评论不新建，映射行数不变', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed', mapSeed: [NEED_ROW_NEW] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.equal(callsTo(r.log, CREATE_URL).length, 0, '重复 publish 不得新建');
  assert.equal(callsTo(r.log, COMMENT_URL).length, 1, '重复 publish 应追加评论');
  assert.equal(callsWithMethod(r.log, 'PUT').length, 0, '活跃态二次 publish 无状态更新调用');
  assert.deepEqual(r.mapLines, [NEED_ROW_NEW], '映射行数应不变');
});

test('迁移改路兜底：旧路径 need 行在账、新路径 need.md 重投——恒走既有需求单，映射零改动', () => {
  const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed', mapSeed: [NEED_ROW_OLD] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.equal(callsTo(r.log, CREATE_URL).length, 0, '同产物换路径重投影不得新建工作项（时间线不可变）');
  const comments = callsTo(r.log, COMMENT_URL);
  assert.equal(comments.length, 1, `应恰一次评论调用，实际：${JSON.stringify(r.log)}`);
  assert.ok(comments[0].includes('"workitemIdentifier":"REQWID-1"'), '评论应落既有需求单下');
  assert.deepEqual(r.mapLines, [NEED_ROW_OLD], '映射应零改动（历史行未改写、已记账产物不重复记账）');
});

// ── FR-8 知识档评论形态与账本共账 ──

test('publish 知识档而映射无其 need 记录：跳过并指明先投影对应 need，零 HTTP 调用', () => {
  const r = runAdapter({ kind: 'spec', frontmatterStatus: 'approved', mapSeed: [] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('先投影对应 need'), `stderr 应指明先投影 need，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, `不得有任何 HTTP 调用，实际：${JSON.stringify(r.log)}`);
});

test('旧代际账本共存：定位恒走需求单行，历史行逐字节保留，新增绑定行用新路径', () => {
  const r = runAdapter({
    kind: 'spec',
    frontmatterStatus: 'approved',
    mapSeed: [`${OLD_NEED_REL}\tREQWID-1\t`, `${OLD_SPEC_REL}\tOLDWID-9\t`],
  });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const comments = callsTo(r.log, COMMENT_URL);
  assert.equal(comments.length, 1, '应追加评论');
  assert.ok(comments[0].includes('"workitemIdentifier":"REQWID-1"'), '评论应落需求单 REQWID-1（非旧代际 OLDWID-9）');
  assert.equal(r.mapLines.length, 3, '映射 = 两条历史行 + 一条新路径绑定行');
  assert.deepEqual(r.mapLines.slice(0, 2), [`${OLD_NEED_REL}\tREQWID-1\t`, `${OLD_SPEC_REL}\tOLDWID-9\t`], '历史行应逐字节保留');
  assert.ok(r.mapLines[2].startsWith(`${FIXTURES.spec.dir}/`), `新增绑定行应用新路径，实际：${r.mapLines[2]}`);
  assert.equal(r.mapLines[2].split('\t')[1], 'REQWID-1', '新绑定行第二列应记需求单工作项标识');
});

test('横切 adr（旧形态 need 谱系前缀）：知识档评论进需求单，绑定行按盘上路径记账', () => {
  const r = runAdapter({ kind: 'adr', frontmatterStatus: 'accepted', mapSeed: [NEED_ROW_NEW] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  const comments = callsTo(r.log, COMMENT_URL);
  assert.equal(comments.length, 1, `应恰一次评论调用，实际：${JSON.stringify(r.log)}`);
  assert.ok(comments[0].includes('"workitemIdentifier":"REQWID-1"'), '评论应挂 need 需求单下');
  const fx = FIXTURES.adr;
  const row = r.mapLines.find((l) => l.startsWith(`${fx.dir}/${fx.base}`));
  assert.ok(row !== undefined, `映射应有 adr 行，实际：${JSON.stringify(r.mapLines)}`);
  assert.equal(row.split('\t')[1], 'REQWID-1', 'adr 绑定行第二列应记其承载 need 的工作项标识');
});

test('publish 独立知识档（顶层 research/ 无谱系）：跳过并说明无 need 谱系，零 HTTP 调用', () => {
  const r = runAdapter({ kind: 'independentResearch', frontmatterStatus: 'accepted' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('无 need 谱系'), `stderr 应说明无谱系跳过，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, `不得有任何 HTTP 调用，实际：${JSON.stringify(r.log)}`);
});

test('publish legacy 归置产物（需求文件夹无 ID 段）：跳过并说明无 need 谱系，零 HTTP 调用', () => {
  const r = runAdapter({ kind: 'legacyFolder', frontmatterStatus: 'approved' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}`);
  assert.ok(r.stderr.includes('无 need 谱系'), `stderr 应说明无谱系跳过，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, `不得有任何 HTTP 调用，实际：${JSON.stringify(r.log)}`);
});

test('publish arch 独立审查档（docs/arch/ 过受理门、无谱系）：按独立知识档跳过，零 HTTP 调用零记账', () => {
  const r = runAdapter({ kind: 'archIndependent', frontmatterStatus: 'accepted', mapSeed: [NEED_ROW_NEW] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.ok(r.stderr.includes('无 need 谱系'), `stderr 应说明无谱系跳过，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, `不得有任何 HTTP 调用，实际：${JSON.stringify(r.log)}`);
  assert.deepEqual(r.mapLines, [NEED_ROW_NEW], '映射除种子需求单行外零新增');
});

// ── 迁移过渡旧目录形态（expand–contract 并存窗口，行为零变化）──

test('旧目录形态：old need 精确行重投评论、映射不变', () => {
  const r = runAdapter({ kind: 'oldNeed', frontmatterStatus: 'confirmed', mapSeed: [NEED_ROW_OLD] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.equal(callsTo(r.log, CREATE_URL).length, 0, '重投不得新建');
  assert.equal(callsTo(r.log, COMMENT_URL).length, 1, '应追加评论');
  assert.deepEqual(r.mapLines, [NEED_ROW_OLD], '映射应不变');
});

test('旧目录形态：old need 无映射行照常建单记账（旧行为零变化）', () => {
  const r = runAdapter({ kind: 'oldNeed', frontmatterStatus: 'confirmed' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.equal(callsTo(r.log, CREATE_URL).length, 1, '应建单');
  assert.equal(r.mapLines.length, 1, '映射应新增一行');
  assert.equal(r.mapLines[0].split('\t')[0], OLD_NEED_REL, '映射行首列应为旧路径');
});

test('旧目录形态：旧 spec（need 谱系前缀）评论进需求单并记账', () => {
  const r = runAdapter({ kind: 'oldSpec', frontmatterStatus: 'approved', mapSeed: [NEED_ROW_OLD] });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.equal(callsTo(r.log, CREATE_URL).length, 0, 'spec 评论形态不得新建工作项');
  const comments = callsTo(r.log, COMMENT_URL);
  assert.equal(comments.length, 1, `应恰一次评论调用，实际：${JSON.stringify(r.log)}`);
  assert.ok(comments[0].includes('"workitemIdentifier":"REQWID-1"'), '评论应挂到 need 需求单下');
  const row = r.mapLines.find((l) => l.startsWith(`${FIXTURES.oldSpec.dir}/`));
  assert.ok(row !== undefined, `映射应有旧路径 spec 行，实际：${JSON.stringify(r.mapLines)}`);
  assert.equal(row.split('\t')[1], 'REQWID-1', '绑定行第二列应记其承载 need 的工作项标识');
});

test('旧目录形态：旧取号票跳过——说明过程档不入云效，零 HTTP 调用', () => {
  const r = runAdapter({ kind: 'oldTicket', frontmatterStatus: 'in-progress' });
  assert.equal(r.status, 0, `应 exit 0，实际 ${r.status}，stderr：${r.stderr}`);
  assert.ok(r.stderr.includes('过程档不入云效'), `stderr 应说明过程档跳过，实际：${r.stderr}`);
  assert.equal(r.log.length, 0, `不得有任何 HTTP 调用，实际：${JSON.stringify(r.log)}`);
  assert.equal(r.mapLines.length, 0, '票不得进映射');
});

// ── 基础设施与错误路径 ──

test('三项 REST 配置逐项缺失：逐项警告跳过 exit 0 且零调用', () => {
  for (const missing of ['CODEUP_TOKEN', 'CODEUP_ASSIGNEE', 'CODEUP_WORKITEM_TYPE'] as const) {
    const r = runAdapter({ kind: 'need', frontmatterStatus: 'confirmed', config: { [missing]: '' } });
    assert.equal(r.status, 0, `${missing} 缺失应警告跳过 exit 0，实际 exit ${r.status}`);
    assert.ok(r.stderr.includes(missing), `${missing} 缺失应在 stderr 点名该项，实际：${r.stderr}`);
    assert.equal(r.log.length, 0, `${missing} 缺失不得有任何 HTTP 调用，实际：${JSON.stringify(r.log)}`);
  }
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
