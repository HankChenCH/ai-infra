---
id: 20261206-762b
status: accepted
created: 2026-12-06
---
# 20261206-762b: ai-infra 架构风格定为模块化单体，依赖方向三规则随之落定

## 背景

ai-infra 是「门禁式 SDLC 技能套件 + npm 安装器」的工具仓：`skills/` 35 技能正源（纯 markdown）、`bin/`+`src/` TypeScript ESM 零构建 CLI（`node` 直跑 .ts）、`scripts/` 发布面、`test/` node:test 门、`.sdlc/` 门禁脚本。新起项目定架构须走 arch-design 固定走查清单四题（本仓库自宿主，走查以本仓真实架构为素材，验收 20261206 报告承载）。不决策的代价：安装器随子命令增多可能腐化（ADR 20261116-af69 背景原话），技能资产与代码资产边界无成文规则，新模块落哪里、谁依赖谁凭临场判断。

## 决策

**主风格 = 模块化单体**：单进程 node CLI + 严格模块边界（skills / src / scripts / .sdlc / test / agents / docs 七模块，边界清单见 ADR 20261206-b93a）。五候选 × 四维度对照结论：

| 候选 | 判定 | 依据（真实事实） |
|---|---|---|
| 模块化单体 | **选定** | 单人维护无运维预算，单进程 CLI 整包随 npm 分发，模块边界靠纪律与静态守护测试（`test/unit/command-layers.test.ts`）维持 |
| 分层 | 吸收为单体内部组织方式 | 调用栈按职责分层（bin 装配壳 → commands 命令定义 → kernel 内核），与 ADR 20261116-af69 三层一致，不单独立风格 |
| 管道 | 放弃为主风格，降为安装流程内部机制 | 安装流程（扫描资产 → 拷贝/软链 → 对账 → 锁文件记账）确是步骤串行，但 `asset-map.ts` 表驱动已承载该形态，不足以定义整体风格 |
| 微服务 | 放弃 | 团队 1 人无专职运维，治理/监控/流水线运维面不存在；无独立部署伸缩诉求 |
| 事件驱动 | 放弃 | 无消息基础设施，组件间是函数调用与文件读写，无生产者/消费者解耦需求 |

**依赖方向三规则**（与风格配套的分层决策，逐条可判）：

1. **依赖单向不成环**：模块依赖图无环——`scripts/`、`test/` → `src/`、`bin/`；`src/` 把 `skills/`、`agents/` 当数据资产消费（文件拷贝，非 import）；`skills/`、`.sdlc/`、`agents/` 零代码依赖。判环方法：顺 import 箭头走回出发点即环。
2. **接口归属消费方或唯一派发面**：安装器对外的唯一接口 = `bin/infra.ts` CLI 命令面（npm bin 派发）；包内 `kernel/` 十四模块仅供 `commands/` 调用，接口与实现同文件但不出包。
3. **禁止反向依赖与跳层**：`kernel/` 禁 import `commands/` 或 `program.ts`（反向，ADR 20261116-af69 已钉、`test/unit/command-layers.test.ts` 静态守护）；`test/` 走公开面断言——模块公共导出被 unit 测试导入属放行；导入模块私有（未导出）内部为违规（跳层；`grep` 可判定，执行口径以基线分册为权威）；agents 插件模块动态 URL import 例外（蓝图已载）。

**反例**（可判）：`skills/*.md` 出现对 `src/` 的代码 import（资产反向依赖代码）；`src/` import `scripts/` 发布逻辑（发布面反向）；`kernel/` 模块 import `commands/`（反向）；`test/` 绕过 CLI 与公开导出直拷 kernel 内部实现（跳层）。

偏离本决策（引入服务拆分、消息总线、skills 反向挂代码）须走 arch-design 新一轮走查并逐条声明弃本 ADR 哪条。

## 后果

- 正向：新代码落点有判据（模块边界清单 + 依赖规则），安装器腐化风险由既有静态守护延续兜底；技能资产保持零构建纯 markdown，发布对账（verify-pack 清单相等）结构性成立。
- 负向：round 1 无依赖方向机械校验（need 20261206-cba5 Q9 拍板 agent 自查），环与反向靠审查兜底——dependency-cruiser 式机械校验留 round 2 评估。
- 对后续实现约束：新增子命令按 ADR 20261116-af69 口径（加 `src/commands/<命令>/` + `program.ts` 注册一处）；新增技能按 skills/ 自含目录；跨模块复用先看依赖方向规则再动手。
