---
id: 20261206-3707
status: done
need: 20261206-cba5
round: 1
created: 2026-12-06
approved: 2026-12-06
done: 2026-12-06
---
# arch-* 架构技能族 round 1：三技能、基线对照审查与脊柱一点接入

## 问题陈述

新起项目时，智能体面对需求对软件架构风格（pipeline / 分层 / 微服务等）与项目目录架构（MVC / DDD / 六边形等）的选择无章法可循，架构决策（选型理由、依赖规则）缺统一留痕处；项目实施期无对照物——实施跑偏、新功能悄悄带来架构变动时无机制兜住。既有 dev-design 只管 spec 语境内功能级技术方案（单次、跟着工单走），项目级架构（跨工单、跟着基线走）无人管。（源：need 20261206-cba5，用户 2026-12-06 澄清。）

## 方案

round 1 新增三个自包含技能，构成「走查定架构 → 基线 → 审查防跑偏」链：

- **arch-design**：固定走查清单四题（风格选型 / 目录结构 / 模块边界 / 依赖方向）引导产出架构决策，决策逐条落 ADR，基线草案交 arch-baseline；有基线先读再走查。
- **arch-baseline**：架构基线分册建立 / 读入 / 跟随（docs/standards/architecture.md 单册 + CODING_STANDARDS.md 索引登记）。
- **arch-review**：实施中对照基线审查，报告落 docs/reviews/（arch- 前缀），结论逐条落模块与证据，偏离项开 dev-fix 票；手动随时触发。

脊柱一点接入：dev-accept 使用方走查轴判断依据清单补架构基线对照。round 2 预登记（D2 乙）：arch-assess（既有库现状分析）、架构方案评审深化、dependency-cruiser 式机械校验下沉。

## 用户故事

- 作为新起项目的负责人，我想按固定走查清单定架构风格与目录架构，以便选择有章法、不凭感觉。
- 作为项目架构负责人，我想让架构决策逐条落 ADR，以便之后还能查到当时为什么这么定。
- 作为项目架构负责人，我想为项目立一次架构基线并让后续决策先读它，以便架构不漂移。
- 作为项目架构负责人，我想在实施期随时触发对照基线的审查且结论逐条带模块与证据，以便跑偏和新功能暗改架构能被兜住。
- 作为验收代理（dev-accept），我想在验收时对照架构基线核销，以便偏离项进 dev-fix 票回实现链。

## 实现决策

- **三技能同构骨架（全部 FR）**：沿管线技能结构（前置工作区校验 / 入口门禁 / 装载上下文 / 纪律 / 出口门禁 / 中断交接 / 禁止事项），description 写宽（何时使用 + 何时会拒绝）。中断纪律同构：停前 draft 状态落盘，重入从盘上续接。
- **arch-design（FR-1/2/7 + FR-4 前半 + FR-9）**：
  - 输入 = 项目描述或对话原话（新起项目常无 spec）。适用性亮牌：任务是要给单个功能做技术方案（→ dev-design）、要分析既有代码库现状（→ round 2 arch-assess，本轮直接拒绝）、任务与架构无关 → 指路拒绝。
  - A1 走查清单条目集定稿（业界通值，四题各含候选集与对比维度）：
    * 风格选型：候选集 = 分层 / 管道 / 微服务 / 模块化单体 / 事件驱动；对比维度 = 团队规模与运维能力、部署与伸缩形态、变更频率与发布节奏、数据一致性需求。
    * 目录架构：候选集 = MVC / DDD 分层 / 六边形 / 按功能纵切 / 按层横切；对比维度 = 领域复杂度、领域稳定性、团队认知成本、测试可达性。
    * 模块边界：判定依据 = 变更聚簇（常一起改的归一模块）、数据所有权（一数一主）、团队 / 工作边界。
    * 依赖方向：规则 = 依赖单向不成环、接口归属独立层或消费方、禁止反向依赖与跳层依赖。
  - 每题结论经用户确认才落（沉默不算确认）；决策逐条落 docs/adr/（合并或拆张由决策粒度定）；基线草案（规则与反例 + ADR 索引行指回）交 arch-baseline 定稿。
  - 有基线时先读基线再走查，新决策偏离基线逐条声明理由（FR-4 前半）。
