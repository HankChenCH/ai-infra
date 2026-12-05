---
id: 20261204-2c42
created: 2026-12-04
---
# DeepSeek harness agent-team（智能体团队）调研：任务板调度形态与 execute 类技能运行的可利用面

## 调研问题与用途

> 检索日期 2026-12-04。来源编号 S1–S20 见文末来源清单；带「判断」标记的为本次推断（附依据），其余均有出处。执行纪律：三问各派一个后台检索代理并行检索；决策级结论由主会话直接抓取原文核验 7 处，**纠正代理带回的误读 5 处**（逐条列于来源清单前）：①现行配置字段只剩 `maxTasks`/`defaultEnabled`（旧键 `maxMembers` 等已移除不激活）；②subagent 启动请求**有**宿主侧 `cwd` 可选参数（代理误报无）；③`interrupt_agent` 默认开启（代理误报默认禁用）；④结算通知为「创建者在线条件下投递」（代理误报无条件）；⑤team:policy 现行文本不含共享工作目录句（代理引句来自旧版面，弃用）。既有调研 docs/research/20261204-1fd8（harness 全景）与 docs/research/0003（四宿主并发原语）已覆盖面不重查、直接引用。本报告为无对应 need 的独立调研。

- **Q1 dsh agent-team 的定位与形态？** 要回答：官方定位、与 subagent/workflow 的边界、配置与组合形态、演进状态（experimental 还是产品组）、用户入口。为什么重要：对象形态不清则映射无从谈起。影响：无具体 FR 挂靠（探索性）；检验假设「agent-team 对 dev-execute 编排运行存在可利用项」。
- **Q2 任务板与调度机制？** 要回答：任务数据面与状态机、依赖表达与就绪派生、认领/唤醒模型、等待语义、容量、汇聚与失败处理、停点承载、无人值守、持久化恢复。为什么重要：这是与 dev-execute「运行依赖顺序图 + 逐票派发 + 停点」逐项可比的机制面。影响：dev-execute run-mechanics §4 对 dsh 落档判定的事实更新输入。
- **Q3 agent-team × execute 技能逐维度对照？** 要回答：互证面 / 本套没有而 team 有的 / team 没有而本套更严的，含代价。为什么重要：直接回答「有无值得利用的地方」。影响：是否开决策卡 / 新 need 的输入；只陈述事实与代价，不写实现方案、不替用户拍板。

## 结论速览

- **Q1**：官方定位一句话 = "Agent Teams: shared task DAG and task ownership for a subagent tree"（S1）；成员即 subagent（"The subagent tree is the Team"，S4），Team 不创建代理、不设独立通信通道，只往既有 subagent 树上加一块持久共享任务板 + CAS 任务所有权 + 统一策略提示词；v0.2.1-rc.2（2026-10 前后）已从 experimental 包**晋升产品组**（`packages/team/`、随 base/web bundle 交付、文档无 Experimental 标记——与 worktree 子系统待遇不同，S2/S3/S7），默认关、按 Session 开启，配置仅 `maxTasks`(256) 与 `defaultEnabled`(false) 两字段（S2 ✓核）。
- **Q2**：任务板是一等公民 **blockedBy DAG**——无环约束、服务端派生 `ready`（"A task is claimable only when everything it depends on is complete"，S2 ✓核）、CAS 修订防并发、4 态状态机（pending/in_progress/completed/deleted-tombstone，S3 ✓核）；但**「就绪不派工」**——"Task changes do not end inbox waits, add inbox messages, or start idle agents. Send an explicit message when an agent needs to act on a task update."（S3 ✓核），唤醒必须显式 `send_message`（Steer 语义：在跑成员下一 step 边界收到、空闲成员开新 turn，S5 ✓核）；无任务全完成 barrier、状态机无评审/验收/待人位、无成员卡死检测、无自动重试；headless 下 team 全链有官方 e2e 实证（two teammates, dependent tasks, peer delivery, waiting, completion, aggregation，S6）；持久化 = Lead Session 日志事件溯源 + 投影重放（S2/S3）。
- **Q3**：互证面四项（依赖序可表达、成员即子代理并行、停点必须由根会话承载、事件溯源哲学）；借用候选四项（任务板作运行视图、writeScopes advisory 警告、headless 实证、宿主侧 cwd→票 worktree 映射路径）；本套更严五项（图驱动派发、票 worktree 真隔离、逐票评审/验收/预演门、改动面互斥 + 预检序、改动面失效自动处置）。

