---
id: 20261207-7691
status: done
created: 2026-12-07
branch: run/20261206-091d
baseline: docs/standards/architecture.md
mode: plan
---
# 20261207-7691：基线分册（docs/standards/architecture.md）作方案文档的方案评审演练

审查对象态判定（§1.4）：输入 = 架构方案文档（docs/standards/architecture.md 基线分册按方案文档走查——集成级演练的自我对照场景）→ **方案评审模式（mode: plan）**。基线校验（§1.2）：基线在盘（本次审查对象与对照物同册）。装载：docs/adr/ 既有架构决策四件（762b / b93a / af69 / 0002，均在基线 ADR 索引）、现状实录引同日 assess 报告 `docs/reviews/arch-20261207-c4bf-arch-assess-integration-dogfood.md`（依赖方向实录 22 条与偏离预检 P1–P3）。偏离处置纪律声明：本次演练为集成级验收走查，未发现偏离项，无 dev-fix 票；P1/P2/P3 属 assess 偏离预检行留痕（瑕疵/未覆盖/蓝图册失配，非方案与基线冲突），处置归口基线与蓝图例行修订链，不在审查会话内顺手改。

## 逐模块结论（方案评审四题）

**题① 与基线一致性——结论：跟随（方案与基线同源）**

- 本演练对象 = 基线分册自身，方案每条架构主张即基线条款，无独立于基线的方案主张可对照——自我对照场景按「方案与基线同源」如实出结论（一致性恒成立，走查价值在题②③④的外部核验）。
- 证据：审查对象文件 `docs/standards/architecture.md` 全文 8 节逐节过（适用范围 / 风格决策摘要 / 分层与依赖方向规则 / 目录结构约定 / 模块边界清单 / ADR 索引 / 反例 / 假设），各节主张与自身条款逐字一致；与外部现状的一致性核验下沉至题③④并引 assess 实录。

**题② 关键决策覆盖完整性——结论：跟随（关键决策全有着落，零「基线未覆盖」条目）**

方案承载的关键架构决策逐条在基线条款与 ADR 索引（§2.2）核着落：

- 模块化单体主风格 → `docs/adr/20261206-762b-arch-style-modular-monolith.md`（status: accepted；五候选四维度对照表 ：16-22）——基线 §ADR 索引行 1 在册。
- 目录纵切+横切混合与七模块边界清单 → `docs/adr/20261206-b93a-arch-directory-boundaries.md`（:19 按层横切判定行）——索引行 2 在册。
- src 三层分层（bin 装配壳 → commands → kernel）→ `docs/adr/20261116-af69-infra-src-command-layering.md`（:18 安装内核层定义）——索引行 3 在册。
- knowledge/process 分层（docs 产物目录属主唯一）→ `docs/adr/0002-process-tier-gitignore-distill.md`——索引行 4 在册。
- 依赖规则③精确化（公共导出直测放行 / 私有内部直摸违规 / grep 可判定）→ ADR 762b:28 同批修订在位（修订笔 c01dcf4、49113d1，git log 实证），执行口径「以基线分册为权威」措辞与基线 §规则 3 一致。
- round 2 机械门判据①落支（自研 grep 门 dep-gate.sh 注册 CHECK_LINT）→ 编排口径判定非 ADR 级（spec 实现决策预定稿、探针实证归实现票的工程落地），着落于蓝图 `docs/sdlc-skills-blueprint.md:871` §11.29 落支留档（判据①过 / ②③未触发的完整论证在档）；ADR 762b:37 后果节「dependency-cruiser 式机械校验留 round 2 评估」为决策时点预期陈述，ADR 不追现状，不构成漂移。
- 附观察（瑕疵级，不阻塞）：机械门落地事实（`config.sh:12` / `.sdlc/dep-gate.sh` 在盘）在 ADR 体系与基线条款中均无着落点——基线侧已由 assess P2 承载（.sdlc 枚举未含 dep-gate.sh），两处归口同一基线例行修订。

**题③ 依赖方向符合性——结论：跟随**

- 方案（基线 §分层与依赖方向规则 1/2/3）主张的依赖方向对照实际状态逐条核验，证据引 assess 报告 arch-20261207-c4bf 依赖方向实录：规则①正向（`bin/infra.ts:9`、e2e/unit→src 8 条）+ 零代码依赖核验（skills/agents/.sdlc 无 TS import）；规则② commands→kernel 全量入口文件导入（`src/commands/skill/run.ts:8-16` 等 12 条）、kernel 无第二调用方；规则③反向四查零命中（kernel→commands、src/bin→scripts、skills/agents→src 均 grep 空）。
- 机械门实证：`./.sdlc/dep-gate.sh` 退出码 0「零违规（kernel 面 import 语句 33 条 / kernel 模块 14 个 / 私有实现符号 6 个）」——方案画的依赖箭头与规则零冲突。

**题④ 基线反例核验——结论：跟随（六反例零命中）**

基线 §反例 6 条逐条对照方案与现状（assess 实录 + 本会话实测）：

1. `skills/*.md` import src → `grep -rln "from 'src/…" skills/ agents/` 零命中，未落反例形态。
2. `src/` import `scripts/` → `grep -rn "from '../scripts" src/ bin/` 空，未落。
3. `kernel/` import `commands/` 或 `program.ts` → `grep -rn "from '../commands\|from '../program" src/kernel/` 空，未落。
4. `test/` 直拷 kernel 内部实现 → dep-gate 全量绿（形态 1/2/3 三违规形态零命中），未落。
5. `src/` 第三类顶层目录 → `ls src/` 实测 = commands / kernel / program.ts / context.ts 四件，无并列第三类，未落。
6. 新技能不同步 docs/skills.md / 静态锚 → `docs/skills.md:63-66` arch 四技能行齐（各指 SKILL.md 与蓝图 §11.27–§11.30），36 计数静态锚由 mock-tier-static-guard 守护且 `check.sh all` fresh 全绿（编排交接事实），未落。

## 偏离项与 fix 票

无（四题零偏离；assess 偏离预检 P1/P2/P3 为现状盘点留痕非方案冲突，处置归口基线与蓝图例行修订链，不在审查会话内开票顺手改）。

## 汇总

对照物 = docs/standards/architecture.md（方案与基线同源的自我对照演练）；走查对象 = 基线分册八节 + ADR 四件 + assess 实录；四题全过——跟随 4 题、偏离 0 条、基线未覆盖 0 条；机械门实跑绿、六反例零命中、关键决策 ADR 着落 4+1（同批修订）+ 蓝图留档 1（非 ADR 级）。演练证明方案评审模式四题清单可实操、结论三要素可逐条落盘。
