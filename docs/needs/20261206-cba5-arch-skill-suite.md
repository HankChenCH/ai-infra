---
id: 20261206-cba5
status: fulfilled
created: 2026-12-06
fulfilled: 2026-12-07
confirmed: 2026-12-06
---
# arch-* 架构设计与审查技能族

## 背景与业务目标

用户原话：与 design-* 套件技能一样，现在开 arch-* 技能，旨在辅助我在项目中进行架构设计与审查。

当前痛点（用户亲历，Q1 原话）：

1. 新起项目面对需求时，软件架构风格（pipeline / 分层 / 微服务等）与项目目录架构（MVC / DDD / 六边形等）的选择无章法可循。
2. 架构决策（选型理由、依赖规则）缺少统一留痕处。
3. 项目实施过程中缺对照物——实施跑偏、新功能悄悄带来架构变动时，无审查机制兜住。

业务目标（成功标准，Q4 用户拍板）：产出项目级架构决策与基线，实施期审查有据可依。三条可核销标准：

1. 架构审查结论能逐条落到具体模块与证据。
2. 架构决策全部有 ADR 留痕。
3. 新项目定架构有一套固定走查清单。

## 干系人与用户

| 角色 | 要完成什么 | 成功标准 |
|---|---|---|
| 调用方（目标仓库的智能体会话） | 新起项目时调 arch-design 定架构、arch-baseline 立基线；实施中手动触发 arch-review 或经 dev-accept 建议对照核销 | 想定架构、立基线、做审查时知道调哪个、怎么串 |
| 项目架构负责人（用户本人） | 走查定风格与目录架构、审定基线分册、批审查结论 | 决策全有 ADR；审查结论逐条带模块与证据；基线分册未经确认不落定稿 |
| dev-accept 技能（脊柱接入点） | 验收时对照架构基线核销 | 偏离项能开 dev-fix 票回实现链 |

## 系统能力需求

- **FR-1 固定走查清单定架构（arch-design）**：新起项目时按固定走查清单引导产出架构风格决策（pipeline / 分层 / 微服务等候选对比）与目录架构决策（MVC / DDD / 六边形等候选对比）；清单覆盖四题——风格选型 / 目录结构 / 模块边界 / 依赖方向，逐项有结论才出口。（源：Q1 原话、Q4 成功标准 3、D1 甲）
- **FR-2 架构决策 ADR 留痕（arch-design）**：架构决策逐条落 docs/adr/（复用既有活跃目录），论证全文在 ADR；基线分册只放规则与反例 + ADR 索引行指回。（源：Q10 拍板、Q4 成功标准 2）
- **FR-3 架构基线分册（arch-baseline）**：无基线时经用户确认引导产出 `docs/standards/architecture.md` 单册（最低内容集：架构风格决策摘要 / 分层与依赖方向规则 / 目录结构约定 / 模块边界清单 / ADR 索引 / 反例）并登记 CODING_STANDARDS.md 索引；有基线时读入并给跟随纪律。（源：Q7 拍板）
- **FR-4 跟随与偏离声明**：基线存在时，arch-design 的架构决策先读基线再走查；arch-review 与 dev-accept 对照基线审查，发现偏离（实施跑偏、新功能带来架构变动）逐条落模块与证据。（源：Q1 原话、Q4 成功标准 1）
- **FR-5 实施中架构审查（arch-review）**：手动随时触发；审查报告落 docs/reviews/（slug 与 spec 评审报告区分）；结论逐条落模块与证据；偏离项开 dev-fix 票回实现链。（源：Q8、Q10 拍板）
- **FR-6 dev-accept 脊柱接入**：验收时对照架构基线核销，结论进验收报告既有形态，偏离项开 dev-fix 票；接入随 dev-accept 实现票同步（对标 design-* FR-8 的脊柱接入方式）。（源：Q8、Q10 拍板）
- **FR-7 出口自查门（arch-design 出口）**：走查清单四题逐项有结论记录才出口；未经用户确认不定稿、不落基线草案。（源：Q4 成功标准 3）
- **FR-8 agent 自查口径**：round 1 审查为 agent 对照基线自查，无脚本化机械门、零 check.sh 改造；dependency-cruiser 式依赖方向机械校验留 round 2 评估。（源：Q9 确认）
- **FR-9 与 dev-design 分工**：dev-design 管 spec 语境内功能级技术方案（单次、跟着工单走）；arch-* 管项目级架构（跨工单、跟着基线走）；消歧由技能 description 划界承载。（源：Q3、Q11 拍板）

