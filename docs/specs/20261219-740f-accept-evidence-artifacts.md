---
id: 20261219-740f
status: done
round: 1
created: 2026-12-19
approved: 2026-12-19
done: 2026-12-19
---
# 验收证据升级：按介质分派证据形态 + 强制落盘归档 + 机械门

## 问题陈述

在 web 项目使用本套技能时，dev-accept 产出的验收报告「场景结果」证据列只有纯文本叙述，没有对应验收场景的截图，复核验收无法确认场景真的被运行过、界面态是否符合预期。现行规范（dev-accept 证据形态条）只要求「截图路径原样引用」的文字纪律：没有截图文件必须真实落盘的归档约定、没有报告内嵌要求，验收代理只写文字也能混过。CLI/API/文档等其他介质的证据口径分散在介质规则一句话里，没有一张按介质取材的分派表，复核人无法预期「这条场景该看到什么证据」。

## 方案

三件一次交付，蓝图先行（治理规则「先改文档再改技能」）：

1. **证据形态按介质分派（FR-1）**：每条场景行按其介质取材——Web 界面 = 落盘关键态截图 + 操作序列；CLI = 命令 + 完整输出原样引用 + 退出码；API/库 = 请求与响应原样引用（含状态码 / 返回值）；文档 = 打开阅读 + 关键原文 `路径:行号` 引用；数据 = 查询语句 + 结果原样引用；降级态 = 维持【降级】标记 + 替代证据同规格取证。落点：蓝图 §6.5 acceptance 模板证据列定义 + §11.9 dev-accept 规格条 + skills/dev-accept/SKILL.md 介质规则条与证据形态条同语义扩展。
2. **落盘归档与内嵌（FR-2）**：截图与证据附件必须真实落盘 `docs/acceptance/assets/<验收报告ID>/`，文件名前缀绑定场景序号（`场景-2-登录成功.png`，防一张全页图糊所有场景）；场景行内嵌相对路径（`![场景-2](assets/<报告ID>/…)`）+ 操作序列文字；报告首行形态声明尾缀「证据归档」声明；资产随验收留存档留盘、不在清扫面（ADR 20261219-76b1 面）。
3. **机械门（FR-3，已拍板）**：check.sh validate acceptance 分支新增证据资产存在性校验——凡场景结果节引用归档路径（内嵌图或路径文字），文件须在盘，缺失逐条报红；不强制零资产报告带资产（纯 CLI / 文档型项目零资产合法）。

## 用户故事

- 作为验收复核人，我想要每条 Web 场景行内嵌真实落盘、文件名绑定场景序号的截图，以便不重跑就能逐条复核场景结论。
- 作为验收代理执行者，我想要一张按介质取材的证据形态分派表，以便对 Web / CLI / API / 文档 / 数据场景各自取正确形态的证据。
- 作为 CLI / 文档型项目使用者，我想要「命令 + 输出 + 退出码」口径替代截图，以便不被迫为无界面场景造无意义截图。
- 作为流程维护者，我想要机械门拦截「写了资产路径但文件不在盘」的验收报告，以便证据纪律不靠自觉。

## 实现决策

**FR-1 证据形态分派表**（蓝图 §6.5 模板证据列与 §11.9 规格条、skills/dev-accept/SKILL.md 介质规则条与证据形态条四处同语义，逐字一致）：

| 介质 | 证据形态（必含） |
|---|---|
| Web 界面 | 每条场景 ≥1 张关键态截图落盘归档 + 场景行内嵌 + 操作序列文字 |
| CLI | 命令 + stdout/stderr 原样引用 + 退出码；长输出注明截取范围 |
| API/库 | 请求 + 响应原样引用（状态码 / 返回值）；大体量响应体落盘归档并引用 |
| 文档 | 打开阅读 + 关键原文 `路径:行号` 引用 |
| 数据 | 查询语句 + 结果原样引用 |
| 降级态 | 【降级】标记 + 替代证据（启动服务 + 脚本 + 截图）同规格落盘归档 |

既有取证纪律句（集成级取证命令先核套件约束声明、选段输出不作判定依据）原样保留——accept-retention-static-guard 已守其连续子串，升级措辞不翻转该钉点。

**FR-2 归档契约**：归档目录 `docs/acceptance/assets/<验收报告ID>/`（验收留存档目录旁，随 `docs/acceptance/` 已有 gitignore 面自动排除，零 .gitignore 改动）；文件名 `场景-<N>-<说明>.<扩展名>`，序号对应场景结果行；场景行证据列内嵌相对路径（报告位于 `docs/acceptance/` 下，相对形态 `assets/<报告ID>/…`）；报告首行形态声明尾缀「；证据归档 = docs/acceptance/assets/<报告ID>/（零资产可省）」；资产随验收留存档收口后留盘、不在清扫面（清扫面枚举 tickets / overviews / reviews 已不含 acceptance，零清扫面改动）。

**FR-3 机械门规则形态**：引用即校验——`check.sh validate` acceptance 分支扫描场景结果节中归档路径引用（内嵌图 `![…](assets/…)` 与 `docs/acceptance/assets/…` 路径文字两形态），解析为相对仓库根路径并测试文件存在；缺失逐条报「证据资产缺失：<路径>」；零引用合法不报。bash 实现遵守 docs/standards/bash-multibyte-bracing.md——文件名含中文场景序号（`场景-2-登录成功.png`），变量展开紧邻多字节字符必须花括号，路径提取与测试循环逐处自查。