## 一、定位与形态（Q1）

**定位**。子系统索引原文："Agent Teams: shared task DAG and task ownership for a subagent tree"〔S1〕。包 README 定位句："dsh-agent-team adds a durable shared task board to an existing subagent tree. Members use standard subagent tools to discover and contact one another. Team adds compare-and-set task ownership. Mount dsh-tool-agent-team for task tools. **Members share one checkout.**"〔S2 ✓核〕

**架构（teams 即 subagents）**：设计注记原文——"Every root Agent and its descendants form the Team identified by the root Session id. **Team creates no agents** and contributes task tools and task policy. Ordinary subagent controls supply required identity, discovery, messaging, interruption, and inbox waiting."〔S4〕Team 与 workflow 无耦合（判断：边界在「谁决定分工」——workflow 由程序预定执行，team 任务板由成员自组织认领；依据 S1 索引与两子系统文档互不引用）。与 liveshare 无关（后者是把会话共享给外部查看者，S8）。

**成员与身份**：成员经标准 `subagent`（fresh）/`subagent_fork`（继承已完成 turn）创建；可命名，root 恒名 `lead`，后代斜杠路径（如 `reviewer/checker`），名字在同创建者子代内唯一〔S2 ✓核〕。上下文继承标记 `inheritsParentContext` 为描述性字段（"It says nothing about tool registration, injected services, or authority inheritance"，S5）。

**配置与组合**：合法配置仅两字段——`maxTasks` 默认 256、`defaultEnabled` 默认 false；"A row that sets `maxMembers`, `maxMessageBytes`, or `disposalTimeoutMs` does not activate, and dsh names the key in its startup warning"（旧键已移除）〔S2 ✓核〕。最小组合 = `@deepseek-ai/dsh-agent-team` + `@deepseek-ai/dsh-tool-agent-team` 挂在已有 continuable subagents 的 profile（如 `@deepseek-ai/dsh-base`）上；tool 包零配置〔S2/S9 ✓核〕。

**晋升状态与时间线**：2026-08-18 以四个 `dsh-experimental-*` 包发布 → 2026-09-18 合并为单实验 bundle → 2026-10-20 session-team-mode 注记落当前交付形态：包去 experimental 前缀迁 `packages/team/`、随 base/web bundle 交付、按根 Session 选择开启、新 Session 默认关、`/team on|off` 命令移除〔S7〕。现行子系统文档**无 Experimental 标记**（对照：worktrees/forge/voice-input 均标注 Experimental，S1——判断：team 已过晋升线、worktree 未过）。模式选择持久化为 `team/mode` 事件，"Only the root can call setEnabled; descendants share that mode"，"resuming a Session never applies the default"〔S3 ✓核〕。

**用户入口**：Web UI 根会话模型菜单「Use Agent Teams」开关（同一面板成员在上、共享任务在下）；headless/SDK 走 `defaultEnabled` 配置 patch；**无 CLI 斜杠命令**（已移除）；程序面 `ctx.agentTeams` 服务六方法（isEnabled/setEnabled/createTask/getTask/listTasks/updateTask，S3 ✓核）。docs/user/ 下**无 team 专章**（Q3 代理全树核查；操作文档承载于包 README 与升级指南）。

**team:policy 提示词**（Lead 与每个成员同文，S9 ✓核）：

> "A shared task board is available in this session. … Split write work into disjoint scopes, record expected write scopes on shared tasks, and use task dependencies when work must be ordered. **Write-scope overlap is advisory, not a lock.** Shared-task workflow is list, get, claim with the current revision, perform the work, then complete. **Task readiness never starts an owner.** The root agent must wait for required teammates before giving the final answer. Task changes do not end wait_agent calls, add inbox messages, or start idle agents. Use send_message when another agent needs to act on a task."

## 二、任务板与调度机制（Q2）

**数据面**：`TeamTaskSnapshot` 字段 = id / revision / subject / description / status / ownerId / ownerName / **blockedBy: TeamTaskId[]** / writeScopes；"Whole durable task snapshot; every mutation increments revision"（完整快照非增量）；4 态状态机原文："`pending` is unstarted or released, `in_progress` carries an owner, `completed` satisfies blockers, and `deleted` is a retained tombstone."；`writeScopes` 是 "normalized advisory path prefixes rather than locks"〔S3 ✓核〕。