## 场景

- **场景 1（主流程·新项目定架构）**：Given 新项目无架构基线 / When 用户触发 arch-design 走查 → arch-baseline 立册 / Then 走查清单四题逐项有结论、架构决策逐条落 ADR、基线分册落 docs/standards/architecture.md 且登记 CODING_STANDARDS.md 索引。
- **场景 2（主流程·有基线的实施审查）**：Given 基线存在 / When 用户手动触发 arch-review / Then 审查报告落 docs/reviews/、结论逐条落模块与证据；发现偏离项则开 dev-fix 票回实现链。
- **场景 3（脊柱接入·验收对照）**：Given 基线存在、工单进入验收 / When dev-accept 验收 / Then 对照基线核销、结论进验收报告既有形态；实现偏离基线（如依赖方向规则被新功能打破）则开 dev-fix 票。
- **场景 4（异常流·无基线触发审查）**：Given 无基线 / When 触发 arch-review / Then 亮牌"无基线可对照"，指路 arch-design → arch-baseline 先立基线；用户坚持则仅按对话口径审查并在报告注明"无基线对照"（对标 design-* 场景 3 的无述标处置）。

## 假设与风险

- **A1（不确定度低·代价中）**：走查清单默认条目集为业界通值（风格选型对比维度、目录架构权衡要点），spec 阶段逐项定稿——对标 design-* A3 模式。——**验证通过**（验收 20261206-bcee）：四题候选集与对比维度定稿在盘（arch-design references/walkthrough.md），本轮 dogfood 照册走查四题全程可跑、产物落盘可核。——**验证通过（round 2，验收 20261207-a53a）**：walkthrough 六节在盘，清单可用性由成功标准③实操背书（arch-review 四题与 arch-assess 三态对照实跑通）。
- **A2（不确定度低·代价低）**：审查为 agent 自查、无机械门（Q9 确认），漏查依赖 agent 纪律；影响低，不阻塞 round 1，dependency-cruiser 机械校验留 round 2 评估。——**验证通过**（验收 20261206-bcee）：arch-review 无脚本化机械门实跑，agent 自查审出真实偏离 D1 并开 fix 票 20261206-2066，纪律兜底成立；机械校验下沉维持 round 2 候选。——**验证通过且 round 2 预登记已兑现**（验收 20261207-a53a）：`.sdlc/dep-gate.sh` 注册 config.sh `CHECK_LINT`（判据①落支，蓝图 §11.29 留档），实跑零违规绿；agent 自查兜底由两份演练报告实操成立。
- **A3（不确定度中·代价低）**：arch-review 报告与既有 spec 评审报告在 docs/reviews/ 共存，靠 slug 形态区分，spec 期定稿命名。——**验证通过**（验收 20261206-bcee）：`arch-20261206-06d2-arch-baseline-audit.md` 与四份 `spec20261206-3707-*` 评审报告同盘共存，arch- 独立前缀区分有效。——**验证通过（round 2，验收 20261207-a53a）**：`arch-` 前缀 + frontmatter `mode: assess|audit|plan` 三态区分（本轮新增 assess/plan 演练报告各一，与 spec 谱系报告共存无冲突）。

### round 1 收口折回（蒸馏 ①，验收 20261206-bcee passed）

残余风险：基线依赖规则③后半措辞与既有单测直测内核模块形态冲突（D1，fix 票 20261206-2066 待 dev-fix 链处置，不阻塞）；基线 catalog.ts「静态派生视图」措辞与运行时动态枚举不符（瑕疵，随基线例行修订同批）；基线 docs 九类枚举未含盘上 overviews/retros/sessions（瑕疵，同批）；arch-review 无脚本化机械门靠 agent 自查兜底（A2 已验证，round 2 机械校验预登记）。

### round 2 收口折回（蒸馏 ①，验收 20261207-a53a passed）

残余风险（均瑕疵、不阻塞）：P1 基线「十模块」计数与实态 14 模块失配（docs/standards/architecture.md:14,22 与 ADR 762b:27、b93a:19、蓝图主册 :35 同源残留）；P2 round 2 新交付物 .sdlc/dep-gate.sh 与 config.sh CHECK_LINT 未入基线 §目录结构约定 .sdlc 括注枚举（后续审查引用条款缺锚）；P3 蓝图主册「docs 流程产物九类目录」vs 盘上 12 目录（overviews/retros/sessions 未入枚举，主册模块地图 kernel 计数同 P1 面）。另：基线规则③括注「各模块与其 1:1 unit 白盒单测」与 readiness 无专属单测的措辞精确化（评审 20261207-52e2 范围外备注）可并入同一基线修订轮。

