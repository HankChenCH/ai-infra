// store.md 五份拷贝逐字一致静态守护（spec 20261212-f428 实现决策 10 / T7 评审
// 20261213-c55b 标准轴建议折回——dual-copy-assets #1：双份文件必须有常驻逐字一致
// 断言，仅靠文件内运行时自查口令的漂移只在技能被运行时才暴露）。
//
// 守护面：五个消费技能（test-case-gen 正本 / test-accept / test-smoke / test-regress /
// test-triage）的 references/store.md——T7 起五份齐，本测试断言五份 pairwise 逐字
// 一致（md5 归一 = 1）。后续新增消费技能时在本清单加行。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const copies = [
  'skills/test-case-gen/references/store.md',
  'skills/test-accept/references/store.md',
  'skills/test-smoke/references/store.md',
  'skills/test-regress/references/store.md',
  'skills/test-triage/references/store.md',
];

test('store.md 五份拷贝逐字一致（md5 归一 = 1；任一份漂移即红）', () => {
  const hashes = copies.map((rel) =>
    createHash('md5').update(fs.readFileSync(path.join(packageRoot, rel))).digest('hex'),
  );
  const unique = new Set(hashes);
  assert.equal(
    unique.size,
    1,
    `store.md 五份拷贝漂移（唯一 md5 数应为 1，实际 ${unique.size}）：\n${copies
      .map((rel, i) => `${hashes[i]}  ${rel}`)
      .join('\n')}\n修法：改正本（skills/test-case-gen/references/store.md）后整文件复制到其余漂移份`,
  );
});
