---
id: 20261204-1fd8
created: 2026-12-04
---
# DeepSeek harness「超级智能体」调研：定位用途与 execute 类技能运行的可借鉴面

## 调研问题与用途

> 检索日期 2026-12-04。来源编号 S1–S25 见文末来源清单；带「判断」标记的为本次推断（附依据），其余均有出处。执行纪律：三问各派一个后台检索代理并行检索；代理带回的决策级结论逐条回原文核验（S5/S6/S7/S8/S9/S10/S15/S16/S19/S25 十处由主会话直接抓取比对，引句一致）；既有调研 docs/research/0003 已覆盖的并发原语四维不重查、直接引用。本报告为无对应 need 的独立调研。

- **Q1 DeepSeek harness「超级智能体」的定位与用途？** 要回答：harness（dsh）官方定位与设计意图；「超级智能体」说法有无官方出处。为什么重要：对象定义不清则映射无从谈起。影响：无具体 FR 挂靠（探索性）；检验总假设「DeepSeek harness 的运行机制对本套 execute 技能存在可借鉴项」。
- **Q2 harness 运行机制全景？** 要回答：agent loop、上下文/记忆、持久化与恢复、hooks/插件/skills、权限与沙箱。为什么重要：这是「有无值得利用」的素材本体——execute 类技能的并行档、值守模式、停点、续接全踩在宿主这几类能力上。影响：dev-execute run-mechanics 规格（运行机制唯一真相源）的潜在改进输入。
- **Q3 harness × execute 类技能逐维度对照？** 要回答：互证面 / 本套没有面 / 本套更严面，及引入代价。为什么重要：直接回答第二问。影响：是否开决策卡 / 新 need 的输入；本报告只陈述事实与代价，不写实现方案、不替用户拍板。

## 结论速览

- **Q1**：DeepSeek harness（`dsh`）是 DeepSeek 官方开源 agent harness，定位「一切皆插件」，开发者预览、兼容性破坏明示（S1/S2/S22）。「超级智能体」官方出处 = 2026-10-31 产品部《Super-agent 设计探索》架构探讨文 + 开源研究原型 `dsh-superagent-prototype`（官方原文自我限定「并非 DeepSeek 的正式产品」，S3/S4）；harness 官网两个语言版本均无 super agent 字样，「DeepSeek 超级智能体」是媒体与社区对两者的合并称呼（S22，判断）。
- **Q2**：agent loop 为 turn/step 两级事件溯源循环；恢复能力集中在 session 持久化层（flush 检查点 + 中断 turn 修复 + resume），**workflow 截至 2026-11-28 快照仍无恢复机制**（S5 复验）；记忆为 opt-in MCP 外挂，约定文件走 AGENTS.md/CLAUDE.md 原生链（S7/S8）；hooks 为 Cordis 事件瀑布、skills 支持 SKILL.md 开放规范（S9/S10）；权限 = 审批策略 `ask|never` × 沙箱三档预设组合，`never` 语义是「确定性拒绝一切询问」而非放行（S8 复验，S11）。
- **Q3**：互证面四项（事件溯源盘上状态、per-票目录隔离、停点等人、通知驱动并行）；本套没有而 harness 有的五项（schedule 定时持久任务、askTimed 限时提问、delivery caller/结构化输出、环境事件入站触发、AGENTS.md 原生链装载）；本套更严的五项（声明式依赖序图、逐票评审/验收/预演门、三条例外全模式停点、改动面互斥 + 预检序、开工确认双点选）。对 run-mechanics 的三处事实更新见「映射要点」。

## 一、harness 与「超级智能体」是什么（Q1）

