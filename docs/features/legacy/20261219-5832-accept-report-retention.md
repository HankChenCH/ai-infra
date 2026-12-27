---
id: 20261219-5832
status: done
round: 1
created: 2026-12-19
approved: 2026-12-19
done: 2026-12-19
---
# 验收报告升格留存档（清扫不再删除）

## 问题陈述

验收通过后收口序列把该 spec 名下验收报告一并从盘上删除（ADR 0002 把 acceptance 归过程档）。用户随后在两处失去证据：① dev-accept 的 fulfilled 门停点问"残余风险接不接受、need 置不置 fulfilled"，此刻恰需复审验收报告原文，报告已被序列前一步清扫删除；② 闭单后排查"为什么当初验收过了还出问题"时无处复盘——是漏跑了哪条验收场景，还是验收条件本身没写对。蒸馏只把残余风险折回 need「假设与风险」节，场景级核销证据（逐场景结果、假设验证、下一轮建议全文）不折回。

## 方案

acceptance 从过程档枚举移出、升格为验收留存档：验收报告过程中照旧（gitignore 不进提交、门禁照常），收口清扫面收窄为 tickets / overviews / reviews，该 spec 名下全部验收报告（本次、历史轮、rejected）留盘。配套四处：validate 残留扫描不再计 acceptance；新 ADR 替代 ADR 0002（沿用部分重申）；METHOD / GLOSSARY / 蓝图 / 技能序列文本（dev-accept、dev-ship、dev-execute run-mechanics）成文同步；setup-workspace 分发资产与测试夹具同批翻转。

## 用户故事

- 作为仓库主人，我想在 fulfilled 门停点时能打开该 spec 名下的验收报告原文复审，以便凭场景结果与残余风险原文拍板"接受风险并置 fulfilled"还是"开下一轮"。
- 作为未来的排查者，我想在闭单数月后仍能读到当时的验收报告，以便复盘"为什么当初验收过了还出问题"——漏了哪条场景、还是验收条件写错了。
- 作为重验场景的读者，我想让 rejected 与重验 passed 的报告互相引用且都在盘，以便追溯"rejected → fix → passed"的完整证据链。
- 作为门禁，我想让残留扫描只对仍属过程档的产物生效，以便机械语义与分档定义一致、不给留盘的验收报告报假阳性。
- 作为新接入仓库的用户，我想让 setup-workspace 分发的 assets 同步新口径，以便安装即得同一分档语义。

## 实现决策

**归置改判（FR-1）**：acceptance 移出过程档，过程档收窄为 ticket、review、overview。验收报告归置中不变的部分照旧：自创建起被 .gitignore 排除、不进任何提交（ADR 0002 该裁决沿用）；tracker 投影照旧（评论形态挂聚合单）。留存语义覆盖该 spec 名下全部报告：本次报告、重验环前轮 rejected 报告、历史轮报告——新旧互引不悬空。

**机械门（FR-2）**：check.sh 残留扫描的目录枚举与名下关系注释同步收窄（acceptance 移出）；validate 其余校验零改动；done 名下 ticket / review / overview 残留逐个点名的语义逐字不变。验收报告 frontmatter `spec` 字段与投影定位链不动（仍被投影与蒸馏定位使用）。

**裁决修订（FR-3）**：新 ADR（时间戳 ID，status: accepted）记录改判裁决：裁决内容、动机（fulfilled 门复审 + 事后复盘证据链）、显式代价（docs/acceptance/ 随闭单累积——untracked 不稀释 git 历史，无归档 / 索引策略，膨胀再议）、重申沿用部分（gitignore 化、蒸馏清扫机制、恰一个 [trivial] 原子收口提交）。ADR 0002 置 superseded、正文顶部指向新 ADR（0001→0002 同构先例）。

