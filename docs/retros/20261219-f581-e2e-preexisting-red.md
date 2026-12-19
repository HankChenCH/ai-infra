---
id: 20261219-f581
status: done
created: 2026-12-19
---
# 「e2e 25 预存红」专题复盘：环境红被同环境对照判成存量红，回归门连红 17 run 照常合并

## 复盘范围

- **用户口述主题**：「e2e 25 预存红」。出处是两份 `status: passed` 的验收报告：
  `docs/acceptance/spec20261219-740f-20261219-4241-accept-evidence-discipline-round1.md`（场景 8、9）
  与 `docs/acceptance/spec20261219-5832-20261219-c46a-accept-retention-round1.md`（残余风险 1）。
- **用词**：「预存红」指基线上已存在、非本次交付引入的红；「环境红」指运行环境不满足前置条件造成的红。两者都是本报告的描述词，不是 GLOSSARY 术语。
- **git 区间（豁免审计窗口）**：`30a41bc..d58592d`，即 main 最后一次 CI 绿 run（2026-12-11T10:38:57Z）到审计时点的 HEAD。
  106 提交 = 21 Merge + 29 `[trivial]` + 56 带票号。
- **CI 观测窗口**：main 连续 17 次 `regression-gate` run，2026-12-12T13:52Z → 2026-12-19T07:49Z，持续 6 天 18 小时；红窗内合并 PR #362–#376 共 13 个。
- **窗口外的并行活动**：复盘进行期间 main 前进到 `11ca029`（PR #377，08:11Z 合并）。两个新提交不在审计窗口内，见「其他发现」第 4 条。
- **素材**：
  - 本地 e2e 四次运行：node v22.23.5 全量 1 次；node v24.22.3 全量 2 次、隔离复跑 1 次。
  - CI：main 17 次 run 的失败签名、首红分支 run、PR 合并时刻与 run 终态对照。
  - 外部事实：npm 发布时间（`npm view <包> time`）、`gh api` 仓库保护配置。
  - 条文：dev-ship / dev-accept / dev-execute / test-triage 技能正文；蓝图 §11.8 / §11.9 / §11.10 / §11.17；`docs/standards/` 四册；复盘 20261116-8af4。
- **复现命令**：

```bash
node --test test/e2e/*.test.ts                              # agent shell 现状（node 22）
fnm use 24 && node --test test/e2e/*.test.ts               # node 24 全量，约 3–8 分钟
gh run list --workflow regression-gate.yml --branch main --limit 30
gh api repos/HankChenCH/ai-infra/branches/main/protection
```

## 豁免审计

审计口径：区间内 subject 含 `[trivial]` 的 29 条提交，逐条 `git show --numstat` 取证。判定基准 = GLOSSARY「[trivial]」+ `docs/standards/commit-channel-selection.md`（反例信号：diff 含 `test/`、`skills/` 下文件即不是 `[trivial]`）。

改判留痕：初审按条文判 2 条滥用（`642748c`、`75aef06`，diff 均含 `test/`）。用户采纳改动清单 S3——受守护文本的钉点同批翻转走 `[trivial]`——之后复判如下。

**汇总：28 合规，1 滥用，0 存疑。**

合规 28 条：

| 形态 | 条数 | 提交 |
|---|---|---|
| 仅 `docs/`（need / spec 状态与定稿） | 14 | `0c5c777` `2df999c` `3854f80` `3f915c6` `af50f47` `c5c9614` `38540ae` `96fc55a` `072edca` `cfc61e4` `a280185` `7aec7ca` `f3a672c` `d58592d` |
| 仅 `.sdlc/trackers/github.map`（投影记账） | 9 | `2fb88d4` `5ebfb9e` `ded8f23` `1d7987e` `31c1b69` `6522c91` `f4c9b40` `5bcf6b1` `d97a792` |
| `docs/` + tracker 记账 | 3 | `4165e28` `35e4e7c` `79ab8e5` |
| README + `docs/` | 1 | `ee33e7f` |
| README + `docs/` + 测试钉点翻转（S3 口径） | 1 | `75aef06` |

