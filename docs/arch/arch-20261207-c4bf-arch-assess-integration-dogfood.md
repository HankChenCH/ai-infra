---
id: 20261207-c4bf
status: done
mode: assess
created: 2026-12-07
branch: run/20261206-091d
baseline: docs/standards/architecture.md
---
# 20261207-c4bf：本仓库（run/20261206-091d 合并候选）架构现状扫描与基线三态对照

扫描对象 = 本运行 worktree（分支 run/20261206-091d，git 状态干净）；基线在盘已逐节读入；项目蓝图册（docs/blueprints/README.md 主册）在盘已装载对照。口径 = dev-plan 改动面同款（目录或模块名）。全程只读，未改任何代码与配置（本报告自身为流程产物落盘除外）。

## 模块清单

| # | 模块 | 目录簇证据（`路径` 原样） | 入口归属 |
|---|---|---|---|
| 1 | 安装器 CLI（bin+src 三层） | `bin/`（1 文件）+ `src/`（program.ts / context.ts / commands/ 4 簇 / kernel/ 14 模块）；npm bin 入口 `package.json:6-8`（`"bin": {"infra": "bin/infra.ts"}`）；命令装配单点 `src/program.ts:111-112`（createSkillCommand / createPluginCommand 两 addCommand）；commands 四簇 = `src/commands/channel.ts`、`src/commands/names.ts`、`src/commands/skill/`（7 文件）、`src/commands/plugin/`（7 文件）；kernel 14 模块 = `ls src/kernel/` 实测（agent-dirs / asset-map / catalog / dsh-command / dsh-profiles / installer / listing / lockfile / menu / plugin-install / plugin-uninstall / readiness / reconcile / skill-uninstall） | adoption（蓝图主册模块地图行 3） |
| 2 | 技能正源（skills） | `skills/` 实测 36 个技能目录（ls 计数 = 36；含 arch-assess / arch-baseline / arch-design / arch-review 四技能） | skills |
| 3 | 插件资产（agents） | `agents/dsh/plugins/`（dsh-demo / dsh-mcp 两插件） | plugins |
| 4 | 发布面（scripts） | `scripts/` 实测 5 脚本（postpack / prepack / publish-gate / verify-bundle / verify-pack） | maintenance |
| 5 | 测试全量门（test） | `test/unit/` 49 文件、`test/e2e/` 8 文件 | maintenance |
| 6 | 自宿主门禁（.sdlc） | `.sdlc/` 实测：check.sh / config.sh / dep-gate.sh / hooks/ / trackers/（dep-gate.sh 为 round 2 新增依赖方向机械门，注册见 `config.sh:12` `CHECK_LINT=".sdlc/dep-gate.sh"`） | maintenance |
| 7 | 流程产物与真相源（docs+根册） | `docs/` 实测 12 流程目录（acceptance / adr / designs / needs / overviews / research / retros / reviews / sessions / specs / standards / tickets）+ `docs/blueprints/`（主册 + adoption/maintenance/skills/plugins 四入口册）；根册 GLOSSARY.md / AGENTS.md / CODING_STANDARDS.md | 共享 |

## 依赖方向实录

规则①（scripts、test → src、bin；skills、agents、.sdlc 零代码依赖）：

- `bin/infra.ts:9` `import { run } from '../src/program.ts'`（bin→src，正向）。
- e2e→src：`test/e2e/install.test.ts:18` `import { renderTopHelp } from '../../src/program.ts'`；`test/e2e/dsh-mcp-web-e2e-integration.test.ts:68-69`（import `src/kernel/dsh-command.ts`、`src/kernel/readiness.ts`）。
- unit 白盒直测 kernel（规则③放行形态）：`test/unit/installer.test.ts:7-9`（import `installAssets` / type `InstallRow`，全为公共导出）；`test/unit/agent-dirs.test.ts:4`；`test/unit/dsh-profiles.test.ts:7`；`test/unit/menu.test.ts:4`；`test/unit/plugin-catalog.test.ts:8-9`；`test/unit/list-verbs.test.ts:22-23`（同形态多文件，机械门全量计数 = kernel 面 import 语句 33 条）。
- 零代码依赖核验：`grep -rln "from 'src/…'" skills/ agents/` 零命中；`.sdlc/` 三脚本均 bash（check.sh / config.sh / dep-gate.sh），dep-gate.sh 对 test/ 为 grep 只读扫描（`.sdlc/dep-gate.sh:15` 注释「扫描面 = test/ 全树」），无 TS import。

