# ai-infra 项目蓝图（主册）

> 蓝图集（docs/blueprints/）是项目设计真相源的**汇合视图与索引层**，不替代轮次产物（need / spec / design / ticket 照旧）。
> 权威序：蓝图与最新轮次产物冲突时以轮次产物为准，冲突即漂移信号（发现即写「待回写漂移」节标记行）。
> 册类型：项目主册（本册）/ 入口主册（adoption / maintenance / skills / plugins）/ 全局册 / 模块册（按需）；维护者 = /dev-blueprint 技能。

## 定位与边界

**是什么**：门禁式 SDLC 技能套件（42 个技能，全部已实现；`skills/` 正源，全量在盘）+ 其 npm 安装器 `@hankchen/infra`（`bin/` + `src/`，包根 = 仓库根，`files` 白名单全量随包分发）。套件把单次变更装进七阶段门禁流水线（澄清 → 调研 → 设计 → 规划 → 实现与评审 → 交付 → 沉淀）；安装器把技能与插件资产装进任意目标 git 项目并接 `.sdlc/check.sh` 门禁。

**不是什么**（边界与非目标）：

- 不是应用业务仓库——不承载业务代码，只承载技能正源、安装器与发布面。
- 不是流程规则唯一来源——流程规则唯一来源是 [docs/METHOD.md](../METHOD.md)，本蓝图是其上的汇合视图；术语权威 = GLOSSARY.md 流程术语章 + 本册共享术语节。
- 不收编 ADR——docs/adr/ 文件与机制零改动，本蓝图决策关联层只做当前态关联与指针。
- 不承载 UI 原型与设计稿——design-\* 套件职责，落 docs/designs/。

## 入口索引

| 入口 slug | 使用者群体 | 子目录 |
|---|---|---|
| adoption（接入） | 目标项目维护者：装套件、接门禁、日常用技能 | [adoption/](./adoption/) |
| maintenance（维护） | 本仓库维护者：改发布面、发版、守护门禁与测试 | [maintenance/](./maintenance/) |
| skills（技能） | 技能作者与维护者：42 技能正源的设计与规格面 | [skills/](./skills/) |
| plugins（插件） | dsh 宿主插件维护者：插件资产的安装与维护 | [plugins/](./plugins/) |

## 架构分层与模块地图

模块口径 = dev-plan 改动面同款（目录或模块名）。施工装载（dev-implement 开工 / dev-review、dev-accept 按需）：命中恰一入口 → 装项目主册 + 该入口主册 + 命中模块册；命中多入口 → 装项目主册 + 各命中入口主册 + 命中模块册；未命中 → 只装项目主册 + 亮牌建议补登记，不拦截开工。

| 模块 | 入口归属 | 说明 |
|---|---|---|
| `skills/` | skills | 42 技能正源（全部已实现），安装器原样拷入目标项目 |
| `agents/` | plugins | 插件资产两级布局（宿主/插件目录），当前 dsh 宿主 |
| `bin/` + `src/` | adoption | 安装器 CLI（TS ESM 零构建直跑）：program.ts 装配 / commands/ 命令定义 / kernel/ 安装内核十四模块 |
| `scripts/` | maintenance | 发布面：prepack / postpack / verify-pack / verify-bundle / publish-gate |
| `test/`（unit / e2e） | maintenance | node:test 全量门（`pnpm test`） |
| `.sdlc/` | maintenance | 本仓库自宿主门禁：check.sh、config.sh、hooks、trackers 适配器 |
| `package.json` / `tsconfig.json` | maintenance | 包清单与编译拍板（tsconfig 头注释是拍板权威记录） |
| `docs/` | 共享 | 流程产物目录全集（12 流程目录，overviews / retros / sessions 含内）+ standards/ 分册 + METHOD.md（流程规则唯一来源） |
| `GLOSSARY.md` / `AGENTS.md` / `CODING_STANDARDS.md` | 共享 | 术语表、哨兵块与门禁入口说明、编码标准索引 |

## 关键决策关联

跨入口共享决策。每条 = 现状 + 为什么 + 取舍，指回 adr 文件；ADR 的立与取代归 dev-design，本层只做当前态关联与指针。

- **包根 = 仓库根，零拷贝资产分发**——现状：package.json 置仓库根，`files: [bin, src, skills, agents, scripts]` 直接引用仓库现状目录，`pnpm pack` 产物里的技能即 `skills/` 原文件，发布对账（verify-pack 清单相等）结构性成立。为什么：npm `files` 只收包目录内文件，包放子目录必须引入拷贝/构建步骤，双份资产漂移与「纯 markdown 套件仓库」现状冲突。取舍：仓库根即包根——package.json / lock 入库、node_modules 与 \*.tgz 靠 .gitignore；发布走 tarball 三步 `pnpm pack → pnpm run verify:pack <tgz> → npm publish <tgz>`，目录直发被 prepublishOnly publish-gate 结构性拒绝。发布面 bin 语义被 f650 收窄（行内承载：f143 整册不被取代）。→ [docs/adr/20261115-f143-npm-package-root-repo-root.md](../adr/20261115-f143-npm-package-root-repo-root.md)
- **TypeScript 双形态：仓库内零构建直跑 + 发布面 prepack 预编译**——现状：src/bin/scripts/test 源码全 .ts 直跑（node 默认剥类型，erasable-only），发布面经 scripts/prepack.ts 显式换载预编译，tarball 含编译 .js 且 bin 指编译产物。为什么：node 拒剥 node_modules 祖先下的 .ts（`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`，官方有意设计、无旗标逃生），npm install / npx 全消费路径在 node_modules 内，发布直发 .ts 结构性不可行。取舍：发布流程引入 prepack/postpack 备份换载还原 + devDeps typescript；编译产物 .gitignore 兜底，仓库树常态零构建、不留 .js 编译产物。→ [docs/adr/20261115-f650-ts-repo-zero-build-publish-precompile.md](../adr/20261115-f650-ts-repo-zero-build-publish-precompile.md)
- **架构风格 = 模块化单体，依赖方向三规则**——现状：单包单进程、模块内高内聚（commands / kernel / skills 面各自成簇），依赖单向不成环、接口归属独立层或消费方、禁止反向与跳层依赖；权威细则落架构基线分册（docs/standards/architecture.md，arch-baseline 跟随载体）。为什么：个人 + AI 协作的纯 markdown 套件仓库，部署形态单一（npm 包）、团队规模一人，微服务/事件驱动的运维成本无收益。取舍：放弃进程级拆分的隔离收益，换模块边界的走查式守护（arch-review 对照基线审查；机械校验 round 2 预登记 dependency-cruiser 式下沉）。→ [docs/adr/20261206-762b-arch-style-modular-monolith.md](../adr/20261206-762b-arch-style-modular-monolith.md)
- **目录架构 = 按功能纵切（安装器内部按层横切）+ 七模块边界**——现状：skills/agents/scripts/test/docs 按功能纵切成簇（每簇独立可发布/可门禁），bin+src 安装器内部按层横切（program / commands / kernel）；七模块边界清单与数据所有权落基线分册。为什么：领域复杂度集中在安装器内核，纵切让技能资产与宿主插件资产互不牵连、认知成本最低。取舍：跨簇复用（如 standards 双份副本）靠整文件复制纪律（dual-copy-assets）而非抽共享层，接受受控冗余换解耦。→ [docs/adr/20261206-b93a-arch-directory-boundaries.md](../adr/20261206-b93a-arch-directory-boundaries.md)