`75aef06` 的测试 diff（12 文件 +69 −38 中的 3 个 `test/unit/` 文件）只含钉点翻转：蓝图版本行 `版本 1.58` → `1.59`，`docs/skills.md` 链接数 `36` → `42`，以及随改的用例名、注释与断言消息。断言的数量、结构、被守护对象不变，按 S3 判合规。

滥用 1 条：

| commit | 规模 | `docs/` 之外的文件 | 判定依据 |
|---|---|---|---|
| `642748c` | 8 文件 +17 −13 | `skills/` 3 件、`test/unit/` 3 件 | 测试部分是钉点翻转（`版本 1.55` → `1.56`），S3 口径内；同提交另改 `skills/dev-ship/SKILL.md`、`skills/dev-execute/SKILL.md`、`skills/dev-execute/references/run-mechanics.md` 三份技能正文的规则句（Merge Danger 判定口径），不在 S3 例外内 |

技能正文的规则句改动不在 `[trivial]` 面。补救 R1 已执行：补立 need 20261219-8dad 与 spec 20261219-776e 追认登记（先例 e195c9a）。

**`--no-verify` 嫌疑提交清单：无。**85 条非 Merge 提交全部带 `[#NNNN]` 或 `[trivial]`。

## 其他发现

### 1. 「25 预存红」不在 main 上，它是 node 22 造出的环境红

现象：agent shell 里跑 `node --test test/e2e/*.test.ts`，得 `# tests 92 / # pass 59 / # fail 25 / # skipped 8`，25 红全落 `test/e2e/plugin-install.test.ts`。

报因是 CLI 自带的版本守卫拒绝装插件，输出原文：「node 版本 v22.23.5 低于官方 dsh 要求的 24.9.0，拒绝安装插件（官方命令将无法运行）。请先升级 node 再重试：fnm use 24.9.0，或 nvm install 24.9.0 && nvm use 24.9.0」。同一份输出的 8 条 `# SKIP` 行逐条印着这句话，前缀是「前置门（环境问题，非回归）」。

| 运行 | node | pass | fail | skipped | 耗时 |
|---|---|---|---|---|---|
| 本地全量 | v22.23.5 | 59 | 25 | 8 | 22 s |
| 本地全量第 1 轮 | v24.22.3 | 90 | 2 | 0 | 453 s |
| 本地全量第 2 轮 | v24.22.3 | 91 | 1 | 0 | 172 s |
| CI（run 48982089123） | v24.22.1 | 91 | 1 | 0 | 234 s |

四次运行均为 92 测。node 24 下 `plugin-install` 43 条全绿；CI 日志里同文件 43 条也是全 `✔`。两边互证：这 25 条只在 node 低于 24.9 时红。

**环境来源**：agent shell 的 `node` 解析到 `~/.local/state/fnm_multishells/97920_1797330098435/bin/node`。该 multishell 创建于 2026-12-15T10:21:38Z，与 ZCode 宿主进程启动时刻（18:21:36 +08:00）吻合。fnm default 是 v24.22.3、仓库 `.nvmrc` 是 24.22.1，两者在这个 shell 里都不生效。推断 PATH 在宿主进程启动时冻结、再向下继承：multishell 目录名内嵌 pid 97920，落在 ZCode 启动时的 pid 区间（97864–97960）内，创建时刻晚 2 秒。祖先进程的环境变量在 macOS 上不可读，继承关系没有直接验证。

**漏门成因**：`docs/standards/node-test-skip-gate.md` 适用面写「仓内全部 node:test 测试」，环境前置门明列「node 版本」。需要 node ≥24.9 的另外 4 个 e2e 文件都带门，同一原因在那边呈 skip 留因；`plugin-install.test.ts` 没有门，呈 25 红。标准存在，但没有机械守护。

### 2. 验收放行逻辑：同环境两边对照消不掉共同原因