规则②（接口归属唯一派发面；kernel 仅供 commands 调用）：

- commands→kernel 逐簇实录（抽样全条）：`src/commands/skill/run.ts:8-16`（import agent-dirs / asset-map / catalog / installer / lockfile / skill-uninstall / menu 七模块，全经模块入口文件）；`src/commands/skill/add.ts:10-11`；`src/commands/skill/list.ts:9`（listing）；`src/commands/skill/names.ts:9`；`src/commands/skill/list-remote.ts:9`；`src/commands/plugin/run.ts:11-16`（asset-map / catalog / dsh-command / dsh-profiles / plugin-install 五模块）；`src/commands/plugin/list.ts:9`；`src/commands/plugin/names.ts:10-11`；`src/commands/plugin/add.ts:11`；`src/commands/plugin/list-remote.ts:9`。
- kernel 未被 commands 之外调用：`grep -rn "from '.*kernel" src/ bin/ scripts/` 命中面仅 src/commands/（program.ts 零命中）。

规则③（kernel 禁反向依赖；test 走公开面）：

- kernel→commands/program 反向零命中：`grep -rn "from '../commands\|from '../program" src/kernel/` 空。
- src、bin→scripts 反向零命中：`grep -rn "from '../scripts" src/ bin/` 空。
- 公共导出直测放行实跑：`./.sdlc/dep-gate.sh` 退出码 0，输出「✓ 依赖方向机械门：零违规（kernel 面 import 语句 33 条 / kernel 模块 14 个 / 私有实现符号 6 个——规则③精确化口径全量放行）」。

kernel 内部互依（同层横向，无上行）：

- `src/kernel/listing.ts:9-13`（→catalog / lockfile / asset-map）；`src/kernel/plugin-uninstall.ts:12-16`（→dsh-command / reconcile / lockfile / plugin-install）；`src/kernel/plugin-install.ts:9-12`（→dsh-command / reconcile / lockfile）；`src/kernel/readiness.ts:14-15`（type → plugin-install / dsh-command）；`src/kernel/installer.ts:13-20`（→asset-map / lockfile）；`src/kernel/skill-uninstall.ts:14`（→asset-map）。方向均收敛于 asset-map / catalog / lockfile / dsh-command / reconcile / plugin-install 六个基座，无回环。
- scripts 内部：`scripts/prepack.ts:19` `import { stripComments } from './verify-bundle.ts'`（同层，未越层引 src/bin）。

src→skills、agents 数据资产消费（文件拷贝非 import）：

- `src/kernel/asset-map.ts:48` `sourceDir: 'skills'`（安装源目录字符串，拷贝语义）；`src/kernel/agent-dirs.ts:23` agent 目录路径常量（`.deepagents/agent` 等字符串清单）。src 内对 skills/agents 无 import 语句（grep 零命中）。

## 逐模块对照结论

