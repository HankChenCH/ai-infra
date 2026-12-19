// 测试可移植性（2026-12-19 复盘 20261219-f581 采纳 S2 增补；实录 = store-sync-static-guard.test.ts:27 `md5 -q` 在 ubuntu runner 上 ENOENT）。

# 测试可移植性：测试不依赖平台专属外部命令

适用：仓内全部测试（node:test、pytest、shell 断言）与它们调用的脚本。本地开发机是 macOS，CI 是 ubuntu，测试在两个平台上必须跑出同一个结论。

## 规则

1. **禁用平台专属外部命令**：只在某一个平台存在的命令与旗标，不得出现在测试代码和被测脚本的必经路径上。例：macOS 的 `md5`、`stat -f`、`date -r`；GNU 的 `md5sum`、`stat -c`、`date -d`。
2. **能力优先取运行时内建**：哈希走 `node:crypto`，路径与文件操作走 `node:fs`、`node:path`，时间与进程信息走 `node:os`、`process`。内建没有平台差。
3. **确需外部命令时按平台分支，并在两个平台各取一次证据**：分支写在调用点；测试所在的票 Progress 留 linux（CI run）与 darwin（本地）两份绿证据。
4. **bash 脚本的既有约束不变**：darwin bash 3.2 兼容见 bash-multibyte-bracing.md，本册只管外部命令的存在性。

## 好 / 差对照

差：

```ts
const hashes = copies.map((rel) => execFileSync('md5', ['-q', rel], { encoding: 'utf8' }).trim());
```

本地 macOS 绿，CI ubuntu 报 `spawnSync md5 ENOENT`。这一条红使 `pnpm test` 在 unit 段退出，其后的 e2e 段连续 11 次 run 没有执行（复盘 20261219-f581）。

好：

```ts
import { createHash } from 'node:crypto';

const hashes = copies.map((rel) => createHash('md5').update(fs.readFileSync(rel)).digest('hex'));
```

## 反例信号

- 测试里出现 `execFileSync('<命令>'`、`spawnSync('<命令>'`，而命令不是两个平台都有的。跨平台可信的只有 `git`、`node`、`pnpm` 这类按项目工具链引入的命令。
- 技能正文写了平台回退口令，对应的守护测试却只实现了一个平台。例：`skills/*/references/store.md` 写了「macOS 用 `md5 -q`，Linux 宿主回退 `md5sum`」，`store-sync-static-guard.test.ts` 只实现了 macOS 一侧。

## 自查口令

测试调用的每个外部命令，在 ubuntu 与 darwin 上都存在、旗标都一致吗？