**harness 定位**。README 原文："DeepSeek Harness (`dsh`) is an open-source agent harness developed by DeepSeek AI"，架构口号 "Everything is a Plugin."，由 Cordis 框架驱动，设计依据一篇 arXiv 论文（时空可组合性）；`npx @deepseek-ai/dsh web` 启动 3080 端口 Web UI；仓库自述 "DeepSeek Harness is in developer preview and iterating rapidly. THERE WILL BE COMPATIBILITY-BREAKING CHANGES."。〔S1/S2〕

**「超级智能体」溯源（三候选裁决）**：

1. **harness 官方宣传——不成立**：官网英文页与中文页均无 "super agent"/「超级智能体」字样，中文官方话术是「一切皆插件」「共同探索智能上限」。〔S22〕
2. **官方 Super-agent 探索——部分成立**：DeepSeek 产品部公众号 2026-10-31 发布《Super-agent 设计探索：迈向更自主的 Agent 系统》。文章自述性质："本文是一篇面向工程实践的架构思路探讨，**并非对 DeepSeek Harness 现有产品功能的介绍**"；定义："我们把这种 Agent 形态及其系统架构称为 Super-agent"——能跨会话保持上下文、并行推进多任务互不干扰的连续实体，四特征为连续/高效/主动/持久；现状："基于这套思路和 DeepSeek Harness 构建的内部 Super-agent 实例已经在持续运行"；开源落地："本文的部分设计已在 dsh-superagent-prototype 中实现……该插件只是一种为了验证技术路线而提供的原型，**并非 DeepSeek 的正式产品**"。〔S3，微信原文经全文转载页核验〕原型仓库 README 一手核验："a proactive coding agent for one GitHub repository, packaged as a bundle for DeepSeek Harness"、"Research prototype for reference only, not an official DeepSeek product."，MIT。〔S4〕
3. **社区称呼——成立**：媒体报道与社区讨论以「超级智能体/超级 Agent」称呼 harness 或 Super-agent 架构，为二手线索级。〔S23〕

**判断**：用户口中的「DeepSeek Harness 超级智能体」最可能是候选 2+3 的混合——官方确有 "Super-agent" 一词但自我限定为架构探讨 + 研究原型；harness 本体定位始终是「开源 agent harness，一切皆插件」。依据：官网两语言版本均无该词；官方文章原句自我限定；原型仓库免责声明。

**版本与状态**：npm `@deepseek-ai/dsh` `latest` = 0.2.2-rc.5（2026-11-18）、`alpha` = 0.2.3-alpha.3（2026-11-28，对应仓库 release dsh-v0.2.3-alpha.3），共 49 个版本全部 pre-release，无稳定版；协议 MIT。〔S2/S24〕

**模型无关**：官方 providers 文档内置 anthropic、openai、moonshotai、zai 及 DeepSeek，自定义接入支持四种协议（OpenAI Chat Completions / OpenAI Responses / Anthropic Messages / Gemini API）——harness 不绑定 DeepSeek 模型，DeepSeek 模型为出厂一等公民（新模型发布随 harness 同步适配，api-docs 新闻原文 "out-of-the-box support"）。〔S25〕

**Super-agent 原型的架构要点**（官方文章，准一手）：Router/Worker 双层——Router「只负责人类交互与任务分派，甚至可以不配备 Bash 工具」，Worker 层上下文隔离并发执行；事件驱动两级过滤（调用大模型前先确定性策略筛噪音）；已订阅 Thread 事件直通 Worker；异步 ReAct（工具 `start()`/`stop()` 即启即返回）；存算分离（Agent Loop 云端运行，端侧轻量 daemon 只执行命令返回结果，不保存会话状态）。**注意**：原文未出现 "git worktree" 一词。〔S3〕原型仓库 README 补充：以 work item 为单位——"opens a work item, works on it in its own agent session and directory"；触发面为"被要求或团队规则允许时"；Web 面板呈现"什么需要人"（"A web panel shows what needs a person."）；监听 GitHub 与可选 Feishu；交付走 PR。〔S4〕

## 二、harness 运行机制全景（Q2）