- **arch-baseline（FR-3 + FR-9）**：先查 docs/standards/architecture.md——无 → 经用户确认引导产出分册（最低内容集 = 架构风格决策摘要 / 分层与依赖方向规则 / 目录结构约定 / 模块边界清单 / ADR 索引 / 反例）并在 CODING_STANDARDS.md 索引登记；有 → 读入并给跟随纪律。同名分册不覆盖；分册由本技能现场产出，setup 不生成（对标 design-baseline 机制）。
- **arch-review（FR-4 后半 / FR-5 + FR-9）**：
  - 入口校验基线存在：无 → 亮牌"无基线可对照"，指路 arch-design → arch-baseline；用户坚持 → 按对话口径审查并在报告注明"无基线对照"（need 场景 4）。
  - A3 报告 slug 形态定稿：`arch-<YYYYMMDD-4hex>-<slug>.md` 落 docs/reviews/（arch- 独立前缀，与 spec 谱系前缀 `specNNNN-` 区分）。
  - 结论逐条落模块与证据（模块名 / 文件或目录证据 / 基线条款引用）；偏离项开 dev-fix 票回实现链。
- **dev-accept 脊柱接入（FR-6）**：使用方走查轴判断依据清单补「架构基线分册（docs/standards/architecture.md，在盘时装载对照，发现偏离写标记行并留痕报告）」——行形态对标既有蓝图对照条款；无基线时按工单验收标准核销并在验收报告注明"无基线对照"；偏离项开 dev-fix 票。接入随 dev-accept 实现票同步（对标 design-* FR-8 接入方式）。
- **规则文本同步（治理：先改文档再改技能）**：blueprint——§11 新增三技能规格条目、§7.1 家族枚举 L3 行加 arch-* 计数、§10.1 清单表加三行、§10.2 进度台账加批；docs/skills.md——三行技能清单（行形态对齐既有行）；README——项目状态行技能总数与技能族枚举；GLOSSARY（根 + assets 双份）——流程章技能族枚举随补；METHOD（根 + assets 双份）——产物目录说明 reviews 行补 arch- 前缀形态。双份同步按 docs/standards/dual-copy-assets.md 纪律执行。verify-pack 按 skills/ 目录实物自动对账，安装器零代码改动。
- **分轮承接（A1/A2/A3）**：A1 走查清单条目集已在 arch-design 决策定稿；A3 报告 slug 形态已在 arch-review 决策定稿；A2 机械校验（dependency-cruiser 式）转 round 2 候选。check.sh 与 hooks 资产零改动（need Q9）。

## 测试决策

- seam ①：三技能全链演练（dogfood，以本仓库为对象）——本仓库无架构基线 → arch-design 以本仓库真实架构为素材走四题（用户参与确认）→ ADR 落盘 → arch-baseline 立册 → arch-review 审查一轮；逐产物核验：ADR 出现、分册出现、CODING_STANDARDS 索引行出现、报告 slug 形态正确、产物 validate 通过。
- seam ②：出口门禁——arch-design 四题未齐不出口；arch-baseline 分册未经用户确认不落定稿（演练含一次"沉默不放行"）。
- seam ③：脊柱一点核验——dev-accept 走查轴判断依据清单含架构基线条款，grep 可核；"无基线"降级路径演练一次。
- seam ④：审查报告形态——构造一次偏离场景（或引用本仓库既有事实），报告逐条落模块与证据、偏离项开 dev-fix 票。
- seam ⑤：双份同步——assets/ 与根目录 METHOD/GLOSSARY diff 一致（dual-copy-assets 纪律）。
- 既有先例：spec 0015 全链演练 seam、spec 20261205-8685 跨技能联动演练、spec 0011/0012 门禁演练。

## 验收场景