**依赖与就绪**：blockedBy 边必须指向非删除任务且整体无环；`ready` 由服务端派生（运行时视图 `TeamTaskView` 带 `ready: boolean`）；认领前提 = 全部依赖 completed〔S3 ✓核 / S2 ✓核〕。

**派工模型（本问最关键语义）**：拉取式 + 显式唤醒——任何成员可认领 ready 无主任务（CAS 抢占），owner 或 Lead 翻转状态，**仅 Lead 可改派**；负面语义原文："Task changes do not end inbox waits, add inbox messages, or start idle agents."；策略提示词同义宣告 "Task readiness never starts an owner"〔S3 ✓核 / S9 ✓核〕。唤醒通道 = `send_message`（Steer）："A working target receives Steer input at its next step; an inactive target starts or resumes a turn."〔S5 ✓核〕。**判断**：任务板的 blockedBy DAG 表达依赖但不驱动派发——派发决策仍在编排者（Lead）或成员主动认领，与本套「编排者重查图派发」是两种调度模型（板是账本，不是调度器）。

**等待语义**：`wait_agent` 等"exact caller's next-step inbox"，返回值只有 `timedOut`（`timeout_ms` 默认 30000、区间 10000–3600000），"later input, including messages, completion notifications, and user steering, ends the wait. … **Task changes do not end the wait.**"，"The tool neither consumes input nor starts an Agent."〔S5 ✓核〕。

**汇聚与完成通知**：无「任务全部完成」barrier（未找到，S6 缺口申报）；Lead 义务 = "The root agent must wait for required teammates before giving the final answer"（策略提示词，S9 ✓核）。成员完成通知 = subagent 运行时 parent delivery："Parent delivery sends a user-role status notice to the resident direct parent in the same tree"，"Parent delivery emits its notice after settlement **only if the creator is still online**"，通知内容 = "the child's nonempty final text blocks"（推理与其他非文本块除外）〔S10 ✓核；Q3 代理的「无条件投递」引句经核验不成立，弃用〕。

**失败处理**：失败成员永久占名额（"A failed member permanently consumes its name and member slot"）；"No automatic ownership release — inactivity, interruption, process exit, and failed work do not release a task owner"；无自动重试/停团队机制（均未找到，S6 申报）；写不确定态有显式错误码 `TEAM_TASK_PERSISTENCE_UNCONFIRMED`（"the task is visible but durability is unknown; read it before retrying"，S3 ✓核）。

**停点与人**：成员（子代理）被 API 层**禁止直接向人提问**——`ctx.userQuestions.ask()` JSDoc："Explicit subagent origin rejects delegated callers"，错误码 `DELEGATED_CALLER`〔1fd8 已核，S11〕→ 停点只能由根会话（Lead）统一承载。审批系统按 agent 路由、与 Team 域解耦（S6 申报 + 1fd8 S8）。人对团队的干预面 = Web 任务面板（只读看板，"The Web UI displays tasks only"）+ `interrupt_agent`（祖先权，**默认开启**，`config.interrupt: false` 可关闭——S5 ✓核，纠正 Q3 代理的反向误读）。任务状态机无 awaiting_human/review 位（S3 ✓核）。

**无人值守**：headless 能跑 team 且有官方 e2e 实证——"A keyless product snapshot loads the Agent Teams profile bundle through `dsh --profile headless` and pins its complete model-visible tool list, Team policy, and durable workflow projection for **two teammates, dependent tasks, peer delivery, waiting, completion, and aggregation**. A CLI e2e reuses the same deterministic adapter and verifies normal process exit with persisted Team and child logs."〔S6〕headless 部署可用 `agent-team.defaultEnabled` 落初始选择〔S7〕。无人值守权限 stance（`never`=确定性拒绝、须叠全权沙箱）引 1fd8 §E，不重述。

**持久化与恢复**：任务/模式/成员账目全部事件溯源在 Lead Session 日志——"The Lead Session log is the single source of truth; roster, mailbox, and task state are replayed from it on every read"；team 事件 log-only、不进对话面（"Task records stay outside model history"，S2 ✓核）；`agentTeam` 投影按 TeamId 重放任务 + 模式选择实现恢复视图，2026-10-29 简化后历史 roster/mailbox 记录不再投影（"Historical roster and mailbox records are not projected"，S3 ✓核）；成员各自独立持久化 Session 可冷恢复；启用前提 "Team requires `sessionPersistence` before activation"〔S2 ✓核〕。

