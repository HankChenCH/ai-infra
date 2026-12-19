# 项目架构基线（ai-infra）

## 适用范围

本册约束本仓库（ai-infra：门禁式 SDLC 技能套件 + npm 安装器）的源码结构与模块依赖；对安装器装进的目标项目不生效（目标项目按 arch-design 自行走查定架构）。实施期 arch-review 与 dev-accept 以本册为对照物；arch-design 新一轮走查先读本册。

## 架构风格决策摘要

主风格 = **模块化单体**：单进程 node CLI（`bin/infra.ts` 入口）+ 严格模块边界，整包随 npm 分发。放弃微服务（团队 1 人无运维面）、放弃事件驱动（无消息基础设施）、管道降为安装流程内部机制（`asset-map.ts` 表驱动步骤串行）、分层吸收为单体内部组织方式（装配壳 → 命令定义 → 安装内核，ADR 20261116-af69）。目录架构 = **仓库级按功能纵切**（skills / scripts / .sdlc / docs / agents 各自功能内聚自含），**安装器内部按层横切**（ADR 20261116-af69 三层）。论证细节指回 ADR 20261206-762b 与 ADR 20261206-b93a。

## 分层与依赖方向规则

1. **依赖单向不成环**：`scripts/`、`test/` → `src/`、`bin/`；`src/` 把 `skills/`、`agents/` 当数据资产消费（文件拷贝，非 import）；`skills/`、`.sdlc/`、`agents/` 零代码依赖。判环：顺 import 箭头走回出发点即环。
2. **接口归属唯一派发面**：安装器对外唯一接口 = `bin/infra.ts` CLI 命令面（npm bin）；包内 `src/kernel/` 十四模块仅供 `src/commands/` 调用，接口与实现同文件但不出包。
3. **禁止反向依赖与跳层**：`kernel/` 禁 import `commands/` 或 `program.ts`（ADR 20261116-af69 已钉，`test/unit/command-layers.test.ts` 静态守护）；`test/` 走公开面断言——模块公共导出被 unit 测试导入属放行（`src/kernel/` 十四模块中 13 个各具专属 1:1 unit 白盒单测、readiness 经 plugin-install / command-layers 单测顺带 import，均此形态），导入模块私有（未导出）内部为违规。`grep` 可判定：unit 测试对 kernel 模块的 `import` 行须指向模块入口文件且仅消费其 `export` 声明符号——绕入口路径取内部、消费非导出符号即违规；直拷内部实现不经 `import` 行，同样违规；agents 插件模块动态 URL import 例外（蓝图已载）。

以上逐条指回 ADR 20261206-762b「依赖方向三规则」。

## 目录结构约定

- 流程规则文本 → `skills/<技能名>/`（SKILL.md + references/ 自含；先改蓝图再改技能）。
- 安装器行为 → `bin/` + `src/`：子命令加 `src/commands/<命令>/` + `program.ts` 注册一处；内核能力进 `src/kernel/`（十四模块）；禁新建与 commands/kernel 并列的第三类顶层目录。
- 门禁规则 → `.sdlc/`（check.sh / config.sh / hooks / trackers 适配器 / dep-gate.sh 依赖机械门脚本），规则变更与守护测试同批。
- 发布流程 → `scripts/`（prepack / postpack / verify-pack / verify-bundle / publish-gate）。
- 流程产物 → `docs/` 流程产物目录全集（needs / specs / designs / tickets / reviews / acceptance / adr / research / standards / overviews / retros / sessions）+ `docs/blueprints/` 蓝图册。
- 插件资产 → `agents/<host>/plugins/` 两级布局。

## 模块边界清单

| 模块 | 职责 | 数据所有权 |
|---|---|---|
| `skills/` | 42 技能正源，流程规则载体 | 技能文本属主；`docs/skills.md` 静态清单派生视图须同步；`src/kernel/catalog.ts` 运行时动态编目（目录扫描派生），不在静态同步面 |
| `bin/`+`src/` | npm 安装器 CLI | `catalog.ts` 拥有技能编目、`lockfile.ts` 拥有 `.infra-lock.json` |
| `scripts/` | 发布面五脚本 | tarball 产物清单与对账规则 |
| `test/` | unit+e2e 全量门 | 测试自身与 fixture |
| `.sdlc/` | 本仓自宿主门禁 | 门禁判定逻辑与流程状态机读面 |
| `agents/` | 插件资产两级布局（dsh 宿主） | 插件 bundle 清单 |
| `docs/` | 流程产物目录全集 + METHOD | 各产物目录属主唯一（knowledge/process 分层归 ADR 20261219-76b1，承接 superseded 的 ADR 0002） |

三判定依据命中详情指回 ADR 20261206-b93a 边界清单表。

## ADR 索引

- [20261206-762b](../adr/20261206-762b-arch-style-modular-monolith.md) —— 主风格模块化单体 + 依赖方向三规则（五候选四维度对照论证）。
- [20261206-b93a](../adr/20261206-b93a-arch-directory-boundaries.md) —— 目录架构纵切+横切混合与七模块边界清单（三判定依据逐模块命中）。
- [20261116-af69](../adr/20261116-af69-infra-src-command-layering.md) —— src 三层分层与子命令扩展口径（本基线跟随，不取代）。
- [0002](../adr/0002-process-tier-gitignore-distill.md) —— 过程档 gitignore 化 + 蒸馏清扫（docs/ knowledge/process 分层的论证底稿；status: superseded，归置裁决由 20261219-76b1 承接）。
- [20261219-76b1](../adr/20261219-76b1-accept-report-retention-tiering.md) —— 验收报告升格验收留存档：acceptance 移出过程档、收口后留盘（清扫面收窄为 tickets / overviews / reviews）。

## 反例

- `skills/*.md` 出现对 `src/` 的代码 import（资产反向依赖代码）。
- `src/` import `scripts/` 发布逻辑（发布面反向）。
- `kernel/` 模块 import `commands/` 或 `program.ts`（反向依赖）。
- `test/` 绕过 CLI 与公开导出直拷 kernel 内部实现（跳层；agents 插件模块动态 URL import 例外）。
- `src/` 内新建与 `commands/`、`kernel/` 并列的第三类顶层目录（破坏三层）。
- 新增技能只落 `skills/` 不同步 `docs/skills.md` / 静态锚（双态漂移；`catalog.ts` 运行时动态编目不在同步面）。

## 假设

- 团队/工作边界判定依据在本仓退化为"单人 + 多会话 AI 协作"，模块切缝未对齐真人分工——标"假设"，未来团队扩张时须重走题③。