验收 20261219-4241 场景 9 的 Then 是「pnpm test + bash .sdlc/check.sh all 全绿」。它自己记录的实测：交付目录 `pnpm test` 总退出码 1，e2e `59 / 25 / 8`；基线 `f3a672c` 同为 `59 / 25 / 8`；两边失败名单 `sort` 后 `diff` 零输出。判定原文「25 红判 main 预存非本交付红灯」，结论「过」；场景 8「pnpm test 全绿」据此同判过。

- **对照法缺陷**：基线与交付两侧在同一个 node 22 shell 里跑，共享同一个环境偏差。对照只能证明「非本次交付引入」，证明不了「main 是红的」。「预存」要成立，基线须在参考环境（CI 或 node 24）里也红，实际是绿的。
- **归因缺位**：报告把失败按位置归类（原文「失败全落 plugin-install/PTY 安装器交互面」），没有读报因。线索就在它抄录的输出里：8 条 `# SKIP` 行，加 3 条失败消息带版本守卫原文。另 22 条失败消息不带报因，只是裸退出码比较，这是测试诊断性不足。
- **第二份报告的注记没有证据**：验收 20261219-c46a 写「25 failed 为环境性既有……留 CI/regression-gate……不阻塞」。归因写成「环境性」却没给出依据，还把兜底责任指向 CI，而 CI 当时已断跑 e2e（见第 3 条）。`skills/test-triage/SKILL.md` 明令禁止「三分判定不落证据只给结论」，但它只在 test-* 族链路上，dev-accept 路径不引用它。
- **规则缺口**：dev-accept 的 rejected 判据是「存在硬伤或 `check.sh all` 红灯」（`skills/dev-accept/SKILL.md:106`），而 `CHECK_TEST` 只含 pytest 与 `test:unit`，`.sdlc/config.sh:15` 明文 e2e 留 CI。门禁面与验收场景的出口条款（`pnpm test 全绿`）是两个面，中间没有条文衔接，执行体只能即兴发明「预存红不阻塞」。

### 3. CI 红因两段更替，e2e 断跑 6 天 8 小时

`pnpm test` = `pnpm run test:unit && pnpm run test:e2e`（`package.json`），前段红即短路。

| 段 | 时间（UTC） | main run 数 | 红因 | e2e 是否执行 |
|---|---|---|---|---|
| A | 12-12 13:52 → 12-13 00:05 | 6 | e2e `dsh-mcp-e2e-integration.test.ts:614` 断言 | 执行，91/92 |
| B | 12-13 00:26 → 12-19 07:49 | 11 | unit `store-sync-static-guard.test.ts:27` | 未执行 |

**A 段红因 = 上游浮动取版**。测试按 `npm view dist-tags.next` 取官方 dsh 与 manager 版本（`dsh-mcp-e2e-integration.test.ts:124-147`）。官方 `@deepseek-ai/dsh@0.3.0-rc.1` 发布于 2026-12-12T11:59:11Z，首红 run 在 13:18:14Z，其间 main 零提交。断言期望 `/已写官方 settings（命名空间 mcp）/`，实际文案是「命名空间 mcp-manager」；该字面在仓内任何提交都不存在（`git log -S` 零命中），只能来自上游包的运行时行为。仓内零改动，上游一发版 CI 即红。

**B 段红因 = 平台专属命令**。`40c3a2f`（PR #369 评审修复）新增 `execFileSync('md5', ['-q', …])`。`md5` 是 macOS 命令，ubuntu runner 上报 `spawnSync md5 ENOENT`，unit 690 测 689 过 1 红，`pnpm test` 退出 1，e2e 段不跑。PR 自身 run 于 00:24:53Z 触发，00:25:58Z 合并，合并时已是 failure 终态。

**遮蔽后果**。e2e 最后一次在 CI 执行是 run 49043669910（2026-12-13T00:05Z）。此后 11 次 main run 的 e2e 结果全部不可见；A 段那条 FR-8 红今日仍红（本地 node 24 两轮全量均红）。这期间 7 个 PR 在 e2e 结果不可见的状态下合并，12-19 的验收报告与 spec 注记仍写「e2e 归 CI/regression-gate 承载」。