- [FR-1 | 工单级] Given 新起项目描述且无基线，When 跑 arch-design，Then 走查清单四题逐题有候选对比与结论，每题结论经用户确认。
- [FR-2 | 工单级] Given 走查产出 ≥1 条架构决策，When 定稿，Then 决策逐条落 docs/adr/，基线草案含 ADR 索引行指回论证。
- [FR-3 | 工单级] Given 项目无架构基线，When 跑 arch-baseline 并经用户确认建立，Then docs/standards/architecture.md 出现且含最低内容集六项，CODING_STANDARDS.md 索引出现对应行。
- [FR-3 | 工单级] Given 基线已存在，When 再跑 arch-baseline，Then 读入并给跟随纪律，同名分册不覆盖。
- [FR-4 | 工单级] Given 基线存在，When arch-design 定新决策偏离基线，Then 逐条声明理由；When arch-review 审查，Then 发现的偏离逐条落模块与证据。
- [FR-5 | 工单级] Given 基线存在，When 手动触发 arch-review，Then 报告落 docs/reviews/ 且文件名为 arch-\<ID\>-\<slug\>.md 形态、结论逐条落模块与证据、偏离项开 dev-fix 票。
- [FR-5 | 工单级] Given 无基线，When 触发 arch-review，Then 亮牌"无基线可对照"并指路 arch-design → arch-baseline；用户坚持则按对话口径审查且报告注明"无基线对照"。
- [FR-6 | 工单级] Given 基线存在且工单进入验收，When dev-accept 验收，Then 走查轴装载基线对照、发现偏离写标记行留痕报告并开 dev-fix 票；Given 无基线，Then 按工单验收标准核销且报告注明"无基线对照"。
- [FR-7 | 工单级] Given arch-design 走查中任一题无结论，When 尝试出口，Then 被拦停补齐后才准出口；Given 四题齐但用户未逐题确认，Then 不落基线草案。
- [FR-8 | 工单级] Given round 1 实现全程，When 检查机械面，Then check.sh 与 hooks 零改动（审查为 agent 自查口径，无脚本化机械门）。
- [FR-9 | 工单级] Given 三技能 description，When 检查划界，Then 各自写明功能级技术方案 → 指路 dev-design，arch-* 管项目级架构。
- [FR-1/3/4/5 | 集成级 | 人工：跨技能全链演练须真实会话实操走查，静态断言无法背书交互行为（先例：spec 20261205-8685 同口径）] Given 三技能实现完成，When 以本仓库为对象跑 arch-design → arch-baseline → arch-review 全链，Then 逐产物落盘可核，need 20261206-cba5 成功标准三条逐条核销。

## 非目标

- round 1 不做 arch-assess 既有代码库分析与架构方案评审深化（need D2 乙）。
- 不做脚本化机械门、不改 check.sh 与 hooks 等门禁机械资产（need Q9）。
- 不接 dev-spec 出口、dev-implement、dev-review 点位（need Q8 未选）。
- 不动蓝图体系语义——基线进 standards，蓝图照旧汇合现状（need Q7）。
- round 2 候选（本轮不做）：arch-assess、架构方案评审深化、dependency-cruiser 式机械校验下沉。

## 备注

- 输入：need 20261206-cba5（confirmed 2026-12-06，投影聚合单 #354）；round 1 全量覆盖其 9 条 FR（validate 孤儿 FR 规则，spec 0015 先例）；A1/A3 已在实现决策定稿，A2 转 round 2 候选。
- 术语：架构基线 / 架构审查已登记蓝图主册共享术语节（need 定稿时）。
- 参照素材：Matt Pocock 套件架构相关技能（codebase-design / domain-modeling / improve-codebase-architecture / setup-ts-deep-modules）可作写法与形态参考，只参考不依赖（need 范围节拍板）。
- dogfood：集成级以本仓库为对象跑全链——本仓库无架构基线，补写即真交付物（对标 spec 0015 套件自举思路）。
- 探索留痕：AGENTS.md 所记 src/catalog.ts 与 src/ 实物不符（现为 commands/context/kernel/program.ts 结构；技能清单由 verify-pack 按 skills/ 目录实物对账）——本 spec 不动 AGENTS.md，修订留 [trivial] 或后续票。
- arch-design 判据预期不命中：技能边界机械枚举（走查清单 + 模板产物落点 + 文案），无架构权衡；实现中若暴露设计级问题再回 dev-design。

## 修订记录

