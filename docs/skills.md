# 技能清单（42 个）

本清单与仓库 [skills/](../skills/) 目录人工同步（改技能时自查，当前无机器门禁守护清单本身）；42 个已实现技能随 npm 包 `@hankchen/infra` 原样分发。

**总控与初始化**

| 技能 | 职责 |
|---|---|
| [sdlc](../skills/sdlc/SKILL.md) | 流程总控（只读）：盘点现状、报告被哪个门禁挡住；next 模式自动推进到下一个决策点 |
| [setup-workspace](../skills/setup-workspace/SKILL.md) | 交互式初始化/升级工作区：生成门禁脚本与配置、装 git hooks，幂等可重跑 |
| [setup-reconstruct](../skills/setup-reconstruct/SKILL.md) | 存量项目知识逆向扫描：分轮只读读码，产出带 文件:行 证据与扫描基线的套件形态沉淀物，确认后落盘，重跑即增量对齐（按需服务，手动触发） |
| [setup-migrate](../skills/setup-migrate/SKILL.md) | 存量项目套件迁移：识别 matt / superpower 安装痕迹，外来产物逐件翻译映射、tracker issue 关闭、生命周期技能处置，两态接入本套件门禁，对账清单逐件留痕（按需服务，手动触发） |

**脊柱（一次变更的必经门禁线）**

| 技能 | 职责 |
|---|---|
| [dev-clarify](../skills/dev-clarify/SKILL.md) | 想法 → need：方法论亮牌路由 + 校准阶梯，原型调研就地联动 design-ui 出高保真原型、定稿留档 assets，开放问题三路归置清零 |
| [dev-spec](../skills/dev-spec/SKILL.md) | need/对话 → spec：固定模板，验收场景带 FR 追溯（孤儿报错），round 1 圈风险最大的最小范围 |
| [dev-plan](../skills/dev-plan/SKILL.md) | spec → 工票：tracer-bullet 垂直切片，`blocked-by` 阻塞边 |
| [dev-overview](../skills/dev-overview/SKILL.md) | 开工前方案讲述：need/spec/design 与名下工票合成四段讲述一次给全（结论先行开场 / 旅程轴分端 / 样张段落 / 末尾收口）、问题清单拍板归置缝隙，留痕降级（frontmatter + 拍板记录 + 归置记录，讲述正文不落盘）；样张 UI 分支按保真三档制出样（assets 存在即引用 / 判档联动生成 / 预览级回退兜底）讲述交付后集中打开；名下票 ≥2 的 spec 须 reviewed 留痕才准开工（单票豁免） |
| [dev-implement](../skills/dev-implement/SKILL.md) | 按票实现：入口校验状态与依赖（fix 票默认建隔离现场 + 物化过门，豁免/重入分叉），出口跑全量检查 |
| [dev-review](../skills/dev-review/SKILL.md) | 三轴评审：标准轴（写得对不对）+ Spec 轴（做的是不是要的）+ 安全轴（是否引入安全缺陷），三轴阻断清零才放行 |
| [dev-ship](../skills/dev-ship/SKILL.md) | 交付：合并候选验收前置（调 dev-accept，passed 才卡合并门，rejected 指路 dev-fix）、PR 三节模板（Summary / Evidence / Merge Danger）、合并、工票 done、passed 收口序列承载、fix 票合并后清现场三步（报告回主工作区 → 票 done → 清现场） |
| [dev-accept](../skills/dev-accept/SKILL.md) | 集成验收：两轴（使用方走查 + 安全组合走查）逐条运行集成级场景、核销 FR 与业务成功标准、出具组合安全结论，need 终态 fulfilled |

**编排与循环**