## 三、agent-team × execute 类技能逐维度对照（Q3）

对照另一侧事实锚点：`skills/dev-execute/SKILL.md`、`skills/dev-execute/references/run-mechanics.md`（本仓库盘上实物，2026-12-04 读取；dev-implement / dev-quick-implement 上轮已读，同批适用）。

| # | 维度 | team 侧（事实 + 来源） | execute 侧（实物锚点） | 关系 |
|---|---|---|---|---|
| 1 | 依赖序表达 | blockedBy 一等公民：无环约束 + 服务端 ready 派生 + tombstone（S3 ✓核） | 运行依赖顺序图按 blocked-by 拓扑分层，会话内计算不落盘（SKILL.md §3） | **互证**：依赖 DAG 双侧同构；team 侧是持久账本、本套是会话内计算 |
| 2 | 调度模型 | 板就绪不派工，唤醒须显式消息；成员自主认领 + Lead 改派（S3/S9 ✓核） | 编排者重查图派发：预演绿即派发新满足依赖票，通知驱动不轮询（SKILL.md §5.1） | **两种模型**：本套派发主动权在编排者；team 把认领权下放成员。判断：本套「逐票评审先行」语义依赖编排者派发时机，team 模型不直接承载 |
| 3 | 并行与完成通知 | continuable subagents 并行 + parent delivery 结算通知（创建者在线条件，含非空 final text blocks）（S10 ✓核） | 档 2 = 后台子代理完成通知驱动（run-mechanics §4） | **互证 + 事实补强**：通知链文档化程度比 1fd8 时点更进一步 |
| 4 | 写隔离 | "Members share one checkout"；无 worktree/远程成员/合并/文件锁；writeScopes 仅 advisory 警告；官方明示 Rejected 自动 worktree 方案（"deployment choices"）（S2 ✓核/S6） | 每票独立 worktree + 物化纪律 + 改动面互斥 + merge-tree 预检序（run-mechanics §3/§4/§7） | **本套更严**：team 的隔离姿态恰是本套开工预检与互斥纪律要防的场景 |
| 5 | 质量门 | 无机制化评审/验收：状态机无 approved/rejected 位；官方引导 = reviewer 子代理 + review 任务 + "The final diff and tests remain the Lead's integration boundary"（S6/S9） | 逐票先行评审（编排评审）→ 合并候选验收前置 → 逐票预演确定性门（SKILL.md §5/§6） | **本套更严**：team 的「Lead 看最终 diff」≈ 本套已在淘汰路径上的「合并后手动验收」 |
| 6 | 停点等人 | 成员禁问人（DELEGATED_CALLER）；停点只能根会话承载；Web 面板任务 only（S11/S2） | 三条例外全模式停点；档 1 升级提问由主会话/编排承载（SKILL.md §6/§8） | **互证**：harness 侧的 API 硬约束印证本套「停点由编排会话承载、不假手子代理」的既有设计 |
| 7 | 状态持久与续接 | Lead log 事件溯源 + 投影重放；成员独立 Session 冷恢复；模式选择恢复（S2/S3） | 盘上状态机：票 frontmatter + worktree 即全部状态，续接按盘上推导（SKILL.md §7） | **互证**：事件溯源哲学同源。**判断（风险）**：若把票状态也写上板，与票 frontmatter 形成双真源，违反「票 frontmatter + worktree 仍是唯一运行真源」边界——须决策卡裁决 |
| 8 | 无人值守 | headless team 官方 e2e 全链实证；defaultEnabled headless 落初始选择（S6/S7） | 无人值守模式 + 权限前提声明（SKILL.md §3.3/§8） | **互证**：无人值守多代理编排在该宿主有官方可行性证据 |
| 9 | 成员目录 | 宿主侧 `cwd` 可选（"Optional Host-chosen `cwd` selects the child's initial directory"）；**模型可见委派工具不传目录**（"The model-facing delegation tools pass no directory"）（S5 ✓核，纠正 Q3 误报） | 每票一个票 worktree，票实现只发生在票 worktree（run-mechanics §4） | **借用候选（受限）**：票 worktree→成员 cwd 的映射仅 host/SDK 驱动路径可行；模型工具面派发时不可传目录（判断：经工具派发的成员进票 worktree 需成员侧 enter_worktree（experimental 子系统）或宿主层定制，两路径都有代价） |
| 10 | 角色命名 | 成员可命名（`reviewer/checker` 斜杠路径）+ fork 继承上下文（S2 ✓核） | 编排评审子代理按票派发、上下文隔离（SKILL.md §5.2） | **互证**：官方示例流里的 reviewer 角色 ≈ 本套编排评审子代理；命名寻址比票号寻址少了产物锚 |

