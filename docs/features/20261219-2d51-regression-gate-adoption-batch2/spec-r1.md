---
id: 20261219-49c8
status: done
done: 2026-12-19
need: 20261219-2d51
round: 1
created: 2026-12-19
approved: 2026-12-19
---
# 回归门观测与验收归因纪律落地：技能条文、机械门与三处清红

## 问题陈述

复盘 20261219-f581（`docs/retros/20261219-f581-e2e-preexisting-red.md`）实证了三件互相放大的事。其一，执行合并的代理（dev-ship、dev-execute）条文里没有任何一步等 PR 检查终态、读主干健康：main 回归门连红 17 run（2026-12-12 → 12-19，6 天 18 小时），红窗内 13 个 PR 零个等到绿即合并，其中 11 个在自身 run 已终态 failure 时合并、2 个在 run 运行中合并；复盘 20261116-8af4 的「运行后观测义务」只落蓝图散文（主体写成「维护者」）未落技能，26 天后同类事件复发且规模扩大。其二，dev-accept 的放行逻辑缺归因纪律：两份 passed 验收报告把 agent shell node 22 造出的 25 条环境红用「同环境两边对照」判成「main 预存红」放行——对照只能证明非本次交付引入，证明不了 main 是绿的；dev-accept 的 rejected 判据只挂 `check.sh all`，验收场景点名的 `pnpm test` 红灯不在判据内。其三，CI 的 `pnpm test` unit 红即短路，e2e 段连续 11 次 run 没有执行，遮蔽期内部署了 7 个 PR。

主干当前实际红着，三个红因都有实证：unit 段 `store-sync-static-guard.test.ts:27` 用 macOS 专属 `md5` 命令，ubuntu runner 报 ENOENT（B 段红因）；e2e 段 `dsh-mcp-e2e-integration.test.ts:124-147` 运行时探测 `dist-tags.next`，上游 2026-12-12 发布 0.3.0-rc.1 改变运行时行为后断言 `:614` 即红（A 段红因）；`plugin-install.test.ts` 无 node 版本前置门，node < 24.9 环境下同一原因在另外四个带门 e2e 文件呈 8 条 skip、在该文件呈 25 条红。FR-1 的入口读数一旦落地，主干红会让所有 dev-ship 在入口停下——修红是观测纪律可用的前提。

## 方案

把蓝图 v1.66 已先行规格的四条纪律转写成执行代理实际会经过的技能步骤与机械门：dev-ship 与 dev-execute 合回段落「PR 检查终态门与主干健康读数」三观测点（入口读主干、合并前等终态、合并后观测留痕）；dev-accept 落「非绿先归因」并把 rejected 判据的检查红灯口径扩至验收场景点名的检查命令；dev-retro §4 落「采纳项落实形态核验」；`check.sh all` 落 engines.node 运行前自检。机械面同批落：CI 工作流拆 unit/e2e 两步（契约测试同批翻转）、门覆盖面守护测试与门函数收敛单点。

三处清红修复随本 need 并入（D1 拍板）：store-sync guard 哈希改 `node:crypto`、dsh-mcp e2e 断言对齐官方实际行为并显式钉版替代运行时浮动探测、plugin-install e2e 补版本门并让失败断言带报因。清红交付自身经 FR-1 豁免链续接（D2 拍板：FR-1 维持现文）。落地顺序上修红先于观测纪律生效——修红票合回时主干转绿，观测门落地后不再有全员停摆面。

## 用户故事

1. 作为执行合并的代理（dev-ship），我想在入口读主干最近一次 CI run、合并前等 PR 检查终态、合并后观测 BASE_REF run 至终态并留痕，以便不带主干红合并、不以「还没出结果」放行。
2. 作为执行合回的编排代理（dev-execute），我想让合回段有三观测点同款条文，以便编排路径与单票路径的合并纪律一致，不再出现「编排绕过单票门」的形态。
3. 作为执行验收的代理（dev-accept），我想在取证遇非绿时先归因后判定、预存/环境性判定必须附参考环境证据，以便环境红不再被同环境对照误判成存量红放行。
4. 作为执行复盘的代理（dev-retro），我想按落实形态核验每条采纳项（执行代理义务必须落技能步骤或机械门、延后项必须带载体），以便「规格先行」不再被记成已落实、延后项不再无人认领。
5. 作为套件使用方，我想在 node 低于项目 `engines.node` 下限时得到明确报错与升级处置命令，以便不面对无解释的成片测试红。
6. 作为仓库维护者，我想让 CI 的 unit 红不再短路 e2e、两段各自报告结论，以便遮蔽期内不再有 PR 在 e2e 结果不可见时合并。
7. 作为维护者，我想让门覆盖面有守护测试盯着（清单内文件缺门即红），以便「标准只覆盖到作者记得的文件」的漏门成因不再复发。
8. 作为在 node 22 环境跑 e2e 的开发代理，我想让 plugin-install 在环境不满足时 skip 留因而非 25 条红，以便一眼分清产品坏了还是环境不对。
9. 作为 linux 上的 CI runner，我想让 store-sync 守护测试用 `node:crypto` 内建哈希，以便 unit 段不因平台外部命令缺失而红、e2e 段不被遮蔽。
10. 作为依赖 dsh 集成 e2e 的维护者，我想让取版显式钉版、断言与官方实际 `mcp-manager` 域行为对齐，以便上游发版不再无预警打红主干。