**A. agent loop**：turn/step 两级循环，事件溯源驱动——"A **step** is one model request plus the tools it calls. A **turn** is zero or more steps"（S6，architecture.md）。Agent handle 四种投递：`followup`（新 turn）/`steer`（最近 step 边界注入）/`inject`（下一 pre-step 注入不唤醒）/`send`；inbox 投影跨 Agent 生命周期持久。工具执行统一管线三瀑布（`tools/pre-execute` → 单调守卫 → `tools/execute`/`tools/post-execute`），并发为有界滚动池。压缩（compaction）是可选能力非循环本体，在 `agent/pre-step`（压力触发）与 `agent/request-error`（上下文溢出触发）介入；大结果经 `ctx.spillStore` 落盘返回定位符。〔S6/S9〕

**B. 上下文与记忆**：Session = append-only 事件日志，唯一真相源（S7）。约定文件链原生支持：`dsh-agent-instructions` 装载 user-global 链（`$DSH_HOME/AGENTS.md` → `<agentsHome>/AGENTS.md`）+ 项目链（项目根到会话工作目录逐级候选），候选 `AGENTS.md`/`CLAUDE.md` + `.local.md` 叠加；每链 65,536 字节预算、宽文件先省略、同内容去重（"a `CLAUDE.md` that duplicates its `AGENTS.md` is not repeated"）；"session resume reconciles the baseline"（S8）。**无内置记忆子系统**——docs/subsystems/ 无 memory 页，记忆以 opt-in MCP 外挂（config 示例含 memory MCP servers overlay），另有 event-sourced 的 goal/todo 子系统与跨会话 `session-reference`（S9，判断：agent 可见约定文件仅 AGENTS.md/CLAUDE.md 链，依据 S8 原文）。

**C. 持久化与恢复**：`session/flush` 是唯一持久性承诺（"The durability barrier — the one operation that promises storage"）；崩溃不截断中断 turn，恢复时由 reader 计算 `interruptedTurnClosers`（缺工具错误、未闭合 `step/end`、合成 `turn/end { reason: interrupted }`）补写修复；header 持久化 `delegationDepth`（递归预算跨重启存活）与 `agentPreset`；`ctx.agentLoop.resume` / `dsh headless --session-id` 恢复会话（S7）。**workflow 仍无恢复机制**——2026-11-28 HEAD 快照复验：`WorkflowRun` 只有 `result`/`cancel`/`dispose`，中断仅可观察（"A missing member ending or run ending at the log tail is valid interruption evidence"），workflow 属 "one optional capability, not part of the agent loop"，`phases` 为 "progress vocabulary only… no execution structure is implied"（S5）。jobs 子系统进程内不跨重启（`LocalJobRegistry` 是 process-local，缺失 `job/settled` 视为 incomplete）〔S9；与 0003 结论一致〕。

**D. hooks/插件/skills/MCP**：插件体系 = Cordis 包 + profile 补丁层栈，`dsh plugin` 经 pnpm 管理、支持 HMR、`engines.dsh` 版本兼容域（S9）。hooks 为 Cordis 事件分派（emit/waterfall/serial/parallel），决策相关钩子：`agent/pre-step`（waterfall，可拒绝/改写）、`agent/request-error`（重试决策）、`agent/turn-stopping`（串行终检点）、`tools/*` 三瀑布、`approval/request`、`user-questions/request`、`fs/{write,edit,delete}-intent` 单调守卫（S9）。**skills 支持 SKILL.md 开放规范**——"A skill is either a directory bundle `<name>/SKILL.md` or a flat file `<name>.md`"，frontmatter 字段词汇与 Claude Code agent skills 规范一致，注册表 `ctx.skills` 分层多 provider + 热发现（S10）。MCP 为 opt-in，每服务器一个 `dsh-mcp-client` 配置项，server instructions 进 system prompt〔S9；与 20261117-ced7 结论一致〕。