| 技能 | 职责 |
|---|---|
| [dev-execute](../skills/dev-execute/SKILL.md) | 整 spec 编排运行：依赖序 worktree 并行实现、逐票评审、一次合并收口 |
| [dev-quick-implement](../skills/dev-quick-implement/SKILL.md) | 快通道（spec 20261111-1dcd 交付，规格见蓝图 §11.24）：一句话小改动三道门判过即自动补齐三件套，恰 2 次交互交付到合并；准入判定逐门留痕进自产 spec「## 备注」，dev-retro 可审计 |
| [dev-fix](../skills/dev-fix/SKILL.md) | 缺陷分诊定级 → 开 fix 工票 → 送入实现链 |
| [dev-retro](../skills/dev-retro/SKILL.md) | 复盘：机械审计豁免与绕过信号，沉淀流程改进 |

**按需服务（不进自动串联链，手动触发）**

| 技能 | 职责 |
|---|---|
| [dev-design](../skills/dev-design/SKILL.md) | 共同设计动线（spec 20261209-4ad3，规格见蓝图 §11.12）：定视图亮牌（按 need 场景从候选视图池增删确认，确认后才画）→ 概念层分批拍板 → 画所选视图 → 走查当场问 → 当场呈现 → 终确认；分析形态 confirmed need 经信号清单亮牌点名，走查批准置 analyzed 指路 dev-spec；方案形态 approved spec → 模块划分 / seam 清单固定、数据流 / ADR 索引可点名裁剪，批准置 approved 指路 dev-plan；design 为可选产物 |
| [dev-research](../skills/dev-research/SKILL.md) | 技术调研 → 带一手来源引用的调研报告 |
| [dev-release](../skills/dev-release/SKILL.md) | 语义化版本 + CHANGELOG + 发布检查单（tag 与推送是单向门，必须问人） |
| [dev-docs](../skills/dev-docs/SKILL.md) | 面向人的文档维护：每条行为断言先核验后落笔 |
| [dev-blueprint](../skills/dev-blueprint/SKILL.md) | 项目蓝图维护（docs/blueprints/ 蓝图集：项目主册 + 入口层 + 全局册 + 模块册，判定拍板为多入口时每入口一个子目录，spec 20261124-6c73 / 20261124-7e10，规格见蓝图 §11.25）：立骨架（主册七段 + 入口判定拍板）/ 存量汇合 / 轮次回写（含待回写漂移标记行区消解留痕）/ 拆册与对账 / 按入口装载三支——项目设计真相源，理解入口 + 施工依据（按需服务，用户手动 + dev-design / setup-reconstruct 联动亮牌） |

**界面设计（design-\* 套件）**

「场景约束 → 基线 → 设计 → 述标」链，随 spec 0015 交付：

| 技能 | 职责 |
|---|---|
| [design-brief](../skills/design-brief/SKILL.md) | 使用者角色 → 书面设计约束（信息优先级 / 密度 / 关键操作路径），链起点 |
| [design-baseline](../skills/design-baseline/SKILL.md) | 建立 / 读取项目设计语言基线（docs/standards/ 按平台分册 + 标准索引登记） |
| [design-ui](../skills/design-ui/SKILL.md) | 约束与基线下的多平台布局视觉决策：原型档位判定（高保真级首选——同款依赖同源样式；预览级回退）、四态完备、Web 必含移动端适配决策、硬指标自查 |
| [design-deliver](../skills/design-deliver/SKILL.md) | 述标交付：design 产物「界面设计」节四小节 + 预览级原型落需求文件夹 assets/，approved 门即述标评审门；被 dev-overview 联动时只做样张复述（设计理念与使用方法，不建改 design 产物） |

**架构治理（arch-\* 套件）**

「走查定架构 → 基线 → 审查防跑偏」链——arch-\* 管项目级架构（跨工单、跟着基线走），功能级技术方案 → dev-design；round 1 三技能随 spec 20261206-3707 交付（规格见蓝图 §11.27–§11.29），arch-assess 随 spec 20261206-091d round 2 交付（规格见蓝图 §11.30）：

