---
id: 20261219-2d51
status: draft
created: 2026-12-19
---
# 回归门观测与验收归因纪律落地（复盘 20261219-f581 采纳项第二批）

## 背景与业务目标

复盘 20261219-f581（`docs/retros/20261219-f581-e2e-preexisting-red.md`）查实三件事。其一，回归门自 2026-12-12 起连红，红窗内 13 个 PR 零个等到绿即合并，复盘进行中又添 PR #377 一例。其二，两份验收报告把 agent shell 的 node 22 造出的 25 条环境红判成「main 预存红」放行。其三，CI 的 `pnpm test` 在 unit 段红即短路，e2e 段连续 11 次 run 没有执行。

采纳项 C1、C4、K1、K2 与 S1 守护测试的规格已随蓝图 v1.66 先行落册，技能条文与机械面尚未落盘。业务目标：把规格落成执行代理实际会经过的技能步骤与机械门，并消除 CI 侧「unit 红遮蔽 e2e」的结构。

## 干系人与用户

- 执行合并的代理（dev-ship、dev-execute）：合并前会等到 PR 检查终态，主干红时在入口即被拦下。
- 执行验收的代理（dev-accept）：遇非绿先归因后判定。
- 执行复盘的代理（dev-retro）：采纳项的落实形态经核验后才记已落实。
- 套件使用方（经 `@hankchen/infra` 安装的其他项目）：`check.sh all` 在 node 版本不符时得到明确报错。
- 成功标准：蓝图 v1.66 §11.8、§11.9、§11.10、§5.4 的规格在技能正源与机械面逐条有对应落点，相关守护测试在盘。

## 系统能力需求

- FR-1 Given TRACKER 为 GitHub 的仓库、dev-ship 进入流程，When 读 BASE_REF 最近一次 CI run，Then 非 success 即停下报告红项，用户显式豁免并在 PR Evidence 留痕后才续接；仓库无 CI 观测面时如实声明后跳过。
- FR-2 Given dev-ship 已建 PR，When 进入合并确认前，Then 等 PR 检查至终态，未终态不进合并确认，非 success 停下指路 /dev-fix；执行合并后观测 BASE_REF 触发的 run 至终态并写入收口留痕，红即停下。dev-execute 合回段同款。
- FR-3 Given 验收取证出现 fail 或 skip，When 判定，Then 逐条引用报因原文并按报因归类；「预存 / 环境性」判定附参考环境证据；验收场景 Then 条款未满足即 rejected。
- FR-4 Given 复盘改动清单含义务主体为执行代理的采纳项，When 落实，Then 只有技能步骤或机械门在盘才记已落实，延后项带载体。
- FR-5 Given 项目 `package.json` 声明 `engines.node`，When 运行 `check.sh all`，Then node 低于下限即报错退出并给处置命令；未声明时行为不变。
- FR-6 Given CI 工作流执行，When unit 段失败，Then e2e 段仍然执行，两段各自报告结论。
- FR-7 Given `docs/standards/node-test-skip-gate.md` 的门清单，When 跑守护测试，Then 已带门的四个 e2e 文件缺门调用即红；待补门行在册，随补门票销项。

## 场景

- Given BASE_REF 最近一次 run 为 failure，When 代理启动 dev-ship，Then 入口停下并报告主干红，不带主干红进入合并确认。
- Given PR 自身检查仍在运行，When 到达合并确认前，Then 等待终态，不以「还没出结果」放行。

## 假设与风险

- 假设：`gh pr checks` 与 `gh run list` 的输出形态按 first-party-api-probing 标准在实现时探针实证，不凭文档转述。
- 风险（代价中，确定度高）：FR-1 落地时主干处于红态，所有 dev-ship 会在入口停下。须先清红，或由用户显式豁免。清红的载体见开放问题①。
- 风险（代价中，确定度中）：FR-5 改动随 npm 包分发的 `check.sh`，影响使用方项目。须限定为仅声明 `engines.node` 的项目生效，并通过 setup-workspace 测试套件。

## 范围与非目标

- 范围：蓝图 v1.66 已先行规格的技能条文（dev-ship、dev-execute 的 run-mechanics、dev-accept、dev-retro）、`check.sh` 双态资产、CI 工作流与其契约测试、S1 守护测试。
- 非目标：F1（`md5 -q` 改 `node:crypto`）、F2（FR-8 e2e 断言与钉版）、F3（`plugin-install.test.ts` 补门）三项修复，复盘中未采纳开票，是否并入见开放问题①；平台侧必过检查的启用（C2，F1、F2 清红后人工操作）；主册蓝图册回写（归 /dev-blueprint）。

## 开放问题

- ① F1、F2、F3 是否并入本 need。F3 是 S1 守护测试覆盖 `plugin-install.test.ts` 的前提，F1、F2 是启用必过检查（C2）的前提。并入则 FR-7 的待补门行可在本 need 内销项；不并入则该行继续挂账。
- ② FR-1 的「主干红先修红」与修红交付自身的衔接：修红交付经用户显式豁免续接，豁免留痕落 PR Evidence。是否足够，定稿时确认。