| 模块 | 证据 | 基线条款 | 结论 |
|---|---|---|---|
| 安装器 CLI（bin+src） | 依赖实录四查零命中 + dep-gate 绿（规则③）；program.ts:111-112 单点注册 | 规则①②③（§分层与依赖方向规则 1/2/3）；§目录结构约定「子命令加 commands/ + program.ts 注册一处」 | 跟随——但条款中「十模块」计数注记与实态 14 失配，见偏离预检 P1 |
| 技能正源（skills） | ls 计数 36 | §模块边界清单「36 技能正源」 | 跟随 |
| 插件资产（agents） | `agents/dsh/plugins/` 两插件；零 import | §模块边界清单 agents 行 + §分层规则 1 零代码依赖 | 跟随 |
| 发布面（scripts） | 5 脚本实测；prepack.ts:19 同层互依 | §目录结构约定「发布流程 → scripts/（prepack / postpack / verify-pack / verify-bundle / publish-gate）」 | 跟随（五件名与条款逐一吻合） |
| 测试全量门（test） | unit 49 + e2e 8；白盒直测全公共导出（规则③修订口径） | §规则 3 后半（修订后精确化措辞） | 跟随（D1 修订后 14 处直测全放行，机械门绿实证） |
| 自宿主门禁（.sdlc） | dep-gate.sh 在盘、config.sh:12 注册 CHECK_LINT | §目录结构约定「门禁规则 → .sdlc/（check.sh / config.sh / hooks / trackers 适配器）」 | 基线未覆盖——条款括注枚举不含 dep-gate.sh，见偏离预检 P2 |
| 流程产物（docs） | docs/ 12 流程目录实测 | §目录结构约定「流程产物 → docs/ 流程产物目录全集（…12 项枚举）」 | 跟随（12 项逐一在盘；blueprints/ 另有条款承载） |

## 偏离预检清单

- **P1（瑕疵）**：基线条款「十模块」计数与实态 14 失配——`docs/standards/architecture.md:14`（规则②「src/kernel/ 十模块」）、`:22`（§目录结构约定「（十模块）」）；溯源 = ADR 20261116-af69:18 撰写时点（2026-11-16）kernel 确为十件（其十模块清单与 2026-11-15 首批提交十件吻合），listing（11-22）/ readiness（11-20）/ plugin-uninstall（11-22）/ skill-uninstall（11-22）四件后加，ADR 20261206-762b:27 与 20261206-b93a:19 在 2026-12-06 沿用旧计数时盘上已 14 件，基线定稿（6895928）承自 ADR 未实测。规则②③行为面（调用方向 / 反向禁令）全部跟随，仅计数注记失配——措辞类瑕疵，非行为性缺失；处置去向 = 基线与 ADR 762b/b93a 例行修订同批（arch-baseline 链）。
- **P2（基线未覆盖）**：round 2 新交付物 `.sdlc/dep-gate.sh` + `config.sh:12` CHECK_LINT 注册超出基线 §目录结构约定 .sdlc 括注枚举（check.sh / config.sh / hooks / trackers 适配器）——现状有据、条款无载；去向 = 基线例行修订补枚举（或按「dep-gate.sh 属 trackers 类适配器同族」释义收编，归 arch-baseline 链定）。
- **P3（蓝图册失配·偏离预检行）**：蓝图主册 `docs/blueprints/README.md:35`「kernel/ 安装内核十模块」同 P1 失配；蓝图主册模块地图 docs 行「流程产物九类目录」与盘上 12 流程目录、基线修订后 12 项全集失配（overviews / retros / sessions 三目录未入蓝图主册枚举）——蓝图对照漂移标记行（不算硬伤，行为性缺失为零；回写归 dev-blueprint 蓝图维护链）。

## 汇总

扫描对象 = 本仓库 run/20261206-091d 合并候选；目录簇 7 个、模块清单 7 条、依赖实录 22 条（规则① 8 条、规则② 12 条、规则③ 3 查 + kernel 内部 6 簇 + 数据资产 2 条）；三态结论 = 跟随 6 条、基线未覆盖 1 条（P2）、行为性偏离 0 条（P1 为计数注记瑕疵偏离）；偏离预检清单 3 条（P1 瑕疵 / P2 未覆盖 / P3 蓝图册失配）。全程只读。