**文档成文（FR-4，蓝图先行）**：按治理规则先改文档再改技能——① docs/sdlc-skills-blueprint.md：头部版本行升版 + 修订记录一条 + 分档原则行改写；② docs/blueprints/README.md 共享术语「过程档」「清扫」两词条改写（acceptance 移出枚举、清扫面收窄）；③ docs/blueprints/skills/README.md 过程档条目同向；④ docs/METHOD.md 分档总原则、不做清单同向条、spec 状态表 done 行（"名下过程档已清扫"收窄后语义仍真，补验收报告留存例外括注）、validate 命令描述行；⑤ GLOSSARY.md acceptance 词条补归置标注（验收留存档：收口后留盘）、spec.done 行同④括注。蓝图头部版本行钉点测试（mock-tier-static-guard 等）随升版同批翻转——红绿循环先改文档观察红，红证留票 Progress。

**技能序列同步（FR-5）**：① skills/dev-accept/SKILL.md 清扫条（"含本次报告"句删除，清扫面收窄表述）；② skills/dev-ship/SKILL.md 收口序列清扫句（"与验收报告"句删除）；③ skills/dev-execute/references/run-mechanics.md 两处：收口序列清扫面枚举（"acceptance 报告全删、含重验环前轮 rejected 报告"句改留存表述）、续接判读句（"passed 报告已随清扫删除时以 spec done + need 未 fulfilled 为判据"改为只依 spec done + need 未 fulfilled，去"报告已删"前提）。快通道 dev-quick-implement 零改动（快评报告照旧清扫，见非目标）；dev-execute SKILL.md 用"蒸馏 / 清扫"泛称处零改动（清扫面由分档定义承载）。

**分发资产与测试（FR-6）**：skills/setup-workspace/assets/ 三件（METHOD.md、GLOSSARY.md、check.sh）与仓库正源同批修订，check.sh 双份逐字一致断言（test/unit/worktree-fix-residue-integration.test.ts:216）与 METHOD / GLOSSARY 双份断言兜底。legacy_stream 夹具用例翻转："done spec 名下验收残留被点名"反转为留盘通过（对照补 ticket 残留照旧点名）、"清扫后 done spec 校验通过"夹具的删除清单去 acceptance 项、dev-accept 蒸馏清扫端到端夹具序列的清扫断言同步。

**存量不追溯**：存量 done spec 名下验收报告已被历史清扫删除（TRACKER=local 段 git 无痕），不回填；留存自本 spec 自身收口起生效；不设"done spec 必须有验收报告在盘"的强制门禁（会拦全部存量 done spec）。

## 测试决策

- seam 1（机械，legacy_stream 夹具仓库）：翻转用例——done spec + passed 验收报告在盘、无其他过程档 → validate 通过；同夹具补 ticket 残留 → validate 照旧点名该票（残留门拒绝路径回归）；dev-accept 端到端夹具序列的清扫断言同步。红→绿，红证留票 Progress。
- seam 2（文本契约，test/unit 静态守卫，mock-tier-static-guard / blueprint-wiring-static-guard 先例）：dev-accept / dev-ship / run-mechanics 清扫表述无"删除验收报告"字样；ADR 0002 frontmatter superseded 且指向新 ADR；blueprints / METHOD 分档枚举句不含 acceptance；蓝图头部版本行钉点翻转。
- seam 3（双份一致性，既有断言照旧兜底）：check.sh、METHOD、GLOSSARY 仓库正源与 assets 逐字一致。
- 全量出口：pnpm test 全绿 + .sdlc/check.sh all 全绿。（验收期边界注记：pnpm test 的 e2e 段需 node≥24.9 与 registry，config.sh 明示不进门禁面、归 CI/regression-gate 承载——本地绿面 = dep-gate + tsc + pytest + test:unit，与 check.sh all 口径一致。）

## 验收场景