**E. 权限与沙箱**：审批策略 `ApprovalPolicy = 'ask' | 'never'` 两档，**无自动批准中间档**；`'never'` 原文即无人值守语义但方向是拒绝——"'never' — never prompt anyone: every ask resolves 'rejected'"、"The strict headless stance (CI, unattended runs)"；结果闭集 fail-closed，`'allowed-once'` 是唯一授权且只授予被询问的单个动作（S8 复验）。沙箱 `SandboxMode = 'read-only' | 'workspace-write' | 'danger-full-access'` 逐调用携带、fail-closed 不变（与 0003 一致）；**演进**：v0.2.2-rc.4（2026-11-17）起 workspace-write 写边界跟随 Session 当前工作目录，worktree 内写原项目与 .git 需显式授权（`additionalWritableRoots`，且"runtime-only、resume/fork 后须重注册"）。默认预设表：`workspace-write`（= workspace-write + ask）与 `danger-full-access`（= danger-full-access + never）；`auto` 预设 = Auto review 集成（模型事前审查受支持调用，"no file sandbox"，实验特性）。headless："Headless has no live approval-response channel."、"never rejects calls that need human approval."（S11）。

**F. 无人值守编排面**：schedule 子系统——Host 级持久任务独立于 Session 激活（"only delivery creates or resumes one"），七种计时 `after/at/every/daily/weekly/cron/rrule`，投递目标 `session`/`new_once`/`new` 三种，停机追赶语义（latest-only 投递一次 + 固定间隔合并错过的区间，不逐次重放）；cron 五字段 + 显式 `timeZone`（S15）。webhook 子系统为入站投递转普通根 Session，明确无持久编排："The runtime has no queue, retry, deduplication, execution status, crash replay, or completion result"（S16）。出站通知仅 IM send（`ctx.im.send`，experimental）与 Web UI；**无任务完成推送通知子系统**（判断：docs/subsystems/ 无 notification 页，webhook 原文明示无 completion result，依据 S9/S16）。产物面：deliverables 子系统 `present` 申报 + 回合级 git 快照变更摘要，重启后早先回合的变更卡片丢失（S9）。

## 三、harness × execute 类技能逐维度对照（Q3)

对照另一侧事实锚点：`skills/dev-execute/SKILL.md`、`skills/dev-execute/references/run-mechanics.md`、`skills/dev-implement/SKILL.md`、`skills/dev-quick-implement/SKILL.md`（本仓库盘上实物，2026-12-04 读取）。