### 4. 合并不看 CI：13 个 PR 零个等到绿

| PR 合并时刻，PR 自身 run 的状态 | PR 数 | PR |
|---|---|---|
| 已终态 `failure` | 11 | #362 #364 #365 #367 #369 #371 #372 #373 #374 #375 #376 |
| 运行中，未终态 | 2 | #363（run 起后 4 分 11 秒合并）、#366（32 秒） |
| 已终态 `success` | 0 | 无 |

红窗内另有 4 次直接推送 main（`af50f47` `ee33e7f` `f3a672c` `d58592d`），run 同为 failure。

复盘进行期间又发生一例：PR #377 于 08:11:12Z 合并，它的两条 PR run 到 08:11:24Z 才终态 failure，合并时检查仍在运行。main 连红增至 18 run（run 50463776168，08:12:08Z）。

**平台层**：`gh api repos/HankChenCH/ai-infra/branches/main/protection` 返回 404「Branch not protected」，rulesets 为空。`regression-gate` 不是必过检查。

**技能层**：dev-ship、dev-release、dev-accept、dev-review、dev-implement、dev-execute 六个技能正文 grep `Actions|gh run|regression-gate|status-check`，零命中。dev-ship 的门全在本地：§3.1 `check.sh all`、§3.5 `pre-push`（只查评审覆盖）、§4.1 合并确认（问人）。没有任何一步等 PR 检查终态，也没有任何一步在合并后看 BASE_REF 的 run。

### 5. 复盘 20261116-8af4 的元教训原样复发

该报告的元发现是「d5f4 双层缺陷致 main 回归门全红 8+ 小时无人察觉……合并门未拦」。采纳项 #2「运行后观测义务」的落实形态是蓝图 §11.17 增一条（v1.38）加 README 一句，报告原文：「SKILL 文件零改动（义务宿主 = 维护者推送动作……dev-release/dev-ship 流程侧如需硬门另行开轮）」。

本次是同类事件：回归门红、合并门未拦，规模从 8 小时扩到 6 天 18 小时，从单个缺陷扩到 17 run、13 个 PR。两次相隔 26 天。

复发机理有两条。其一，义务落在蓝图散文里，主体写成「维护者」；实际执行合并的是跑 dev-ship 的代理，不读蓝图 §11.17。其二，「另行开轮」的延后项没有载体，无票、无登记，无人认领。

### 6. 观察项

- `test/e2e/dsh-ts-loading.test.ts:356` FR-7（预编译形态 `pnpm pack`，prepack 退出 1）：本地 node 24 两轮全量一红一绿，隔离复跑绿（4.8 s），CI 12-12 绿。非确定性，未归因。
- 宿主环境：fnm default v24.22.3 不等于 `.nvmrc` 的 24.22.1，本机未装 24.22.1。用户本人交互终端的 node 版本未取证。
- 验收 20261219-4241 场景 8 判「过」，对应工单验收标准第 8 条复选框保持未勾，报告自己记录了这个不一致。

### 7. 规则互斥：静态锚守护与提交通道判定

`docs/standards/static-anchor-guard.md` 把文档字面钉进测试，改受守护文本必须同批改测试。`docs/standards/commit-channel-selection.md` 写「diff 含 `test/` 即不是 `[trivial]`」。两条叠加后，蓝图版本号这类纯文档改动永远无法只动 `docs/`。豁免审计初判的 2 条滥用是这个互斥的直接产物，S3 即为此而立。

## 改动清单

「依据」列指「其他发现」的条目号。