- [FR-2 | 工单级] Given 夹具仓库 done spec 名下仅一份 passed 验收报告 When check.sh validate <spec> Then 通过；Given 同 spec 名下另有 ticket 或 review 残留 When validate Then 照旧逐个点名文件路径（残留门对非验收过程档语义不变）。
- [FR-1 | 工单级] Given 该 spec 名下含 rejected 终态报告与重验轮 passed 报告 When 收口清扫执行 Then 两份报告均留盘且互引编号可追溯；tickets / overviews / reviews 已删。
- [FR-3 | 工单级] Given 新 ADR 落盘 When 读 docs/adr/ Then 新 ADR status: accepted 且含裁决、动机、显式代价与沿用重申四段，ADR 0002 status: superseded 且正文首行指向新 ADR；两者 validate 通过。
- [FR-4 | 工单级] Given 文档成文 When 检索蓝图 / blueprints / METHOD / GLOSSARY Then 分档枚举均不含 acceptance、「清扫」词条清扫面为 tickets / overviews / reviews、acceptance 词条含验收留存档归置标注；蓝图头部版本行与钉点测试一致。
- [FR-5 | 工单级] Given 技能文本修订落盘 When 检索 dev-accept / dev-ship / run-mechanics Then 清扫条不再含"含本次报告""与验收报告""acceptance 报告全删"字样、续接判读句不含"报告已随清扫删除"前提；dev-quick-implement 零字节变化。
- [FR-6 | 工单级] Given assets 与测试同步 When pnpm test Then 双份逐字一致断言、legacy_stream 翻转用例、蓝图钉点测试全绿；check.sh all 全绿。
- [FR-1、FR-2 | 集成级 | 人工：本 spec 自身验收即首个实证，收口后人工核对报告留盘与 fulfilled 门复审可得] Given 本 spec 走完自身验收 When passed 收口序列执行 Then 验收报告留盘、validate 通过；此后 docs/acceptance/ 持有本报告，fulfilled 门停点复审可得。
  - 验收实证（2026-12-19，验收报告 20261219-c46a passed）：留存行为全量套件语义实证（报告留盘、清扫恰删三过程档、rejected+passed 双报告互引可追溯、validate 残留门新口径与拒绝路径回归）；本 spec 自身收口后本报告留盘 docs/acceptance/ 不随清扫删除——清扫面收窄后的首个活实证。

## 非目标

- 评审报告（dev-review 双轴报告）与快评报告（dev-quick-implement）归置不动、照旧清扫——本次点名面仅验收报告；评审证据已折叠进工单返工记录与 retro 留档条目。评审报告同判留存留待后续轮次另议。
- 存量 done spec 的历史验收报告不回填不追溯。
- 不设"done spec 必须有验收报告在盘"强制门禁。
- fulfilled 门时序不动（清扫仍先于 fulfilled 门；报告留盘后停点复审自然可得）。
- 不做 docs/acceptance/ 归档 / 索引策略（累积代价在 ADR 显式接受，膨胀再议）。
- tracker 投影行为、蒸馏五路落点、原子收口提交形态、ADR 0003 物化清单与运行面零改动。

## 备注

来源：对话综合，无对应 need（上游为准入判定——快通道以"门禁与流程基础设施改动 + 与 accepted ADR 0002 正面冲突"拒绝后指路本链，2026-12-19）。分轮：round 1 一次性覆盖全部 FR——机械、裁决、文档、技能、资产互相咬合（任何单项单独落盘都造成定义与行为不一致），最小可交付单位即整体。探索结论：残留扫描实现为 check.sh spec_residue 的目录枚举（`for dir in acceptance overviews`）；双份一致由 test/unit/worktree-fix-residue-integration.test.ts:216 与 mock-tier-static-guard 兜底；legacy_stream 含"done spec 名下验收残留被点名"用例与 dev-accept 端到端夹具序列；run-mechanics 收口序列枚举清扫面（含 rejected 前轮报告）、续接判读句依赖"报告已随清扫删除"；同域先例 spec 0011（过程档 gitignore 化）与本 spec 同构（归置改判 + ADR 替代 + 双份同步）。