## 实现决策

- **依据总纲**：蓝图 v1.66 四节为唯一规格依据（need 成功标准原句），技能正源与机械面逐条有对应落点、零语义漂移转写；v1.66 修订记录⑦已声明蓝图本版零改动（技能正源 / check.sh 双态资产 / CI 工作流均不在 v1.66 改动面），本 spec 不触蓝图——治理顺序「先改文档再改技能」已由 v1.66 治理先行完成；运行内补正例外见实现决策「评审阻断补正」条（复审建议核销，2026-12-19）。
- **dev-ship 三观测点（蓝图 §11.8「PR 检查终态门与主干健康读数」条）**：①入口门禁后读 BASE_REF 最近一次 CI run 终态（GitHub / GitLab 出口用 `gh` / `glab` 等价命令；local 出口或仓库无 CI 工作流时如实声明「无 CI 观测面」后跳过），非 success 停下报告红项，用户显式豁免并在 PR Evidence 留痕后才续接、沉默不算豁免；②交付链序在 PR 准备与 pre-push 门之间插「PR 检查终态门」（`gh pr checks` 等待至终态，未终态不进合并确认，非 success 停下指路 /dev-fix）；③执行合并后观测 BASE_REF 触发的 run 至终态、结论写入收口留痕，红即停下、收口序列不带主干红继续。
- **dev-execute 合回段同款（蓝图 §11.17「运行后观测义务」落实形态句）**：run-mechanics 合回段的门序（入口读数、合回确认前等检查终态、合回后观测至终态）与 dev-ship 同款；观测主体是执行合回的代理，不是泛指维护者。
- **dev-accept 非绿先归因（蓝图 §11.9「非绿先归因」条）**：取证遇 fail 或 skip 先引用报因原文（skip 取 `# SKIP` 行、fail 取 error 文本）按报因归类，按文件或位置归类不构成归因；「预存 / 环境性」判定附参考环境证据（CI run 结论或修正环境后的基线绿），同环境两边对照不得单独作预存依据；rejected 判据从「存在硬伤或 `check.sh all` 红灯」扩为含验收场景 Then 点名的检查命令红灯——Then 未满足即 rejected，不得以注记放行。
- **评审阻断补正（运行内修订，2026-12-19，无人值守自治修订；触发 = 票 20261219-ddb2 评审标准轴阻断 1 条）**：蓝图 §11.9 ③「环境红先修环境、重取证据后再判」与 dev-accept 既有承载分流强制句（自动化段任何一条红即停指路 dev-fix、不续跑、不在验收现场修）对「自动化段非绿、归因为环境红」同一事件给出相反强制动作，缺口在 v1.66 正源即存在（非转写引入）。修订授权票 ddb2 改动面扩至：蓝图 §11.9「非绿先归因」条 ③ 补分流衔接从句（环境归因红附 ② 参考环境证据修环境、重取证据后续跑该套件；非环境性红仍按承载分流即停指路 dev-fix、不续跑）+ 蓝图修订记录补正行；技能侧 ：88 承载分流条、:96 失败只记录条尾与 ③ 同批补同款衔接，使环境归因红与非环境红的处置各有唯一归宿——「先改文档再改技能」在票内闭合（蓝图先行提交、技能随后提交）。
- **dev-retro 落实形态核验（蓝图 §11.10「采纳项落实形态核验」条）**：义务主体为执行代理（执行合并/推送的 dev-ship 与 dev-execute、执行验收的 dev-accept）的采纳项，落实形态必须是技能步骤或机械门，只落蓝图/README/标准不记已落实；延后落实项须有载体（在盘 spec/票或改动清单待办行）；报告「采纳与落实」节逐条写明落实形态与载体，审计基准指向 commit-channel-selection 分册。
- **check.sh 运行前自检（蓝图 §5.4 `all` 行）**：`cmd_all` 在检查循环前自检——项目 `package.json` 声明 `engines.node` 且 `node --version` 低于其下限时报错退出并给处置命令（升级命令形态沿 CLI 版本守卫先例：报当前版本、下限值、升级动作），不静默换运行时；未声明 `engines.node` 时行为逐字不变（不新增输出、不拦截）；node 恰等于下限放行（边界值）。双态资产双写（setup-workspace assets 副本与 `.sdlc/` 活本同文），并过 setup-workspace 测试套件（need 风险节要求）。**运行内授权补记（2026-12-19，无人值守自治，触发 = 票 bc9b 评审双轴建议合流；措辞收窄随复审 N2）**：node 不可核真（PATH 无 node 或 `node --version` 失败）且声明形态命中时 fail-loud 拦截、零检查命令执行——PATH 无 node 报错含「找不到 node」；`node --version` 失败报错含失败退出码与声明值——「不静默换运行时」的延伸语义入 spec 授权，随票 bc9b 补测试钉住；RUN_PREFIX 包裹（docker / 版本管理器）场景的探测适配不在本票面，留后续 need。
- **CI 拆步（复盘采纳 C3）**：regression-gate 工作流的 `pnpm test` 单步拆为 unit、e2e 两步，unit 红不短路 e2e、两段各自报告结论；`test/unit/ci-workflow.test.ts` 是文件即契约（AGENTS.md 已知坑），步骤链契约与 expect 前置步序断言同批翻转；`package.json` 的 `scripts.test` 串行形态零改动（拆的是 workflow 面，本地全量入口不变），scripts.test 串行形态契约测试不动。
- **S1 守护测试与门函数收敛**：新增守护测试静态断言 node-test-skip-gate 分册「门覆盖面与守护」节清单内每个应带门文件都调用对应门函数（分册规则 3）；门函数收敛为单点 helper、不在各文件各写一份（分册规则 2「收敛随守护测试同票」）；`plugin-install.test.ts` 的「待补门」行随 FR-8 补门落地销项，销项后守护测试对在册 e2e 文件全绿。
- **plugin-install e2e 补门（复盘 fix 候选 F3）**：按分册口径加 node 版本门——门返回 boolean + 测试体内联 return（反例形态已实证：skip 封在 helper 内调用方不截断会产出「skipped + exit 0 + 失败栈」矛盾报告）；安装失败断言的消息带 stderr 尾部——复盘 F3 实证 22 条失败消息是裸退出码比较无报因，带尾部后报因（版本守卫原文）可读。
- **store-sync guard 哈希改 `node:crypto`（复盘 fix 候选 F1）**：`md5 -q` 外部命令替换为 `node:crypto` 运行时内建哈希（test-portability 分册规则，S2 已先行落册），darwin 与 linux 结论一致、unit 段不因平台外部命令缺失红；断言面（五份拷贝唯一哈希数 = 1）零改动。
- **dsh-mcp e2e 钉版与断言对齐（复盘 fix 候选 F2）**：真跑分支版本组装改显式钉版（测试文件内常量声明，注明钉版依据与复核触发点），不再运行时探测 `dist-tags.next`；断言与官方实际 `mcp-manager` 域对齐走「先判产品行为」程序——先在钉版组合上实判官方语义（判定记录留票 Progress），再改断言或实现；判定为官方语义即浮动版位时改动面从断言扩到实现、拆票时圈定（need 风险节）。显式钉版是对 ADR 20261118-ad91 决策 2「真跑分支显式钉 `dsh@<dist-tags.next>`」的机制级偏离：**偏离设计点 + 理由**——运行时浮动探测在上游 0.3.0-rc.1 发版日被实证为 CI 红因（仓内零提交、上游一发版即红），显式钉版以放弃自动跟随换确定性；ADR 正式 supersede 随本 spec 实现票走 dev-design 通道补录，本偏离不升格阻断起草。分册「版本家族正则不得硬钉」教训（评审 20261118-923e）的对立义务仍成立：断言不得钉版本字面，只断言钉版组合的实际行为。
- **探针实证义务（need 假设节，未经系统调研、实现时补证）**：`gh pr checks` 与 `gh run list` 的输出形态（终态集合、失败项字段、等待语义）按 first-party-api-probing 标准在实现时探针实证，不凭文档转述；探针记录（命令与输出摘录）留票 Progress，技能条文只引用实证过的字段。
- **双态与清单同步面**：check.sh 双写两处同文；技能正文改动后复核 docs/skills.md 技能清单（计数与行不变则只复核不翻转）与既有静态锚守护测试钉点（蓝图版本行钉点三测试、run-mechanics-gate-discipline 等受守护文本钉点），随批翻转按 commit-channel-selection「受守护文本的钉点同批翻转」口径。

