---
id: 20261206-b93a
status: accepted
created: 2026-12-06
---
# 20261206-b93a: ai-infra 目录架构按功能纵切（安装器内部按层横切）与七模块边界清单

## 背景

ADR 20261206-762b 已定主风格为模块化单体，目录架构与模块边界未成文：新文件该落哪、新模块边界怎么判，缺可判依据。本仓既有目录形态（skills 按技能名、src 按 kernel/commands 分层、docs 按产物九类）已稳定运行多轮，但「形态为什么这样、边界怎么判」只散在蓝图与 ADR 20261116-af69（src 三层）里，未汇成一份目录与边界决策。

## 决策

**目录架构 = 仓库级按功能纵切，安装器内部按层横切**（混合，主从写明：纵切为主，横切限于 `bin/`+`src/` 安装器内部且跟随 ADR 20261116-af69 三层）。五候选 × 四维度对照结论：

| 候选 | 判定 | 依据（真实事实） |
|---|---|---|
| 按功能纵切 | **选定（仓库级）** | 技能目录自含（每技能 `SKILL.md` + `references/`，安装器原样拷入）；找资产按技能名找即得；功能内端到端近，e2e 按命令场景直达 |
| 按层横切 | **选定（仅安装器内部）** | `bin/` 装配壳 → `src/commands/` 命令定义 → `src/kernel/` 安装内核十四模块，层结构稳定与领域变化解耦；既有 `test/unit/command-layers.test.ts` 静态守护在位 |
| 六边形 | 放弃 | 安装器是文件操作型工具，端口/适配器抽象收益低；资产类型可替换面已由 `asset-map.ts` 表驱动承载（加行不改流程代码） |
| DDD 分层 | 放弃 | 领域复杂度中（规则多无复杂业务逻辑），战术模式学习成本高于收益，杀鸡牛刀 |
| MVC | 放弃 | 无视图/控制器形态，非 Web 应用 |

**七模块边界清单**（每模块职责 + 三判定依据命中情况；团队边界单人退化均标"假设"）：

| 模块 | 职责 | 变更聚簇 | 数据所有权 |
|---|---|---|---|
| `skills/` | 36 技能正源，流程规则载体 | 命中：一轮 spec 常同批改技能+蓝图+清单 | 命中：技能文本属主；`docs/skills.md` 清单与 `src/kernel/catalog.ts` 编目是派生视图须同步 |
| `bin/`+`src/` | npm 安装器 CLI | 命中：安装器需求同批动 commands+kernel | 命中：`catalog.ts` 拥有技能编目数据、`lockfile.ts` 拥有 `.infra-lock.json` 记账 |
| `scripts/` | 发布面（prepack/postpack/verify-pack/verify-bundle/publish-gate） | 命中：发布流程变更同批 | 命中：tarball 产物清单与对账规则 |
| `test/` | unit+e2e 全量门 | 命中：守护测试与被测源同批改 | 命中：测试自身与 fixture |
| `.sdlc/` | 本仓自宿主门禁（check.sh、config.sh、hooks、trackers 适配器） | 命中：门禁规则变更同批 | 命中：门禁判定逻辑与流程状态机读面 |
| `agents/` | 插件资产两级布局（dsh 宿主） | 命中：插件资产变更同批 | 命中：插件 bundle 清单 |
| `docs/` | 流程产物目录全集（needs / specs / designs / tickets / reviews / acceptance / adr / research / standards / overviews / retros / sessions）+ METHOD | 部分命中：一轮产物按类型各自成簇 | 命中：各产物目录属主唯一（knowledge/process 分层归 ADR 0002） |

可疑模块检查：七模块各命中变更聚簇或数据所有权至少一条，无三依据全不命中的模块。

**新增代码落点判据**：流程规则文本 → `skills/`（先改蓝图再改技能）；安装器行为 → `src/`（子命令加 commands 目录 + program 注册一处，内核能力进 kernel）；门禁规则 → `.sdlc/`（同步守护测试）；发布流程 → `scripts/`。

## 后果

- 正向：与盘上目录形态零迁移成本（决策即现状成文化）；新文件落点可判，评审有据；`skills/` 自含性支撑安装器原样拷入与 verify-pack 对账。
- 负向：仓库级纵切 + 安装器横切的混合形态要求读者先分清两套口径，认知成本高于单一口径——靠基线分册（architecture.md）与蓝图模块地图双入口缓解。
- 对后续实现约束：src 内禁止新建与 commands/kernel 并列的第三类顶层目录（破坏 ADR 20261116-af69 三层）；skills 新增须同步 docs/skills.md、catalog.ts、静态锚三类派生视图（mock-tier-static-guard 先例）。