| # | 类型 | 目标文件 | 建议改动 | 依据 | 采纳结果 |
|---|---|---|---|---|---|
| S1 | 标准 | `docs/standards/node-test-skip-gate.md` | 补「门覆盖面与守护」：环境前置门清单在册；新增守护测试，断言 spawn 本仓 CLI 的 e2e 文件都调用 node 版本门 | 1 | 采纳 |
| S2 | 标准 | `docs/standards/test-portability.md`（新）+ `CODING_STANDARDS.md` 索引 | 测试禁用平台专属外部命令；哈希走 `node:crypto`；确需外部命令时按平台分支，linux 与 darwin 双证 | 3 | 采纳 |
| S3 | 标准 | `docs/standards/commit-channel-selection.md` | 补「受守护文本钉点同批翻转」口径：仅含钉点翻转的测试 diff 走 `[trivial]` | 审计、7 | 采纳 |
| C1 | 检查 | 蓝图 §11.8、§11.17 先行，后 `skills/dev-ship/SKILL.md`、`skills/dev-execute/references/run-mechanics.md` | 合并确认前等 PR 检查至终态，非 success 停下指路 /dev-fix；合并后观测 BASE_REF run 并留痕；入口先读 BASE_REF 最近 run，主干红先修红 | 4、5 | 采纳 |
| C2 | 检查 | GitHub 仓库设置（branch protection 或 ruleset） | `regression-gate` 设为 main 必过检查；先清红（F1、F2）再启用 | 4 | 采纳，范围 = 仅约束 PR 合并 |
| C3 | 检查 | `.github/workflows/regression-gate.yml` + `test/unit/ci-workflow.test.ts` | `pnpm test` 拆为 unit、e2e 两步，unit 红不短路 e2e | 3 | 采纳 |
| C4 | 检查 | 蓝图 §5.4 先行，后 `skills/setup-workspace/assets/check.sh` 与活本双写 | `package.json` 声明 `engines.node` 时，node 低于下限即 fail loud 并给处置命令 | 1 | 采纳 |
| K1 | 技能 | 蓝图 §11.9 先行，后 `skills/dev-accept/SKILL.md` | 非绿先归因：逐条引用报因原文并按报因归类；「预存 / 环境性」判定须附参考环境证据；验收场景 Then 未满足即 rejected | 2 | 采纳 |
| K2 | 技能 | 蓝图 §11.10 先行，后 `skills/dev-retro/SKILL.md` §4 | 采纳项落实形态核验：主体为执行代理的义务必须落技能步骤或机械门；延后项须有载体 | 5 | 采纳 |

**fix 票候选**。不在复盘三类内，指路 /dev-fix，本报告不落实：

| # | 对象 | 内容 | 采纳结果 |
|---|---|---|---|
| F1 | `test/unit/store-sync-static-guard.test.ts:27` | `md5 -q` 改 `node:crypto`，解开 CI 遮蔽；优先级最高，是 S2 的落地载体 | 不采纳（用户未选，理由未述） |
| F2 | `test/e2e/dsh-mcp-e2e-integration.test.ts:614`、`:124-147` | FR-8 断言与官方 0.3.0-rc.x 的实际 `mcp-manager` 域对齐，先判产品行为再改断言或实现；`dist-tags.next` 浮动取版改显式钉版 | 不采纳（同上） |
| F3 | `test/e2e/plugin-install.test.ts` | 补 node 版本前置门，是 S1 的落地载体；失败断言消息带 stderr 尾部 | 不采纳（同上） |
| F4 | `test/e2e/dsh-ts-loading.test.ts:356` | 非确定性红，留观察，复现即开票 | 留观察 |

**补救与处置**：

| # | 对象 | 内容 | 采纳结果 |
|---|---|---|---|
| R1 | `642748c` | 技能正文部分补立快通道形态 need + spec 追认登记 | 采纳，已落实（need 20261219-8dad / spec 20261219-776e） |
| E1 | 宿主环境（不是仓库改动） | 从干净环境重启 ZCode 可解 PATH 冻结；过渡期内 agent shell 跑 node 面命令前先 `fnm use 24` | 提请用户处置 |

## 采纳与落实

