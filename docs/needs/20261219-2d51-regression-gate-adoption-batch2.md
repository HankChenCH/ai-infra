---
id: 20261219-2d51
status: fulfilled
fulfilled: 2026-12-19
created: 2026-12-19
confirmed: 2026-12-19
---
# 回归门观测与验收归因纪律落地（复盘 20261219-f581 采纳项第二批）

## 背景与业务目标

复盘 20261219-f581（`docs/retros/20261219-f581-e2e-preexisting-red.md`）查实三件事。其一，回归门自 2026-12-12 起连红，红窗内 13 个 PR 零个等到绿即合并，复盘进行中又添 PR #377 一例。其二，两份验收报告把 agent shell 的 node 22 造出的 25 条环境红判成「main 预存红」放行。其三，CI 的 `pnpm test` 在 unit 段红即短路，e2e 段连续 11 次 run 没有执行。

采纳项 C1、C4、K1、K2 与 S1 守护测试的规格已随蓝图 v1.66 先行落册，技能条文与机械面尚未落盘。业务目标：把规格落成执行代理实际会经过的技能步骤与机械门，并消除 CI 侧「unit 红遮蔽 e2e」的结构。清红三处修复（F1/F2/F3）随本 need 一并落地（D1 拍板并入）：FR-1 观测纪律落地即可用，不因主干红全员停摆。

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
- FR-7 Given `docs/standards/node-test-skip-gate.md` 的门清单，When 跑守护测试，Then 已带门的四个 e2e 文件缺门调用即红；待补门行随 FR-8 补门落地销项，销项后守护测试对在册 e2e 文件全绿。
- FR-8 Given `test/e2e/plugin-install.test.ts`，When node 低于下限环境执行，Then 环境前置门使测试体内联跳过（node-test-skip-gate 分册口径：门返回 boolean + 测试体内联 return），失败断言消息带 stderr 尾部（复盘 F3）。
- FR-9 Given `test/unit/store-sync-static-guard.test.ts`，When 在 darwin 与 linux 分别执行，Then 一致性归一用 node:crypto 运行时内建哈希（test-portability 分册），两平台结论一致，unit 段不因平台外部命令缺失而红（复盘 F1）。
- FR-10 Given `test/e2e/dsh-mcp-e2e-integration.test.ts`，When 取官方 dsh 与 mcp-manager 版本，Then 用显式钉版替代 dist-tags.next 运行时浮动探测；断言与官方实际 `mcp-manager` 域对齐——先判产品行为，再改断言或实现（复盘 F2）。

## 场景

- Given BASE_REF 最近一次 run 为 failure，When 代理启动 dev-ship，Then 入口停下并报告主干红，不带主干红进入合并确认。
- Given PR 自身检查仍在运行，When 到达合并确认前，Then 等待终态，不以「还没出结果」放行。
- Given CI linux 环境，When 跑 unit 段，Then store-sync 守护测试以 node:crypto 内建哈希得出与 darwin 一致的结论，不因外部命令缺失红（FR-9）。
- Given plugin-install e2e 在 node 低于下限环境运行，When 前置门判定，Then 内联跳过并标注原因，守护测试据此对在册 e2e 文件全绿（FR-7/FR-8）。

## 假设与风险

- 假设：`gh pr checks` 与 `gh run list` 的输出形态按 first-party-api-probing 标准在实现时探针实证，不凭文档转述。——验证结果：本轮未触发（实现期义务，票 ff98 已按标准留 Progress 探针实证，报告 15a8 确认条文只引实证字段）。
- 风险（代价中，确定度高）：FR-1 落地时主干处于红态，所有 dev-ship 会在入口停下。须先清红，或由用户显式豁免。清红载体随 D1 拍板并入本 need（FR-8/FR-9/FR-10），修红交付自身经 FR-1 豁免链续接。——验证结果：验证通过（D1 三处清红 F1/F2/F3 全部落地；期间主干两度红态均按本风险预期形态经豁免链管理：49c8 合并豁免留痕 PR #382 Evidence、fix 6979 交付豁免留痕 PR #385 Evidence）。
- 风险（代价中，确定度中）：FR-5 改动随 npm 包分发的 `check.sh`，影响使用方项目。须限定为仅声明 `engines.node` 的项目生效，并通过 setup-workspace 测试套件。——验证结果：验证通过（票 bc9b 实测未声明态逐字不变、恰等于下限放行；setup-workspace 套件随全量门禁全绿）。
- 风险（代价中，确定度中）：FR-10 的「先判产品行为」若判定官方语义即浮动版位，改动面可能从断言扩到实现，拆票时圈定。——验证结果：本轮未触发（63b6 判定钉版组合语义确定可钉，升级条款不触发，改动面未扩实现）。

- 验收折回（round 1，验收报告 20261219-a258 passed 2026-12-19）：残余风险与下一轮建议折回——① 集成级 4 条人工场景（FR-1/FR-2/FR-6/FR-9）留待真实交付流首次核验（FR-6/FR-9 已部分兑现：run 50504770462 unit/e2e 两段独立结论各自 success——两段拆步与 linux 侧 store-sync 结论一致的首次实证）；② 主干红态管理经验证有效（豁免链两度实操）；③ 范围外残余 7 项（dsh-mcp-web 浮动门、插件 peer/disabled 元数据两条、agents-layout 枚举陈旧、蓝图模块地图缺 workflows 行、主册「硬伤/瑕疵」词条旧口径、FR-3 场景 66 显式化、RUN_PREFIX 适配）+ 评审建议批（6979 四值同值守护/可达性门/双 spec 契约补记、49c8 各票 14 条建议）留后续票裁量。下一轮建议：无紧迫范围缺口——残余项均为留待/裁量级，建议按需开票不开轮（fulfilled 门按此给默认建议）。

## 范围与非目标

- 范围：蓝图 v1.66 已先行规格的技能条文（dev-ship、dev-execute 的 run-mechanics、dev-accept、dev-retro）、`check.sh` 双态资产、CI 工作流与其契约测试、S1 守护测试、F1/F2/F3 三处修复（store-sync guard 哈希、dsh-mcp e2e 断言与钉版、plugin-install e2e 补门）。
- 非目标：平台侧必过检查的启用（C2——FR-9/FR-10 清红后的人工仓库设置操作，不属代码交付）；主册蓝图册回写（归 /dev-blueprint）。

## 开放问题

- D1 → F1/F2/F3 全并入本 need（修红是 FR-1 可用性前提、F3 是 FR-7 直接前提、复盘不开票后本 need 是唯一在册载体；去向 FR-7 尾句、FR-8/FR-9/FR-10、场景节、范围节）。
- D2 → FR-1 维持现文（修红交付同样走豁免链是现文自然读法，风险节「由用户显式豁免」兜底；去向 FR-1 不动）。
