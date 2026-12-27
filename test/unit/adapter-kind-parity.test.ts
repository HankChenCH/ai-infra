// 适配器跨腿受理判定一致性（features 布局投影适配：spec 20261227-9c0f 票 20261227-0001 评审修复批）。
//
// seam = 适配器外部可观察行为：同一文件名语料喂 github / gitlab / codeup 三外发腿，受理结论
// 按 METHOD §7.1 受理面表逐格一致（腿间差异面 = 文档化口径本身：codeup 过程档不入云效，
// github/gitlab 过程档评论进聚合单；local 腿无 kind 判定面，文件名受理门同语料放行一并在断言内）。
// 期望值独立来源 = METHOD §7.1 受理面表字面契约，不由实现推导。
// 「收敛共享模式文件」替代案不做：需扩大 setup 资产面（新增共享 source 文件与安装编排面），
// 四腿各自内联同款受理门正则 + 本机械断言兜底一致，扩散面更小、双份资产纪律面零新增。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

type Leg = 'github' | 'gitlab' | 'codeup';
/** 受理结论：comment = 有平台调用（评论/建单进单）；skip = exit 0 零平台调用 */
type Verdict = 'comment' | 'skip';

const NEED_DIR = 'docs/features/20261227-f5fc-features-layout';
const NEED_ROW = `${NEED_DIR}/need.md\t7\t`;

// 语料 → 各腿期望结论（来自 METHOD §7.1 受理面表：need 建单/重投评论、知识档评论、
// 过程档 github/gitlab 评论 codeup 跳过、票与独立知识档/legacy 归置全跳）
const CORPUS: Array<{ dir: string; base: string; verdict: Record<Leg, Verdict> }> = [
  { dir: NEED_DIR, base: 'need.md', verdict: { github: 'comment', gitlab: 'comment', codeup: 'comment' } },
  { dir: NEED_DIR, base: 'spec-r1.md', verdict: { github: 'comment', gitlab: 'comment', codeup: 'comment' } },
  { dir: NEED_DIR, base: 'design-doc-layout.md', verdict: { github: 'comment', gitlab: 'comment', codeup: 'comment' } },
  { dir: NEED_DIR, base: 'research-01-note.md', verdict: { github: 'comment', gitlab: 'comment', codeup: 'comment' } },
  { dir: NEED_DIR, base: 'ticket-01-batch.md', verdict: { github: 'skip', gitlab: 'skip', codeup: 'skip' } },
  { dir: NEED_DIR, base: 'review-01.md', verdict: { github: 'comment', gitlab: 'comment', codeup: 'skip' } },
  { dir: NEED_DIR, base: 'overview-01.md', verdict: { github: 'comment', gitlab: 'comment', codeup: 'skip' } },
  { dir: NEED_DIR, base: 'acceptance-r1.md', verdict: { github: 'comment', gitlab: 'comment', codeup: 'skip' } },
  { dir: 'docs/arch', base: 'arch-20261221-ab12-arch-baseline-audit.md', verdict: { github: 'skip', gitlab: 'skip', codeup: 'skip' } },
  { dir: 'docs/features/legacy', base: '0002-early-spec.md', verdict: { github: 'skip', gitlab: 'skip', codeup: 'skip' } },
];

// 最小平台替身：只记调用与按需回预制输出（判「有无平台调用」足够，替身契约细节由各腿 stub 测试钉）
const FAKE_GH_GLAB = `#!/bin/sh
log="\${FAKE_LOG:?}"
if [ "\$1" = "auth" ]; then exit 0; fi
printf '%s\\n' "\$*" >> "\$log"
case "\$2" in
  create) printf '%s\\n' "\${FAKE_URL:-https://example.test/acme/widget/issues/42}" ;;
esac
exit 0
`;
const FAKE_CURL = `#!/bin/sh
log="\${FAKE_LOG:?}"
printf '%s\\n' "\$*" >> "\$log"
cat "\${FAKE_CURL_BODY:?}"
printf '\\n200'
`;

const ADAPTER_REL: Record<Leg, string> = {
  github: '.sdlc/trackers/github.sh',
  gitlab: '.sdlc/trackers/gitlab.sh',
  codeup: '.sdlc/trackers/codeup.sh',
};
const FAKE_BIN_NAME: Record<Leg, string> = { github: 'gh', gitlab: 'glab', codeup: 'curl' };
const MAP_NAME: Record<Leg, string> = { github: 'github.map', gitlab: 'gitlab.map', codeup: 'codeup.map' };