**联动小改**：skills/dev-execute/references/run-mechanics.md 混合形态浏览器走查回填纪律句补「截图落盘归档、场景行内嵌」语义（§8 与回填句所在节）；skills/dev-ship/SKILL.md 交付 Evidence 节核对验收证据提法（如需提及归档则同批一句）；docs/blueprints/README.md 共享术语节「使用方走查轴」条目增补证据归档口径一句。**零改动面**：frontmatter description（200 字门不触发）、docs/skills.md 清单行与 42 计数（职责句不变）、src/ 源码、test-\* 技能（test-accept 等）、dev-plan 票模板证据句、验收报告表格 / bullet 两写法并存的现状。

## 测试决策

- seam 1（钉点翻转，红绿）：蓝图头部版本行 1.64 → 1.65 + 修订记录一条（格式沿 v1.62–v1.64 先例）；三处版本行钉点测试（codeup-projection-sync / run-mechanics-gate-discipline / mock-tier-static-guard）先红留证再翻转收绿（红证含反向审计留票 Progress）。
- seam 2（静态锚扩展）：dev-accept 新分派表纪律句 + run-mechanics 回填纪律句 + check.sh validate acceptance 机械段切片锚——扩展现有 accept-retention-static-guard，遵循 docs/standards/static-anchor-guard.md 独占钉法与写回行禁含定位锚反例。
- seam 3（机械门行为三态）：构造临时 fixture 验收报告跑 `bash .sdlc/check.sh validate` 断言退出码与输出——引用缺失资产红（逐条报路径）/ 引用真实落盘资产绿 / 零资产纯 CLI 报告绿 / 中文文件名资产绿。fixture 仓库形态沿 worktree 系列测试先例（临时目录装 check.sh + 最小 docs/ 面）。
- 全量出口：`pnpm test` + `bash .sdlc/check.sh all` 全绿；存量三份验收留存档（均零资产）不被新机械门误伤。

## 验收场景

- [FR-1 | 工单级] Given 蓝图 §6.5 / §11.9 与 skills/dev-accept/SKILL.md 修订落盘 When 检索对照 Then 六介质证据口径逐字一致、既有取证纪律句两锚原样在场、蓝图头部版本行 1.65 与三钉点测试一致。
- [FR-1 | 工单级] Given run-mechanics 浏览器走查回填句修订落盘 When 检索 Then 「截图落盘归档、场景行内嵌」语义句在场且与 dev-accept 分派表同语义。
- [FR-2 | 工单级] Given Web 介质场景取证 When 验收代理出具报告 Then 场景行内嵌 `assets/<报告ID>/场景-<N>-….png` 且文件真实在盘、文件名序号对应场景行、首行含「证据归档」声明。
- [FR-2 | 工单级] Given 报告含归档资产 When 收口清扫 Then 报告与 `docs/acceptance/assets/<报告ID>/` 同批留盘不在清扫面。
- [FR-3 | 工单级] Given 验收报告场景结果节引用 `assets/<ID>/x.png` 且文件不在盘 When `bash .sdlc/check.sh validate <报告>` Then 报红并列出缺失路径。
- [FR-3 | 工单级] Given 同报告且文件真实落盘 When 同命令 Then validate 通过。
- [FR-3 | 工单级] Given 零资产纯 CLI 报告（证据列只有命令与输出引用）When 同命令 Then validate 通过（不强制带资产）。
- [FR-3 | 工单级 | 人工：多字节文件名在 bash 校验循环中的正确性须以真实落盘中文名文件验证] Given 归档文件名为中文（`场景-2-登录成功.png`）且在盘 When validate Then 通过不误红。
- [FR-1、FR-2、FR-3 | 集成级 | 人工：全量门禁须在真实仓库全量状态上运行] Given 全部改动落盘 When `pnpm test` + `bash .sdlc/check.sh all` Then 全绿，存量三份验收留存档零资产不被误伤。

## 非目标

- test-\* 技能（test-accept / test-regress / test-smoke / test-triage）证据纪律联动改造——它们的「截图路径 + 操作序列」口径另行立票。
- 验收报告表格与字段 bullet 两写法的统一。
- 资产进 git 策略：`docs/acceptance/` 已 gitignore 化（盘上留盘、不进提交），目标项目侧归档策略不在本 spec。
- 录制文件（asciinema 等）强制要求——可选证据形态，纪律不设硬门。
- dev-plan 票模板「勾选时须有证据」句与工单级证据口径改动。

## 备注

来源：对话综合，无对应 need——用户在 web 项目使用本套技能发现验收报告场景结果证据列纯文本无截图、无法复核，已拍板加机械门。探索结论：蓝图当前版本 1.64（bump 目标 1.65）；accept-retention-static-guard 已守 dev-accept 证据形态条取证纪律句两锚（升级措辞保留其连续子串即可不翻转该锚）；check.sh validate acceptance 分支现校验必填节 + spec 存在 + round 字段；`.gitignore` 第 4 行已整目录排除 `docs/acceptance/`，assets 子目录自动继承；`docs/acceptance/` 现存三份留存档证据列均零资产，机械门须对其合法。分轮：round 1 一次覆盖三 FR——同属「验收证据纪律」改动面，拆开无独立可交付价值，最小可交付单位即整体。