## 测试决策

- seam 清单：dev-ship 纪律文本（三观测点句 + 交付链序插入位）；run-mechanics 合回段（同款门序）；dev-accept（非绿先归因条 + rejected 判据扩展句）；dev-retro §4（落实形态核验条）；check.sh 双态（自检行为可实测：声明 engines.node 且 node 低于下限报错退出给处置命令 / 未声明零行为变化 / 恰等于下限放行）；regression-gate.yml 步骤链（unit、e2e 两独立步）；ci-workflow.test.ts（契约翻转，先例即本测试）；门覆盖守护测试（新落，静态断言清单内文件调用门函数）；plugin-install.test.ts（门调用 + 失败断言消息形态）；store-sync-static-guard.test.ts（哈希实现替换，断言零改动）；dsh-mcp-e2e-integration.test.ts（钉版常量 + 断言 + 无运行时 dist-tags 探测）。
- 既有同类测试先例：ci-workflow.test.ts（workflow 静态契约守护，文件即契约）；test-portability 分册（哈希用 node:crypto 的规则正源）；node-test-skip-gate 分册「门覆盖面与守护」节（守护测试的规格来源，S1 先行落册）；dsh-ts-loading.test.ts（boolean 门 helper + 内联截断的正例形态）；setup-workspace 测试套件（check.sh 资产行为测试宿主，FR-5 风险面）。
- 行为实测：check.sh 自检三态（低版本报错 / 未声明不变 / 边界放行）在受控 node 环境实测；gh 探针输出留 Progress；dev-ship 门条款文经临时 git 仓库演练形态复核（spec 0006/0012/0013/0016 先例）不强制本轮——门触发面在真实合并流程的首次核验走集成级人工段。