function runLeg(leg: Leg, dir: string, base: string): { status: number; called: boolean } {
  // mkdtemp 逻辑路径与适配器 pwd -P 物理路径对齐（先例：各腿 stub 测试）
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), `kind-parity-${leg}-`)));
  try {
    const fakeBin = path.join(root, 'fakebin');
    fs.mkdirSync(fakeBin);
    const fake = leg === 'codeup' ? FAKE_CURL : FAKE_GH_GLAB;
    fs.writeFileSync(path.join(fakeBin, FAKE_BIN_NAME[leg]), fake, { mode: 0o755 });
    fs.mkdirSync(path.join(root, '.sdlc', 'trackers'), { recursive: true });
    fs.copyFileSync(path.join(packageRoot, ADAPTER_REL[leg]), path.join(root, '.sdlc', 'trackers', `${leg}.sh`));
    if (leg === 'codeup') {
      fs.writeFileSync(path.join(root, '.sdlc', 'config.sh'), 'TRACKER=codeup\nTRACKER_REPO="org1/space1"\nCODEUP_TOKEN="pt-test"\nCODEUP_ASSIGNEE="user-1"\nCODEUP_WORKITEM_TYPE="req-type-1"\n');
      fs.writeFileSync(path.join(root, 'canned.json'), '{"workitemIdentifier":"REQWID-1","success":true}\n');
    } else {
      fs.writeFileSync(path.join(root, '.sdlc', 'config.sh'), `TRACKER=${leg}\nTRACKER_REPO="acme/widget"\n`);
    }
    fs.mkdirSync(path.join(root, dir), { recursive: true });
    const fileRel = path.join(dir, base);
    fs.writeFileSync(
      path.join(root, fileRel),
      `---\nid: 20261227-f5fc\nstatus: draft\ncreated: 2026-12-27\n---\n# 一致性夹具\n\n正文。\n`,
    );
    // 种子需求单行（新路径形态）：need.md 重投与评论形态定位共用
    fs.writeFileSync(path.join(root, '.sdlc', 'trackers', MAP_NAME[leg]), `${NEED_ROW}\n`);
    const logPath = path.join(root, 'fake.log');
    const env: NodeJS.ProcessEnv = { ...process.env, FAKE_LOG: logPath };
    if (leg === 'codeup') env.FAKE_CURL_BODY = path.join(root, 'canned.json');
    const res = spawnSync('bash', [path.join(root, '.sdlc', 'trackers', `${leg}.sh`), 'publish', path.join(root, fileRel)], {
      cwd: root,
      env: { ...env, PATH: `${fakeBin}${path.delimiter}${process.env.PATH}` },
      encoding: 'utf-8',
    });
    const log = fs.existsSync(logPath) ? fs.readFileSync(logPath, 'utf-8') : '';
    // 判「有无平台调用」：github/gitlab 只认 issue comment/create（auth 探测不算），
    // codeup 有无 curl 调用即分界（skip 形态在任何 API 前零调用退出）
    const called = leg === 'codeup' ? log.trim() !== '' : /issue\s+(comment|create)/.test(log);
    return { status: res.status ?? -1, called };
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test('同一文件名语料喂三外发腿：受理结论按 METHOD 受理面表逐格一致（同输入同判）', () => {
  for (const entry of CORPUS) {
    for (const leg of ['github', 'gitlab', 'codeup'] as const) {
      const r = runLeg(leg, entry.dir, entry.base);
      const expected = entry.verdict[leg];
      assert.equal(r.status, 0, `${leg} ${entry.base} 应 exit 0，实际 ${r.status}`);
      const actual: Verdict = r.called ? 'comment' : 'skip';
      assert.equal(
        actual,
        expected,
        `${leg} 对 ${entry.dir}/${entry.base} 的受理结论应为 ${expected}，实际 ${actual}`,
      );
    }
  }
});

test('同一文件名语料喂 local 腿：受理门放行结论与三外发腿逐格一致（无外发动作）', () => {
  for (const entry of CORPUS) {
    const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'kind-parity-local-')));
    try {
      fs.mkdirSync(path.join(root, entry.dir), { recursive: true });
      const fileRel = path.join(entry.dir, entry.base);
      fs.writeFileSync(path.join(root, fileRel), '---\nid: 20261227-f5fc\nstatus: draft\n---\n# 夹具\n');
      const res = spawnSync('bash', [path.join(packageRoot, '.sdlc', 'trackers', 'local.sh'), 'publish', path.join(root, fileRel)], {
        encoding: 'utf-8',
      });
      assert.equal(res.status, 0, `local 对 ${fileRel} 应放行 exit 0，实际 ${res.status}，stderr：${res.stderr}`);
      assert.ok(res.stdout.includes('已在盘上'), `local 对 ${fileRel} 应确认在盘，实际：${res.stdout}`);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  }
});
