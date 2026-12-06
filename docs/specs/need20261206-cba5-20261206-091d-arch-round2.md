---
id: 20261206-091d
status: done
approved: 2026-12-06
done: 2026-12-07
need: 20261206-cba5
round: 2
created: 2026-12-06
---
# arch-* 架构技能族 round 2：arch-assess 现状分析、方案评审模式、依赖机械门与基线残余收口

## 问题陈述

round 1 交付了「走查定架构 → 基线 → 审查防跑偏」链并经全链 dogfood 验收 passed（20261206-bcee），但四类缺口在验收与实跑中显形：

1. **既有库无现状分析入口**：面对一个已存在（非新起）的代码库，arch-design 入口亮牌拒绝（适用性三支之一「既有库现状分析 → round 2 arch-assess」），架构负责人没有机械化的现状结构盘点——模块清单、依赖方向实录、与基线的偏离预检都靠手翻。
2. **架构方案文档无独立评审口径**：方案文档（含架构章节的设计产物、独立架构方案）既不是工单 diff（dev-review 管）、也不是实施偏离（arch-review 现有审计模式管），其与基线的一致性、关键决策覆盖完整性无人查。
3. **依赖方向纪律只有 agent 自查兜底**（need FR-8 / A2 预登记 round 2 评估）：round 1 实跑暴露措辞类漂移的真实风险——基线规则③后半「test 禁直摸 kernel 私有模块」与仓库 14 处 1:1 模块白盒单测（各自导入对应模块公共导出，样例 `test/unit/asset-map.test.ts:12`）冲突（验收偏离 D1），无机械门时此类措辞与实态的偏差只能靠审查agent临场判读。
4. **round 1 验收残余三项**（20261206-bcee 瑕疵留痕）：D1 措辞冲突待精确化；基线 catalog.ts「静态派生视图」措辞与运行时动态枚举（`src/kernel/catalog.ts` readdir 编目）不符；基线「docs 九类流程产物」枚举未含盘上 overviews/retros/sessions 三目录。

## 方案

四块交付，治理先行（先改文档再改技能）：

- **arch-assess 第四技能**：既有代码库架构现状分析——扫描模块清单、目录簇、依赖方向实录，产出现状报告落 docs/reviews/（`arch-<ID>-<slug>.md` A3 形态复用，标注 assess 模式）；有基线时逐模块对照出偏离预检清单，无基线时报告作为 arch-design 走查的素材底稿。写法参照 Matt Pocock 套件 improve-codebase-architecture（只参考不依赖，round 1 同口径）。
- **arch-review 方案评审模式**：审查对象从单一「实施偏离审计」扩为两态——实施偏离审计（round 1 行为不变）+ **方案评审**（新增：输入为架构方案文档，走查清单 = 与基线一致性 / 关键决策覆盖完整性 / 依赖方向符合性 / 基线反例核验，结论逐条落模块与证据同款）；报告 frontmatter 增审查对象态标注。深化走蓝图条目先行。
- **依赖方向机械门（FR-8 round 2 评估交付）**：先做规则③精确化（公共导出直测放行 / 私有内部直摸禁止的 grep 可判定口径），后按判据落地机械门——判据过则注册门禁（config.sh 检查命令清单 `CHECK_*` 机制，零 check.sh 结构改动、config.sh 为单份生成资产无双份同步面），判据不过则评估结论留档、脚本降为 arch-review 自查指引（references 分册），不入门禁。dependency-cruiser 外部工具 vs 自研 grep 门按探针实证判据定（外部协作者 API 一手探针纪律）。
- **基线残余收口**：三项瑕疵一次修订——D1 规则③精确化措辞（方案块第三项的前置）、catalog 动态枚举措辞、docs 枚举补 overviews/retros/sessions；走 arch-baseline 修订路径（在盘基线的修订 = 用户显式指定方向 + 本技能定稿；round 2 开启确认即显式指定承载），ADR 762b（依赖规则出处）同批修订，修订后 arch-review 复审 test 模块转跟随。