| # | 维度 | harness 侧（事实 + 来源） | execute 侧（实物锚点） | 关系 |
|---|---|---|---|---|
| 1 | 编排载体 | workflow 为命令式脚本非声明式 DAG：phases 仅进度词汇无执行结构，blocked-by 类依赖调度无原生概念（S5） | 运行依赖顺序图按 blocked-by 拓扑分层，会话内计算不落盘（SKILL.md §3） | **本套更严**：依赖语义是本套方法论层产物，宿主不提供也不需要 |
| 2 | 并行与完成通知 | subagent 并发独立结算（"Providers may be called concurrently for distinct children"），`subagent/end` 事件 + `delivery: 'parent'` "notifies the model"；无自动汇总，output = 最后一条非空 assistant 消息，`outputSchema` 结构化输出（S6） | 档 2 = 后台子代理完成通知驱动不轮询；档 3 = 同步汇总（run-mechanics §4） | **互证**；harness 文档面支持档 2 判据前半（见映射要点 2） |
| 3 | 写隔离 | worktree 子系统 experimental、随插件分发默认关、per-Session enter/exit、未提交文件不随迁、无多代理并行组合官方表述（S7 复验）；sandbox workspace-write 边界自 rc.4 起跟随 cwd（S9） | 手工 `git worktree add` + 过程档物化纪律（run-mechanics §3/§4，ADR 0003） | **互证 + 不迁移**：宿主 worktree 语义（per-Session 绑定）与本套形态（编排者建票 worktree、子代理入目录干活）不匹配；sandbox 边界随 cwd 反而印证票 worktree 隔离 |
| 4 | 断点续接 | session append-only journal + flush 检查点 + interruptedTurnClosers 修复 + resume；`headless --session-id` 采纳既有会话（cwd/所有权/预设三重作用域约束）（S7/S11） | 盘上状态机：票 frontmatter + worktree 即全部状态，续接按盘上推导（SKILL.md §7） | **互证**：两侧同哲学（状态在盘不在对话）；dsh 的会话级续接对本套是增益非依赖 |
| 5 | 停点等人 | approval `ask` 阻塞等人；user-questions `ask()` 阻塞 / `askTimed()` 有界窗口后 pending 可答（"Pending means the question is still answerable; it is not … a confirmation, or permission"）；`plan-review`/`approval` 两种 intent；子代理提问被拒（`DELEGATED_CALLER`）（S9 复验） | 三条例外全模式停点（合并确认/二轮 rejected 待判断/fulfilled 门），档 1 经升级提问承载（SKILL.md §6/§8） | **互证 + 映射**：ask 阻塞 ≈ 全模式停点；pending≠permission 与「沉默不算放行」纪律语义同构（判断：机制相似但词汇不同，本套纪律仍是方法论层约束） |
| 6 | 无人值守 | 无人值守放行的官方组合 = `--permission-mode danger-full-access`（预设即 danger-full-access+never）；`never` 是确定性拒绝非放行，须与全权沙箱叠加；headless 无活审批通道；备选 `--permission-mode auto`（Auto review 模型事前审查，无文件沙箱，实验）（S8/S11 复验） | 无人值守前提 = 权限模式不在工具调用中间打断，声明不阻断（SKILL.md §3.3） | **事实补强**：本套声明条款可落到具体预设名与「never=拒绝」语义澄清 |
| 7 | 质量门 | harness 与 super-agent 原型均无逐票评审/验收/预演概念：原型质量保障 = 团队规则 + PR 交付 + web 人审面板（S4，判断：README 层面未见 review/acceptance 机制） | 逐票先行评审、合并候选验收前置、逐票预演确定性门（SKILL.md §5/§6） | **本套更严**：门禁纪律是本套差异化价值所在 |
| 8 | 定时与事件触发 | schedule 七计时持久任务 + 停机追赶；webhook/IM 入站投递自动建/复用 Session（S15/S16） | 入口一律点名进入，开工确认双点选是人工门（SKILL.md §1/§3） | **本套没有**：可触达流程外围（定时提醒待运行 spec），但不能替开工确认人工门 |
| 9 | 约定文件 | AGENTS.md/CLAUDE.md 原生链装载（user-global + 项目根→cwd，65536 字节/链，去重，resume 对账）（S8） | AGENTS.md「开发流程」区指针 + skills 安装（setup-workspace） | **互证**：本仓库 AGENTS.md 在 dsh 上被原生装载，无需改造 |
| 10 | 形态同构 | super-agent 原型：work item 独立会话与目录 ≈ 票 worktree + 实现子代理；Router 分派 ≈ 编排主会话；web 人审面板 ≈ 停点呈现（S3/S4，判断：形态同构非功能等价） | dev-execute 全链 | **互证**：官方原型独立演化出与本套同构的形态；差异在「主动推进 vs 点名 + 门禁」方向 |

## 对本项目的映射要点

总假设「存在可借鉴项」**成立**，但可借鉴面分三层，方向取舍归决策卡：

**① run-mechanics §4 对 dsh 三处判定的事实更新（快照 2026-11-28，检索 2026-12-04）**：

