<!--
归档自 ZCode 会话 session_6cc2291bc6f073faba0bf8480ad2c62c（2026-10-25），
原路径 ~/.zcode/workspace/draft-11e07271-3766-4280-8b08-91cef365f421/sdlc-skills-blueprint.md，
2026-10-26 归档入本项目。自 v1.1 起进入修订期，治理规则（先改本文档再改技能）
继续适用；历次修订记录见下方版本行。
-->

# SDLC 技能集设计蓝图

> 版本 1.77 · 2026-12-27（初版 1.0 · 2026-10-25）· 本文档是这套技能集的唯一设计真相源。
>
> **v1.1 修订记录（setup-workspace 实现前定稿）**：§5.2 新增 docs/standards/，升级 GLOSSARY.md 与 CODING_STANDARDS.md 语义；§5.3 哨兵块文本更新（去 src/ 假定，增 GLOSSARY 与标准索引引用）；§5.4 ticket 允许 in-progress 重入、all 增加零检查命令行为与 RUN_PREFIX 包裹、publish 适配器缺失行为；§5.5 config.sh 新增 BASE_REF / RUN_ENV / RUN_PREFIX / PKG_MGR / CODE_DIRS；§6.1 增列表字段单行注记；§11.1 setup-workspace 规格全面细化（智能体识别、单仓/monorepo、环境探测、标准导入、按需加载）；§13.1 附件分 assets/ 与 references/ 两类；§14 starters 定稿落点与新增待定项。实现期间补记：轻门禁由 pre-commit 修正为 **commit-msg** hook（git 时点事实：pre-commit 阶段消息未写入，机械校验无从执行）。
>
> **v1.2 修订记录（spec 0001，2026-10-27）**：tracker 出口枚举全面增加 GitLab（§5.2/§5.5/§11.1/§14；选 GitLab 验 `glab auth status`，失败明确回落 local，适配器仍属批 3）；参考技能 4→5，新增 ref-git-commit——规范提交与合并信息（§7/§7.1/§7.2/§10.1/§10.2；dev-implement 开工装载、dev-ship 装载）。三平台 issue/PR 模型调研落盘 docs/research/0001，作批 3 tracker 适配器实现参考。
>
> **v1.3 修订记录（sdlc 实现，2026-10-27）**：§11.2 sdlc 总控规格操作化——默认模式报告固定结构（当前阶段/可做的事/被挡在哪/循环状态）；next 模式新增路由表（落技能 `references/next-mode.md`）、断链处理（目标技能未安装时报告并指路，禁止越权代劳）、多张可开工工单须问询（带默认建议）；新增**上下文 token 水位线**（`references/context-watermark.md`）：每次调用目标技能前评估会话上下文 token 用量占窗口百分比——绿 <30% 正常推进、黄 30%–50% 只推进单阶段且出口不自动串联、红 ≥50% 停止推进并建议新会话从盘上续接；拿不准按更高档执行，水位收窄的是推进距离，不是决策纪律。
>
> **v1.4 修订记录（ref-testing 实现，2026-10-27，spec 0003）**：ref-testing 规格化——测试细则从"红绿循环 + 集成两层"扩为六类测试参考（red-green 红绿循环 / table-driven 表格驱动 / integration 集成 / e2e / stress-capacity 压力与容量 / chaos 混沌），采用 SKILL.md（通则 + 场景路由）+ references/（六类细则）两级结构（§7.1/§7.2/§11.3）；通则新增"可重复确定"；§7.2 明确"固定时机装载技能本体、场景内按需加载细则"。
>
> **v1.5 修订记录（dev-implement 实现前定稿）**：§12 范文同步 §7.2 引用矩阵——§2 装载上下文补"再用 Skill 工具装载 ref-implementation、ref-testing、ref-git-commit；写测试前重读 ref-testing，细则按 ref-testing 场景路由表按需读取、一次只载一个"（v1.2 增补引用矩阵时范文漏同步；治理规则：先改文档再改技能）。
>
> **v1.6 修订记录（dev-implement 评审 0004，2026-10-27）**：§12 范文 §1.2 首条校验项补 in-progress 重入语义——原文只写"status: ready"，与 §5.4 门禁契约"ready（或 in-progress 重入续接）"及范文 §5 中断交接的续接前提矛盾（评审 0004 标准轴建议采纳；先改文档再同步技能）。
>
> **v1.7 修订记录（dev-retro 实现，2026-10-27）**：§11 改题"技能规格"并新增 §11.10 dev-retro——复盘报告定为 `docs/retros/` 轻产物（§5.2 目录树与所有权表随之调整；frontmatter 仅 `id`/`status`/`created`，不进 check.sh 门禁）；§10.2 批 2 要点补 dev-retro 条目。
>
> **v1.8 修订记录（dev-fix 实现，2026-10-27）**：新增 §11.11 dev-fix——dev-fix 定位为"分诊定级 + 开 fix 票 + 转入实现链"，实现复用 dev-implement 的红绿纪律（失败测试先行即复现），不自带实现循环；§8 决策点全表 dev-fix 出口相应改为"自动调 dev-implement（经其出口到达 dev-review）"，§7.2 注明 ref-testing 经 dev-implement 链装载，§6.4 工单模板产出者补 dev-fix。
>
> **v1.9 修订记录（dev-design 实现，2026-10-27）**：新增 §11.12 dev-design——design 定位为**可选产物**（ADR 三条件命中或结构非显而易见才做，入口亮牌可拒绝；spec approved 才进），不是必经门禁；design 与 adr 模板要点补入 §6.5（validate 对两者保持轻校验——仅 frontmatter 与状态，节同构靠模板内嵌保证）；§7.2 补 ref-writing 装载行，§8 决策点表补 dev-design 行。
>
> **v1.10 修订记录（dev-clarify 实现，2026-10-27）**：新增 §11.13 dev-clarify——管线入口，想法 → need，need → confirmed 的推进者。① 开放问题"清零"操作定义 = **三路归置**（有答案→正文对应节；答不了→过查证过滤闸转显式假设进「假设与风险」；明确不做→「范围与非目标」；节内允许留拍板记录，实盘 need 0001 先例），§6.2 模板与 check.sh 零改动，dev-spec 入口措辞同步为"仍有未拍板的问题"（拍板记录不算未决）；② 方法细则 references/ 化（五文件 viewpoint / use-case / risk-mvp / prototype / research，亮牌确认后一次载一个；§9 表保留为选择路由，首个带 references/ 的流程技能，先例 sdlc / ref-testing 两级结构）；③ 采集走**校准阶梯**（①查证→②陈述句确认→③决策卡→④可点 HTML 原型→⑤转假设）与**查证过滤闸**（转假设前必问"5 分钟能查证吗"，假设表里只剩真未知）；④ **决策卡**（呈现层，不落盘为独立产物）：来源/堵着什么/具体选项+长什么样/选错代价/默认建议引用用户原话/合法出口"说不清→转假设"，原则"概念归 AI，图例归用户"；⑤ 阶梯④ = **可点 HTML 原型**（单文件内联零依赖 ≤200 行、落临时目录不进仓库、三态切换、主流程可点通、用完即弃、走查转写场景节；ASCII 线框降为兜底）；⑥ §11.2 sdlc 新增 **RUP 阶段判读层**（LCO/LCA/IOC/PR 锚定现有状态机 + 工作流强度表，纯语义零新状态零新门禁；§2–§6 不动故 METHOD.md 零同步）；⑦ RUP 副接入：§9 用例驱动行补完整用例骨架（Actor→前置→主成功场景→扩展/异常流→后置），五部件各喂 need 一节；⑧ 经典产物映射注记入 §11.13 产物边界（SRS 即 spec 每轮一张，need ≈ Vision 稳定意图贯穿多轮——反 BRUF 有意设计；用例模型/DFD/分析模型/数据字典的"实"已被 need 场景节 / design 数据流节 / spec 实现决策内嵌 / GLOSSARY 吸收，不立 docs/analyses/——产物必须有下游消费者；模板固定骨架不固定深度）。明确不接：RUP 文档仪式（SAD、迭代计划全套）、九工作流映射成技能、阶段评审式门禁。
> **v1.11 修订记录（dev-research 实现，2026-10-27）**：新增 §11.14 dev-research——技术调研 → 带一手来源引用的报告（§10.1 批 3）。定位：脊柱上有位置（§4.1）但**不进自动串联链**——sdlc next-mode 路由表不加行，调研是按需服务不是必经门禁，用户手动或 dev-clarify 调研驱动联动触发；研究问题三要素（答什么/为什么重要/影响哪个 FR 或假设）承 §11.13 调研驱动细则的接口，入口亮牌"内联查证 vs 系统调研"分流，决策点 = 问题清单确认（防答非所问）；调研纪律：后台代理并行检索、只信一手来源（二手只能作线索须回溯）、每条结论带引用与检索日期、事实与判断分离，配防编造三招（关键结论回原文核验/一般抽验、禁止训练记忆冒充检索结果、检索不可用停手如实相告）；research 产物维持无状态轻校验（§6.1），节同构靠模板内嵌保证，报告是落盘时点的快照、过期重开新张不原地改写；出口指路（结论作 spec 实现决策依据 / 回决策卡拍板）不自动串联、不代拍板。docs/research/0001（tracker 三平台调研）为格式先例。另同步 dev-clarify 细则 research.md 两处过时"（批 3）"标注。
>
> **v1.12 修订记录（批 3 tracker 适配器实现前定稿，2026-10-27）**：适配器契约定稿——`publish <file>` 之外的投影失败（CLI 缺失/未认证/API 报错/坐标配置缺失）一律明确警告并跳过（exit 0），不阻断技能出口链（§5.4 措辞由"适配器未实现（批 3 的 github/gitlab/codeup）"改为"适配器未安装"，警告语义对自定义/未安装适配器长期成立）；投影形态 = github/gitlab 走官方 CLI（gh/glab）投到平台 issue，codeup 走 OpenAPI 直连（个人访问令牌 `x-yunxiao-token`）投到 Projex 工作项，正文首行带盘上产物指针、本地 `.map` 文件记"盘上路径 ↔ 平台对象"对照（盘上是真相源，不回读）；Codeup 坐标定稿 `TRACKER_REPO=<organizationId>/<spaceIdentifier>`，工作项类型标识不做运行时探测（类型列表端点未能在官方文档核验，"无来源不结论"），由配置项显式提供；§11.1 决策①与 §14 待定项同步（适配器随技能分发、Codeup MCP 指引以"适配器直连优先、MCP 可选"形态补入 decisions.md）。
> **v1.13 修订记录（dev-release 实现，2026-10-28）**：新增 §11.15 dev-release——版本 / CHANGELOG / 发布检查单 / 部署验证（§10.1 批 3）。定位仿 dev-research：脊柱上有位置（§4.1 交付 ship / release）但**不进自动串联链**——sdlc next-mode 路由表不加行，发布时机是人的决策不是必经门禁，用户手动触发；dev-ship 出口契约不变（合并后仍自动调 dev-accept）。发布点 tag 与推送是单向门必须问人；版本号按语义化版本映射逐条带来源确认（破坏性→major，0.x 期按 semver 惯例→minor；新用户可见能力→minor；缺陷修复→patch）；CHANGELOG.md 懒创建沿用 §5.2 所有权表既有约定（只补缺失骨架，Keep a Changelog 分类），**不开新 docs/ 产物目录、check.sh 零改动**——CHANGELOG 与 tag 不进 validate（与 retro 轻产物同理，门禁只管有真实代价的事）；§7.2 引用矩阵补 dev-release → ref-writing（CHANGELOG 条目落盘前），§8 决策点全表补 dev-release 行；§10.1 dev-ship 行漂移修正（"PR + 合并 + tag"→"PR + 合并；工单 → done"，tag 语义归 dev-release，与 §11.8 及 dev-ship 技能正文一致）。
> **v1.14 修订记录（批 3 L4 hooks 实现，2026-10-28，need 0003 / spec 0005）**：L4 平台层拦截落地——判定脚本 `.sdlc/hooks/l4-guard.sh`（§5.2 目录树与所有权表新增 `.sdlc/hooks/` 行，setup 可整体覆盖；check.sh 零改动，保持纯 git 门禁），拦截两规则：**A** Bash 命令含 `--no-verify`（或 `git commit -n` 短形式）→ deny；**B** Edit/Write 落在 CODE_DIRS 下且无 `in-progress` 工单 → deny 指路 /dev-implement（"无工单"判据 = 无在办工单；CODE_DIRS 留空则规则 B 不生效，docs/ 与 .sdlc/ 不属规则 B 作用域）。载体：ZCode 工作区 `<repo>/.zcode/config.json` 顶层 `hooks` 块（`enabled: true` 必需、PreToolUse 单 matcher `Bash|Edit|Write`、process 型经 bash 调 guard）——setup 仅在命中 ZCode 适配器时合并该块（hooks 块归 setup，文件其余内容归用户；与 .git/hooks 同类，机器侧接线不进版本库）；deny 经 stdout JSON `permissionDecision`（带理由）回平台，**失效安全**：非 sdlc 工作区、stdin 异常、配置缺失一律放行（fail-open，门禁故障不锁死工作，L1/L3 兜底）。Claude Code 为同构候选载体，本批只接 ZCode。§3 L4 行、§5.5 CODE_DIRS 注记、§14 待定项随之现状化。
> **v1.15 修订记录（dev-docs 实现，2026-10-28）**：新增 §11.16 dev-docs——面向人的文档（README/API/用户文档）维护（§10.1 批 3 末项，批 3 至此全清）。定位仿 dev-research / dev-release：脊柱上有位置（§4.1 反馈沉淀 fix / retro / docs）但**不进自动串联链**——sdlc next-mode 路由表不加行，文档维护是按需服务不是必经门禁，用户手动触发。核心纪律 = **先核验后落笔**：写进文档的每条行为断言（命令/参数/输出/路径/限制）按三档核验留档——实跑 / 读实现 / 测试为证，三档都够不着如实标注"未核验"，禁止"应该如此"式措辞；文档与实现冲突以实际行为为准是默认建议，但**改哪边必须问人**（用户认定代码错 → 转 dev-fix 开票，修完再对齐——文档不将就错误行为）。维护范围限定"面向人的文档"（GLOSSARY 新词条）：流程产物归各自技能、METHOD.md 归 setup、CHANGELOG 归 dev-release、源码内注释与 docstring 属源码走工单——四条边界全是拒绝路径。§7.2 引用矩阵 dev-docs → ref-writing 行 v1.9 已有，零改动；§8 决策点全表补 dev-docs 行；不开新产物目录、无 frontmatter、不进 validate（README 等人文物非八类产物，与 CHANGELOG 同理），check.sh 零改动。
> **v1.16 修订记录（dev-execute 规划定稿，2026-10-28，need 0004 / spec 0006）**：新增 §11.17 dev-execute——V 模型整 spec 编排运行技能（§10.1 清单 20 → 21）。定位：输入点名 approved spec，构建运行依赖顺序图（blocked-by 拓扑分层，会话内视图不落盘、check.sh 零改动），在运行分支 + 运行 worktree 中按依赖序推进整 spec：同层无依赖票每票独立 worktree 经子代理并行实现（dev-implement 纪律原文复用零改动，并行度默认上限 4、参数可覆盖）→ 逐票 dev-review 编排模式评审（显式工单范围 + diff 基线 = 运行分支，出口止于 approved，单票路径零改动，§11.7 随之补契约）→ approved 票机械合回（不设人工门）+ 每次合回后预演（`check.sh all`，V 模型右臂上行）→ 全绿一次 PR（dev-ship 前半三节模板）+ pre-push + 合并确认（单向门）→ 全部票 done → 清理 worktree → 指路手动 /dev-accept 不自动串联。人交互恰两次（开工确认 + 合并确认）；异常流（设计级阻断 / spec 缺口 / 预演失败 / 合回冲突）一律停下问人带连坐阻塞面与指路。多会话可各跑各的 spec（worktree 隔离互不阻塞）；sdlc 默认报告增"运行中 worktree"段、next-mode 路由表加行（多票同 approved spec → 问询编排默认 / 单票，§11.2 随之同步）。工票 0012–0015。
> **v1.17 修订记录（spec 0006 round 2 命名修订同步，2026-10-28，票 0013 重入）**：§11.17 分支命名行改为——运行分支 `run/<spec-id>`、票分支 `run/<spec-id>-t<ticket-id>`。起因：round 1 命名 `run/<spec-id>[/<ticket-id>]` 在 git ref 名空间不可实现（`run/0006` 存在时 `run/0006/0012` 被 D/F 冲突拒绝，票 0013 首轮演练临时仓库一手复现），spec 0006 round 2 修订为扁平 `-t` 后缀（实测共存无冲突），本行随票 0013 同步；§11.17 续接行补"frontmatter 以运行/票 worktree 为准，主工作区在运行合回主干前是旧态"（演练实锤）。版本行补正：v1.16 时漏更，本版一并更至 1.17。
> **v1.18 修订记录（setup-reconstruct 规划定稿，2026-10-29，need 0006 / spec 0008）**：新增 §11.18 setup-reconstruct——存量项目知识逆向扫描技能（§10.1 清单 21 → 22）。定位按需服务同 dev-docs：不进 sdlc next-mode 路由表，用户手动触发，出口报告 + 指路。核心契约：逆向产物五路落点——逆向 need / 逆向 spec 落盘即 status: reconstructed（不进 frontier 与待办语义）、逆向 ADR status: accepted、折叠内容进 AGENTS.md 哨兵块外项目速览 / GLOSSARY 项目术语章 / docs/standards/ + CODING_STANDARDS.md 索引，产物形态与既有模板同构，check.sh 唯一机械改动 = 状态机表 need / spec 两行各加 reconstructed（随票 0001 落地）；证据与置信纪律——每条行为断言句末带统一 文件:行 证据引用、证据格式全文统一可 grep，查无证据的推断三选一（补扫取证 / 显式低置信 + 理由 + 补证路径 / 移入「开放问题」）；每张产物带扫描基线节（commit SHA、扫描日期、已覆盖 / 未覆盖范围，未覆盖区不得读成不存在）；确认前置——扫描全程只读、草案先行，用户显式确认后才落盘；落盘两路——未接入仓库先按 setup-workspace 全流程接入再写产物一次完成，已接入仓库仅写逆向产物、同名不覆盖；重跑 = 增量对齐——按基线 commit → HEAD diff 只重验涉漂移断言，基线缺失回落全量扫描；分轮协议按顶层模块边界切轮、入口优先、每轮收口一次确认，补扫 = 带范围参数的重跑。蒸馏永不触碰 reconstructed 产物（正向 / 逆向双轨互不污染）。
> **v1.19 修订记录（setup-migrate 规划定稿，2026-10-29，need 0007 / spec 0010）**：新增 §11.19 setup-migrate——存量项目套件迁移技能（§10.1 清单 22 → 23）。定位按需服务同 setup-reconstruct：不进 sdlc next-mode 路由表，用户手动触发，出口 = 迁移报告 + 对账清单 + 指路。核心契约：识别内置 matt / superpower 两套点名套件特征清单，不做通用识别器（matt 特征 2026-10-29 一手核验：§10.3 生命周期技能十四项、tracker 五枚 triage 标签、本地 tracker 目录 .scratch/、GLOSSARY-MAP.md、docs/agents/；superpower 特征以 dev-research 调研报告为准），非点名套件痕迹标"未处理"不擅自处置；翻译映射逐件分态——未完成外来工作进正向流程现态（spec 落 draft / ticket 落 ready 照常推进），已完成历史产物落盘即 reconstructed（复用 need 0006 状态机扩展，零新增状态），来源区分走产物正文「来源」行 + 对账清单、不走状态机，wontfix 显式弃置；tracker 开着的-issue 翻译后关闭并注明已迁移（平台 CLI 同款调用面，不扩 trackers 适配器，关闭失败留痕不阻断）；生命周期类外来技能移除或归档、写作类保留（判据沿 §10.3；用户全局安装须经用户确认作用域，不擅动）；门禁接入两态同 setup-reconstruct；对账清单落 docs/migrations/（§5.2 目录树与所有权表随之补行，轻产物待遇同 docs/retros/，frontmatter 仅 id/created，一次迁移一张落盘即终态）；superpower 实现票开工前须有 dev-research 调研报告；出口指路 setup-reconstruct 可选串联。check.sh 与 trackers 适配器零改动；GLOSSARY 登记「翻译映射」词条，README 技能表 setup-\* 区加行。
> **v1.20 修订记录（成员提交门禁，2026-10-29，spec 0009 / ticket 0007）**：§5.4 commit-msg 轻门禁增 Merge/Revert 信息头机械放行——合并/回退提交是 git 操作产物而非署名工作，不应要求工单引用；工作区仓库自身与成员转发（setup-workspace 成员 hook，转发细则在 generation.md「多仓工作区模式」）共用此子命令，一并受益。
> **v1.21 修订记录（dev-execute 并发决策落蓝图，2026-10-31，need 0010 / spec 0012 / 票 0019）**：dev-execute 并发模型改三段式（拆票端消除冲突面、编排端流水线推进、派发端按宿主自适应），先蓝图后技能。① §11.17 dev-execute：层屏障取消，推进节奏改**流水线合回**——票评审 approved 且 blocked-by 满足即合回+预演，不等同层其余票；"全部票 implemented 且预演绿"的全绿判定保留，运行依赖顺序图的"层"保留为展示与依赖满足判定视图，同层票在各自派发时基线上实现、合回后不重放基线；实现子代理**后台异步派发**（宿主支持时）——完成通知驱动编排不轮询、主会话可随时响应用户输入，票 implemented 即先行编排评审（评审在票 worktree 内、不触碰运行分支）；新增**开工预检**——建图后逐层比对同层票"改动面"行并与代码现状粗扫交叉，高重叠对与默认建议并入开工确认，改动面行缺失标"改动面未知"不猜测，不硬拦、无新增人工门；新增**宿主自适应派发回退链**——声明式工作流 > 后台子代理 > 同步子代理 > 串行逐票（末端串行保证任何宿主可运行），探测对象与优先序以四宿主并发原语调研报告为准，开工确认声明本次并发形态与命中原因；合回前 **merge-tree 干跑预检序**——同层取无冲突序合回，候选序全冲突才停机问人（异常流语义不变），预检只排序不自动解冲突内容；done 状态翻转表述对齐 ADR 0003 物化语义（落盘不提交，替换 gitignore 前的"[trivial] 状态提交"旧表述）。② §11.5 dev-plan：拆分纪律增**改动面互斥**——拆票逐票落"改动面"行（口径 = 目录或模块名，不写行级路径），同层票改动面相交 → 并票 / 标 blocked-by 串行 / expand–contract 重切三选一，在既有拆分粒度确认一并确认、不新增人工门；互斥判定不进门禁（validate 不受理票正文行，check.sh 零改动）。③ §8 决策点表 dev-execute / dev-plan 行同步，人工门仍为开工确认 + 合并确认两次；④ §7.2 引用矩阵与 §10.1 技能清单零改动（无新技能、无新引用）。
> **v1.22 修订记录（dev-execute 档 1 整图单运行，2026-10-31，need 0011 / spec 0013）**：档 1（声明式工作流档）从"每票一个工作流运行"重定义为**整图单运行**（GLOSSARY 项目术语章已登记），旧形态废除、不留档内中间形态，先蓝图后技能。① §11.17 dev-execute：**探测判据升级为四能力齐备**——脚本控制流（fan-out/join 表达依赖）、确定性门（命令门承载预演）、运行内人工门（升级提问/洞穴）、运行记录与恢复（journal 重放 + 脚本修订缓存复用），缺任一顺位落档 2；命中时开工确认后主会话生成一个工作流脚本承载整张运行依赖顺序图（同层 fan-out 并行、blocked-by 边控制流表达，票清单 / 边 / 并行度上限类型化参数传入，并行度默认上限 4 经工作流并发度参数承载，图仍会话内计算不落盘），**票阶段链**（worktree+物化 → 实现子代理 → 评审子代理 → merge-tree 预检序合回 + 翻转副本同步 → 预演确定性门）图内逐票串行、跨票按依赖并行，评审由图内评审子代理承载（报告契约 branch/tickets 不变；机械问题修后图内重跑该票评审阶段——主会话介入须轮询，违背"通知驱动不轮询"约束故弃）；五类异常流与合并确认经升级提问/洞穴**图内停下问人**（语义零回退：沉默不算确认、不自动解冲突、不自动重试、不自动改 spec、合并未执行不清理）；fix 票经**脚本修订补图**并入运行图重算后续、已完成步缓存复用不重做；**收口链全入图**（fresh 全量检查 → PR 准备 → pre-push 门 → 合并确认升级提问 → 执行合并 → done 落盘 → 清理 → 运行结算报告即出口报告）；恰两次人工交互定位不变（开工确认图外 + 合并确认图内）。档 2–4（后台子代理 / 同步子代理 / 串行逐票）形态与行为零变化；DeepSeek harness 工作流预览期无恢复机制落档 3 起步，Claude Code 档 1 定档由实现票按调研 0003 时效条款核验运行内人工门能力后定；开工确认声明本次形态与命中原因，命中档 1 说明与逐票档的编排模型差异；中断续接结合运行记录恢复，已合回票不重做。② §8 决策点表核对：dev-execute 行人工门仍为开工确认 + 合并确认恰两次（合并确认迁移图内承载，单向门语义不变），零改动。③ §7.2 引用矩阵与 §10.1 技能清单零改动（无新技能）；run-mechanics 与 SKILL.md 修订随工票 0025，演练与 GLOSSARY 生成资产副本同步随 0026。
> **v1.23 修订记录（design-\* 界面设计套件治理先行，2026-11-04，need 0013 / spec 0015 / 票 0032）**：新增 §11.20–§11.23 design-brief / design-baseline / design-ui / design-deliver 四条目——「场景约束 → 基线 → 设计 → 述标」链，四技能同构骨架（前置工作区校验 / 入口门禁 / 装载上下文 / 纪律 / 出口门禁 / 中断交接 / 禁止事项；description 写宽；中断 = 停前以 draft 状态落盘、重入从盘上续接），脊柱三点建议（dev-spec 出口"先述标再拆票" / dev-implement 装载基线分册与设计原则 / dev-accept 对照述标核销）不进本套件条目、随对应实现票同步；§6.5 design 模板补「界面设计」节说明（四小节 = 设计意图 / 角色约束 / 风格跟随声明 / 硬指标自查结果 + assets 约定）；§10.2 台账加批 4 行（治理文档先行，技能实现随后五票，§10.1 清单行随实现票补）。规则文本同步：METHOD（根 + assets 双份）状态表 design 行推进者补 design-deliver、产物目录说明补 designs/assets；GLOSSARY（根 + assets 双份）流程章 design 行同步推进者；README 技能清单 23 → 27、特色段与脊柱三点位各补一句。check.sh 与 hooks 资产零改动——assets 下的 METHOD / GLOSSARY 规则文本模板属双份同步资产，按 docs/standards/dual-copy-assets.md 纪律随改（spec 0015 非目标 3 精确化）。
> **v1.24 修订记录（dev-review 评审轴清单制，2026-11-04，spec 0016 / 票 0024）**：§11.7 dev-review 双轴句从"两轴可并行子代理执行"的许可措辞升格为**评审轴清单制 + 每轴恰一个独立子代理的强制纪律**（起因：实测 dev-execute 各档评审普遍单代理串双轴，上下文污染致审核偏颇，且轴写死无法按轴并发扩展）。轴 = 轴名 + 判断依据材料清单 + 产出节；每轴派发恰一个子代理、只装本轴材料，并行优先、串行次之、隔离不因串行而破；无子代理原语逐轴亲做、落稿再进下一轴并声明降级；聚合只聚合不重审不改写；加轴 = 清单加项 + 报告加节，派发与聚合条文零改动。§6.1 与 §6.5 出口及报告要点随之"两轴"改"各轴"并补评审形态声明；§7.2 引用矩阵 dev-review 行改随派发传轴子代理（执行体薄上下文）；§10.2 dev-review 交付行自测注记随票 0024 更新；GLOSSARY 登记「评审轴」（双份资产按 dual-copy-assets 纪律同步随票）。dev-execute 各档与 spec 0013 图内链执行纪律全文自动继承，编排文件零改动（spec 0016 非目标）。
> **v1.25 修订记录（dev-execute 运行形态双点选，2026-11-07，need 20261107-873f / spec 20261107-5cb8 / 票 20261107-66c5）**：dev-execute 运行形态从"系统自动决定"改为**开工确认双点选**（并行档点选 + 值守模式点选，承载在既有开工确认门、不新增人工门），先蓝图后技能。① §11.17 dev-execute：**派发回退链降格为能力约束与退化序**——只按既有逐档判据判定各档可用性（决定菜单里有什么与次优落点），不再自动命中决定默认落哪档；开工确认呈现**可用档菜单 + 默认建议**，缺能力档不进菜单并声明缺什么，默认建议档 2 后台子代理（理由随建议声明：脚本生成成本 + 逐票完成通知进度透明），宿主无档 2 能力时建议次优可用档并声明理由，用户点名任意可用档即定档、不点名按默认建议走；**档 1 退出自动首选位、仅点名进入**（四能力齐备判据保留用于判定"可用"，机制与 spec 0013 交付原样保留），无子代理宿主菜单可能只剩档 4——无从点选、自动落唯一可用档并声明（档 2/3/4 间宿主退化序保留）。**值守模式点选**（与并行档位正交，GLOSSARY 三术语已登记）：有人值守（默认）现行全部语义零变化；无人值守 = 发起时一次点选（含开工确认）后，运行中除"合并到主分支"外全部决策点由大模型按流程纪律**自主选优并继续**——评审设计级阻断自行定方案（受影响票重开实现，运行不停）、合回冲突自行解（复用既有标准停机动作 merge --abort 还原再处置，处置者从人换为大模型）、spec 缺口按 dev-spec 修订纪律自行修订（新票/改票并入图重算）、预演失败按 dev-fix 纪律自行开 fix 票入图重算（档 1 经脚本修订补图、缓存复用）；自主处置是**纪律化处置**不是盲目重试，"不自动重试"禁令在无人值守下改述为"不脱离纪律重试"；每次自主决策逐条**留痕**（决策点类型 + 候选与所选 + 一句理由）进该票 Progress 与出口报告"自主决策记录"清单（有人值守无此清单，对话即记录）；**合并到主分支仍是需显式确认的单向门**——运行全绿停在合并门等人回来，恰两次人工交互定位不变（开工确认 + 合并确认）。**禁令按值守模式分档**："不自动解冲突、不自动改 spec、不自动重试"有人值守全量生效，无人值守改为"自主处置 + 留痕"；"沉默不算确认、合并未执行不清理"两条例外**不分档、全模式生效**。**无人值守 × 档 1 组合**：图内人工门（升级提问/洞穴）的五类异常升级提问替换为图内**自主决策阶段**（选优 + 留痕，journal 记录），合并确认升级提问保留人工（图内仍停等人答）。**宿主权限前提声明**：无人值守的"中间零停机"以宿主权限模式不在工具调用中间打断为前提，点选无人值守时向用户声明该前提、未满足时提示先行配置——声明不阻断（宿主配置归运行环境，技能层只约定运行内决策行为）。**断点续接**：值守模式选择随运行状态可恢复（运行声明段随派发写入各票 Progress 承载 + 档 1 journal），档 2–4 无人值守运行中断续接恢复无人值守语义并向用户声明。开工确认声明口径从"本次形态与命中原因"扩为"**本次并行档（点选或默认）+ 本次值守模式 + 形态差异说明**"。② §8 决策点表 dev-execute 行按值守模式分档表述（有人值守人工门 = 开工确认 + 合并确认 + 异常流处置问人；无人值守 = 开工确认 + 合并确认两次，异常流自主处置留痕）。③ 收口链步序、§7.2 引用矩阵与 §10.1 技能清单零改动（无新技能；dev-accept 不被自动调用，含无人值守）；run-mechanics 与 SKILL.md 修订随票 20261107-66c5 同批落地，演练随票 20261107-c432。版本行补正：v1.24 时漏更（停在 1.23），本版一并更至 1.25（v1.17 条目同款先例）。
> **v1.26 修订记录（review blocked 状态成文同步，2026-11-07，票 20261107-18a9）**：validate 词表 review 行补 **blocked**——设计级阻断出口（评审发现接口/边界级问题时的合法状态，修复后复审转 approved）；pre-push 覆盖口径仍只认 approved（阻断评审不计覆盖，check.sh 未再改）。§5 状态机表 review 行补 blocked 注记（本版）；GLOSSARY「状态与推进者」review 行补 review.blocked（双份资产整文件复制同步）；METHOD §5 状态机表 review 行同步（根 + assets 双份）；run-tests 新增 blocked 合法断言（先红后绿防回退）。词表先行、成文随批——dual-copy-assets 第 3 条教训留痕："经核无枚举面"的凭记忆声明被评审证伪（METHOD:95/GLOSSARY:38/blueprint:245 三处枚举面实存）。
> **v1.27 修订记录（dev-review blocked 生产者侧成文，2026-11-07，retro 20261107-873f 采纳③）**：§11.7 dev-review 出口补 **blocked 生产者侧语义**——设计级阻断（接口/边界级，须与工票作者定方案）时报告 `status: blocked` 落盘（validate 词表已受理，票 20261107-18a9），blocked 是合法终态出口而非失败态：方案落定、阻断项核销后复审转 approved；blocked 不计 pre-push 覆盖（覆盖口径只认 approved）；无人值守编排下设计级阻断不问人，处置归编排方值守模式语义（有人值守图内问人 / 无人值守自主定方案 + 留痕，报告照常 blocked 落盘后随处置翻转）。dev-review SKILL.md 出口门禁与报告模板同步随本版（先蓝图后技能）。起因：评审 20261107-d1fc 范围外备注——词表先行而生产者侧（何时置 blocked）无成文，后继行为者无从得知该出口存在。
> **v1.28 修订记录（家族枚举与台账对账，2026-11-07，dev-docs 一致性巡检）**：清单计数与进度台账落后于实物，本版只改计数与枚举清单，不动 §11 规格与 §2–§6 规则文本。① §10.1 清单「23 个 = 18 流程 + 5 参考」→「**30 个 = 23 流程 + 7 参考**」，表补 7 行：dev-overview（插 dev-plan 之后——站位 dev-plan 出口后、首票开工前）、design-brief / design-baseline / design-ui / design-deliver（v1.23 承诺"§10.1 清单行随实现票补"，实现票 0033–0036 已于 2026-11-04 落地）、ref-refactoring-ui（票 20261107-0113）与 ref-b-side-design（票 20261107-7545、20261107-3155，合并 7513a76）——§7.1"七个参考技能"与 §10.1 表仅列 5 参考的内部矛盾就此消除；§7 三层块 L3 行由"dev-\*（15 个）"单家族计数改四家族枚举（dev-\* 15、design-\* 4、setup-\* 3、sdlc 1），串联范围改指 §8 决策点全表（design-\* 与 setup-\* 家族不自动串联，原句"自动串联"以 dev-\* 脊柱为前提）；L2"ref-\*（7 个）"与实物一致不动。② §10.2 补 dev-overview 完成条目（need 0012 / spec 0014，done 2026-11-03，票 0029 本体 c0fd4a7、票 0039 取号收口 748c2b0——不入既有批次单列）并把批 4 行更新为完成态（治理先行票 0032 + 实现票 0033/0034/0035/0036 + 配套参考两枚举，脊柱三点建议 grep 实证已落三脊柱技能）。③ 核验依据：skills/ 目录 30 个子目录均含 SKILL.md 实测（dev-\* 15、design-\* 4、ref-\* 7、setup-\* 3、sdlc 1），引用票号与日期逐条 git log 核对。④ need 0013 小修留痕的"dev-overview 技能 README/蓝图登记缺口"蓝图侧就此补齐，README 侧未动待拍板；§6.1 / §5.2 / §8 的同族枚举对账（overview 行、reconstructed 注记、repos? 字段、docs/overviews/ 目录行、决策点行）未获确认，本版不动。
> **v1.29 修订记录（dev-execute 收口自动串联 dev-accept，2026-11-08，need 20261108-c788 / spec 20261108-2fe1 / 票 20261108-5633 + 20261108-641e）**：**显式推翻 spec 0006"收口不自动调 dev-accept"拍板与 v1.25 ③"dev-accept 不被自动调用，含无人值守"句**（旧修订记录不回改，收口行为以本版为准；理由 = need 20261108-c788 业务目标：passed 无硬伤、报告以硬伤为主、原型可优不可差、人工投入降到只做最终确认）。① §11.17 dev-execute 收口链末段改写——清理完成后**自动启动 dev-accept**：有人值守按 dev-accept 现行交互推进（复述确认 → 实操走查 → 判定 → 报告 → 收口序列），无人值守复述确认降为**声明留痕**、验收全自动到报告（passed/rejected 由 AI 按硬伤 / 瑕疵分级判据机械作出，passed 的蒸馏 / 清扫 / spec 置 done 自动完成），**need 置 fulfilled 一律停点等人显式确认**（沉默不算接受残余风险——该门是运行后停点，运行内人工交互恰两次定位不变：开工确认 + 合并确认）；出口报告 = 运行摘要 + **验收报告编号**（替代单指路验收）；档 1 验收阶段入图（图内验收代理阶段 + fulfilled 升级提问）；边界节"dev-accept 不被收口自动调用"句与禁止事项"收口止于指路"条反转——自动串联是义务、停而不验与 fulfilled 门不留人同罪。② §8 决策点表 dev-execute 出口 cell 同步自动串联。③ dev-accept 侧使用方视角实操验收改造已随票 20261108-5633 先行落盘（§11.9 验收纪律句与出口判据、§6.5 acceptance 产物行、GLOSSARY「使用方走查轴」「硬伤 / 瑕疵」双词条根 + assets 同步）——5633 评审 20261108-9c3b 留下的修订记录行悬空由本版补正；dev-execute §10.2 交付行随本版补录（v1.16 定稿时未立交付行，实现记录散见 v1.16–v1.25 修订记录）。④ run-mechanics §4 图内链增验收代理阶段与 fulfilled 升级提问、§5.6 续接增自动验收段分支（判读次序固定：draft 续跑 / passed 序列中断从序列断点续起 / spec done need 未 fulfilled 停 fulfilled 门 / 无报告且 spec approved 重启验收 / rejected 以报告终态收场）、§8.6 出口报告契约更新 + §8.7 收口自动串联细则；SKILL.md 入口门禁补验收段未走完门级例外（四态枚举：①无本 spec 报告且 spec approved 且工票非空全 done ②报告 draft ③报告 passed 而 spec approved ④spec done 而 need 未 fulfilled——命中不拒绝、越过已 done 与无工票拒绝句，视为运行在途按 §7 续接；全新运行工票 ready 不命中照常开工确认，rejected 终态与 passed+fulfilled 完成态照旧拒绝）、收口链节、边界节、禁止事项、description 同批——均随票 20261108-641e 落。
> **v1.30 修订记录（dev-plan 出口自动衔接 dev-overview，2026-11-08，need 0012 round 2 / spec 20261108-c196 / 票 20261108-bc7b）**：dev-plan 出口从"建议先走查"文案升级为**自动链式衔接**——名下票全部 publish 后统计名下 ready 票数，≥2 → 立即用 Skill 工具调用 dev-overview 并携带本轮 spec 编号（先例：dev-spec 出口调 dev-plan、dev-fix 出口调 dev-implement；dev-overview 未安装 → 停下说明并指路，不代劳合成），总览合成、走查与归置清零后再回 frontier 呈现与开工点名；单票 → 不调用（门禁豁免，总览冗余）直接 frontier；衔接被推迟走查或会话中断 → 指路 /dev-overview（draft 已在盘，重入从走查续接）。① §8 决策点表 dev-plan 出口 cell 同步本契约（本版）；② §11.5 出口行同步（本版）；③ dev-overview 侧同票落技能文本——description 补链式触发、入口免点名分支（链式取携带编号跳过点名，手动路径不变）、既有 draft 重入分支注明补票场景同走、走查前核对全景矩阵与盘上票集（补票能指回的格子更新票号列，指不回的进差距清单走既有三路，不重新合成），本体随票 c07fd48 先行落盘、本版补账同批枚举；④ 本版为评审阻断处置的票级改动面预估修正（标准轴 dual-copy-assets 同批枚举同步依据），开工门禁语义、check.sh、METHOD、产物契约零改动（need 0012 拍板 D3 维持）。
>
> **v1.31 修订记录（出口口径对齐门禁 + reviewed 遇补票回置走查，2026-11-08，need 0012 round 3 / spec 20261108-d240 / 票 20261108-665f）**：round 2 验收（20261108-4fe6）探出残余风险 R1/R2——dev-plan 出口触发口径（ready 票数）≠ 开工门禁口径（名下全部票数，拍板 D3），补票情形出口承诺豁免、门禁却拦人；dev-overview 重入只认 draft，reviewed 总览遇补票落到第二份总览或推迟走查绕过走查开工。① §8 决策点表 dev-plan 出口 cell 与 §11.5 出口行的"名下 ready 票数 ≥2"成文改"名下**全部票数** ≥2（docs/tickets/ 中 spec 指向本 spec 的工单，不分状态，与 overview_gate 同口径）"——单票豁免、回 frontier 与开工点名、推迟走查指路、未安装兜底等衔接语义零改动（本版）；② dev-overview 侧 §1.4 重入分支由"只认 draft"扩为三支同批登记：既有 draft 照旧从走查续接 / 既有 reviewed 且矩阵-票集核对指不回新票 → 不重新合成、回置 draft（注明补票回置缘由）从走查续接（票号列更新先产物后格子，差距清零后经显式确认重新置 reviewed，回置 draft 期间门禁照旧拦）/ 既有 reviewed 且全覆盖 → 总览不动（技能文本随本票落盘）；③ 零改动声明：开工门禁语义与阈值（≥2 维持、单票豁免维持）、check.sh、METHOD 门禁语义、总览产物契约均不动——对齐方向取门禁侧既有 D3 口径，改技能文本不改门禁；总览状态机表随本版同批补登记回置边 reviewed→draft（§6.1 行 + METHOD 活本/assets 双副本；评审修复轮落账：回置是方案 ② 自带的真实状态转移，必须被状态机表登记，dual-copy-assets #5 同批枚举）。
> **v1.32 修订记录（收口清理前置评审报告同步，2026-11-09，票 20261108-a202）**：round 3 运行（spec 20261108-d240）收口清理先于评审报告同步执行，两报告随 worktree 删除盘上丢失靠会话正本恢复（验收报告 20261108-eb9e 折回）。① run-mechanics §8.5 清理序列补前置步骤「评审报告同步回主工作区 docs/reviews/（先于任何 worktree 删除，与 §8.4 done 落盘同批）」并补 docs/reviews 同步核对行；② §11.17 收口链清理步骤补同义括注（本版）；③ dev-execute SKILL.md §6 步骤 6 与 run-mechanics §8.4 步骤清单为同一清理顺序的散文重述点，按 dual-copy-assets #5 同批登记前置步骤（评审 20261109-48e8 标准轴阻断 1 项与建议 3 项一并核销）；零改动声明：check.sh、合并与验收语义不动。
> **v1.33 修订记录（dev-accept 混合验收形态——浏览器场景当前会话亲做亲判，2026-11-09，need 20261109-a061 / spec 20261109-c8f6 / 票 20261109-dfa5）**：显式推翻 spec 20261108-2fe1 的介质两态拍板（"仅限主会话的宿主原语按缺失处置且禁止主会话代操作"的旧规则废止；旧修订记录不回改，验收介质行为以本版三态为准；理由 = need 业务目标——Web 场景真实浏览器取证不降级，判断隔离收益 < 永远降级代价）。① §11.9 dev-accept 做什么句介质规则改三态（以工具自述为准，不新增探测手段）：子代理可用 → 隔离优先仍派恰一个隔离验收代理；仅主会话 → Web 界面场景由当前会话亲做亲判、报告首行声明混合验收形态、派发单注明"浏览器场景由执行体承载，验收代理不涉 Web 场景"、亲做时禁装清单对执行体同样生效；确无可用原语 → 降级路径不变，【降级】标记语义收窄只用于态 ③（本版）。② §6.5 acceptance 形态行两态扩三态：<恰一个隔离验收代理> | <混合（隔离验收代理 + 主会话浏览器走查）> | <单上下文降级>，【降级】声明收窄注记同批（本版）。③ 技能侧 dev-accept 同批落盘（随票 20261109-dfa5）：§2 执行体薄上下文亲做禁令收窄到非浏览器介质、§3 新增混合形态承载纪律（主会话亲做按走查轴材料自装、禁装清单对执行体同样生效）与介质选择规则三态反转、派发单能力声明三态枚举（子代理可用 / 仅主会话 / 缺失）、§4 报告模板形态行三态与【降级】收窄注记、禁止事项亲做禁令补浏览器介质例外；GLOSSARY「混合验收形态」词条根 + assets 双份登记。④ dev-execute 侧随票 20261109-5ff0 补录（蓝图先行、run-mechanics 随后同票落盘，先文档后技能）：§11.17 收口链验收阶段句补图内验收代理停回主会话句（图内验收代理遇浏览器原语仅限主会话 + spec 含 Web 界面集成级场景 → 经升级提问停回主会话亲做亲判、逐场景结果行作答回填，验收代理先落盘报告 draft 再聚合后续场景续走；该停点由主会话作答、非人工门、不计入运行内人工交互恰两次，两值守模式不停等人，无人值守运行仍全自动到报告）；run-mechanics §4 验收代理阶段停回主会话细则与停点语义同款落盘，§5.6 自动验收段判读句补混合形态回填兼容（浏览器场景结果行已回填且报告 draft 在盘按既有分支续接、已出结论场景不重跑），§8.7 值守分档同步（有人值守行补混合形态句；无人值守行补档 2–4 执行体即主会话直接亲做不停机、档 1 经升级提问停回主会话承载、运行不停）。⑤ §13.2 dev-accept 条目自测注记补三态演练实录（随本票演练后补录）。
> **v1.34 修订记录（dev-accept 验收承载声明契约与重验入口——合并候选验收，2026-11-10，need 20261110-f628 / spec 20261110-b2fc / 票 20261110-98d0）**：dev-execute 收口链重排（"合并候选先验收、passed 才卡合并门"——显式反转 v1.29"清理后自动启动验收"对编排路径的排布；旧修订记录不回改，链序以本版与票 20261110-a013 为准）的 dev-accept 侧前置，本版立承载契约与重验入口，收口链时序与 dev-execute 侧文本随票 a013 落。① §11.9 新增「验收承载声明与重验入口」句（详见该条）：编排串联调用随派发声明验收承载 = 合并候选（指向运行分支），门禁按声明分流——编排形态按"spec approved + 工票全 implemented + 逐票评审 approved + 预演绿 + 当前分支 = 声明承载分支"放行（不要求工票 done 与 BASE_REF），缺省形态现行门禁语义逐条不变；dev-accept 不新增探测；声明机械可校验（当前分支 = 声明承载分支）且写入验收报告首行形态行（本版）。② §11.9 同条补重验入口：编排重验声明 + 上一份报告 rejected 终态 + fix 票 approved 合回且预演绿，三条件齐 → 开新验收报告（标注重验轮次、引用前轮报告编号，旧报告不回改不删除）；无重验声明"rejected 即终态不重开"原样保留；重验上限一轮归收口链（本版）。③ §6.5 acceptance 首行形态声明补验收承载段（承载 = <合并候选（运行分支）> | <BASE_REF>，重验报告再缀轮次与前轮编号，本版）。④ GLOSSARY「合并候选验收」词条根 + assets 双份登记（本版）；dev-accept SKILL.md 正文同批随票 98d0 落（§1 前置承载分流五条件、§1.1 重入判定补重验例外三条件、§1.2 编排形态编号直达注记、§1.3 集成环境校验编排豁免注记、§2 工票核对编排形态分支与预演绿派发单依据句、§4 报告模板首行承载段、§4.4 passed 出口编排时点注记、description 同步）；§11.9 触发行补编排串联第三支触发（本版）。零改动声明：check.sh 全部子命令、判定分级判据（硬伤/瑕疵）、介质三态规则、使用方走查轴装载纪律、逐票评审与预演机制、开工确认双点选、passed 出口固定序列（蒸馏→清扫→置 done）内容均不动——编排形态下序列时点延后到合并后由收口链承载调用时点（spec 实现决策 4），§4.4 只补时点注记不改序列内容，dev-accept 纪律文本只改承载与门禁。
> **v1.35 修订记录（dev-execute 收口链重排——合并候选验收前置，2026-11-10，need 20261110-f628 / spec 20261110-b2fc / 票 20261110-a013）**：**显式反转 v1.29"清理完成后自动启动 dev-accept"对编排路径的排布**（合并候选先验收、passed 才卡合并门；旧修订记录不回改，链序以本版为准；业务目标 = rejected 的改动停在运行分支上、主线不被缺陷污染，负责人凭验收证据做单向门决策；dev-accept 侧承载契约与重验入口已随票 20261110-98d0 以 v1.34 前置落盘）。① §11.17 收口链段重写——新链序：收口门禁 fresh 全量检查（收口起点核对不动）→ **合并候选验收**（合并前的放行段，义务：自动调 dev-accept 编排形态、随派发声明承载 = 合并候选，在运行 worktree 运行分支上先自动化段后人工段执行 dev-accept 纪律全文；验收报告随每轮完成即同步回主工作区 docs/acceptance/，先于 PR 准备；passed 判定即停、不即时走序列——时点延后到合并后由收口链承载调用）→ rejected 重验环限一轮（首轮自动开 fix 票入图重验——dev-fix 纪律 + 既有脚本修订补图机制，顺序"修复 → 评审 → 合回 → 预演 → 重新验收"，新报告标注重验轮次、引用前轮编号；二轮 rejected 全模式待判断停点，分支与 worktree 保留，处置归人不预设）→ **验收未 passed 不放行合并门** → PR（Evidence 增验收报告编号与终态项）→ pre-push 门 → 合并确认（零改动；拒绝语义并列：停门、盘上状态即运行状态、不强推不清理、已 passed 判定不回滚）→ 执行合并 → 票 done → 清理（条件扩为**"验收未 passed 且合并未执行不清理"**；评审报告同步先于删除不变）→ **passed 收口序列承载**（蒸馏 → 过程档清扫 → spec 置 done → 原子提交，序列内容不变、由收口链在合并后调用）→ fulfilled 门（运行后停点不变）→ 出口报告（验收项载最终轮次终态；待判断停点收场载两轮结论）。② §11.17 人工停点定位改**按值守模式分档**表述：有人值守 = 开工确认 + 验收段交互（复述确认、人工段实操走查）+ 合并确认 + 条件性待判断点（触发才出现）；无人值守 = 开工确认 + 合并确认 + 条件性待判断点（如触发），验收段全自动——"恰两次人工交互定位不变"句废止；无人值守自主范围句扩为"除合并到主分支与验收二轮 rejected 待判断停点外"；全模式例外由两条扩为三条（沉默不算确认、验收未 passed 且合并未执行不清理、二轮 rejected 待判断停点留人）。③ §11.17 异常流五类扩**八类**（新增验收 rejected 一轮 / 二轮 / 合并门拒绝三类，按各自条目处置）；状态与续接句改 v1.35 判读次序（**枚举单点 = run-mechanics §5.6 六支**：draft 重验在办 / 首轮 rejected 重验环续接 / 二轮 rejected 待判断 / passed 停合并门 / 合并后既有分支 / 无报告启动验收）。④ §8 决策点表 dev-execute 行同步（出口 cell 验收前置、问人 cell 分档 + 条件性停点）。⑤ run-mechanics §4 收口链图内步骤按新链序重排、§4 人工门落点分档改述、§5.6 续接判读次序重排（与 SKILL.md §1.2 门级例外在途态枚举互洽——无漏态无冲突态）、§8.1–§8.8 收口链细则按新链序重排（原 §8.7"清理后自动启动验收"段废止改写为 §8.2 合并前验收段细则）；SKILL.md description、§1.2 门级例外枚举、§6 收口链、§7、§8 异常流、§9 边界、禁止事项同批（均随本票落）。⑥ GLOSSARY「无人值守」词条"除合并到主分支外"句修订为"除合并到主分支与验收二轮 rejected 待判断停点外"，「值守模式」「有人值守」两词条随修复批同批补改（自主范围句与原五类/新增三类口径；根 + assets 双份，随本票落）。零改动声明：合并确认单向门语义、票 done 落盘不提交（ADR 0003 裁决 3）、清理顺序、§8.1 收口起点核对与 fresh 门禁证据引出口报告、dev-accept 分级判据与介质规则、check.sh 全部子命令均不动。
> **v1.36 修订记录（dev-quick-implement 快通道治理先行，2026-11-12，need 20261111-f788 / spec 20261111-1dcd / 票 20261111-8a53）**：新增 §11.24 dev-quick-implement 条目——一句话小改动的单票快速通道（术语「快通道」随本版登记 GLOSSARY 项目术语章，根 + assets 双份），定位仿 dev-research / dev-release：**不进 sdlc next-mode 自动链、用户手动触发**，完整链技能不自动路由进它。① 五段推进契约成文：准入判定 → 三件套自产 → 开工确认打包（人工 1/2，四件一次呈现：准入结果 + need 摘要 + spec 验收场景 + 票验收标准，沉默不算确认）→ 实现与快评 → PR 停门（人工 2/2，合并单向门）+ 自动收尾；**准入 rubric 三道门判据与硬拒项清单**入条目（简单门：改动面小 ≤5 文件 ≤50 行越界须说明、单一概念、无新依赖、无 API/schema 契约破坏、无迁移脚本；低风险门：现有测试可覆盖或改动即测试、revert 单提交可回滚、不触并发/安全/数据完整性敏感面；ADR 门：accepted 裁决冲突即拒、superseded 不在约束链上以其承接者为准；硬拒项任一命中即拒不进综合权衡：跨模块重构 / 新功能面 / 依赖引入 / schema 数据迁移 / 门禁与流程基础设施改动 / 多需求混合描述）；**FR-10 留痕承载声明成文**——三道门逐门结论 + 一句理由写进自产 spec「## 备注」准入判定段，dev-retro 据此审计（与 [trivial] 豁免审计同构），拒绝路径 docs/ 零产物。② **纪律内联、不串联调用完整链技能**（dev-spec / dev-plan / dev-implement / dev-review / dev-ship 均不 Skill 调用——dev-ship 出口自动串联 dev-accept 违反 need D6、dev-spec 批准与 dev-plan 粒度确认各一次人工门撑爆 2 次交互预算、快评是标准轴精简版而非双轴全文），实现纪律与 PR 三节模板内联复用文本，门禁子命令（ticket / all / validate / publish）照跑。③ **快评返工环上限两轮**（两轮仍 rejected 或判定超出简单/低风险范畴即停转完整链）；**收尾序列**对齐 ADR 0002 固定序（蒸馏按需 → 清扫过程档 → need fulfilled / spec done → [trivial] 原子收口提交；蒸馏必须先于清扫，初版误置清扫于蒸馏前，复审 F1 修正）与 ADR 0003 裁决 3（票 done 落盘不提交），合并确认后零交互跑完。④ §8 决策点表加行：人工门恰两次（开工确认 + 合并确认）、沉默不算确认、出口停合并门；§10.1 清单 30 → 31（31 个 = 24 流程 + 7 参考），§7 三层块 L3 行家族计数 dev-\* 15 → 16 同批（dual-copy-assets #5 枚举同批改）；§7.2 引用矩阵零改动（spec 备注拍板：dev-quick-implement 不新增 ref 引用行——纪律内联复用，不装 ref-review / dev-review 技能）。⑤ README 技能清单 31（30 已实现、dev-quick-implement 建设中——行暂指蓝图 §11.24，T2 实现票落地后改指 SKILL.md，票 0032 先例）与特色段快通道一句；GLOSSARY「快通道」词条按 dual-copy-assets 纪律整文件复制同步（本票 20261111-8a53）。零改动声明：sdlc next-mode 路由表不加行、METHOD 零改动、check.sh 与 hooks 资产零改动；技能文本（skills/dev-quick-implement/）随后 T2 票 20261111-38d5 落盘。
> **v1.37 修订记录（清扫机制口径成文——untracked 过程档在清扫面，2026-11-16，复盘 20261116-dcc7 采纳②；复盘治理通道，无 spec/票）**：§3「过程档目录」补清扫删除机制口径一句——清扫删除按盘上路径执行、不依赖 git 跟踪状态（过程档 gitignore 化后为 untracked，git 感知的删除对 untracked 文件无效）。背景 = 口径缺失期（spec 0011 交付 2026-11-08 之后）五周期的 14 份 done 票过程档（7 票 + 7 评审，映射 spec 0006/0008/0011/0017/20261107-5cb8）漏删在盘，复盘逐票核实（零 git 历史、无一属 spec 0011 FR-2「盘上保留」存量面）后已补清扫、结论留痕复盘报告。序列内容零改动：passed 收口序列（蒸馏→清扫→置 done→原子提交）步骤文本承载于 dev-accept SKILL.md §4，同批补同款口径句（先蓝图后技能，一批落）；dev-quick-implement 收尾清扫引用同序列与 §3 单点口径，不重复成文（枚举单点化，095e 采纳⑤先例）。
> **v1.38 修订记录（运行后观测义务入收口链，2026-11-16，复盘 20261116-8af4 采纳②；复盘治理通道，无 spec/票）**：§11.17 dev-execute 增「运行后观测义务」条——合并/推送触发 CI 后观测 Actions run 至终态（FR-2 集成级兑现点；0s startup failure 类静默红无通知，run 列表巡检兜底）。背景 = 票 20261115-d5f4 双层缺陷（workflow YAML 非法步名 + pnpm PATH 切版失位）致 main 全红 8+ 小时无人察觉，票 20261116-0304/c5f5 修复后复盘立此义务。README 维护者节同批补同款义务句。零改动声明：收口链序、门禁、check.sh 全不动。
> **v1.39 修订记录（dev-release 发布通道纪律，2026-11-17，复盘采纳①；复盘治理通道，无 spec/票）**：§11.15 dev-release 检查单第 5 步增「发布通道纪律」——npm 类包先确认发布通道：包设有 `prepublishOnly` 发布门的，唯一放行通道 = 门指路的 tarball 三步 `pnpm pack → pnpm run verify:pack <tgz> → npm publish <tgz>`，目录直发（npm/pnpm 双通道实证均被门拦）与 `--ignore-scripts`（opt-in 逃生口，靠检查单纪律兜底，禁用）一律不走。背景 = `@hankchen/infra` v0.2.0 发布实证的发布元数据与 tarball 包内清单脱钩证伪（registry 元数据 bin=.ts 而包内 .js，npx 全挂 ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING；票 20261116-c1d6 修复落门+查，评审 20261116-9ea4 标准轴 #1 指出检查单缺通道纪律条目、门注释宣称的兜底不存在）。技能 skills/dev-release/SKILL.md §4.5 同批同步。零改动声明：检查单步数与编号、门禁、check.sh 全不动。
> **v1.40 修订记录（投影终态关闭，2026-11-19，[trivial] 小修通道，spec 0004 修订节承载）**：适配器投影语义扩展——`publish` 读产物 frontmatter `status`，产物已终态即同步关闭平台投影 issue：终态集合对齐 GLOSSARY 状态机（done / fulfilled / passed / accepted / superseded / approved / reviewed / reconstructed → 关闭注记 completed；rejected → 关闭注记 not_planned，实现被否走 fix 票另开）；活跃态（draft / confirmed / ready / in-progress / implemented / blocked）只投影不关闭。GitHub 用 `gh issue close --reason`，GitLab 用 `glab issue close`（平台无 close reason 概念）；Codeup 工作项状态流转端点未核验，维持 spec 0004 非目标不实现，评论投影照旧。关闭失败与投影失败同款警告跳过（exit 0 不阻断）；已关再关的非零按失败留痕，幂等无害。投影仍单向不回删：关闭是产物生命周期终点的表达，不是清扫回删（need 0014「投影不回删」与 v1.19 迁移场景「翻译后关闭」两处既有拍板均不变——前者管清扫不删对象，后者是迁移对存量开 issue 的一次性处置）。契约要点：状态由技能序列先落盘后 publish（dev-ship §4.2 / dev-execute §8.5 / dev-accept passed 收口链顺序已满足），适配器只读 frontmatter 不做状态推断；research 无 status 字段 → 不命中终态集，行为不变。方法论文档四处同批：spec 0004 追加修订节、METHOD publish 行、GLOSSARY「投影」词条、tracker-platforms 映射要点；资产 skills/setup-workspace/assets/trackers/{github,gitlab}.sh 与 .sdlc/trackers/ 安装拷贝同步。tracker map 旧仓库 URL 同批现状化（skills → ai-infra，仓库改名后 issue 同源同号，纯地址替换零重排）。
> **v1.41 修订记录（codeup 投影双路径同口径——MCP 优先 + need 建单/知识档评论/票不投，2026-11-20，need 20261119-8458 / spec 20261119-20b1 / 票 20261119-2521）**：codeup 腿投影形态反转（全产物各自独立 Task 单 → need 建需求单、带 need 谱系前缀的 spec/design/adr/research 挂对应需求单评论、票与过程档及无 need 谱系独立知识档不投），路径判定改三级判定树（会话检测到 Codeup MCP 工具 → MCP 路径零 REST 配置——组织/空间/Req 类型/负责人由 MCP 发现，空间按仓库名 search_projects 自动匹配、唯一命中直接用、多命中问人并回写 config.sh `TRACKER_REPO` 记忆化；未检测到 → REST 适配器路径同口径；任一路径失败 → 警告跳过 exit 0 不阻断）——判定树单点进 METHOD 新增 §7.1 投影约定，各技能 publish 步骤只引用不复述（dev-clarify / dev-spec / dev-plan / dev-accept / dev-ship / dev-fix / dev-quick-implement 七技能 publish 步骤同批引用化，话术含会话自查 Codeup MCP）。① §5.4 publish 行与 §11.1 决策① Codeup 分支、§14 tracker 落地条目与 Codeup MCP 指引条目（v1.12/v1.40 的「适配器直连优先、MCP 可选」形态反转）同批（本版）。② METHOD publish 行重写指向 §7.1，GLOSSARY「投影」词条补 MCP 双路径形态与 codeup 终态关闭（本版）。③ codeup.sh 适配器改造：CreateWorkitemV2 category 由 Task 改 Req、`CODEUP_WORKITEM_TYPE` 语义变更为需求类（Req）类型标识、need 谱系前缀判定与映射 need 行解析、终态关闭新增 UpdateWorkitem（`PUT /organization/{org}/workitem/{id}`，body `{"status":"<内置状态ID>"}`：已完成 100014 / 已取消 141230，2026-11-19 默认需求工作流实探；REST 不做运行时工作流查询——对应工作流查询端点未核验）、三项 REST 配置缺失逐项警告跳过（assets/trackers/codeup.sh 与 .sdlc/trackers/ 双份同文，本版）。④ setup-workspace decisions.md 决策 1 Codeup 分支改「MCP 优先（零配置）+ 适配器兜底（三项 REST 配置）」，SKILL.md / generation.md 同步（本版）。⑤ 测试面：适配器进程级替身（假 curl PATH 前置，断言调用序列 / 映射记账 / 幂等追加 / 跳过面）与技能文档同步静态断言两个新测试文件（test/unit/，本轮新落执行器）；legacy 套件 codeup 节对旧口径（全产物 Task 单）的断言随受理面反转同批重指向新契约。⑥ 集成级人工段（真实 MCP 会话端到端冒烟）由验收承载，实现阶段不执行任何 publish 投影动作。零改动声明：github/gitlab 腿契约不变（继续全产物独立 issue 口径）、check.sh 与 hooks 资产零改动、Codeup MCP server 本身的安装与分发不在本轮（配置归用户环境）。
> **v1.42 修订记录（dev-design 双形态治理规格先行，2026-11-20，need 20261120-3afe / spec 20261120-fedf / 票 20261120-f4ba）**：dev-design 重写为**双形态技能**（分析形态 = confirmed need → 信号清单亮牌点名 → mermaid 三视图系统分析 + 缺口与矛盾节，走查批准置 analyzed；方案形态 = 现状保留）的规格先行票——治理规则「先改文档再改技能」，本票只改治理文档，技能本体与 check.sh 机械面随票 20261120-8594、下游四技能接线与集成演练随票 20261120-ca88。① §6.1 design 行：frontmatter `spec` 改可选并新增可选 `need`（draft 态两者至少其一、analyzed 态必有 need、approved 态必有 spec），状态机 `draft → analyzed（dev-design，分析走查批准）→ approved（dev-design / design-deliver）`——新中间态 analyzed 表达「分析走查已批准、方案节未补」；design-deliver 简单 spec 自 draft 直达 approved（design-\* 套件链零改动，非目标拍板）。② §6.5 design 模板要点改两段续写：分析段四节（流程模型 DFD Gane-Sarson 方言无判定菱形 / 对象模型概念层类图 / 数据模型 ER 停概念+逻辑层 / 缺口与矛盾）+ 两段分层说明（分析段停业务/概念层、方案段落技术层；「流程模型」与「数据流」两层级不合并）；方案段四节与「界面设计」节契约不动；mermaid 保守语法子集与 references/ 四分册（flows / objects / data / walkthrough，组合性质声明入分册正文）入要点。③ §8 决策点表 dev-design 行改两道门（走查批准 / 方案批准，均沉默不算批准），出口 analyzed 指路 dev-spec、approved 指路 dev-plan，不自动串联。④ §11.12 条目重写为双形态：入口判定序（重入先行 → 形态判定 → 并存点名禁止代挑）、信号清单六信号亮牌与两条拒绝路径（不命中零产物指路 / 命中但否决放行直进 spec）、两门制动线（analyzed 越序推 approved 拦停 + 分析段快照偏离记录制）、缺口节归置与下游四技能消费接线面（dev-spec 引用结论 / dev-plan 边界切片 / dev-implement 装载 / dev-review 对照豁免）。⑤ 规则文本双份同步：GLOSSARY（根 + assets）流程章状态表 design 行拆为 draft / analyzed / approved 三行、产物类型 design 定义句补双形态；METHOD §5 状态机表 design 行同步——assets/METHOD.md 副本按 dual-copy-assets #4 纪律整文件 cp 同批（spec 拆票方案改动面漏列该副本，实现自主处置留痕票 Progress；先例 v1.23 / v1.26）。⑥ docs/skills.md dev-design 清单行改双形态描述；README 零改动——README 已于 324332f 拆为总览页、技能分组职责表迁 docs/skills.md，grep 实证 README 无 dev-design 职责行，spec 治理同步面「README dev-design 一句话职责行更新」的实质落点即 docs/skills.md 行（自主处置留痕票 Progress）；verify-pack 对账三查（技能清单相等 / 插件清单相等 / 禁含 node_modules）比对 skills/ 与 agents/ 目录实物，本票未动该两目录，出口 typecheck + test 复核不受影响。⑦ 核对项处置：sdlc next-mode 路由表已含 dev-design 行（行 8「存在 design draft → dev-design（批 2）→ 方案定稿」，grep 实测 skills/sdlc/references/next-mode.md），措辞止于决策点描述、不构成自动串联，按 spec 拍板**零改动**——analyzed 态续接与双形态入口判定由 dev-design 入口重入判定承载，不新增路由行；§7.2 引用矩阵 dev-design 既有 ref-writing 行（「dev-clarify / dev-spec / dev-design / dev-research / dev-docs | ref-writing | 落盘前」）不变，references/ 四分册同 dev-clarify 五细则先例**不经引用矩阵**，矩阵零改动。⑧ 两处既有拍板显式延续：v1.9 design 可选产物口径不变（分析形态入口 = 信号清单 + 用户点名，不命中亮牌拒绝零产物指路 dev-spec，仍非必经门禁）；v1.10 不立 docs/analyses/ 口径不变（分析之实进 design 产物分析段，产物必须有下游消费者）。⑨ check.sh / hooks 资产零改动（design 状态词表 analyzed、frontmatter 三态校验、claim design 父参数 need / spec 二选一随票 20261120-8594 落，落盘前 analyzed 态产物不产生故无门禁空窗）；版本行补正：v1.37–v1.41 期间漏更（停在 1.36），本版一并更至 1.42（v1.17 / v1.25 条目同款先例）。
> **v1.43 修订记录（投影判定树 MCP 路径加 TRACKER=codeup 前置门，2026-11-21，spec 20261119-20b1 残余缺陷 / fix 票 20261121-6089）**：v1.41 三级判定树第一级只看「会话检测到 Codeup MCP 工具」不看 config.sh `TRACKER`，TRACKER=github/gitlab/local 的项目在挂了云效 MCP 的会话里被 MCP 路径截胡（publish 执行组织/空间/类型/负责人发现链调用、产物投向云效而非项目真实 tracker），违反本 spec 非目标「github/gitlab 腿零改动」。修订：判定树第一级改为 `TRACKER=codeup` 且会话检测到 Codeup MCP 工具 → MCP 路径，其余一律走 REST 适配器路径（TRACKER=codeup 但会话无 MCP 工具同落此腿）——TRACKER≠codeup 的项目不进 MCP 路径，codeup 零配置形态保留。① METHOD §7 publish 行与 §7.1 判定树同批（本版，assets/METHOD.md 副本按 dual-copy-assets #4 整文件 cp 同步）。② 七技能 publish 步骤 PUBLISH_CITATION 话术同批（dev-clarify / dev-spec / dev-plan / dev-accept / dev-ship / dev-fix / dev-quick-implement）。③ setup-workspace decisions.md 决策 1 Codeup 分支 MCP 优先话术加 TRACKER=codeup 语境门、SKILL.md / generation.md 同步（本版）。④ 静态守护测试契约升级：新增前置门用例（判定树 / publish 行 / 七技能话术 / 蓝图 v1.43 / 决策 1），PUBLISH_CITATION 与决策① needle 随拍板话术升级（test/unit/codeup-projection-sync.test.ts，本版）。⑤ 评审复审补：codeup.sh 头注释复述的 v1.41 旧判定树同批重指向新门（活本与 assets/trackers/ 双份同文）——v1.41 修订记录③「适配器改造」未含头注释话术，属漏改面非零改动对象。GLOSSARY「投影」词条（不复述判定树，单点纪律）、legacy 套件 codeup 节（REST 腿用例不受影响）零改动。
> **v1.44 修订记录（dev-execute 预演门禁执行纪律两条折回，2026-11-22，fix 票 20261122-fe59 / issue #340）**：run-mechanics §6 预演节补两条会话侧运行纪律（出处 = spec 0016 运行两次假绿实证教训，2026-11-03 运行前暂存悬置 19 天、唯一现存载体为 docs/research/20261122-f7a2-stash-rescue-archive.md，本票为该教训的抢救落地）。④ **门禁命令执行细则**——门禁命令一律以仓库根为 cwd（会话工作目录漂移时 `.sdlc/check.sh: no such file or directory` 被管道尾部命令吞掉、退出码 0 假绿），退出码直取（zsh `pipestatus[1]` / bash `PIPESTATUS[0]`），`长命令 | tail` 的管道尾退出码不得当门禁判据，后台跑门禁 cwd 显式锚定 + 真实退出码落日志；⑤ **check-all 系门红先甄别再处置**——进程异常终止形态（输出止于用例名中间、无失败摘要）+ 同套件复跑全绿 + 代码零变化 → 判环境偶发，报用户授权后复跑一次、再红停机问人；授权复跑策略可编入脚本（rehearse 系确定性门：红则复跑一次，绿则继续、再红停机问人）；可复现的失败摘要（真代码回归特征）不经此通道，直走 SKILL.md §8 预演失败流。范围拍板：第三条教训「恢复前核对子代理模型锚定」暂缓不进本票（跨会话续接低频 + 语境未复验），配方保全于留档待真踩到再落地。静态守护：test/unit 静态断言钉两条纪律关键词面与蓝图 v1.44 登记（手法先例 ci-workflow.test.ts / codeup-projection-sync.test.ts）。零改动声明：check.sh、SKILL.md、编排链、门禁语义不动——本版仅 run-mechanics §6 参考件折回 + 蓝图登记，预演门本体（§6 第 1–3 条）与运行内人工交互定位零变化。
> **v1.45 修订记录（tracker 投影聚合口径三腿归一——github/gitlab 腿反转全产物独立 issue 口径，2026-11-22，need 20261122-f5fc / spec 20261122-cda7 / 票 20261122-4295）**：v1.41 拍板 D6 的「github/gitlab 腿维持全产物独立 issue 口径、两腿分叉为拍板结果」被使用反馈反转——一次需求开发的行为链（need → spec → design/adr/research → 评审 → 验收）须在单个远端对象内按时间线完整可见。① 双腿适配器改造（github.sh / gitlab.sh 与 assets 分发副本双份同文）：受理面按 docs/ 产物目录判定（codeup 骨架平移）——need 建聚合单（Codeup 需求单 category=Req / GitHub-GitLab issue）、带 need 谱系前缀知识档挂聚合单评论、带 spec 名义归属前缀的评审/验收/总览经定位链挂评论、票（审计留痕 = commit 引用）与无 need 谱系独立知识档不投；时间线不可变（edit-in-place 废止，演进一律追加评论）；终态关闭触发面收敛仅 need 形态；映射账本 need 行第二列恒自身单号、评论形态行第二列记承载需求单号，旧代际行不回改不迁移，评论定位恒走账本需求单行（需求单行两代语义同构，免行版本标记）。② 评审取号加 spec 名义归属父参数（`claim review <slug> spec <spec-ID>`）：文件名获得 `spec<父ID>-` 谱系前缀支撑定位链，跨 spec 真实覆盖面仍由评审 frontmatter `tickets:` 声明（「名义归属」词条入 GLOSSARY）；check.sh 取号机制类型无关零改动，pre-push 覆盖校验零改动。③ METHOD 总原则审计链句与 §7.1 受理面表/幂等共账/终态关闭、GLOSSARY「投影」词条与「名义归属」新词条同批（assets 双副本整文件 cp 同步，dual-copy-assets #4）。④ 测试面：github/gitlab 适配器进程级替身两个新测试文件（假 gh/glab PATH 前置，先例 v1.41⑤），codeup-projection-sync.test.ts 同批重指向并补双腿分发副本同文断言与 dev-review 取号话术断言。⑤ 集成级人工段：github 腿真环境端到端冒烟由验收承载；gitlab 腿无实环境（替身背书契约面），补验路径留验收段显式拍板（need A4 已接受）。⑥ 存量投影不动：既有已映射对象不迁移不删除不回填，作为历史审计留存（need 拍板 D4）。⑦ 零改动核对：§11.1 决策①经查无旧口径表述残留，本轮零改动（spec 枚举面含 §11.1 系完备性列举）。
> **v1.46 修订记录（调研归位——澄清就地联动 dev-research、逃生舱退役、调研分两态归置，2026-11-23，need 20261122-c702 / spec 20261123-c5e1 / 票 20261123-9492；运行中修订出处 = 票 20261123-9492 评审 20261123-ad31 标准轴与 Spec 轴独立同判的三条阻断 F1–F3；第二版出处 = 同评审复审——标准轴新判阻断「只交付报告」句回填主语、Spec 轴复审异议 A（need 谱系前缀漏载）与 D（回填条件与拍板不通过出口）；第三版出处 = 同评审复审二——两轴独立同判阻断「就地联动形态下报告投影不会发生」、标准轴建议 6、Spec 轴建议 4 与 need 全文比对异议 A/B/C；第四版微调出处 = 同评审复审三——两轴均零阻断，标准轴建议 4、Spec 轴建议 2 与未计数边角，全部为文档同步；spec 修订随票四次重开落地）**：起因 = 三路归置「转调研」支的旧逃生舱（要调研的研究问题写成 FR，旧句括注 need 0001 先例）把系统调研级问题送进 spec → 票 → 实现管道，调研票被 dev-implement 纪律执行而 dev-research 调研纪律全程不生效；联动触发只有触发面描述、时序从未定义，报告没有机会先于 spec 落盘。① §11.13 三路归置末句改写：「转调研」= 就地触发 dev-research，联动时序 = 研究问题三要素规整 → 问题清单经用户确认 → 检索出报告 → 结论回填 need → 之后才定稿，报告作 need 正文依据与 spec 输入、不产生工单；结论回填 need 时注明报告编号；前置 = 触发 dev-research 前 need 已取号在盘（未取号先取号落草稿骨架，供报告取号带 need 谱系前缀——括注尾与技能正文同句）；就地触发的执行机制 = 用 Skill 工具调用 dev-research 就地联动（不自行检索），调用时给出 need 编号，该 need 名下已有带 need 谱系前缀且覆盖该问题清单的报告 → 不重复触发、直接回填，蓝图与技能同句；用户拒绝联动或 dev-research 不可用 → 过查证过滤闸转假设，条目标注「未经系统调研」（定稿不被调研卡死，风险仍诚实可见；旧句括注的 need 0001 先例引用随句删除，历史产物不回改）。② §9 方法表调研驱动行核心动作扩为就地联动 dev-research——报告落盘回填后才定稿，报告先于 spec。③ §11.14 触发行补两进入形态（dev-clarify 联动就地触发 + 用户手动；形态① = dev-clarify 调研驱动联动就地触发，问题清单确认后检索，是 dev-clarify 直接调用、不经 sdlc next-mode 路由表），出口段补纯调研支指路——两态归置判据 = 报告之后是否还有实现交付物：实现前调研照常指路 dev-spec（报告只作 spec 输入，不产生工单；引导决策问题限定到实现前调研——复审标准轴建议）；纯调研需求（报告即全部交付物，报告后无实现交付物）不经 spec / 票 / 运行管道，落点按进入形态归位（F2：就地联动形态报告交付时 need 尚未定稿，由 dev-research 记账会越序置终态、再被定稿覆写）——就地联动形态与 need 尚为 draft 的手动触发：dev-research 只交付报告，不记账、不写 need（结论回填 need 由 dev-clarify 按三路归置在定稿前承载，并注明报告编号），拍板与记账交回 dev-clarify 出口在定稿之后承载（复审标准轴阻断：回填要改 need 正文，不在记账例外之内；复审二：入口原把手动形态限定为须已 confirmed，会拦下澄清中的手动触发；原回填时点措辞与时序「之后才定稿」相冲，更正为「在定稿前承载」）；手动形态（need 已 confirmed 后用户触发）：报告交付后经用户通读拍板，dev-research 出口会话记账置 need fulfilled。记账只对盘上已 confirmed 的对应 need 执行，否则不记账、如实相告并指路 dev-clarify；拍板口径同 need.fulfilled 含义——成功标准逐条核销、残余风险为空或经用户显式接受，沉默不算；拍板不通过 → 不记账，说明差距并停在拍板点（复审异议 D）；记账动作 = need `status` 改 `fulfilled`、追加 `fulfilled: <今日>`，重跑 validate 与 publish（聚合单随终态关闭），[trivial] 留痕。④ dev-research 开头句「改 need/spec…一律拒绝」与 §11.14 禁止事项「改动 need/spec 等其他产物」补记账例外（F1：同一技能对「能否改 need」指令相反）——唯一例外：手动形态纯调研支出口记账，只动 status 与 fulfilled 日期，不代写正文。⑤ §11.13 出口门禁与 §8 决策点全表 dev-clarify 行按两态分叉（F2：纯调研 need 的正向立项入口在 dev-clarify，原出口对一切 need 无条件建议 /dev-spec）：常规 need 与实现前调研照常建议 /dev-spec；纯调研支出口（通读拍板 → 记账置 need fulfilled，不指路 /dev-spec）——报告尚未交付 → 建议 /dev-research 交付报告，报告已交付并已随定稿回填（含就地联动产出与定稿前手动触发产出的报告）→ 定稿后请用户通读拍板，拍板通过 → 会话记账置 need fulfilled，拍板不通过 → 不记账、说明差距并停在拍板点。⑥ 技能侧同批（先蓝图后技能）：dev-clarify SKILL.md 方法论表调研驱动行补「就地联动 dev-research」、出口门禁三路归置条款与 ① 同句改写（含注明报告编号、取号前置与执行机制句、调用时给出 need 编号、不重复触发，括注尾与蓝图同句）、出口第 2 步改写为未取号则取号、已取号则在既有文件成稿（草稿骨架按 need 模板 frontmatter（`id` / `status: draft` / `created`）加七节标题；成稿两态同款——未取号写入返回的占位路径，已取号在既有文件上补齐、不覆盖已落盘内容）、出口第 3 步在 need 首次 publish 后补投（见 ⑩）、出口第 4 步两态分叉（回填条件 = 报告已交付并已随定稿回填，含拍板不通过出口）、description 出口句补纯调研出口，references/research.md 分工三层表系统调研行产物去向更新为「就地触发 dev-research，报告回填 need」（括注「研究问题按三要素记进 need」保留；回填动作由 dev-clarify 按三路归置在定稿前承载）并补就地联动时序（含取号前置、执行机制句与不重复触发）与纯调研在定稿后归置的指向、落盘映射改写（报告答掉的进正文、方向取舍走决策卡、否掉的方案进非目标——既有三路保留，诚实边界三款全保留）；dev-research SKILL.md description 触发句补 dev-clarify 调研驱动就地联动与纯调研需求两形态（手动形态措辞 = need 已 confirmed 后用户触发）、入口「对应 need 确认」改为与出口一致的判据（need 已 confirmed → 手动形态走本技能出口，纯调研支的记账在此——实现前调研的 need 也可能已 confirmed、出口并不记账，复审三收口；need 仍为 draft → 只交付报告、不记账，拍板与记账归 dev-clarify 定稿后的出口；已有带前缀且覆盖本次问题清单的报告 → 按 §5 重入规则处理，不另立，复审三补入口触发点；不在澄清中且 need 未 confirmed → 停止并指路 /dev-clarify；不可唯一确定 → 列出候选请用户点名，禁止代挑；蓝图 §11.14 输入行同句（蓝图侧句后另有 §5 定位说明））、§4 第 2 步取号带父参数 `need <need-ID>`（文件名带 need 谱系前缀，纯调研需求可按主题多张；need 尚未投影时首次 publish 被适配器警告跳过属预期，见 ⑩）、§4 出口第 3 步纯调研支按 ③ 重写（引导句改「按下述两态归置出口」，引导决策问题限定到实现前调研）、§5 重入覆盖两形态（确认后、报告落盘前被打断重跑检索；报告已落盘后——need 已 confirmed 的手动形态不重跑检索、不另立报告，就地联动形态与 need 尚为 draft 时该 need 名下已有覆盖的报告则读既有报告、把结论交回 dev-clarify 回填，检索幂等语义不变）、开头句与禁止事项补 ④ 记账例外；dev-spec SKILL.md 入口门禁「确定输入」补显式提示（FR-4）——need 假设与风险表存在带「未经系统调研」标注的条目时，起草实现决策向用户显式提示该风险（提示不拦截，不新增门禁）；装载上下文补读 need 名下带 need 谱系前缀的调研报告（存在时装载），起草纪律补实现决策依据调研报告结论时在该条注明报告编号（见 ⑪）。⑦ need.fulfilled 推进者镜像枚举点同批（F3：状态表按多份镜像维护，只改一份即分叉；dual-copy-assets #5）：GLOSSARY 项目术语章登记「纯调研需求」词条（判据句、两态对照与记账归属——手动形态（need 已 confirmed 后用户触发）归 dev-research 出口、就地联动形态（含 need 尚为 draft 的手动触发）归 dev-clarify 出口，复审三补第三类），状态表 need.fulfilled 行推进者列补注纯调研支置位并括注记账出口；蓝图 §6.1 状态机表 need 行、蓝图 §4.3 循环退出条件句、METHOD 状态机表 need 行与循环模型退出条件句（根 + assets 双份整文件 cp 同步，dual-copy-assets #4）、docs/concepts.md 状态机举例均补同口径注记（统一子串 = 纯调研支经用户通读拍板记账置位）。⑧ 静态锚定口径（票 20261123-e5b2，spec 20261123-c5e1 实现决策 8）：蓝图负向断言取全文含修订记录行——退役句稳定子串须全蓝图零命中，故本记录只转述不复述；正向断言限定规格行——修订记录行不计。⑨ 调研报告带 need 谱系前缀（spec 20261123-c5e1 实现决策 11；need 业务目标、FR-3 括注与主流程一三处明写而初版 spec 漏载——复审 Spec 轴异议 A）：dev-research §4 第 2 步取号带父参数 `need <need-ID>`，报告文件名带 need 谱系前缀（随 publish 挂对应聚合单评论），纯调研需求可按主题多张、文件名带 need 谱系前缀，无对应 need 的独立调研沿用无前缀取号，蓝图 §11.14 产物行同句；前置 = 就地联动形态触发 dev-research 前 need 已取号在盘（dev-clarify §4 第 2 步改写为未取号则取号、已取号则在既有文件成稿，蓝图 §11.13 与 references/research.md 同句）；check.sh 零改动（取号入口既有父参数能力）。⑩ 报告投影时序（复审二两轴独立同判阻断；适配器对带 need 谱系前缀的知识档要求映射账本已有其需求单行，否则警告跳过，而 need 只在定稿时首次投影）：need 首次投影前产出的报告（就地联动形态与 need 尚为 draft 的手动触发）随 dev-research 出口的 publish 必被跳过，属预期——dev-research §4 第 2 步与蓝图 §11.14 产物行注明；由 dev-clarify 在定稿、need 首次 publish 之后补投：对该 need 名下已落盘、带 need 谱系前缀且尚未投影的调研报告逐张补跑 publish（已投影的不重复——重复投影会追加重复评论），落 dev-clarify §4 第 3 步与蓝图 §11.13 出口门禁；补投必须早于记账（记账时聚合单随终态关闭）；need 已投影后产出的报告随 publish 即挂。复审三回写与边角：尚未投影的可执行判据 = 映射账本无该报告行 = 尚未投影（三腿适配器评论成功才写行、缺需求单行即跳过且不写行），蓝图 §11.13 出口门禁与技能同句——技能先于蓝图落了这条判据，按先改文档再改技能补齐；跳过的真实条件是 need 未投影而非 need 为 draft——need 已 confirmed 但从未投影（定稿时投影失败或当时未配 tracker）时手动形态的报告同样跳过，dev-research §4 第 2 步与蓝图 §11.14 产物行补「遇此警告先重发 need 再重发报告」。⑪ 调研引用链（复审二 Spec 轴 need 全文比对——need 业务目标、spec 作者成功标准、主流程一尾句与对照场景明写「spec 实现决策引用报告编号」而初版 spec 只有用户故事 3，范围补遗留痕）：回填注明报告编号（①）；蓝图 §11.4 与 dev-spec SKILL.md 逐字同句（复审三对齐：删蓝图侧冗余括注、句尾理由与规则同宽）——装载句「need 名下带 need 谱系前缀的调研报告（存在时装载）」，注明句「实现决策依据调研报告结论时在该条注明报告编号——依据条条指得回一手来源。」。零改动声明：check.sh、hooks 资产、sdlc next-mode 路由表、dev-plan / dev-execute / dev-review（管道里天然只剩实现票）均不动；METHOD.md 仅 need.fulfilled 推进者两处镜像随 ⑦ 改动——spec 非目标「METHOD 零改动」为此开例外（原「无分叉表述」判断只覆盖脊柱句，经 F3 证伪；脊柱句本就含 research 位置、零改动）；集成级两条（跨技能就地联动、纯调研 need 端到端）留验收人工段——静态核验通过、行为验证待新会话（§13.2 惯例）。
> **v1.47 修订记录（dev-blueprint 治理先行——蓝图维护技能规格条目，2026-11-24，need 20261124-a727 / spec 20261124-6c73 / 票 20261124-6543）**：新增 §11.25 dev-blueprint 条目——套件为消费项目维护项目蓝图（docs/blueprints/ 蓝图集；GLOSSARY「项目蓝图」词条已在 need 定稿时登记，本版零改动）的按需服务技能，治理规则「先改文档再改技能」的规格先行票：技能本体与四处接线随票 20261124-f9e5 及后续票落盘。① 入口亮牌两态 + 用户手动：dev-design 分析形态走查批准后亮牌建议调 dev-blueprint 立骨架——用户确认才动、亮牌可拒绝（第一道 approved 门，方案批准不是前置）；setup-reconstruct 完成后亮牌建议汇合逆向产物成首版；用户手动。不绑 setup-workspace（need D12），sdlc next-mode 路由表不加行（按需服务定位同 dev-research / dev-release / dev-docs）。② 入口判定：亮牌识别入口 + 用户拍板——存量汇合时从逆向产物与代码结构列入口候选 + 用户拍板确认清单 + 禁止代挑，判属争议亮牌列候选 + 用户拍板 + 禁止代挑（need E4）；单入口退化不建入口层，多入口完整目录结构深化留 round 2。③ 五过程契约：立骨架（主册五节骨架 + AGENTS.md 蓝图指针写入非哨兵区 + GLOSSARY 项目术语章迁入主册术语节、原章替换为指针行，术语归属模糊亮牌 + 拍板）/ 存量汇合 / 轮次回写（dev-accept 蒸馏第五路联动：全局面折项目主册对应节或全局册、模块面折对应模块册、模块册不存在亮牌建议建册拒绝折全局册留痕、主册修订记录段追加一行；dev-design 置 ADR accepted 时亮牌蓝图待回写，round 1 漂移检测仅此一类，广谱检测留 round 2）/ 拆册与对账（主册或单分册 > 300 行亮牌建议拆 + 用户拍板、拒绝留痕继续；主册目录 ↔ 盘上册实体对账自查在每次回写 / 拆册 / 诞生收尾时执行）/ 施工装载面计算（dev-implement 开工装载：改动面与主册模块地图同口径匹配——命中装对应模块册 + 主册、未命中只装主册 + 亮牌建议补登记不拦截开工）。④ 产物约定与权威序：主册五节 = 定位与边界 / 架构分层与模块地图 / 关键决策关联 / 术语节 / 修订记录段；决策关联层每条决策记「现状 + 为什么 + 取舍」叙述 + 指回 adr 文件 + 被某 ADR 取代（superseded 链指针）行内承载；蓝图与最新轮次产物冲突时以轮次产物为准、冲突即漂移信号；知识档轻产物无状态机不进 validate，门禁零改动。⑤ 枚举与目录登记同批：§10.1 清单 31 → 32（25 流程 + 7 参考）；§7 三层块 L3 家族计数 dev-\* 16 → 17（v1.36 枚举同批先例）；§5.2 目录总览补 docs/blueprints/ 行、所有权表补行、非门禁产物目录句补名（v1.19 setup-migrate 目录登记先例）；§10.2 台账加批外行（治理先行·建设中态）。⑥ 零改动声明：GLOSSARY、METHOD、check.sh、hooks、sdlc next-mode 路由表、docs/skills.md、README 均不动（spec 实现决策 1 / 16——docs/skills.md 清单加行与套件资产编目加行随实现票落）；静态锚定口径：§11.25 条目句式与 spec 20261124-6c73 验收场景关键句同字面（正向锚打规格行、负向反转句全文零命中，docs/standards/static-anchor-guard.md），守护测试随后续实现票落地。
>
> **v1.48 修订记录（dev-blueprint 挂载登记补全，2026-11-24，票 20261124-f9e5）**：§7.2 引用矩阵 ref-writing 落盘前行补 dev-blueprint——§11.25 出口「落盘前加载 ref-writing」已随 v1.47 条目落盘，矩阵行漏同步（v1.47 只登记 §11.25 / §10.1 / §7 三层块 / §5.2 / §10.2 五处）；本版随实现票补登记，挂载纪律（docs/standards/skill-reference-mounting.md 规则 2「矩阵同批登记，作为全库装载关系的成文单点」）回到一致。先改文档再改技能：矩阵行提交先于技能本体落盘提交（v1.5 范文同步先例）。
>
> **v1.49 修订记录（dev-blueprint §11.25 深化修订——入口层立册、主册七段、按入口装载三支、漂移信号持久载体与检测三处，2026-11-24，need 20261124-e5b8 / spec 20261124-7e10 / 票 20261124-58b8）**：治理先行票（spec 实现决策 1「先改文档再改技能」）——本版只动本文档（版本行 / §5.2 / §10.2 / §11.25），技能文本深化随票 20261124-2df8 及后续票落盘；v1.47 条目历史记录不回改，其两处陈旧标记随本轮修订从 §11.25 规则正文消解（多入口目录结构、广谱漂移检测、漂移信号持久标记载体均进本轮规格）。① 入口层立册：判定拍板为多入口 → docs/blueprints/<entry-slug>/ 每入口一个子目录，入口主册 + 入口级分册（模块册 / 术语分册）落子目录，项目主册与项目级分册（跨入口共享模块册 / 全局册）留顶层；entry_slug 用 ASCII 小写短横线（对齐 claim slug 惯例）；book_type 扩入口主册；入口判定纪律不变——亮牌列候选 + 用户拍板 + 禁止代挑。② 项目主册节清单五节 → 七段：定位与边界 / 入口索引（入口 slug → 使用者群体一句 → 子目录指针）/ 架构分层与模块地图（模块清单每行带入口归属 + 共享模块清单行——装载命中判定载体升级，共享模块行标「共享」）/ 关键决策关联（跨入口共享决策）/ 共享术语节（跨入口共享概念）/ 修订记录段 / 待回写漂移标记行区；入口主册六类内容自治（含入口专属术语节），跨入口共享内容归项目主册或项目级分册、不重复；单入口退化保留——不建入口层，主册仍含标记行区，入口索引节标「单入口退化」。③ 按入口装载三支（五过程之 ⑤ 升级）：命中恰一入口装项目主册 + 该入口主册 + 命中模块册；命中多入口（跨入口改动）装项目主册 + 各命中入口主册 + 命中模块册；未命中只装项目主册 + 亮牌建议补登记不拦截开工；dev-review / dev-accept 按需装载同口径（多入口时按需 = 命中入口主册）。④ 检测三处：dev-implement 装载对照发现即写行（装载的蓝图册与最新轮次产物冲突——模块地图与实际改动面失配、决策被新 ADR 取代等 → 写标记行 + 亮牌告知）；dev-accept 使用方走查轴材料扩蓝图对照（验收代理装载对照发现即写标记行并留痕报告）；dev-blueprint 回写自查——每次回写收尾核对标记行区，未消解行集中亮牌逐行处置（need E3）。⑤ 漂移信号持久载体：主册「待回写漂移」标记行区 = 仪表盘语义——检测者（装载 / 走查会话）发现即写行不经本技能转手；标记行是元数据不是蓝图内容，册内容写者纪律不变（叙述与决策关联仍只由 dev-blueprint 与蒸馏第五路动笔）；行格式 = `- [待回写] <发现点> → <冲突对象引用>（<日期>）`，回写消解后改 `- [已消解 <日期>] <原行内容>` 留痕 + 主册修订记录段追加一行；权威序不变（蓝图与最新轮次产物冲突以轮次产物为准）。⑥ 随批登记：§5.2 所有权表 dev-blueprint 行措辞随更新（写入者补标记行区元数据写入语义、落盘形态补多入口子目录）；§10.2 台账行内追加本轮深化记录；§10.1 清单计数不变（32 维持，无新技能）。⑦ 零改动与续接声明：GLOSSARY 双份（「漂移信号」词条新增、「使用方走查轴」词条扩围）、dev-blueprint / dev-implement / dev-accept / dev-clarify 技能文本、setup-workspace assets AGENTS 模板指针行现状化、docs/skills.md dev-blueprint 行描述升级、静态守护测试扩围按 spec 实现决策 1 顺序随票 20261124-2df8 及后续票落盘；check.sh、METHOD、sdlc next-mode 路由表零改动（spec 20261124-7e10 实现决策 11）。静态锚定口径：本条目与 §11.25 正文句式同 spec 20261124-7e10 验收场景关键句字面（正向锚打规格行、负向反转句全文零命中，docs/standards/static-anchor-guard.md）。
> **v1.50 修订记录（样张保真两档制治理先行——dev-overview 样张与 design-\* 原型升预览级并联动出样复述，2026-12-06，need 20261205-d1eb / spec 20261205-8685 / 票 20261205-e0d8）**：治理先行票（spec 实现决策「规则文本同步（R1 + 同步面）」，先改文档再改技能）——本版只动规则文档层（本文档、项目主册共享术语节、GLOSSARY 双份、README、docs/skills.md），技能文本（dev-overview / design-ui / design-deliver 三技能 SKILL.md 与预览级规格分册）随后续实现票落盘。① §8 决策点表 dev-overview 出口 cell 改联动出样契约：样张 UI 分支按三支出样次序出样（assets 引用 / 就地联动 design-ui 生成 / 自产预览级兜底）并在样张落盘后联动打开，就地联动 design-deliver 复述——「design-\* 出口只指路不自动串联」约定就 overview 样张链路有意变更，变更范围仅限样张 UI 分支的三支联动与 design-deliver 复述形态，design-\* 各技能常规出口与手动形态仍只指路不自动串联（本版）。② 新立 §11.26 dev-overview 条目（样张预览级规格、三支出样次序、联动打开、章程改写）——spec 20261205-8685 原文写「§11.5 dev-overview 条目」节号引用错位勘误：蓝图 §11.5 是 dev-plan 条目，dev-overview 从无 §11.x 规格条目（规格性内容散见 §6.1 / §8 / §10.1 / §10.2），本版尾追加 §11.26 收拢成条目（先例：v1.47 尾追加 §11.25 不重排既有节号）；§10.2 dev-overview 批外条目补「规格即 §11.26（v1.50 起）」交叉引用（本版）。③ §11.22 design-ui 条目：原型纪律升预览级（保真档位「预览级」口径；原型规格以独立 references 分册承载、单一正源，本技能与 dev-overview 引用之；行数上限删除改文件数 ≤5；零外部依赖与四态纪律不变）+ 联动形态入口（被 dev-overview 联动调用时约束输入取 spec 实现决策 + need FR + 用户走查原话——即「用户等价说明」口径，产出预览级样张与决策要点清单后控制权交还 overview，联动模式不触发常规出口的 design-deliver 定稿指路；手动形态行为不变）+ 出口样张复核步（与 dev-overview 同口径）（本版）。④ §11.23 design-deliver 条目：新增复述形态——被 dev-overview 联动调用时只做复述（样张的设计理念与使用方法：打开命令、点哪、看什么、决策点怎么读），不建改 design 产物、不定稿述标（手动形态职责不变）；原型正源指针随预览级分册改写（本版）。⑤ §6.5 design 行 assets 原型口径改文件数上限（预览级：文件数 ≤5、零外部依赖），旧单文件口径退役；§10.1 清单 design-ui / design-deliver 两行「四态原型」措辞随预览级升级（本版）。⑥ 项目主册共享术语节「样张」词条对齐保真档位（UI 分支预览级口径、澄清级专属 dev-clarify 边界）、「保真档位」词条文件数 ≤5 由暂拟转定稿口径；GLOSSARY 双份 overview 词条样张节补保真两档制指路括注（assets 整文件复制同步）；METHOD grep 实证无样张口径行零改动；README 项目状态行与 docs/skills.md 三技能描述同步（技能总数不变仍 32）（本版）。零改动声明：check.sh、hooks、sdlc next-mode 路由表、§6.1 状态机、METHOD 门禁语义、dev-clarify 澄清级口径（§11.13 与其 prototype 细则）均不动（spec 非目标）。静态锚定口径：正向锚打规格行与节级读取面（剔除头部修订块，test/unit/mock-tier-static-guard.test.ts），负向退役子串打全文——本记录不复述退役子串字面。
> **v1.51 修订记录（arch-\* 架构技能族治理先行——蓝图三技能条目与规则文本同步，2026-12-06，need 20261206-cba5 / spec 20261206-3707 / 票 20261206-3a6f）**：治理先行票（治理规则「先改文档再改技能」）——round 1 新增三技能构成「走查定架构 → 基线 → 审查防跑偏」链：arch-design（固定走查清单四题：风格选型 / 目录架构 / 模块边界 / 依赖方向，各含候选集与对比维度；每题结论经用户确认才落，沉默不算确认；决策逐条落 docs/adr/，基线草案交 arch-baseline 定稿；有基线先读再走查、偏离逐条声明理由）、arch-baseline（docs/standards/architecture.md 单册建立 / 读入 / 跟随 + CODING_STANDARDS.md 索引登记，最低内容集六项，同名分册不覆盖，对标 design-baseline 机制）、arch-review（实施期对照基线审查，报告落 docs/reviews/，slug = `arch-<YYYYMMDD-4hex>-<slug>.md`——arch- 独立前缀与 spec 谱系前缀 `specNNNN-` 区分，结论逐条落模块与证据，偏离项开 dev-fix 票；手动随时触发）。① 新增 §11.27–§11.29 三条目（尾追加不重排既有节号，v1.47 / v1.50 先例），各含触发 / 输入 / 出口 / 禁止事项与 FR-9 划界句——功能级技术方案 → 指路 dev-design，arch-\* 管项目级架构（跨工单、跟着基线走）；三技能同构骨架沿管线技能结构，description 写宽（何时使用 + 何时会拒绝），中断纪律同构 = 停前 draft 状态落盘、重入从盘上续接；适用性亮牌：单功能技术方案 → dev-design、既有库现状分析 → round 2 arch-assess（本轮直接拒绝）、任务与架构无关 → 指路拒绝。② §7 三层块 L3 行家族计数 25 → 28（dev-\* 17、design-\* 4、setup-\* 3、arch-\* 3、sdlc 1，v1.36 / v1.47 枚举同批先例）；§10.1 清单 32 → 35（28 流程 + 7 参考）加三行（行注建设中、行暂指蓝图条目，实现票落地后改指 SKILL.md——票 0032 / dev-quick-implement 先例）；§10.2 台账加批外行（治理先行·建设中态）；脊柱一点接入（FR-6：dev-accept 使用方走查轴判断依据清单补架构基线对照条款）随 dev-accept 实现票同步，不进本轮条目出口。③ 规则文本同步：METHOD（根 + assets 双份，整文件复制同步）产物目录说明 reviews 行补 arch- 前缀形态；GLOSSARY（根 + assets 双份，整文件复制同步）review 词条补 docs/reviews/ 架构审查报告形态——流程章技能族枚举经 grep 实测无独立枚举点（族枚举单点在本蓝图 §7 / §10.1，已同批改），随补落 review 词条；docs/skills.md 加架构治理节三行（「arch-\* 管项目级架构、功能级技术方案 → dev-design」划界句随节引同批）；README 项目状态行技能总数 32 → 35（32 已实现、arch-\* 三技能建设中）——dev-blueprint 已随票 20261124-2df8 落盘，状态行既有「31 已实现、dev-blueprint 建设中」陈旧表述随本版一并现状化。AGENTS.md（根与 assets 模板）按 spec 备注零改动（32 计数与族枚举留 [trivial] 或后续票）。④ 清单对账静态锚随枚举变更同批更新：mock-tier-static-guard（docs/skills.md 标题计数 35、README「35 个技能」、蓝图版本行 1.51）、run-mechanics-gate-discipline 与 codeup-projection-sync（蓝图版本行 1.51）——spec 验收「静态锚守护测试不受影响」预期与实物冲突（枚举变更必命中既有锚），按 dual-copy-assets #5 / #6 枚举同批纪律处置（先观察红再收口，红证留票 Progress）。⑤ 零改动声明：check.sh 与 hooks 资产零改动（FR-8：审查为 agent 自查口径，无脚本化机械门）；skills/ 与 src/ 零改动（后续三实现票以本版 §11.27–§11.29 为唯一依据）；sdlc next-mode 路由表零改动（三技能均手动触发）；docs/blueprints/ 项目主册与四入口册零改动（「架构基线」「架构审查」词条已在 need 20261206-cba5 定稿时登记共享术语节；主册与 skills 入口册「32 技能」描述 skills/ 现状实物，随实现票落盘同批升 35）；§6 状态机与产物规范零改动（三技能产物 = ADR / standards 分册 / reviews 报告，均既有产物形态与既有归置——reviews 报告过程档待遇同 review）。round 2 预登记（D2 乙）：arch-assess（既有库现状分析）、架构方案评审深化、dependency-cruiser 式机械校验下沉。
> **v1.51 补记（arch-design 评审回环机械修复——引用矩阵补行与亮牌门径修正登记，2026-12-06，票 20261206-2a89，无人值守）**：arch-design 实现票评审回环两条机械阻断的同批登记（头部版本行不升——引用矩阵补行为规格补登记非语义变更，版本行锚 1.51 不动）。① §7.2 引用矩阵补 `| arch-design | ref-writing | 落盘 ADR 与基线草案时 |`（行形态对齐既有行；skill-reference-mounting 双落点纪律——SKILL.md §4.1 正文装载句与 description 挂载语两落点齐备，先例 v1.9 dev-design / v1.13 dev-release ref-writing 行）。② §11.27 适用性亮牌句修正（技能 SKILL.md §1.3 同步）：三支亮牌（单功能技术方案 → dev-design、既有库现状分析 → arch-assess round 2 本轮拒绝、任务与架构无关 → 指路拒绝）全是职责外任务、无「坚持→做」的合法通道，原句「用户坚持才做」与首段「一律拒绝」自相矛盾——改「用户坚持也不做（照 design-baseline §1.3 先例），亮牌记录留进出口报告」。评审报告四条建议项（FR-7/A1 括注清理、ADR 三条件表述统一、草稿/草案措辞、通值→通用）不入本批，在案归后续择机吸收。
> **v1.51 补记（arch-baseline 装载关系矩阵登记——票 20261206-991a 评审回环机械修复，2026-12-06）**：991a 实现按本版 §11.28「机制对标 design-baseline」口径在 arch-baseline SKILL.md 双落点纳入 ref-writing 装载（frontmatter description 发现面 + 出口门禁执行面），评审标准轴阻断指出装载关系未落 §7.2 矩阵——skill-reference-mounting #2「装载关系落 §7.2 矩阵行，作为全库装载关系的成文单点；同批登记」。本批两处（先改文档再改技能的回补登记，技能文本零改动）：① §7.2 引用矩阵补行 arch-baseline × ref-writing，时机 = 分册落盘前（行形态对齐既有行，置于 design 家族块后）；② §11.28 arch-baseline 条目门禁节补句「落盘前装载 ref-writing（对标 design-baseline 出口门禁同款）」，条文与技能文本对齐。版本行不升版：本批为补记形态挂 v1.51 节（v1.1「实现期间补记」先例），非新修订——头部版本行 1.51 钉点（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试）随补记不动，测试零改动；ref-writing 为既有参考技能，无家族枚举值新增，dual-copy-assets #5 枚举同步不适用；边界只动本文档一个文件（评审回环指令）。（合回注：本补记与上一条 arch-design 补记在合回时于本节相邻追加冲突，无人值守按序并留两条，处置留痕运行摘要与票 Progress。）
> **v1.52 修订记录（arch-\* 架构技能族 round 2 治理先行——arch-assess 条目、arch-review 两态深化与机械门判据落册，2026-12-06，need 20261206-cba5 / spec 20261206-091d / 票 20261206-da7d）**：治理先行票（治理规则「先改文档再改技能」）——round 2 四块交付的规格先行落册，技能文本零改动（后续四实现票以本版对应条目为唯一依据）。① 新增 §11.30 arch-assess 条目（尾追加不重排既有节号，v1.47 / v1.50 / v1.51 先例）：既有代码库架构现状分析——触发 / 输入 / 出口 / 禁止事项与三支划界句（功能级技术方案 → 指路 dev-design；方案文档评审 → 指路 arch-review 方案模式；实施偏离审计 → 指路 arch-review 审计模式），扫描纪律（全程只读、扫描口径 = dev-plan 改动面同款、模块清单从目录簇与入口归属实录、依赖方向实录逐簇列举证据给 文件:行、有基线逐模块三态结论 跟随 / 偏离 / 基线未覆盖、无基线注明「无基线对照」并明示可作 arch-design 走查素材），报告落 docs/reviews/ A3 形态 assess 模式（claim review 取号 + 重命名承载、frontmatter 无 tickets: 字段、终态 done，arch-review 先例同款），出口门禁 FR-7 同构（模块清单 / 依赖实录 / 对照结论缺一不出）。② §11.29 arch-review 条目深化两态审查对象：入口对象判定（实施偏离审计 = 缺省态，行为与 round 1 逐字不变；方案评审 = 输入为方案文档时进入），方案评审走查清单四题（与基线一致性 / 关键决策覆盖完整性 / 依赖方向符合性 / 基线反例核验）逐条结论落模块与证据三要素同款；报告 frontmatter 增 `mode: audit|plan`（audit 缺省兼容 round 1 报告形态），偏离项开 dev-fix 票两模式同款，无基线亮牌两模式同款。③ 依赖方向机械门（FR-8 round 2）三支形态判据落册 §11.29：① 自研 grep 门零误报 → 注册 config.sh `CHECK_*` 门禁（零 check.sh 结构改动）；② grep 表达力不足 → 探针实证 dependency-cruiser（devDependency + first-party-api-probing 留痕）；③ 均判不过 → 降级 arch-review references 自查指引不入门禁——落支随实现票 20261206-badb 探针实证后留档；check.sh 与 hooks 资产零改动。④ §7 三层块 L3 家族计数 28 → 29（arch-\* 3 → 4，v1.36 / v1.47 / v1.51 枚举同批先例）；§10.1 清单 35 → 36（29 流程 + 7 参考）加 arch-assess 行（行注建设中、暂指蓝图条目锚，实现票落地后改指 SKILL.md——round 1 先例）；§10.2 台账加 round 2 批外行（治理先行·建设中态）。⑤ 规则文本同步：docs/skills.md 标题计数 35 → 36 加 arch-assess 第四行（暂指蓝图条目锚）；README 36 个技能（35 已实现、arch-assess 建设中）；maintainer-guide 与蓝图册各册（主册 / skills 入口册 / adoption 入口册）计数 35 → 36 同批（AGENTS.md 除外——v1.51 ③ 留置决策同口径）；GLOSSARY（根 + assets 双份）review 词条与 METHOD（docs/ + assets 双份）reviews 行落点枚举补 arch-assess（arch- 报告第二生产者，dual-copy-assets 纪律整文件同步）。⑥ 清单对账静态锚随枚举变更同批更新：mock-tier-static-guard（docs/skills.md 标题计数 36、README「36 个技能」、蓝图版本行 1.52；SKILL.md 链接数锚保持 35——新行指蓝图锚不计，翻转义务随票 20261206-86b3）、run-mechanics-gate-discipline 与 codeup-projection-sync（蓝图版本行 1.51 → 1.52）——红绿循环先改文档观察红再收口，红证留票 Progress。⑦ 零改动声明：check.sh 与 hooks 资产零改动；skills/ 与 src/ 零改动；sdlc next-mode 路由表零改动（arch-assess 手动触发）；docs/blueprints/ 主册共享术语节零改动（round 1「架构基线」「架构审查」词条已登记，术语新增面归 dev-clarify 双语态纪律）；§6 状态机与产物规范零改动（assess 报告 = reviews 既有形态 + mode 标注）；§11.27–§11.29 既有条文除②③深化外零改动（「三技能同构」括注按 round 1 历史形态保留）。round 2 其余交付：arch-review 方案模式随票 20261206-fc74、机械门随票 20261206-badb、基线残余收口（基线三处修订 + ADR 762b 同批）随票 20261206-68c4。⑧ 同批现状化义务登记（dual-copy-assets #5 grep 全库枚举点同批，v1.51 ⑤ 显式登记先例同款）：基线分册 docs/standards/architecture.md 模块边界清单 skills/ 行与 ADR 20261206-b93a 计数行的「35 技能正源」，随票 20261206-86b3 arch-assess SKILL.md 落盘（盘面 wc -l 变 36）同批现状化为 36 口径；§11.27 亮牌句「分析既有代码库现状 → round 2 arch-assess（本轮直接拒绝）」与 arch-design SKILL.md §1.3 同句，随票 20261206-86b3 落盘同批改「指路 arch-assess」。
> **v1.53 修订记录（dev-design 共同设计化治理先行——蓝图共同设计规格 + GLOSSARY 双份 + skills.md，2026-12-09，need 20261209-a641 / spec 20261209-4ad3 / 票 20261209-c266）**：治理先行票（治理规则「先改文档再改技能」）——dev-design 动线重写为共同设计式的规格先行落册，技能文本零改动（dev-design SKILL.md 动线重写 / walkthrough 适配 / state.md 新增 / dev-clarify 修订重入行级增量 / 下游核对随后续实现票以本版为唯一依据）。① §6.5 design 行重写：分析段改按需节集合 = 所选视图节 + 两固定节——候选视图池 round 1 = 流程模型（DFD）/ 对象模型（概念类图）/ 数据模型（ER）/ 状态机图（停概念层状态流转：状态 / 事件 / 迁移；分册 state.md 新增）；时序图入池声明、分册待首次实用后按需增补；未选视图对应节不落盘、无占位空节；两固定节 = 「缺口与矛盾」「共同拍板记录」（逐条 `P<n> → 结论（拍板点 + 一句理由）` 落盘、中断重入从盘上续接不重问）；方案段「模块划分」「seam 清单」固定、「数据流」「ADR 索引」默认保留、定节亮牌可点名裁剪；共同设计动线入条（定视图亮牌 → 概念层分批拍板 → 画所选视图 → 走查当场问 → 当场呈现 → 终确认）；walkthrough 走查对象「三视图」改「所选视图」、references/ 四分册改五分册（加 state.md）。（本版）② §8 决策点表 dev-design 行：两道门描述补拍板动线（批准 = 对共同拍板记录与最终呈现版本的终确认），ADR 级取舍括注 ≥2 具体选项呈现。（本版）③ §11.12 条目重写为共同设计动线：做什么行按动线六步重组（定视图 / 概念层分批拍板 / 画所选视图 / 走查当场问二分处置 / 当场呈现 / 终确认两道门），补改后重呈现句；触发 / 双形态入口判定 / 分析形态六信号亮牌 / 两门制动线（analyzed → approved 越序拦停、分析段快照偏离记录制）/ 缺口归置 / 下游接线 / 出口 / 门禁各行零改动——状态机 draft → analyzed → approved 与两门制动线延续。（本版）④ 规则文本同步：GLOSSARY（根 + setup-workspace/assets 双份，整文件复制同步）design 词条改按需视图措辞、need.confirmed 行加注修订回边（confirmed → draft，dev-clarify 修订重入——FR-4 指路走通的必要条件，spec 范围增量追认）；新术语「共同拍板记录」登记蓝图主册共享术语节（蓝图在盘口径，「当场呈现」「终确认」为普通词不登记）+ 主册修订记录段 v0.7 行；docs/skills.md dev-design 行描述更新（行内链接形态不变）。（本版）⑤ 清单对账静态锚同批更新：蓝图头部版本行 1.52 → 1.53（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点随最新修订同批翻转——红绿循环先改文档观察红再收口，红证留票 Progress）；docs/skills.md 标题计数 36 与 SKILL.md 链接数锚不动（技能总数不变）。（本版）⑥ 零改动声明：check.sh 与 hooks 资产零改动（design 机械面只管 frontmatter 三态约束，正文节集合不在机械面，已查证）；skills/ 与 src/ 零改动；§11.13 dev-clarify 条目零改动（修订重入增量的技能文本随实现票落；§11.13「confirmed 的 need 不回 draft」句与本版 GLOSSARY 修订回边的条目侧对齐，spec 治理同步面未列 §11.13，留后续票处置）；§6.1 状态机与产物规范零改动；dev-clarify 澄清级口径与 design-\* 套件零改动（need 非目标）。
> **v1.53 补记（治理先行票评审回环修复——共同拍板记录两段共用口径三处对齐 + §11.13 待回写登记 + 主册词条现状化，2026-12-09，票 20261209-c266，无人值守）**：评审 20261209-422d 双轴（标准轴阻断 3 均机械类、Spec 轴阻断 0）修复的同批登记，版本行不升——同版本内回环修复非新修订（v1.51 补记先例）。① §6.5 design 行：「缺口与矛盾」「共同拍板记录」两固定节从分析段挂靠升为正文级固定节、两段共用（方案形态独立起草、无分析段时同样建立），方案段节清单补「连同上述两固定节同落盘」——消解方案形态拍板落盘无处落的规格矛盾；三处口径同批对齐（蓝图 §6.5 / GLOSSARY design 词条 / 主册「共同拍板记录」词条括注），GLOSSARY 双份整文件复制同步（评审阻断 1）。② 主册「待回写漂移」节登记一行：§11.13「confirmed 的 need 不回 draft」句 vs GLOSSARY need.confirmed 修订回边——spec 治理同步面未列 §11.13，矛盾窗口消解归后续票；不动 §11.13 正文，尊重 spec 面（评审阻断 2，采待回写登记候选）。③ 主册「分析形态」「方案形态」词条现状化到 v1.53 口径（按需视图池四视图 + 时序图入池声明、固定节两段共用、走查批准置 analyzed、方案段两节固定两节可裁剪，去「mermaid 三视图」旧枚举）——spec 拆票 T3 改动面 = skills/ 不含主册，落点错位以同批对齐消解（评审阻断 3，采同批对齐候选：共享术语节是术语权威，矛盾权威文本不跨票留置）。④ 两条建议顺带承载（防 T2 落空一线之改）：§6.5 方案段裁剪处补「裁剪决定留痕拍板记录」（spec FR-8 验收子句显式承载）；§6.5 动线「概念层分批拍板」补消歧括注（「概念层」指拍板决策发生在画图细化前的决策时点口径、非段落分层口径，方案形态批序随方案段呈现）（两轴建议各 1）。⑤ 零改动面：§11.13 正文、check.sh、hooks、skills/、src/、docs/skills.md、版本行 1.53 与三处版本行守护锚全部零触碰。
> **v1.54 修订记录（dev-accept 承载触发源扩展治理先行——合并候选验收调用方与重验入口开放，2026-12-11，need 20261211-16cf / spec 20261211-fd5c / 票 20261211-78b8）**：治理先行票（治理规则「先改文档再改技能」）——dev-accept 验收承载声明契约（v1.34）的调用方扩展与重验入口触发源开放：任意调用方随派发声明承载 = 合并候选即为编排形态（新增 dev-ship 合并确认前调用这一调用方），重验入口触发源从"编排重验声明"扩为"重验声明"，缺省形态（承载 = BASE_REF）语义逐条不变；dev-execute 收口链零改动（need 非目标 1），dev-ship 链序重排与 sdlc 总控同步随后续票以本版为依据落盘。① 项目主册共享术语节「合并候选验收」词条修订（docs/blueprints/README.md，主册修订记录段 v0.8 同批）：调用方扩展（dev-execute 收口链或 dev-ship 合并确认前调用）+ 重验触发源扩展（重验声明 = dev-execute 收口链重验环或 dev-ship 重入随派发声明），首次出现注记补扩展出处（本版）。② §11.9 dev-accept：触发行与「验收承载声明与重验入口」条补承载触发源扩展句与重验入口触发源扩展句；"预演绿"在 dev-ship 调用下由 dev-ship 链序中验收前一步的 fresh 全量检查输出承载（与编排路径收口门禁 fresh 全量检查同位语义；spec 实现决策 2）（本版）。③ dev-accept SKILL.md 同批随本票落盘（description、§1 承载分流、§1.1 重验例外、§4.4 时点注记四处）：§1 编排形态触发源扩为"调用方随派发声明承载 = 合并候选（dev-execute 收口链或 dev-ship 合并确认前调用）"、门禁五条件逐条不变、预演绿承载注记同批；§1.1 重验例外触发源扩为"重验声明（dev-execute 收口链重验环或 dev-ship 重入随派发声明）"、三条件文本不变；§4.4 时点注记扩为"编排形态（含 dev-ship 调用）passed 判定即停、不即时走序列、延后到合并后由调用方（dev-execute 收口链 / dev-ship）承载调用"（spec 实现决策 2 / 4 / 5；本版）。④ 清单对账静态锚同批更新：蓝图头部版本行 1.53 → 1.54（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点随最新修订同批翻转——红绿循环先改文档观察红再收口，红证留票 Progress）（本版）。⑤ 零改动声明：dev-execute 收口链全文（need 非目标 1）、check.sh 全部子命令、判定分级判据（硬伤/瑕疵）、介质三态规则、使用方走查轴装载纪律、缺省形态门禁两条件与报告形态行"承载 = BASE_REF"、验收报告模板与产物契约（§6.5）、passed 出口固定序列内容（蒸馏→清扫→置 done→原子提交）、重验上限一轮与自动 fix 票入图归 dev-execute 收口链均不动（spec 实现决策 8）。补记（评审回环机械修复同批登记，版本行不升——v1.51 / v1.53 补记先例）：评审双轴（Spec 轴阻断 0 / 标准轴阻断 1，机械类）修复同批——⑥ §11.9「验收承载声明与重验入口」条与 dev-accept SKILL.md §1 两处报告首行形态行字面随调用方扩展改分支中性双列（"承载 = 合并候选（运行分支 / 当前待合并分支）"），消解同句自相矛盾（原字面钉死"运行分支"与新调用方 dev-ship 指向当前待合并分支冲突）（本批）。⑦ 报告首行形态行字面待归一面登记：蓝图 §6.5 验收行模板与 dev-accept SKILL.md §4 报告模板的同字面"承载 = 合并候选（运行分支）"受 spec 20261211-fd5c 实现决策 8 零改动声明（验收报告模板与产物契约）保护本票不动，形态行字面在 dev-ship 调用形态下的归一归后续票 20261211-fbd0 同批处置（fbd0 正重写该契约面；v1.53 补记 ② 待回写登记先例形态）（本批）。
>
> **v1.55 修订记录（dev-ship 链序重排 + sdlc 总控同步——手动路径合并候选验收前置，2026-12-11，need 20261211-16cf / spec 20261211-fd5c / 票 20261211-fbd0）**：手动路径交付链对齐编排路径 v1.35 排布（"合并候选先验收、passed 才卡合并门"——v1.34 立承载契约、v1.54 开触发源，本版落 dev-ship 侧与总控同步；v1.54 补记⑦登记的模板待归一面随本版处置）。① §11.8 dev-ship 段按新链序重写：入口门禁三条件语义不变（重入判定先行〔补在途态枚举：报告 draft 续接验收 / rejected 终态指路 dev-fix、修复合回带重验声明重入 / passed 未合并跳验收段直进 PR 与合并确认段 / 已合并收尾补齐〕、确定评审 approved、工作树干净；pre-push 移出入口）→ fresh 全量检查（原 PR 准备 §3.1 前移为验收前独立步，输出同时承载编排形态"预演绿"与 PR Evidence——spec 实现决策 7）→ 合并候选验收（Skill 工具调 dev-accept、随派发声明承载 = 合并候选 = 当前待合并分支，五条件机械满足；passed 判定即停不即时走序列）→ PR 准备（Evidence 增验收报告编号、终态 passed 与硬伤/瑕疵结论摘要）→ pre-push 门（PR 后合并确认前，机械校验语义零改动）→ 合并确认（零改动）→ 执行合并 → 票 done（落盘不提交，ADR 0003 裁决 3 不动）→ 承载调用 dev-accept passed 出口固定序列（蒸馏五路 → 清扫 → spec 置 done → 恰一个 [trivial] 原子提交，序列内容与固定序零改动——ADR 0002）→ fulfilled 门停点留人；rejected 出口 = 停下、报告终态落盘、指路 dev-fix，不进 PR 准备与合并确认门（本版）。② §8 决策点表 dev-ship 行：出口 cell 改合并候选验收前置 + 承载序列句（含"验收未 passed 不放行合并门"），问人 cell 不变（本版）。③ §10.1 dev-ship 交付行随链序（合并候选验收前置 → PR + 合并 → 工单 done → passed 收口序列承载）（本版）。④ §11.2 sdlc 总控：next 模式路由表行 3 停点语义改"合并候选验收 rejected 停点（指路 /dev-fix）+ 合并确认（单向门）"（触发条件不变），行 10 不变——缺省形态承接已合并 spec 补验收；技能正文（sdlc SKILL.md §1 判读措辞与 next-mode.md 行 3）随本票同批落（本版）。⑤ §6.5 acceptance 行报告首行形态行字面归一："承载 = 合并候选（运行分支 / 当前待合并分支）"——v1.54 补记⑦登记的待归一面就此标注已处置（dev-accept SKILL.md §4 报告模板同字面随本票同批归一）（本版）。⑥ 收编项（评审 20261211-d0a1 标准轴建议）：项目主册共享术语节「合并候选验收」词条括注"手动路径 = 当前待合并分支"改"dev-ship 路径"，与"缺省形态（手动调用不声明）"的"手动"一词两义脱钩（本版）。⑦ 零改动声明：dev-execute 收口链全文（need 非目标 1）、check.sh 全部子命令（pre-push 机械校验语义不变，仅技能内调用时点前移）、合并确认单向门语义、票 done 落盘不提交（ADR 0003 裁决 3）、passed 出口序列内容与固定序（ADR 0002）、dev-accept 判定分级判据 / 介质三态规则 / 使用方走查轴装载纪律 / 缺省形态门禁两条件与报告形态行"承载 = BASE_REF"均不动（spec 实现决策 8）。dev-ship SKILL.md、sdlc SKILL.md 与 next-mode.md、docs/skills.md dev-ship 行、dev-accept SKILL.md §4 模板形态行、README 词条括注全部随本票落盘。清单对账静态锚同批更新：蓝图头部版本行 1.54 → 1.55（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点随最新修订同批翻转——红绿循环先改文档观察红再收口，红证留票 Progress）（本版）。
> **v1.56 修订记录（Merge Danger 判定口径修正——判改动功能可逆性，不判流程清理，2026-12-12，[trivial] 豁免）**：手动路径（dev-ship §3.4）与编排路径（dev-execute run-mechanics §8.3）PR 正文 `## Merge Danger` 节的判定口径修正——原字面以流程机械事实作单向门判据（run-mechanics 预填判词「合入 BASE_REF 后运行分支与票分支即清理，不可逆」、dev-ship 括注「单向门（合入后不可逆）」），而分支清理 / 工票归档是每次合并都发生的流程惯例、判据恒真，判定恒输出「单向门」、整节退化为不承载风险信息的废节；修正后判定对象 = **改动本身的功能可逆性**——合入后回滚的路径与代价（revert 即净 / 需数据迁移或对外接口回滚 / 需下游配置联动），影响半径节内语义不变（谁依赖它 / spec 名下全部票 + BASE_REF 消费方）。① §11.8 dev-ship 链序 PR 准备括注补判定口径句（本版）。② concepts.md「单向门 / 双向门」词条同步两处使用对象分层：合并确认决策点（流程动作问人，决策权归人语义不变）vs Merge Danger 节（改动功能可逆性判定）；「判据恒真即判定失义」反模式入词条（本版）。③ dev-ship SKILL.md §3.4、dev-execute SKILL.md 第 3 步、run-mechanics §8.3 随本批落盘——run-mechanics 删预填判词改判定要求，dev-ship 删「（合入后不可逆）」括注（本批）。④ 零改动声明：合并确认决策点单向门语义（§4.1 / §8.4 / §8 决策点表）、PR 三节模板结构（Summary / Evidence / Merge Danger）、check.sh 全部子命令、pre-push 门均不动。清单对账静态锚同批更新：蓝图头部版本行 1.55 → 1.56（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点同批翻转）（本版）。
> **v1.57 修订记录（test-\* 测试技能族治理先行——蓝图六技能条目与术语登记，2026-12-12，need 20261212-c05e / spec 20261212-f428 / 票 20261212-fd04）**：治理先行票（治理规则「先改文档再改技能」）——新增 test-\* 家族六技能构成「环境档案 → 用例生成审核 → 提测零人工验收 → 冒烟转化 → 双重回归 → 归因三分」独立测试链：测试人员独立管理、手动触发、与 dev-\* 链零串联（提测验收门与 dev-accept 的使用方/消费方视角验收互为独立新门，need D2/D6）。① 新增 §11.31–§11.36 六条目（尾追加不重排既有节号，v1.47 / v1.50 / v1.51 先例），各含触发 / 划界 / 输入 / 做什么 / 产物 / 出口 / 中断 / 禁止事项；三支柱契约入条目——存储双后端（云效 TestHub MCP 读写 + 本地 docs/test/ 兜底，不绑死云效，need D5）、状态派生不存储（A3 查证：TestHub 原生字段无状态字段、宿主工具面无用例更新原语——留存 = 在库、稳定 = 连续 N 轮 PASS（N=2 本轮拍板值）、已转化 = 冒烟脚本头注对号；轮次承载 = TestHub 测试计划每轮一个 + update_test_result 原生写路径，本地 runs 台账同构）、共享约定 store.md 整文件五份拷贝（test-case-gen 正本 + 四消费技能各一份，ADR b93a 整文件复制纪律，五份 diff 自查）。② 术语登记：测试用例库 / 环境档案 / 提测验收门 / 冒烟脚本 / 归因三分 五词条入 skills 入口册专属术语节（双语态登记规则——蓝图在盘登记命中入口的入口主册术语节；GLOSSARY 根与 assets 双份零改动）+ 入口册修订记录 v0.2。③ §7 三层块 L3 行家族计数 29 → 35（dev-\* 17、design-\* 4、setup-\* 3、arch-\* 4、test-\* 6、sdlc 1，v1.36 / v1.51 枚举同批先例）；§10.1 清单 36 → 42（35 流程 + 7 参考）加六行（行注建设中、行暂指蓝图条目锚，实现票落地后改指 SKILL.md——票 0032 / v1.51 先例）；§10.2 台账加批外行（治理先行·建设中态 + 七票实现链）。④ 规则文本同步：docs/skills.md 标题计数 36 → 42 加「测试（test-\* 套件）」节六行（暂指蓝图锚）；README 技能总数 36 → 42（36 已实现、test-\* 六技能建设中，v1.52 措辞先例）；蓝图册各册计数同批（项目主册定位行 / 入口索引行 / 模块地图行 + 主册修订记录 v0.11、skills 入口册使用者行 / 定位行 / 模块面行、adoption 入口册、maintainer-guide）；AGENTS.md 按留置决策零改动（v1.51 ③ 先例）。⑤ 清单对账静态锚同批更新：蓝图头部版本行 1.56 → 1.57（mock-tier-static-guard 版本钉 / docs-skills 标题计数 42 / README「42 个技能」、run-mechanics-gate-discipline 版本钉、codeup-projection-sync 版本钉）——红绿循环先改文档观察红再收口，红证留票 Progress。⑥ 零改动声明：check.sh 与 hooks 资产零改动（test-\* 产物落目标项目，不进本仓门禁输入面）；skills/ 与 src/ 零改动（六实现票以本版 §11.31–11.36 为唯一依据）；sdlc next-mode 路由表零改动（六技能均手动触发，dev-research / dev-release / dev-docs 同款定位）；METHOD / GLOSSARY（根 + assets 双份）零改动（测试产物目录 docs/test/ 在目标项目、非本仓产物目录，术语入入口册术语节）；§6 状态机与产物规范零改动；§8 决策点表零改动（六技能不进 dev 链流水线，无人工门行）。
> **v1.58 修订记录（test-triage 兜底台账落点登记——T7 评审阻断治理先行回写，2026-12-13，need 20261212-c05e / spec 20261212-f428 / 票 20261212-012a 修复批）**：§11.36「做什么」目①真缺陷档补两句台账口径——宿主无可用 tracker 工具时亮牌请用户手动开单凭 issue URL 补台账行继续；目标项目无 `.sdlc/` 目录（测试族独立管理不接套件门禁）时台账落 `docs/test/trackers.map`（同三字段格式），幂等查重在当前活动落点文件内按 TC 行执行、落点切换时旧落点行迁入新落点（消两落点互不查重的幂等断链）。治理顺序「先改文档再改技能」：技能文本（skills/test-triage/SKILL.md §3 同款口径 + 幂等句）随后续修复提交落盘。清单对账静态锚同批更新：蓝图头部版本行 1.57 → 1.58（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点同批翻转）。零改动声明：check.sh、hooks、src/、skills/ 其余技能、GLOSSARY、METHOD、sdlc 路由表零改动。
> **v1.59 修订记录（test-\* 测试技能族 round 1 蒸馏回写——批次翻转收口，2026-12-13，need 20261212-c05e / spec 20261212-f428 / 验收 20261213-4168 passed）**：round 1 全票交付（T1 治理 → T2 test-env → T3 test-case-gen（store.md 正本）→ T4 test-accept → T5 test-smoke（A2 环境缺失留痕）→ T6 test-regress → T7 test-triage（末份 + 五份口令闭环 + 常驻守护测试）→ T8 集成演练（A1 对照 3/3 全一致——首验通过带主体同源降级标注））后的清单现状化批次：① docs/skills.md test-\* 六行改指 SKILL.md（标题计数 42 不变、SKILL.md 链接唯一技能数 36 → 42 同批翻转）+ 节引措辞实态。② §10.1 六行行注「建设中」退役、§10.2 批外行转完成态（✅ 2026-12-13）、§7 L3 括注删。③ 蓝图册各册与 maintainer-guide 措辞实态同批（主册定位行/入口索引行/模块地图行 + 修订记录 v0.12 + 待回写漂移节已消解行、skills 入口册定位行/模块面行 + 修订记录 v0.3、adoption 入口册、maintainer-guide）。④ 静态锚同批：版本行 1.58 → 1.59 + 链接计数锚 36 → 42（mock-tier）/ run-mechanics / codeup-projection-sync——先观察红再收口。⑤ 零改动声明：§11.31–11.36 条目文本零改动（六技能与条目一致性经 round 1 各票评审与验收核销）、GLOSSARY/METHOD/check.sh/src 零改动。
> **v1.60 修订记录（fix 修复会话 worktree 隔离治理先行——dev-implement 入口建现场分叉 + dev-ship 合并后清现场 + 命名段 fix/ 行，2026-12-13，need 20261213-455d / spec 20261213-0935 / 票 20261213-a6cb）**：治理先行票（治理规则「先改文档再改技能」）——fix 票修复链现场隔离的蓝图三处修订先行落册，技能条文（dev-implement / dev-ship 两处 SKILL.md）与 wt_owner() 机械面（check.sh 生成源 assets 双态同步）随后续票以本版为唯一依据落盘。① §11.6 dev-implement 补「fix 票入口建现场分叉」段：`type: fix` 票既有入口门禁全过、票翻 in-progress 后先核对隔离现场——无现场问人（默认建议建；用户显式拒绝 → 豁免留痕走主工作区现行路径行为零变化）、有现场视为重入续办不重建（票 ready 与现场在盘失配亮牌一次按现场对齐）；建现场按分册（查重 → add → 核对在位；目录 `<fix票ID段>-fix/`、分支 `fix/<fix票ID段>`，同构）→ 物化过程档四目录（ADR 0003 裁决 1 收编，untracked 不进提交）→ 现场目录内推进（实现 / 测试 / 提交 / 全量门禁一律在现场，主工作区零改动；票状态翻转落物化副本；提交带 `[#<fix票ID段>]` 过物化 commit-msg 门）；feature 票与手动直调路径零改动（need D1）、dev-fix 出口契约零改动（本版）。② §11.8 dev-ship 补「fix 票合并单向门后清现场」收口段：合并（用户确认单向门）后收口序列加三步——同步评审报告回主工作区 reviews（ADR 0003 裁决 4 同款）→ 主工作区票置 done（落盘不提交，ADR 0003 裁决 3 同款）→ 清现场（先 `git worktree remove` 后 `git branch -d`，拒删即停问人，`-D` / `--force` 不进机械路径，末现场清完目录空则移除目录）；合并前清理意图被清理门拒绝、现场保留供返工（本版）。③ worktree 命名规则落点（4410 落地记录处，项目主册共享术语节「worktree 全生命周期约定」词条）分支段枚举补 `fix/<fix票ID段>`（fix 修复会话）段 + 4410 分册 docs/standards/worktree-lifecycle.md 命名表加 fix/ 行（同构规则与既有两段一致，FR-2）+ 主册共享术语节新词条「fix 现场」双语态登记、主册修订记录 v0.13 同批（本版）。④ 清单对账静态锚同批更新：蓝图头部版本行 1.59 → 1.60（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点同批翻转——红绿循环先改文档观察红再收口，红证留票 Progress）（本版）。⑤ 零改动声明：check.sh 与 hooks 资产零改动（wt_owner() fix 段映射与 sweep 归属识别随实现票双态落地）；skills/ 与 src/ 零改动（T2–T4 以本版为唯一依据）；GLOSSARY 根与 assets 双份零改动（共享术语登记主册共享术语节，蓝图在盘口径）；dev-fix 条目与 SKILL.md 零改动；§6 状态机与产物规范零改动；§8 决策点表零改动；ADR 0003 零修订（fix 现场是其物化机制第二个使用路径，无新裁决）（spec 实现决策 9）。
> **v1.61 修订记录（ref-implementation 增补「注释只说为什么」标准——注释域规格空白收口，2026-12-19，spec 20261219-58ed / 票 20261219-ce8b）**：实现产出把 spec/票号/ADR 编号写进代码注释（存量实锤：src/ 多处头注连排票号、累计补丁式），根因是 ref-implementation 七条标准无一涉及注释——无好注释引导、无编号引用禁令，执行体自发把流程追溯性搬进代码。① §7.1 ref-implementation 要点行追加注释标准要点：注释只说代码说不出的为什么——spec/票/ADR 编号不进代码注释，追溯链路在提交信息与流程档案（本版）。② §11.3 ref-implementation 行数规格例外放宽至 ~70 行：现 59 行贴 30–60 上限，增补第 8 条与好/差对照后约 69 行；内嵌范例是既定约束力形态，不为其精简既有范例（用户拍板 a 态，本版）。③ 技能正源 skills/ref-implementation/SKILL.md 随本版落盘：「标准」节加第 8 条「注释只说为什么」+ 范例节紧凑好/差对照（沿投机泛化条先例形态）+ 自查口令补注释自问（本批）。④ 清单对账静态锚同批更新：蓝图头部版本行 1.60 → 1.61（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点同批翻转——红绿循环先改文档观察红再收口，红证留票 Progress）（本版）。⑤ 零改动声明：check.sh 与 hooks 资产零改动；src/、bin/、scripts/ 零改动（存量票号注释清理不在本轮，spec 非目标）；docs/skills.md 清单行零改动（成员与角色一句话不变，verify-pack 名字级对账不触）；GLOSSARY/METHOD 零改动；§6 状态机与产物规范零改动；§8 决策点表零改动。
>
> **v1.62 修订记录（验收报告升格验收留存档治理先行——分档定义成文，acceptance 移出过程档，2026-12-19，spec 20261219-5832 / 票 20261219-fc7e / ADR 20261219-76b1）**：治理先行票（治理规则「先改文档再改技能」）——验收报告归置改判的定义面先行落册：acceptance 移出过程档、升格**验收留存档**（收口后该 spec 名下全部报告留盘，含重验环前轮 rejected 与历史轮，互引不悬空），收口清扫面收窄为 tickets / overviews / reviews；机械门（check.sh 残留扫描收窄）与技能序列文本（dev-accept / dev-ship / run-mechanics）随后续票 20261219-48fd 以本版为唯一依据落盘，本版不动。① 分档定义面四处改写：§5.1 原则 2 分档原则行、§5.2 目录树 acceptance/ 归置标签（【过程档】→【验收留存档】）与「过程档目录」段（清扫面收窄 + acceptance 留存档括注）、§5.7 不做清单同向条——过程档枚举收窄为（ticket、review、overview），acceptance 标注为验收留存档（归置同过程档——gitignore 化、不进提交、tracker 投影照旧——收口后留盘不随清扫删除；ADR 20261219-76b1）（本版）。② 项目主册共享术语节「过程档」「清扫」两词条同向改写（acceptance 移出枚举、清扫面收窄为 tickets / overviews / reviews）（本版）。③ skills 入口册关键决策关联「过程档 gitignore 化 + 蒸馏清扫」条目同向改写（本版）。④ docs/METHOD.md 四处（§4.1 三条总原则分档句、§4.3 不做清单同向条、§5 spec 状态表 done 行补验收报告留存例外括注、§7 validate 行残留扫描口径注记不含验收留存档）与 GLOSSARY.md 两处（acceptance 词条补验收留存档归置标注、spec.done 行补同款括注）改写；skills/setup-workspace/assets/ 的 METHOD.md 与 GLOSSARY.md 双份同批逐字一致（dual-copy-assets 整文件复制）（本版）。⑤ 清单对账静态锚同批更新：蓝图头部版本行 1.61 → 1.62（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点同批翻转——红绿循环先改文档观察红再收口，红证留票 Progress）（本版）。⑥ 零改动声明：check.sh 全部子命令与 hooks 资产零改动（残留扫描收窄随票 20261219-48fd 落盘）；dev-accept / dev-ship / dev-execute / dev-quick-implement 技能文本零改动；ADR 0003 运行面与物化清单零改动（acceptance 仍是门禁输入目录，物化清单 = 门禁输入目录全集不变）；§6 状态机与产物规范零改动；§8 决策点表零改动；tracker 投影受理面与蒸馏五路落点零改动（spec 非目标）。
> **v1.63 修订记录（dev-accept 取证纪律注记——集成级取证命令套件约束核对，2026-12-19，spec 20261219-a18b / 票 20261219-72d1）**：上轮验收（报告 20261219-c46a）残余风险 2 实录的方法论纪律化——集成级场景取证命令对顺序敏感迁移套件使用选段形态产生假红进入验收现场。① §11.9 做什么句取证枚举内补句：集成级场景取证命令出具 / 执行前，先读目标测试套件的执行约束声明（如顺序敏感迁移套件声明禁选择性执行），按套件声明语义取证——选段输出不得作场景判定依据（本版）。② dev-accept SKILL.md §3「证据形态 = 实操记录」条同语义句同批（本版）。③ 清单对账静态锚同批更新：蓝图头部版本行 1.62 → 1.63（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点随批翻转——红绿循环先改文档观察红再收口，红证与反向审计留票 Progress）（本版）。④ §7.1 ref-implementation 要点行同向补窄例外口径（守护测试注释与迁移谱系注释豁免产物编号、正文叙事仍禁编号）——spec FR-2「蓝图 §7.1 同批核对，若有同语义行同向」条款所指，先于技能文本同批落册（本版）。⑤ 零改动声明：check.sh 全部子命令、判定分级判据、介质三态规则、验收承载契约、报告模板与产物契约、passed 出口固定序列、dev-execute 派发单模板与 run-mechanics 面均不动；取证纪律不进机械门（spec 实现决策非目标）。

> **v1.64 修订记录（技能描述瘦身标准先行——description 收敛为「职责句 + 触发句」，2026-12-19，spec 20261219-51cc / 票 20261219-bcae）**：治理规则「先改文档再改技能」先行批次；42 条描述重写与机械门归票 20261219-fc6f，本版只改规格不改实物。① §12 末段写法要求改两段式——description 只写职责句 + 触发句，宽在触发词，流程与衔接归正文；软上限 150 字（评审口径）、硬上限 200 字（机械门口径）、必须单行，写法细则指向新增标准分册 docs/standards/skill-description.md（写什么 / 不写什么 / 体量 / 好——差对照四段，经编码标准索引可查）（本版）。② §13.1 第二条同口径：不写拒绝/衔接行为，由正文承载（本版）。③ §12 范文 frontmatter 的 dev-implement 描述同步为两段式新描述（spec 附录 A 逐字落盘），范文自身符合新标准（本版）。④ §10.1 sdlc 条「description 写宽」改称「触发句写宽」，示例句不动（本版）。⑤ §10.1 design-\* 套件条：何时使用写进触发句，何时会拒绝写进正文入口门禁（本版）。⑥ §11.30 arch-assess 划界条：三支划界写进正文适用性亮牌节，不进 description（本版）。⑦ §7.3 与 §10.1 参考层条：参考技能 description 只写「内部参考，不独立响应请求」身份句，被谁在何时加载不进 description，装载关系成文单点 = §7.2 引用矩阵 + 各流程技能正文装载行（本版）。⑧ 挂载标准 skill-reference-mounting 规则 1 改正文单落点——挂载只要求正文装载行 + §7.2 引用矩阵登记，description 含挂载语不再是要求，反例段同批改写；编码标准索引该分册行同步（本版）。⑨ docs/concepts.md「description 第一道网」词条「故意写得宽」同步为「触发句写得宽」（本版）。⑩ 清单对账静态锚同批更新：蓝图头部版本行 1.63 → 1.64（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点随批翻转——红绿循环先改文档观察红再收口，红证与反向审计留票 Progress）（本版）。
> **v1.65 修订记录（验收证据纪律——证据形态按介质分派 + 落盘归档内嵌 + 机械门，2026-12-19，spec 20261219-740f / 票 20261219-4c23）**：web 项目验收实录暴露场景结果证据列纯文本无截图、无法复核——「截图路径原样引用」是纯文字纪律，无落盘归档约定与内嵌要求，验收代理纯叙述可混过；CLI / API / 文档等其他介质口径分散无分派表。① §6.5 acceptance 模板证据列升级为按介质分派取材的可复核实物——Web 截图落盘归档 + 场景行内嵌 / CLI 命令输出退出码 / API 请求响应 / 文档行号 / 数据查询结果，降级替代证据同规格；证据附件归档契约 `docs/acceptance/assets/<报告ID>/`（文件名"场景-<N>-<说明>"前缀绑定场景行）、首行尾缀证据归档声明（零资产可省）、纯叙述不得判过（本版）。② §11.9 做什么句同语义升级：介质枚举补"数据 → 真实查询取结果"、场景行证据句按分派表改写；既有取证纪律句（先核套件约束声明、选段输出不作判定依据）原样保留，其静态锚不翻转（本版）。③ §5.4 validate 行补证据资产存在性校验口径：验收报告场景结果节引用归档路径（内嵌图 `](assets/…)` 或反引号包裹的完整路径 `` `docs/acceptance/assets/…` ``）时文件须在盘，缺失逐条报红，零引用合法不强制带资产（机械门随本票落 check.sh validate acceptance 分支）（本版）。④ 技能正源与联动面随本票同批落盘：dev-accept SKILL.md 介质规则条、证据形态条、模板行三处同语义；run-mechanics 混合形态浏览器走查回填句补落盘归档语义；dev-ship Evidence 节核对；主册共享术语节「使用方走查轴」词条增补归档口径（本版）。⑤ 清单对账静态锚同批更新：蓝图头部版本行 1.64 → 1.65（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点随批翻转——红绿循环先改文档观察红再收口，红证与反向审计留票 Progress）（本版）。⑥ 零改动声明：§6 状态机、§8 决策点表、验收承载契约与重验入口、docs/skills.md 清单与 42 计数（职责句不变）、frontmatter description（200 字门不触发）、test-\* 技能（spec 非目标）均零改动；asciinema 等录制文件为可选证据形态不设硬门（spec 非目标）（本版）。
> **v1.66 修订记录（回归门观测与验收归因纪律——复盘 20261219-f581 采纳项治理先行，2026-12-19，复盘治理通道，无 spec）**：「e2e 25 预存红」专题复盘的发现——25 红是 agent shell 的 node 22 造出的环境红，被同环境两边对照判成存量红放行；回归门自 2026-12-12 起连红 17 run，红窗内 13 个 PR 零个等到绿即合并；复盘 20261116-8af4 的「运行后观测义务」只落本节未落技能，26 天后同类事件复发。本版只改规格不改实物：技能条文与机械面随后续 spec 以本版为唯一依据落盘。① §11.8 dev-ship 增「PR 检查终态门与主干健康读数」条，交付链序插入同款门（采纳 C1）。② §11.17「运行后观测义务」条补落实形态——主体是执行代理的义务必须落技能步骤或机械门（采纳 C1 / K2）。③ §11.9 dev-accept 增「非绿先归因」条；出口「检查红灯」口径扩至验收场景 Then 点名的检查命令（采纳 K1）。④ §11.10 dev-retro 增「采纳项落实形态核验」条，审计基准指向提交通道判定分册（采纳 K2）。⑤ §5.4 `all` 行补运行前自检：项目声明 `engines.node` 而 node 低于下限即报错退出（采纳 C4）。⑥ 清单对账静态锚同批更新：蓝图头部版本行 1.65 → 1.66（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点随批翻转，按 commit-channel-selection「受守护文本的钉点同批翻转」口径走 [trivial]）。⑦ 零改动声明：技能正源（dev-ship / dev-accept / dev-retro / dev-execute 的 SKILL.md 与 run-mechanics）、check.sh 双态资产、CI 工作流本版零改动；平台侧必过检查（采纳 C2）与 CI 拆步防遮蔽（采纳 C3）不属本蓝图规格面，落实归仓库设置与 fix 票。
> **v1.67 修订记录（验收证据内嵌形态收紧——图片语法写死 + 机械门图片必内嵌，2026-12-19，spec 20261219-740f FR-2 / fix 票 20261219-4c9f）**：v1.65 落地后首个 Web 项目实录暴露——报告证据列只写路径文字、内嵌图 0 张，预览不出图，复核人须逐个点开路径才能看图。根因两面：纪律文本「场景行内嵌相对路径」未给出图片语法形态，验收代理读成「把路径写进行里」；机械门识别面只有内嵌图与反引号完整路径两形态，裸路径不入识别面且无「有图必内嵌」规则，路径文字连存在性都不校验。① §6.5 acceptance 模板行与 §11.9 做什么句：「场景行内嵌」写死为 Markdown 图片语法 `` ![场景-<N>](assets/<报告ID>/场景-<N>-<说明>.png) ``，路径文字（裸写 / 反引号 / Markdown 链接）不算内嵌（本版）。② §5.4 validate 行：证据资产校验收紧为三规则——引用即校验（反引号相对路径入识别面）、图片必内嵌（图片类归档资产只认内嵌图形态，扩展名不区分大小写）、有图必内嵌（归档目录含图片而场景结果节零内嵌图报红）；相对路径与裸路径形态锚定本报告归档目录，非归档的 assets 路径不入校验；零引用零资产仍合法（本版）。③ 技能正源与机械面随本票同批落盘：dev-accept 证据形态条与模板行、run-mechanics 回填句同语义；check.sh validate acceptance 分支三规则 + setup-workspace assets 副本整文件同步；行为测试用例表与静态锚同批扩展（本版）。④ 清单对账静态锚同批更新：蓝图头部版本行 1.66 → 1.67（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点随批翻转——先改文档观察红再收口，红证与反向审计留票 Progress）（本版）。⑤ 零改动声明：主册「使用方走查轴」词条、docs/skills.md 清单与计数、frontmatter description、test-\* 技能均零改动；非图片归档件（大体量响应体等）沿用反引号路径引用（本版）。补记（评审阻断修复同批登记，版本行不升——v1.51 / v1.53 / v1.54 补记先例）：§11.9 ③ 补承载分流衔接从句（环境归因红后续跑、非环境红即停照旧），随票 20261219-ddb2 评审阻断。
> **v1.68 修订记录（dev-review 实加安全轴——评审轴清单三轴，2026-12-19，spec 20261219-7aed / 票 20261219-9cd7）**：spec 0016 预留加轴机制的第一次实加轴，安全审查基线册（docs/standards/security-review.md，票 20261219-8aa6 先行落册）自此有轴承接。① §11.7 评审轴清单制条：「当前清单两条」改三条，安全轴定义行落册——判断依据 = 项目安全标准册（存在时装载，无则槽位空转、由基线册兜底）+ 安全审查基线册 + 评审 diff + 轴内机械检查清单（初始恰 gitleaks 一项；子代理逐项执行，任一所列工具不在场或执行报错视同不可用——评审报告评审形态行声明降级、轴照常出具 findings）；产出节「安全轴 findings」；回答「改动是否引入安全缺陷」（本版）。② §6.5 review 产物行、§10.1 dev-review 行、§10.2 dev-review 交付行同批三轴口径：正文固定节加「## 安全轴 findings」（节首命中面声明行——零命中「命中面：无 / 命中类别：∅」合法；阻断条目附实证核验记录：复现命令 / 探针调用 / 最小复现说明三选一，含命令与输出摘录，无核验记录的阻断 = 评审出口违规、核验不实降建议不进阻断计数）、汇总各轴计数含安全轴、评审形态行含安全轴执行形态；交付行追加安全轴演练实测注记（本版）。③ §13.1/§13.2 无 dev-review 特定条文，零改动（本版）。④ 派发/聚合/降级/加轴既有轴纪律条文零改动（「每轴恰一个独立子代理」「聚合只聚合」等措辞未动，grep 自证无写死轴数量词变动）（本版）。⑤ 清单对账静态锚同批更新：蓝图头部版本行 1.67 → 1.68（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点随批翻转——先改文档观察红再收口，红证与反向审计留票 Progress）（本版）。⑥ GLOSSARY「评审轴」词条「当前清单两条」改三条、review 产物类型行与状态机行计数措辞随批三轴口径；技能正源（dev-review SKILL.md description 三轴 + 轴表加行 + 出口核验纪律 + 报告模板）、check.sh review 必填节词表、docs/skills.md 行随本票同批落盘；双份资产按 dual-copy-assets 纪律同步随票（本版）。
> **v1.69 修订记录（dev-accept 实加安全组合走查轴——验收轴清单两轴，2026-12-19，spec 20261219-fccc / 票 20261219-f235）**：沿 spec 0016 加轴哲学在验收侧实加第二条验收轴（need 20261219-8e4b），票级安全轴（v1.68）的材料与核验义务同款平移——「两票各自合规、组合成洞」由轮级验收组合收口。① §11.9 dev-accept 条目：做什么句改每轴派发口径（验收执行按验收轴清单派发每轴恰一个隔离验收代理，使用方走查轴材料枚举句原样保留）、介质三态态①隔离优先句改两轴各恰一承载（安全组合走查轴介质面为文档与 CLI，无浏览器场景）；新增「安全组合走查轴」条——轴定义行（轴名 + 四材料：项目安全标准册（存在时装载）+ 安全审查基线册 + 覆盖本轮全部交付改动的 diff + 轴内机械检查清单（初始恰 gitleaks，不在场或执行报错节内声明降级、轴照常出具）+ 产出节「安全组合走查」+ 回答「各票改动组合后与既有代码组合的集成态是否引入安全缺陷」）、组合判定两段式程序全量 diff 直接应用（不新增类别库，基线册八面八类照用；组合链缺陷落②访问控制与授权既有形态，「组合来源各自合规」不构成豁免）、核验义务（阻断必附实证核验记录三选一，无核验记录 = 验收出口违规、核验不实降为建议或不出具、建议级免核验须引基线册类别依据）、出口映射（组合阻断 = 硬伤 → rejected 指路 dev-fix、仅建议级留痕折进残余风险归纳、零命中空节 passed 不受阻）、全量触发不设改动面条件、两形态 diff 取法（编排形态 = BASE_REF..声明承载分支；缺省形态 = 票合回点归集——最早合回提交的第一父提交为轮起点，检索不到停问人）（本版）。② §6.5 acceptance 产物行：正文固定节清单加「## 安全组合走查」节（节首命中面声明 + 轴执行形态注记 + finding 四元组 + 阻断核验记录义务），验收形态三态改每轴语义（「恰一个隔离验收代理」→「每轴恰一个隔离验收代理」，单上下文降级注记亲做两轴）（本版）。③ §13 检视：§13.1–§13.3 无 dev-accept 轴结构特定条文，零改动（description 改写沿 §13.1 既有两段式与 200 字上限合规落盘，不触发条文变更）（本版）。④ 清单对账静态锚同批更新：蓝图头部版本行 1.68 → 1.69（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点随批翻转——红绿循环先改文档观察红再收口，红证 3 红留票 Progress）（本版）。⑤ 零改动与同批同步声明：dev-review 纪律文本与 spec 20261219-7aed 落地版零 diff、dev-execute 编排技能与 spec 0013 图内阶段链零改动（run-mechanics 两处引用句随实现批翻转）；check.sh acceptance 词表与 hooks 资产零改动（词表扩展不在本票改动面）；GLOSSARY 流程术语章零改动；使用方走查轴轴表行与禁装清单措辞冻结；主册共享术语节「使用方走查轴」计数句与「混合验收形态」词条每轴口径同批同步（主册修订记录 v0.21 随批）+ skills 入口册术语节新词条「安全组合走查」（双语态登记，命中入口 = skills 入口主册术语节，GLOSSARY 零改动）（本版）。
> **v1.70 修订记录（setup-workspace 安全场景层治理先行——骨架册双份分发与场景清单规格落册，2026-12-20，need 20261219-60c6 / spec 20261220-65f5 / 票 20261220-36a9）**：安全审查基线册（v1.68 票级安全轴与 v1.69 组合走查轴的判定材料）此前只存在于套件仓库、docs/standards/ 不随包分发——目标项目安全轴「项目安全标准册（存在时装载）」槽位恒空转、轴退化为评审 diff + gitleaks 机械检查；本版把分发与裁准两层的规格落册（治理顺序「先改文档再改技能」，实现随同票落盘）。① §11.1 setup-workspace 条目增「安全场景层（决策 5）」规格细化条：双份骨架册（docs/standards/security-review.md 拷入 assets/standards/ 成第五册、首个「本仓正源 ↔ assets 拷贝」双份标准册，改动落正源、整文件复制同步，verify-pack 第四查 + 常驻逐字一致断言双守护）、决策 5 独立挂载（默认建议生成，不扩展决策 3——标准来源与场景裁准不同维）、场景适用性清单四段固定（头部覆盖声明 / 命中面清单附证据信号 / 休眠类别标记附休眠依据 / 过期信号条款）、正面证据制画像映射（类别休眠 = 该类全部适用面无任何正面信号，存疑不休眠）、同名三态（自有完整安全标准册不拷骨架不生成清单 / 同名场景清单不覆盖 / 皆无则拷骨架按画像生成）、逐仓落装（多仓工作区每入册成员子仓库逐仓画像逐仓落装）、升级语义（重跑骨架册整体替换、场景清单与自有册不动）、经「项目安全标准册（存在时装载）」槽位接入 dev-review 条文零改动、本仓不自吃狗粮（正源按三态判自有册优先零特例）（本版）。② §13.1 assets 附件条补双份标准册形态：standards/ 五册中四册为语言 starter 单源模板，security-review.md 为首个双份标准册——改动落正源、同步整文件复制、双查守护（本版）。③ 清单对账静态锚同批更新：蓝图头部版本行 1.69 → 1.70（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点随批翻转——红绿循环先改文档观察红再收口，红证留票 Progress）（本版）。④ 零改动与同批同步声明：setup-workspace 技能文本（SKILL.md / references / decisions）本版零改动——决策 5 行、scan-signals 安全面信号扩展、场景清单 assets 模板与生成行、前置校验清单扩展随票 20261220-0fbb 落盘，多仓升级接线随票 20261220-57db；主册共享术语节新词条「场景适用性清单」「休眠类别」（主册修订记录 v0.22 随批）；GLOSSARY 双份零改动（共享术语登记主册共享术语节，既有双份逐字一致断言保持绿）；骨架册 assets 拷贝、verify-pack 第四查与常驻断言随本票实现批落盘（本版）。
> **v1.71 修订记录（setup-workspace 安全场景层升级判别——骨架整体替换以场景清单在场为前提，2026-12-20，spec 20261220-65f5 / 票 20261220-57db）**：安全轴评审阻断修复（设计级）——v1.70 落册的升级语义「骨架册整体替换」与同名三态分支 1「自有册不动」对同一事实（该路径有文件）同时成立、无判别规则，字面执行会覆盖项目自有安全标准册。① §11.1 安全场景层条目「逐仓与升级」句补判别规则：升级骨架整体替换以场景清单在场为前提——场景清单与骨架册安装同原子（三态分支 3 才生成两件、分支 1 自有册态永不生成场景清单），场景清单在盘 = 同名册为套件骨架（可能旧版）→ 整体替换报告「覆盖」；场景清单不在盘的同名册一律按自有册保留（不替换，报告「保留：项目自有安全标准册优先」）；场景清单在盘而同名册不在 → 补缺拷贝报告「覆盖」；多仓逐仓同规则（逐仓场景清单 = 逐仓痕迹）。② 落选候选留档：骨架册内嵌 sdlc-managed 标记头（破坏 dual-copy 正源↔assets 逐字一致不变量，正源同标则翻转本仓不自吃狗粮语义）；内容比对 assets 正本（旧版骨架 ≠ 当前正本恒真，FR-7 v1→v2 自动替换无法达成）；.sdlc/ 哈希账面（新持久化产物 + 两级放置复杂化，零新产物方案同效）；升级交互问询（违背「已答只复述不重问」）。③ 清单对账静态锚同批更新：蓝图头部版本行 1.70 → 1.71（mock-tier-static-guard / run-mechanics-gate-discipline / codeup-projection-sync 三测试钉点随批翻转——红绿循环先改文档观察红再收口，红证 3 红留票 Progress）（本版）。④ spec「升级模式（FR-7）」实现决策句补判别句与 A5 拍板记录、技能条文（generation.md 升级语义段判别规则 + SKILL §3 升级行判别短句）、守护测试锚同步随票 20261220-57db 评审修复轮落盘（本版）。
> **v1.72 修订记录（原型链路高保真三档制治理先行——保真档位两档扩三档与原型留档复用规格落册，2026-12-20，need 20261220-db3f / spec 20261220-f517 / 票 20261220-bd6c）**：治理先行票（治理规则「先改文档再改技能」）——出样保真与复用链路的规则文档面先行落册，技能文本（dev-clarify / design-ui / dev-overview 三 SKILL.md、高保真级规格新分册、预览级分册回退档定位）随票 20261220-8268 / 20261220-93bb 以本版为唯一依据落盘。① §8 决策点表 dev-overview 出口 cell：样张 UI 分支出样次序改写——支①扩「assets 存在即引用」（need 名下留档原型与 design 产物 assets 同位同权，不要求 design 产物含「界面设计」节；design 档走 design-deliver 复述、need 档走样张节自述使用方法；原型与 spec 出入走差距清单不现场重出样），无留档原型 → 判档：有样式依赖可同源 → 就地联动 design-ui 生成高保真级样张（调用声明档位），greenfield 或依赖对齐不可用 → 亮牌降预览级走原②③支，联动降级纪律与「design-* 出口只指路不自动串联」变更范围注记不变（本版）。② §11.13 dev-clarify 条目：新增「原型调研 × design-ui 联动（出样高保真级）」条——原型驱动选中后出样决策点就地联动 design-ui（Skill 工具调用携带 need 编号与决策点范围、调用方声明档位），被拒/不可用回校准阶梯④澄清级自产并亮牌（澄清级规格与阶梯④纪律零改动）；need 定稿留档步——拍板确认的原型源码快照 + 运行说明落 docs/designs/assets/<need-id>/、路径记入 need 正文，修订重入同步修改并重走确认，未被引用按知识档保留（本版）。③ §11.22 design-ui 条目：原型纪律改档位判定（保真三档制）——联动调用方随调用声明档位，本技能按声明档位执行；高保真级规格以独立 references 分册承载、单一正源，dev-clarify / dev-overview / design-ui 三方引用之；联动形态入口扩双调用方（dev-overview 既有口径 + dev-clarify「用户等价说明」口径）；手动形态（brief 述标链）维持预览级，升高保真归下一轮候选（本版）。④ §11.26 dev-overview 条目：样张节规格句、出样次序三支句、章程改写句随①改写，预览级定位转回退档、错档禁止口径三档化（本版）。⑤ §6.5 design 行 assets 口径：assets 目录谱系扩两形态——design-id（述标定稿原型，经 design-deliver 定稿）与 need-id（澄清期原型留档：源码快照 + 运行说明，随 need 定稿落盘、不经 design-deliver）（本版）。⑥ 项目主册共享术语节：「保真档位」词条两档扩三档、「样张」词条对齐三档口径、「高保真级」词条括注补 spec 谱系、主册修订记录 v0.25 随批（澄清期登记行为 v0.24，重号检出后顺延改号）；GLOSSARY 双份 overview 词条行三档口径随批（整文件复制同步）；docs/skills.md 三技能描述行随批更新（技能总数 42 不变）；README 状态行追加三档制交付句（本版）。⑦ 清单对账静态锚同批更新：蓝图头部版本行 1.71 → 1.72（mock-tier-static-guard 静态锚随三档制口径全批翻转，run-mechanics-gate-discipline / codeup-projection-sync 版本钉翻转——红绿循环先改文档观察红再收口，红证与反向审计留票 Progress）（本版）。⑧ 零改动声明：澄清级规格（§11.13 阶梯④行与 dev-clarify/references/prototype.md）零改动（need D1，延续 spec 20261205-8685 D3）；design-deliver 条目（§11.23）与手动形态零改动；check.sh 与 hooks 资产、§6 状态机与产物规范、sdlc next-mode 路由表零改动；CLI/API 样张分支零改动（spec 20261205-8685 D7 延续）（本版）。
> **v1.73 修订记录（复盘 20261221-f6b7 采纳项落实——收口批投影记账票级映射行与发布判据轮询，2026-12-21，复盘 20261221-f6b7 / 票 20261221-3169）**：复盘三项采纳中之 2/3（采纳 1 为 AGENTS.md 门禁命令行修正，纯文档走 [trivial] 文档通道，不在本版范围）。① §11.4 dev-spec 门禁行与 §11.9 dev-accept 出口行补票级记账义务：收口批的投影记账随批须含票级 → 聚合单映射行——票无独立单也落绑定行（聚合化后票不再单独投影；票文件 gitignore 清扫先于推送时，pre-push 幽灵引用回退查账依赖该行命中。首例 = v0.8.0 发布前置补账 01089fb：三票 20261220-8268/93bb/bd6c 撞门后补行解堵）（本版）。② §11.15 dev-release 检查单第 5 步补判据形态：npm registry 类判据（如 `npm view` 返回新版本）须轮询重试至命中或超时（建议间隔 20s）——registry 传播延迟可达数分钟，单发非命中不判失败（实证：v0.8.0 发布 `npm view` 前 12 次轮询 0.7.0、第 13 次命中 0.8.0，传播约 4 分钟）（本版）。③ 清单对账静态锚同批更新：蓝图头部版本行 1.72 → 1.73（版本钉三处随批翻转——run-mechanics-gate-discipline 转义正则字面 `/版本 1\.72 · 2026-12-20/`、codeup-projection-sync 与 mock-tier-static-guard 直字面 `'版本 1.72'`；首验两轮漏检教训：转义正则躲过点号 grep、直字面命中被 head 截断，守护红两轮兜住后按用例名反查翻齐；红证留票 Progress）（本版）。④ 技能条文随票 20261221-3169 同批落盘：skills/dev-spec/SKILL.md 批准投影句与 skills/dev-accept/SKILL.md 报告投影句各补票级映射行义务句、skills/dev-release/SKILL.md §4.5 判据句补轮询重试句（本版）。
> **v1.74 修订记录（dev-overview 走查讲标化治理先行——四段讲述形态规格落册与留痕降级，2026-12-26，need 20261226-1a25 / spec 20261226-5078 / 票 20261226-49e3）**：治理先行票（治理规则「先改文档再改技能」）——走查交付形态从「文档承载 + 会话播报」翻转为「会话内一次给全的完整方案讲述（乙方讲标形态）+ 留痕降级」，规则文档面先行落册，dev-overview SKILL.md 重写、references/preview-prototype.md 语境词、design-ui / design-deliver SKILL.md 正文四处镜像载体语境词（评审 grep 实证补列——§11.22 / §11.23 改写句的技能侧镜像，归票 20261226-7726）、docs/METHOD.md 与 skills/setup-workspace/assets/METHOD.md 双份 validate 行「总览五节」句与 check.sh overview 节清单翻转（活本 + assets 双份副本，归票 20261226-7352）、守卫测试翻转随票 20261226-7726 / 20261226-7352 各自批以本版为唯一依据落盘（评审修复批补穷尽推迟面清单，评审报告 20261226-a767）。① §11.26 dev-overview 条目重写为讲述形态条目（本版）：做什么行改四段讲述合成——结论先行开场（功能一句话 + 切成几块交付，兼长度摘要，篇幅长时开场即摘要、旅程分段自然分层，不设硬上限）/ 旅程轴分端（story mapping 旅程叙事按用户旅程跨端，每段端 × 角色 × 功能 × 业务逻辑 = 用户可见行为 + 关键业务规则，不碰实现机制）/ 样张段落（只写落盘说明 + 拍板要点）/ 末尾收口（问题清单逐条拍板 + reviewed 确认请求），会话回复一次给全交付；全景矩阵内化为合成期内部找缝工具（actor × FR × 场景 × 票号）——不落盘、不作讲述正文节，指不回票 / 讲不出的段落讲述中就地标注不藏，问题清单条目 = 矩阵定位 + 缺口一句话 + 归置建议；留痕降级——docs/overviews/ 只存 frontmatter（id / spec / status / created / reviewed）+ 问题清单拍板记录 + 归置记录（一行一条带去向），讲述正文不落盘；门禁行改收口交互——一次给全交付后集中逐条拍板、用户随时提问属正常交互（解答改变 spec/票则归置落产物并更新讲述相应段）、缝隙清零 + 显式确认才置 reviewed（沉默不算）；重入三支改留痕载体——draft 读留痕（问题清单拍板记录 + 归置记录）续接收口并按变化面重讲受影响段、reviewed 补票回置 draft 重讲一遍 + 新问题清单（回置期间开工门禁照旧拦）、全覆盖留痕不动；载体语境词随讲述形态改写（节改段落、差距改问题——规格正文中的一律改写，本记录不复述退役字面）。② 样张链路语义句逐字保留：三档制规格（高保真级首选档 / 预览级回退档九要素）、出样次序三支（assets 引用 / 判档联动 / 自产兜底）、降级纪律（每支联动一次尝试不重试直落兜底）、「样张未经基线背书」标注、复核纪律（交互逐项点通 + 无运行期报错）、错档禁止口径全部保留，唯联动打开时点改为讲述交付后集中打开全部样张（不再走到样张段落就打开）（本版）。③ §8 决策点表 dev-overview 出口 cell 措辞对齐讲述语境（联动出样契约、「design-* 出口只指路不自动串联」变更范围注记、走查确认语义均不变）；§10.1 清单行与 §10.2 台账行现态描述随形态改写；§11.22 / §11.23 触发行与复述形态行语境词随改（本版）。④ 项目主册共享术语节：「总览（overview）」「走查」词条改写讲述口径、新词条「讲述」登记（双语态——共享术语登记主册共享术语节，主册修订记录 v0.27 随批）；GLOSSARY 双份 overview 词条行讲述口径随批（整文件复制同步）；docs/skills.md dev-overview 行讲述形态描述（技能总数 42 不变）；README grep 实证无残留零改动（本版）。⑤ 守卫测试同批翻转：蓝图头部版本行 1.73 → 1.74（mock-tier-static-guard 版本钉与语境锚翻转 / run-mechanics-gate-discipline / codeup-projection-sync 版本钉翻转）、五节残留同步面负向锚落盘（overview-pitch-static-guard 新测试——读取面经 grep 实证圈定，退役词在同步面文件规格读取面零命中；红绿循环先改文本观察红再收口，红证与反向审计留票 Progress）（本版）。⑥ 零改动声明：开工门禁与状态机零改动——overview_gate、§6.1 状态机表（draft / reviewed 合法态与回置边）、名下关系、claim 取号均不动；dev-clarify SKILL.md 与 references/prototype.md 零改动；design-ui / design-deliver 条目联动契约零改动（仅触发行语境词——正文四处镜像语境词推迟面见本行开头推迟句，归票 20261226-7726）；dev-plan 出口衔接语义零改动（免点名链式进入、单票豁免照旧）；METHOD validate 命令行含「总览五节」字样（docs/ + assets 双份在盘——落盘时「无总览口径行」断言经评审 grep 证伪修正，翻转随票 20261226-7352 节清单变更同批双份同步）；CLI / API 样张分支零改动（need D7 延续）（本版）。
> **v1.75 修订记录（features 布局契约活规格段改述批——评审修复，2026-12-27，spec 20261227-9c0f / 票 20261227-0f4e）**：R2 治理链首环文档批（c74a675）之后的三轴评审修复批，把实现批未覆盖的蓝图活规格段全部改述到 features 契约（修订记录历史块不动）。① §5.2 目录总览树改述 features 布局（features/<needId>-<slug>/ 一需求一文件夹 + 文件名模式表括注 + research 独立调研分裂 + retros/adr/sessions/standards 横切 + legacy 归置），§5.2 过程档目录段改述为需求文件夹内过程档归置；② §5.4 publish 行受理面识别基础改述为需求文件夹成员资格（语义不变，validate 行证据归档示例路径随改）；③ §5.6 命名与杂项改述文件名去 ID 化模式表（引 METHOD §4.2）；④ §6.5 acceptance/design 行证据归档与 assets 谱系落点改述需求文件夹 assets/；⑤ §10.1 清单三行落点改述（design-deliver 原型落需求文件夹 assets/、arch-review / arch-assess 报告为 arch- 前缀独立审查档）+ §10.2 三条历史行内旧路径摘除（票号留痕不动）；⑥ §11.1 生成步「九个产物目录懒创建」改述（setup 只建 .sdlc/ 与 docs/、需求文件夹 claim 即建）；⑦ §11.4 / §11.13 / §11.14 谱系前缀句全部改述为需求文件夹成员资格（调研报告落需求文件夹 research-<NN>-<slug>.md，独立调研留顶层 research/）；⑧ §11.5 / §11.6 / §11.8 / §11.9 / §11.10 / §11.17 / §11.18 / §11.19 / §11.22 / §11.23 / §11.24 / §11.26 / §11.29 / §11.30 / §11.32 / §12 范文 / §14 L4 行落点句逐一改述（docs/tickets / reviews / acceptance / overviews / needs / specs / designs 旧路径零残留——修订记录历史行除外）；⑨ arch- 独立审查档四处（GLOSSARY 双份 / 主册架构审查词条 / skill-description 好例 / 本册 §10.1·§11.29·§11.30）一致标注「落点待拍板」（spec 拍板项：arch 报告落点——不发明 spec 未拍板的新落点，落点与 gitignore 适配归门禁/技能层票）；⑩ 守护锚同批翻转：版本钉三处（mock-tier-static-guard / run-mechanics-gate-discipline 转义正则 / codeup-projection-sync）1.74 → 1.75、overview-pitch §11.26 留痕降级锚、mock-tier §6.5 assets 谱系锚、research-linkage 六断言读取面拆分（蓝图面改新锚、技能面旧锚保留至技能层票翻转——守卫文本再变同批改锚约定的过渡钉法）；⑪ 历史段不动：修订记录旧行、已消解标记、历史标本引文零回改。（本版）
> **v1.76 修订记录（arch 审查报告落点拍板落地，2026-12-27，spec 20261227-9c0f 拍板补遗 / 票 20261227-0f4e 评审修复第三笔）**：主会话按 dev-spec 纪律对 v1.75 留待拍板项补拍板——arch 独立审查档（无 need 谱系）落顶层横切目录 `docs/arch/`（候选复用旧 reviews/ 被实现决策 8 / FR-6「旧谱系目录清空移除」否决；docs/arch/ 与 §11.29 / §11.30 A3 报告形态及「过程档归置同 review」既有口径相容、非五类流程产物零门禁影响；spec 实现决策 2 与备注登记随批扩展）。① v1.75 一致标注「落点待拍板」的六处翻转为落点表述「落顶层横切目录 docs/arch/」（METHOD 双份 / GLOSSARY 双份 / 主册架构审查词条 / skill-description 好例 / 本册 §10.1 两行 / §11.29 / §11.30）；② METHOD §4.1 目录树与顶层终态枚举、本册 §5.2 目录树横切位补 arch/，AGENTS.md / getting-started / 主册 docs 行三处横切枚举随批同值（拍板落地一致性）；③ 头部版本行 1.75 → 1.76（版本钉三处随批翻转——mock-tier-static-guard / run-mechanics-gate-discipline 转义正则 / codeup-projection-sync）；④ 存量 3 份 docs/reviews/arch-*.md 归位随迁移批（票 be7a 面），gitignore / 门禁适配随技能层票。（本版）
>
> **v1.77 修订记录（L4 规则 B 探测面单 glob 口径改述，2026-12-27，spec 20261227-9c0f / 票 20261227-2ad6 评审修复 + 重验 fix 票 20261227-05d2 对齐实物同批）**：hooks 层实现随票 20261227-2ad6 落地规则 B 探测面适配，探测面随收缩批收敛为需求文件夹文件模式单 glob（`any_inprogress` 只扫 `docs/features/*/ticket-*.md`——拦截面收窄但契约闭合：合法在办工单必落需求文件夹 ticket-*.md、必命中单 glob；老路径残留工单非门禁合法状态，无放行缺口），本文档落点句对齐实物——§14 L4 行规则 B 判据为「需求文件夹内无 `in-progress` 工单」（括注：探测面收敛为需求文件夹文件模式 glob），标准轴评审阻断核销；头部版本行 1.76 → 1.77（版本钉三处随批翻转——mock-tier-static-guard / run-mechanics-gate-discipline 转义正则 / codeup-projection-sync）。（本版）

> **用法**：在新会话中实现某个技能时，将本文档（至少 §2–§8 通用规范、目标技能的规格节、§12 文风基准）作为输入提供给 AI。实现过程中发现设计缺陷：**先改本文档，再改技能**，保证文档与实物不漂移。

## 1. 背景与目标

- **目标**：一套完全自有的、贯穿软件开发生命周期的技能集，供"个人 + AI 协作开发"使用。
- **核心痛点**：现有技能（Matt Pocock 套件）是指令式的，写了规矩但没有检查，容易被绕过。本套件的第一设计目标是**门禁不可绕**。
- **已拍板的三个决策**：① 完全自建，不包装现有技能；② 场景为人机协作（非团队流程）；③ 规范强度为门禁式（每阶段有检查清单，不过门不进下一阶段）。
- 规范放文档（docs/METHOD.md），项目 AGENTS.md 只做引用；一个 setup-workspace 技能负责初始化工作区。
- 流程拓扑 = **脊柱**（单次变更的门禁流水线）+ **V 模型右臂**（集成验收）+ **前端循环**（MVP 分轮迭代）。

## 2. 核心设计原则

1. **能机械检查的绝不只写成指令**。校验逻辑下沉到 `.sdlc/check.sh`，git hook 和技能用同一套判断；技能只保留判断性行为（怎么做、拒绝时怎么指路）。
2. **状态在盘上，不在对话里**。一切流程状态由产物 frontmatter 表达，会话可随时中断续接。
3. **以落盘产物为接口**。技能之间通过文件衔接，不通过对话记忆。
4. **默认串联、决策必问、门禁即停**（详见 §8）。
5. **讨论自由、产物收敛**。过程方法论可选（§9），输出文档格式固定（§6）。
6. **三层分工**：技能=行为，参考=标准（什么是好），脚本=判断逻辑。
7. **盘上主本、tracker 投影**。docs/ 永远是真相源，GitHub/云效 Codeup 只是发布目标，单向发布不回读。

## 3. 反绕过：四层防御

| 层 | 机制 | 拦住谁 |
|---|---|---|
| L1 常驻指令 | AGENTS.md 哨兵块（§5.3），任何会话一进仓库就可见 | 忘了调技能的 agent 会话 |
| L2 技能入口 | 每个流程技能开头调 check.sh 校验上游产物，不满足即拒绝并指路 | 想跳步的调用 |
| L3 机械层 | git hooks（commit-msg / pre-push）跑 check.sh | 一切入库提交，含人在终端手敲 |
| L4 可选增强 | ZCode PreToolUse hook（`.sdlc/hooks/l4-guard.sh`）：拦截含 `--no-verify` 的命令、无在办工单时的源码编辑 | 明知故犯的绕过（批 3 已落地 2026-10-28，契约见 §14） |

配套设计：

- **豁免通道**：typo、纯文档改动走 `[trivial]` 标记豁免，每次豁免留痕（commit message），dev-retro 审计豁免是否被滥用。
- **门禁分级**：commit 时只查轻量项（message 带 `[#NNNN]` 且工单状态合法，或带 `[trivial]`）；merge/push 前才查重项（分支上所有 implemented 工单都有 approved 评审）。
- **诚实的边界**：`--no-verify` 后门由 L4 封堵，靠 retro 审计兜底。

## 4. 流程拓扑

### 4.1 脊柱：七阶段

问题定义（clarify）→ 调研（research）→ 设计（spec / design / prototype）→ 规划（plan）→ 实现与质量（implement / review）→ 交付（ship / release）→ 反馈沉淀（fix / retro / docs）。

### 4.2 V 模型：右臂补集成验证

| V 左臂（分解） | V 右臂（验证） | 载体 |
|---|---|---|
| need 业务需求 | 业务成功标准核销 | dev-accept 验收报告 |
| spec 功能规格 | 跨工单集成场景 | spec 验收场景 → dev-accept |
| design 技术方案 | seam / 模块边界测试 | design 定义 seam，implement 遵守 |
| ticket 工单 | 单元 / 接口测试 | dev-implement 红绿循环 |

- **FR-N 需求编号贯穿全程**：need 里系统需求编号 FR-1、FR-2…；spec 验收场景必须标注覆盖哪个 FR；dev-accept 逐条核销。任何 FR 没有被验收场景覆盖，`check.sh validate` 报孤儿。
- **spec 固定含"验收场景"节**，每条带验证层级：`[FR-N | 工单级]`（dev-plan 时映射进具体工单）或 `[FR-N | 集成级]`（拆不进单票、必须集成后验证的场景——dev-accept 的运行清单）。集成风险在规划时显式化。
- **工单生命周期归 dev-ship，spec 生命周期归 dev-accept**：ship 只推 ticket → done；spec → done 由 accept 验收通过后推进。
- 结构性预防保留：dev-plan 的 tracer-bullet 垂直切片（每票切穿全部层）本身防集成病，dev-accept 是第二道保险。

### 4.3 循环模型：MVP 分轮

- need 模板固定含**"假设与风险"**节：模糊需求变成显式假设清单，按"错了代价 × 不确定度"排序。
- spec frontmatter 带 `round: N`：同一 need 可有多张 spec，round 1 覆盖风险最大的最小范围（MVP）。分轮决策在 dev-spec 与用户一起做，依据是风险表。
- dev-accept 的出口即回转点：验收报告固定含"假设验证结果 / 残余风险 / 下一轮建议"。
- **退出条件机械化**：need 终态 `fulfilled`，由 dev-accept 在"成功标准全部核销 + 无未接受风险"时推进，或由纯调研支经用户通读拍板记账置位（手动形态 dev-research 出口、就地联动形态 dev-clarify 出口，不经 spec）。`/sdlc` 总览显示循环状态（如"need 0003：round 1 已验收，2 条残余风险 → 建议开 round 2"）。

## 5. 工作区规范（占用文件与目录）

### 5.1 三条总原则

1. **机器物与人文物分家**：`.sdlc/` 放流程基础设施，`docs/` 放流程产物，互不越界。
2. **流程产物分档归置**：知识档（need、spec、design、adr、research、standards）进库永久留存；过程档（ticket、review、overview）过程中盘上存在、被 `.gitignore` 排除、不进任何提交，验收通过后随蒸馏清扫删除；acceptance（验收报告）为验收留存档——归置同过程档（被 `.gitignore` 排除、不进任何提交、tracker 投影照旧），收口后该 spec 名下全部报告留盘、不随清扫删除（ADR 20261219-76b1）——审计链主承载为 tracker 投影与源码提交 `[#NNNN]` 引用。
3. **可升级、不覆盖**：setup-workspace 幂等重跑；"整体覆盖"还是"只补缺失"按 §5.2 所有权表严格执行。

### 5.2 目录总览与所有权

```
<repo>/
├── .sdlc/                      # 流程基础设施
│   ├── check.sh                # 门禁脚本（子命令见 5.4）
│   ├── config.sh               # 本仓库配置（tracker、检查命令、CODE_DIRS）
│   ├── hooks/                  # 平台层拦截 hook（l4-guard.sh，L4 载体判定脚本）
│   └── trackers/               # tracker 适配器（local/github/gitlab/codeup.sh，可扩展）
├── docs/
│   ├── METHOD.md               # 方法论全文（setup 生成与升级）
│   ├── features/<needId>-<slug>/   # 需求谱系产物：一需求一文件夹，文件平铺去 ID 化
│   │                           # （need.md / spec-r<N>.md / design-<slug>.md / ticket-<NN>-<slug>.md /
│   │                           #   review-<NN>.md / overview-<NN>.md / acceptance-r<N>.md /
│   │                           #   research-<NN>-<slug>.md / assets/；无谱系存量归 features/legacy/）
│   ├── research/               # 独立调研（挂 need 谱系的调研落需求文件夹）
│   ├── retros/ adr/ sessions/ standards/ arch/   # 横切产物（跨需求周期产物；arch/ 收 arch- 独立审查档）与编码标准分册
│   ├── migrations/             # 迁移对账清单（轻产物，不进 check.sh 门禁）
│   ├── blueprints/             # 项目蓝图集：项目主册 + 全局册 + 模块册（轻产物，不进 check.sh 门禁）
│   └── adr/                    # 架构决策记录（横切）
├── AGENTS.md                   # 追加 sdlc 哨兵块
├── GLOSSARY.md                 # 术语表：setup 首建"流程术语与状态"章，项目术语持续增长
├── CODING_STANDARDS.md         # 编码标准索引 + 兜底基线（索引指向 docs/standards/）
└── CHANGELOG.md                # 懒创建，仅需要发布流程的项目
```

`.git/hooks/commit-msg`、`pre-push`：setup 安装的一行转发脚本（`.sdlc/check.sh commit-msg` 等），不进版本库；换机器克隆后重跑 `/setup-workspace` 即恢复。轻门禁挂 commit-msg 而非 pre-commit——git 在 commit-msg 时点才写入 commit message，pre-commit 时消息尚不存在，机械校验无从谈起。L4 的平台侧接线与其同类：setup 在命中 ZCode 适配器时把 PreToolUse hooks 块合并进工作区 `<repo>/.zcode/config.json`（`enabled: true` 必需；hooks 块归 setup，文件其余内容归用户），机器侧接线不进版本库，判定逻辑全在版本化的 `.sdlc/hooks/l4-guard.sh` 里。

**目录懒创建**：setup 只建 `.sdlc/` 和 `docs/`；需求文件夹 `docs/features/<needId>-<slug>/` 由取号时创建并落 `need.md` 占位（claim need 即建文件夹），横切目录由首个产物落盘时创建，不留 `.gitkeep`。

`docs/retros/`、`docs/migrations/` 与 `docs/blueprints/` 是非门禁产物目录：复盘报告由 dev-retro 落盘（§11.10），迁移对账清单由 setup-migrate 落盘（§11.19），项目蓝图集由 dev-blueprint 落盘（§11.25），`validate` / `phase` / `publish` 均不受理，符合 §5.7"门禁只管有真实代价的事"；审计链价值靠版本库留痕，不靠门禁。

**过程档归置（需求文件夹内）**：过程档（ticket / review / overview）落需求文件夹 `docs/features/<needId>-<slug>/`（`ticket-<NN>-<slug>.md` / `review-<NN>.md` / `overview-<NN>.md`），自创建起被 `.gitignore` 排除、不进任何提交，过程中盘上存在、门禁照常（状态在盘上不在 git 里），验收通过后随蒸馏清扫删除；`acceptance-r<N>.md` 为**验收留存档**——归置同过程档（同在需求文件夹，`.gitignore` 排除、不进任何提交、门禁照常），收口后该 spec 名下全部报告留盘、不随清扫删除（ADR 0002 的 gitignore 化沿用 + ADR 20261219-76b1 留存改判）；审计链主承载为 tracker 投影与源码提交 `[#NNNN]` 引用。清扫删除**按盘上路径执行、不依赖 git 跟踪状态**——过程档 gitignore 化后为 untracked，git 感知的删除（`git rm` / 按 `git ls-files` 枚举）对 untracked 文件无效（复盘 20261116-dcc7：口径缺失期 14 份 done 票过程档漏删在盘，已补清扫留痕）。

| 路径 | 首次创建 | 日常写入者 | setup-workspace 重跑时 |
|---|---|---|---|
| `.sdlc/check.sh` | setup | 仅 setup | **可整体覆盖**（纯逻辑） |
| `.sdlc/hooks/*` | setup | 仅 setup | 可整体覆盖（纯逻辑） |
| `.sdlc/trackers/*` | setup | 仅 setup | 可整体覆盖；已有自定义适配器不删 |
| `.sdlc/config.sh` | setup | **用户** | 仅缺失时生成模板，**绝不覆盖** |
| `docs/METHOD.md` | setup | 仅 setup | 可整体覆盖 |
| AGENTS.md 的 sdlc 块 | setup | 仅 setup | 只替换哨兵标记之间的内容 |
| GLOSSARY.md | setup（首建"流程术语与状态"章） | 对应技能与用户（项目术语） | 只补流程章，项目术语不动 |
| CODING_STANDARDS.md | setup（索引 + 兜底基线） | 用户与 dev-review | 已有内容不动 |
| docs/standards/* | setup 导入（§11.1 决策 3：标准来源） | 用户 | 同名文件不覆盖，只增不删 |
| CHANGELOG.md | 首个产物时 | 对应技能与用户 | 只补缺失骨架 |
| `docs/migrations/*` | 首个产物时 | setup-migrate | 不触碰已有文件（轻产物，不进 check.sh 门禁） |
| `docs/blueprints/*` | 首个产物时 | dev-blueprint（轮次回写含 dev-accept 蒸馏第五路）；检测会话仅写主册「待回写漂移」标记行区的标记行（元数据，§11.25） | 不触碰已有文件（轻产物，不进 check.sh 门禁；多入口时含 `<entry-slug>/` 入口子目录） |
| `docs/` 产物目录 | 首个产物时 | 对应技能 | 不触碰已有文件 |
| `.git/hooks/*` | setup | — | 幂等重装 |
| `src/` 及一切其他文件 | — | — | **永不触碰** |

### 5.3 AGENTS.md 哨兵块（L1 常驻指令）

```markdown
<!-- sdlc:begin 由 setup-workspace 管理，勿在此块内手改 -->
## 开发流程（强制，不可协商）
完整规则见 docs/METHOD.md，术语与状态定义见 GLOSSARY.md。
- 改动源码前必须存在 status: approved 的 spec 与对应工单；小修走 [trivial] 豁免（retro 审计）。
- 提交必须通过 .sdlc/check.sh；禁止 --no-verify。
- 评审标准轴依据 CODING_STANDARDS.md 及其索引的 docs/standards/ 文件。
- 不确定当前阶段就运行 /sdlc，不要凭记忆推进。
<!-- sdlc:end -->
```

块外永远是用户的；AGENTS.md 不存在时创建。

### 5.4 check.sh 子命令（8 个）

| 子命令 | 干什么 | 被谁调用 |
|---|---|---|
| `phase` | 扫全部产物 frontmatter，输出全库状态总览（含轮次与风险状态） | /sdlc、人 |
| `frontier` | 列出阻塞已清、可开工的工单 | dev-implement 入口 |
| `ticket NNNN` | 入口校验：工单 ready（或 in-progress 重入续接）、阻塞已清、spec approved | dev-implement 入口 |
| `all` | 全量 lint / typecheck / test（按 config.sh，经 `RUN_PREFIX` 包裹执行以适配 docker / 版本管理器）；仓库没定义任何检查命令时输出响亮警告并视为发现（exit 0），不静默跳过；运行前自检（v1.66）：项目 `package.json` 声明 `engines.node` 且 `node --version` 低于其下限时报错退出并给处置命令，不静默换运行时 | dev-implement 出口、dev-ship、dev-accept |
| `validate <file>` | 模板完整性校验：必填节齐全、frontmatter 合法、FR 编号规范、验收场景可追溯（无孤儿 FR）、工单依赖无环；验收报告另校验证据资产（v1.65 存在性校验，v1.67 收紧为三规则）——引用即校验：场景结果节引用归档路径（内嵌图 `` ![…](assets/…) `` 或反引号包裹的路径 `` `assets/…` ``、`` `docs/features/<needId>-<slug>/assets/…` ``）时文件须在盘，缺失逐条报红；图片必内嵌：图片类归档资产（png / jpg / jpeg / gif / webp / svg，扩展名不区分大小写）只认内嵌图形态，裸写 / 反引号 / Markdown 链接的图片路径报红；有图必内嵌：归档目录含图片而场景结果节零内嵌图报红；相对路径与裸路径形态只认本报告归档目录 `` assets/<报告ID>/ ``，构建输出、design 原型等非归档的 assets 路径不入校验；零引用零资产合法不强制带资产 | 各产物技能的出口门禁 |
| `commit-msg` | 轻门禁：message 带 `[#NNNN]` 且工单状态合法（in-progress/implemented），或带 `[trivial]`；Merge/Revert 信息头机械放行（合并/回退无工单可挂）；挂载于 git commit-msg hook | git hook |
| `pre-push` | 重门禁：分支上所有 implemented 工单都被某张 approved 评审覆盖（review 的 `tickets: []` 声明覆盖面） | git hook |
| `publish <file>` | 投影按 METHOD「投影约定」三级判定树执行（会话检测到 Codeup MCP 工具 → MCP 路径零 REST 配置；未检测到 → REST 适配器路径；路径失败 → 警告跳过 exit 0 不阻断）；三腿统一聚合口径受理面（v1.45；识别基础自 features 布局起为需求文件夹成员资格，v1.75）：need 建聚合单（Codeup 需求单 category=Req / GitHub-GitLab issue）、需求文件夹内 spec/design/research 与横切 adr 挂聚合单评论、需求文件夹内评审/验收/总览经 spec 名义归属定位链挂聚合单评论（仅 GitHub/GitLab 腿，Codeup 过程档不入云效）、票与无 need 谱系独立知识档（顶层 `research/`、横切 retros 等）跳过（票审计留痕 = commit 引用）；时间线不可变（演进一律追加评论）；产物终态同步关闭投影对象且触发面仅 need 形态（github/gitlab completed/not_planned，codeup 已完成 100014 / 已取消 141230）；适配器未安装（缺对应文件）或投影/关闭失败（CLI 缺失/未认证/API 报错/坐标配置缺失/定位链缺环）时明确警告并跳过（exit 0）——产物在盘上已是真相源 | 各技能落盘后 |

### 5.5 config.sh

setup 时按项目类型探测预填，留空的项跳过；用户可改，重跑 setup 绝不覆盖：

```sh
# 流程配置
TRACKER=local        # local | github | gitlab | codeup（可扩展：新增 .sdlc/trackers/xxx.sh 即可）
TRACKER_REPO=""      # github: owner/repo；gitlab: group/project；codeup: 组织/仓库标识
BASE_REF=main        # pre-push 计算 merge-base 的基准分支

# 运行环境（setup 探测预填；all 的检查命令经 RUN_PREFIX 包裹执行）
RUN_ENV=local        # local | docker
RUN_PREFIX=""        # 例：docker "docker compose run --rm app"；版本管理 "mise exec --"
PKG_MGR=""           # npm | pnpm | yarn | pip | poetry | uv | cargo | go | maven …
CODE_DIRS=""         # 源码目录探测结果，空格分隔（L4 hook 规则 B 的作用域：留空则"无在办工单不得改源码"不生效；docs/ 与 .sdlc/ 永不列入），按仓库实际布局填，不做 src/ 假定

# 检查命令（包装仓库自己的命令）
CHECK_LINT="npm run lint"
CHECK_TYPE="npm run typecheck"
CHECK_TEST="npm run test"
```

**盘上主本、tracker 投影**：check.sh 的门禁读的是产物 frontmatter，所以 docs/ 永远是真相源；tracker 只是发布目标，单向发布不回读。

### 5.6 命名与杂项规则

- 产物落需求文件夹 `docs/features/<needId>-<slug>/`，文件名只表类型与轮次、去 ID 化（模式表与归属判断规则见 METHOD §4.2：`need.md` / `spec-r<N>.md` / `design-<slug>.md` / `ticket-<NN>-<slug>.md` / `review-<NN>.md` / `overview-<NN>.md` / `acceptance-r<N>.md` / `research-<NN>-<slug>.md`，多轮一律 `-r<N>` 短后缀；谱系权威记录是产物 frontmatter 的父引用字段）；slug 一律 ASCII 小写短横线（中文标题放正文 H1，slug 用英文词，无合适英文时用拼音）。
- 正文引用其他产物必须带类型限定（"spec 0003"、"ticket 0007"、"ADR 0002"）；裸编号只允许出现在 frontmatter 字段里。
- commit message 首行带 `[#NNNN]`（多工单 `[#7][#8]` 格式，按四位编号写）；豁免标记 `[trivial]`。
- 日期只记 `created` 和状态变更日（如 `approved`），不搞修订历史——那是 git 的事。
- 分支名不做硬门禁，只约定 `feat/<slug>` / `fix/<slug>`。

### 5.7 明确的"不做"

- 不设 `.scratch/` 草稿区：草稿就是 `status: draft` 的正式产物，杜绝第二真相源。
- 不把知识档目录写进 .gitignore：过程档（ticket / review / overview）自创建起被 .gitignore 排除、验收后随蒸馏清扫删除，验收报告（acceptance）为验收留存档——同样被 .gitignore 排除、收口后留盘不随清扫删除（ADR 0002 gitignore 化沿用、ADR 20261219-76b1 留存改判）——审计链主承载为 tracker 投影与源码提交 `[#NNNN]` 引用。
- METHOD.md 不放产物模板：模板内嵌在写产物的技能里（执行者持有模板），METHOD.md 只写规则、状态机、目录规范，避免两处模板漂移。
- 门禁只管有真实代价的事：分支名等约定不进 check.sh。

## 6. 产物规范（固定格式）

### 6.1 frontmatter 与状态机总表（check.sh 解析依据，全流程单一真相）

| 产物 | frontmatter 字段 | 状态机（箭头上是推进者） |
|---|---|---|
| need | `id` `status` | draft →confirmed（dev-clarify）→fulfilled（dev-accept，末轮通过且成功标准核销、无未接受风险；或纯调研支经用户通读拍板记账置位——手动形态 dev-research 出口、就地联动形态 dev-clarify 出口）；逆向产物落盘即 reconstructed（setup-reconstruct / setup-migrate，不进正向待办流） |
| spec | `id` `status` `need?` `round` | draft →approved（dev-spec，须用户批准）→done（dev-accept 验收通过，且名下过程档已清扫）；逆向产物落盘即 reconstructed（setup-reconstruct / setup-migrate，不进正向待办流） |
| design | `id` `spec?` `need?` `status` | draft →analyzed（dev-design，分析走查批准）→approved（dev-design / design-deliver）；design-deliver 简单 spec 自 draft 直达 approved；analyzed 必有 `need`、approved 必有 `spec`、draft 两者至少其一（v1.42） |
| ticket | `id` `type: feature\|fix` `spec` `blocked-by: []` `repos?` `status` | ready（dev-plan）→in-progress / implemented（dev-implement）→done（dev-ship 合并后） |
| overview | `id` `spec` `status` | draft →reviewed（dev-overview，须用户显式确认）；reviewed →draft（dev-overview，补票回置，不需显式确认，v1.31） |
| review | `id` `tickets: []` `branch` `status` | draft →approved | blocked（dev-review；approved = 各轴阻断项清零，blocked = 设计级阻断出口，修复后复审，v1.26） |
| acceptance | `id` `spec` `round` `status` | draft →passed \| rejected（dev-accept） |
| adr | `id` `status` | accepted →superseded（被新 ADR 取代时） |
| research | `id` | 无状态，纯参考资料 |

> 列表字段（`blocked-by`、`repos`、`tickets`）必须单行书写：`[]` 或 `[0006, 0008]`；多行列表不予解析，`validate` 报错。

### 6.2 need 模板（固定；方法论不同，落盘同构）

```markdown
---
id: 0003
status: draft
created: <date>
---
# <标题>

## 背景与业务目标          ← 业务需求层
## 干系人与用户            ← 用户需求层：谁、要完成什么、成功标准
## 系统能力需求            ← 系统需求层：FR-1、FR-2…
## 场景                    ← 用例走查落这里（Given/When/Then）
## 假设与风险              ← 循环模型的分轮依据，按代价×不确定度排序
## 范围与非目标
## 开放问题                ← 清零才准进 dev-spec（出口门禁）
```

### 6.3 spec 模板（固定）

```markdown
---
id: 0001
status: draft
need: 0003          # 可选
round: 1
created: <date>
---
# <标题>

## 问题陈述             ← 用户视角的问题
## 方案                 ← 用户视角的解决方案
## 用户故事             ← 编号长列表："作为<角色>，我想要<功能>，以便<收益>"
## 实现决策             ← 模块/接口/schema/API 契约；不含具体文件路径与代码。
                         原型产出的关键片段（状态机、schema、类型形状）可内嵌并注明来源
## 测试决策             ← seam 清单；既有同类测试作为先例
## 验收场景
- [FR-1 | 工单级] Given … When … Then …
- [FR-3 | 集成级] Given … When … Then …   ← dev-accept 的运行清单
## 非目标
## 备注
```

### 6.4 ticket 模板（固定；dev-plan / dev-fix 产出、dev-implement 增补）

```markdown
---
id: 0007
type: feature
spec: 0001
status: ready
blocked-by: []
repos: []           # 可选；跨仓工单填成员仓库目录名，如 [frontend, backend]（.sdlc/members.list）
created: <date>
---
# 0007: <标题>

**做什么：** 端到端行为（用户视角），非分层实现清单

**验收标准：**
- [ ] <可验证的条目，勾选时须有证据（哪个测试/什么输出）>

**Blocked by：** 无 | 编号列表

## Progress
（实现过程中追加：做到哪步 / 下一个动作 / 卡在哪，三行以内）
```

### 6.5 review / acceptance / design / adr 模板要点

- review：frontmatter 见 6.1；正文固定 `## 标准轴 findings`、`## Spec 轴 findings`、`## 安全轴 findings`（每条：文件:行 + 怎么改 + 为什么 + 阻断/建议分级；安全轴节首行为命中面声明——有命中形如「命中面：<面清单> / 命中类别：<类别清单>」、零命中形如「命中面：无 / 命中类别：∅」，阻断条目附实证核验记录：复现命令 / 探针调用 / 最小复现说明三选一，含命令与输出摘录；判定材料 = docs/standards/security-review.md，v1.68）、`## 汇总`（各轴阻断数 + 评审形态：每轴独立子代理（并行 / 串行）| 单上下文逐轴降级，含安全轴执行形态——并行 / 串行 / 降级声明）。分轴独立报告，不合并重排；加轴时正文随清单加对应 findings 节（v1.24）。
- acceptance：正文固定 `## 场景结果`（首行验收形态声明，尾缀验收承载段：承载 = <合并候选（运行分支 / 当前待合并分支）> | <BASE_REF>，重验报告再缀"重验 = 第 N 轮（前轮报告 <ID>）"；再尾缀证据归档声明：证据归档 = `docs/features/<needId>-<slug>/assets/<报告ID>`（零资产可省）；形态三态：<每轴恰一个隔离验收代理> | <混合（隔离验收代理 + 主会话浏览器走查）> | <单上下文降级（亲做两轴）>；逐条：场景/FR/证据（按介质分派取材、证据 = 可复核实物，纯叙述不得判过——Web 界面场景：每条 ≥1 张关键态截图落盘需求文件夹 assets/<报告ID>/（文件名"场景-<N>-<说明>"前缀绑定该场景行）+ 场景行内嵌相对路径（内嵌 = Markdown 图片语法 `` ![场景-<N>](assets/<报告ID>/场景-<N>-<说明>.png) ``；路径文字——裸写 / 反引号 / Markdown 链接——不算内嵌，预览不出图，机械门报红）+ 操作序列；CLI 场景：命令与 stdout/stderr 原样引用 + 退出码，长输出注明截取范围；API/库场景：请求与响应原样引用（状态码 / 返回值），大体量响应体落盘归档并引用；文档场景：打开阅读 + 关键原文"路径:行号"引用；数据场景：查询语句与结果原样引用；降级替代证据（启动服务 + 脚本 + 截图）同规格落盘归档）/分级（硬伤|瑕疵|—）/结论；混合形态下主会话浏览器场景行不带【降级】声明、【降级】声明只用于确无可用原语的态 ③ 降级行、无述标行注明"无述标"）、`## 安全组合走查`（节首行命中面声明——零命中形如「命中面：无 / 命中类别：∅」，空节合法、passed 不受阻；节内注记轴执行形态：<隔离子代理 | 无子代理降级 | 机械检查降级声明（形如「安全组合走查轴纯 LLM 降级：无 gitleaks」）>；条目 = finding 四元组（`文件:行` + 怎么改 + 为什么 + 定级：阻断 | 建议），阻断条目附实证核验记录：复现命令 / 探针调用 / 最小复现说明三选一，含命令与输出摘录——无核验记录的阻断 = 验收出口违规、核验不实（最小复现未复现）降为建议或不出具，建议级免核验但须引基线册类别依据；组合阻断 finding（实证核验过、集成态可复现）= 硬伤 → rejected 指路 dev-fix，仅建议级留痕本节并折进残余风险归纳）（v1.69）、`## 假设验证`、`## 残余风险`（瑕疵逐条留痕于此，不阻塞 passed）、`## 下一轮建议`。
- design：正文分**分析段与方案段两段续写**（v1.42 双形态；v1.53 起节集合按需、动线共同设计）。**正文级固定节两段共用**：`## 缺口与矛盾`（走查发现的 FR 缺口 / 实体矛盾 / 流程断点逐条留痕）、`## 共同拍板记录`（分批拍板逐条落盘，一行一条 `P<n> → 结论（拍板点 + 一句理由）`；每批拍板随答案写入，中断重入从盘上续接、已拍板项不重问）——两段各自起草时均建立，方案形态独立起草（无分析段）时同样建立。**分析段**（分析形态起草，停业务/概念层，对应概念+逻辑层）按需节集合 = 所选视图节 + 上述两固定节。**定视图**——探索代码库后按 need 场景从候选视图池选定候选集与默认建议，亮牌请使用者增删确认，确认后才画；池 round 1 = 流程模型（DFD，Gane-Sarson 方言：矩形外部实体 / 圆角矩形编号过程 / `datastore` 数据存储 / 带标签数据流；无判定菱形——DFD 无控制流）、对象模型（概念层 UML 类图：概念类 + 命名关联 + 多重性 + 简单类型属性；无操作签名 / 无导航箭头 / 无软件与 UI 类 / 无外键式关联属性；聚合慎用、组合仅强从属）、数据模型（ER，停概念+逻辑层：实体 / 属性 / 关系基数 / PK-FK-UK；无物理层细节）、状态机图（停概念层状态流转：状态 / 事件 / 迁移；无实现层守卫与代码细节）；时序图入池声明、分册待首次实用后按需增补。未选视图对应节不落盘、无占位空节。**方案段**（方案形态起草，落技术层）固定两节：`## 模块划分`（每模块：职责 / 对外接口 / 依赖方向，依赖单向不成环）、`## seam 清单`（每条：在哪测、测什么；是 spec 测试决策的细化）；`## 数据流`（一条典型路径从入口到存储，写清状态与所有权）、`## ADR 索引`（本方案产生的 ADR 与一句话结论；无则写"无"）默认保留、定节亮牌时使用者可点名裁剪（简单方案），裁剪决定留痕拍板记录；方案段连同上述两固定节同落盘。**共同设计动线**（两形态同构）：定视图亮牌 → 概念层分批拍板（「概念层」指拍板决策发生在画图细化前的决策时点口径，非段落分层口径——分析段停概念层 / 方案段落技术层的分层用词与之一词两用，此处括注消歧；分析形态批序：实体/术语命名 → 关键流程走向；方案形态批序随方案段呈现：模块划分 → 依赖方向；每批 3–5 问、陈述句确认优先、能查证不问人，ADR 级取舍以 ≥2 具体选项呈现）→ 画所选视图 → 走查当场问（GWT 走查走不通当场问人二分处置：need 场景缺陷指路 dev-clarify 补正后续走、设计层可解当场 ≥2 选项拍板续画，两种处置均留痕「缺口与矛盾」）→ 当场呈现（每次触发的最终回复内嵌全部所选视图 mermaid 图 + 方案要点 + 逐图设计说明 + 走查与缺口结论，使用者不打开盘上文档即可判断；中间拍板以文字陈述句承载，图最后一次性呈现）→ 终确认（两道批准门保留显式确认纪律，沉默不算批准；批准内容 = 对共同拍板记录与最终呈现版本的终确认）。两段分层职责：「流程模型」（业务数据流）与「数据流」（技术典型路径）是两个层级，不合并。视图产图用 mermaid 保守语法子集（经典形状记号 / classDiagram 8 种关系 / erDiagram 四基数 + PK-FK-UK；避开 v11.15+ 新特性与主题 front-matter；数据存储优先 `datastore`，版本不可用退圆柱 `id[(text)]`；图文本可读性不依赖渲染）。方法细则以 references/ 分册承载（`flows.md` / `objects.md` / `data.md` / `state.md` / `walkthrough.md`；walkthrough 的 GWT × 所选视图走查为组合方法，分册正文声明组合性质）。不含具体文件路径与代码。含界面交付时在技术节之外另扩 `## 界面设计` 节（design-\* 套件述标交付，§11.20–§11.23；与 dev-design 并存时各写各的节互不覆盖）——四小节 = 设计意图 / 角色约束 / 风格跟随声明 / 硬指标自查结果，配套可点 HTML 界面原型（预览级：四态可切换、文件数 ≤5、零外部依赖）落需求文件夹 `assets/<design-id>/`（知识档进仓库，区别于样张的系统临时目录）；需求文件夹 assets/ 内谱系含两形态——design-id（述标定稿原型，经 design-deliver 定稿）与 need-id（澄清期原型留档：源码快照 + 运行说明，随 need 定稿落盘、不经 design-deliver）；「界面设计」节不进 validate 校验（含界面交付才必填，必填性由 design-\* 技能出口纪律保证），可点原型不落临时目录以外的散落位置。
- adr：正文固定 `## 背景`（为什么现在决策）、`## 决策`（选了什么、放弃什么）、`## 后果`（正向 / 负向 / 后续约束）；只在 ADR 三条件命中时写。superseded 时追加日期、不删除。

### 6.6 文档一致性的三道机械保证

① 模板内嵌在技能里，每次生成同构；② `check.sh validate` 校验必填节、编号规范、FR 追溯；③ FR-N 追溯链把 need/spec/acceptance 互相锁死。不靠 AI 自觉。

## 7. 三层技能架构与参考层（ref-*）

```
L3 流程技能（35 个：dev-* 17、design-* 4、setup-* 3、arch-* 4、test-* 6、sdlc 1）：驱动生命周期、持门禁；串联范围以 §8 决策点全表为准；用户与模型均可调用
L2 参考技能 ref-*（7 个）：定义"什么是好"；由流程技能在指定时机用 Skill 工具加载
L1 基础设施：check.sh + trackers/ + config.sh + METHOD.md + AGENTS.md 块
```

### 7.1 七个参考技能的内容要点

- **ref-writing（编写人类可理解文档）**：平实具体、例子优先、一段一个观点；术语一律来自 GLOSSARY 且首次出现给定义；禁用空洞抽象词（"提升效率""优化体验"），写成可验证的陈述；给数字、给命令、给文件名。
- **ref-implementation（什么是好的实现）**：代码读起来像叙事；命名表意；模块深（接口窄、做的事多）；错误处理显式；边界情况被处理而不是被注释；注释只说代码说不出的为什么——spec/票/ADR 编号不进代码注释，追溯链路在提交信息与流程档案；守护测试注释与迁移谱系注释豁免产物编号（窄例外，正文叙事仍禁编号，v1.63）；无投机泛化；diff 最小化——只改工单要求的。
- **ref-testing（什么是好的测试）**：通则——只测外部行为不测实现；期望值来自独立来源（已知字面量、算例、spec），禁止用与实现相同的逻辑算出；只在预定 seam 上测；一个测试一个行为；测试名即规格；失败信息能直接定位；可重复确定（不依赖执行顺序、真实时间与外部服务，随机须固定种子）。含反模式清单：实现耦合、同义反复、横向切片。细则按六类测试拆 references/（red-green 红绿循环、table-driven 表格驱动、integration 集成、e2e、stress-capacity 压力与容量、chaos 混沌），进入具体场景按 SKILL.md 路由表按需读取、一次只载一个（§11.3）。
- **ref-review（什么是好的评审行为）**：只评 diff 范围内的事；每条 finding 可执行（文件:行 + 怎么改 + 为什么）；分级"阻断 / 建议"；区分"违反标准"与"个人品味"，后者不阻断；各轴独立不互相稀释；内置 Fowler 代码坏味道基线清单（每条：是什么 → 怎么修），repo 已文档化的标准优先于基线，工具已强制的跳过。
- **ref-git-commit（规范的提交与合并信息）**：一次提交只做一件事（一个验收标准或一次红绿循环）；首行 `[#NNNN]`（豁免 `[trivial]`）+ 祈使句行为摘要，不报文件清单；正文写 diff 看不出来的"为什么"与证据；合并信息随合并方式收敛（merge commit 讲合入什么，squash 按首行规范重写，ff 历史即提交本身）；PR/MR 描述里的工单引用语法随平台，平台编号 ≠ 盘上工单编号（`Closes #N` 吃平台编号），三平台语法见 docs/research/0001。
- **ref-refactoring-ui（什么是好的界面视觉设计）**：界面靠层级与体系成立，不靠装饰——从功能而非外壳起步、一切决定出自提前定好的受限体系、层级优先于语义、弱化与强调成对使用、少用边框。九分册按其任务路由表按需读取、一次只载一个；蒸馏自《Refactoring UI》中文翻译仓库，零原文段落与图片。
- **ref-b-side-design（什么是好的 B 端体验设计）**：复杂守恒——产品复杂性不可移除，设计以客户视角重构其归属，落到体感是"找得到 + 看得懂"；管 B 端结构层与业务章法（复杂性归属、功能归类、信息架构、关键界面与大屏/组件/权限典型场景），视觉细节章法路由至 ref-refactoring-ui。四分册按其任务路由表按需读取、一次只载一个；蒸馏自《B端体验设计入门课》体验设计六讲，零原文零图片零音频。

### 7.2 引用矩阵（越靠近实现层，reference 越密）

| 流程技能 | 加载哪个参考 | 时机 |
|---|---|---|
| arch-design | ref-writing | 落盘 ADR 与基线草案时 |
| design-baseline / design-ui | ref-refactoring-ui | design-baseline 建立与跟随基线时装载；design-ui 出布局与视觉决策时装载——按其任务路由表读对应分册，一次只载一个 |
| design-brief | ref-b-side-design | B 端项目做功能归类与信息架构相关的约束采集时装载——按其任务路由表读对应分册，一次只载一个 |
| design-ui | ref-b-side-design | 出数字大屏、组件化、权限模块等 B 端结构层决策时装载——按其任务路由表读对应分册，一次只载一个 |
| arch-baseline | ref-writing | 分册落盘前 |
| dev-clarify / dev-spec / dev-design / dev-research / dev-docs / dev-blueprint | ref-writing | 落盘前 |
| dev-implement | ref-implementation + ref-testing + ref-git-commit | 开工装载；写测试前重读 ref-testing |
| dev-execute | ref-implementation + ref-testing + ref-git-commit | 开工装载；收口 PR 正文与合并信息按 ref-git-commit |
| dev-review | ref-review + ref-implementation | 评审前随派发传各轴子代理装载（执行体薄上下文，v1.24） |
| dev-ship | ref-git-commit | PR 描述与合并信息落盘前 |
| dev-release | ref-writing | CHANGELOG 条目落盘前 |
| dev-fix | ref-testing（经 dev-implement 链装载，dev-fix 正文不重复装载） | 先写失败测试之前 |
| dev-accept / dev-retro | ref-writing | 报告落盘前 |

dev-implement / dev-fix 按上表固定时机装载 ref-testing **本体**（通则 + 路由）；写哪类测试，再按其场景路由表读取对应 references/ 细则，一次只载一个——装载时机固定，细则加载随场景。

### 7.3 参考技能的调用规则

- 不设 `disable-model-invocation`（需被 Skill 工具显式调用），但 description 写明"内部参考，不独立响应请求"身份句；被谁在何时加载不进 description——装载关系的成文单点 = §7.2 引用矩阵 + 各流程技能正文装载行；用户直呼 ref-* 时，引导到对应流程技能。
- "什么是好"的知识只存一份、按需进上下文，不污染每个会话。

## 8. 自动化契约

**每个流程技能完成后的出口只允许三种形态之一，禁止做完沉默等指令：**

1. **自动调用**下一个技能（无决策点时，如 implement → review、ship 收尾 → accept）；
2. **抛出决策问题**，且必须带默认建议（用户只需回"嗯"或纠正）；
3. **被门禁拦停**，说明缺什么、指路（如"spec 0003 还是 draft，先 /dev-spec 完成批准"）。

**普适规则：任何流程技能中断时（用户喊停、上下文将尽、被卡住），先把当前进展写回产物的 `## Progress` 或状态字段，再停。**

### 决策点全表（其余全部自动串联）

| 技能 | 出口自动动作 | 必须问人的点 |
|---|---|---|
| dev-clarify | 常规 need 与实现前调研：建议进 dev-spec；纯调研支出口（通读拍板 → 记账置 need fulfilled，不指路 /dev-spec）——报告尚未交付 → 建议 /dev-research 交付报告 | 方法论亮牌确认；need 定稿；纯调研通读拍板（成功标准逐条核销、残余风险为空或经用户显式接受，沉默不算） |
| dev-spec | publish → 进 dev-plan | **spec 批准**；MVP 分轮范围 |
| dev-design | publish design + ADR → analyzed 指路 dev-spec（不自动串联）；approved 指路 dev-plan | **走查批准**（第一道门，沉默不算——共同设计动线先行：定视图亮牌 → 概念层分批拍板 → 画所选视图 → 走查当场问 → 当场呈现，批准 = 对共同拍板记录与最终呈现版本的终确认）；**方案批准**（第二道门，沉默不算——方案形态同动线：模块划分 / 依赖方向分批拍板 + 当场呈现后终确认）；ADR 级取舍（≥2 具体选项呈现） |
| dev-plan | publish 工单 → 名下全部票数 ≥2（不分状态，与 overview_gate 同口径）自动链式进 dev-overview（携带 spec 编号免点名合成，走查归置清零）后再提示 frontier 与开工点名；单票直接提示 frontier；推迟走查或中断指路 /dev-overview 重入（v1.31） | 拆分粒度确认（含同层改动面互斥处置：并票 / blocked-by 串行 / expand–contract 重切三选一） |
| dev-overview | 讲述走查含样张段落时走样张 UI 分支联动出样（§11.26）：assets 存在（need 名下留档原型或 design 产物 assets，同位同权）→ 样张段落直接引用 + 不联动不重做（design 档走 design-deliver 复述、need 档走样张段落自述使用方法；原型与 spec 出入 → 问题清单三路归置，不现场改原型不重出样）；无留档原型 → 判档：有样式依赖可同源 → 就地联动 design-ui 生成高保真级样张（控制权回 overview），greenfield 或依赖对齐不可用 → 亮牌降预览级 → 就地联动 design-ui 生成预览级样张，联动再败 → 自产预览级兜底，问题清单标注「样张未经基线背书」；每支联动一次尝试，被拒不重试直落兜底；样张落盘后讲述交付集中打开——「design-\* 出口只指路不自动串联」约定就 overview 样张链路有意变更，变更范围仅限样张 UI 分支的联动出样与 design-deliver 复述形态，design-\* 各技能常规出口与手动形态仍只指路不自动串联；置 reviewed 后停，指路 /dev-implement（回路：缺 FR 场景回 /dev-spec、缺票回 /dev-plan；不自动串联） | 讲述走查确认（缝隙归置清零后须用户显式确认才置 reviewed，沉默不算） |
| dev-implement | **自动调 dev-review** | 无（spec 缺口时停下报告，属门禁回路） |
| dev-execute | 合并候选验收前置（v1.35：全绿后自动调 dev-accept 编排形态、随派发声明承载 = 合并候选，在运行分支上验收——passed 才放行合并门；首轮 rejected 自动开 fix 票重验限一轮，二轮 rejected 全模式停点待人；passed 的收口序列延后到合并后由收口链承载；need 置 fulfilled 门停点留人——运行后停点，沉默不算接受残余风险） | **开工确认**（含同层改动面重叠预检报告 + 并行档点选 + 值守模式点选——不硬拦、不新增人工门；点选无人值守时声明宿主权限模式前提）；**合并确认**（单向门，全模式人工）；**验收二轮 rejected 待判断停点**（条件性全模式人工——语义同合并门，沉默不算放行；有人值守验收段另有复述确认与人工段实操走查交互）；异常流处置**按值守模式分档**——有人值守：原五类停下问人（预演失败 / 全序合回冲突 / 设计级阻断 / spec 缺口 / 收口 pre-push 不过），新增三类按各自条目（验收 rejected 一轮两模式自动重验环不停机；二轮 rejected 待判断停点与合并门拒绝全模式停点）；无人值守：大模型自主处置 + 逐条留痕、运行不停（合并确认、二轮 rejected 待判断停点除外；验收 rejected 一轮两模式同为自动重验环） |
| dev-quick-implement | 合并确认通过并执行合并后自动收尾，零交互：票 → done（落盘不提交，ADR 0003）→ 蒸馏按需（无目标留注，先于清扫）→ 清扫该 spec 名下过程档（ticket、review）→ need → fulfilled、spec → done → 收口一个 [trivial] 原子提交（ADR 0002） | **开工确认**（准入结果 + need 摘要 + spec 验收场景 + 票验收标准四件一次呈现，批准即三态一次推进各 publish；沉默不算确认）；**合并确认**（单向门，全模式人工——快通道默认有人值守，不自动合并） |
| dev-review | 通过 → 自动准备 PR（dev-ship 前半；dev-execute 编排模式下止于 approved，PR 由编排方运行末统一准备） | 阻断项修复策略：机械问题自动修再审，设计级问题问人 |
| dev-ship | 合并候选验收前置（v1.55 对齐编排排布：fresh 全量检查后自动调 dev-accept 编排形态、随派发声明承载 = 合并候选——passed 判定即停，rejected 停下指路 dev-fix；**验收未 passed 不放行合并门**；passed 的收口序列延后到合并后由 dev-ship 承载调用，fulfilled 门停点留人） | **合并确认**（单向门） |
| dev-release | 无自动串联（指路 dev-retro） | **版本号确认**；**tag 与推送**（单向门）；部署验证判据 |
| dev-accept | 通过 → spec 标 done（末轮则 need 标 fulfilled） | 开不开下一轮（循环回转点） |
| dev-fix | 自动调 dev-implement（fix 票进实现链，经其出口到达 dev-review） | 定级与修复时机 |
| dev-retro | 产出改动清单 | 采纳哪些 |
| dev-docs | 无自动串联（指路 dev-fix / dev-release / dev-retro） | 变更清单确认；文档与实现冲突时改哪边（默认建议：以实际行为为准改文档） |
| design-brief | 约束清单落盘 → 指路 design-baseline（无基线）或 design-ui（已有基线）；不自动串联 | 角色清单确认（拿不准问用户，不猜）；约束逐角色三要素齐备 |
| design-baseline | 报告基线状态（新建 / 既有读入）→ 指路 design-ui；不自动串联 | 新建基线须经用户确认；同名分册不覆盖 |
| design-ui | 布局视觉决策 + 四态原型交 design-deliver 定稿；不自动串联 | 硬指标清单逐项有结果记录才出口 |
| design-deliver | design approved → 指路 dev-plan；不自动串联 | **述标评审门 = design 的 approved 门**（用户显式批准，沉默不算批准） |

`/sdlc` 增加一个 `next` 模式：**自动推进到下一个决策点为止**——"你只管决策，重复劳动归流水线"。

## 9. 需求方法论选择器（内置于 dev-clarify）

**规则**：按信号选主方法（可组合），开场先向用户亮牌（"我建议用 X，因为 Y"），用户可否决换方法；无论用哪种方法聊，落盘都是同一个 need 模板（§6.2）。方法决定**怎么聊**，模板决定**落成什么样**。

| 方法 | 适用信号 | 核心动作 |
|---|---|---|
| 视点分析（业务/用户/系统三层） | 多干系人、业务流程复杂 | 逐层下钻：为什么做→谁用→系统要什么 |
| 用例驱动 | 交互密集、流程分支多 | RUP 用例骨架走查：Actor→前置→主成功场景→扩展/异常流→后置（成功标准） |
| 风险驱动 MVP 分轮 | 需求模糊、决策短期不确定 | 假设排序→圈最小可验证范围 |
| 原型驱动 | UI/体验说不清 | 联动 prototype，先做可点的 |
| 调研驱动 | 技术/外部依赖不确定 | 就地联动 dev-research——报告落盘回填后才定稿，报告先于 spec |

经典需求工程三步（挖掘→分析→设计）对应管线位置：clarify（挖掘+分析）→ spec（设计）。

## 10. 技能总清单与建设计划

### 10.1 清单（42 个 = 35 流程 + 7 参考）

| 技能 | 层 | 一句话职责 |
|---|---|---|
| setup-workspace | 流程 | 交互式初始化/升级工作区（幂等） |
| setup-reconstruct | 流程 | 存量项目知识逆向扫描：分轮读码产出带证据与扫描基线的套件形态沉淀物，确认后落盘，重跑即增量对齐（按需服务） |
| setup-migrate | 流程 | 存量项目套件迁移：识别点名套件痕迹，外来产物逐件翻译映射与对账清单收口，生命周期技能处置，两态接入本套件门禁（按需服务） |
| sdlc | 流程 | 总控：报当前阶段、下一步、被哪个门禁挡住；`next` 模式自动推进到决策点 |
| dev-clarify | 流程 | 想法 → need（内置 §9 方法论选择器） |
| dev-research | 流程 | 技术调研 → 带来源引用的报告（后台代理执行） |
| dev-spec | 流程 | need/对话 → spec（固定模板、验收场景、分轮决策） |
| dev-design | 流程 | spec → 技术方案 + ADR（定义 seam） |
| dev-plan | 流程 | spec → 垂直切片工单 + 依赖边（标记集成级场景） |
| dev-overview | 流程 | 开工前方案讲述：need/spec/design 与名下工单纯读合成四段讲述一次给全，问题清单拍板归置缝隙；reviewed 是名下票 ≥2 的 spec 开工前置（单票豁免） |
| dev-implement | 流程 | 工单 → 实现（红绿循环、Progress 交接） |
| dev-execute | 流程 | 整 spec 编排运行：依赖序图 → worktree 并行实现 → 一次合并收口 |
| dev-quick-implement | 流程 | 快通道：一句话小改动三道门判过即自动补齐 need/spec/单票三件套，恰 2 次交互（开工确认 + 合并确认）交付到合并，合并后自动收尾（手动触发，纪律内联不串联完整链） |
| dev-review | 流程 | 三轴评审（标准轴 + Spec 轴 + 安全轴）→ 评审报告 |
| dev-accept | 流程 | 集成验收：跑集成级场景、核销 FR、风险复审 |
| dev-ship | 流程 | 交付：合并候选验收前置（passed 才卡合并门）→ PR + 合并；工单 → done；passed 收口序列承载 |
| dev-release | 流程 | 版本 / CHANGELOG / 发布检查单 / 部署验证 |
| dev-fix | 流程 | 分诊定级 → 复现（失败测试先行）→ 修复 → 回归 |
| dev-retro | 流程 | 复盘 → 结论沉淀为可执行改动（标准/检查/技能修订）；审计 [trivial] 豁免 |
| dev-docs | 流程 | 面向人的文档（README/API/用户文档）维护 |
| dev-blueprint | 流程 | 项目蓝图维护（docs/blueprints/ 蓝图集：项目主册 + 全局册 + 模块册）：立骨架 / 存量汇合 / 轮次回写 / 拆册与对账 / 施工装载面计算——项目设计真相源，理解入口 + 施工依据（按需服务） |
| design-brief | 流程 | 使用者角色 → 书面设计约束（信息优先级 / 密度 / 关键操作路径），设计链起点 |
| design-baseline | 流程 | 建立/读取/跟随项目设计基线（docs/standards/ 按平台分册 + CODING_STANDARDS.md 索引登记） |
| design-ui | 流程 | 约束与基线下的多平台布局视觉决策：预览级原型（四态）、Web 必含移动端适配决策、硬指标自查 |
| design-deliver | 流程 | 述标交付：design「界面设计」节四小节 + 原型落需求文件夹 assets/，approved 门即述标评审门 |
| arch-design | 流程 | 固定走查清单四题（风格选型 / 目录架构 / 模块边界 / 依赖方向）引导产出架构决策：决策逐条落 ADR，基线草案交 arch-baseline；有基线先读再走查、偏离逐条声明理由（规格即 §11.27） |
| arch-baseline | 流程 | 架构基线分册（docs/standards/architecture.md 单册 + CODING_STANDARDS.md 索引登记）建立 / 读入 / 跟随，同名分册不覆盖（规格即 §11.28） |
| arch-review | 流程 | 实施期对照架构基线审查：报告为无 need 谱系的独立审查档，不入需求文件夹，落顶层横切目录 docs/arch/；结论逐条落模块与证据，偏离项开 dev-fix 票；手动随时触发（规格即 §11.29） |
| arch-assess | 流程 | 既有代码库架构现状分析：扫描模块清单与依赖方向实录（证据给 文件:行），有基线逐模块对照出偏离预检清单，报告为无 need 谱系的独立审查档，不入需求文件夹，落顶层横切目录 docs/arch/（assess 模式）；手动随时触发（规格即 §11.30） |
| test-env | 流程 | 目标项目环境档案分档建档与维护：非敏感段（背景 / 地址 / 角色 / 业务规则要点）存共享后端（TestHub「环境档案」目录）、敏感段（操作端账号）存本地 gitignore 文件以 `${键名}` 引用，缺键即停；无 TestHub 全本地兜底（手动触发；规格即 §11.31） |
| test-case-gen | 流程 | 需求材料（need 文档引用或手动描述）+ 环境档案 → 六类别覆盖用例草稿（本地草稿不落云）→ 人工补充 → 审核留痕落库（TC 编号递增、介质与覆盖类别标签；store.md 正本）（手动触发；规格即 §11.32） |
| test-accept | 流程 | 提测零人工验收：逐用例真实操作取证、三态判定（PASS / FAILURE / 环境阻塞单列）、TestHub 测试计划承载轮次、报告落 docs/test/reports/ 自证、重验两态（手动触发；规格即 §11.33） |
| test-smoke | 流程 | 稳定用例（连续 2 轮 PASS）→ 双介质冒烟脚本转化（Web playwright / 小程序 automator，头注 TC 对号、自足可 CI 直跑）+ 独立冒烟执行（手动触发；规格即 §11.34） |
| test-regress | 流程 | 双重回归执行器：新需求用例验收 + 存量冒烟脚本同跑、双来源聚合汇总报告、重验两态（手动触发；规格即 §11.35） |
| test-triage | 流程 | 归因三分：真缺陷 → tracker 缺陷单（台账幂等）/ 脚本问题 → 修脚本不自动提交 / 环境 / 数据类 → 处置建议（手动触发；规格即 §11.36） |
| ref-writing | 参考 | 编写人类可理解文档的标准 |
| ref-implementation | 参考 | 好实现的标准 |
| ref-testing | 参考 | 好测试的标准（含六类测试参考与场景路由） |
| ref-review | 参考 | 好评审行为的标准（含坏味道基线） |
| ref-git-commit | 参考 | 规范提交与合并信息的标准 |
| ref-refactoring-ui | 参考 | 好界面视觉设计的标准（层级与体系；九分册按任务路由，一次只载一册） |
| ref-b-side-design | 参考 | 好 B 端体验设计的标准（复杂守恒；四分册按任务路由，一次只载一册） |

### 10.2 批次与推荐实现顺序

- **批 1（13 个，最小闭环含质量标准）**，推荐顺序：
  1. setup-workspace（基础设施先就位）✅ 2026-10-26
  2. sdlc（总控）✅ 2026-10-27（next 模式路由表与上下文 token 水位线随 v1.3 定稿；§13.2 自测通过——拒绝/重入/只读/衔接断链四项实测，触发项因会话技能列表固定留待新会话复验）
  3. ref-writing ✅ 2026-10-27
  4. dev-spec ✅ 2026-10-27（规格即 §11.4，§6.3 模板内嵌正文；§13.2 自测：产物校验经 validate 正反往返实测通过，触发/拒绝/重入/衔接静态核验通过、行为验证待新会话）
   5. dev-plan ✅ 2026-10-27（规格即 §11.5，§6.4 模板内嵌正文；§13.2 自测：产物校验经 validate 正反往返实测通过——模板票过 validate/publish/frontier/ticket 四命令，多行 blocked-by、缺 Progress、缺验收标准、缺 spec 字段、依赖环、悬空引用、非法状态七类反例全拦；触发/拒绝/重入/衔接静态核验通过、行为验证待新会话）
    6. ref-testing、ref-implementation（均 ✅：ref-implementation 2026-10-26；ref-testing 2026-10-27，六类测试参考与场景路由随 v1.4 定稿）
  7. dev-implement ✅ 2026-10-27（规格即 §12 范文，随 v1.5/v1.6 同步开工装载与重入语义；§13.2 自测：拒绝/重入两项经门禁行为实测通过，触发/衔接静态核验通过、行为验证待新会话，产物校验不适用——技能文件非八类产物；评审 0004 两轴阻断 0、建议 1 项采纳核销，approved，并核销 review 0003 遗留装载验证项）
  8. ref-review ✅ 2026-10-26
  9. dev-review ✅ 2026-10-26（依赖的 ref-review / ref-implementation 同日完成；评审轴清单制 + 每轴恰一个独立子代理纪律与自测随票 0024，v1.24）：演练实测（2026-11-04，临时仓库）——两轴子代理单消息并行派发、各只装本轴材料（标准轴仅 diff + 两份参考技能 Read、零工单材料，演练仓库无 CODING_STANDARDS.md 按兜底基线执行；Spec 轴仅工单 + spec + diff、零标准材料），轴间纪律双向成立（标准轴拒绝无依据品味项并把函数去留推还 Spec 轴；Spec 轴拒绝风格评判、命中 FR-2 缺失与超范围两条阻断），报告分轴逐字聚合并声明评审形态，过 validate。拒绝/重入静态核验：本票改动面为执行形态（§3 纪律节与 §2 薄上下文），入口门禁 §1.1–1.3 与出口分岔零改动，两路径无回归面。安全轴实加演练（2026-12-19，spec 20261219-7aed / 票 20261219-9cd7，v1.68，临时仓库）——三轴子代理并行派发各只装本轴材料（安全轴仅基线册 + diff + 机械检查清单，零坏味道基线零 spec 正文）；gitleaks 在场逐项执行、移除后评审形态行声明「安全轴纯 LLM 降级：无 gitleaks」且 findings 照常；阻断 finding 附核验记录、最小复现未复现降建议不进阻断计数、无核验记录的阻断判出口违规；纯文档改动命中面声明「命中面：无 / 命中类别：∅」零阻断合法；报告过 validate。
  10. dev-ship ✅ 2026-10-27（规格即 §11.8，PR 三节模板内嵌正文，PR 落点跟 config.sh 的 TRACKER 走不预设平台；§13.2 自测：pre-push 复用、重入判定 merge-base --is-ancestor、commit-msg [trivial] 豁免三项经门禁行为实测通过，触发/拒绝/衔接静态核验通过、行为验证待新会话，产物校验不适用——技能文件非八类产物）
  11. dev-accept ✅ 2026-10-27（规格即 §11.9，§6.5 模板内嵌正文；passed/rejected 判定机械化，fulfilled 前残余风险须逐条经用户显式接受；§13.2 自测：产物校验经 validate 正反往返实测通过——正例 draft/passed/rejected 三态过 validate，缺节、缺 spec、缺 round、非法状态、悬空 spec 引用五类反例全拦；拒绝依据经 phase 行为实测——工单含 implemented 时无"approved 且全 done"候选；publish 跳过路径实测 exit 0；触发/重入/衔接静态核验通过、行为验证待新会话）。使用方视角实操验收改造（2026-11-08，spec 20261108-2fe1 / 票 20261108-5633）：§13.2 自测随临时仓库演练实测（/tmp/accept-drill.o2ti，claim 取号夹具全过 validate）——两轮各恰派发一个隔离验收代理，装载自述未触禁装清单（票 Progress 陷阱交接语未泄漏、未读 git 历史），Web 介质两轮走降级（宿主浏览器原语自述 Main agent only、以验收代理可用为准视同缺失，派发单随附宿主介质能力声明，代理以 CDP 真实事件 + 截图取证），原型三档各命中一次（基本完成过 / 缺失比原型差挂硬伤 / 撤销更优过亮点），run1 判 rejected（依据 = 硬伤，check.sh all 全绿）、run2 修复后判 passed（8 瑕疵留痕不阻塞）；grep 六点（恰一个隔离验收代理、禁装清单、介质四选与降级声明、硬伤/瑕疵分级判据、原型三档核销、实操记录义务）与「沉默不算」保留句全数命中；FR-8 报告自证与真实浏览器原语原生取证随下次真实验收首验（集成级）。混合验收形态改造（2026-11-09，spec 20261109-c8f6 / 票 20261109-dfa5）：§13.2 自测随临时仓库演练实测（/tmp/accept-drill-mLeGaI，claim 取号夹具三报告全过 validate + publish）——三态行为组全按新三态规则处置：态 ② 宿主（能力声明仅主会话）Web 场景主会话亲做亲判（真实导航打开 + 真实文本输入 + 页面内事件激活，截图与操作记录取证）、报告首行声明混合验收形态、Web 场景行无【降级】标记、CLI 场景仍归恰一个隔离验收代理且派发单注明"浏览器场景由执行体承载"；态 ① 模拟（能力声明子代理可用）恰一个隔离验收代理承载全部场景、混合形态声明不出现；态 ③（缺失）降级路径（服务 + 脚本 + 截图）Web 场景行带【降级】标记、形态行不变；演练行为断言 11 项全绿（本宿主实录：可信点击/按键事件不投递 IAB 页面，fill 文本注入管线独立可用，亲做点击取证或需页面内事件激活兜底）；grep seam 全数命中（介质三态措辞、旧句规则载体移除、形态行三态枚举两处、禁止事项例外限定、§2 收窄措辞、能力声明三态、GLOSSARY「混合验收形态」双份）；FR-1/FR-5 集成级随下次真实 Web 验收与档 1 真实运行首验
  12. ref-git-commit（规范提交与合并信息；2026-10-27 经 spec 0001 增补）✅ 2026-10-27
- **批 2（4 个）**：dev-clarify（✅ 2026-10-27，规格即 §11.13，首个带 references/ 的流程技能——方法论亮牌五法路由 + 五细则文件，校准阶梯（查证→陈述句确认→决策卡→可点 HTML 原型→转假设）配查证过滤闸，开放问题三路归置清零 + 拍板记录；§13.2 自测：产物校验经 validate 正反往返实测通过——七节正例 draft/confirmed 两态过 validate、publish 缺省跳过 exit 0，缺节、非法状态、id 与文件名前缀不一致、slug 非法四类反例全拦；触发/拒绝/重入/衔接静态核验通过、行为验证待新会话；sdlc RUP 阶段判读层随本批落 §11.2）、dev-design（✅ 2026-10-27，规格即 §11.12，design 为可选产物——三条件命中才做、入口亮牌可拒绝；§13.2 自测：产物校验经 validate 行为实测通过——design draft/approved 两态与 adr accepted/superseded 两态过、非法状态拦截；触发/拒绝/重入/衔接静态核验通过、行为验证待新会话；产物节校验不适用——validate 对 design/adr 轻校验，节同构靠模板内嵌）、dev-fix（✅ 2026-10-27，规格即 §11.11，分诊定级 + 开 fix 票 + 自动调 dev-implement，不自带实现循环；§13.2 自测：产物校验经 validate/ticket/frontier 行为实测通过——合规 fix 票过三关，缺 spec、缺验收标准、缺 Progress、多行 blocked-by 四类反例全拦，done 状态 spec 的开票路径经 ticket 命令实测放行；触发/拒绝/重入/衔接静态核验通过、行为验证待新会话）、dev-retro（✅ 2026-10-27，规格即 §11.10，报告落 docs/retros/ 轻产物不进门禁；§13.2 自测：豁免审计命令链在本仓库 12 条 [trivial] 史上行为实测通过——grep 圈范围、逐条 git show 取证、绕过信号扫描三段均可机械执行，0692119 整树入库 2026 行为滥用判定阳性样本、b42d410 三文件纯文档为合规样本；触发/拒绝/重入/衔接静态核验通过、行为验证待新会话，产物校验不适用——复盘报告非门禁产物）
- **批 3**：dev-research（✅ 2026-10-27，规格即 §11.14，后台代理并行 + 只信一手来源 + 每条结论带引用与检索日期，出口指路不自动串联；§13.2 自测：产物校验经 validate 行为实测通过——正例无 status 无必填节照过，缺 frontmatter、id 与文件名前缀不一致、slug 非法三类反例全拦，publish 适配器缺失跳过路径实测 exit 0；触发/拒绝/重入/衔接静态核验通过，检索类行为（后台代理、一手来源核验）待首次实战验证）、dev-release（✅ 2026-10-28，规格即 §11.15，语义化版本映射 + CHANGELOG 懒创建 + 发布检查单——tag 与推送是单向门必须问人，出口指路不自动串联；§13.2 自测：触发/拒绝/重入/衔接静态核验通过、行为验证待新会话，产物校验不适用——CHANGELOG 非 validate 受理产物，版本映射与部署验证行为待首次实战验证）、dev-docs（✅ 2026-10-28，规格即 §11.16，先核验后落笔——每条行为断言按实跑 / 读实现 / 测试为证三档核验留档，够不着就标"未核验"；文档与实现冲突以实际行为为准是默认建议、改哪边必须问人；维护范围限面向人的文档，流程产物 / METHOD / CHANGELOG / 源码内 docstring 四条拒绝边界；按需服务不进自动串联链，check.sh 与 next-mode 路由表零改动；§13.2 自测：触发/拒绝/重入/衔接静态核验通过，产物校验不适用——README 等人文物非 validate 受理产物，核验与冲突分流行为待首次实战验证）、trackers 的 github/gitlab/codeup 适配器（✅ 2026-10-27，need 0002 + spec 0004，契约随 v1.12 定稿——投影=平台 issue / Codeup 工作项+MARKDOWN 评论，正文首行盘上指针，.map 三字段幂等，投影失败一律警告跳过 exit 0；codeup 仅用 2026-10-27 一手核验的 CreateWorkitemV2/CreateWorkitemComment 两端点，类型标识走 CODEUP_WORKITEM_TYPE 配置不做运行时探测；§13.2 自测：run-tests.sh 99 用例全绿——三平台以 PATH 替身断言调用面，红绿循环中修掉 bash 3.2 三陷阱（变量邻接全角括号报 unbound、pwd 未加 -P 致物理路径失配、适配器目录层级少上一级）；github 经本机真实凭据实证投影与幂等（HankChenCH/skills issue #1），gitlab/codeup 真实凭据路径留验收集成级场景）、L4 hooks（✅ 2026-10-28，need 0003 + spec 0005，契约随 v1.14 定稿——判定脚本 `.sdlc/hooks/l4-guard.sh` 自包含、check.sh 零改动，规则 A 拦 `--no-verify` 长形式与 `git commit -n` 短形式、规则 B 拦无 in-progress 工单的 CODE_DIRS 源码编辑，deny 经 stdout JSON permissionDecision 带理由，失效安全一律放行（fail-open）；载体 = 工作区 `.zcode/config.json` hooks 块（enabled:true 必需），setup 仅 ZCode 会话合并、其余内容不动；§13.2 自测：run-tests.sh 121 用例全绿——L4 组 22 条覆盖拦截/放行/失效安全矩阵，触发/拒绝/重入/衔接静态核验通过，产物校验不适用——guard 脚本非八类产物，真实 ZCode 会话触发与 hooks 配置生效时机留验收集成级场景）

- **批 4（4 个，design-\* 界面设计套件，spec 0015）✅**：治理文档先行——蓝图 §11.20–§11.23 四条目与规则文本同步（METHOD / GLOSSARY 双份、README）随票 0032 落地（2026-11-04，a9a7b70）；四技能实现完成（2026-11-04）：design-brief ✅（票 0033，fefac6c，使用者角色 → 设计约束，链起点）→ design-baseline ✅（票 0034，072ab7b，设计语言基线建/读）→ design-ui ✅（票 0035，58b4dc1，约束与基线下的布局视觉决策 + 四态原型 + 硬指标自查）→ design-deliver ✅（票 0036，db2233b，述标交付，「界面设计」节 + assets 原型定稿，approved 门即述标评审门）——规格即 §11.20–§11.23；FR-6 装载修订随票 20261107-0113（design-baseline / design-ui 补 ref-refactoring-ui 装载行，4dda89a）；脊柱三点建议已落三脊柱技能（spec 0015 FR-8：dev-spec 出口建议"先述标再拆票"、dev-implement 装载基线分册与设计原则、dev-accept 对照述标核销，grep 实证 dev-spec/dev-implement/dev-accept 三文件），dogfood 集成场景随 spec 0015 验收收口。配套参考两枚：ref-refactoring-ui ✅ 2026-11-07（need 20261107-450d，票 20261107-0113，46dfbcf——九章蒸馏九分册 + 任务路由 + 来源留痕）；ref-b-side-design ✅ 2026-11-07（need 20261107-aac2，票 20261107-7545、20261107-3155，合并 7513a76——六讲蒸馏四分册，挂载 design-brief / design-ui 双落点，9b13641）。
- **批外（1 个，dev-overview，need 0012 / spec 0014）✅ 2026-11-03**：管线技能，站位 dev-plan 出口之后、首票开工之前（规格即 §11.26，v1.50 起收拢成条目——样张保真两档制随 spec 20261205-8685，讲述形态随 spec 20261226-5078）——need/spec/design 与名下工单纯读合成四段讲述一次给全、留痕降级落需求文件夹 overview-<NN>.md（过程档），走查暴露缝隙三路归置到 spec 与工单，用户显式确认（沉默不算）置 reviewed；名下票 ≥2 的 spec 经 `check.sh ticket` 开工门禁强制 reviewed 留痕（单票豁免，FR-7）。实现：票 0029 本体（c0fd4a7，2026-11-03）、票 0039 出口取号收口（748c2b0，2026-11-05）；开工门禁在 worktree 内的物化清单缺陷修复随票 20261107-2a2b（64ed877）；check.sh overview 解析、METHOD 与 GLOSSARY 双份 overview 词条先于本条目落地。蓝图与 README 登记缺口经 need 0013 小修留痕，蓝图侧随 v1.28 补齐。
- **批外（6 个，test-\* 测试技能族，need 20261212-c05e / spec 20261212-f428）✅ 2026-12-13**：治理先行（票 20261212-fd04——§11.31–§11.36 六条目 + skills 入口册术语五词条落册，技能文本零改动，蓝图 v1.57）→ test-env（票 20261212-7d5d）→ test-case-gen（票 20261212-8eed，store.md 正本）→ test-accept（票 20261212-44a8）→ test-smoke（票 20261212-9a15，含 A2 小程序 hello 最小实验）→ test-regress（票 20261212-3eca）→ test-triage（票 20261212-012a，store.md 末份拷贝 + 五份 diff 自查）→ 集成演练（票 20261212-afd7，A1 判定人工对照 + 行为演练八项）。

- **批外（1 个，dev-execute，need 0004 / spec 0006）✅ 2026-10-28**：整 spec 编排运行技能（工票 0012–0015；后续修订随票 0013、0019、0025、20261107-66c5，v1.17–v1.25，交付记录散见各版修订记录行故本交付行迟至 v1.29 补录）。收口自动串联改造（2026-11-08，spec 20261108-2fe1 / 票 20261108-641e，v1.29）：§13.2 自测——grep 六点（自动串联义务句、旧"指路手动"句移除、边界与禁止事项反转、值守分档、fulfilled 留人、出口报告契约 = 运行摘要 + 验收报告编号）全数命中，"沉默不算"句保留；本票为纯条文反转，产物校验不适用；无人值守自动串联与档 1 图内验收随下次真实编排运行首验（集成级）。收口链重排演练实录（2026-11-10，spec 20261110-b2fc / 票 20261110-bad9；验 v1.35 收口链（票 20261110-a013 交付），实录注记随本票落）：演练仓库整链预演（/tmp/devx-bad9-drill/records/，mock spec 9400/9500、真 `.sdlc/check.sh` 门禁 + 真 git worktree/hook）——合并候选验收前置链五场景（集成级 9–13）全数预演出证据，另演练事件 1 起（⑥）：①验收在运行 worktree 运行分支上执行（当前分支 = run/9400 实录，报告「场景结果」节首行形态行载明"承载 = 合并候选（运行分支 run/9400，非 BASE_REF）"——盘上报告第 10 行实测，与 §6.5"首行验收形态声明"同口径）；②首轮 rejected → 自动 fix 票入图（ticket 门 + commit-msg 真 hook 合回）→ 重验新报告（重验 = 第 2 轮（前轮 20261110-5d30））→ passed 进 PR 与合并门（两报告盘上并存、旧报告不回改）；③二轮 rejected（Run Y）→ 待判断停点：`git merge-base --is-ancestor run/9500 main` 假 + 运行分支领先 6 提交未合并 + 交付物未落地主线 + worktree/分支完整保留、不清理；④三续接态判读各走一遍（R2 draft 重验在办——并实证 draft 只落运行 worktree 时主工作区会误判无报告；二轮 rejected 待判断；passed 停合并门）；⑤合并后时序：done/清理/收口序列/fulfilled 门呈现全在合并提交之后，出口报告载最终轮次终态与承载；⑥演练事件 1 起：操作员漏执行 §8.6 前置步骤（评审报告同步）致 worktree 删除连带丢报告、由会话正本恢复——与 v1.32 折回实录同构，实证前置步骤是丢失唯一防线（执行疏漏非条文缺口）。无人值守串联与档 1 图内链仍随下次真实编排运行首验（集成级）。

- **批外（1 个，dev-blueprint，need 20261124-a727 / spec 20261124-6c73）治理先行·建设中（2026-11-24，票 20261124-6543）**：蓝图维护技能——docs/blueprints/ 蓝图集五过程（立骨架 / 存量汇合 / 轮次回写 / 拆册与对账 / 施工装载面计算），项目设计真相源：理解入口 + 施工依据，按需服务不进 sdlc next-mode 路由表（dev-research / dev-release / dev-docs 同款定位）。治理先行落盘随本票（spec 实现决策 1「先改文档再改技能」）：新增 §11.25 规格条目（入口亮牌两态 + 用户手动、五过程契约、产物约定、禁止事项）+ §10.1 清单 31 → 32（25 流程 + 7 参考）+ §7 三层块 L3 家族计数 dev-\* 16 → 17 同批 + §5.2 目录总览与所有权表补 docs/blueprints/（轻产物待遇同 retros / migrations）；§11.25 条目句式与 spec 验收场景关键句同字面（锚词纪律，静态守护测试随后续实现票落地）。技能本体（SKILL.md + references/）、四处既有技能薄联动（dev-design 亮牌立骨架 / setup-reconstruct 出口亮牌汇合 / dev-accept 蒸馏第五路回写 / dev-implement 开工装载）、docs/skills.md 清单加行与套件资产编目加行随实现票 20261124-f9e5 及后续票落盘（verify-pack 对账三查随实物同步）；GLOSSARY 零改动（「项目蓝图」词条已在 need 20261124-a727 定稿时登记）。深化修订（v1.49）随票 20261124-58b8（2026-11-24）：§11.25 条目升级——入口层立册（docs/blueprints/<entry-slug>/ 每入口一个子目录、entry_slug 用 ASCII 小写短横线）+ 项目主册节清单五节 → 七段（定位与边界 / 入口索引 / 架构分层与模块地图含入口归属列 / 关键决策关联 / 共享术语节 / 修订记录段 / 待回写漂移标记行区）+ 按入口装载三支 + 漂移检测三处登记 + 标记行区行格式与回写消解留痕 + 单入口退化保留；§5.2 所有权表 dev-blueprint 行措辞随更新；治理先行——本票只动本文档，技能文本深化与三处检测接线随票 20261124-2df8 及后续票落盘。

- **批外（3 个，arch-\* 架构技能族，need 20261206-cba5 / spec 20261206-3707）✅ 2026-12-06（治理先行随票 20261206-3a6f；三技能实现随票 20261206-2a89 / 20261206-991a / 20261206-05bf）**：架构治理套件——「走查定架构 → 基线 → 审查防跑偏」链：arch-design 固定走查清单四题（风格选型 / 目录架构 / 模块边界 / 依赖方向）引导产出架构决策（决策逐条落 ADR、基线草案交 arch-baseline 定稿、有基线先读再走查）、arch-baseline 架构基线分册（docs/standards/architecture.md 单册 + CODING_STANDARDS.md 索引登记）建立 / 读入 / 跟随、arch-review 实施期对照基线审查（报告为 arch- 前缀独立审查档，结论逐条落模块与证据，偏离项开 dev-fix 票；手动随时触发）。三技能同构骨架沿管线技能结构（前置工作区校验 / 入口门禁 / 装载上下文 / 纪律 / 出口门禁 / 中断交接 / 禁止事项），description 写宽，中断 = 停前 draft 状态落盘、重入从盘上续接；均手动触发不进 sdlc next-mode 路由表。治理先行落盘随本票（spec 实现决策「规则文本同步」）：新增 §11.27–§11.29 规格条目（各含触发 / 输入 / 出口 / 禁止事项与 FR-9 划界句——功能级技术方案 → 指路 dev-design，arch-\* 管项目级架构）+ §10.1 清单 32 → 35（28 流程 + 7 参考）加三行 + §7 三层块 L3 家族计数 25 → 28 同批 + §5.2 目录总览 reviews 行补 arch- 前缀形态 + METHOD / GLOSSARY 双份与 docs/skills.md / README 规则文本同步（详见 v1.51 修订记录）。脊柱一点接入（FR-6）：dev-accept 使用方走查轴判断依据清单补「架构基线分册（docs/standards/architecture.md，在盘时装载对照，发现偏离写标记行并留痕报告）」——行形态对标既有蓝图对照条款，无基线时按工单验收标准核销并注明「无基线对照」，偏离项开 dev-fix 票；随 dev-accept 实现票同步（对标 design-\* FR-8 接入方式）。check.sh 与 hooks 资产零改动（need Q9）。三技能本体（SKILL.md）已随实现票 20261206-2a89 / 20261206-991a / 20261206-05bf 以本版 §11.27–§11.29 为唯一依据落盘；round 2 预登记（D2 乙）：arch-assess（既有库现状分析）、架构方案评审深化、dependency-cruiser 式机械校验下沉。

- **批外（1 个，arch-assess，need 20261206-cba5 / spec 20261206-091d round 2）✅ 2026-12-06（治理先行随票 20261206-da7d；arch-assess 本体随实现票 20261206-86b3——余两块随票 20261206-fc74 / 20261206-68c4 在途，机械门已随票 20261206-badb 落支判据①）**：arch-\* round 2 四块交付的治理先行票（spec 实现决策「治理先行」）——§11.30 新立 arch-assess 条目（既有库现状分析：扫描纪律、三态对照、A3 报告 arch- 前缀独立审查档 assess 模式）+ §11.29 arch-review 两态深化（审计缺省态逐字不变 + 方案评审态四题走查清单与报告 `mode: audit|plan`）+ 依赖方向机械门三支判据落册（自研 grep 门注册 config.sh CHECK_\* / 探针实证 dependency-cruiser / 降级 arch-review references 自查指引）；§7 家族计数 arch-\* 3 → 4（28 → 29 个）、§10.1 清单 35 → 36（29 流程 + 7 参考）加 arch-assess 行（行注建设中、暂指蓝图条目锚，实现票落地后改指 SKILL.md——round 1 先例）+ 本台账行；docs/skills.md 第四行与 README / 蓝图册各册 / maintainer-guide 计数 35 → 36 同批（AGENTS.md 除外——v1.51 ③ 留置决策同口径）；GLOSSARY / METHOD 双份 reviews 落点枚举补 arch-assess；mock-tier 标题计数锚 35 → 36 与版本行锚 1.52 红绿翻转（红证留票 Progress），SKILL.md 链接数锚保持 35（新行指蓝图锚不计，翻转义务随实现票）。arch-assess SKILL.md 已随实现票 20261206-86b3 以本版 §11.30 为唯一依据落盘（2026-12-06）；arch-review 方案模式随票 20261206-fc74、基线残余收口随票 20261206-68c4 在途，均以本版对应条目为唯一依据；机械门已随票 20261206-badb 落支判据①（v1.52 ③ 预登记义务的就地兑现，2026-12-06）——自研 grep 门 `.sdlc/dep-gate.sh` 注册 config.sh `CHECK_LINT`，check.sh / hooks 零改动，落支留档见 §11.29。

批 2/3 技能要点：dev-clarify（想法→need；方法论亮牌五法路由 + references/ 细则；校准阶梯：查证→确认→决策卡→可点 HTML 原型→转假设，配查证过滤闸；开放问题三路归置清零；RUP 双接入——sdlc 里程碑判读层 + 用例骨架）；dev-design（spec→模块划分/数据流/seam/ADR；ADR 三条件：难逆转、无上下文会困惑、真实权衡）；dev-fix（先分诊定级，修复前必须先有失败测试）；dev-research（后台代理、只信一手来源、每条结论带引用）；dev-release（语义化版本 + CHANGELOG + 发布检查单）；dev-docs（面向人的文档，与实际行为一致性优先）；dev-retro（复盘 = 豁免审计 + 改动清单沉淀；结论三态合规/滥用/存疑、只认 diff 证据；报告落 docs/retros/ 轻产物，不进 check.sh 门禁）。

### 10.3 与 Matt Pocock 套件共存与归档

- `dev-` / `ref-` / `sdlc` / `setup-workspace` 命名不冲突，可平滑共存。
- 风险：Matt 的 tdd / code-review / research / domain-modeling 等允许模型自动调用，agent 可能自动选中它们绕开门禁链。批 1 建完试用确认后，把 Matt 的生命周期类技能（to-spec、to-tickets、to-questionnaire、implement、implement-spec、code-review、tdd、research、domain-modeling、prototype、triage、handoff、retro、diagnosing-bugs）移入归档目录；写作类（writing-* 等）不冲突，保留。

## 11. 技能规格

### 11.1 setup-workspace

- **职责**：交互式初始化/升级工作区，严格按 §5 生成一切；把接入方式适配到当前运行的智能体。SKILL.md 只留控制流（~70 行），操作细则下沉 `references/`（scan-signals / decisions / generation / agent-adapters），进入阶段前才按需 Read；逐字拷贝进目标仓库的模板放 `assets/`（check.sh / METHOD.md / GLOSSARY.md / trackers/local.sh / standards/）。
- **流程**：
  1. 前置校验：必须在 git 仓库内；assets/ 与 references/ 完整。**识别智能体**（环境变量 → 配置目录 → 技能安装路径），命中 `references/agent-adapters/<name>.md` 则全程应用其接入差异（如 Claude Code 需 CLAUDE.md 加 `@AGENTS.md` 转发行），未命中走通用流程——AGENTS.md 是跨智能体契约。
  2. 扫描（只读，先扫后问）：**仓库类型**（根级 workspace 标志 → monorepo 逐包扫描，否则整仓）；语言与框架（按包读 manifest）；检查命令（monorepo 优先聚合命令 turbo/nx/pnpm -r/go work）；环境已述项（Dockerfile/compose、版本管理文件、lockfile）；已有接入物（.sdlc/check.sh 存在 → 升级模式，全程按 §5.2 所有权表执行并逐项报告覆盖/保留/补缺）。
  3. 决策点（必须问、带默认建议，扫描已答的只复述不重问）：① 产物与 issue 出口 local（默认）/ GitHub / GitLab / 云效 Codeup——选 GitHub 验证 `gh auth status`，选 GitLab 验证 `glab auth status`，选 Codeup 引导添加 Codeup MCP——**MCP 优先：选 Codeup 出口即 TRACKER=codeup，检测到 Codeup MCP 即投影零 REST 配置**（组织/空间/Req 类型/负责人由 MCP 发现；空间未配置 `TRACKER_REPO` 时按仓库名 search_projects 自动匹配，多命中问人并回写 config.sh 记忆化）；未配 MCP 走适配器兜底，需三项 REST 配置（`CODEUP_TOKEN` / `CODEUP_ASSIGNEE` / `CODEUP_WORKITEM_TYPE` 需求类类型标识）与 `TRACKER_REPO` 坐标；凭据/MCP 不通过回落 local 并明确告知，不静默降级；github/gitlab/codeup 的 publish 适配器随技能分发（assets/trackers/），setup 按所选出口安装对应文件并告知投影失败时的警告跳过语义（不阻断技能出口链）。② 执行环境缺口——每语言三问（跑在哪/版本管理/包管理器），仓库已描述的直接复述，结果写 config.sh 的 RUN_ENV/RUN_PREFIX/PKG_MGR/CODE_DIRS。③ 编码标准来源——内置 starter 只是兜底：问用户自有/团队标准及其来源（本地路径 / URL，可多个），导入 docs/standards/（增量、同名不覆盖），CODING_STANDARDS.md 写成"索引 + 兜底基线"；没有则引入匹配语言的 starter；可两者都要或跳过。
  4. 生成/升级：按 §5.2 所有权表逐项执行。config.sh 预填探测结果，绝不覆盖；GLOSSARY.md 首建"流程术语与状态"章（项目术语不动）；AGENTS.md **最后收口**（不存在则连带创建；无标记文末追加；有标记只替换标记之间内容），智能体额外动作在此一并执行；git hooks 幂等重装，外来 hook 不覆盖只报告；产物目录懒创建——setup 只建 `.sdlc/` 与 `docs/`，需求文件夹由取号时创建并落 `need.md` 占位（claim need 即建文件夹，不留 `.gitkeep`）；源码与一切用户文件永不触碰。
  5. 自检与收尾报告：跑 `check.sh phase` 与 `frontier` 确认可执行；报告四段——做了什么（含覆盖/保留决策、识别到的智能体与仓库类型）/ 探测画像（语言、包清单、版本管理、包管理器、聚合命令）/ config 待补项（TRACKER_REPO、留空的检查命令、未完成的 MCP/凭据）/ 建议跑 /sdlc（未安装则说明）。出口形态 = 报告 + 指路，无下游自动串联。
- **安全场景层（决策 5，spec 20261220-65f5）**：dev-review 安全轴的判断依据材料随包分发与项目场景裁准层。**双份骨架册**——docs/standards/security-review.md 拷入 assets/standards/（assets 内第五册、首个「本仓正源 ↔ assets 拷贝」双份标准册，既有四册语言 starter 单源模板不升双份）；改动落正源、同步用整文件复制（dual-copy-assets 纪律），发布面 verify-pack 第四查（正源与拷贝逐字相等，不等即拒绝发布并报出差异）+ 开发面常驻逐字一致断言双守护；前置校验清单覆盖骨架册（缺即停止报告安装损坏）；目标项目定制一律进场景清单不落骨架册内——骨架册升级 = 套件资产整体替换，干净无合并。**决策 5「安全场景层」**——独立决策点（不扩展决策 3「编码标准来源」：标准来源与场景裁准不同维），执行顺位在决策 3 之后（决策 3 导入的自有标准若含同名安全标准册，决策 5 同名三态自然判定，无需特例）；必须问 + 带默认建议（生成）+ 扫描已答的只复述不重问。**场景适用性清单**——确认生成后按仓库扫描画像生成 docs/standards/security-review-scene.md，自 assets 内模板画像填充（执行体不凭记忆手写），四段固定：①头部覆盖声明（本清单在基线册兜底判据句之上显式覆盖生效；判定形态——八面八类、坏味道形态、核验义务、定级两级本体、两段式程序——仍以骨架册为准）②命中面清单（八面中项目实际拥有的面，逐面一行附证据信号）③休眠类别标记（八类中项目不可达类别逐类标注附休眠依据）④过期信号条款（finding 判入休眠类别 = 清单过期：该 finding 附「场景清单过期」提示并指向重跑 setup-workspace；休眠不豁免核验义务，阻断判定、核验记录三选一形态、定级两级照旧）。**画像映射正面证据制**——扫描信号逐面判可达，全部是「正面证据即可达」形态；类别休眠 = 该类全部适用面无任何正面信号，存疑（信号缺失但不可判定面不存在）不休眠。**同名三态**——目标项目已有自有完整安全标准册（同名 security-review.md）→ 不拷骨架、不生成场景清单（报告「保留：项目自有安全标准册优先」，dev-review 装载自有册）；已有同名场景清单 → 不覆盖（报告「保留」）；两者皆无 → 拷骨架 + 按画像生成（报告「补缺/覆盖」）。**逐仓与升级**——多仓工作区每入册成员子仓库逐仓扫描画像逐仓落装、逐仓判三态（成员各自技术面不同场景清单逐仓不共享，非成员目录零接触）；升级重跑骨架册整体替换以场景清单在场为前提判别（场景清单与骨架册安装同原子——三态分支 3 才生成两件、分支 1 自有册态永不生成场景清单：场景清单在盘 = 同名册为套件骨架可能旧版 → 整体替换报告「覆盖」；场景清单不在盘的同名册一律按自有册保留不替换，报告「保留：项目自有安全标准册优先」；场景清单在盘而同名册不在 → 补缺拷贝报告「覆盖」；逐仓场景清单即逐仓痕迹，多仓逐仓同规则）、场景清单本身照同名三态不覆盖（报告「保留」）。**接入与零改动**——场景清单经 dev-review 轴定义行「项目安全标准册（存在时装载）」槽位自然接入，装载「骨架册 + 场景清单」两份材料，dev-review 条文与基线册判定形态零改动。**本仓不自吃狗粮**——维护仓 docs/standards/security-review.md 正源在同名三态下判自有册优先（零特例），维护仓场景裁准走蓝图治理不走场景层。
- **注意**：实现时先检查 `~/.zcode/skills` 与 `~/.agents/skills` 的镜像关系，确认技能实际生效路径。

### 11.2 sdlc（总控）

- 只读调度，不写产物。默认模式：调 `check.sh phase` + `frontier`，按固定结构报告——**当前阶段**（need/spec/工单各处于什么状态）、**可做的事**（frontier 工单、等待用户决策的点）、**被挡在哪**（最近一处不满足的门禁：缺什么 + 指路哪个技能）、**循环状态**（逐 need 报轮次进度：当前 round 是否已验收、验收报告里残余风险几条、是否建议开下一轮）、**运行中 worktree**（v1.16：`git worktree list` 发现 `run/` 前缀分支，逐分支读票状态列出；无运行时一行空态或省略，零写入不变）。
- `next` 模式：自动推进到下一个决策点为止（§8）。路由表（盘上状态 → 下一个该调用的技能 → 停在哪）落技能 `references/next-mode.md`，按优先级匹配、命中即停；路由表行 3（implemented 工单已有 approved 评审覆盖 → dev-ship）的停点 = 合并候选验收 rejected 停点（指路 /dev-fix）+ 合并确认（单向门），行 10 不变（工票全 done 无 acceptance → dev-accept 缺省形态，承接已合并 spec 补验收）（v1.55）；多张 ready 工单必须问询（带默认建议——同属一张 approved spec 时默认整 spec 编排调 dev-execute，选单票则按 dev-implement 规定由用户点名、总控不得代挑）；目标技能未安装 → 报告断链并指路（蓝图批次或按 METHOD.md 手动推进），禁止越权代劳其写入动作。
- **上下文 token 水位线**（`references/context-watermark.md`）：每次调用目标技能前评估会话上下文 token 用量占窗口的百分比——**绿 <30%** 正常推进；**黄 30%–50%** 只推进单阶段、出口不自动串联下一技能；**红 ≥50%** 停止推进，建议新开会话重跑 /sdlc 从盘上续接。拿不准按更高档执行；水位收窄的是推进距离，不是决策纪律。
- **RUP 阶段判读（v1.10）**：默认模式报告追加"项目阶段"一句，按 need 的轮次与验收状态对齐 RUP 四里程碑，锚点全部复用现有状态（零新增状态、零新增门禁，纯判读层）：**LCO** 生命周期目标 = need confirmed（"值得做"已拍板）→ **LCA** 生命周期架构 = round 1 验收通过（架构基线立住、最大风险消掉）→ **IOC** 初始运行能力 = 每一轮验收通过（可运行增量检查点）→ **PR** 产品发布 = need fulfilled（发布退出，循环收口）。配套**工作流强度表**（初始/细化/构造/交付四期 × clarify、spec+design、plan+implement、review+ship、accept 五组技能的 ●◐○ 强度）用于建议措辞：如构造期 design 默认跳过（除非冒出新 ADR 级决策）、clarify 不重开、重心在 implement/review。RUP 重量级仪式（SAD 文档、阶段评审门禁、九工作流映射技能）不接。
- 触发句写宽："当用户问'现在该做什么''下一步''项目进展'，或要求继续推进开发流程时使用"。

### 11.3 ref-writing / ref-testing / ref-implementation / ref-review

- 内容要点见 §7.1；每个 30–60 行，格式=内嵌范例 + 反例对照（好/差并列展示），比抽象规则更有约束力。ref-implementation 例外放宽至 ~70 行（v1.61 注释标准增补——内嵌范例是既定约束力形态，不为其精简既有范例）。
- frontmatter description 注明内部参考身份句（"内部参考，不独立响应请求"，§7.3）；被谁在何时加载不进 description，落 §7.2 引用矩阵与各流程技能正文装载行。
- **ref-testing 两级结构（v1.4）**：SKILL.md（≤60 行）只留总标准、通则、六场景路由表、反模式表与自查口令；references/ 六文件（red-green / table-driven / integration / e2e / stress-capacity / chaos）各 30–60 行，统一骨架=首句声明加载时机 → 好用例标准 → 好/差对照 → 反模式 → 自查口令。进入具体测试场景前才 Read 对应文件，一次只载一个（按需加载先例：sdlc 的 next-mode.md、setup-workspace 的 references/ 声明）。

### 11.4 dev-spec

- **输入**：当前对话 + need（若存在；不存在时先建议跑 dev-clarify 或直接从对话综合，但须在 spec 里注明来源）。
- **流程**：探索代码库 → 用 GLOSSARY 词汇、尊重相关 ADR → 起草固定模板（§6.3）→ 与用户定分轮范围（读 need 的假设与风险表）→ `check.sh validate` 过 → 用户批准（决策点，须显式确认）→ status: approved → publish → 建议进 dev-plan。
- **调研引用**：装载上下文读 need 需求文件夹内的调研报告（`research-<NN>-<slug>.md`，存在时装载）；实现决策依据调研报告结论时在该条注明报告编号——依据条条指得回一手来源。
- **门禁**：出口 = validate 通过 + 用户批准记录（approved 日期）。验收场景必须覆盖 need 全部 FR，集成级场景显式标记。收口批（置 done 同批）的投影记账随批须含票级 → 聚合单映射行——票无独立单也落绑定行（聚合化后票不单独投影；清扫先于推送时 pre-push 幽灵引用回退查账依赖该行命中，v1.73 复盘 20261221-f6b7 采纳 2）。
- 落盘前加载 ref-writing。

### 11.5 dev-plan

- **输入**：approved 的 spec。
- **规则**：拆 tracer-bullet 垂直切片（每片切穿全部层、可独立演示、大小适配单个新会话上下文）；给阻塞边；`[FR-N | 工单级]` 场景映射进工单验收标准，**拆不进单票的场景必须显式留给集成级清单**；宽泛机械重构（重命名/改共享符号类型）不硬塞切片，按 expand–contract 序列拆（先并存、分批迁移、最后收缩，每批保 CI 绿）；拆票逐票落**改动面**行（预估触碰的文件/模块清单，口径 = 目录或模块名，不写行级路径）；**同层票改动面互斥**：同层两票改动面相交 → 并票 / 标 blocked-by 串行 / expand–contract 重切三选一，落盘后同层票改动面互斥，并行实现后合回不再常态冲突；互斥判定属会话内判断，不进门禁（validate 不受理票正文行，check.sh 零改动）。
- **决策点**：拆分粒度（含同层改动面互斥处置三选一）、阻塞边正确性，向用户展示编号清单确认。
- **出口**：每张工单 validate 通过（验收标准齐、依赖无环）→ publish → 名下全部票数 ≥2（需求文件夹内 spec 指向本 spec 的工单，不分状态，与开工门禁 overview_gate 同口径）自动链式进 dev-overview（携带 spec 编号免点名合成，走查归置清零）后再提示 frontier 与开工点名；单票直接提示 frontier；衔接被推迟走查或会话中断 → 指路 /dev-overview（draft 在盘，重入从走查续接）（v1.31）。

### 11.6 dev-implement

规格即 §12 范文全文，按它实现，不再另写。

- **fix 票入口建现场分叉（v1.60，FR-1 治理承载，spec 20261213-0935）**：工单 `type: fix` 的开工在既有入口门禁（票 ready / spec approved / 依赖齐）全部通过、票翻 in-progress 之后，先核对隔离现场再进实现——**无现场 → 问人**（默认建议建现场；用户显式拒绝 → 豁免：票 Progress 留痕「用户显式豁免，主工作区直修」+ 并发互踩风险亮牌一次，走现行主工作区路径、行为零变化，风险单向落在豁免侧）→ **按分册建现场**（位置与建步全套按 docs/standards/worktree-lifecycle.md：建前 `git worktree list` 查重 → `git worktree add` → 建后核对条目在位；目录 `<repo>-runs/<fix票ID段>-fix/`、分支 `fix/<fix票ID段>`，目录名与分支名同构）→ **物化过程档**（需求文件夹过程档——ticket / review / acceptance / overview——盘上复制进现场，untracked 不进任何提交，ADR 0003 裁决 1 收编——清单 = 门禁输入目录全集，不新增不改清单）→ **现场目录内推进**：实现、测试、提交、`check.sh all` 一律在现场目录内进行，主工作区保持零改动；票状态翻转落在物化副本上，现场内提交带 `[#<fix票ID段>]` 过物化 commit-msg 门（门禁与 hooks 零改动）。**有现场 → 视为重入续办**：进既有现场不重建（need U3）；票 ready 但现场在盘的失配态亮牌一次，按现场续办并把票对齐 in-progress。feature 票与手动直调路径零改动（不建现场不物化，need D1）；dev-fix 出口契约零改动（仍立即调 dev-implement）。

### 11.7 dev-review

- **评审轴清单制（v1.24；v1.68 实加安全轴）**：评审轴 = 轴名 + 判断依据（该轴允许装载的材料清单）+ 产出节。当前清单三条：标准轴（判断依据 = CODING_STANDARDS.md + ref-implementation 标准 + ref-review 坏味道基线 + 评审 diff，repo 文档化标准优先、工具已强制的跳过；产出节「标准轴 findings」，回答写得对不对）+ Spec 轴（判断依据 = 每张工单全文 + 其 spec 对应章节 + 评审 diff，只查缺失、走样、超范围；产出节「Spec 轴 findings」，回答做的是不是要的）+ 安全轴（判断依据 = 项目安全标准册（存在时装载，无则槽位空转、由基线册兜底）+ 安全审查基线册 docs/standards/security-review.md + 评审 diff + 轴内机械检查清单（初始恰 gitleaks 一项；子代理逐项执行，任一所列工具不在场或执行报错视同不可用——评审报告评审形态行声明降级、轴照常出具 findings）；产出节「安全轴 findings」，回答改动是否引入安全缺陷；spec 20261219-7aed）。
- **每轴恰一个独立子代理（强制，v1.24）**：具备子代理原语时每轴派发恰一个子代理，子代理只装本轴判断依据所列材料——禁止单一子代理串做多条轴，禁止评审执行体亲做任一轴；并行派发优先，宿主并发受限时串行逐轴派发，隔离靠独立上下文保证、不因串行而破。无子代理原语时逐轴先后亲做：一条轴 findings 全文落稿后才进下一轴，轴间不复用中间结论，评审报告声明降级形态。聚合方只聚合：分轴出具、不合并重排、不互相稀释、不重审不改写。加轴 = 清单加项 + 报告加节，派发与聚合条文零改动。
- **出口（v1.27 补 blocked 生产者侧语义）**：各轴阻断项均为零 → review status: approved → 自动准备 PR（进入 dev-ship 前半）；有阻断项：机械问题自动修复后重审（报告可暂存 draft，复审后置 approved），**设计级问题（接口/边界级，须与工票作者定方案）→ 报告 `status: blocked` 落盘**——blocked 是评审的合法终态出口（validate 词表受理），不是失败态：方案落定、阻断项核销后复审转 approved；blocked 评审不计 pre-push 覆盖（覆盖口径只认 approved），指路 /dev-implement 与工票作者定方案（异常流，不停评审留痕）。
- **编排模式（v1.16，为 dev-execute 而设）**：调用入参显式指定工单编号与 diff 基线（运行分支）时，评审范围只取入参工单、出口止于"报告 approved"，**不自动调 dev-ship**——PR 由编排方在运行末统一准备；无编排入参时单票路径逐字不变。评审报告 `branch` 记票分支、`tickets` 记入参工单，pre-push 在运行分支按覆盖面机械校验。无人值守编排下设计级阻断不问人：处置归编排方值守模式语义（有人值守图内停下问人 / 无人值守自主定方案 + 留痕，评审报告照常 `status: blocked` 落盘后随处置翻转）。
- **编排模式（v1.16，为 dev-execute 而设）**：调用入参显式指定工单编号与 diff 基线（运行分支）时，评审范围只取入参工单、出口止于"报告 approved"，**不自动调 dev-ship**——PR 由编排方在运行末统一准备；无编排入参时单票路径逐字不变。评审报告 `branch` 记票分支、`tickets` 记入参工单，pre-push 在运行分支按覆盖面机械校验。
- 评审执行体保持薄上下文（v1.24）：只装派发所需（范围工单清单、spec 指针、diff 概貌），判断依据材料由各轴子代理按清单装载；ref-review + ref-implementation 随派发传轴子代理。

### 11.8 dev-ship

- 交付链序（v1.55 对齐编排路径 v1.35 排布——合并候选先验收、passed 才卡合并门；dev-review approved 后继续）：入口门禁三条件（重入判定先行〔在途态枚举：验收报告 `draft` → 续接验收，从没有结论的场景继续；`rejected` 终态 → 指路 dev-fix，修复合回后带重验声明重入；`passed` 而未合并 → 跳过验收段直接进 PR 与合并确认段（已 passed 判定不回滚）；已合并 → 收尾补齐〕、确定评审 approved、工作树干净）→ fresh 全量检查（验收前独立步，输出同时承载 dev-accept 编排形态"预演绿"判定与 PR Evidence，不重复跑——need A2）→ **合并候选验收**（Skill 工具自动调 dev-accept，随派发声明承载 = 合并候选 = 当前待合并分支、spec 编号随派发单直达；编排形态五条件机械满足：spec approved、工票全 implemented、逐票评审 approved 在盘、预演绿 = fresh 全量检查输出、当前分支 = 当前待合并分支；**passed 判定即停，不即时走收口序列**）→ PR 准备（正文模板：`## Summary`（用伪代码/调用树/文件树/mermaid 选最小可表达视图）+ `## Evidence`（Before/After 证据 + 验收报告编号、终态 passed 与硬伤/瑕疵结论摘要）+ `## Merge Danger`（单向门/双向门 + 影响半径；判定对象是改动本身的功能可逆性——合入后回滚的路径与代价，分支与工票清理等流程惯例不作判定依据））→ **PR 检查终态门**（v1.66，见「PR 检查终态门与主干健康读数」条）→ pre-push 门（v1.55 从入口移至此——PR 后合并确认前，子命令机械校验语义零改动）→ 合并确认（单向门，必须问人）→ 执行合并 → 该 spec 全部工单 → done（落盘不提交，ADR 0003 裁决 3 不动）→ **承载调用 dev-accept passed 出口固定序列**（蒸馏五路 → 清扫 → spec 置 done → 恰一个 [trivial] 原子提交，序列内容与固定序零改动——ADR 0002；判定权归 dev-accept，dev-ship 只承载调用时点）→ fulfilled 门停点留人（沉默不算接受残余风险）。
- **rejected 出口**：验收 rejected → 停下，验收报告终态落盘，缺陷指路 dev-fix，不进 PR 准备与合并确认门（rejected 的改动停在待合并分支上，主分支零污染）。
- **PR 检查终态门与主干健康读数（v1.66，复盘 20261219-f581 采纳 C1）**：三处观测点，红即停。① **入口读主干健康**：入口门禁后读 BASE_REF 最近一次 CI run 的终态（GitHub / GitLab 出口用 `gh` / `glab` 等价命令；local 出口或仓库无 CI 工作流时如实声明「无 CI 观测面」后跳过）。非 success 即停下报告红项、指路修红；用户显式豁免并在 PR Evidence 留痕后才续接，沉默不算豁免——修红交付自身经豁免续接。② **合并确认前等 PR 检查终态**：PR 准备后等 PR 自身检查至终态（GitHub：`gh pr checks <N>`），未终态不进合并确认；非 success 停下报告、指路 dev-fix。③ **合并后观测**：执行合并后观测 BASE_REF 触发的 run 至终态，结论写入收口留痕；红即停下报告红项，收口序列不带着主干红继续。
- **fix 票合并单向门后清现场（v1.60，FR-5 治理承载，spec 20261213-0935）**：dev-ship 对 fix 票执行合并（用户确认的单向门）后，收口序列加三步：① **同步评审报告回主工作区需求文件夹**（ADR 0003 裁决 4 同款，先于任何现场删除）；② **主工作区票置 done**（盘上落盘不提交，ADR 0003 裁决 3 同款）；③ **清现场**——先 `git worktree remove` 后 `git branch -d`（分支已合并放行、拒删即停问人，`-D` 与 `--force` 不进机械路径），末一个现场清完目录空则移除目录（4410「清」步全套顺序）。合并前出现清理意图被清理门拒绝——验收未 passed 或合并未执行不清理，现场保留供返工。
- **决策点**：合并确认（单向门，必须问人）。
- spec 的 done 不归它亲判（判定与序列归 dev-accept，dev-ship 合并后只承载调用时点）。

### 11.9 dev-accept

- **触发**：spec 全部工单 done 后自动（dev-ship 链）或手动；编排形态调用（调用方随派发声明承载 = 合并候选——dev-execute 收口链或 dev-ship 合并确认前调用）在工票全 implemented 时触发（v1.34 立契约、v1.54 触发源扩展，见「验收承载声明与重验入口」条）。
- **做什么**：两轴验收——验收执行按验收轴清单派发每轴恰一个隔离验收代理（使用方走查轴 + 安全组合走查轴，两轴视角隔离互不稀释）；使用方走查轴 = 使用方视角实操验收，只装使用方走查轴材料清单（need 全文、spec「验收场景」节、design「界面设计」节述标与需求文件夹 assets/ 原型、BASE_REF 集成后交付物，无述标时补工单「验收标准」节；禁装工单 Progress、实现交接、实现会话上下文），按介质规则真实操作集成级场景取证（Web → 浏览器实操、CLI → 真实终端调用、API/库 → 真实调用取输出、文档 → 打开阅读、数据 → 真实查询取结果；集成级场景取证命令出具 / 执行前，先读目标测试套件的执行约束声明（如顺序敏感迁移套件声明禁选择性执行），按套件声明语义取证——选段输出不得作场景判定依据；浏览器原语按可用性三态处置、以工具自述为准，不新增探测手段：子代理可用 → 隔离优先，Web 场景仍由使用方走查轴隔离验收代理承载（两轴各恰一承载——安全组合走查轴介质面为文档与 CLI，无浏览器场景）；仅主会话 → Web 界面场景由当前会话亲做亲判——真实操作浏览器、截图与操作记录取证，报告首行声明混合验收形态，派发单注明"浏览器场景由执行体承载，验收代理不涉 Web 场景"，亲做时禁装清单对执行体同样生效；确无可用原语 → 降级路径——启动服务 + 脚本 + 截图，报告声明降级；子代理看不到工具自述，派发单须随附宿主介质能力声明三态：子代理可用 / 仅主会话 / 缺失）；逐 FR 核销；关联原型三档核销（基本完成过 / 缺失或比原型差挂 / 更优过）；发现按硬伤 / 瑕疵分级（硬伤 = 功能缺失、操作行为不符预期、比原型差，阻塞；瑕疵 = 不影响完成任务的样式文案措辞，留痕不阻塞）；运行 `check.sh all`；写验收报告（§6.5：场景结果/假设验证/残余风险/下一轮建议），场景行证据 = 按介质分派取材的可复核实物（§6.5 分派表：Web 截图落盘归档内嵌（内嵌 = Markdown 图片语法 `` ![场景-<N>](assets/<报告ID>/场景-<N>-<说明>.png) ``，路径文字不算内嵌） / CLI 命令输出退出码 / API 请求响应 / 文档行号 / 数据查询结果），证据附件统一落需求文件夹 assets/<验收报告ID>/（文件名"场景-<N>-<说明>"前缀绑定场景行），报告首行尾缀证据归档声明，纯叙述不得判过；图片证据只认内嵌图形态，`check.sh validate` 对图片路径文字与「归档目录含图片而零内嵌」报红（v1.65，v1.67 收紧）。
- **安全组合走查轴（v1.69 实加，验收轴清单恰两条）**：轴名「安全组合走查轴」；判断依据 = 项目安全标准册（存在时装载，无则槽位空转、由基线册兜底）+ 安全审查基线册（docs/standards/security-review.md）+ 覆盖本轮全部交付改动的 diff + 轴内机械检查清单（初始恰 gitleaks 一项：`gitleaks detect` 对全量 diff 扫描；任一所列工具不在场或执行报错视同不可用，「安全组合走查」节内声明降级，形如「安全组合走查轴纯 LLM 降级：无 gitleaks」，轴照常出具）；产出节「安全组合走查」；回答「各票改动组合后与既有代码组合的集成态是否引入安全缺陷」。组合判定不新增类别库——基线册八面八类体系与两段式程序在全量 diff 上直接应用（第一段按全量 diff 技术面定命中类别子集、第二段逐类判定），组合链缺陷（票 A 入口 × 票 B 校验改动）落②访问控制与授权既有形态，「组合来源（两票各自合规）」不构成豁免，基线册「缺失类处置」既有语义覆盖组合态（核验对象 = 当前集成候选状态）；材料与核验义务与票级安全轴（v1.68）完全同款——阻断 finding 必附实证核验记录（复现命令 / 探针调用 / 最小复现说明三选一，含命令与输出摘录），无核验记录的阻断 = 验收出口违规，核验不实（最小复现未复现）降为建议或不出具，建议级免核验但须引基线册类别依据；出口映射 = 组合阻断 finding（实证核验过、集成态可复现）归硬伤判据 → rejected 机械执行、缺陷指路 dev-fix，仅建议级留痕「安全组合走查」节并折进残余风险归纳、passed 不受阻，零命中「命中面：无 / 命中类别：∅」空节合法；每轮验收全量触发不设改动面条件；两形态 diff 取法——编排形态 = BASE_REF..声明承载分支，缺省形态 = 票合回点归集（spec 名下每张工单在 git 历史检索提交信息含工单 ID 的合回提交，最早合回提交的第一父提交为轮起点、「本轮交付 diff」= 轮起点..HEAD 全量 diff，同窗并行合入属「与既有代码组合」判定对象的自然超集；任一工单检索不到合回提交停下请用户给轮起点，不猜）（v1.69）。
- **非绿先归因（v1.66，复盘 20261219-f581 采纳 K1）**：取证遇到任何非绿（fail 或 skip）先归因后判定。① 逐条引用报因原文——skip 取 `# SKIP` 行、fail 取 error 文本——按报因归类；按文件或位置归类不构成归因。② 「预存 / 环境性」判定须附参考环境证据：CI run 结论，或修正环境后的基线绿。同一环境内的两边对照只证明「非本次交付引入」，不得单独作为预存依据。③ 验收场景 Then 条款未满足即 rejected，不得以注记放行；环境红先修环境、重取证据后再判——环境归因红（附 ② 参考环境证据）修环境、重取证据后续跑该套件；非环境性红仍按承载分流即停指路 dev-fix、不续跑。
- **出口**：passed/rejected 按分级判据机械执行：无硬伤且 `check.sh all` 全绿 → passed（瑕疵留痕不阻塞）；存在硬伤或检查红灯 → rejected（「检查红灯」含验收场景 Then 条款点名的检查命令，如 `pnpm test`，不限于 `check.sh all`——v1.66）。passed → spec → done；若为末轮且成功标准核销、无未接受风险 → need → fulfilled——fulfilled 门留人显式确认，沉默不算接受残余风险（无人值守下判定由 AI 按判据作出、fulfilled 门不豁免）。rejected → 缺陷开 fix 工单（dev-fix）、范围问题进下一轮建议。收口批的投影记账随批须含票级 → 聚合单映射行——票无独立单也落绑定行（聚合化后票不单独投影；清扫先于推送时 pre-push 幽灵引用回退查账依赖该行命中，v1.73 复盘 20261221-f6b7 采纳 2）。
- **验收承载声明与重验入口（v1.34 立契约，v1.54 调用方与重验触发源扩展）**：验收承载由调用方随派发声明，dev-accept 不新增探测、门禁判据按声明分流——调用方随派发声明承载 = 合并候选（调用方 = dev-execute 收口链，指向运行分支；或 dev-ship 合并确认前调用，指向当前待合并分支），按"spec approved + 工票全 implemented + 逐票评审 approved + 预演绿 + 当前分支 = 声明承载分支"放行（"预演绿"在 dev-ship 调用下由 dev-ship 链序中验收前一步的 fresh 全量检查输出承载，与编排路径收口门禁 fresh 全量检查同位语义），不要求工票 done 与 BASE_REF；单独手动调用不声明承载，缺省形态现行门禁语义逐条不变（工票全 done + 当前分支 = BASE_REF）；声明机械可校验（当前分支 = 声明承载分支，不符即停）且写入验收报告首行形态行（"承载 = 合并候选（运行分支 / 当前待合并分支）" / "承载 = BASE_REF"）。重验入口（仅编排形态）：重验声明（dev-execute 收口链重验环或 dev-ship 重入随派发声明）+ 上一份报告 rejected 终态 + fix 票 approved 合回且预演绿，三条件齐 → 允许开新验收报告（标注重验轮次、引用前轮报告编号，旧报告不回改不删除）；无重验声明"rejected 即终态不重开"原样保留；重验上限一轮与自动 fix 票入图归 dev-execute 收口链（随票 20261110-a013 落）。
- **决策点**：开不开下一轮（带默认建议）。
- 落盘前加载 ref-writing。

### 11.10 dev-retro

- **触发**：用户手动（复盘、回顾、审计豁免请求）；无上游状态前置，不进自动串联链——复盘是反馈回路的终点。
- **输入**：复盘范围内的 git 历史（默认自上次复盘报告以来，无则自仓库首次提交）、评审报告"留档供 retro 参考"条目、验收报告残余风险与下一轮建议、用户口述主题。
- **审计规则**：[trivial] 提交逐条对 diff 判定，结论三态合规 / 滥用 / 存疑（基准 = GLOSSARY"限 typo 与纯文档改动"；滥用信号 = 正文无豁免理由、涉及非文档文件、规模明显超出小修）；subject 既无 `[#NNNN]` 又无 `[trivial]` 的提交 = `--no-verify` 嫌疑信号（§3 诚实边界的兜底审计）；审计结论必须引用 diff 证据，只凭 commit message 不下结论；通道判定细则与「受守护文本钉点同批翻转」例外见 `docs/standards/commit-channel-selection.md`（v1.66）。
- **出口**：改动清单三分类——标准修订（CODING_STANDARDS.md / docs/standards/ 增量条目）、检查增补（蓝图 + assets/check.sh 双写）、技能修订（先蓝图规格节后技能文件）——经用户逐条采纳后落实；复盘报告落盘 `docs/retros/`（frontmatter 仅 `id`/`status`/`created`，draft → done，不进 check.sh 门禁）。无下游自动串联。
- **采纳项落实形态核验（v1.66，复盘 20261219-f581 采纳 K2）**：采纳项的义务主体若是执行代理——执行合并 / 推送的 dev-ship 与 dev-execute、执行验收的 dev-accept——落实形态必须是技能步骤或机械门。只落蓝图规格节、README 或标准的义务对执行代理不生效，不得记为已落实。延后落实的部分（「随后续票」「另行开轮」）须有载体：在盘的 spec / 票，或改动清单里标明待办的行；没有载体不得写已落实。报告「采纳与落实」节逐条写明落实形态与载体。
- **决策点**：复盘范围（带默认建议）；采纳哪些（逐条带默认建议，沉默不算确认，不采纳的记录理由）。
- 落盘前加载 ref-writing。

### 11.11 dev-fix

- **触发**：dev-accept rejected 指路、门禁对 done 工单的拒绝文案指路、用户直接报缺陷（"这个 bug""修复一下""线上出问题"）。
- **定位**：分诊定级 + 开 fix 票 + 转入实现链；**不自带实现循环**——失败测试先行（复现）、红绿修复、全量回归全部复用 dev-implement 的既有纪律，终经其出口到达 dev-review。
- **流程**：确定归属 spec（approved 或 done 均可，check.sh ticket 已受理；无法归属任何 spec = 需求缺口，指路 dev-clarify / dev-spec）→ 分诊定级（阻断 / 重要 / 一般 / 轻微四档，操作定义写进票；轻微且纯文档走 [trivial] 不开票，源码缺陷一律开票）→ 处置决策（现在修 / 排期——票保持 ready 进 frontier / 不修——记录理由）→ 开 `type: fix` 票（做什么 = 期望 vs 实际 + 复现路径；验收标准 = 失败测试转绿 + `check.sh all` 全绿）→ validate 通过 + publish → 处置为现在修则**自动调 dev-implement**。
- **决策点**：定级与修复时机（带默认建议，沉默不算确认）。
- **重入**：盘上已有 `ready` 的 fix 票 = 分诊已完成，列出让用户点名续接（禁止代挑）；`in-progress` 的 fix 票属 dev-implement 的重入域，dev-fix 指路不抢。

### 11.12 dev-design

- **触发**：用户手动（系统分析、技术设计、方案、架构决策请求）；不进自动串联链的必经路径——design 是可选产物（v1.9 口径延续）。
- **双形态入口判定（v1.42）**：① **重入判定先行**——盘上该 need 或 spec 名下存在 draft / analyzed 的 design → 续接不重起草；② **形态判定**——用户点名 need 编号（或存在恰一张 confirmed need 且点名做分析）→ **分析形态**；用户点名 spec 编号（或存在恰一张 approved spec）→ **方案形态**；confirmed need 与 approved spec 并存 → 请用户点名，禁止代挑。既无 confirmed need 也无 approved spec → 停止并指路（无 need → /dev-clarify；有 need 未有 spec → /dev-spec），零产物。
- **分析形态入口亮牌（信号清单，可拒绝）**：六信号——need 涉多角色 / 数据沉淀 / 状态流转 / 外部系统对接 / 流程分支多 / 多子域术语歧义；信号命中 → 亮牌清单 + 默认建议做系统分析，用户点名决定；清单不命中 → 亮牌拒绝、零产物、指路 dev-spec；信号命中但用户否决 → 放行直进 dev-spec。方案形态保留现「值得做判据」（ADR 三条件或结构非显而易见）不变，不命中 → 亮牌"这张 spec 没有设计级问题，直接 dev-plan 更省"，用户坚持才做。
- **做什么（同一张 design 产物两段续写，共同设计动线，§6.5 要点）**：**定视图**——探索代码库（既有实体 / 流程 / 存储入图作起点，图中标注区分既有与新增）后按 need 场景从候选视图池选定候选集与默认建议，亮牌请使用者增删确认，确认前零产图；方案形态默认节集合照 §6.5，定节亮牌时使用者可点名裁剪。**概念层分批拍板**——定视图确认后分批询问使用者拍板：分析形态批序 = 实体/术语命名 → 关键流程走向；方案形态批序 = 模块划分 → 依赖方向；上一批答案决定下一批问什么，每批 3–5 问、陈述句确认优先、能查证不问人（校准阶梯沿用 §11.13），ADR 级取舍以 ≥2 具体选项呈现；每批拍板随答案写入「共同拍板记录」节，draft 态即落盘，中断重入从盘上续接、已拍板项不重问。**画所选视图**——只画所选视图，未选视图对应节不落盘、无占位空节。**走查当场问**——沿 need 场景节逐条 Given/When/Then 在所选视图上走查并留走查记录；走不通当场问人二分处置：need 场景漏写 / 写错 → 指路 dev-clarify 补正后续走（本轮暂停，缺口留痕，need 本体不回改）；设计层可解 → 当场给 ≥2 选项拍板续画；两种处置均留痕「缺口与矛盾」节。**当场呈现**——每次触发（分析段 / 方案段）的最终回复内嵌：全部所选视图 mermaid 图 + 方案要点 + 逐图设计说明 + 走查与缺口结论（使用者不打开盘上文档即可判断）；中间拍板以文字陈述句承载，图最后一次性呈现。**终确认（两道门）**——用户显式批准才置状态，沉默不算批准，批准内容 = 对共同拍板记录与最终呈现版本的终确认：分析形态走查通过（**第一道门**）→ design `status: analyzed`、追加 analyzed 日期 → 指路 dev-spec（不自动串联）；方案形态输入 approved 的 spec（重点实现决策、测试决策、验收场景）+ docs/adr/ 既有 ADR（新决策不得与之无声冲突），命中三条件的决策逐条落 ADR（背景 / 决策 / 后果，status: accepted；被取代的旧 ADR 置 superseded 并追加日期），方案批准（**第二道门**）→ design `status: approved`（frontmatter 补 `spec` 字段，文件名去 ID 化（`design-<slug>.md`，谱系归属锚 = 需求文件夹成员资格——谱系权威记录是 frontmatter 父引用字段，§5.6 / METHOD §4.2 既有规则）→ 指路 dev-plan（不自动串联）。**改后重呈现**——终确认前使用者提意见改动图 / 方案 → 改完重新呈现再确认，批准以最后呈现版本为准（盘上文档与呈现内容一致）。
- **两门制动线**：analyzed 态直接尝试推进 approved 而其 `spec` 字段缺省（spec 未 approved）→ 拦停并指路 dev-spec，顺序约束机械可校验；两道门都是决策点，**沉默不算批准**。分析段批准后为快照：后续起草发现已批准分析段有错 / 过时 → spec「实现决策」节逐条记「偏离设计点 + 理由」，分析段不回改；偏离属 ADR 级（难逆转 / 真权衡）→ 升格记 ADR。
- **缺口与矛盾归置**：缺口逐条留「缺口与矛盾」节；dev-spec 起草时读到该节 → 逐条与用户确认后归置（落本 spec / 列入下一轮建议 / 判定为非目标），归置结论留痕（接线随 §11.4）。
- **下游消费接线**：该 need 名下存在设计产物时——dev-spec 实现决策引用其结论不从零重写、dev-plan 切片边界参照其对象 / 流程边界、dev-implement 开工装载清单含设计产物、dev-review Spec 轴材料含设计产物且偏离记录条目按显式豁免处理（四技能接线文本随下游实现票落）。
- **出口**：publish design + ADR（analyzed 与 approved 两个出口各自 publish）→ analyzed 指路 dev-spec、approved 指路 dev-plan；spec 名下无工单且 approved 则建议进 dev-plan；已有工单 → 提醒实现遵守 seam 清单。管线门禁不含 design（§11.5 dev-plan 输入只有 spec），design 的约束力靠评审与实现纪律，不靠硬门禁。
- **门禁**：出口 = validate 通过 + 用户批准记录（analyzed 与 approved 各自的批准日期）。validate 对 design / adr 只查 frontmatter 与状态，节同构靠模板内嵌保证（§6.6 ①）——与 adr 同款轻校验；design frontmatter 三态约束（draft `need`/`spec` 至少其一、analyzed 必有 `need`、approved 必有 `spec`）为机械面契约（check.sh 词表与 claim design 父参数 need / spec 二选一，随技能本体实现票落）。
- 落盘前加载 ref-writing。

### 11.13 dev-clarify

- **触发**：用户手动（"我有个想法""帮我把需求理清楚""我想做 X"）；/sdlc next 路由（全库无产物，或存在 need draft）；下游指路（dev-fix 需求缺口、dev-accept/dev-retro 开新需求）。管线入口，无上游状态前置。
- **输入**：用户的想法（一句话到一份草稿皆可）；盘上既有 need/spec（防重复立项、校准粒度）、GLOSSARY 项目术语；代码现状（先查后问的素材）。
- **值得做亮牌（入口，可拒绝）**：想法一句话可复述、无歧义、无未知 → 亮牌"直接 /dev-spec 对话综合（spec 备注注明来源）或 [trivial] 小修更省"，用户坚持才建 need——need 是思考工具，不是流程税。一张 need 只装一个想法；多想法同来各自立张、独立归置。
- **方法论亮牌（决策点①）**：按 §9 信号选主方法（可组合），开场亮牌"我建议用 X，因为 Y"，用户可否决、可中途换；确认后才 Read 该方法 references/ 文件，一次一个。方法决定怎么聊，模板（§6.2）决定落成什么样。
- **流程**：亮牌 → 装载上下文 → 按校准阶梯分层采集（业务→用户→系统，每批 3–5 问，答案随聊随落盘，上一层答案决定下一层问什么）→ 三路归置 → 定稿。
- **校准阶梯（普适纪律，横穿五法）**：开放问题按序处置，能停就停——① **查证**（代码/文档/网上一搜就有 → 自己查变事实，不问人）；② **陈述句确认**（查到了但涉意图 → 写成陈述句让用户纠错）；③ **决策卡**（要在 ≥2 个具体选项间选择 → 卡上拍板）；④ **可点 HTML 原型**（选项说不清，尤其 UI/UX → 做样品看着拍）；⑤ **转假设**（谁也定不了 → 四象限定级，round 1 最小实验裁决）。每往下一级都是"逼用户凭空想象"的成本在上升，能用上面就不用下面。
- **查证过滤闸**：转假设前必过——"5 分钟能不能查证？"能 → 查完变事实（进 FR/范围），禁止躺在假设表里；不能 → 才准转假设，并标注为什么查不了（外部依赖/要花钱/要等人）。假设表里只剩真未知。
- **决策卡（呈现层，不落盘为独立产物）**：要在 ≥2 个具体选项间选择、且查证解决不了的才升格；每 need ≤5 张，超了亮牌建议收窄范围。固定要素：**来源**（哪条 FR/场景/用户原话逼出）、**堵着什么**（不决策堵住哪些 FR）、**2–3 个具体选项**（各带"长什么样"一行 + ✅/❌ 各一条具体表现）、**选错的代价**（写可感知工作量如"半天 vs 迁移第三方插件"，不评高/低）、**来得及改到什么时候**、**默认建议**（理由必须引用用户自己的场景或原话）、**合法出口"说不清 → 转假设"**。呈现原则：**概念归 AI，图例归用户**——分类/溯源/算代价是技能的活，用户只看具体选项与图；溯源链纵向一条线（原话→场景→FR→决策）。反概念化清单（禁问法）："请权衡可逆性与影响半径"、"要考虑扩展性"、"按代价×不确定度排序"（应代之以具体代价对比、第 N 个用户出现时的差异、四象限图）。
- **可点 HTML 原型（阶梯④，细则 references/prototype.md）**：单文件 HTML（CSS/JS 全内联、零外部依赖、≤200 行），落系统临时目录不进仓库（环境支持内嵌预览则内嵌），给路径 + 打开命令；**三态必须切换可看**（正常/空/错误，各一个切换钮）、主流程可点通、异常流有入口；两方案对比 → 同文件双 tab 或并排；样品里每个写不出来的格子 = 一个待决策点，逐个升格决策卡——样品本身就是提问。纪律：样式花在状态可见性不花装饰（用户评配色 → 亮牌"视觉细节不在澄清范围"）；vanilla JS 最笨实现防偷跑成实现；用完即弃，拍板后交互走查转写进场景节（Given/When/Then）。媒介一行选：有界面 → HTML 原型（默认）；纯 CLI → 输出样例；API → 调用序列。ASCII 线框为兜底。
- **三路归置（"清零"的操作定义，§6.2 出口门禁；check.sh 零改动）**：每条开放问题必须有归属——① 有答案 → 写进正文对应节；② 答不了但可先假设 → 过查证过滤闸后转「假设与风险」，按"错了代价 × 不确定度"排序（四象限：高代价高不确定 = round 1 靶心；低代价高不确定 = 直接假设；高代价低不确定 = 先查证消掉；低代价低不确定 = 随手拍板）；③ 明确不做 → 「范围与非目标」。节内允许留**拍板记录**（实盘 need 0001 先例）：一行一条 `D2 → 结论（一句理由；去向 FR-N/假设 An/非目标）`；**"转调研" = 就地触发 dev-research**（联动时序：研究问题三要素规整 → 问题清单经用户确认 → 检索出报告 → 结论回填 need → 之后才定稿），报告作 need 正文依据与 spec 输入，不产生工单；结论回填 need 时注明报告编号；前置 = 触发 dev-research 前 need 已取号在盘（未取号先取号落草稿骨架，供报告落需求文件夹）；就地触发的执行机制 = 用 Skill 工具调用 dev-research 就地联动（不自行检索），调用时给出 need 编号；该 need 需求文件夹内已有覆盖该问题清单的调研报告 → 不重复触发，直接回填；用户拒绝联动或 dev-research 不可用 → 过查证过滤闸转假设，条目标注「未经系统调研」。
- **原型调研 × design-ui 联动（出样高保真级，need 20261220-db3f）**：原型驱动方法论选中后，到达出样决策点时用 Skill 工具就地联动 design-ui（调用携带 need 编号与决策点范围，调用方声明档位 = 高保真级），design-ui 按声明档位出样、控制权回 dev-clarify；联动被拒或不可用 → 回校准阶梯④澄清级自产并亮牌说明（澄清级规格、阶梯④纪律、references/prototype.md 零改动）；出样拍板照旧写回 need 场景节。need 定稿时对经拍板确认的高保真原型执行留档——源码快照 + 运行说明落需求文件夹 `assets/`（内部按产物 ID 分子目录）、路径记入 need 正文；need 修订重入且修订涉及原型 → assets 内同步修改并重走确认；未被下游引用的原型按 assets 知识档语义保留、不主动清理；澄清级样品不留档（用完即弃不变）。
- **决策点②**：need 定稿——完整念一遍七节请求确认，沉默不算确认；通过 → `status: confirmed` + `confirmed: <今日>`；同批对经拍板确认的高保真原型执行留档（原型调研 × design-ui 联动线，见「原型调研 × design-ui 联动」条）。
- **出口门禁**（need 未取号则取号、已取号则在既有文件成稿——首次落盘前、最迟触发 dev-research 前办）：validate 通过 → publish → need 首次 publish 后补投——对该 need 需求文件夹内已落盘、尚未投影的调研报告逐张补跑 publish（映射账本无该报告行 = 尚未投影；报告产出时 need 尚未投影、被适配器警告跳过；已投影的不重复——重复投影会追加重复评论），补投早于纯调研记账 → 提交留痕 `[trivial]` → 抛决策问题（§8 形态 2）："need NNNN 已 confirmed，建议 /dev-spec 开 round 1，范围可从假设与风险表中代价最高的圈起"——分轮归 dev-spec，只指路不代定（常规 need 与实现前调研）。**纯调研支出口（通读拍板 → 记账置 need fulfilled，不指路 /dev-spec）**——纯调研需求（报告即全部交付物，报告后无实现交付物）不经 spec / 票 / 运行管道：报告尚未交付 → 建议 /dev-research 交付报告（交付后的拍板与记账归 dev-research 出口手动形态，§11.14）；报告已交付并已随定稿回填（含就地联动产出与定稿前手动触发产出的报告）→ 定稿后请用户通读拍板，拍板 = 成功标准逐条核销、残余风险为空或经用户显式接受，沉默不算；拍板通过 → 会话记账置 need fulfilled（need `status` 改 `fulfilled`、追加 `fulfilled: <今日>`，重跑 validate 与 publish，`[trivial]` 留痕）；拍板不通过 → 不记账，说明差距并停在拍板点（need 保持 confirmed），差距归位后重走拍板。
- **重入**：盘上已有 draft need = 澄清进行中，列出候选（编号、标题、开放问题几条）请用户点名续接，禁止代挑、禁止新建；confirmed 的 need 不回 draft——用户明确要求补充时更新内容保持 confirmed，方向大变立新 need。
- **中断**：任何停下前，已确认的答案写回各节、未归置的留在开放问题，以 `status: draft` 落盘再停。状态在盘上，不在对话里。
- **产物边界（经典产物映射注记）**：SRS/PRD 即 spec（每轮一张），need ≈ Vision/立项（稳定意图、贯穿多轮）——反 BRUF 是有意设计。用例模型/数据流图/分析模型/数据字典的"实"已分别被 need 干系人与场景节、design 数据流节、spec 实现决策节内嵌（schema/状态机可内嵌并注明来源）、GLOSSARY 吸收，**不立 docs/analyses/ 类独立产物**——产物必须有下游消费者，无消费者的图文档会腐烂成第二真相源；复杂分析进 design/spec 正文（mermaid 内嵌），模板固定骨架不固定深度。唯一独立留痕的分析级产物是 ADR（有真实消费者：design 冲突检查/dev-review/retro）。副产品：新术语当场登记 GLOSSARY 项目术语章。
- **references/ 五文件**（各 30–60 行，统一骨架 = 首句声明加载时机 → 核心动作/问题清单 → 好/坏对照 → 落盘映射（聊出的东西进 need 哪节）→ 自查口令）：`viewpoint.md`（视点分析：三层下钻问题清单，含成功标准可验证化、Actor 全列出）；`use-case.md`（用例驱动：RUP 用例骨架 Actor→前置→主成功场景→扩展/异常流→后置，五部件各喂 need 一节，异常流 = 决策卡原材料）；`risk-mvp.md`（风险驱动：模糊陈述→可证伪假设操作法 + 代价×不确定度四象限，每格一句动作指令，round 1 靶心从图读出）；`prototype.md`（原型驱动：可点 HTML 原型操作法——触发信号、单文件骨架、三态切换、双方案对比、防跑偏三条、视觉出界话术、媒介选择）；`research.md`（调研驱动：内联查证/系统调研/事实核验三层分工——研究问题三要素（答什么/为什么重要/影响哪个 FR 或假设），就地联动时序（用 Skill 工具调用 dev-research 就地联动、不自行检索，调用时给出 need 编号，该 need 名下已有覆盖的报告不重复触发；报告回填 need 归本技能按三路归置在定稿前承载，并注明报告编号；纯调研的拍板与记账在定稿之后归出口门禁），dev-research 未安装时如实相告、轻量内联查证标注"未做系统调研"、只信一手来源带引用与检索日期）。
- **禁止事项**：替用户拍板；发明需求（FR 必须指得回用户原话或拍板记录，模型补写一律标"假设"）；跳过方法论亮牌，或把"说不清"悬置不归置；need 里写实现方案；样品进仓库、接真数据，或陪用户聊视觉细节；未经定稿置 confirmed。

### 11.14 dev-research

- **触发**（两进入形态）：① dev-clarify 调研驱动联动就地触发（问题清单确认后检索；need 开放问题按三要素记的研究问题，时序见 §11.13 三路归置）；② 用户手动（"调研 X""X 和 Y 怎么选""查某平台支不支持 Z"）。脊柱上有位置（§4.1）但**不进自动串联链**——sdlc next-mode 路由表不加行，调研是按需服务不是必经门禁；形态①是 dev-clarify 直接调用，不经路由表。
- **输入**：研究问题，三要素格式最佳（答什么 / 为什么重要（堵着哪个决策）/ 影响哪个 FR 或假设）；模糊请求先规整成问题清单，要素缺口问用户补齐，禁止脑补研究目标。一报告一主题，不相干的问题各立各的。**对应 need 确认**：入口确认本次调研对应的 need 编号并读其全文——dev-clarify 就地联动时取 dev-clarify 给出的编号；need 已 confirmed → 手动形态，走本技能出口（纯调研支的记账在此）；need 仍为 draft（就地联动，或 need 尚为 draft 的手动触发）→ 只交付报告、不记账，拍板与记账归 dev-clarify 定稿后的出口；该 need 需求文件夹内已有覆盖本次问题清单的调研报告 → 按 §5 重入规则处理，不另立；不在澄清中且 need 未 confirmed → 停止并指路 /dev-clarify；不可唯一确定 → 列出候选请用户点名，禁止代挑。无对应 need 的独立调研照常进行（取号不带父参数）。判据里的 §5 指 dev-research SKILL.md 的「中断与交接」节，规则见本节「重入/中断」行。
- **值得做亮牌（入口，可拒绝）**：问题单来源、5 分钟能查证 → 亮牌"这是内联查证不是系统调研"（§9 调研驱动三层分工），用户坚持才立项——报告是思考工具，不是流程税。
- **决策点（开工前必问）**：问题清单确认——完整念一遍编号 + 三要素，请求确认，沉默不算确认。调研最大的浪费是答非所问。
- **调研纪律**：① **后台代理并行**——每个研究问题派一个后台子代理检索，主会话不被长检索阻塞；无后台代理能力则前台顺序执行并告知。② **只信一手来源**（官方文档、官方 API 参考、代码本身、标准 RFC）；二手内容（博客/教程/AI 生成）只能作线索，结论须回溯一手，找不到一手如实标注"未找到一手来源，以下为二手线索"。③ **每条结论带引用与检索日期**，无引用不进报告。④ **事实与判断分离**——有出处的标事实，推断的标"判断"并写依据。⑤ **防编造**——支撑关键决策（影响 FR/决策卡）的子代理结论逐条回原文核验，一般结论抽验，对不上原文的删掉重查；禁止训练记忆冒充检索结果（凭记忆要么本次检索验证、要么明确标注"未经本次检索验证"）；检索工具不可用 → 停手如实相告。⑥ **快照意识**——报告只对检索当日负责，时效敏感的结论注明"实现时请复核"。
- **产物**：挂 need 谱系的报告落需求文件夹（`docs/features/<needId>-<slug>/research-<NN>-<slug>.md`，取号带父参数 `need <need-ID>`，谱系归属锚 = 需求文件夹成员资格，随 publish 挂对应聚合单评论；纯调研需求可按主题多张，同落需求文件夹）；无对应 need 的独立调研落顶层 `docs/research/`（取号不带父参数；need 尚未投影时（就地联动形态与 need 尚为 draft 的手动触发）报告首次 publish 会被适配器警告跳过，属预期，由 dev-clarify 在定稿、need 首次 publish 后补投，已投影的不重复；need 已 confirmed 但从未投影（定稿时投影失败或当时未配 tracker）时手动形态的报告同样跳过，遇此警告先重发 need 再重发报告；need 已投影后产出的报告随 publish 即挂），frontmatter 仅 `id`/`created`（§6.1 无状态、纯参考资料）；模板内嵌 SKILL.md（调研问题与用途 / 结论速览 / 分主体小节带来源 / 对本项目的映射要点 / 来源清单；格式先例 docs/research/0001）。validate 走 research 轻校验（无 status、无必填节），节同构靠模板内嵌保证。报告是落盘时点的快照：过期 = 重新调研出新报告，**不原地改写旧报告**。
- **出口**：落盘前加载 ref-writing；出口三件套 = validate + publish + 提交留痕 `[trivial]`。念结论速览后按下述两态归置出口：**纯调研支指路（通读拍板 → 记账置 fulfilled，不经 spec）**——判据 = 报告之后是否还有实现交付物：实现前调研照常指路 dev-spec（报告后还有实现交付物，报告只作 spec 输入、不产生工单）——实现前调研：抛决策问题指路，结论作 dev-spec 实现决策依据、方向取舍回 dev-clarify 决策卡、否掉的方案进「范围与非目标」，无自动串联、不代拍板；纯调研需求（报告即全部交付物，报告后无实现交付物）不经 spec / 票 / 运行管道，落点按进入形态分——① 就地联动形态与 need 尚为 draft 的手动触发：报告交付时 need 仍为 draft，本技能只交付报告，不记账、不写 need（结论回填 need 由 dev-clarify 按三路归置在定稿前承载，并注明报告编号），拍板与记账交回 dev-clarify 出口在定稿之后承载（§11.13 出口门禁）；② 手动形态（need 已 confirmed 后用户触发）：报告交付后请用户通读拍板，拍板 = 成功标准逐条核销、残余风险为空或经用户显式接受，沉默不算；拍板通过 → 出口会话记账置 need fulfilled——记账只对盘上已 confirmed 的对应 need 执行，否则不记账、如实相告并指路 dev-clarify；记账动作 = need `status` 改 `fulfilled`、追加 `fulfilled: <今日>`，重跑 validate 与 publish（聚合单随终态关闭），`[trivial]` 留痕；拍板不通过 → 不记账，说明差距并停在拍板点（need 保持 confirmed），差距归位后重走拍板。
- **重入/中断**：无盘上中间态——问题确认前被打断直接重开（对话态成本低）；确认后、报告落盘前被打断 → 重跑检索即可（幂等）；未落盘即未发生。报告已落盘后的重入分两形态——need 已 confirmed 的手动形态：报告已落盘而通读拍板或记账未完成 → 不重跑检索、不另立报告，读既有报告请用户通读拍板后记账；就地联动形态与 need 尚为 draft 时：该 need 需求文件夹内已有覆盖该问题清单的调研报告 → 读既有报告、把结论交回 dev-clarify 回填，不重跑检索、不另立报告。
- **禁止事项**：无来源下结论；训练记忆冒充检索；替用户拍板选型；报告里写实现方案；改动 need/spec 等其他产物（唯一例外：手动形态纯调研支出口记账，只动 status 与 fulfilled 日期，不代写正文）；原地改写过期报告。

### 11.15 dev-release

- **触发**：用户手动（"发版""打个 tag""更新 CHANGELOG""升个版本号""release 一下"）；脊柱上有位置（§4.1 交付 ship / release）但**不进自动串联链**——sdlc next-mode 路由表不加行，发布时机是人的决策不是必经门禁；dev-ship 合并收尾后不自动调它（其决策点②文案只让渡："发布点 tag 的语义化版本与 CHANGELOG 归 dev-release"）。
- **定位**：把**一段已合入主干的历史**变成**一个有版本号、有 CHANGELOG 条目、过了检查单与部署验证的发布**。输入不是单张工单而是发布区间：上个版本 tag（无 tag 则自首次提交）到 HEAD。
- **重入判定先行**：CHANGELOG.md 存在且顶部最新版本节无对应 git tag → 发布做了一半，从检查单对应断点续接（§5 中断交接）；顶部版本节已有 tag 且已推送 → 报告"v<版本> 已发布"，无可续接。
- **入口门禁（全部通过才继续）**：① 当前分支 = config.sh 的 BASE_REF，工作树干净（`git status --porcelain` 为空），与远端同步（ahead/behind 均为零）——发布只从主干打，不同步说明有未落网的内容；② 发布区间非空——`git log <last-tag>..HEAD` 无提交 → 停止"无可发布内容"，不空发版本。区间内有 ready/in-progress 工单 → 如实列出（它们在分支上，不影响主干发布），用户裁决继续与否，不硬拦。
- **装载上下文**：config.sh（BASE_REF、TRACKER）→ `git log --oneline <last-tag>..HEAD` 与 diff 摘要 → 区间内 done 工单及其 spec（变更分类的盘上依据）→ 既有 CHANGELOG.md（沿用其格式；不存在则本次懒创建）。CHANGELOG 条目落盘前用 Skill 工具装载 ref-writing。
- **决策点① 版本号确认（开工前必问）**：按语义化版本给映射建议——破坏性变更（接口/schema/行为不兼容，依据 spec 实现决策或提交明示）→ major（0.x 期按 semver 惯例 → minor）；新用户可见能力（新 FR）→ minor；缺陷修复 → patch。完整念一遍区间变更清单（逐条带工单/spec/提交来源）+ 建议版本号 + 理由，请求确认。沉默不算确认。
- **发布检查单（顺序执行，逐项留证）**：
  1. `.sdlc/check.sh all` 全绿。仓库没定义任何检查命令 → 这本身就是发现：如实报告，不静默跳过。
  2. CHANGELOG.md 懒创建骨架 + 新版本条目：Keep a Changelog 分类（Added / Changed / Deprecated / Removed / Fixed / Security），无变化的分类不写；**每条指得回工单/spec/提交**。项目清单带版本字段（package.json / pyproject 等）→ 一并同步。
  3. 发布记账提交：`[trivial]` 并写明豁免理由（版本记账，无逻辑变更）——同 dev-ship §4.3 逻辑：这是发布状态落盘，不是绕门禁（dev-retro 可审计）。
  4. **决策点② tag 与推送（单向门，必须问人）**：建 annotated tag `v<版本>`（message = 本版一句话摘要）并推送（BASE_REF 与 tag 一起推）。TRACKER=github 且 gh 可用 → 附带问是否 `gh release create`（正文取 CHANGELOG 该版本节）。**用户显式确认才执行；沉默或"都行"不算确认。**
  5. **部署验证（含发布通道纪律）**：npm 类包先确认发布通道——包设有 `prepublishOnly` 发布门的（如本套件 `@hankchen/infra`：门封死目录直发，堵「发布元数据与 tarball 包内清单脱钩」的证伪通道，npm/pnpm 双通道实证均被拦），唯一放行通道 = 门指路的 tarball 三步 `pnpm pack → pnpm run verify:pack <tgz> → npm publish <tgz>`；`--ignore-scripts` 为 opt-in 逃生口，靠本检查单纪律兜底，禁用；无发布门的包照常发布。问清部署方式与验证判据（一条可判定的检查，如冒烟命令/健康检查）；有部署 → 部署后按判据验证并报告结果；npm registry 类判据（如 `npm view` 返回新版本）须轮询重试至命中或超时（建议间隔 20s）——registry 传播延迟可达数分钟，单发非命中不判失败（v1.73；v0.8.0 实证传播约 4 分钟）；库类产物（无部署面）→ 记"不适用"；验证执行不了 → 如实报告，不装绿。结果只在会话中报告，不回写 CHANGELOG。
- **出口**：报告四件——版本号、tag、CHANGELOG 位置、部署验证结果——然后指路："要沉淀这一周期，/dev-retro。"无自动串联、不代拍板。
- **中断交接**：状态在盘上——CHANGELOG 新版本节已写未提交 / 已提交未打 tag / 已打 tag 未推送 / 未部署验证，四处断点各自可续接；tag 已推送即发布完成，不可回撤。
- **禁止事项**：未经用户显式确认打 tag 或推送；检查有红灯仍发布；CHANGELOG 条目编造（每条必须指得回提交/工单/spec）；替用户定版本号；顺手修缺陷或动源码（回 dev-fix 开票）；改写已发布版本的条目（已发布不可变，纠错走下一个版本）。

### 11.16 dev-docs

- **触发**：用户手动（"更新 README""补个使用文档""API 文档过时了""文档跟代码对不上，改一下"）；脊柱上有位置（§4.1 反馈沉淀 fix / retro / docs）但**不进自动串联链**——sdlc next-mode 路由表不加行，文档维护是按需服务不是必经门禁（dev-research / dev-release 同款定位）；没有任何技能自动调它，ref-writing 的转介指向（"写文档转 dev-docs"）是其入口来源之一。
- **定位**：让**面向人的文档**（README、用户文档、API 文档等给人读的文档，术语见 GLOSSARY）与**仓库实际行为**一致——与实际行为一致性优先，文档说一不二的前提是代码确实这么干。维护对象不含流程产物（need/spec/design/ticket/review/acceptance/research/retro/adr 归各自技能）与 METHOD.md（归 setup）、CHANGELOG（归 dev-release）、源码内注释与 docstring（属源码文件，改动走工单、受 L4 规则 B 管）。
- **重入判定先行**：git status 已有本任务的未提交文档改动 → 上轮做了一半，列出改动文件问用户"续接还是放弃"，续接则从对应文档继续；无关改动如实列出，不属于本任务的不碰。
- **入口门禁（全部通过才继续）**：① 请求命中的文件属于面向人的文档——流程产物请求拒绝并指路对应技能（"写需求转 dev-clarify / dev-spec"）；② 变更范围可枚举——说不出要改哪些文件就不动笔，先去读仓库把范围找出来。
- **决策点① 变更清单确认（动笔前必问）**：完整念一遍——改哪些文件、每处改什么、依据是什么（哪条命令实测 / 哪个实现文件 / 哪个测试），请求确认。沉默不算确认。
- **一致性纪律（先核验后落笔）**：① **行为断言逐条核验**——写进文档的每条命令、参数、输出、路径、限制，按三档核验并留档：实跑（跑了，结果如何）/ 读实现（哪个文件哪段）/ 测试为证（哪个测试名）；三档都够不着 → 不写"应该如此"，如实标注"未核验"交用户裁决写不写。② **文档与实现冲突** → 以实际行为为准改文档是默认建议，但改哪边必须问人：用户认定代码错了 → 不改文档，转 dev-fix 开票，修完再回头对齐——文档不将就错误行为，代码不因文档将就。③ **术语一律来自 GLOSSARY**，首次出现给定义；自造词先登记再使用。④ 例子优先、命令写到可复制执行（ref-writing 通则全适用）。
- **落盘前用 Skill 工具装载 ref-writing**（§7.2）。
- **出口（指路，不自动串联）**：报告三件——改了哪些文档、每处的核验方式与结果、未核验项清单 → 提交留痕：纯文档改动 `[trivial]` 并写明豁免理由，或在办工单同批交付时挂 `[#NNNN]`；提交只 add 本任务改动的文件。然后指路：行为有缺陷 dev-fix、版本要发布 dev-release、要沉淀 dev-retro。
- **中断交接**：状态在盘上——已改未提交的文档就是断点（git status 可见），重入判定先行即指此；未落笔的意图不构成状态。
- **禁止事项**：无核验写行为断言（"应该""通常"式措辞）；冲突时默默选边（改文档还是改代码必须问人）；改流程产物、METHOD.md、CHANGELOG、源码文件；顺手修代码——回 dev-fix 开票；替 dev-release 写 CHANGELOG。

### 11.17 dev-execute

- **触发**：sdlc next 路由（frontier 多张可开工票同属一张 approved spec，问询默认编排）或用户手动（"把 spec NNNN 整个跑完""编排执行这张 spec"）。脊柱上有位置（§4.1 实现层），**进** next-mode 路由表（与 dev-research / dev-release 的按需服务定位相反：多票编排是多票场景的默认干道）。
- **定位**：把"实现整个 spec"收缩为按值守模式分档的人工交互（v1.35：两模式恒有开工确认图外与合并确认；有人值守另有验收段交互——复述确认与人工段实操走查；两模式同设**条件性人工停点**——验收二轮 rejected 待判断点，触发才出现）。输入点名 approved spec，构建运行依赖顺序图（blocked-by 拓扑分层，会话内视图不落盘，工作流脚本同为会话产物、不落盘为仓库产物，check.sh 零改动），在运行分支 + 运行 worktree 中按依赖序推进：**开工预检**（建图后、开工确认前逐层比对同层票"改动面"行并与代码现状粗扫交叉，高重叠对（票号 + 重叠面）与默认建议（串行化或回 /dev-plan）并入开工确认呈现；改动面行缺失的票标"改动面未知"，不猜测；不硬拦、无新增人工门）→ **票阶段链**（每票一条，依赖满足即启动）：建票 worktree 并物化过程档（ADR 0003 裁决 1）→ 实现子代理执行 dev-implement 纪律全文（纪律原文复用零改动，随派发传参考技能，并行度默认上限 4、调用参数可覆盖）→ 票 implemented 即**先行评审**（dev-review 编排模式 §11.7，不等同层其余票，流水线语义保持）→ **流水线合回**（层屏障取消）：票 approved 且 blocked-by 满足即机械合回（不设人工门），合回前 merge-tree 干跑预检序 + 翻转副本同步（ADR 0003 裁决 2），同层取无冲突序合回，候选序全冲突按值守模式处置（有人值守停机问人，无人值守自主解冲突 + 留痕），预检只排序、不自动解冲突内容；每次合回后预演（全量检查 + spec 验收场景已有自动化承载的集成级测试，V 模型右臂上行）；同层票在各自派发时基线上实现、合回后不重放基线（改动面互斥保证合回干净）；运行依赖顺序图的"层"保留为展示与依赖满足判定视图 → "全部票 implemented 且预演绿"的全绿判定保留，全绿后**收口链**（v1.35 重排——**合并候选先验收、passed 才卡合并门**，显式反转 v1.29"清理后自动启动验收"对编排路径的排布，旧修订记录不回改、链序以本版为准）：收口门禁 fresh 全量检查（§8.1 收口起点核对不动）→ **合并候选验收（合并前的放行段，义务）**：自动调 dev-accept 编排形态——随派发声明验收承载 = 合并候选（指向运行分支，票 20261110-98d0 契约），验收在运行 worktree 的运行分支上执行（先自动化段后人工段，dev-accept 纪律全文），**验收报告随每轮完成即同步回主工作区需求文件夹（acceptance-r<N>.md 验收留存档，先于 PR 准备）**；passed 判定即停、不即时走收口序列（时点延后到合并后由收口链承载调用，spec 20261110-b2fc 实现决策 4）；**rejected 重验环（限一轮）**：第一轮 rejected 按 dev-fix 纪律自动开 fix 票入运行图（复用既有脚本修订补图机制）→ 修复 → 评审 → 合回 → 预演绿 → 自动重新验收（新报告标注重验轮次、引用前轮编号），第二轮仍 rejected → **待判断停点（全模式停等人、无人值守不豁免、语义同合并门：沉默不算放行；分支与 worktree 保留；处置归人——再开 fix 轮 / 放弃运行 / 手动接管，不预设）**；**验收未 passed 不放行合并门** → PR 准备（dev-ship 前半三节模板；Evidence 增验收报告编号与终态项；平台建 PR 或本地清单完整呈现，跟 TRACKER）→ pre-push 门 → 合并确认（单向门，合并方式与是否打 tag 一并问清，显式确认才执行；拒绝 → 运行停在合并门、盘上状态即运行状态、不强推不清理、已 passed 的验收判定不回滚）→ 执行合并 → 全部票 done（状态翻转落盘不提交，ADR 0003 裁决 3）→ 清理票/运行 worktree 与分支（先 worktree 后分支；**"验收未 passed 且合并未执行不清理"**；评审报告同步先于删除不变，run-mechanics §8.6 前置步骤）→ **dev-accept passed 收口序列承载**（蒸馏 → 过程档清扫 → spec 置 done → 原子提交——序列内容不变，由收口链在合并后调用）→ fulfilled 门停点等人显式确认、沉默不算接受残余风险（运行后停点）→ 运行结算报告即出口报告（逐票终态 + 运行摘要 + **验收报告编号与最终轮次终态**；待判断停点收场时载两轮结论）。承载形态由**开工确认双点选**确定（v1.25：并行档点选 + 值守模式点选，承载在既有开工确认门、不新增人工门；派发回退链降格为**能力约束与退化序**——只决定菜单里有什么与次优落点，不再自动命中决定默认落哪档）。**并行档点选**：开工确认前探测一次、运行中不重探测（既有约定；探测对象按四宿主并发原语调研报告落具体原语），按既有逐档判据判定各档**可用性**——**档 1 整图单运行（声明式工作流）**判据为**四能力齐备**：脚本控制流（fan-out/join 表达依赖）+ 确定性门（命令门承载预演）+ 运行内人工门（升级提问/洞穴）+ 运行记录与恢复（journal 重放 + 脚本修订缓存复用），旧"每票一个工作流运行"形态废除、不留档内中间形态；档 2 后台子代理（支持后台运行并回传完成通知）、档 3 同步子代理、档 4 串行逐票判据不变。**可用档菜单 + 默认建议**并入开工确认：缺能力档不进菜单并声明缺什么；**默认建议档 2 后台子代理**，理由随建议声明（脚本生成成本 + 逐票完成通知进度透明），宿主无档 2 能力时建议次优可用档并声明理由；用户点名任意可用档即定档，不点名按默认建议走——**档 1 退出自动首选位、仅点名进入**，机制与 spec 0013 交付原样保留：点名后开工确认，主会话生成一个工作流脚本，把整张运行依赖顺序图声明进去（同层票 fan-out 并行、blocked-by 边用控制流表达；票清单、blocked-by 边、并行度上限以类型化参数传入，并行度默认上限 4 经工作流并发度参数承载，SKILL 调用参数透传覆盖），上列票阶段链逐票在链内串行、跨票按依赖并行，预演与 fresh 全量检查由脚本确定性门承载；评审由图内评审子代理承载而非通知主会话介入——运行中间态无逐票完成通知，主会话介入须轮询，违背"通知驱动不轮询"约束；评审报告契约 branch/tickets 不变，机械问题修后图内重跑该票评审阶段，设计级阻断走异常流（有人值守图内提问 / 无人值守自主决策阶段）；异常流决策需开 fix 票时主会话按 /dev-fix 开 fix 票，随后以**脚本修订补图**把 fix 票并入运行图重算后续，已完成步经缓存复用不重做，修订不成：有人值守停机问人，无人值守入图内自主决策阶段选优留痕；收口链全入图（v1.35 新链序：图内**合并候选验收代理阶段**（自动调 dev-accept 编排形态、随派发声明承载 = 合并候选，在运行分支上先自动化段后人工段；v1.33 图内验收代理遇浏览器原语仅限主会话 + spec 含 Web 界面集成级场景时经升级提问停回主会话——主会话亲做亲判、逐场景结果行作答回填，验收代理先落盘报告 draft 再聚合后续场景续走；该停点由主会话作答、非人工门、不计入运行内交互，两值守模式不停等人，无人值守运行仍全自动到报告；**rejected 首轮 → 图内自动开 fix 票经脚本修订补图并入运行图重验（限一轮）**；**二轮 rejected → 待判断升级提问，全模式停等人（无人值守不豁免）**；passed 判定即停不即时走序列）→ 验收报告同步阶段（每轮完成即同步回主工作区，先于 PR 准备）→ PR 准备 → pre-push 门 → 合并确认升级提问 → 执行合并 → 票 done 落盘 → 清理 → **passed 收口序列承载阶段**（蒸馏 → 清扫 → spec 置 done → 原子提交，合并后调用）→ **fulfilled 升级提问**（运行后停点，全模式留人）→ 运行结算报告即出口报告）。**档 2 后台子代理 > 档 3 同步子代理 > 档 4 串行逐票**（逐票派发与串行，形态与行为零变化）：主会话逐票编排——后台档完成通知驱动后续编排、不轮询，主会话派发后可随时响应用户输入，评审在票 worktree 内进行、不触碰运行分支，与在办票互不干扰；无子代理宿主菜单可能只剩档 4，无从点选、自动落唯一可用档并声明（末端串行保证任何宿主可运行；DeepSeek harness 工作流预览期无恢复机制不满足档 1 判据、主会话可响应性未核验不满足档 2 判据，菜单落档 3 起步；Claude Code 档 1 可用性由实现票按调研 0003 时效条款核验运行内人工门能力后定）。**值守模式点选**（与并行档位正交，GLOSSARY 三术语已登记）：有人值守（默认）验收段交互前置、其余语义照旧；无人值守 = 发起时一次点选（含开工确认）后，运行中除"合并到主分支与验收二轮 rejected 待判断停点"外全部决策点由大模型按流程纪律**自主选优并继续**：评审设计级阻断自行定方案（受影响票重开实现，运行不停）；合回冲突自行解（标准动作仍含 merge --abort 还原再处置，处置者从人换为大模型）；spec 缺口按 dev-spec 修订纪律自行修订（新票/改票并入图重算）；预演失败按 dev-fix 纪律自行开 fix 票入图重算（档 1 经脚本修订补图、缓存复用）；首轮验收 rejected 同款自行开 fix 票入图重验（限一轮，留痕进自主决策清单）。自主处置是**纪律化处置**不是盲目重试；每次自主决策逐条**留痕**（决策点类型 + 候选与所选 + 一句理由）进该票 Progress 与出口报告"自主决策记录"清单（有人值守无此清单，对话即记录）；**合并确认保留人工**——验收 passed 后停在合并门等人回来。"不自动解冲突、不自动改 spec、不自动重试"禁令**按值守模式分档**：有人值守全量生效（原五类异常流与合并确认经升级提问/洞穴**图内停下问人**；新增三类按各自条目处置——验收 rejected 一轮两模式自动重验环不停机、二轮 rejected 与合并门拒绝全模式停点；档 1 图内经升级提问/洞穴、其余档主会话，语义零回退：沉默不算确认、不自动解冲突、不自动重试、不自动改 spec、验收未 passed 且合并未执行不清理），无人值守改述为"不脱离纪律重试、自主处置留痕"；"沉默不算确认、验收未 passed 且合并未执行不清理、二轮 rejected 待判断停点留人"三条例外**不分档、全模式生效**（合并门与待判断点是人机交互，语义不因无人值守松动）。**无人值守 × 档 1 组合**：图内原五类异常升级提问替换为**自主决策阶段**（选优 + 留痕，journal 记录；新增三类按各自条目），合并确认升级提问保留人工（图内仍停等人答），二轮 rejected 待判断升级提问与 fulfilled 升级提问同合并确认一并保留人工（v1.35/v1.29 验收段停点）。**宿主权限前提声明**：无人值守的"中间零停机"以宿主权限模式不在工具调用中间打断为前提，点选无人值守时向用户声明该前提、未满足时提示先行配置——声明不阻断（宿主配置归运行环境，技能层只约定运行内决策行为）。开工确认声明口径：**本次并行档（点选或默认）+ 本次值守模式 + 形态差异说明**，命中档 1 时说明与逐票档的编排模型差异（图承载全链 vs 主会话逐票编排）。
- **状态与续接**：零新产物——票状态机 + 各 worktree 分支即运行状态；worktree 置仓库同级约定目录（checkout 不入版本库，git 元数据自管理），分支命名：运行分支 `run/<spec-id>`、票分支 `run/<spec-id>-t<ticket-id>`（v1.17 round 2 修订：git ref 名空间同段互斥——`run/0006` 存在时不能建 `run/0006/*`（D/F 冲突），票分支用扁平 `-t` 后缀与运行分支共存），供 `git worktree list` 机械发现；中断续接从 `git worktree list` + 票 frontmatter 与 ## Progress 推导（frontmatter 以运行/票 worktree 为准，主工作区在运行合回主干前是旧态），档 1 在既有推导之上结合工作流运行记录恢复续跑（journal 重放已完成步、缓存复用），已合回票不重做；断点落在收口链内从验收报告盘上状态与链序判读续接（**判读次序枚举单点 = run-mechanics §5.6**，六支：draft 重验在办 / 首轮 rejected 重验环续接 / 二轮 rejected 待判断停点 / passed 停合并门 / 合并后既有分支 / 无报告启动验收；"验收未 passed 且合并未执行不清理"使续接时 worktree 与分支必在，推导前提成立）；**值守模式与并行档选择随运行状态可恢复**（v1.25）：开工确认双点选结果随派发写入各票 Progress 首行**运行声明段**（盘上承载、零新产物类型），档 1 另由 journal 记录，档 2–4 无人值守运行中断续接恢复无人值守语义并向用户声明（SKILL.md §7 / run-mechanics §5）；盘上状态机不动、不新增产物类型。多会话可各跑各的 spec（worktree 隔离互不阻塞）；后合并者冲突停在合并门问人。
- **异常流（八类：原五类按值守模式分档——有人值守一律停下问人、报告连坐阻塞面与指路，档 1 经升级提问/洞穴图内停下问人、其余档主会话停下问人，只迁移承载方式、语义零回退，无人值守由大模型纪律化自主处置、逐条留痕、运行不停；新增三类按各自条目处置，不分档套用停问/自主句式）**：评审设计级阻断（机械问题仍自动修自动重审，档 1 图内重跑该票评审阶段；无人值守大模型自行定方案，受影响票重开实现）；spec 缺口（有人值守 → 指路 /dev-spec 门禁回路，不自动改 spec；无人值守按 dev-spec 修订纪律自行修订，新票/改票并入图重算）；预演失败（有人值守 → 指路 /dev-fix 开 fix 票、票并入图重算后续跑，档 1 脚本修订补图、已完成步缓存复用，修订不成停机问人；无人值守按 dev-fix 纪律自行开 fix 票入图重算，同款机械语义）；合回冲突（merge-tree 预检后候选序仍全冲突，或干跑干净而实合冲突：有人值守问人怎么解、可指路 expand–contract 拆票回 /dev-plan；无人值守大模型自行解冲突内容后继续合回——标准动作仍含 merge --abort 还原再处置，处置者从人换为大模型）；收口 pre-push 不过（implemented 票缺 approved 评审覆盖——有人值守停下报告缺口、指路 /dev-review 补齐；无人值守按评审纪律自行补齐覆盖并留痕）；**验收 rejected 一轮**（v1.35：合并候选验收首轮判 rejected——两值守模式同为**纪律化重验环**：自动开 fix 票入运行图（档 1 脚本修订补图，门红期间只放行 fix 票合回）、顺序"修复 → 评审 → 合回 → 预演 → 重新验收"、上限一轮；无人值守留痕进自主决策清单）；**验收 rejected 二轮**（重验后仍 rejected——**待判断停点：全模式停等人、无人值守不豁免、语义同合并门（沉默不算放行）**、运行分支与 worktree 保留、停点呈现两轮报告结论、处置归人（再开 fix 轮 / 放弃运行 / 手动接管）不预设菜单）；**合并门拒绝**（现状语义保持——运行停在合并门、盘上状态即运行状态、不强推不清理、已 passed 判定不回滚）。不自动重试、不自动解冲突（有人值守全量生效；无人值守改述"不脱离纪律重试"）。
- **决策点（按值守模式分档）**：开工确认（图外；依赖序图 + 开工预检报告 + 可用档菜单与默认建议 + 值守模式点选展示后；预检并入此门，不新增人工门——双点选后决策归属即定）；合并确认（单向门，**全模式人工**：档 1 图内经升级提问、合并方式与是否 tag 一并问清，显式确认才执行，沉默不算确认，无人值守验收 passed 后停在门上等人回来）；**验收二轮 rejected 待判断停点**（v1.35：**条件性全模式人工停点**——触发才出现，语义同合并门、沉默不算放行）；异常流处置（有人值守档 1 图内经升级提问/洞穴、其余档主会话；无人值守自主选优 + 留痕，无人值守 × 档 1 为图内自主决策阶段——除合并确认、待判断停点与 fulfilled 门）。人工交互按值守模式分档（v1.35）：有人值守 = 开工确认 + 验收段交互（复述确认、人工段实操走查）+ 合并确认 + 条件性待判断停点；无人值守 = 开工确认 + 合并确认 + 条件性待判断停点（如触发），验收段全自动——无人值守运行中间零停机的范围据此修订。
- **边界**：编排不拆票（拆分归 dev-plan）；一次运行只处理点名 spec 名下的票，fix 票插入也只重算本 spec 的图；工作流脚本不落盘为仓库产物；值守模式发起时一次点选、运行中不变更，宿主权限模式前提归运行环境（技能层只声明不配置，无权限模式自动配置）；术语"运行 / 运行依赖顺序图 / 改动面互斥 / 流水线合回 / 整图单运行 / 值守模式 / 有人值守 / 无人值守"见 GLOSSARY 项目术语章。

- **运行后观测义务（v1.38）**：合并/推送触发 CI（FR-2 回归门）后，维护者须观测 Actions run 至终态——run 是 FR-2 集成级兑现点，也是集成级场景在真实 runner 上的唯一观测面；0s startup failure 类静默红无通知机制，以 run 列表巡检兜底（复盘 20261116-8af4 元发现：d5f4 双层缺陷致 main 全红 8+ 小时无人察觉）。**落实形态（v1.66，复盘 20261219-f581 采纳 C1 / K2）**：观测主体是执行合并 / 推送的代理，不是泛指的维护者。义务必须落技能步骤（dev-ship 的 PR 检查终态门与合并后观测，§11.8；dev-execute 合回段同款）或机械门；只写在本节或 README 的义务对执行代理不生效——v1.38 只落本节，26 天后同类事件复发（回归门连红 17 run，13 个 PR 零个等到绿即合并）。
### 11.18 setup-reconstruct

- **触发**：用户手动（"把这个存量项目扫一遍接入""逆向出这个仓库的业务规则和架构""代码大改了，重扫对齐一下"）。归 setup-\* 家族，按需服务定位同 dev-docs / dev-research / dev-release：**不进自动串联链**——sdlc next-mode 路由表不加行，没有任何技能自动调它，扫描与重扫一律用户手动触发。
- **定位**：存量项目知识逆向扫描——对存量 git 仓库分轮只读读码，逆向推断并产出本套件知识档形态的沉淀物（术语「逆向产物」见 GLOSSARY 项目术语章），让后续会话只读沉淀物即可接续开发，不重复支付"理解这个项目"的全量扫描代价。技能由主文档与按需加载的参考文档构成（两级结构先例 ref-testing / dev-clarify）：主文档管入口门禁、流程骨架与禁止事项；参考文档承载逆向扫描协议（分轮切分、证据采集与置信标注）、产物模板与证据格式、增量对齐协议。可在任意 git 仓库运行，**不要求 check.sh 已存在**——入口前置只查 git 仓库与技能自身文件完整。
- **逆向产物五路落点（形态与既有模板同构，靠形态兼容换 check.sh 零扩展）**：① 逆向 need 落目标仓库需求文件夹 `docs/features/<needId>-<slug>/`（落盘两路先行接入故 `check.sh claim` 可用，claim need 取号建文件夹并落 need.md），need 模板七节齐备，「开放问题」节收扫描推断不了、须仓库主人补答的问题——落盘即 status: **reconstructed**；② 逆向 spec 落对应需求文件夹（`spec-r<N>.md`），spec 模板八节齐备，need 字段指向对应逆向 need（孤儿 FR 校验照常生效，迫使行为断言覆盖全部逆向业务规则），验收场景 [FR-N] 标签语义复用为"单模块内可对照证据核验 / 跨模块协作行为"——落盘即 status: **reconstructed**；③ 逆向 ADR 落 docs/adr/（横切顶层），status: accepted（描述的是当前在生效的决策，adr 状态机 accepted / superseded 零扩展）；④ 折叠内容三载体：AGENTS.md 哨兵块外追加项目速览段（架构一句话、入口位置、各沉淀物索引），GLOSSARY 项目术语章按既有格式追加领域术语，docs/standards/ 落逆向编码标准文件并在 CODING_STANDARDS.md 索引登记；⑤ 每张逆向产物带「扫描基线」节（术语「扫描基线」见 GLOSSARY）：commit SHA、扫描日期、已覆盖范围、未覆盖范围，附一句声明"未覆盖区不得读成不存在"。已接入仓库的同名标准文件与同名术语**不覆盖**，报告冲突交用户处置（setup-workspace 同名不覆盖先例）。
- **证据与置信纪律**：每条行为断言句末带统一格式的证据引用（相对路径:行号），多处证据并列可写；**证据格式全文统一可 grep**，为增量对齐的漂移定位提供机械抓手。查无证据的推断不得写成断言——三选一：补扫取证；显式标低置信 + 一句理由 + 补证路径；移入「开放问题」。
- **确认前置（不确认不落盘）**：扫描全程只读，产物先以草案呈报——逐张列产物要点、关键断言、证据抽样、低置信清单、未覆盖区——**用户显式确认后才写入**，沉默不算确认。
- **落盘两路**：无 check.sh 的仓库先按 setup-workspace 全流程执行接入（含其决策点），随后写入逆向产物，一次会话从白纸到可用；已接入仓库仅写入逆向产物，不重跑接入。技能本身不做 git 提交，落盘后报告提示仓库主人自行提交（纯文档改动适用 [trivial] 豁免，同 setup-workspace 家族先例）。
- **增量对齐（重跑语义）**：先读逆向产物的扫描基线 commit，取基线 commit → HEAD 的变更文件集；按证据引用把存量断言分为涉漂移 / 未涉漂移两组，**只重验涉漂移断言**（证据失效则重取证，或与用户确认后标过时），新增文件产出增量断言草案；全部更新走同一确认门后合并写入，不推倒未漂移部分；完成后逐张更新扫描基线为新 commit。基线缺失（如手写产物）回落全量扫描。
- **分轮协议**：切分依据 = 顶层模块边界（monorepo 按子项目，单仓按目录子树或分层），入口优先——构建入口、路由注册、schema 定义先扫，被引用多的模块次之；每轮以"可独立确认的一组沉淀物"为界收口一次确认；轮末更新基线的覆盖与未覆盖清单；用户可对未覆盖区发起补扫，补扫 = 带范围参数的重跑，在增量对齐协议下只动该范围。
- **check.sh 状态机表扩展（唯一机械改动）**：状态机表 need 行与 spec 行各追加 `reconstructed` 一个合法值——reconstructed 不进 frontier 与待办语义，phase 原样显示，done 残留门禁不触发，孤儿 FR 校验对逆向 spec 照常生效；validate 只查必填节不排新增节，扫描基线节零改动兼容。改动落在活本，与 setup-workspace 生成资产整文件复制同步。
- **边界（正向 / 逆向双轨互不污染）**：正向开发在已逆向仓库上照常开新 need/spec，dev-accept 蒸馏只折回正向产物，**蒸馏永不触碰 reconstructed 产物**；逆向产物时效由扫描基线显性化（对应哪个 commit、多旧），不做自动漂移检测与定时重扫。
- **出口（指路，不自动串联）**：报告三件——落盘产物清单、未覆盖区清单、提交提示；后续：知识过时再手动重扫（增量对齐），接入问题回 setup-workspace，正向开发走 /dev-clarify。
- **禁止事项**：未获用户显式确认即落盘（含任何"顺手写入"）；把查无证据的推断写成断言；扫描阶段改动目标仓库任何文件；覆盖既有同名标准文件与同名术语；替代仓库主人做 git 提交；自动触发重扫或定时漂移检测；进 sdlc next-mode 路由表。

### 11.19 setup-migrate

- **触发**：用户手动（"把这个 matt 项目的仓库迁移接入""外来技能和 issue 一起清掉，换本套件流程"）。归 setup-\* 家族，按需服务定位同 dev-docs / setup-reconstruct：**不进自动串联链**——sdlc next-mode 路由表不加行，没有任何技能自动调它，迁移一律用户手动触发。出口形态 = 迁移报告 + 对账清单 + 指路。
- **定位**：存量项目套件迁移——对已使用 matt / superpower 等外来技能套件的存量仓库做一次迁移：识别安装痕迹 → 外来产物逐件翻译映射 → tracker 开着的-issue 关闭 → 生命周期技能处置 → 本套件门禁接入 → 对账清单收口，之后所有会话只按本套件规则工作。技能由主文档与按需加载的参考文档构成（两级结构同 setup-reconstruct）：主文档管入口门禁、流程骨架与禁止事项；参考文档承载套件识别特征清单、翻译映射表、处置协议（issue 关闭 / 技能归档 / 两态接入）与对账清单模板。入口前置：git 仓库 + 技能自身文件完整，**不要求已接入本套件**（两态在落盘阶段分流）；识别全程只读。
- **套件识别（内置点名特征清单，不做通用识别器）**：matt 特征（2026-10-29 一手核验）——技能目录中的生命周期类技能（§10.3 清单十四项）、tracker 上带五枚 triage 标签（needs-triage / needs-info / ready-for-agent / ready-for-human / wontfix）的 spec / ticket issue、本地 markdown tracker 目录（.scratch/）、GLOSSARY-MAP.md、docs/agents/；superpower 特征以调研报告为准（见调研前置）。识别出非点名套件痕迹 → 对账清单标"未处理"并提示用户，不擅自处置。
- **翻译映射（术语「翻译映射」见 GLOSSARY 项目术语章；逐件翻译，不以原样归档替代）**：产物对产物——spec issue → 本套件 spec（八节齐备）；ticket issue → 未闭环落正向 ticket（ready），已闭环不产 ticket 产物（过程档不留僵尸），耐久内容折进对应沉淀 spec / ADR；questionnaire issue → need（未闭环落正向 draft，已闭环落沉淀形态，同分态规则）；ADR 文件 → 本套件 ADR，status: accepted（判据同逆向 ADR：描述当前生效的决策）；GLOSSARY 术语 → 项目术语章（同名术语不覆盖，冲突报告交用户——setup-workspace 先例）；GLOSSARY-MAP.md → 显式弃置（其功能被本套件 GLOSSARY 取代），对账清单记理由；docs/agents/ 配置 → 随生命周期技能处置，对账清单记行。分态规则：未完成的外来工作（开着的 issue，非 wontfix）→ 正向流程现态——spec 落 draft 交用户走 dev-spec 审定，ticket 落 ready 且 spec 字段指向翻译出的 spec，照常走本套件流程；已完成的历史产物（已闭环 issue）→ 沉淀形态，落盘即 status: reconstructed（复用 need 0006 状态机扩展，零新增状态），或折进既有沉淀产物；wontfix → 对账清单"显式弃置"，理由记"外来套件已拒"。每张翻译产物正文首部带「来源」行（外来产物位置 + 迁移日期）承载来源区分（迁移 vs 逆向的区分走正文来源行 + 对账清单，不走状态机）；翻译产物不带扫描基线节（非扫描所得）；外来特有语义（如 ready-for-human）在产物正文显式记录，不新增状态；翻译沉淀 spec 的 need 字段可空（外来 spec issue 通常自含行为描述，不为凑字段伪造 need）。
- **tracker issue 处置**：开着的-issue 外来 issue 全部翻译后关闭，关闭评论注明"已迁移"并指向对账清单；经平台 CLI（gh / glab 等，与 publish 适配器同款调用面），不扩 trackers 适配器（只发布语义不变）；本地 tracker（.scratch/）文件无外部副作用：标记关闭并归位。关闭失败（凭据 / 权限）→ 对账清单留失败明细，不阻断本地翻译与门禁接入，事后人工补办。
- **生命周期技能处置**：判据沿 §10.3——生命周期类移除或归档（处置 = 移出技能发现路径；改 description 之类的软禁用不采用，不满足"不再被自动触发"），写作类保留。作用域：装在仓库专属位置 → 直接处置；装在用户全局技能目录（其他项目可能仍用）→ 默认归档而非删除，且**处置前必须经用户确认作用域**，不擅动全局安装。superpower 生命周期技能清单以调研报告为准。每件处置在对账清单记行。
- **门禁接入（两态，同 setup-reconstruct）**：未接入仓库先按 setup-workspace 全流程执行接入（含其决策点），随后落迁移产物，一次会话完成；已接入仓库仅补迁移产物与对账清单，接入资产逐字不变。
- **对账清单（快照语义）**：落 docs/migrations/（一次迁移一张），轻产物不进 check.sh 门禁（retro 先例同构），frontmatter 仅 `id` / `created`——一次迁移一张，落盘即终态，重跑迁移生成新编号清单；每行：来源（本地路径 / issue 编号 + 平台）→ 归宿（新产物路径 / 归档位置 / 显式弃置及理由）→ 处置结果（已翻译 / 已关闭 / 失败待补 / 未处理）；失败项人工补办后在原清单对应行补记。
- **调研前置**：superpower 实现票开工前必须存在带来源引用与检索日期的调研报告（dev-research 纪律，落 docs/research/）；调研不可行（够不着一手来源）→ superpower 支持范围回用户决策（缩小为报告所得特征，或延期下一轮），决策记录进对账清单备注。
- **出口（指路，不自动串联）**：报告迁移结果与对账清单位置；出口指路 setup-reconstruct 可选串联知识逆向——迁移只保证外来产物归宿，存量代码的知识逆向是另一件事，用户自选触发，不自动串联（dev-docs / dev-research 先例）。
- **check.sh 与 trackers 适配器零改动；蓝图与清单同步即本节落点**：§10.1 清单 22 → 23、§5.2 目录树与所有权表补 docs/migrations/（轻产物待遇同 docs/retros/）、版本修订记录一条（v1.19）、README 技能表 setup-\* 区加一行、GLOSSARY 项目术语章登记「翻译映射」词条。
- **禁止事项**：识别阶段改动目标仓库任何文件；擅自处置非点名套件痕迹；以原样归档替代翻译；为迁移新增状态机状态或产物类型（翻译产物用既有模板同构 + 正文来源行）；未经用户确认处置全局安装的技能；进 sdlc next-mode 路由表。

**design-\* 界面设计套件（§11.20–§11.23，spec 0015）**：四技能构成「场景约束 → 基线 → 设计 → 述标」链——界面设计有使用者依据（design-brief）、风格跟随有据可依（design-baseline）、四态完备且过硬指标（design-ui）、交付可述标评审（design-deliver）。四技能同构骨架沿管线技能结构：前置工作区校验 / 入口门禁 / 装载上下文 / 纪律 / 出口门禁 / 中断交接 / 禁止事项；何时使用写进触发句，何时会拒绝写进正文入口门禁；中断纪律同构——停前以 draft 状态落盘，重入从盘上续接；带 references/ 处按条目注明，按需装载。链上出口只指路下游、不自动串联；脊柱三点建议（dev-spec 出口"先述标再拆票" / dev-implement 装载基线分册与设计原则 / dev-accept 对照述标核销）落在三个脊柱技能、随其实现票同步，不在本套件条目内。与 dev-design 分工：技术方案 vs 界面设计，并存时各写各的节互不覆盖（§6.5）。

### 11.20 design-brief

- **触发**：用户手动（"为这个界面理一下使用约束""操作员和管理者都要用，先理清设计要求"）；链起点无上游，spec 出口的"先述标再拆票"脊柱建议指路本链（随 dev-spec 实现票同步）。
- **输入**：spec 编号或对话描述；代码现状与既有界面（先查后问的素材）。
- **做什么**：采集使用者角色清单（拿不准 → 问用户，不猜）→ 逐角色产出书面设计约束：信息优先级 / 密度要求 / 关键操作路径（"操作员要一屏多看数据、管理者要总览+明细"落成密度与布局约束）→ 约束清单作为 design-ui 的入口输入与述标说明「角色约束」小节的素材随链传递。
- **门禁**：角色清单经用户确认（沉默不算确认）；约束逐角色三要素（信息优先级 / 密度 / 关键操作路径）齐备才出口。
- **出口**：约束清单落盘 → 指路 design-baseline（无项目基线时）或 design-ui（已有基线时）；不自动串联。落盘前加载 ref-writing。
- **禁止事项**：替用户猜角色；约束里写布局与配色（归 design-ui）；未经用户确认定稿。

### 11.21 design-baseline

- **触发**：用户手动（"给项目建立设计基线""界面风格统一一下"）；design-brief 出口指路。
- **输入**：项目现状（既有界面、品牌素材、组件库）；docs/standards/ 既有设计分册。
- **做什么**：先查既有基线——docs/standards/ 按平台命名的设计分册 `design-<platform>.md`（web / mobile / desktop / cli / docs）→ 无 → 问用户是否建立，确认后引导产出分册，最低内容集 = 配色 / 字体 / 密度 / 间距与字号阶梯 / 组件观感 / 反例，并在 CODING_STANDARDS.md 索引登记 → 有 → 读入并执行跟随纪律（design-ui 的跟随输入）。基线文件由本技能现场产出，setup 不生成。
- **门禁**：新建分册最低内容集六项齐备且 CODING_STANDARDS.md 索引行落盘；同名分册不覆盖（setup-workspace 同名不覆盖先例）。
- **出口**：报告基线状态（新建 / 既有读入）→ 指路 design-ui；不自动串联。落盘前加载 ref-writing。
- **禁止事项**：未经用户确认建立基线；覆盖既有分册；把基线写成实现代码或样式表。

### 11.22 design-ui

- **触发**：用户手动（"设计这个界面""出个布局方案"）；design-brief / design-baseline 出口指路；dev-implement 的脊柱建议（工单含界面实现 → 装载基线分册与本技能原则）指路（随实现票同步）；dev-overview 样张段落联动调用（无 assets 时的出样第二支，联动形态见下）。
- **输入**：设计约束（design-brief 产物或用户等价说明，有一即可）；设计基线分册（有则跟随）。
- **入口门禁**：校验约束输入——无 brief 产物且无用户等价说明 → 指路 design-brief，不裸设计。
- **做什么**：读基线（有则跟随，偏离逐条附理由）→ 产出多平台布局 + 视觉决策——Web 方案必须含移动端适配决策（断点或独立布局，明示二选一）→ 原型含四态（正常 / 空 / 加载 / 错误）。原型纪律改档位判定（保真三档制）：联动调用方随调用声明档位（高保真级 / 预览级），本技能按声明档位执行——高保真级规格以独立 references 分册承载、单一正源，dev-clarify / dev-overview / design-ui 三方引用之（产出纪律：与目标项目同款依赖同源样式、分析被讨论单页面及其直接共享样式、mock/stub 不接真数据、四态齐备、变体按需、项目内临时入口不进提交；运行与复核纪律沿该分册）；预览级规格沿预览级规格分册（回退档——greenfield 或依赖对齐不可用时亮牌降档）：≥2 个结构级变体（布局/信息层级/主操作互异，非换色）+ 切换器（按钮 + 键盘 ←/→ 循环）+ 高密度假数据（贴合 spec 领域字段）+ 样式贴近目标项目组件观感（手写仿制，不引组件库）+ 文件数 ≤5（行数上限删除，`ls | wc -l` 可核）、拆分文件用相对路径整体离线可开 + 零外部依赖（不引 CDN/框架/组件库）；四态纪律沿本技能既有口径（预览级状态集下限正常/空/错误，本技能另加加载态）。references/ 按对象五分册（web / mobile / desktop / cli / docs），SKILL.md 留路由表，进入设计按对象装载对应分册（ref-testing 两级结构先例），单技能文件不过载。
- **联动形态（被 dev-overview 或 dev-clarify 联动调用时）**：约束输入取调用方上下文，即「用户等价说明」口径，有一即过——dev-overview 口径 = spec 实现决策 + need FR + 用户走查原话，dev-clarify 口径 = need FR + 用户原话；调用方随调用声明档位，产出对应档位样张与决策要点清单后控制权交还调用方——联动模式不触发本技能常规出口的 design-deliver 定稿指路（那是产出 design 产物的手动形态），联动模式不落 design 草稿、不写述标素材节；手动形态（brief 述标链）维持预览级不变，升高保真归下一轮候选。
- **硬指标（出口自查清单，逐项记录结果）**：正文对比度 ≥4.5:1（WCAG AA）；正文字号 Web ≥14px；触控目标 ≥44px（仅移动端触屏，桌面指针设备豁免）；间距与字号阶梯符合基线（无基线用套件默认阶梯）。不通过项修复或附豁免理由留痕。
- **出口**：布局视觉决策 + 声明档位的原型交对应出口（预览级原型交 design-deliver 定稿；高保真级原型随调用方链路走——澄清期随 dev-clarify 拍板留档、走查期控制权回 overview）；硬指标清单逐项有结果记录才出口；样张复核步——交互逐项点通（切换器双向循环、状态集切换、主流程点击）+ 无运行期报错，不过修复重验（与 dev-overview 同口径；高保真级为运行后复核——dev server 运行、控制台零报错）。
- **禁止事项**：无约束输入开工；Web 方案缺移动端适配决策；四态缺项；跳过硬指标自查或留空结果。

### 11.23 design-deliver

- **触发**：用户手动（"交付述标""把设计整理成可评审的说明"）；design-ui 出口指路；dev-overview 样张段落联动调用（引用 assets 原型的出样第一支，复述形态见下）；简单 spec（无技术设计级问题，dev-design 入口判据不命中）→ 本技能可直接建 design 产物述标，不必经过 dev-design。
- **输入**：design-ui 的布局视觉决策与预览级原型；或简单 spec 及其设计约束。
- **做什么**：建 / 更新 design 产物——frontmatter 沿 design 现契约（`id` `spec` `status` `created`），正文在技术节之外写「界面设计」节，四小节 = 设计意图 / 角色约束 / 风格跟随声明 / 硬指标自查结果（§6.5）；可点 HTML 原型（预览级口径，见 §11.22 与预览级规格分册）由 design-ui 起草、本技能定稿落需求文件夹 `assets/<design-id>/`（知识档进仓库，区别于样张的系统临时目录）→ 与 dev-design 并存时各写各的节互不覆盖（技术节归 dev-design，「界面设计」节归本套件）。
- **复述形态（被 dev-overview 联动调用时）**：只做复述——样张的设计理念与使用方法（打开命令、点哪、看什么、决策点怎么读），不建改 design 产物、不定稿述标（手动形态职责不变）；自产兜底路径无 design 产物可述，由 overview 样张段落自述使用方法与拍板要点。
- **门禁**：出口走 design 既有 approved 门——用户显式批准，沉默不算批准 = 述标评审门；validate 对 design 保持轻校验（§11.12 同款），「界面设计」节必填性由本技能出口纪律保证。
- **出口**：design approved → 指路 dev-plan（"先述标再拆票"的脊柱建议随 dev-spec 实现票同步）；不自动串联。落盘前加载 ref-writing。
- **禁止事项**：沉默推进 approved；原型落 assets 约定位置以外；改写 dev-design 的技术节。

### 11.24 dev-quick-implement

- **触发**：用户显式调用 `/dev-quick-implement` 并附一句话改动描述（"把表格字段 A 改成 B""这个配置默认值调一下"）。脊柱上有位置（§4.1 实现层）但**不进 sdlc next-mode 自动链**——路由表不加行，完整链技能不自动路由进它，快通道一律手动触发；入口不要求 need 编号、不查路由表，附描述即进准入判定。
- **定位**：给「表格字段 A 改 B」一类小而真实的代码改动开**快通道**（术语见 GLOSSARY 项目术语章）——完整链七环节各停一次等人确认，交互成本与改动体量不成比例，[trivial] 又只限 typo 与纯文档；dev-quick-implement 只吃「小但真改代码」地带，与 [trivial] 互补不重叠（need A3）。三道准入门判过即自动补齐 need、spec、单票三件套并一路自动交付，**全程恰 2 次人工交互**（开工确认 + 合并确认）；合并是单向门，永远由用户亲手点，不自动合并（D3）。
- **纪律内联，不串联调用完整链技能**：不 Skill 调用 dev-spec / dev-plan / dev-implement / dev-review / dev-ship——dev-ship 出口自动串联 dev-accept 违反 D6（正式验收手动跑）；dev-spec 批准与 dev-plan 粒度确认各是一次人工门，撑爆 2 次交互预算；快评是标准轴精简版，不是 dev-review 三轴全文。实现纪律（垂直推进、红绿循环、边界、提交节奏）与 PR 三节模板按对应技能的纪律**内联复用文本**，门禁子命令（ticket / all / validate / publish）照跑，check.sh 与 hooks 资产零改动。
- **第一段 · 准入判定（零人工交互）**：粗探代码定位改动面 + 读 docs/adr/ 全量，对三道门**逐门判定并留痕**；技能文本内置 rubric 作判断辅助、不作机械门禁——判定 = 模型结合需求描述与代码实际综合评估（D5）：
  - **简单门**：改动面小（量级参考 ≤5 文件、≤50 行，越界须给出不成比例的说明理由才可放行）、单一概念、无新依赖、无 API/schema 契约破坏、无迁移脚本。
  - **低风险门**：现有测试可覆盖或改动本身即测试、git revert 单提交可回滚、不触并发 / 安全 / 数据完整性敏感面。
  - **ADR 门**：改动与任一 accepted ADR 的裁决冲突即拒（引用该 ADR 编号）；superseded ADR 不在约束链上，以其承接者为准，不误拦。
  - **硬拒项（任一命中即拒，不进入综合权衡）**：跨模块重构、新功能面、依赖引入、schema/数据迁移、门禁与流程基础设施改动（.sdlc/、METHOD、GLOSSARY 流程章、蓝图、check.sh——门禁自指场景仍走 [trivial] 既有例外通道）、无既定 spec 可归属的多需求混合描述。
  - **留痕承载（FR-10）**：三道门逐门结论 + 一句理由写进自产 spec「## 备注」准入判定段，事后可被 dev-retro 审计（放行的三门结论 / 拒绝的卡点，与 [trivial] 豁免审计同构）；拒绝路径不落盘任何产物，拒绝理由只在对话中陈述。
- **第二段 · 三件套自产**：`claim need <slug>` → 按 need 模板写（七节齐备、内容从简——FR 即改动目标、场景主流程一条、开放问题清零）→ `claim spec <slug> need <need-id>` → 按 spec 模板写（round 1，准入判定段落「## 备注」）→ `claim ticket <slug> spec <spec-id>`（单票）→ 三张逐张过 validate（publish 在第三段开工确认批准后一次做，批准前不 publish 草稿）。均为真实产物、正常状态机流转（票 ready → in-progress → implemented → done），commit-msg / pre-push 门禁语义不变（A4）；每次 quick 运行立自己的三件套，不设伞形 need（D8）。
- **第三段 · 开工确认打包（人工 1/2）**：一次呈现四件——准入判定结果（三道门逐门）、need 摘要、spec 验收场景清单、票验收标准清单；显式批准后一次推进 need → confirmed（追加 confirmed 日期）+ spec → approved（追加 approved 日期）+ 票 → ready，三张各 publish，不再各停一次。**沉默不算确认**；拒绝 → 三件套 draft 留盘不废弃，指路 /dev-spec 修订续走完整链，实现不开始。
- **第四段 · 实现与快评**：单票在分支 `quick/<spec-id>` 上按内联红绿循环纪律实现，提交节奏与 [#票号] 引用同 dev-implement；出口 `check.sh all` 必须全绿，反复修不绿 → 停，转 dev-fix 或完整链，不以跳过检查完成工单。全绿后 spawn **独立子代理快评**（与实现上下文隔离）：输入 = diff 基线（main…quick/<spec-id>）+ spec 验收场景 + 标准轴清单，产出精简评审报告（落需求文件夹，与既有 review 产物同归置），frontmatter 契约与既有 review 产物一致（id / status / tickets / branch / created），status: approved 才满足 pre-push 评审覆盖。非 approved → 按意见返工再评，返工与重评不加人工交互，**返工环上限两轮**；两轮仍 rejected 或判定问题超出简单/低风险范畴（二者先到为准）→ 停，三件套已在盘，指路从 dev-spec 修订续走完整链。
- **第五段 · PR 停门（人工 2/2）+ 自动收尾**：PR 三节模板（Summary / Evidence / Merge Danger），Evidence 含 check.sh all 全绿输出摘要 + spec 验收标准逐条勾（附证据）+ 评审报告摘要；**停在合并确认门**——合并单向门由用户亲手点，确认才执行合并，拒绝则停在门上、分支保留。dev-accept 不被调用，验收证据折叠进 Evidence、正式验收需要时手动跑（D6）。合并执行后**零交互按序收尾**：票 → done（**落盘不提交**，ADR 0003 裁决 3）→ **蒸馏折回仅在确有蒸馏目标时做（无目标留一句注记；蒸馏必须先于清扫——快通道过程档 ticket、review 恰是蒸馏折回的来源物）** → 清扫该 spec 名下过程档（ticket、review）→ need → fulfilled、spec → done → **收口为一个 [trivial] 原子提交**（内容 = need/spec 状态推进 + 蒸馏若有，纯知识档变更；ADR 0002 收口机制）。need fulfilled 的推进依据 = 验收证据已折叠进 Evidence 并经合并确认显式接受（D6/D7 闭环）。
- **异常流**：①准入任一门不过或硬拒项命中 → 当场拒绝，明说卡在哪道门与哪条判据，指路 dev-spec（需求清楚）或 dev-clarify（需求模糊），docs/ 零产物；②开工确认被拒或沉默 → 三件套 draft 留盘、实现不开始、指路 /dev-spec；③check.sh all 反复修不绿 → 停，转 dev-fix 或完整链；④快评两轮仍 rejected 或超范畴 → 停，指路完整链；⑤合并确认拒绝 → 停在合并门、分支与盘上状态保留、不清理。
- **边界**：单票单 spec 是快通道定义的一部分——多票、多 spec、跨模块改动走完整链或 /dev-execute，不支持也不扩展；不做无人值守模式（默认有人值守，挂机编排归 dev-execute）；不替代 [trivial]——typo 与纯文档改动继续走豁免通道；门禁与流程基础设施改动不走快通道（硬拒项，本 spec 即按完整链走，不自证例外）。准入 rubric 是判断辅助不是机械门禁：误放行风险由合并门人工兜底、由 dev-retro 审计兜底（A1）。
- **禁止事项**：任一道门不过仍放行，或硬拒项命中后进综合权衡；未经开工确认开始实现；未经合并确认执行合并；沉默当确认推进任何状态；拒绝路径落盘产物；快评非 approved 仍宣称满足 pre-push 覆盖，或返工环超两轮继续；收尾跳步（票未落 done、过程档未清扫、need/spec 未推进就做收口提交）。

### 11.25 dev-blueprint

- **触发（入口亮牌两态 + 用户手动）**：① dev-design 分析形态走查批准后亮牌建议调 dev-blueprint 立骨架——用户确认才动、亮牌可拒绝（第一道 approved 门即分析走查批准，方案批准不是前置）；② setup-reconstruct 完成后亮牌建议汇合逆向产物成首版（素材 = 逆向 need / 逆向 ADR / 折叠内容）；③ 用户手动（"建项目蓝图""回写蓝图""拆册"）。脊柱上无必经位置，**不进 sdlc next-mode 路由表**——按需服务定位同 dev-research / dev-release / dev-docs；不绑 setup-workspace 初始化（need D12），骨架由本技能在触发点亮牌。
- **定位**：套件为消费项目维护**项目蓝图**（GLOSSARY 项目术语章词条）——docs/blueprints/ 蓝图集是项目级设计真相源：既是人与智能体的理解入口（读项目主册 + AGENTS.md 即答核心设计问题），也是开发会话的施工依据（dev-implement 开工装载最小必要面，五过程之 ⑤）。蓝图集 = 项目主册 + 全局册（按需）+ 模块册（按需，一册对应一个改动面口径模块）+ 入口层（判定拍板为多入口时建——docs/blueprints/<entry-slug>/ 每入口一个子目录，入口主册 + 入口级分册（模块册 / 术语分册）落子目录，项目级留顶层；entry_slug 用 ASCII 小写短横线，对齐 claim slug 惯例）。**亮牌识别入口 + 用户拍板**：存量汇合时从逆向产物与代码结构列入口候选 + 用户拍板确认清单 + 禁止代挑，判属争议亮牌列候选 + 用户拍板 + 禁止代挑（need E4）；判定结果为单入口或不设入口时**单入口退化不建入口层**（主册仍含待回写漂移标记行区，入口索引节标「单入口退化」）。**权威序纪律：蓝图与最新轮次产物冲突时以轮次产物为准**，冲突即漂移信号——漂移信号持久载体 = 项目主册「待回写漂移」标记行区（行格式与消解留痕见产物约定）；漂移检测三处：dev-implement 装载对照发现即写行、dev-accept 使用方走查轴材料扩蓝图对照（验收代理装载对照发现即写行并留痕报告）、dev-blueprint 回写自查集中亮牌（dev-design 置 ADR accepted 亮牌蓝图待回写一类承前不变；检测接线句落技能文本随票 20261124-2df8 及后续票，治理先行）。
- **五过程契约**：
  1. **立骨架（新立项路）**：dev-design 联动确认后建立项目主册骨架（七段齐备，见产物约定）+ AGENTS.md 蓝图指针写入非哨兵区（既有项目；新项目开箱位由 setup-workspace assets 的 AGENTS 模板承载；多入口时指针含真实入口索引——入口清单逐项列出）+ 术语迁册——GLOSSARY 项目术语章迁入主册共享术语节、原章替换为指针行（「项目术语已迁 docs/blueprints/ 项目主册共享术语节」），共享术语登记主册共享术语节、入口专属术语登记对应入口主册术语节，术语归属模糊亮牌 + 拍板；多入口拍板后每入口建 docs/blueprints/<entry-slug>/ 子目录落入口主册 + 入口级分册。
  2. **存量汇合**：setup-reconstruct 联动确认后汇合逆向产物成首版（入口候选识别按定位节口径）；同名标准文件与同名术语不覆盖（setup-workspace 同名不覆盖先例）。
  3. **轮次回写**：dev-accept 蒸馏第五路联动——验收通过时该轮耐久变化按落册判定折进对应册：全局面（跨模块架构原则、全局决策）折项目主册对应节或全局册；模块面折对应模块册；模块册不存在 → 亮牌建议建册，拒绝则折全局册留痕；每次回写在主册「修订记录段」追加一行（版本 / 日期 / 一句摘要）；每次回写收尾核对主册待回写漂移标记行区，未消解行集中亮牌逐行处置——消解的该行改「已消解」留痕 + 修订记录段追加一行（格式见产物约定）。dev-design 置 ADR accepted 时亮牌蓝图待回写，本技能承接回写；蓝图不进 validate，回写后由对账自查代替门禁（五过程之 ④）。
  4. **拆册与对账**：尺寸检测——项目主册或单分册 > 300 行（初值本轮钉 300，样板项目实测后可经后续轮次调参）→ 亮牌建议拆 + 用户拍板；拒绝留痕继续（无用户拍板不拆册）；拆册动作 = 分册拆出 + 主册目录同步；**主册目录 ↔ 盘上册实体对账自查**（含入口索引 ↔ 盘上入口子目录）在每次回写 / 拆册 / 诞生收尾时执行。
  5. **施工装载面计算**：dev-implement 开工装载判定——本票「改动面」条目与项目主册「架构分层与模块地图」节匹配（登记载体升级：模块清单每行带入口归属 + 共享模块清单行——模块 → 入口 slug 映射，共享模块行标「共享」；口径 = dev-plan 改动面同款：目录或模块名）→ 命中入口集：命中恰一入口 → 装项目主册 + 该入口主册 + 命中模块册；命中多入口（跨入口改动）→ 装项目主册 + 各命中入口主册 + 命中模块册；未命中（未登记模块）→ 只装项目主册 + 亮牌建议补登记，不拦截开工；装载对照发现蓝图册与最新轮次产物冲突 → 发现即写主册标记行区标记行并亮牌告知（检测三处之一，行格式见产物约定）。dev-review / dev-accept 按需装载同口径（多入口时按需 = 命中入口主册）。
- **产物约定**：册 = 蓝图集内一个文档单元，book_type ∈ {项目主册, 全局册, 模块册, 入口主册}，entry_slug 多入口时启用（ASCII 小写短横线）、单入口退化恒空。**主册七段**：定位与边界 / 入口索引（入口 slug → 使用者群体一句 → 子目录指针）/ 架构分层与模块地图（模块清单每行带入口归属 + 共享模块清单行）/ 关键决策关联（跨入口共享决策）/ 共享术语节（跨入口共享概念）/ 修订记录段（演进史）/ 待回写漂移标记行区；单入口退化：不建入口层，主册仍含标记行区，入口索引节标「单入口退化」。分册叙述与取舍自含，实现细节与过程索引指回轮次产物（need / spec / design / adr 文件路径）。**决策关联层**（关键决策关联节）：每条决策记「现状 + 为什么 + 取舍」叙述 + 指回 adr 文件；superseded 链以「被某 ADR 取代（superseded 链指针）」行内承载。**待回写漂移标记行区**（仪表盘语义）：检测者（装载 / 走查会话）发现蓝图与最新轮次产物冲突即写行，不经本技能转手；标记行是元数据不是蓝图内容，册内容写者纪律不变——叙述与决策关联仍只由 dev-blueprint 与蒸馏第五路动笔；行格式 = `- [待回写] <发现点> → <冲突对象引用>（<日期>）`，回写消解后该行改 `- [已消解 <日期>] <原行内容>` 留痕 + 主册修订记录段追加一行；权威序不变（冲突以轮次产物为准）。**知识档轻产物：无 frontmatter 状态机、不进 check.sh validate**——门禁零改动（§5.2 非门禁产物目录待遇同 retros / migrations），审计链靠版本库留痕。
- **出口**：报告改动面（动了哪册哪节、对账自查结果、标记行区处置结果、修订记录追加行）→ 指路不自动串联；落盘提交跟仓库惯例（纯文档改动适用 `[trivial]` 豁免，同 dev-docs / setup-reconstruct 家族先例）。落盘前加载 ref-writing。
- **中断**：蓝图无状态机——盘上未提交改动即断点（git status 可见）；停前列清已改册节与未决亮牌再停，状态在盘上不在对话里。
- **边界**：多入口目录结构、按入口装载与漂移检测三处已进本轮规格（v1.49，治理先行）——技能文本深化与检测接线落盘随票 20261124-2df8 及后续票；拆册阈值 300 行实测校准留样板项目首跑（调参经后续轮次）；不承载 UI 原型与设计稿（design-\* 套件职责）；check.sh / METHOD.md / sdlc next-mode 路由表零改动（spec 20261124-6c73 实现决策 16、spec 20261124-7e10 实现决策 11）。
- **禁止事项**：不收编 ADR（ADR 文件与 docs/adrs/ 机制零改动——决策关联层只做当前态关联与指针，ADR 的立与取代仍归 dev-design 与蒸馏第三路）；不替代轮次产物（need / spec / design / ticket 照旧，蓝图是汇合视图与索引层）；无用户拍板不拆册（拒绝留痕继续）；替用户拍板或代挑入口候选与术语归属；未经确认落盘（两支联动亮牌都是用户确认才动）。

### 11.26 dev-overview

- **触发**：用户手动（/dev-overview）；dev-plan 出口自动链式衔接——名下全部票数 ≥2（需求文件夹内 spec 指向本 spec 的工单，不分状态，与开工门禁 overview_gate 同口径）自动进（携带 spec 编号免点名合成），单票豁免不调用；衔接被推迟走查或会话中断 → 指路 /dev-overview 重入（留痕 draft 在盘，从收口续接）。
- **输入**：approved spec + 名下工票 + need + design 产物（纯读合成，不产新决策）。
- **做什么（会话内一次给全的方案讲述）**：need/spec/design 与名下工单纯读合成为四段讲述，会话回复一次给全交付（乙方讲标形态）——① 结论先行开场：功能一句话 + 切成几块交付，兼长度摘要（篇幅长时开场即摘要、旅程分段自然分层，不设硬上限）；② 旅程轴分端讲述：story mapping 旅程叙事，按用户旅程跨端（一个用户从头到尾走一遍途中经过哪些端），每段讲清该端面向哪些用户、提供什么功能、业务逻辑（用户可见行为 + 关键业务规则，不碰实现机制）；③ 样张段落：每处只写落盘说明 + 拍板要点；④ 末尾收口：问题清单逐条拍板 + reviewed 确认请求。正文每段可溯源到既有产物；全景矩阵为合成期内部找缝工具（actor × FR × 场景 × 票号）——不落盘、不作讲述正文节，指不回票 / 讲不出的段落讲述中就地标注不藏，问题清单条目 = 矩阵定位 + 缺口一句话 + 归置建议（回 dev-spec / 回 dev-plan / 非目标）；走查前核对全景矩阵与盘上票集（补票能指回的格子更新矩阵定位，指不回的进问题清单，不重新合成）。留痕降级：需求文件夹内 `overview-<NN>.md` 只存 frontmatter（id / spec / status / created / reviewed）+ 问题清单拍板记录 + 归置记录（一行一条带去向），讲述正文不落盘。
- **样张段落（UI 分支三档制规格）**：样张按对象类型选媒介——UI → 按档位判定出样（保真三档制；规格以独立 references 分册承载、单一正源，本技能与 design-ui、dev-clarify 引用之）：高保真级首选档——有样式依赖项目的出样档（与目标项目同款依赖同源样式、项目内临时入口 dev server 运行、留档物为源码快照 + 运行说明，规格沿高保真级规格分册）；预览级回退档——greenfield 或依赖对齐不可用时亮牌降档出样：≥2 个结构级变体（布局/信息层级/主操作互异，非换色）+ 切换器（按钮 + 键盘 ←/→ 循环，输入焦点时不拦截）+ 状态集下限正常/空/错误 + 高密度假数据（贴合 spec 领域字段）+ 样式贴近目标项目组件观感（手写仿制，不引组件库）+ 文件数 ≤5（行数上限放开，`ls | wc -l` 可核）、拆分文件用相对路径整体离线可开 + 零外部依赖（不引 CDN/框架/组件库）+ 落系统临时目录不进仓库用完即弃；CLI → 输出样例、API → 调用序列（维持现状，need D7）。
- **出样次序（引用优先 + 判档判定）**：① assets 存在（need 名下留档原型或 design 产物 assets，同位同权）→ 样张段落直接引用不自产，不联动不重做——复述分叉：design 档走查时就地调 design-deliver 复述设计理念与使用方法，need 档样张段落自述使用方法与拍板要点；走查发现原型与 spec 出入 → 问题清单三路归置（回 dev-spec），不现场改原型、不现场重出样；② 无留档原型 → 判档：有样式依赖可同源 → 用 Skill 工具就地联动 design-ui 生成高保真级样张（调用携带 spec 编号与样张范围并声明档位），产出落临时目录后控制权回 overview、用完即弃；greenfield 或依赖对齐不可用 → 亮牌降预览级：就地联动 design-ui 生成预览级样张；③ 联动被拒或不可用 → overview 自产预览级兜底，问题清单标注「样张未经基线背书」，走查不中断。联动降级纪律：每支联动一次尝试，被拒不重试直落兜底。
- **联动打开**：预览级样张落盘（引用 / 联动生成 / 自产兜底任一支）后，讲述交付后集中打开全部样张（不再走到样张段落就打开）——执行会话主动打开呈现：宿主有浏览器控制能力优先用之，否则 open（macOS）/ xdg-open（Linux）直接执行；打开失败或环境不支持 → 回退给打开命令并说明原因；命令文案不是默认交付形态。
- **章程改写（保真三档制）**：样张 UI 分支规格从澄清级 JBGE 口径（≤200 行、单文件、反高保真——那是 dev-clarify 校准阶梯的提问工具规格，澄清级一字不动）经预览级（spec 20261205-8685 有意变更，spec 0014 不回改）扩为三档：高保真级为首选出样档——预览级「零外部依赖」口径就联动生成支被 spec 20261220-f517 有意推翻（高保真级复用目标项目既有依赖树与样式配置，mock/stub 不接真数据禁令保留），预览级转回退档（greenfield / 依赖对齐不可用时亮牌降档）；「禁高保真视觉稿」旧口径就样张段落废止；「不引入新范围承诺」保留——样张里未决格子以决策点形式逐个指回问题清单，拍板落回 spec 与工单而不是讲述里。挂真路由为亮牌制可选支路：目标项目已有真实页面且用户显式同意时，沿 prototype 技能 sub-shape A 挂真实路由（`?variant=` 切换），用完即弃不进提交；无既有页面 → 支路不可用亮牌说明走自含。
- **复核纪律（样张交付前置）**：样张交付前过复核——交互逐项点通（切换器双向循环、状态集切换、主流程点击）+ 无运行期报错；不过修复重验后才进走查。复核形态由执行会话按可用工具选择（真实浏览器 / DOM 级脚本），无自动化条件时人工点验留痕。
- **门禁（收口确认）**：讲述一次给全交付后问题清单集中逐条拍板，缝隙归置清零（三路：回 dev-spec / 回 dev-plan / 非目标）后须用户显式确认才置 reviewed，沉默不算确认；用户随时提问属正常交互，解答改变 spec/票则归置落产物并更新讲述相应段。
- **出口**：置 reviewed 后停，指路 /dev-implement；回路：缺 FR 场景回 /dev-spec、缺票回 /dev-plan；不自动串联。
- **重入（三支）**：① 留痕 draft 在盘 → 读留痕（问题清单拍板记录 + 归置记录）续接收口，讲述按变化面重讲受影响段，不重新全量讲述；② 留痕 reviewed 且矩阵-票集核对指不回新票 → 不重新合成、回置 draft（注明补票回置缘由）重讲一遍 + 新问题清单，问题清零后经显式确认重新置 reviewed（回置期间开工门禁照旧拦）；③ 留痕 reviewed 且全覆盖 → 留痕不动。
- **禁止事项**：替用户拍板缝隙归置；沉默当收口确认；讲述正文落盘（留痕只存 frontmatter + 问题清单拍板记录 + 归置记录）；样张未过复核进走查；样张自产时错用澄清级规格（保真档位错档——澄清级是提问工具，高保真级是首选走查样张、预览级是回退档）；以命令文案替代联动打开动作。

### 11.27 arch-design

- **触发**：用户手动（"给新项目定架构""选个架构风格""理一下目录结构与模块边界"）；新起项目描述或架构相关对话原话（新起项目常无 spec，不要求 spec 编号）。不进 sdlc next-mode 路由表（手动触发）。
- **划界（FR-9）**：功能级技术方案（给单个功能做技术方案）→ 指路 dev-design——dev-design 管 spec 语境内功能级技术方案（单次、跟着工单走），arch-\* 管项目级架构（跨工单、跟着基线走）。适用性亮牌三支拒绝路径：单功能技术方案 → 指路 dev-design；分析既有代码库现状 → 指路 arch-assess；任务与架构无关 → 指路拒绝。
- **输入**：项目描述或对话原话；既有架构基线（docs/standards/architecture.md，有则先读再走查）。
- **做什么**：固定走查清单四题逐题过（A1 定稿——业界通值，各含候选集与对比维度）：① 风格选型——候选集 = 分层 / 管道 / 微服务 / 模块化单体 / 事件驱动，对比维度 = 团队规模与运维能力、部署与伸缩形态、变更频率与发布节奏、数据一致性需求；② 目录架构——候选集 = MVC / DDD 分层 / 六边形 / 按功能纵切 / 按层横切，对比维度 = 领域复杂度、领域稳定性、团队认知成本、测试可达性；③ 模块边界——判定依据 = 变更聚簇（常一起改的归一模块）、数据所有权（一数一主）、团队 / 工作边界；④ 依赖方向——规则 = 依赖单向不成环、接口归属独立层或消费方、禁止反向依赖与跳层依赖。有基线时先读基线再走查，新决策偏离基线逐条声明理由（FR-4 前半）。
- **产物**：决策逐条落 docs/adr/（合并或拆张由决策粒度定）；基线草案（规则与反例 + ADR 索引行指回论证）交 arch-baseline 定稿。
- **出口门禁（FR-7）**：走查清单任一题无结论不出口——拦停补齐后才准出口；四题齐但用户未逐题确认，不落基线草案。每题结论经用户确认才落，沉默不算确认。出口 → 指路 arch-baseline；不自动串联。
- **中断**：停前以 draft 状态落盘（走查进度与已确认结论），重入从盘上续接（三技能同构）。
- **禁止事项**：替用户拍板架构决策（每题结论须用户确认）；跳题出口或任一题无结论放行；有基线不先读径直走查；把功能级技术方案当架构走查（→ dev-design）；沉默当逐题确认落基线草案。

### 11.28 arch-baseline

- **触发**：用户手动（"立架构基线""把架构决策沉淀成规范"）；arch-design 出口指路。不进 sdlc next-mode 路由表（手动触发）。
- **划界（FR-9）**：功能级技术方案 → 指路 dev-design，arch-\* 管项目级架构；与设计基线分域——设计基线归 design-baseline（docs/standards/ 设计分册），架构基线归本技能（docs/standards/architecture.md 单册），机制对标 design-baseline（同名不覆盖 / 现场产出）。
- **输入**：arch-design 基线草案（或用户对话口径）；docs/adr/ 既有架构决策；docs/standards/ 既有分册。
- **做什么**：先查 docs/standards/architecture.md——无 → 经用户确认引导产出分册，最低内容集六项 = 架构风格决策摘要 / 分层与依赖方向规则 / 目录结构约定 / 模块边界清单 / ADR 索引 / 反例，并在 CODING_STANDARDS.md 索引登记；有 → 读入并给跟随纪律（arch-design 走查前置读物、arch-review 对照物）。分册由本技能现场产出，setup 不生成。
- **门禁**：新建分册最低内容集六项齐备且 CODING_STANDARDS.md 索引行落盘；新建须经用户确认（沉默不算确认）；同名分册不覆盖（setup-workspace 同名不覆盖先例）；落盘前装载 ref-writing（对标 design-baseline 出口门禁同款）。
- **出口**：报告基线状态（新建 / 既有读入）→ 指路 arch-review（实施期对照）与 arch-design（后续决策先读）；不自动串联。
- **脊柱一点接入（FR-6，随 dev-accept 实现票同步，不进本条目出口）**：dev-accept 使用方走查轴判断依据清单补「架构基线分册（docs/standards/architecture.md，在盘时装载对照，发现偏离写标记行并留痕报告）」——行形态对标既有蓝图对照条款；无基线时按工单验收标准核销并在验收报告注明"无基线对照"；偏离项开 dev-fix 票。
- **中断**：停前以 draft 状态落盘（分册草案），重入从盘上续接（三技能同构）。
- **禁止事项**：未经用户确认建立基线；覆盖既有分册；跳过 CODING_STANDARDS.md 索引登记；把基线写成实现代码或模块手册。

### 11.29 arch-review

- **触发**：用户手动，实施期随时（"对照基线查一下架构跑偏没""新功能是不是暗改了架构"）；手动随时触发，不进 sdlc next-mode 路由表。
- **划界（FR-9）**：功能级技术方案 → 指路 dev-design，arch-\* 管项目级架构——本技能审项目级架构对基线的漂移（实施跑偏、新功能悄悄带来架构变动），不是工单 diff 评审（→ dev-review）。
- **输入**：架构基线分册（对照物）+ 代码现状与近期变更；无基线时对话口径。
- **入口校验**：基线不存在 → 亮牌"无基线可对照"，指路 arch-design → arch-baseline；用户坚持 → 按对话口径审查并在报告注明"无基线对照"。
- **做什么**：对照基线逐模块审查，结论逐条落模块与证据（模块名 / 文件或目录证据 / 基线条款引用）；偏离项开 dev-fix 票回实现链。
- **产物（A3 定稿）**：报告为无 need 谱系的独立审查档，不入需求文件夹，落顶层横切目录 docs/arch/；slug 形态 `arch-<YYYYMMDD-4hex>-<slug>.md`（arch- 独立前缀、不属需求文件夹文件名模式表；过程档归置同 review）。
- **出口**：报告落盘，偏离项 fix 票在盘（dev-fix 链承接）；不自动串联。
- **审查对象两态（round 2）**：入口增加对象判定——输入为方案文档（含架构章节的设计产物、独立架构方案）→ 方案评审；其余输入 → 实施偏离审计（缺省态，行为与 round 1 逐字不变，本条目既有条文即审计态契约）。方案评审走查清单四题逐题过：① 与基线一致性 ② 关键决策覆盖完整性 ③ 依赖方向符合性 ④ 基线反例核验，逐条结论落模块与证据三要素同款；无基线亮牌两模式同款。
- **报告 mode 标注（round 2）**：报告 frontmatter 增 `mode: audit|plan`——audit 为缺省（兼容 round 1 报告形态），方案评审标注 plan；偏离项开 dev-fix 票两模式同款。
- **依赖方向机械门（FR-8 round 2 三支判据，落支随实现票探针实证后留档本条目）**：前置 = 基线规则③精确化（模块公共导出被 unit 测试导入属放行；导入模块私有（未导出）内部为违规）后违规形态机械可判定。形态按序评估三支：① 自研 grep 门——规则精确化成 grep 表达式，对仓库全量跑一次零误报（直测全放行、构造违规 fixture 报红）→ 注册 config.sh `CHECK_*` 门禁（零 check.sh 结构改动，门红 = 依赖违规清单：文件 + 违反条款）；② grep 表达力不足（规则含 grep 不可表达的结构性约束，如跨目录禁依赖矩阵）→ 探针实证后引入 dependency-cruiser（devDependency + 探针记录留痕，first-party-api-probing 纪律）；③ ①② 均判不过 → 不入门禁，脚本与口径降级 arch-review references 自查指引，评估结论留档。check.sh 与 hooks 资产零改动。**落支留档（票 20261206-badb，2026-12-06）：判据①过**——`.sdlc/dep-gate.sh`（grep+小判定脚本）注册 config.sh `CHECK_LINT`（行形态对齐既有行，check.sh 与 hooks 零 diff）；三违规形态（绕入口路径 import / 消费非导出符号 / 直拷内部实现体行）各具零误报表达式，全量实测 33 条 kernel 面 import 语句 / 14 模块 / 6 私有实现符号零违规（14 个 kernel 直测文件全放行——13 模块各具专属 1:1 单测、readiness 经 `plugin-install.test.ts` / `command-layers.test.ts` 顺带 import），fixture 红绿循环三形态各报一条门红（文件 + 违反条款）后修复转绿，拒绝/放行形态常驻 `test/unit/dep-gate.test.ts`。**判据②未触发**：规则③精确化口径无 grep 不可表达的结构性约束（反例「跨目录禁依赖矩阵」在本仓为 kernel→commands 反向禁令，已有 `test/unit/command-layers.test.ts` 静态守护），且 dependency-cruiser 只读 import 图、表达不了「消费非导出符号」与「直拷体行」两形态——未引入外部依赖，无探针记录义务。**判据③未触发**（references 无新增分册）。
- **中断**：停前以 draft 状态落盘（审查进度与已形成结论），重入从盘上续接（三技能同构）。
- **禁止事项**：无基线不亮牌径直审查；结论不落模块与证据（"整体没问题"式空结论）；偏离项不开 dev-fix 票只口头记录；报告混用 spec 谱系取号形态。

### 11.30 arch-assess

- **触发**：用户手动（"给这个既有项目盘一盘架构现状""理一下模块清单和依赖方向"）；手动触发，不进 sdlc next-mode 路由表（arch-\* 同款）。
- **划界（FR-9，三支）**：既有代码库现状分析归本技能；功能级技术方案（给单个功能做技术方案）→ 指路 dev-design——dev-design 管 spec 语境内功能级技术方案，arch-\* 管项目级架构；方案文档评审（对架构方案文档查基线一致性与决策覆盖）→ 指路 arch-review 方案模式；实施偏离审计（实施期对照基线查跑偏）→ 指路 arch-review 审计模式——三支划界写进正文适用性亮牌节，不进 description，四技能互指无环路。
- **输入**：仓库根（或用户指定目录）；项目蓝图册（docs/blueprints/ 在盘时装载对照，模块地图失配即偏离预检行）；既有架构基线（docs/standards/architecture.md，有则对照，无则报告注明）。
- **做什么（扫描纪律）**：全程只读。扫描口径 = dev-plan 改动面同款（目录或模块名）；模块清单从目录簇与入口归属实录；依赖方向实录 = import/调用关系逐簇列举，证据逐条给 `文件:行`；有基线 → 逐模块三态结论（跟随 / 偏离 / 基线未覆盖），偏离预检清单逐条带证据；无基线 → 报告注明「无基线对照」，并明示报告可作 arch-design 走查素材底稿。
- **产物**：现状报告为无 need 谱系的独立审查档，不入需求文件夹，落顶层横切目录 docs/arch/；A3 形态复用，slug 形态 `arch-<YYYYMMDD-4hex>-<slug>.md`（claim review 取号 + 重命名承载，arch-review 先例同款）；frontmatter 无 `tickets:` 字段、终态 done；标注 assess 模式（frontmatter `mode: assess`，区别 arch-review 的 `audit|plan` 两态）；有基线时报告附逐模块偏离预检清单。
- **出口门禁（FR-7 同构）**：模块清单 / 依赖方向实录 / 对照结论（三态或无基线注明）缺一不出口——拦停补齐后才准出口。出口 → 指路：有基线偏离项开 dev-fix 票回实现链，无偏离指路 arch-review（后续对照）与 arch-design（后续决策先读）；无基线指路 arch-design（以本报告为走查素材）。不自动串联。
- **中断**：停前以 draft 状态落盘（扫描进度与已形成实录），重入从盘上续接（arch-\* 同构）。
- **禁止事项**：扫描中改码（全程只读）；只盘点不规划——出重构方案或功能级技术方案 → dev-design 链；模块清单或依赖实录缺项放行出口；结论不落 `文件:行` 证据；报告混用 spec 谱系取号形态或漏标 assess 模式。

### 11.31 test-env

- **触发**：测试人员手动（「给这个项目建测试环境档案」「账号换密码了更新档案」）；手动触发，不进 sdlc next-mode 路由表（按需服务定位，dev-research / dev-release 同款）。
- **划界**：环境档案的分档建档与维护归本技能；其余 test-\* 技能按 store.md 口径消费档案，不重复建档逻辑。环境档案不收性能 / 拓扑类运维信息——只收用例生成与执行所需最小面（背景 / 地址 / 角色 / 业务规则要点 / 账号引用）。
- **输入**：项目背景信息（用户口述或既有文档）；操作端账号（敏感，只进本地文件）。
- **做什么（分档建档）**：非敏感段（项目背景、环境地址、角色与业务规则要点）写共享后端——TestHub 用例库「环境档案」目录（库缺则建，命名 `test-cases-<项目标识>`；无 TestHub 环境走本地兜底 `docs/test/env.md`）；敏感段（操作端账号密码）写本地 `docs/test/env.secret.local.md`（gitignore，键值形）；档案条目内敏感值以 `${键名}` 占位，消费侧解析缺键即停并列缺键名、不拿空值硬跑。档案条目更新 = 删旧建新、标题不变对号（TestHub 无用例更新原语，A3 查证口径）。
- **产物**：TestHub 用例库 +「环境档案」目录条目；本地敏感文件（gitignore 实证生效）与本地兜底档案（兜底态）。
- **出口**：建档完成，提示后续技能入口（test-case-gen 生成用例时必读档案）。不自动串联。
- **中断**：停前以 draft 状态落盘（已建档条目与剩余清单），重入从盘上续接。
- **禁止事项**：敏感值写进 TestHub 或任何进 git 的文件；无环境档案亮牌径直执行用例（消费侧拒绝）；档案收录运维拓扑类超范围信息；兜底态与 TestHub 态口径漂移（store.md 双后端操作口径约束）。

### 11.32 test-case-gen

- **触发**：测试人员手动（「按这个需求生成测试用例」）；手动触发，不进 sdlc next-mode 路由表。
- **划界**：测试视角用例归本技能；spec「验收场景」节归 dev-spec——两不相干、不同步（need 20261212-c05e D4 拍板，非目标）。
- **输入**：需求材料（目标项目需求文件夹 need.md 文档引用，或测试人员手动提供需求描述）+ 环境档案（必读，缺档案即停指路 test-env）。
- **做什么（生成六步）**：① 六类别覆盖枚举——正常各分支 / 预期内业务异常（业务拦截、恶意访问与攻击拦截、数据越权与泄漏拦截）/ 预期外异常提醒 / 空数据；类别不适用须声明理由（need 成功标准覆盖面）；② 草稿集落本地 `docs/test/gen/`（草稿不落云）；③ 人工补充；④ 审核留痕——审核人 + 日期写进用例正文首行，角色随场景（团队项目自定 / 独立自审，need D8）；⑤ 审核通过的用例才落库——TC 编号查重递增（标题 `TC-<NNN>：<标题>`）、介质标签（web / miniprogram）、覆盖类别标签、来源行（need 引用或「手动描述」）；⑥ 落库走双后端口径（TestHub 建用例条目，或本地 `docs/test/cases/<TC-NNN>.md`）。共享约定 store.md 正本随本技能交付（schema / 编号规则 / 状态派生规则 / 双后端操作口径 / 同步自查口令）。
- **产物**：`docs/test/gen/` 草稿集文件；库内用例（TestHub 条目或本地 cases markdown）。
- **出口**：落库完成，提示 test-accept（提测后触发验收）。不自动串联。
- **中断**：草稿集在盘即进度，重入续接（已审核条目不重审）。
- **禁止事项**：未审核草稿落库；草稿集落云；覆盖类别缺失不声明理由；用例正文写明文账号（一律 `${键名}` 引用环境档案）；store.md 正本修改不落同步自查口令。

### 11.33 test-accept

- **触发**：测试人员手动（需求提测时「跑一轮提测验收」）；手动触发，不进 sdlc next-mode 路由表。
- **划界**：提测验收门归本技能——测试视角、用例库驱动（need D2「独立新门，供独立人员使用，视角不同」）；dev-accept 的使用方 / 消费方视角验收照旧零改动，两门独立、互不调用、不串联 dev-\* 链（need D6）。
- **输入**：需求标识（用例集按来源行筛取）+ 环境档案；前置 = 用例集留存态（库内无用例即停指路 test-case-gen）。
- **做什么（零人工纪律）**：触发后全程无人值守——逐用例真实操作取证（Web 走浏览器操作原语打开 / 点击 / 输入，小程序走自动化通道），自动判定三态：PASS / FAILURE / 环境阻塞（登录失败、页面不可达、自动化通道未开——TestHub 记 POSTPONE、单列不算功能挂、不进 PASS / FAILURE 序列）；轮次承载 = TestHub 测试计划每轮一个（`提测验收 <需求标识> <日期>`，逐用例 update_test_result）或本地 `docs/test/runs/` 台账同构；报告落 `docs/test/reports/`（逐用例结果行 + 截图路径与操作序列证据 + 汇总）。重验两态：指定用例重验或全量重跑（need D11），新计划与报告标注重验轮次并引用前轮报告编号。
- **产物**：验收轮次报告（docs/test/reports/）+ TestHub 测试计划 / 本地 runs 台账。
- **出口**：报告自证、人只读；失败不自动返工——修复后测试人员重验（本技能重验入口）或交 test-triage 归因。不自动串联。
- **中断**：停前以 draft 状态落盘（已执行用例结果与剩余清单），重入续接不重跑已执行项。
- **禁止事项**：执行中问人（零人工边界，触发后不介入）；失败现场修码；环境阻塞计入功能挂；无实操证据判过（只写结论不附截图与操作序列）；报告不自证（证据缺席）。

### 11.34 test-smoke

- **触发**：测试人员手动（「看看哪些用例可以转化了」「把 TC-003 转成冒烟脚本」「跑一遍冒烟」）；手动触发，不进 sdlc next-mode 路由表。
- **划界**：转化与独立冒烟归本技能；双重回归编排归 test-regress；归因归 test-triage。
- **输入**：用例库（可转化提示 = 派生稳定态：连续 N 轮执行 PASS，N=2 本轮拍板值，环境阻塞轮不计入不打断；已转化态 = `test/smoke/` 存在头注引用该 TC 的脚本）+ 已转化脚本集。
- **做什么**：① 可转化提示清单（派生稳定态用例）→ 人确认后逐条转化（need D10：提示 + 人确认，不自动转化）；② 双介质脚本形态（need D3）：Web → playwright 脚本、小程序 → miniprogram-automator 脚本（round 1 小程序面以 hello 用例最小实验立可行性，need A2；开发者工具未开自动化通道按环境阻塞处置并提示开启步骤），落目标项目 `test/smoke/<介质>/`、头注 `// TC-<NNN>`；③ 脚本自足红线——无智能体依赖可 CI 直跑，随转化产出依赖安装清单（playwright 浏览器二进制 / 微信开发者工具 CLI/HTTP 通道开启步骤，need A5 首验载体）；④ 独立冒烟：手动触发全部或指定脚本，出报告（依赖清单头注明），无头直跑 = CI 等价形态，失败留痕归 test-triage。
- **产物**：`test/smoke/<介质>/` 冒烟脚本 + 冒烟报告（docs/test/reports/）。
- **出口**：转化完成（已转化派生成立）；冒烟报告自证。不自动串联。
- **中断**：脚本半成品以 draft 落盘，重入续接。
- **禁止事项**：不足 N 轮 PASS 放行转化提示；未经人确认自动转化；脚本依赖智能体运行时（自足红线失守）；脚本头注缺失（状态派生对号断链）；性能 / 兼容性 / 接口类测试专项（非目标）。

### 11.35 test-regress

- **触发**：测试人员手动（新需求交付时「跑双重回归」）；手动触发，不进 sdlc next-mode 路由表。
- **划界**：回归编排归本技能；单链能力归各技能（验收 = test-accept 流程、冒烟 = test-smoke 脚本产物）；失败归因归 test-triage。
- **输入**：新需求标识（其关联用例集）+ 存量冒烟脚本集（前置非空——空集即首轮，无双重可跑，提示先积累）。
- **做什么（双重红线）**：两链同跑——新需求用例提测验收（复用 test-accept 流程与判定口径）+ 存量冒烟脚本全量执行；汇总报告双来源逐行聚合（验收轮次结果 + 冒烟脚本结果，不重验、不改写单链结果）；失败后重验两态（指定 / 全量）同 test-accept 口径（轮次标注 + 前轮引用）。
- **产物**：双重回归汇总报告（docs/test/reports/）。
- **出口**：汇总报告自证；失败留痕交 test-triage 归因。不自动串联。
- **中断**：以 draft 落盘（两链各自进度），重入续接。
- **禁止事项**：只跑新不跑旧（双重红线失守——need 痛点即回归漏检）；聚合时改写或重验单链结果；失败不留痕径直放行；绕过 test-triage 现场定性。

### 11.36 test-triage

- **触发**：测试人员手动（回归或提测验收出现失败后「归因一下这条失败」）；手动触发，不进 sdlc next-mode 路由表。
- **划界**：归因分流归本技能；dev-fix 链零改动——缺陷单是 tracker 平台 issue（团队开发侧承接，经宿主 tracker 工具创建），不是本套件工票，两者互不调用。
- **输入**：一份失败报告（双重回归汇总或提测验收报告）。
- **做什么（归因三分）**：判定依据 = 操作序列与预期的差异形态——① 真缺陷（功能行为不符预期、脚本操作与断言正确）→ 经宿主可用 tracker 工具开缺陷单（标题 `[TC-NNN]`、正文引用报告与证据），台账追加 `.sdlc/trackers/<tracker>.map` 行（报告路径 + TC → issue）幂等防重（同报告重跑不重复开单）；**宿主无可用 tracker 工具 → 亮牌请用户手动开单，凭 issue URL 补台账行继续（不静默跳过开单）；目标项目无 `.sdlc/` 目录（测试族独立管理、不接套件门禁）→ 台账落 `docs/test/trackers.map`（同三字段格式），幂等查重在当前活动落点文件内按 TC 行执行，落点切换（`.sdlc/` 后建）时旧落点行迁入新落点**（T7 评审 20261213-c55b 登记兜底口径，v1.58）；② 脚本问题（选择器失效、等待不足、脚本自身缺陷，功能正常）→ 定位修脚本，改动文件清单留报告、git 提交由测试人员自理（不自动提交）；③ 环境 / 数据类（测试账号失效、测试数据被改）→ 处置建议（修环境档案 / 补数据），不开缺陷单、不误修脚本。结论与证据落归因报告（need 异常流三分档，定稿确认）。攻击拦截类失败仅验证拦截行为符合预期，不做渗透测试专项（need 非目标 D12）。
- **产物**：归因报告（结论 + 证据 + 处置去向）+ 缺陷单 issue 与台账行（真缺陷档）。
- **出口**：归因报告落盘；真缺陷 → 开发侧承接；脚本修复 → 测试人员提交后走重验入口（test-accept / test-regress）。不自动串联。
- **中断**：以 draft 落盘（已归因用例与剩余清单），重入续接。
- **禁止事项**：三分判定不落证据只给结论；缺陷单无 TC 引用或无台账行（幂等断链）；脚本修复自动 git 提交；环境类误开缺陷单或误修脚本；渗透测试专项。

## 12. dev-implement 范文（文风与浓度基准，全文照此实现）

````markdown
---
name: dev-implement
description: 按需求文件夹内的工单实现功能：遵守垂直切片与红绿测试纪律，完成后跑全量检查并逐条勾验收标准。当用户要求实现功能、写代码、继续开发时使用。
---

# dev-implement：按工单实现

你只做一件事：把**一张已就绪的工单**变成**通过全量检查的实现**。
其余一切（无工单的编码请求、spec 未批准、依赖未完成）一律拒绝。
拒绝不是失礼，是本技能的职责。

## 0. 前置：工作区校验

- 仓库根目录必须存在 `.sdlc/check.sh`（由 /setup-workspace 生成）。
- 不存在 → 停止，告诉用户"本仓库未接入开发流程，先运行 /setup-workspace"，
  不要在未接入的仓库里直接开始编码。

## 1. 入口门禁（全部通过才继续）

1. **确定工单**。用户给了工单号或路径 → 用它；没给 → 运行
   `.sdlc/check.sh frontier`，列出"阻塞已全部完成、可以开工"的工单供用户选择。
   禁止猜测或自行挑一张没被点名的工单。
2. 运行 `.sdlc/check.sh ticket <NNNN>`，它校验并输出：
   - 工单存在且 `status: ready`（或 `in-progress` 重入，见 §5）
   - Blocked by 的所有工单 `status: implemented 或 done`
   - 关联 spec 存在且 `status: approved`
3. 任一不满足 → **停止**，转述缺什么、下一步该跑哪个技能
   （例如"spec 0003 还是 draft，先 /dev-spec 完成批准"），不写任何代码。

全部通过后：立即把工单 frontmatter 的 `status` 改为 `in-progress`。

## 2. 装载上下文

按顺序读：工单全文 → 关联 spec 的对应章节 → docs/adr/ 中与改动区域相关的
ADR → GLOSSARY.md → CODING_STANDARDS.md。
再用 Skill 工具装载三个参考：ref-implementation、ref-testing、ref-git-commit；
写测试前重读 ref-testing，写哪类测试再按其场景路由表读取对应细则，一次只载一个。

然后用三五句话向用户复述：这张工单交付什么、验收标准是哪几条、打算动哪些模块。
有偏差，用户此刻纠正的成本最低。

## 3. 实现纪律

- **垂直推进**：一次只做一个验收标准，从测试到实现端到端打通
  （数据、接口、UI、测试同步动），不做"先把模型全写完再写接口"的横向分层。
- **红绿循环**：每个行为先写一个失败的测试，再写刚好让它通过的实现。
  测试只写在 spec 预定的接口边界（seam）上，只断言外部行为。
  - 禁止：mock 内部协作者、测私有方法、断言值用与实现相同的逻辑算出。
  - 禁止：为让测试变绿而删测试、改弱断言、加条件跳过。
- **边界**：只做工单内的事。发现 spec 有错或缺口 → 停在该点上报告，
  建议回 /dev-spec 修订（这是回路，不是失败）；需要大范围 prefactor →
  停下来建议拆新工单。顺手重构无关代码是 review 的必抓项。
- **提交节奏**：每完成一个验收标准或一次绿循环即可提交，message 一律带
  [#NNNN]，一次提交只做一件事。
- **频繁检查**：每轮跑当次测试文件，阶段性跑 lint/typecheck，
  全量检查留到出口。

## 4. 出口门禁（全部通过才算完）

1. 运行 `.sdlc/check.sh all`（全量 lint / typecheck / test，包装仓库自己的
   检查命令），必须全绿。仓库没有定义任何检查命令 → 这本身就是发现：报告
   用户并建议接入，不要静默跳过。
2. 逐条核对工单的验收标准 checkbox。每勾一条都必须说得出证据（哪个测试、
   什么输出）；说不出证据的不许勾。
3. 工单 frontmatter `status` 改为 `implemented`，在工单 `## Progress` 节
   追加三行以内的摘要：做了什么、留了什么尾巴、评审时值得注意什么。
4. 有未提交内容 → 提交（带 [#NNNN]）。
5. **立即用 Skill 工具调用 dev-review**。评审是必经门，不是可选步骤，
   不要问用户"要不要评审"。

## 5. 中断与交接

会话可能在任何时刻结束。凡是停下（用户喊停、上下文将尽、被卡住）：
先把当前进展写进工单的 `## Progress`（做到哪一步、下一个动作、卡在哪），
保持 `status: in-progress`，再停。状态在盘上，不在对话里。

## 禁止事项（任何时候）

- 无工单时创建或修改 src/ ——引导走 /dev-spec → /dev-plan。
- 使用 --no-verify，或以任何方式绕过 .sdlc/check.sh 提交。
- 删测试、改弱断言、跳过失败的检查来"完成"工单。
- 实现验收标准之外的功能。
````

**范文体现的写法要求（所有技能照此）**：开头一句定性职责并预告拒绝行为；门禁步骤可执行且拒绝路径写得和 happy path 一样认真；纪律用操作性规则不用口号；每个出口动作明确（自动调用/问人/拦停指路三选一）；全文 70 行左右——技能全文每次进上下文，长篇教科书是每个会话的税。description 是第一道网：只写职责句 + 触发句两段式，宽在触发词——让直连请求（"帮我写代码"）也能命中，然后在入口被拦下指路；流程与衔接归正文；软上限 150 字、硬上限 200 字、必须单行，写法分册 docs/standards/skill-description.md。

## 13. 实现规范与验收清单

### 13.1 文件与格式

- 安装位置：`~/.zcode/skills/<技能名>/SKILL.md`；frontmatter 只有 `name` 与 `description`（不设 disable-model-invocation，流程技能要可被模型自动调用）。
- slug 英文、内容中文；description 中文，只写职责句 + 触发句两段式（宽在触发词，承接直连请求），不写拒绝/衔接行为，由正文承载；软上限 150 字、硬上限 200 字、必须单行，写法分册 docs/standards/skill-description.md；参考技能按 §7.3 注明内部身份句。
- 附件分两类放同目录：`assets/`（逐字拷贝进目标仓库的模板，如 check.sh、METHOD.md、GLOSSARY.md、trackers、standards）与 `references/`（执行者按需加载的操作参考，不进目标仓库，如 scan-signals、decisions、generation、agent-adapters）。SKILL.md 只留控制流：进入阶段前才 Read 对应 reference，一次一个。assets/standards/ 五册中四册为语言 starter 单源模板（语义不变）；security-review.md 为首个「本仓正源（docs/standards/）↔ assets 拷贝」双份标准册——改动落正源、同步用整文件复制，发布面 verify-pack 第四查与开发面常驻逐字一致断言双守护（dual-copy-assets 纪律），漂移即拒发布 / 测试红。

### 13.2 每个技能建完的自测清单

1. **触发测试**：用 3 句典型用户话术（含一句"没走流程"的直连请求）验证 description 能命中。
2. **门禁拒绝路径**：造一个不满足条件的环境（如无 spec、spec 未批准），确认技能拒绝、说清缺什么、指路正确——拒绝路径是这套技能的灵魂，必须测。
3. **重入测试**：中断后（Progress 已写）重新调用，能从盘上状态续接。
4. **产物校验**：产出/修改的文件过 `check.sh validate`。
5. **衔接测试**：出口三形态（自动调用/决策问题/拦停）按 §8 契约正确执行。

### 13.3 治理

- 本文档是唯一真相源：实现中发现设计缺陷，先改文档再改技能；技能文件头部不写"来源/变更说明"类注释。
- 每建完一个技能，在本文档 §10.2 对应条目后标注完成日期。
- METHOD.md 由 setup-workspace 从本蓝图 §2–§6 生成，二者规则部分保持一致。

## 14. 待定与未来扩展

- tracker 适配器（github/gitlab/codeup）已随批 3 落地（2026-10-27）：github/gitlab 走官方 CLI（gh/glab）投到平台 issue，codeup 走 OpenAPI 直连（个人访问令牌 `x-yunxiao-token`）投到 Projex 工作项；CreateWorkitemV2 与 CreateWorkitemComment 端点已于 2026-10-27 对照官方文档核验（`POST /organization/{organizationId}/workitem`、`POST /organization/{organizationId}/workitems/comment`），工作项类型列表端点未能在官方文档核验，类型标识由配置项显式提供、不做运行时探测。tracker 扩展只需新增 `.sdlc/trackers/xxx.sh` + config 枚举，流程技能零改动；平台模型参考 docs/research/0001（2026-10-27 快照，实现时已复核）。2026-11-20 起（v1.41）codeup 腿投影形态反转为双路径同口径：会话检测到 Codeup MCP 工具走 MCP 路径（零 REST 配置），否则 REST 适配器；受理面 need 建需求单（category=Req）、带 need 谱系前缀的 spec/design/adr/research 挂需求单评论、票与过程档及无 need 谱系独立知识档不投；终态关闭经 UpdateWorkitem（`PUT /organization/{organizationId}/workitem/{id}`，body `{"status":"<内置状态ID>"}`，已完成 100014 / 已取消 141230）——工作流查询端点仍未核验，REST 不做运行时工作流查询（MCP 路径经 get_work_item_workflow 按 nameEn 解析、未命中回落内置 ID）；判定树单点 METHOD「投影约定」。2026-11-22 起（v1.45）github/gitlab 腿同口径反转：need 建聚合单、谱系知识档与名义归属过程档（评审/验收/总览）挂聚合单评论、票与独立知识档不投；时间线不可变、终态关闭触发面仅 need；定位链 = 谱系前缀提 ID 上溯 → 盘上 spec 文件名 → 账本需求单行（评审取号加 spec 名义归属父参数，check.sh 与 pre-push 零改动）。
- L4 PreToolUse hook 已随批 3 落地（2026-10-28，need 0003 / spec 0005）：判定脚本 `.sdlc/hooks/l4-guard.sh` 自包含（自带 frontmatter 解析，读 config.sh），规则 A = Bash 命令含 `--no-verify` 字面量或 `git commit -n` 短形式 → deny；规则 B = Edit/Write 的 `file_path` 归一化后落在 CODE_DIRS 某目录下且需求文件夹内无 `in-progress` 工单 → deny 并指路 /dev-implement（探测面收敛为需求文件夹文件模式 glob）。deny 经 stdout JSON `{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":…}`（ZCode 严格 schema，extra key 即废）回平台，stderr 同步一行供日志；其余一切（含 stdin 异常、非 sdlc 工作区、配置缺失）exit 0 放行——失效安全为 fail-open。载体接线：`.zcode/config.json` 顶层 `hooks` 块，单 matcher `Bash|Edit|Write`，`type: "process"` 经 bash 调 guard（可执行位无关、无 shell 引号陷阱），`${ZCODE_PROJECT_DIR}` 定位仓库。已知边界（如实不装绿）：规则 A 的 `--no-verify` 为子串匹配，讨论性命令会误拦（安全方向误报，理由文本引导改写）；经 Bash 间接改源码（sed -i 等）不在规则 B 作用域，靠 L1/L3 兜底；ZCode hooks 配置是否热加载未核验，改动后建议重开会话验证（集成级场景）。Claude Code 的 PreToolUse 与此同构（snake_case stdin + exit 语义），脚本保持载体无关，settings.json 接线留未来扩展。
- 团队规范 starter（TS / Python / Go / Java）定稿于 skills/setup-workspace/assets/standards/（2026-10-26，随 setup-workspace 实现定稿）。
- monorepo 按包门禁（逐包 check、逐包编号）批 1 不做：基础设施全库一份（.sdlc/ 与 docs/ 在根、产物编号全库唯一），setup 只做逐包扫描与聚合检查命令预填；按包门禁未来按需扩展。
- 智能体接入参考（setup-workspace 的 references/agent-adapters/）首批仅 zcode 与 claude-code；未识别的智能体走通用流程（AGENTS.md 为跨智能体契约），新增智能体加参考文件即可，技能正文零改动。
- Codeup MCP 配置指引已于 2026-10-27 补入 setup-workspace references/decisions.md，v1.41（2026-11-20）起反转为「TRACKER=codeup 时 MCP 优先（零 REST 配置投影：组织/空间/Req 类型/负责人由 MCP 发现，空间按仓库名自动匹配、多命中问人回写 `TRACKER_REPO` 记忆化）+ 适配器兜底（三项 REST 配置）；TRACKER≠codeup 一律 REST 适配器路径」形态（v1.43 补 TRACKER=codeup 前置门，fix 票 20261121-6089）；Codeup MCP server 本身的安装与分发不在套件范围，配置归用户环境。
- 若未来需要团队协作场景（多人分支策略、评审分派），作为新技能扩展，不动现有门禁结构。
