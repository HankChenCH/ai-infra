---
id: 20261219-a18b
status: done
round: 1
created: 2026-12-19
approved: 2026-12-19
done: 2026-12-19
---
# 验收遗留处置批：取证纪律注记 + 测试注释溯源定案

## 问题陈述

上轮验收（报告 20261219-c46a）留两条流程面建议未处置：① 集成级场景取证命令出具前不核对目标测试套件的执行约束声明——本轮验收真实产生了 3 个假红进入验收现场（`-k` 选段对顺序敏感迁移套件无效），靠验收代理现场改用全量语义才复证，方法论瑕疵留痕；② 守护测试与迁移注释中的票号 / 行号溯源形态未定案——ref-implementation 第 8 条"编号引用不进代码注释"与守护测试实态（test/unit 钉点注释携带票号、legacy_stream 迁移注释携带行号引用）相抵，每次钉点翻转都在"加码违规"与"丢失溯源"之间两难，且行号引用随行号漂移失锚。

## 方案

两件一次交付：① **取证纪律注记**——按治理规则蓝图 §11.9 dev-accept 规格节先改（版本行 1.62 → 1.63 + 修订记录一条），dev-accept SKILL.md 集成级场景纪律句同批补注记（出具取证命令前先读目标套件执行约束声明，按套件语义取证），守护钉点同批翻转；② **溯源定案**——推荐"窄例外 + 行号撤除"形态（见实现决策），ref-implementation 第 8 条补例外句、存量注释面一次改齐。

## 用户故事

- 作为验收执行者，我想在出具集成级取证命令前被纪律提醒核对目标套件的执行约束声明，以便不再把假红带进验收现场。
- 作为守护测试维护者，我想要一个定案的溯源形态（什么位置允许什么形态的编号），以便后续翻转不再每次面临"加码 vs 违规"两难。
- 作为标准读者，我想让 ref-implementation 第 8 条与守护测试实态一致（例外显式而非默违），以便标准与代码互证不矛盾。
- 作为迁移注释读者，我想让行号引用改为不随行号漂移的锚描述，以便注释半年后仍然指得到它说的东西。

## 实现决策

**取证纪律注记（FR-1）**：语义 = "集成级场景取证命令出具 / 执行前，先读目标测试套件的执行约束声明（如迁移套件声明顺序敏感禁选择性执行），按套件声明语义取证（全量运行），不得凭选段命令的输出判定场景结果"。落点两处：docs/sdlc-skills-blueprint.md §11.9 dev-accept 规格节（集成级分流或证据形态条就近位置）+ skills/dev-accept/SKILL.md 同语义纪律句；头部版本行 1.63 + 修订记录一条（格式沿 v1.54–v1.62 先例）。缺省形态与编排形态同受益；不落 dev-execute 派发单模板（非目标）。

**溯源定案（FR-2，推荐形态，批准时可改）**：**窄例外 + 行号撤除**——
- ref-implementation 第 8 条补显式例外句：守护测试注释与迁移谱系注释中的产物编号（票 / spec / ADR）与旧套件谱系行号引用豁免——它们是被守护契约或迁移身份的组成部分，非补丁叙事；正文叙事注释仍禁编号（蓝图 §7.1 引用矩阵同批核对，若有同语义行同向）。
- 行号引用撤除：注释中"防行号漂移失锚"的裸行号引用（如 ":493–494"、"票面 :18"）改为稳定锚描述（节名 + 引文首几个字或唯一字面），一次改齐存量：test/unit 三守卫测试注释面 + legacy_stream.py 头注与随行解释注释。
- 保留不动：legacy_stream.py STREAM 用例的 `id` / `cmd` / `desc` 字段中 "run-tests.sh:NNNN" 形态——那是迁移谱系标识符（数据身份），不是注释；`cmd_raw` 同理。

**边界**：本批零 check.sh 机械改动、零 dev-execute 面、零源码（src/bin/scripts）改动；改动面 = 蓝图、dev-accept SKILL、ref-implementation SKILL、test/unit 守卫注释、legacy_stream 注释、钉点测试翻转。

## 测试决策

- seam 1（钉点翻转，红绿）：蓝图版本行 1.62 → 1.63，三处版本行钉点（codeup-projection-sync / run-mechanics-gate-discipline / mock-tier-static-guard）先红留证再翻转收绿（红证含反向审计留票 Progress）。
- seam 2（文本契约静态锚）：dev-accept 新纪律句一处静态锚 + ref-implementation 例外句一处静态锚——扩展现有静态守卫（accept-retention-static-guard 或 blueprint-wiring-static-guard，实现时择一并遵循 static-anchor-guard 独占钉法与写回行禁含定位锚反例）。
- seam 3（注释面核查）：存量注释改齐后，注释面（非 STREAM 数据字段）不再含裸行号引用形态——以文本审查 + diff 核对核销，不新增机械断言（防过度工程）。
- 全量出口：check.sh all 全绿（口径同上轮注记：dep-gate + tsc + pytest + test:unit；e2e 归 CI）。

## 验收场景

- [FR-1 | 工单级] Given 蓝图 §11.9 与 dev-accept SKILL 修订落盘 When 检索两文件 Then 取证纪律句在场且语义一致（选段前核套件约束声明）、蓝图头部版本行 1.63 与钉点测试一致；Given 钉点翻转过程 When 查票 Progress Then 红证含反向审计留痕。
- [FR-2 | 工单级] Given 溯源定案落盘 When 读 ref-implementation 第 8 条 Then 窄例外句显式在场（守护测试与迁移谱系注释豁免、正文叙事仍禁编号）；When 审查 test/unit 三守卫与 legacy_stream 注释面 Then 与定案形态一致、裸行号引用已改锚描述、STREAM 数据字段未动。
- [FR-1、FR-2 | 工单级] Given 全部改动落盘 When check.sh all Then 全绿（输出摘要留证据）。

## 非目标

- 取证纪律不进 check.sh 机械门（纪律句非机械规则，防过度工程）。
- 不动 dev-execute 派发单模板与 run-mechanics（建议原文"dev-accept 技能或派发单模板"二选一，取前者——缺省与编排两形态同受益）。
- 不清理源码（src/bin/scripts）注释编号（ref-implementation 第 8 条既有约束已覆盖，本批不涉源码）。
- STREAM 用例 id / cmd / desc 的 "run-tests.sh:NNNN" 迁移谱系标识符保留不动。
- 不新增独立分册（溯源例外并入 ref-implementation 既有条目；取证纪律并入 dev-accept 既有节）。

## 备注

来源：对话综合，无对应 need——上游 = 验收报告 20261219-c46a「下一轮建议」1、2 与「残余风险」2（同建议 1）；建议 3 已随上轮蒸馏④折入 docs/standards/static-anchor-guard.md 反例表（「写回行污染」行）；建议 4 已随基线例行修订批执行（提交 072edca，主册标记行两条消解 + v0.17）——本 spec 范围仅剩建议 1、2。分轮：round 1 一次性覆盖两 FR——同为上轮验收遗留、彼此独立但同批改齐成本最低，最小可交付单位即整体。溯源定案推荐"窄例外 + 行号撤除"形态，替代候选（全部撤编号交 git blame）在批准门可改。探索结论：蓝图当前版本 1.62；版本行钉点三测试与上轮同位；legacy_stream 头注含 ":493–494" 式裸行号引用；STREAM id 字段为迁移谱系标识符非注释。