1. **档 1 判据不变**：「运行记录与恢复」仍不满足——workflow 无恢复机制在 2026-11-28 HEAD 复验成立（S5），dsh 档 1 不进菜单的现行条文无需改动；补充新事实：`phases` 仅进度词汇，即便未来有恢复能力，声明式依赖表达也非 workflow 原生概念。
2. **档 2 判据前半已文档化**：0003 记「事件通知齐备但主会话可响应性未核验」——本次核验到文档明示 `subagent/end` 结算事件与 `delivery: 'parent'` "notifies the model"（S6），即「子代理后台运行 + 单票完成通知」的判据前半有官方原文支撑；**后半（编排主会话能否在等待期间响应其他输入）文档仍未回答，仍需实测**。可利用处：实测对象已从黑盒具体化——测 parent delivery 通知是否进入编排会话 inbox 并唤醒后续编排 turn（对照 S6 的 `followup`/`steer`/`inject`/`send` 四投递语义）。档 2 进菜单与否仍归实测后决策。
3. **无人值守前提可落名**：现行条文「宿主权限模式不在工具调用中间打断」在 dsh 上的准确落点是 `--permission-mode danger-full-access`（预设 = 全权沙箱 + never 审批）——且必须澄清 `never` 是「确定性拒绝一切询问」而非「自动放行」，不叠加全权沙箱的无人值守会把工具调用拒成红灯（S8/S11）。此为值守声明条款的事实补强，改动与否归蓝图修订流程。

**② 本套没有而 harness 有的（借用候选，均含代价）**：

- `askTimed()` 限时提问：有界等待后代理继续干活、问题保持可答且 pending 不算许可——与本套「沉默不算确认」语义兼容的运行中软等待形态；代价是引入「等待中继续执行」这一本套没有的中间态，需先过蓝图语义登记。
- schedule 定时持久任务：七计时 + 停机追赶——只能触达流程外围（定时提醒、定时环境预检），不能替开工确认人工门。
- `headless --session-id` 会话采纳：对「无人值守编排中断后续接」是把续接成本从重建上下文降为采纳会话（受 cwd/所有权/预设三重作用域约束）——增益项，本套「盘上状态机」纪律不因此改变。
- AGENTS.md 原生链：现状已互证，无动作项。
- 环境事件入站（webhook/IM）：与「点名进入口 + 开工确认人工门」纪律冲突，本次不作为候选，仅记录存在（S16）。

**③ 本套更严、不迁移的**：

- harness worktree 子系统（experimental、默认关、per-Session 绑定）**不替代**本套手工 worktree 物化——形态不匹配且宿主明示兼容性破坏；若未来要评估替换，判据 = 宿主稳定版 + per-编排者创建语义出现。
- super-agent 原型的「主动推进」（环境事件驱动 + 团队规则授权自动开工）与本套「点名 + 门禁」方向相反，其工程形态（Router/Worker 分层、work item 目录隔离、人审面板）本套已有更严格对应物，无可直接搬移项；可借鉴的只有「人审面板聚合待决策点」这一呈现思路（判断）。

**否掉的方案**：在 dsh 上用 workflow 脚本承载 dev-execute 整图（档 1 变体）——无恢复 + phases 无执行结构，两判据同时不满足，本轮不立。

**遗留（归后续决策卡 / 新 need，本报告不拍板）**：档 2 可响应性实测的设计（含 `steer` 中断语义）；`plan-review` intent 与开工确认呈现的映射是否值得在蓝图登记；无人值守声明条款的预设名补强是否进 run-mechanics 修订轮。

**时效**：dsh 为开发者预览且明示兼容性破坏（S1/S2），本报告全部结论只对 2026-12-04 检索快照负责；实现任何改动前请复核对应官方文档当前版本（仓库 master @ 2026-11-28，npm latest 0.2.2-rc.5 / alpha 0.2.3-alpha.3）。

## 来源清单（检索日期 2026-12-04）

一手来源（本次主会话直接核验过引句的标 ✓核）：