入口专属决策在各入口主册（skills：0002 / 0003 / 945d / 4b4a；adoption：af69；plugins：6037 / ad91 / 5606）；superseded 链在册内行内承载。

## 共享术语节

以下 55 条项目术语自 GLOSSARY.md 项目术语章迁入（2026-11-25 立骨架，用户拍板全批判共享）。此后新术语经 dev-clarify 双语态登记：蓝图在盘 → 命中入口的入口主册术语节，共享术语登记本节，判属争议亮牌。

- **稳态假设** —— 混沌测试的前置判据：一句可度量的系统正常状态描述，加"用哪些指标证明它成立"（如"下单成功率 ≥99.9%，以订单表增长与错误率为证"）；先有稳态假设才准注入故障（首次出现：ref-testing 技能 references/chaos.md）。
- **投影** —— tracker 适配器或 Codeup MCP 会话把 docs/ 产物单向镜像到平台对象的行为，两路径同口径（判定树单点 METHOD「投影约定」，各技能 publish 步骤只引用不复述）：三腿统一聚合口径——一次需求开发 = 远端一个聚合单：need 建需求单（Req 类；GitHub/GitLab 腿为 issue），带 need 谱系前缀的 spec/design/adr/research 挂对应聚合单评论，带 spec 名义归属前缀的评审/验收/总览经定位链挂聚合单评论（仅 GitHub/GitLab 腿；Codeup 腿过程档不入云效），票与无 need 谱系独立知识档不投（票审计留痕 = commit 引用）；时间线不可变，演进一律追加评论不覆写（edit-in-place 废止，spec 20261122-cda7）。产物 `status` 已终态时投影同步关闭平台投影对象，触发面仅 need 形态（终态集合对齐本表状态机：GitHub/GitLab done/fulfilled/passed/accepted/superseded/approved/reviewed/reconstructed → completed，rejected → not_planned；Codeup 同终态集合 → 已完成（内置状态 100014），rejected → 已取消（141230））——关闭是产物生命周期终点的表达，不是清扫回删，投影仍单向不回删；投影/关闭失败一律警告跳过不阻断，盘上产物永远是真相源（首次出现：need 0002 / spec 0004；终态关闭：spec 0004 修订 2026-11-19；MCP 双路径与 codeup 受理面：spec 20261119-20b1 修订 2026-11-20；三腿聚合口径与名义归属定位链：spec 20261122-cda7 修订 2026-11-22）。
- **名义归属** —— 产物谱系前缀所锚定的上级产物与其真实覆盖面可以不同：前缀定审计与投影的归属链（如评审取号绑 spec 谱系，供聚合单投影定位链解析），真实覆盖面由产物 frontmatter 字段如实声明（如评审 `tickets:` 列表可跨 spec）。先例：fix 票名义归属某 spec 而覆盖面独立声明（首次出现：spec 20261122-cda7 评审取号决策）。
- **映射文件** —— 适配器同目录的 `<tracker>.map` 三字段表（盘上相对路径、对象标识、对象 URL），支撑幂等共账：同产物重复投影一律追加评论不新建，行已存在不重复记账、旧代际行不回改；need 行第二列恒记自身对象标识，评论形态行第二列记承载需求单对象标识、第三列留空，评论定位恒走需求单行；丢失映射的后果仅是可能新建重复对象（首次出现：spec 0004 实现决策；聚合口径语义：spec 20261122-cda7）。
- **运行（run）** —— dev-execute 对一张 approved spec 的一次完整编排执行：独立运行分支 + 运行 worktree 内按运行依赖顺序图推进名下全部工票，止于一次合并确认；票合回运行分支是机械操作，不设人工门（首次出现：need 0004）。
- **工作区仓库** —— 多仓工作区形态下由 setup-workspace 在根目录 git init 出的仓库：只装流程基础设施（`.sdlc/`、`docs/`、AGENTS.md 等），不装子仓库源码（首次出现：need 0008）。
- **成员子仓库** —— 根目录第一层经用户确认入册的 git 仓库；受门禁、被扫描，各为单仓或 monorepo（首次出现：need 0008）。
- **成员清单** —— 工作区成员子仓库的落盘名册：初始化确认后生成，重跑按其 diff 增补/移出（首次出现：need 0008）。
- **运行依赖顺序图** —— 对一张 spec 名下全部工票按 blocked-by 拓扑排序得到的分层视图：同层票无依赖可并行，层间 blocked-by 边是串行约束；会话内计算、不落盘，执行进度由工单状态机表达（首次出现：need 0004）。
- **知识档** —— 价值越过终态仍被回读的产物档：need、spec、design、adr、research、standards；终态后留存于工作区与版本库（首次出现：need 0005）。
- **过程档** —— 价值在终态耗尽的产物档：ticket、review、overview；过程中盘上存在、被 `.gitignore` 排除、不进任何提交，验收通过后随蒸馏清扫删除（首次出现：need 0005；acceptance 移出、升格验收留存档——收口后留盘不随清扫删除：spec 20261219-5832 / ADR 20261219-76b1）。
- **蒸馏** —— dev-accept 在验收通过时把过程档产物中的耐久内容折回知识档的动作，四路落点：残余风险与证伪假设回 need、行为契约修正回 spec 验收场景、架构决策立 ADR、模式学习进编码标准；必须先于清扫（首次出现：need 0005）。
- **清扫** —— 蒸馏完成后删除该 spec 名下全部过程档产物（tickets / overviews / reviews）的动作，与蒸馏、spec 置 done 同一提交原子完成；不回删 tracker 投影；验收报告为验收留存档，收口后留盘、不在清扫面（首次出现：need 0005；清扫面收窄：spec 20261219-5832 / ADR 20261219-76b1）。
- **逆向产物** —— 扫描技能从存量代码逆向推断出的知识档沉淀物：need/spec/adr 形态与 AGENTS.md、GLOSSARY 项目术语章、docs/standards/ 的折叠内容；每条行为断言带文件:行证据与置信标注，逆向 need/spec 落盘即置 `status: reconstructed`，不进正向待办流（首次出现：need 0006）。
- **扫描基线** —— 逆向产物记录的扫描覆盖快照：扫描时点的 commit 与日期、已覆盖与未覆盖范围；补扫增量对齐后随之更新，未覆盖区不得被读成"不存在"（首次出现：need 0006）。
- **对账清单** —— 迁移技能产出的逐件归宿清单：每件外来产物一行，来源（本地路径 / issue 编号）→ 归宿（新产物路径 / 归档位置 / 显式弃置及理由）；外来 issue 处置失败也在此留痕（首次出现：need 0007）。
- **翻译映射** —— 迁移技能把外来产物逐件译为本套件形态的动作：未完成的外来工作进正向流程现态（spec 落 draft、ticket 落 ready，照常推进），已完成的历史产物译为沉淀形态（落盘即 reconstructed）或折进既有沉淀产物；逐件翻译不以原样归档替代，来源区分走产物正文「来源」行与对账清单，不走状态机（首次出现：spec 0010）。
- **改动面互斥** —— dev-plan 拆分纪律约束：同层（无 blocked-by 边）工票的预估改动文件/模块集合不相交；确需改动同一处的票并票、标 blocked-by 串行或按 expand–contract 重切三选一，用并行度换零合回冲突（首次出现：need 0010）。
- **层屏障** —— dev-execute 既有的层推进节奏：当前层全部票合回且预演绿才调度下一层；与流水线合回相对，need 0010 以流水线合回替代它（首次出现：need 0010）。
- **流水线合回** —— dev-execute 的目标推进节奏：票评审 approved 且依赖满足即合回运行分支并预演，不等同层其余票完成；前提是同层票满足改动面互斥（首次出现：need 0010）。
- **整图单运行** —— dev-execute 档 1（声明式工作流）的派发形态：整张运行依赖顺序图声明为一个工作流运行，同层并行与跨层依赖由脚本控制流表达（fan-out/join），预演走脚本确定性门、人工门走升级提问/洞穴；与逐票派发形态（每票一个工作流运行，档 2–4 同构基线）相对（首次出现：need 0011）。
- **总览（overview）** —— 开工前对单张 spec 名下产物的纯读合成文档，固定五节：全景一行 / 全景矩阵 / 黄金场景走查 / 样张 / 差距清单；不产新决策、正文每段可溯源到既有产物，过程档生命周期（首次出现：need 0012）。
- **走查** —— 评审人以用户视角沿黄金场景叙事与样张过一遍总览、把暴露的缝隙三路归置（回 dev-spec / 回 dev-plan / 非目标）的评审动作；走查完成总览置 reviewed，是名下多票 spec 的开工前置条件（首次出现：need 0012）。
- **样张** —— 总览中按对象类型选媒介的具象样例，规格按保真档位两档：UI→预览级可点 HTML 原型（结构级变体 + 切换器 + 状态集 + 高密度假数据 + 文件数 ≤5 + 零外部依赖，落系统临时目录不进仓库用完即弃）、CLI→输出样例、API→调用序列+请求/响应样例；澄清级规格专属 dev-clarify 校准阶梯（样品是提问工具，防澄清跑偏成审美评审），预览级规格服务走查期预估实现形态（首次出现：need 0012；保真档位口径随 spec 20261205-8685 对齐）。
- **述标** —— design-* 套件向验收方呈现设计的方式：在 design 产物「界面设计」节写明设计意图与取舍，配套可点 HTML 界面原型（落 docs/designs/assets/）供评审；design 的 approved 门即述标评审门，比喻源自建筑设计院述标（首次出现：need 0013）。
- **保真档位（澄清级 / 预览级）** —— 原型与样张的两档规格：澄清级 = dev-clarify 校准阶梯用，JBGE（≤200 行、单文件零依赖、样式只做状态可见性）——样品是提问工具，防澄清跑偏成审美评审；预览级 = dev-overview 样张 UI 分支与 design-ui / design-deliver 原型用，目标是预估实现形态——≥2 个结构级变体 + 切换器（按钮 + 键盘 ←/→）、高密度假数据、贴近目标项目组件观感，行数上限放开改文件数上限（≤5 文件，`ls | wc -l` 可核），零外部依赖与临时目录/用完即弃口径两档一致（首次出现：need 20261205-d1eb；文件数 ≤5 定稿随 spec 20261205-8685）。
- **设计基线** —— 项目级设计语言标准：落 docs/standards/ 设计标准分册（按平台分文件）并登记 CODING_STANDARDS.md 索引，由 design-baseline 技能建立与跟随；存在时界面设计须先读基线，偏离须逐条声明理由（首次出现：need 0013）。
- **架构基线** —— 项目级架构的执行规范分册：落 docs/standards/architecture.md 单册并登记 CODING_STANDARDS.md 索引，由 arch-baseline 技能建立与跟随；存在时架构决策须先读基线，偏离须逐条落模块与证据；与设计基线同机制，语义分工 = 蓝图汇合现状（理解入口）、基线立执行规范（约束）（首次出现：need 20261206-cba5）。
- **架构审查** —— arch-* 套件在项目实施期的对照动作：手动随时触发（arch-review，报告落 docs/reviews/）或经 dev-accept 验收对照（结论进验收报告既有形态）；结论逐条落模块与证据，偏离项开 dev-fix 票回实现链（首次出现：need 20261206-cba5）。
- **时间戳派生 ID** —— 产物编号方案（need 0014 拍板）：号由创建时刻的时间戳加随机段派生（如 `20261104-a3f2`），不依赖目录现存文件或 tracker map 推导；多会话并发取号与清扫后不复用由格式本身保证，旧四位纯数字纪元止于存量产物，新旧格式可区分（首次出现：need 0014）。
- **谱系前缀** —— 有父产物的产物号前缀（need 0014 拍板）：父产物号作前缀、后接本产物时间戳派生段（如 spec 0017 派生工票 `spec0017-20261104-a3f2-slug.md`），按号即读归属；最小覆盖 spec 派生工票，其余父子关系按同一原则扩展（首次出现：need 0014）。
- **值守模式** —— dev-execute 开工确认点选的运行中决策归属模式，与并行档位点选正交：有人值守（默认）运行中决策点全部停下问人，无人值守除合并到主分支与验收二轮 rejected 待判断停点外全部决策点由大模型自主选优（首次出现：need 20261107-873f）。
- **有人值守** —— 值守模式默认档：开工确认、评审阻断处置、原五类异常流（新增三类按各自条目：验收 rejected 一轮两模式自动重验环不停机，二轮 rejected 待判断停点与合并门拒绝全模式停点）、合并确认全部停下问人，验收段交互前置（复述确认、人工段实操走查），"不自动重试、不自动解冲突、不自动改 spec"禁令全量生效（首次出现：need 20261107-873f）。
- **无人值守** —— 值守模式档：发起时随开工确认一次点选后，运行中除"合并到主分支与验收二轮 rejected 待判断停点"外全部决策点由大模型自行判断选最优解并继续运行（含设计级阻断自行定方案、合回冲突自行解、spec 缺口自行修订、预演失败与首轮验收 rejected 自行开 fix 票入图重验——重验限一轮）；每次自主决策逐条留痕进该票 Progress 与出口报告；合并到主分支仍是需显式确认的单向门，确认不执行则运行停在合并门；验收二轮 rejected 待判断停点全模式留人、无人值守不豁免（语义同合并门，沉默不算放行）（首次出现：need 20261107-873f）。
- **视觉层级** —— 界面里各元素相比之下显得有多重要的相对关系：靠字重与颜色而非单靠字号营造，主要的一眼可见、次要的清晰不抢眼、第三级的可发现不打扰；定名沿用译文仓库 github.com/read-x/refactoring-ui-zh @ ec3aa73 术语表 visual hierarchy 译名（首次出现：ref-refactoring-ui 技能 references/hierarchy.md）。
- **间距阶梯** —— 预先定好的受限间距与尺寸取值序列：以 16px 为基准、相邻取值差距不低于约 25%，所有间距与尺寸决定只从阶梯里选，不做逐像素临场微调（首次出现：ref-refactoring-ui 技能 references/layout-spacing.md）。
- **色阶** —— 一种颜色按深浅预先排定的一组变体：灰色系备 8–10 阶、主色与强调色各备 5–10 阶（编号如 100–900），用时取阶、禁止临时计算新色；定名沿用译文仓库 @ ec3aa73 术语表 shade 译名（首次出现：ref-refactoring-ui 技能 references/color.md）。
- **强调色** —— 主色之外用于传达信息或突出语义状态的颜色（警示黄、破坏性红、成功绿等）：克制使用并按色阶体系管理；定名沿用译文仓库 @ ec3aa73 术语表 accent color 译名（首次出现：ref-refactoring-ui 技能 references/color.md）。
- **复杂守恒定律** —— 产品的内在复杂性不可移除也不可隐藏，设计能决定的只是它归谁处理：以客户视角重构复杂性的归属，把复杂扛在设计侧、把简单留给客户，落到体感是"找得到 + 看得懂"（首次出现：ref-b-side-design 技能 references/understand-customer.md）。
- **MECE** —— 功能归类的硬判据：互相独立、完全穷尽；ref-b-side-design 主要取"互相独立"一翼——一个功能只归一个大类，归类维度从客户业务逻辑取而非技术实现取，出现"归 A 还是归 B"的犹豫即耦合信号（首次出现：ref-b-side-design 技能 references/architect-structure.md）。
- **泳道图** —— 按角色分列的流程图绘制形式：第一列客户逐动作记录（多角色全排左侧）、第二列产品界面内容、第三列后台数据读取储存判断；用于还原原有流程、识别最高频最耗精力的界面与等待出错点位，是 B 端流程优化的前提工具（首次出现：ref-b-side-design 技能 references/architect-structure.md）。
- **5E 原则** —— 可用性工程给出的体验五要素自查清单：易学性、效率、容错性、有效性、吸引力；B 端核心界面按此顺序自查——对执行者易学性第一、效率第二，吸引力在面向决策者的报表与大屏场景升到第一（首次出现：ref-b-side-design 技能 references/craft-key-interface.md）。
- **多尔蒂门槛** —— 系统须在 400ms 内对使用者操作给出响应的体验判据（源自 IBM 研究员多尔蒂的响应时间研究）：超出即被感知为卡顿；B 端数据量大、加载慢不是豁免理由，设计侧以即时出现的 loading 动画与久候引导文案缓解（首次出现：ref-b-side-design 技能 references/craft-key-interface.md）。
- **使用方走查轴** —— dev-accept 的一条独立验收纪律单元，与评审轴同构：轴名 + 判断依据（允许装载的材料清单）+ 产出节；当前清单恰一条，判断依据 = need 全文、spec「验收场景」节、design 产物「界面设计」节（述标）、docs/designs/assets/ 可点原型、docs/blueprints/ 蓝图册（在盘时装载对照，发现漂移即写主册标记行并留痕报告）、BASE_REF 上的集成后交付物（无述标时补工单「验收标准」节），产出节 = 验收报告「场景结果」「假设验证」「残余风险」；禁装清单 = 工单 Progress、实现交接记录、实现会话上下文——验收代理不读实现叙事（首次出现：spec 20261108-2fe1；材料扩蓝图对照：spec 20261124-7e10）。
- **硬伤 / 瑕疵** —— dev-accept 验收发现的分级判据：硬伤 = 功能缺失、操作行为不符预期、交付比原型差，阻塞判定 rejected；瑕疵 = 不影响使用方完成任务的样式、文案、措辞类偏差，留痕不阻塞 passed、写进「残余风险」与「下一轮建议」；rejected 判据 = 存在硬伤或 `check.sh all` 红灯（首次出现：spec 20261108-2fe1）。
- **混合验收形态** —— dev-accept 验收报告的三种形态声明之一：浏览器操作原语仅限主会话（工具自述 main agent only）的宿主上，Web 界面集成级场景由当前会话（执行体 / 编排会话）真实操作浏览器取证亲判、场景行不带【降级】标记，其余介质场景（CLI / API / 文档）仍由恰一个隔离验收代理承载，报告「场景结果」首行声明混合（隔离验收代理 + 主会话浏览器走查）；浏览器原语对子代理可用时仍隔离优先（恰一个隔离验收代理承载全部场景），确无可用原语（态 ③）时 Web 场景行走降级路径并带【降级】标记、形态行仍为恰一个隔离验收代理，宿主连子代理原语也无时才整单声明单上下文降级；【降级】标记只用于态 ③ 降级行（首次出现：spec 20261109-c8f6）。
- **合并候选验收** —— dev-accept 的验收承载声明形态：调用方随派发声明承载 = 合并候选（调用方 = dev-execute 收口链或 dev-ship 合并确认前调用），指向各自待合并分支（编排路径 = 运行 worktree 运行分支，dev-ship 路径 = 当前待合并分支——「手动」一词保留给缺省形态的调用方式，不指分支），验收于合并前在该声明承载分支上执行，入口门禁按"spec approved + 工票全 implemented + 逐票评审 approved + 预演绿 + 当前分支 = 声明承载分支"放行（不要求工票 done 与 BASE_REF），承载写入验收报告首行形态行；缺省形态（手动调用不声明）承载 = BASE_REF 现状，门禁语义逐条不变；配套重验入口 = 重验声明（dev-execute 收口链重验环或 dev-ship 重入随派发声明）+ 上一份报告 rejected 终态 + fix 票 approved 合回且预演绿，三条件齐开新报告（标注重验轮次、引用前轮编号，旧报告不回改不删除）；与既有「承载声明」（集成级场景自动化归属标注）为两个概念——本词条的声明对象是验收承载（首次出现：spec 20261110-b2fc；调用方与重验触发源扩展：spec 20261211-fd5c；「手动路径」消歧为「dev-ship 路径」：票 20261211-fbd0）。
- **快通道** —— dev-quick-implement 承载的「准入 → 三件套 → 2 交互交付 → 自动收尾」单票快速路径：一句话能说清的小而真实的代码改动经三道准入门（简单 / 低风险 / 不违反已有 ADR）判过即自动补齐 need、spec、单票三件套，此后除开工确认与合并确认恰 2 次人工交互外全部自动——实现、全量检查、独立子代理快评、PR 就绪停合并门，合并后自动收尾（票 done 落盘 → 蒸馏按需（无目标留注，先于清扫）→ 清扫过程档 → need fulfilled / spec done → [trivial] 原子收口提交）；与 [trivial] 互补不重叠——trivial 管 typo 与纯文档，快通道管小但真改代码；准入判定三道门逐门留痕写进自产 spec「## 备注」，dev-retro 审计（首次出现：need 20261111-f788）。
- **套件资产** —— 自建 npm 初始化器 `@hankchen/infra`（need 20261114-1f2f，定位对标 `pnpm create vite` 式的交互初始化）的安装对象单元：本套件经 npm registry 对外分发的可安装内容，按「资产类型 → 安装目标」映射表组织（当前仅一行：技能 → `.agents/skills/`）；当前资产类型为技能（31 个），未来可能扩展规范类等其他资产类型，新增类型按映射表加行扩展；need 20261115-339e 起新增第二类资产 **agent 插件**（首宿主 DeepSeek Harness），「规范」占位行退第三行；spec 20261116-2c58 起命令面为子命令形态，spec 20261122-edb2 起双侧对称六动词——安装 `skill add [名...] [--all]` 与 `plugin add [名...] --profile <名>`，卸载 `skill remove [名...] [--all]`（别名 rm）与 `plugin remove [名...] [--all]`（别名 rm；profile 由账面定位、`--profile <名>` 可覆盖），清单 `skill list`（别名 ls）/ `skill list-remote`（别名 ls-remote）/ `plugin list`（别名 ls）/ `plugin list-remote`（别名 ls-remote）纯读零落盘（无参进交互勾选，裸跑与 `-h`/`--help` 打印对应层级帮助；旧旗标 `--all/--skills/--plugins` 与裸跑两层菜单退役，未知命令/未知旗标按 spec 口径报错）（首次出现：need 20261114-1f2f）。
- **agent 插件（插件资产）** —— infra 第二类套件资产：面向特定 agent 宿主的扩展包，以该宿主官方插件格式分发；首个宿主 DeepSeek Harness，形态为 dsh bundle——npm 包在 package.json 声明 `"dsh": { "bundle": { "patch": "./cordis.patch.yml" } }`、随包携带 cordis.patch.yml（按包名引用自己），经官方命令 `dsh plugin --profile <名> add <包>` 装进目标 profile（依赖行 + `dsh.profile.bundles` 追加行）；套件侧以 demo 插件立两层规范：生产约定 + 运行时形态（首次出现：need 20261115-339e）。
- **DeepSeek Harness（dsh）** —— DeepSeek 开源 agent harness（everything-is-a-plugin 架构，基于 Cordis 框架）：一切组件皆插件（npm 包导出 `apply(ctx)`）；profile 位于 `~/.dsh/profiles/<名>/`（DSH_HOME 可覆盖），其 package.json 持有依赖与 `dsh.profile.bundles` 有序 bundles 清单；官方 CLI 为 npm 包 `@deepseek-ai/dsh`（engines node ≥24.9.0）；`desktop` 为保留 profile 名、官方 CLI 拒绝插件管理（首次出现：need 20261115-339e）。
- **分析形态** —— dev-design 的双形态之一：输入 confirmed 的 need，经信号清单亮牌 + 用户点名进入，探索代码库后按 need 场景从候选视图池（流程模型 = 数据流图 / 对象模型 = UML 类图 / 数据模型 = ER 图 / 状态机图；时序图入池声明、分册待增补）选视图起草系统分析，「缺口与矛盾」「共同拍板记录」两固定节随段建立（正文级、两段共用），经走查批准（第一道 approved 门）置 analyzed 后指路 dev-spec；分析节为快照，偏离走偏离记录制不回改（首次出现：need 20261120-3afe；按需视图池与固定节两段共用口径随 spec 20261209-4ad3 对齐）。
- **方案形态** —— dev-design 的双形态之一：现状保留的"approved spec → 技术方案"路径，spec approved 后回补方案段（「模块划分」「seam 清单」固定，「数据流」「ADR 索引」可点名裁剪）并经独立批准（第二道 approved 门）置 approved 后指路 dev-plan；方案形态可独立起草（无分析段），「缺口与矛盾」「共同拍板记录」两固定节同样建立；与分析形态共用同一张 design 产物两段续写（首次出现：need 20261120-3afe；节集合按需裁剪口径随 spec 20261209-4ad3 对齐）。
- **共同拍板记录** —— dev-design 共同设计动线的拍板落盘节（design 正文级固定节，分析段与方案段共用，方案形态独立起草、无分析段时同样建立）：概念层决策（实体/术语命名、关键流程走向、模块划分、依赖方向）分批请使用者拍板，每批答案随聊逐条落盘，一行一条 `P<n> → 结论（拍板点 + 一句理由）`；中断重入从盘上续接、已拍板项不重问（「状态在盘上，不在对话里」纪律同款）；两道批准门的终确认以该记录与最终呈现版本为对象（首次出现：need 20261209-a641；词条登记：spec 20261209-4ad3）。
- **已装记录** —— 锁文件 `.infra-lock.json` 中一条资产的记账行（skills/plugins 账行，含指纹或版本与安装时间）：安装时写入，是卸载的「是我装的」判据——无已装记录的名字整体拒卸；`skill list`/`plugin list` 按其呈现已装面（首次出现：spec 20261122-edb2）。
- **安装落点** —— 安装/卸载动作触碰的盘上位置，共三类：技能实体目录 `.agents/skills/<名>/`、agent 目录软链（`.claude`、`.zcode` 等项目内已存在的 agent 目录）、插件 profile 两落点（profile 的 package.json 依赖行与 `dsh.profile.bundles` 行）；技能卸载对前两类动手加清账，插件卸载对第三类经官方命令动手、两落点对账消失才清账（首次出现：spec 20261122-edb2）。
- **纯调研需求** —— 报告即全部交付物的 need：调研报告交付后不再有实现交付物（两态归置判据 = 报告之后是否还有实现交付物——报告后无实现交付物即纯调研需求，报告后还有实现交付物即实现前调研）。两态对照：实现前调研照常经 spec / 票 / 运行管道，报告只作 need 正文依据与 spec 输入、不产生工单；纯调研需求不经 spec / 票 / 运行管道，报告交付后经用户通读拍板记账置 need fulfilled——记账归属按进入形态分：手动形态（need 已 confirmed 后用户触发 dev-research）归 dev-research 出口，就地联动形态（报告随澄清就地联动产出、交付时 need 尚未定稿，含 need 尚为 draft 的手动触发）在定稿之后归 dev-clarify 出口；记账只对盘上已 confirmed 的对应 need 执行（首次出现：need 20261122-c702；词条登记：spec 20261123-c5e1；记账归属：spec 20261123-c5e1 运行中修订，出处评审 20261123-ad31）。
- **项目蓝图** —— 套件为消费项目整理的项目级设计真相源文档集（docs/blueprints/）：汇合项目的定位与边界、领域模型、架构分层与模块地图、关键决策关联、术语与演进史，随轮次蒸馏保鲜；按应用入口组织（项目主册 + 每入口一套，单入口退化），自适应分册防爆炸（主册或单分册 > 300 行亮牌建议拆 + 用户拍板）；既是后续人与智能体的理解入口（读入口主册 + AGENTS.md 即答核心设计问题），也是开发会话的施工依据（dev-implement 装载最小必要面）；决策节做 ADR 的当前态关联层（现状 + 为什么 + 取舍 + superseded 链指针），不收编 ADR 文件；知识档轻产物，无状态机不进 validate；蓝图与轮次产物冲突以轮次产物为准、冲突即漂移信号（首次出现：need 20261124-a727）。
- **漂移信号** —— 蓝图与最新轮次产物冲突的待回写标记（权威序承 need 20261124-a727 决策 D8：冲突以轮次产物为准）：持久载体 = 项目主册「待回写漂移」标记行区（标记行是元数据不是蓝图内容，检测者发现即写行——行格式 `- [待回写] <发现点> → <冲突对象引用>（<日期>）`）；检测三处 = dev-implement 开工装载对照、dev-accept 使用方走查轴对照、dev-blueprint 回写自查；回写消解留痕 = 该行改 `- [已消解 <日期>] <原行内容>` + 主册修订记录段追加一行（首次出现：need 20261124-a727；词条登记与持久载体定义：spec 20261124-7e10）。
- **worktree 全生命周期约定** —— 仓库级通用约定：凡建 git worktree 必落仓库同级 `<repo>-runs/` 目录、分支前缀按使用路径分段（`run/<spec-id>` dev-execute、`fix/<fix票ID段>` fix 修复会话、`adhoc/<slug>` 手动会话）、目录名与分支名同构、从名字可反推归属；清理与清扫按白名单安全集合判别（分支已合并 + 无未提交改动 + 悬空元数据可清，其余列出不动由人判），`-D` 与 `--force` 不进机械路径；约定管形态不管时机——何时建 worktree 各路径自理，dev-quick-implement 维持不建（首次出现：need 20261205-4410；fix/ 段登记：need 20261213-455d / spec 20261213-0935）。
- **fix 现场** —— fix 修复会话的隔离 worktree 现场与全生命周期：dev-implement 入口分叉对 fix 票默认建（`<repo>-runs/<fix票ID段>-fix/` + 分支 `fix/<fix票ID段>`，用户显式拒绝可豁免——主工作区直修、票 Progress 留痕）、过程档四目录物化后现场目录内推进（提交带 `[#<fix票ID段>]` 过物化 commit-msg 门）、dev-ship 合并单向门后按「同步评审报告回主工作区 → 票置 done → 清现场」三步收口，清扫归属反推认 `fix` 段（首次出现：need 20261213-455d；登记：spec 20261213-0935）。