| 技能 | 职责 |
|---|---|
| [arch-design](../skills/arch-design/SKILL.md) | 固定走查清单四题（风格选型 / 目录架构 / 模块边界 / 依赖方向）引导产出架构决策：决策逐条落 ADR，基线草案交 arch-baseline；有基线先读再走查、偏离逐条声明理由（规格见蓝图 §11.27） |
| [arch-baseline](../skills/arch-baseline/SKILL.md) | 架构基线分册（docs/standards/architecture.md 单册 + CODING_STANDARDS.md 索引登记）建立 / 读入 / 跟随，同名分册不覆盖（规格见蓝图 §11.28） |
| [arch-review](../skills/arch-review/SKILL.md) | 实施期对照架构基线审查（审计态，缺省）+ 架构方案文档评审（方案态，四题走查；报告 frontmatter 标注 `mode: audit\|plan`，audit 缺省兼容）：报告落顶层横切目录 docs/arch/（arch- 前缀形态、无 need 谱系独立审查档），结论逐条落模块与证据，偏离项开 dev-fix 票两模式同款；手动随时触发（规格见蓝图 §11.29） |
| [arch-assess](../skills/arch-assess/SKILL.md) | 既有代码库架构现状分析：扫描模块清单与依赖方向实录（证据给 文件:行），有基线逐模块对照出偏离预检清单，报告落顶层横切目录 docs/arch/（arch- 前缀形态、无 need 谱系独立审查档，assess 模式）；手动随时触发（规格见蓝图 §11.30） |

**测试（test-\* 套件）**

面向目标项目测试人员的独立测试技能族：测试人员独立管理、手动触发，与 dev-\* 链零串联（提测验收门与 dev-accept 的消费方视角验收互为独立新门）；测试产物落目标项目 docs/test/ 与 test/smoke/。六技能随 spec 20261212-f428 round 1 全部交付（2026-12-13，行指向 SKILL.md）。

| 技能 | 职责 |
|---|---|
| [test-env](../skills/test-env/SKILL.md) | 环境档案分档建档与维护：非敏感段（背景 / 地址 / 角色 / 业务规则要点）存共享后端（TestHub「环境档案」目录）、敏感段（操作端账号）存本地 gitignore 文件以 `${键名}` 引用，缺键即停；无 TestHub 全本地兜底（规格见蓝图 §11.31） |
| [test-case-gen](../skills/test-case-gen/SKILL.md) | 需求材料（need 文档引用或手动描述）+ 环境档案 → 六类别覆盖用例草稿（本地不落云）→ 人工补充 → 审核留痕落库（TC 编号递增、介质与覆盖类别标签；store.md 正本）（规格见蓝图 §11.32） |
| [test-accept](../skills/test-accept/SKILL.md) | 提测零人工验收：逐用例真实操作取证、三态判定（PASS / FAILURE / 环境阻塞单列）、TestHub 测试计划承载轮次、报告落 docs/test/reports/ 自证、重验两态（规格见蓝图 §11.33） |
| [test-smoke](../skills/test-smoke/SKILL.md) | 稳定用例（连续 2 轮 PASS）→ 双介质冒烟脚本转化（Web playwright / 小程序 automator，头注 TC 对号、自足可 CI 直跑）+ 独立冒烟执行（规格见蓝图 §11.34） |
| [test-regress](../skills/test-regress/SKILL.md) | 双重回归执行器：新需求用例验收 + 存量冒烟脚本同跑、双来源聚合汇总报告、重验两态（规格见蓝图 §11.35） |
| [test-triage](../skills/test-triage/SKILL.md) | 归因三分：真缺陷 → tracker 缺陷单（台账幂等）/ 脚本问题 → 修脚本不自动提交 / 环境 / 数据类 → 处置建议（规格见蓝图 §11.36） |

**参考层（内部参考，被流程技能装载，不独立调用）**

[ref-writing](../skills/ref-writing/SKILL.md)、[ref-implementation](../skills/ref-implementation/SKILL.md)、[ref-review](../skills/ref-review/SKILL.md)、[ref-testing](../skills/ref-testing/SKILL.md)、[ref-git-commit](../skills/ref-git-commit/SKILL.md)、[ref-refactoring-ui](../skills/ref-refactoring-ui/SKILL.md)、[ref-b-side-design](../skills/ref-b-side-design/SKILL.md)——分别定义「什么是好」的文档、实现、评审、测试、提交信息、界面视觉设计与 B 端体验设计。