## 验收场景

- [FR-1 | 工单级] Given BASE_REF 最近一次 run 为 failure，When dev-ship 进入流程，Then 入口停下报告红项，不进 PR 准备与合并确认；用户显式豁免且 PR Evidence 留痕后才续接，沉默不算豁免。
- [FR-1 | 工单级] Given 仓库无 CI 工作流或 TRACKER 为 local 出口，When dev-ship 进入流程，Then 如实声明「无 CI 观测面」后跳过读数，不虚构终态、不拦截。
- [FR-2 | 工单级] Given PR 自身检查仍在运行，When 到达合并确认前，Then 等 PR 检查至终态，不以「还没出结果」放行；终态非 success 停下报告并指路 /dev-fix。
- [FR-2 | 工单级] Given 执行合并完成，When BASE_REF 触发 run，Then 观测该 run 至终态且结论写入收口留痕；终态红即停下，收口序列不带主干红继续。
- [FR-2 | 工单级] Given dev-execute 进入合回段，When 检查 run-mechanics 条文，Then 合回段含入口读数、等检查终态、合回后观测三处同款门。
- [FR-3 | 工单级] Given 验收取证出现 fail，When 判定，Then 逐条引用 error 原文并按报因归类；只按文件或位置归类不构成归因，不得判过。
- [FR-3 | 工单级] Given 验收取证出现 skip，When 判定，Then 引用 `# SKIP` 行原文归类；环境前置 skip 与产品缺陷 skip 区分呈现。
- [FR-3 | 工单级] Given 一条「预存 / 环境性」判定，When 出具，Then 附参考环境证据（CI run 结论或修正环境后的基线绿）；同环境两边对照单独出现时不构成预存依据，不得据此放行。
- [FR-3 | 工单级] Given 验收场景 Then 点名的检查命令红灯或 Then 条款未满足，When 判定，Then rejected，不得以注记或残余风险放行。
- [FR-4 | 工单级] Given 复盘改动清单含义务主体为执行代理的采纳项且只落了蓝图/README/标准，When 落实核验，Then 不记已落实；技能步骤或机械门在盘才记已落实。
- [FR-4 | 工单级] Given 一条延后落实的采纳项，When 记录，Then 报告写明载体（在盘 spec/票或改动清单待办行）；无载体不得写已落实。
- [FR-5 | 工单级] Given 项目 `package.json` 声明 `engines.node` 下限 24.9.0 而运行 node 为 22.x，When 运行 `check.sh all`，Then 报错退出（exit 非 0），输出含当前版本、下限值与升级处置命令，不执行任何检查命令、不静默换运行时。
- [FR-5 | 工单级] Given 项目未声明 `engines.node`，When 运行 `check.sh all`，Then 行为与现状逐字一致（不新增输出、不拦截、检查循环照常）。
- [FR-5 | 工单级 | 异常流边界值] Given 运行 node 恰等于 `engines.node` 下限，When 运行 `check.sh all`，Then 放行照常执行检查循环。
- [FR-5 | 工单级] Given setup-workspace assets 副本与 `.sdlc/` 活本，When 比对，Then 两份 check.sh 含自检改动后同文（双态一致）。
- [FR-6 | 工单级] Given regression-gate.yml，When 检查步骤链，Then unit 与 e2e 为两个独立步骤且 e2e 不以 unit 成功为前置；ci-workflow.test.ts 契约断言（步骤链序、expect 前置于 e2e 步）同批翻转并在翻转后全绿。
- [FR-6 | 集成级 | 人工：两段独立执行结论只存在于真实 runner 的 CI run，无自动化夹具承载] Given CI linux 环境且 unit 段失败，When 该次 run 结束，Then e2e 段仍执行且两段各自报告结论（run 页可见两段独立结论）。
- [FR-7 | 工单级] Given 门覆盖守护测试与门清单，When 清单内应带门文件缺门调用，Then 守护测试红并报缺门文件名；清单文件齐门时全绿。
- [FR-7 | 工单级] Given FR-8 补门落地，When 跑守护测试，Then `plugin-install.test.ts` 待补门行销项，守护测试对在册 e2e 文件全绿；门函数收敛为单点 helper（四个文件的各一份 `assertGate` 收敛，分册规则 2）。
- [FR-8 | 工单级] Given `plugin-install.test.ts` 带版本门，When node 低于 24.9 环境执行，Then 门返回 boolean 且测试体内联 return，结果呈 skip 留因（原因含版本事实）非红——形态与 `dsh-ts-loading.test.ts` 正例一致。
- [FR-8 | 工单级 | 异常流] Given plugin-install 断言失败，When 断言消息生成，Then 消息带 stderr 尾部（可读到报因原文，如版本守卫原文），不再是裸退出码比较。
- [FR-9 | 工单级] Given store-sync-static-guard 守护测试在 darwin 执行，When 归一哈希计算，Then 调 `node:crypto` 内建 API、零外部命令调用，断言面（五份拷贝唯一哈希数 = 1）零改动且通过。
- [FR-9 | 集成级 | 人工：linux 侧结论只存在于 CI runner，随拆步后首个 CI run unit 段绿核销] Given CI linux 环境跑 unit 段，When store-sync 守护测试执行，Then 结论与 darwin 一致、不因 `md5` 缺失红。
- [FR-10 | 工单级] Given dsh-mcp e2e 真跑分支，When 组装版本，Then 版本来自测试文件内显式钉版常量（注明钉版依据与复核触发点），文件内零 `dist-tags.next` 运行时探测调用。
- [FR-10 | 工单级 | 异常流] Given 钉版组合上的官方实际行为判定，When 「先判产品行为」执行，Then 判定记录（实际行为取证与结论）留票 Progress 后才改断言或实现；断言与官方实际 `mcp-manager` 域行为一致且本地真跑通过。
- [FR-1 | 集成级 | 人工：门在真实合并流程的触发依赖真实 gh 观测与真实主干红态，无自动化夹具承载（spec 0016 同款处理）] Given 主干非绿态，When 代理真实进入 dev-ship，Then 入口被拦下并报告红项，修红或豁免留痕后续接。
- [FR-2 | 集成级 | 人工：合并后观测依赖真实合并触发的 run，静默红（0s startup failure 类）只能靠 run 列表巡检兜底] Given 真实合并执行，When BASE_REF run 终态产出，Then 观测结论出现在收口留痕中。