## 修订记录段

- v0.1 / 2026-11-25 / 立骨架：主册七段建立；入口拍板四入口（adoption / maintenance / skills / plugins）；GLOSSARY 项目术语章 55 条迁入本册共享术语节、原章置指针行；AGENTS.md 写入蓝图指针（非哨兵区）。
- v0.2 / 2026-12-05 / worktree 全生命周期约定落地（spec 20261205-f264）：条文分册 docs/standards/worktree-lifecycle.md 成册 + `.sdlc/` check.sh 新增 worktree 子命令（list 四态标注 / sweep 白名单安全集合回收）+ 集成验收 passed（20261205-4bf6）；共享术语节词条「worktree 全生命周期约定」已登记（定稿同批）。
- v0.3 / 2026-12-06 / 样张保真两档制规则文本同步（spec 20261205-8685，票 20261205-e0d8，治理先行）：共享术语节「样张」词条对齐保真档位口径（UI 分支预览级、澄清级专属 dev-clarify 边界）、「保真档位」词条文件数 ≤5 转定稿；蓝图侧修订记录见 docs/sdlc-skills-blueprint.md v1.50。
- v0.4 / 2026-12-06 / arch-* 架构技能族 round 1 蒸馏回写（need 20261206-cba5 / spec 20261206-3707，验收 20261206-bcee passed）：关键决策关联补两行（架构风格模块化单体 + 依赖三规则 → ADR 762b；目录架构纵切+横切 + 七模块边界 → ADR b93a），架构基线分册 docs/standards/architecture.md 为跟随权威载体（arch-baseline / arch-review / dev-accept 走查轴三消费方）；skills 入口册枚举 32→35 已随票 05bf 现状化；蓝图册对照无冲突（验收留痕）。
- v0.5 / 2026-12-07 / arch-* 架构技能族 round 2 蒸馏回写（need 20261206-cba5 / spec 20261206-091d，验收 20261207-a53a passed）：round 2 四块交付已随蓝图 v1.52 落册（§11.30 arch-assess 条目 / §11.29 arch-review 两态深化与机械门判据①落支留档 / §7·§10 清单台账 36 同批）；skills 入口册枚举 35→36 已随票 20261206-86b3 现状化（含主册计数行）；验收漂移标记行两行入「待回写漂移」节（P1 十四模块计数面 / P3 docs 九类→目录全集——消解归 dev-blueprint 轮次回写）。
- v0.6 / 2026-12-07 / round 2 残余风险 P1/P3 消解（fulfilled 门接受残余风险后的基线例行修订批，[trivial]）：模块地图 kernel 行「安装内核十模块」→ 十四模块（实态 `ls src/kernel/` = 14）、docs 行「九类目录」→ 流程产物目录全集（12 流程目录，overviews/retros/sessions 含内）；基线分册 docs/standards/architecture.md 同批（规则②/目录约定计数、规则③ 1:1 括注精确化——13 模块专属 + readiness 顺带、.sdlc 括注补 dep-gate.sh）与 ADR 762b/b93a 活决策面计数行随批（762b:10 与 b93a:10 背景叙述面按历史时点实录保留）；AGENTS.md docs 枚举行同批转全集口径。
- v0.7 / 2026-12-09 / dev-design 共同设计化治理先行（spec 20261209-4ad3，票 20261209-c266）：共享术语节新词条「共同拍板记录」（共同设计动线的拍板落盘节——分批拍板逐条落盘、中断重入从盘上续接不重问、终确认以该记录与最终呈现版本为对象）；蓝图侧修订记录见 docs/sdlc-skills-blueprint.md v1.53。
- v0.8 / 2026-12-11 / dev-accept 承载触发源扩展治理先行（spec 20261211-fd5c，票 20261211-78b8）：共享术语节「合并候选验收」词条修订（调用方扩展——dev-execute 收口链或 dev-ship 合并确认前调用；重验触发源扩展——重验声明 = dev-execute 收口链重验环或 dev-ship 重入随派发声明，缺省形态承载 = BASE_REF 语义逐条不变）；蓝图侧修订记录见 docs/sdlc-skills-blueprint.md v1.54。
- v0.9 / 2026-12-11 / dev-ship 链序重排 + sdlc 总控同步（spec 20261211-fd5c，票 20261211-fbd0）：共享术语节「合并候选验收」词条括注消歧——「手动路径 = 当前待合并分支」改「dev-ship 路径 = 当前待合并分支」（「手动」一词保留给缺省形态的调用方式，不指分支；评审 20261211-d0a1 标准轴建议）；蓝图侧修订记录见 docs/sdlc-skills-blueprint.md v1.55。
- v0.10 / 2026-12-11 / 手动路径验收前置 round 1 蒸馏回写（need 20261211-16cf / spec 20261211-fd5c，验收 20261211-effc passed）：本轮耐久变化已随实现票落册（v0.8 词条承载扩展 + v0.9 括注消歧，蓝图侧 v1.54/v1.55）；验收轮无新增词条、无漂移标记（蓝图册对照与架构基线对照无偏离，验收报告对照声明在案）；残余风险 6 项瑕疵与下一轮建议折回 need「假设与风险」节。
- v0.11 / 2026-12-12 / test-\* 测试技能族治理先行计数现状化（need 20261212-c05e / spec 20261212-f428 / 票 20261212-fd04，蓝图 v1.57 同批）：定位行 / 入口索引行 / 模块地图行 36 → 42（36 已实现、test-\* 六技能治理先行建设中）；skills 入口册专属术语节登记五词条（测试用例库 / 环境档案 / 提测验收门 / 冒烟脚本 / 归因三分）+ 入口册修订记录 v0.2 随批（蓝图侧详见 docs/sdlc-skills-blueprint.md v1.57）。
- v0.12 / 2026-12-13 / test-\* 测试技能族 round 1 蒸馏回写批次翻转（need 20261212-c05e / spec 20261212-f428，验收 20261213-4168 passed，出处蓝图 v1.59 修订记录 ③）：定位行 / 入口索引行 / 模块地图行计数与措辞现状化（「36 已实现、test-\* 六技能治理先行建设中」→ 42 全部已实现实态口径）+ 待回写漂移节「蓝图册全链状态行」检出行随批就地消解（改已消解留痕）；本行系补登——蓝图 v1.59 记录 ③ 当时已登记「修订记录 v0.12」而本册漏落该行，票 20261213-a6cb 评审 findings 检出补齐。
- v0.13 / 2026-12-13 / fix 修复会话 worktree 隔离治理先行（need 20261213-455d / spec 20261213-0935 / 票 20261213-a6cb，蓝图 v1.60 同批）：共享术语节新词条「fix 现场」（建清全生命周期一句话定义，双语态登记）+ 「worktree 全生命周期约定」词条分支段枚举补 `fix/<fix票ID段>` 段（fix 修复会话）；技能侧术语与 GLOSSARY 零改动（共享术语登记主册共享术语节，蓝图在盘口径）。
- v0.14 / 2026-12-19 / ref-implementation 注释标准增补（spec 20261219-58ed / 票 20261219-ce8b，蓝图 v1.61 同批）：技能侧蓝图 v1.61 落册（§7.1 要点行「注释只说为什么——编号引用不进代码注释」+ §11.3 行数例外放宽 ~70 + 版本行）；本册与各入口册内容零改动（不新增技能与词条，计数 42 不变），验收走查轴对照无冲突（验收 20261219-f68e passed 留痕）；待回写漂移节检出基线分册计数滞后标记行一条（architecture.md skills 行 36→42，消解归 dev-blueprint 基线例行修订批）。
- v0.15 / 2026-12-19 / 验收报告升格验收留存档治理先行（spec 20261219-5832 / 票 20261219-fc7e / ADR 20261219-76b1，蓝图 v1.62 同批）：共享术语节「过程档」词条 acceptance 移出枚举、「清扫」词条清扫面收窄为 tickets / overviews / reviews（验收报告升格验收留存档——收口后留盘不随清扫删除）；skills 入口册「过程档 gitignore 化 + 蒸馏清扫」条目同向改写；METHOD / GLOSSARY 双份改写面见蓝图 v1.62 修订记录 ④。
- v0.16 / 2026-12-19 / 验收留存档 round 1 蒸馏回写（spec 20261219-5832，验收 20261219-c46a passed）：本轮耐久变化已随实现票落册（v0.15 承载全部定义面，蓝图侧 v1.62）；验收轮新增待回写漂移标记行一条（architecture.md 基线分层行与 ADR 索引未随 ADR 0002 superseded / 20261219-76b1 入册更新，消解归基线例行修订批）；残余风险与下一轮建议无 need 折回、留存于验收报告 20261219-c46a（本 spec 交付的行为本身——验收留存档）。