## 用户故事

- 作为接手既有项目的架构负责人，我想跑一次 arch-assess 拿到模块清单与依赖方向实录，以便不读全部代码也能说清现状结构。
- 作为架构负责人，我想让 arch-assess 在有基线时逐模块对照出偏离预检，以便现状偏离在进走查或审查前就可见。
- 作为写过架构方案的负责人，我想让 arch-review 以方案评审模式对照基线审方案文档，方案与基线的一致性缺口逐条带证据，以便方案定稿前兜住漂移。
- 作为架构负责人，我想让依赖方向规则有一条 grep 可判定的机械门，以便措辞与实态的漂移在门禁红绿间暴露而非靠临场判读。
- 作为验收代理（dev-accept），我想让精确化后的基线规则不再与既有单测形态互斥，以便走查轴对照不再产出措辞类假偏离。

## 实现决策

- **治理先行票（全部 FR 的前置）**：蓝图（设计真相源）先落——§11 新增 arch-assess 条目（触发/输入/出口/禁止事项 + 与 arch-design、arch-review 划界）；§11.29 arch-review 条目深化两态审查对象；§7 家族计数 arch-* 3→4、§10.1 清单 35→36 加行、§10.2 台账加批、机械门落册判定行；docs/skills.md 加第四行、README/蓝图册/maintainer-guide 计数 35→36 同批（round 1 枚举同批纪律先例）；GLOSSARY/METHOD 双份随枚举面实际变化同步；静态锚（SKILL.md 链接数与标题计数）随实现票同批翻转。三技能既有文本零改动（方案评审模式深化票除外）。
- **arch-assess（同构骨架七段 + 扫描纪律）**：输入 = 仓库根（或用户指定目录）；扫描口径 = dev-plan 改动面同款（目录或模块名），模块清单从目录簇与入口归属实录（项目蓝图册在盘时装载对照，模块地图失配即偏离预检行）；依赖方向实录 = import/调用关系逐簇列举，证据给 `文件:行`；有基线 → 逐模块三态结论（跟随 / 偏离 / 基线未覆盖）；无基线 → 报告注明「无基线对照」，明示可作 arch-design 走查素材；报告落 docs/reviews/ A3 形态（取号 + 重命名承载同 round 1 arch-review 先例），frontmatter 无 `tickets:` 字段、终态 done（机械门收窄口径同款）；中断纪律同构（停前 draft 落盘）；description 划界三支（功能级技术方案 → dev-design；方案文档评审 → arch-review 方案模式；实施偏离审计 → arch-review 审计模式）。
- **arch-review 两态审查对象**：入口增加对象判定（实施偏离审计 = 默认态，行为与 round 1 逐字不变；方案评审 = 输入为方案文档时进入）；方案模式走查清单四题（基线一致性 / 关键决策覆盖完整性 / 依赖方向符合性 / 基线反例核验），逐条结论落模块与证据三要素同款；报告 frontmatter 增 `mode: audit|plan`（audit 缺省兼容 round 1 报告形态），偏离项开 dev-fix 票同款；无基线亮牌两模式同款。
- **依赖机械门（评估 + 判据化落地）**：
  - 前置：规则③精确化措辞进基线（见基线收口块）后，违规形态机械可判定。
  - 形态判据（按序评估，实现票探针实证后落结论）：① 自研 grep 门——规则精确化成 grep 表达式，对仓库全量跑一次零误报（14 处直测全放行、构造违规 fixture 报红）→ 注册 config.sh `CHECK_*` 门禁；② dependency-cruiser 外部工具——仅当 ① 表达力不足（规则含 grep 不可表达的结构性约束，如跨目录禁依赖矩阵）时探针实证后引入，引入即 devDependency + 探针记录留痕（first-party-api-probing 纪律）；③ ①② 均判不过 → 不入门禁，脚本与口径落 arch-review references 自查指引，评估结论进蓝图条目。
  - 门禁化纪律：CHECK_* 注册值与 config.sh 既有行形态对齐；机械门红 = 依赖违规清单（文件 + 违反条款）；红绿循环留痕；config.sh 为单份生成资产，无双份同步面（核对以 `ls skills/setup-workspace/assets/` 实测为准——assets 无 config.sh，round 1 探索已证）。