决策点（2026-12-19 用户逐条拍板）：范围 = 点名主题 + 红窗区间，未调整；采纳 S1–S3、C1–C4、K1–K2；S3 口径 = 钉点翻转走 `[trivial]`；C2 范围 = 仅约束 PR 合并，直接推送保留 bypass、靠 C1 入口读数兜底；fix 票候选 F1–F3 本轮不开票。第二轮拍板：第二批载体 = 起草 need 并投影聚合单；R1 追认登记执行；第一批落实与报告在 main 分两笔 `[trivial]` 提交，不推送。

落实分两批。第一批是纯文档，走 `[trivial]` 面，已落盘：

| # | 本批已落实 | 后续落实（需票号或外部条件） |
|---|---|---|
| S1 | `node-test-skip-gate.md` 增「门覆盖面与守护」节：门清单表、三条规则、好差对照 | 守护测试归 need 20261219-2d51 FR-7；`plugin-install.test.ts` 补门与门函数收敛单点以 F3 为前提（该 need 开放问题①） |
| S2 | `test-portability.md` 新册（四条规则、好差对照、反例信号）；`CODING_STANDARDS.md` 索引登记 | 落地载体是 F1 |
| S3 | `commit-channel-selection.md` 增「受守护文本的钉点同批翻转」节，反例信号首条加例外括注；`75aef06` 据此改判合规 | R1 已落实（need 20261219-8dad / spec 20261219-776e） |
| C1 | 蓝图 v1.66：§11.8 增「PR 检查终态门与主干健康读数」条，交付链序插门；§11.17「运行后观测义务」条补落实形态句 | `skills/dev-ship/SKILL.md`、`skills/dev-execute/references/run-mechanics.md` 技能条文，归 need 20261219-2d51 FR-1 / FR-2 |
| C2 | 登记 | F1、F2 清红后在仓库设置启用必过检查 |
| C3 | 登记 | `regression-gate.yml` 拆步与 `ci-workflow.test.ts` 同批，归 need 20261219-2d51 FR-6 |
| C4 | 蓝图 v1.66：§5.4 `all` 行补运行前自检 | `check.sh` 双态资产与测试，归 need 20261219-2d51 FR-5 |
| K1 | 蓝图 v1.66：§11.9 增「非绿先归因」条，出口「检查红灯」口径扩至验收场景点名的检查命令 | `skills/dev-accept/SKILL.md`，归 need 20261219-2d51 FR-3 |
| K2 | 蓝图 v1.66：§11.10 增「采纳项落实形态核验」条，审计基准指向提交通道判定分册 | `skills/dev-retro/SKILL.md`，归 need 20261219-2d51 FR-4 |

第二批是技能正文、`check.sh` 与 CI 工作流。按 `commit-channel-selection.md`，这些文件不在 `[trivial]` 面，须有票号。载体已建：need 20261219-2d51（`docs/needs/20261219-2d51-regression-gate-adoption-batch2.md`，`status: draft`），已投影为 GitHub 聚合单 #378。

按 K2 口径，C1、C4、K1、K2 当前状态是「规格先行、载体在册」，不是已落实；技能条文落盘之前，蓝图与技能正源之间是有意留存的漂移。下一会话的入口是 /dev-clarify 续接该 need（处置开放问题①②、定稿 confirmed），再 /dev-spec 拆票。

门禁（第一批落实后，HEAD `11ca029` 叠加本批改动）：`bash .sdlc/check.sh all`（node v24.22.3）输出「✓ 全量检查通过」，退出码 0；pytest 579 passed，unit 691/691。钉点翻转前先观察红：三个守护测试文件 46 测恰 3 红，全落蓝图版本行钉点。流程档校验：need 20261219-8dad、need 20261219-2d51、spec 20261219-776e 三份 `check.sh validate` 通过；载体 need 经 `check.sh publish` 投影为聚合单 #378，映射账本记行。

未执行：无。第二批的技能条文与机械面落实归 need 20261219-2d51 名下，由后续会话执行，不在本复盘范围。