- 2026-12-06 / 票 20261206-3a6f 实现中修订（无人值守自主修订，dev-spec 留痕）：实现发现治理票验收「pnpm test 全绿（静态锚守护测试与技能清单对账不受影响）」预期与实物冲突——docs/skills.md 标题计数「技能清单（32 个）」、README「32 个技能」与蓝图头部版本行被既有静态守护钉定（`test/unit/mock-tier-static-guard.test.ts` 计数与版本行锚，`test/unit/run-mechanics-gate-discipline.test.ts`、`test/unit/codeup-projection-sync.test.ts` 版本行锚），arch-\* 清单登记（32 → 35）与蓝图升版（v1.50 → v1.51）必命中既有锚。处置按 dual-copy-assets #5/#6 枚举变更与守护断言同批纪律：三测试锚同批更新（计数锚 32 → 35、版本行锚 1.50 → 1.51；docs/skills.md SKILL.md 链接数锚保持 32 = 已实现数——arch-\* 三行暂指蓝图条目不计，实现票落地改指 SKILL.md 后随批升 35），红证（5 处失败：mock-tier 计数两处与版本行一处、run-mechanics 与 codeup-projection-sync 版本行各一处）先观察后收口，证据留票 Progress。本修订不改任何 FR 与验收场景，只修正该预期表述并记录处置；另 README 项目状态行既有「31 已实现、dev-blueprint 建设中」为陈旧表述（dev-blueprint 已随票 20261124-2df8 落盘，skills/ 实测 32 目录全含 SKILL.md），随本票状态行更新一并现状化。附带甄别留痕：本票 worktree 环境默认 PATH node v22.23.5 低于 engines 24.9.0，e2e plugin 套件在该环境红为环境既有（HEAD 基线 stash 对照实证同红），fnm 切 24.22.3 后 92/92 全绿——与本票改动无因果，回归门以 CI/regression-gate 与 node≥24.9 环境为准（config.sh CHECK_TEST 注释同口径）。

- 2026-12-06 / 编排运行修订（无人值守自主处置，dev-spec 留痕）：票 20261206-3a6f 评审与蓝图 v1.51 ⑤ 记录的续接义务（实现票落盘后 docs/skills.md 三行由蓝图条目锚改指三技能 SKILL.md、`test/unit/mock-tier-static-guard.test.ts` SKILL.md 链接数锚 32 → 35）原无承载票——并入票 20261206-05bf（收口票，"全链在位"语义）：三票齐后一批翻转，避免中间态链接计数不齐命中锚红。本修订不改 FR 与验收场景，只给既有记录义务落承载；票面改动面与验收标准由编排会话同批补充。

- 2026-12-06 / 票 20261206-05bf 实现中修订（无人值守自主修订，dev-spec 留痕）：实现发现 arch-review 报告落盘与门禁机械两处冲突——① A3 文件名 `arch-<YYYYMMDD-4hex>-<slug>.md` 的 arch- 首段不在 check.sh 文件名门受理枚举（artifact_name_id 仅受理 `NNNN-` / `YYYYMMDD-4hex-` / 五类知识档谱系前缀），`claim review` 产出 ID 段恒在前、无法直出 arch- 首段形态（实证 `claim review arch-check-probe` → `docs/reviews/20261206-XXXX-arch-check-probe.md`）；② validate 的 review 分支按 dev-review 评审语义设计（标准轴/Spec 轴/汇总三节 + `tickets:` 非空须引用存在工单 + `branch` 必填），架构审查报告（逐模块证据结论、手动随时触发无工单覆盖面、全绿无偏离时 tickets 无从声明）不合身，强行走 validate 在"无偏离"合法场景机械必挂。处置（不改 check.sh——非目标 need Q9 / FR-8 零改动；A3 归置与文件名字面零改动，蓝图/GLOSSARY/METHOD 字面与本处置一致不动）：报告无脚本化机械门（FR-8「审查为 agent 自查口径，无脚本化机械门」即此口径）——`claim review` 仅取 ID 段原子分配（全历史唯一），正文落盘后重命名为 A3 形态 `arch-<ID>-<slug>.md`（ID 段不变，id_hits 撞号检测 glob `*-${id}-*.md` 仍命中、git log grep 历史号兜底不失效）；不跑 validate、frontmatter 不写 `tickets:` 字段（避开 pre-push 评审覆盖误读与 spec 清扫按名下工单引用连带删除）、终态 status 用 `done` 不用 `approved`（approved 是工单评审覆盖判定专用词）。seam ①「产物 validate 通过」核验口径收窄为 ADR（机械 validate 受理面）；分册与报告为自查口径。不改 FR 与验收场景语义，只落机械口径。