## 待回写漂移

标记行区（元数据区，非蓝图内容）：
- [待回写] docs/standards/architecture.md 分层行（knowledge/process 分层归 ADR 0002）与 ADR 索引（0002 未标 superseded、20261219-76b1 未入索引）→ ADR 20261219-76b1 已替代 0002 归置裁决（2026-12-19，验收 20261219-c46a 检出）

- [已消解 2026-12-13] 蓝图册全链状态行「36 已实现、test-* 六技能治理先行建设中」vs 盘上六技能已交付（skills/ 六目录 + SKILL.md 齐备、八票 done）→ 验收 20261213-4168 检出；随蒸馏⑤批次翻转就地消解（修订记录 v0.12 / 蓝图 v1.59）检测者（dev-implement 开工装载对照 / dev-accept 使用方走查对照 / 本技能回写自查）发现蓝图与最新轮次产物冲突即写行，格式 `- [待回写] <发现点> → <冲突对象引用>（<日期>）`；消解后该行改 `- [已消解 <日期>] <原行内容>` 留痕 + 修订记录段追加一行。权威序不变：冲突以轮次产物为准。

- [已消解 2026-12-07] kernel 实态 14 模块 vs 本册模块地图「安装内核十模块」计数 → docs/blueprints/README.md 模块地图行（2026-12-07，验收 20261207-a53a 漂移标记；随 fulfilled 门后基线例行修订批消解，修订记录 v0.6）
- [已消解 2026-12-07] docs「流程产物九类目录」vs 盘上 12 流程目录（overviews/retros/sessions 未入枚举）→ 本册模块地图 docs 行（2026-12-07，验收 20261207-a53a 漂移标记；随 fulfilled 门后基线例行修订批消解，修订记录 v0.6）
- [待回写] 蓝图 §11.13「confirmed 的 need 不回 draft」句 vs GLOSSARY need.confirmed 修订回边（2026-12-09，spec 20261209-4ad3 治理同步面未列 §11.13，消解归后续票）
- [待回写] 蓝图 §11.12 下游接线行「dev-plan 切片边界参照其对象 / 流程边界」旧措辞 → dev-plan SKILL.md:43-47 已适配「所选视图承载的概念边界」（2026-12-10，票 20261209-6f2c 检出，消解归蓝图回写批）
- [待回写] 架构基线分册模块边界清单 skills/ 行「36 技能正源」vs 蓝图册与盘上实态 42 技能（主册 v0.12 已现状化；实态 `ls -d skills/*/ | wc -l` = 42）→ docs/standards/architecture.md:32（2026-12-19，验收 20261219-f68e 走查轴检出；test-* 族交付批后基线分册未跟批，消解归 dev-blueprint 基线例行修订批）
- [待回写] 蓝图 §6.5/§11.12「二分处置 / 两种处置」措辞 → dev-design 技能侧三态处置（问人二分 + 第三态兜底，2257 评审回环补入）（2026-12-10，票 20261209-6f2c 检出，消解归蓝图回写批）