## 对本项目的映射要点

总假设「agent-team 对 execute 类技能存在可利用项」**成立**，分层如下，方向取舍归决策卡：

**① 对既有判定的事实更新（快照 2026-12-04）**：

1. **1fd8 的「声明式依赖表达非 harness 原生概念」需加注**：workflow 的 phases 确实无执行结构（1fd8 §C 复验不变），但 agent-team 任务板**是**持久共享任务 DAG（blockedBy 无环 + 服务端 ready 派生 + CAS）——只是它不驱动派发（板是账本不是调度器）。run-mechanics §4 档 1 判据（脚本控制流/确定性门/运行内人工门/运行记录与恢复）**四项仍无一被 team 满足**，档 1 不进菜单的现行条文不变。
2. **档 2 判据再进一步**：1fd8 时点核验到 `subagent/end` 事件 + "Parent delivery notifies the model"；本轮补到结算通知的完整语义——"Parent delivery sends a user-role status notice to the resident direct parent"，**创建者仍在线才投递**，内容为非空 final text blocks（S10 ✓核）。且 `wait_agent` 的"later input, including messages, completion notifications … ends the wait"把完成通知归入会结束等待的输入类（S5 ✓核）。**仍待实测**的收敛为一个具体问题：编排会话（creator）处于 idle 而非在跑时，成员完成通知是否唤醒其 turn（"an inactive target starts or resumes a turn" 是 send_message 的语义，settled notice 是否同语义文档未明说——判断，依据 S10 与 S5 的措辞差）。
3. **纠正一处入库事实**：interrupt_agent 默认开启（`config.interrupt: false` 可关，S5 ✓核）——1fd8/0003 未载此细节，后续引用以本条为准。

**② 借用候选（含代价，均须过决策卡）**：

- **任务板作运行视图**：把票依赖序物化到 team 板（ready 派生 + CAS 防并发翻转 + Web 面板对用户可视化进度）——代价一：与票 frontmatter「唯一运行真源」纪律的双真源风险（板状态在 harness 持久层、票状态在 repo docs/，两处须定义主从）；代价二：板容量 maxTasks 256 对几十票级运行足够（判断），但板不承载评审/验收语义，只能做位置视图不能做门。
- **writeScopes advisory 警告 ≈ 开工预检「高重叠对」检测的宿主侧自动化类比**：两在办任务写面重叠即警告、不阻断——与本套开工预检「报告不硬拦」语义同构（判断：可作预检的宿主侧信号源之一，判定口径仍归本套改动面行）。
- **headless team e2e**：无人值守整链的官方实证，为 run-mechanics 对 dsh 的无人值守声明条款提供了宿主侧行为证据（对照 1fd8 §E 的 danger-full-access 预设组合）。
- **宿主侧 cwd → 票 worktree 映射**：仅 host/SDK 驱动路径可行（模型工具面不传目录）；本套现行派发经模型工具，故此路径依赖宿主层定制或成员侧 enter_worktree（experimental）——两条都贵，列为候选不推荐（判断）。

**③ 本套更严、不迁移的**：共享 checkout + advisory scopes 的隔离姿态、无机制化质量门、无 team 级停点语义、成员失败不释放不重试——四项的补齐责任在本套方法层保持不变；team 域明示把 worktree/合并策略划为 deployment choices（"worktree creation, branch naming, merge policy, ignored files, build artifacts, and cleanup are deployment choices"，S6），与本套 run-mechanics 自持其 worktree 纪律的边界划分一致。

**否掉的方案**：把派发调度交给「板就绪自动派工」——"Task readiness never starts an owner" 使然，机制上不成立；把逐票评审/验收寄托于任务板状态机——4 态无门位，不成立。