- **基线残余收口（一次修订三处 + 同批 ADR）**：D1 规则③后半精确化——「模块公共导出被 unit 测试导入属放行；导入模块私有（未导出）内部为违规」，措辞落到 grep 可判定；catalog 措辞改「运行时动态编目（目录扫描派生）」；docs 枚举补全为实际盘上目录全集。修订路径 = arch-baseline 在盘基线修订（用户显式指定 + 本技能定稿，同名分册不覆盖纪律不适用于已存在册的修订态）；ADR 762b 依赖规则条目同批；修订后 arch-review 审计模式复审 test 模块，结论转跟随。
- **分轮承接**：need D2 乙三候选全部进本轮；round 1 验收残余四条全部进本轮（D1 + 两瑕疵 + 机械门评估）。无新增待定稿决策项（机械门形态判据已在实现决策定稿，探针实证归实现票）。

## 测试决策

- seam ①：arch-assess dogfood（以本仓库为对象）——报告落盘、七模块实录与基线对照（round 1 基线在盘，零新偏离或如实列偏离）、A3 形态与自查三条可核；逐产物核验：报告出现、模块清单与 `ls src/kernel/` 实录一致、证据行 `文件:行` 可点开。
- seam ②：arch-review 方案评审模式演练——对 ADR 762b 或基线分册走一次方案评审，四题清单逐条结论、mode 标注、报告形态可核。
- seam ③：机械门红绿循环——精确化口径下全量现测零误报（14 处直测放行）；构造一处私有直摸 fixture 报红；修复转绿；门禁注册后 `check.sh all` 全绿。
- seam ④：基线修订一致性——三处修订后基线六项最低内容集仍齐、ADR 762b 同批一致、arch-review 复审 test 模块转跟随。
- seam ⑤：枚举同批——蓝图/README/蓝图册/maintainer-guide/docs/skills.md 计数 35→36 grep 实测互斥消除；静态锚翻转红绿循环。
- 既有先例：spec 20261206-3707 全链演练 seam、验收 dogfood 先例、枚举同批先例（3a6f 修订记录）。

## 验收场景