1. S1 github.com/deepseek-ai/deepseek-harness README（定位、开发预览声明）✓核（经仓库页面与代理双路）
2. S2 npmjs.com/package/@deepseek-ai/dsh 及 registry.npmjs.org/@deepseek-ai%2Fdsh（版本、协议、repository 字段）
3. S3 《Super-agent 设计探索》全文转载 uml.org.cn/ai/202611023.asp?artid=27640（原载微信「DeepSeek 产品部」2026-10-31；准一手——公众号原文不可达，经转载页逐句核验）✓核
4. S4 github.com/deepseek-ai/dsh-superagent-prototype README（原型定位、work item、免责声明、MIT）✓核
5. S5 docs/subsystems/workflow.md（无恢复、optional capability、phases 仅进度）✓核
6. S6 docs/subsystems/subagent.md（并发、subagent/end、delivery、output、capacity）✓核；docs/architecture.md（turn/step、投递四原语、压缩管线）
7. S7 docs/subsystems/persistence.md + docs/subsystems/worktrees.md（flush、interruptedTurnClosers、worktree experimental 默认关 per-Session）✓核
8. S8 docs/subsystems/approval.md（ask|never、never=确定性拒绝、fail-closed）✓核；packages/context/agent-instructions/README.md（AGENTS.md 链）✓核
9. S9 docs/subsystems/{core,compaction,spill,jobs,session,extensions,mcp,deliverables}.md、docs/architecture.md、docs/capability-seams.md（hooks 清单、记忆外挂、deliverables 重启丢卡片）——代理浅克隆取证（commit 841f76d3），关键句经 S5–S8/S11 交叉核验
10. S10 packages/skill/skill-filesystem/README.md（SKILL.md 开放规范支持）✓核（代理引句与 S10 原文一致）
11. S11 packages/bundle/headless/README.md（headless 无活审批通道、never 拒绝语义、--session-id 采纳作用域、Auto review）✓核
12. S12 docs/cli-help.md（headless/acp/sdk 入口、参数面）——代理取证
13. S13 docs/subsystems/permission-presets.md + docs/subsystems/sandbox.md（预设表、沙箱后端）——代理取证
14. S14 docs/upgrade-guide/（v0.2.2-rc.4 workspace-write 边界随 cwd）——代理取证
15. S15 docs/subsystems/schedule.md（七计时、投递目标、停机追赶、cron+timeZone）✓核
16. S16 docs/subsystems/webhook.md + docs/subsystems/im.md（无队列/无完成通知原文；IM send）✓核（webhook 原句经代理+主会话双路）
17. S17–S21 docs/subsystems/{subagent,jobs,workflow,sandbox,session}.md（0003 既有结论的原始来源，本次部分复验）

二手线索（仅当线索，不作结论依据）：

18. S22 deepseek.com/en/harness 与 /zh/harness 官网页（无 super agent 字样的反证）——官方页面，此处用作 Q1 反证属一手；✓核（代理抓取）
19. S23 媒体与社区：IT之家、爱范儿、36氪、r/LocalLLaMA、YouTube——「超级智能体」称呼的传播面证据
20. S24 github.com/deepseek-ai/deepseek-harness/releases（版本序列 0.2.3-alpha.3 = 2026-11-28）
21. S25 docs/user/guide/providers.md（多提供商、四协议）+ api-docs.deepseek.com/news/news260821（模型随行适配）✓核（代理引句原文级）

已知检索局限（如实申报）：① dshdocs.com 两次抓取超时未访问，其官方性未验证；② api-docs 的 Harness 指南具体 URL 404，仅首页链接文字在；③ npm 各版本精确发布时刻的 registry `time` 字段部分截断，版本日期以 release tag 与代理抓取的 registry 数据交叉为准；④ 主会话可响应性、plan-review 实操形态等**运行时行为**文档不覆盖，本次未实测——相关结论均标注为文档面事实 + 待实测项。