## 非目标

- 不启用平台侧必过检查（C2——F1/F2 清红后的 GitHub 仓库设置人工操作，不属代码交付；C2 范围已拍板为仅约束 PR 合并）。
- 不回写主册蓝图册（归 /dev-blueprint）；蓝图 v1.66 零改动声明下本 spec 不触蓝图——例外见实现决策「评审阻断补正」条：该条授权的 §11.9 衔接从句与修订记录补正是 v1.66 自身缺口的运行内补正，随票 ddb2 落。
- 不给 `expect` 前置加门（分册判「无门，缺失即红」为有意形态，CI 显式安装承担）。
- 不动 `package.json` 的 `scripts.test` 串行形态与本地全量入口（拆步只在 workflow 面）。
- 不处置宿主环境 PATH 冻结（复盘 E1，提请用户处置的环境事实，非仓库改动）。
- 不开 F4 观察项的票（`dsh-ts-loading.test.ts:356` 非确定性红留观察，复现即开票）。
- 不改 dev-ship/dev-execute/dev-accept/dev-retro 四技能外的其他技能条文与编排文件（spec 0013 图内阶段链零改动，dev-execute 改动面仅 run-mechanics 合回段）。

## 备注

- 来源：need 20261219-2d51（confirmed 2026-12-19，D1 = F1/F2/F3 全并入、D2 = FR-1 维持现文）+ 复盘 20261219-f581（采纳项 C1/C3/C4/K1/K2/S1 与 fix 候选 F1/F2/F3）+ 蓝图 v1.66（§5.4、§11.8、§11.9、§11.10、§11.17 五处先行规格）。本 need 名下无调研报告、无设计产物（缺口节不适用）。
- 证据锚点：skills/dev-ship/SKILL.md §3.4/§3.5/§4.1（门序插入位）；skills/dev-accept/SKILL.md:92/:106（rejected 判据现文）；skills/dev-retro/SKILL.md §4（落实核验落点）；skills/dev-execute/references/run-mechanics.md 合回段；.sdlc/check.sh:452（cmd_all）；.github/workflows/regression-gate.yml:81（`pnpm test` 单步）；test/unit/ci-workflow.test.ts:314/:355（契约翻转面）、:457（scripts.test 串行契约不动）；docs/standards/node-test-skip-gate.md:33-46（门清单与待补门行）；test/unit/store-sync-static-guard.test.ts:27（md5 调用）；test/e2e/dsh-mcp-e2e-integration.test.ts:120-147（浮动探测）、:614（断言）。
- 分轮拍板：round 1 = FR-1..FR-10 全量——need 本身即最小可交付整体：修红是 FR-1 可用性前提（D1 拍板并入的因）；复盘 20261116-8af4 元教训是规格落册不落技能致复发，C1/K1/K2 的蓝图-技能漂移每拖一轮就多一段纪律缺席窗口；蓝图 v1.66 已先行落册、转写风险低。分轮提议已按纪律向用户提出（全量 vs 两轮拆分：先清红后纪律），未获作答，按推荐全量起草落盘；批准门可改判两轮拆分。
- ADR 偏离记录：FR-10 显式钉版 vs ADR 20261118-ad91 决策 2 的偏离已记入实现决策（偏离点、理由、supersede 走 dev-design 通道随实现票）；偏离处置提议已向用户提出（spec 记偏离 / 先 supersede ADR / 判非冲突），未获作答，按推荐形态落盘；批准门可改判。
- 与在飞链改动面交叠提示（dev-plan 拆票时复核）：本 spec 与 spec 20261219-7aed（dev-review 安全轴）都触 `.sdlc/check.sh`，但函数区不相交（那边 review 词表、这边 cmd_all 自检）；verify-pack 对账三查与 docs/skills.md 清单计数不受本 spec 影响（四技能行不变）。
- 运行内修订记录（无人值守自治，2026-12-19）：实现中评审（票 ddb2 标准轴）发现蓝图 §11.9 ③ 与 dev-accept 承载分流条款的衔接缺口（正源 v1.66 即存在），按 dev-execute §8 无人值守 spec 缺口处置自治修订本 spec（实现决策新增「评审阻断补正」条 + 非目标例外句），授权票 ddb2 扩面修复（蓝图 §11.9 衔接从句 + 修订记录补正 → 技能 :88/:96/③ 同款衔接 + ③ 出口判据括注）；影响面 = 蓝图 §11.9 一条 + dev-accept 三句 + 本 spec 三处，FR 与验收场景零变化。