**遗留（归后续决策卡 / 新 need）**：档 2 实测方案更新（idle 编排会话收到 settled notice 是否唤醒）；任务板承载运行视图的映射设计（双真源主从裁决）；writeScopes 警告与开工预检的关系登记。

**时效**：dsh 开发者预览明示兼容性破坏（1fd8 §一），agent-team 虽已晋升产品组仍随预览快速迭代；本报告只对 2026-12-04 检索快照负责，实现前请复核。

## 来源清单（检索日期 2026-12-04）

主会话直接核验过原文的标 ✓核：

1. S1 docs/subsystems/README.md（子系统索引定位句、Experimental 标记分布）——代理取证
2. S2 packages/team/agent-team/README.md（定位句、Members share one checkout、配置两字段表、认领/改派语义、负面语义、持久化声明、Known Limitations）✓核（web_reader 全文直读）
3. S3 docs/subsystems/agent-team.md（TeamTaskSnapshot 字段、四态定义句、负面语义句、TeamService 六方法、投影）✓核
4. S4 .agents/notes/implemented/architecture/2026-10-15-agent-teams-as-subagents.md（teams 即 subagents 架构）——代理取证
5. S5 packages/subagent/tool-subagent-control/README.md（interrupt 默认 true、wait_agent 语义、send_message Steer 语义）+ docs/subsystems/subagent.md（cwd 可选参数、model-facing tools 不传目录、inheritsParentContext）✓核（两文件均直读）
6. S6 .agents/notes/implemented/feature/2026-08-05-agent-teams.md（headless e2e 原文、Lead 集成边界、失败成员占名额、自动 worktree 方案 Rejected）+ .agents/notes/implemented/architecture/2026-10-19-team-task-board-inbox.md（板与等待解耦）——代理取证
7. S7 .agents/notes/implemented/architecture/2026-10-20-session-team-mode.md + docs/upgrade-guide/v0.2.1-rc.2/{session-team-mode,agent-team-subagents}/guide.md（交付形态锚、包改名、`/team` 命令移除）——代理取证
8. S8 docs/subsystems/liveshare.md（边界对照）——代理取证
9. S9 packages/team/tool-agent-team/README.md（四任务工具、team:policy 全文、Lead 看最终 diff 限制句）✓核（web_reader 全文直读）
10. S10 packages/subagent/subagent/README.md（parent delivery 结算通知语义：创建者在线条件、final text blocks）✓核
11. S11 docs/subsystems/user-questions.md + docs/subsystems/approval.md（DELEGATED_CALLER、按 agent 路由）——1fd8 已核引
12. S12 docs/subsystems/plan.md / todo.md / goal.md（与 team 无耦合的对照面）——代理取证
13. S13 packages/bundle/headless/README.md（headless 机制）——1fd8 已核引
14. S14 apps/cli/config/examples/team-mode.yml（defaultEnabled 用法示例）——代理取证（GitHub blob 页）
15. S15 .agents/notes/implemented/architecture/2026-10-13-team-identity-runtime-context.md（身份注入）——代理取证
16. S16 .agents/notes/archived/simplification/ 三份（send-message-steer / team-direct-inbox / model-agent-availability）演进史——代理取证
17. S17 .agents/notes/implemented/simplification/2026-10-29-team-task-only-projection.md（投影只留任务）——代理取证
18. S18 packages/client/ui-agent-team/README.md（Web UI displays tasks only）——代理取证
19. S19 docs/user/guide/python-sdk.md「Enable Team mode」节——代理取证
20. S20 docs/subsystems/{subagent,persistence,session}.md 与 packages/team/agent-team/README.md 的持久化交叉段——1fd8/本轮交叉覆盖

**代理误读纠正记录（防编造纪律留痕）**：① 配置字段（Q2 代理引旧键表）→ 以 S2 现行表为准；② subagent cwd（Q3 代理误报无参数）→ S5 直读确认参数存在；③ interrupt 默认态（Q3 代理反向）→ S5 直读 "The default is `true`"；④ 结算通知「无条件」（Q3 代理）→ S10 直读确认有创建者在线条件；⑤ team:policy 含共享目录句（Q3 代理）→ S9 直读现行文本无此句，弃用。已知检索局限：WebFetch 对 raw.githubusercontent.com 间歇超时，部分文件经 web_reader 同 URL 读取；`TeamTaskStatus` 的 action 枚举精确名（源码级）未取，以文档散文语义为准。