下一轮建议：基线例行修订一轮同批收口 P1/P2（十四模块计数 + dep-gate.sh 入 .sdlc 枚举 + 规则③ 1:1 括注精确化），可作 [trivial] 或并入下轮 spec 基线同批面，ADR 762b/b93a 计数行随批；蓝图回写 P3 经 dev-blueprint 轮次回写链承载（主册待回写漂移节已留标记行）；round 2 已交付四块（arch-assess / 方案评审模式 / 机械门判据① / 基线残余收口），无新功能候选在册——need fulfilled 决策归 fulfilled 门。——**已执行（2026-12-07）**：P1/P2/P3 与 1:1 括注精确化随 [trivial] d9f38a1 一次消解（基线四页 + ADR 762b/b93a 活决策面 + 主册模块地图两行 + AGENTS.md docs 枚举；两漂移标记行转已消解、主册 v0.6 登记），残余风险清单就此清零。

下一轮建议：fix 票 20261206-2066 走 dev-fix 链后基线与 ADR 762b 同批修订；基线例行修订同批处理 catalog 措辞与 docs 枚举两条瑕疵；round 2 按 round 2 候选推进（arch-assess / 架构方案评审深化 / dependency-cruiser 式机械校验下沉）。

### round 2 候选（依据 D2 乙）

- arch-assess 技能：既有代码库架构现状分析（D1 甲第四技能，参照 improve-codebase-architecture 的扫描报告形态）。
- c 场景深化：架构方案文档评审的独立走查口径。
- 依赖方向机械校验下沉（dependency-cruiser 式，参照 setup-ts-deep-modules）。

## 范围与非目标

范围（round 1，D2 乙）：arch-design / arch-baseline / arch-review 三技能；技能族按 D1 甲定四技能命名（arch-assess 为 round 2 预登记）；基线落 docs/standards/architecture.md（Q7）；产物零新目录——docs/adr/、docs/standards/、docs/reviews/、docs/acceptance/ 全复用（Q10）；脊柱两点 = dev-accept + 手动随时触发（Q8）。

参照素材（design-* 先例同款，只参考、不依赖）：Matt Pocock 套件架构相关技能——codebase-design（深模块/seam 设计词汇）、domain-modeling（ADR 记录制度）、improve-codebase-architecture（扫描报告形态，round 2 assess 参照）、setup-ts-deep-modules（dependency-cruiser 机械守护参照）。

非目标（全部来自显式拍板）：

1. 不新立产物目录（Q10）。
2. round 1 不做脚本化机械门、不改 check.sh（Q9）。
3. 不接 dev-spec 出口、dev-implement、dev-review 点位（Q8 未选）。
4. round 1 不做 arch-assess 既有库分析与架构方案评审深化（D2 乙）。
5. 不动蓝图体系——蓝图汇合现状（理解入口），基线立执行规范（约束），语义分工（Q7）。

## 开放问题

- ~~D1 技能划分~~ → 拍板甲：4 技能族 arch-design / arch-baseline / arch-review / arch-assess（去向：FR-1–FR-9、范围节）。
- ~~D2 round 1 靶心~~ → 拍板乙：round 1 三技能，assess 与方案评审深化留 round 2（去向：范围节、假设与风险 round 2 候选）。
- ~~Q7 基线载体~~ → 拍板：docs/standards/architecture.md 单册起步 + CODING_STANDARDS.md 索引登记；不进蓝图体系（去向：FR-3、非目标 5）。
- ~~Q8 审查点位~~ → 拍板：dev-accept 验收对照 + 手动随时触发（去向：FR-5/FR-6、非目标 3）。
- ~~Q9 机械面~~ → 拍板：agent 自查，机械校验 round 2（去向：FR-8、A2）。
- ~~Q10 产物落点~~ → 拍板：零新目录，ADR / standards / reviews / acceptance 复用（去向：FR-2/3/5/6）。
- ~~Q11 命名~~ → 拍板：接受 arch-design / arch-review 命名，description 划界 dev-* 功能级 vs arch-* 项目级（去向：FR-9）。