- [FR-1 | 工单级] Given 既有代码库（新起走查无入口），When 跑 arch-assess，Then 扫描报告落 docs/reviews/ A3 形态、模块清单/依赖方向实录逐条带 `文件:行` 证据、description 划界三支齐（FR-9 同批核）。
- [FR-1 | 工单级] Given arch-assess description，When 检查划界，Then 功能级技术方案 → 指路 dev-design、方案文档评审 → 指路 arch-review 方案模式、实施偏离审计 → 指路 arch-review 审计模式。
- [FR-4 | 工单级] Given 基线存在，When arch-assess 扫描完成，Then 逐模块三态结论（跟随/偏离/基线未覆盖）齐；Given 无基线，Then 报告注明「无基线对照」并明示可作 arch-design 走查素材。
- [FR-5 | 工单级] Given 方案文档输入，When arch-review 进入方案评审模式，Then 走查四题逐条结论落模块与证据、报告 `mode: plan` 标注、偏离项开 dev-fix 票；Given 实施审计输入（默认态），Then 行为与 round 1 逐字不变（回归）。
- [FR-8 | 工单级] Given 规则③精确化措辞在基线，When 机械门评估按判据执行，Then 判据三支结论落实现票留痕（自研门注册 / 外部工具引入 / 不入门禁降级自查指引），落哪支均有探针或全量实测证据。
- [FR-8 | 工单级] Given 机械门已注册（判据①过），When 构造私有直摸 fixture，Then 门红并报文件与违反条款；修复后门绿；Given 判据①不过，Then 无门禁注册、config.sh 零改动（回归核验）。
- [FR-3 | 工单级] Given round 1 验收残余三瑕疵，When 走 arch-baseline 修订路径，Then 三处一次修订、六项最低内容集仍齐、ADR 762b 同批一致、CODING_STANDARDS 索引行不变（分册在册修订非新建）。
- [FR-4 | 工单级] Given 基线修订完成，When arch-review 审计模式复审 test 模块，Then D1 偏离转跟随（或新口径下如实列禁例）。
- [FR-6 | 工单级] Given 精确化后基线，When dev-accept 走查轴对照核销，Then 不再产出 D1 类措辞假偏离（走查轴条款行为回归核验）。
- [FR-2 | 工单级] Given 本轮架构决策（机械门形态选型、评审模式边界），When 定稿，Then 有架构分量者落 ADR（accepted）或在既有 762b/b93a 同批修订，基线 ADR 索引同步。
- [FR-7 | 工单级] Given arch-assess 扫描未完成（模块清单或缺依赖实录或缺对照结论），When 尝试出口，Then 拦停补齐后才准出口（出口门禁同构）。
- [FR-9 | 工单级] Given 四技能 description（arch-design/baseline/review/assess），When 检查划界，Then 功能级 → dev-design、项目级架构 → arch-*、方案评审与实施审计在 arch-review 两态内消歧，四技能互指无环路。
- [FR-1/4/5 | 集成级 | 人工：跨技能全链演练须真实会话实操走查（round 1 同口径）] Given 本轮实现完成，When 以本仓库为对象跑 arch-assess → 基线对照 → arch-review 方案模式（对基线分册）全链，Then 逐产物落盘可核，need 成功标准三条回归核销（审查结论逐条落模块与证据 / 架构决策全有 ADR / 固定走查清单可用）。

## 非目标

- 不重写 round 1 三技能骨架与走查清单（arch-review 仅增方案模式、其余零改动）。
- 不做架构风格级重构建议（assess 只盘点实录，不给重构方案——重构归 dev-design 链）。
- 不引入 dependency-cruiser 之外的新外部工具；判据①过则不引任何外部依赖。
- 不改 check.sh 结构与 hooks 资产（机械门走 config.sh 检查命令清单注册；check.sh 双份资产零改动——若实现中证明必须动 check.sh，按 dev-spec 纪律回本 spec 修订留痕）。
- 不动 dev-accept 走查轴条款文本（精确化后行为回归核验即可）；不接 dev-spec 出口、dev-implement 点位。

## 备注

- 输入：need 20261206-cba5 round 2（D2 乙三候选 + round 1 验收 20261206-bcee 残余四条）；范围 = fulfilled 门用户显式确认（2026-12-06）。
- 探索留痕：14 处直测 = kernel 十四模块 1:1 白盒单测（`grep -rln "src/kernel" test/unit/*.ts | wc -l` = 14，逐文件导入对应模块公共导出）；config.sh 不在 skills/setup-workspace/assets/ 双份清单（`ls assets/` 实测：AGENTS/GLOSSARY/METHOD/check.sh/hooks/standards/trackers）；kernel 现有十四模块清单在册。
- D1 处置链：验收偏离 D1 → fix 票 20261206-2066（随 round 1 清扫收口）→ need「round 1 收口折回」节 → 本 spec 基线收口块承接；arch-review 报告 arch-20261206-06d2 收口注记与本 spec 呼应。
- 参照素材：improve-codebase-architecture（扫描报告形态）、setup-ts-deep-modules（dependency-cruiser 参照）、round 1 三技能（同构骨架与机械门收窄口径）——只参考不依赖。
- 基线修订授权链：need 折回节（round 1）→ fulfilled 门开 round 2 显式确认 → 本 spec 基线收口块 = arch-baseline 修订的显式指定载体。
