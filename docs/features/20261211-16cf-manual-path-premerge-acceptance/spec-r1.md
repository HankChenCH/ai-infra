---
id: 20261211-fd5c
status: done
need: 20261211-16cf
round: 1
created: 2026-12-11
approved: 2026-12-11
---
# 手动路径验收前置：dev-ship 合并确认门前先验收合并候选

## 问题陈述

手动路径（/sdlc 路由或逐技能手动走）交付一张 spec 时，dev-ship 先合并、dev-accept 后验收（dev-ship §4.3 合并后串联；sdlc 总控路由表行 3 → 行 10）。验收判 rejected 时缺陷已进主分支：协作者拉到坏代码，恢复靠回滚或修复票。负责人在手动路径合并确认门前拿不到验收证据——PR Evidence 只含评审报告与全量检查，不含验收结论。

编排路径（/dev-execute）自 v1.35 起已反转为"合并候选先验收、passed 才卡合并门"（spec 20261110-b2fc），该改造显式把手动路径列为非目标——两条路径对同一张 spec 交付给出两套时序语义。

## 方案

dev-ship 链序对齐 dev-execute 收口链 v1.35 排布：

**新链序**：入口门禁（评审 approved + 工作树干净，语义不变）→ fresh 全量检查（原 §3.1 前移）→ **合并候选验收**（Skill 工具调用 dev-accept，随派发声明验收承载 = 合并候选 = 当前待合并分支；passed 判定即停，不即时走收口序列）→ PR 准备（Evidence 增验收报告编号、终态与硬伤/瑕疵结论摘要）→ pre-push 门 → 合并确认（单向门，语义不变）→ 执行合并 → 工单 done → 承载调用 dev-accept passed 收口序列（蒸馏 → 清扫 → spec 置 done → 恰一个 [trivial] 原子提交）→ fulfilled 门停点留人。

验收 rejected → dev-ship 停下：报告终态落盘、缺陷指路 /dev-fix，主分支零污染。rejected 修复（fix 票 approved 合回）后重入 dev-ship → 重验（新报告标注重验轮次、引用前轮编号）。单独手动调 /dev-accept 的缺省形态（承载 = BASE_REF、工单全 done 门禁）语义不变，作为已合并 spec 补验收入口保留。

机制全部复用已落盘契约：v1.34 承载声明契约（编排形态门禁五条件）、passed 序列承载时点机制（dev-accept §4.4）、重验入口三条件——零新产物类型、check.sh 零改动。

## 用户故事

- 作为负责人，我想在手动路径合并确认门前看到验收报告编号、passed 终态与硬伤/瑕疵结论，以便凭完整证据做单向门决策。
- 作为仓库主人，我想让手动路径验收 rejected 的改动停在待合并分支上，以便主分支历史不被缺陷污染、协作者不拉到坏代码。
- 作为手动验收用户，我想让单独运行 /dev-accept 的缺省形态保持现状，以便已合并 spec 的补验收不受本次改造影响。
- 作为 dev-ship 用户，我想让 rejected 修复后重入 dev-ship 能重开验收报告（标注重验轮次），以便修复闭环不绕过门禁。
- 作为流程使用者，我想让手动路径与编排路径对同一交付时序语义一致，以便心智负担与审计口径统一。

## 实现决策

1. **治理顺序：先蓝图后技能**（前序 spec 20261110-b2fc 实现决策 1 同款手法）。蓝图修订先行：主册共享术语节「合并候选验收」词条修订（调用方扩展 + 重验触发源扩展）、§11.8 dev-ship 段按新链序重写、§11.9 dev-accept 补承载触发源扩展与重验入口触发源扩展、§8 决策点表 dev-ship 行同步（出口 cell 与人工门 cell）、§10.1 dev-ship 交付行同步、§11.2 sdlc 总控路由表行 3 同步、修订记录追加（v1.54 顺延；实现时如被占用则顺延取号）。随后技能正文落盘：dev-ship SKILL.md、dev-accept SKILL.md、sdlc SKILL.md 与 references/next-mode.md。
2. **dev-accept 承载契约扩展（零新形态）**：承载声明两形态不变；编排形态触发源从"dev-execute 收口链随派发声明"扩为"调用方随派发声明承载 = 合并候选（dev-execute 收口链或 dev-ship 合并确认前调用）"。编排形态门禁五条件逐条不变（spec approved + 工票全 implemented + 逐票评审 approved + 预演绿 + 当前分支 = 声明承载分支）；"预演绿"在 dev-ship 调用下由 dev-ship 链序中验收前一步的 fresh 全量检查输出承载（与编排路径收口门禁 fresh 全量检查同位语义）。dev-accept 不新增探测，声明机械可校验（当前分支 = 声明承载分支），验收报告首行形态行照旧（"承载 = 合并候选（分支）"）。
3. **dev-ship 链序重排（对齐 v1.35 排布）**：入口门禁三条件不变（重入判定、确定评审 approved、工作树干净）；pre-push 门从入口 §1.3 移至 PR 准备后合并确认前（对齐编排排布；子命令机械校验语义零改动）；全量检查（原 §3.1）前移为验收前独立步；新增合并候选验收段（实现决策 2 的 dev-ship 侧调用）；PR 准备 Evidence 增验收报告编号、终态 passed 与硬伤/瑕疵结论摘要；合并确认与执行合并语义零改动。
4. **passed 收口序列承载**：dev-ship 合并后标工单 done（落盘不提交语义照旧——ADR 0003 裁决 3 不动），随后承载调用 dev-accept passed 出口固定序列（蒸馏五路 → 清扫 → spec 置 done → 恰一个 [trivial] 原子提交，序列内容与固定序零改动——ADR 0002）→ fulfilled 门停点留人（沉默不算接受残余风险）。dev-accept §4.4 时点注记扩为"编排形态（含 dev-ship 调用）passed 判定即停，序列延后到合并后由调用方（dev-execute 收口链 / dev-ship）承载调用"。
5. **rejected 出口与重验入口触发源开放**：dev-ship 验收段 rejected → 停下，验收报告终态落盘，缺陷指路 /dev-fix，不进 PR 准备与合并确认。dev-accept 重验入口触发源从"编排重验声明"扩为"重验声明（dev-execute 收口链重验环或 dev-ship 重入随派发声明）"，三条件不变（上一份报告 rejected 终态 + fix 票 approved 合回 + 预演绿/全量绿）；新报告标注重验轮次、引用前轮报告编号，旧报告不回改不删除。dev-ship 重入判定补在途态枚举：验收报告 draft（续接验收，从没有结论的场景继续）/ rejected 终态（指路 /dev-fix；修复合回后带重验声明重入）/ passed 而未合并（跳过验收段直接进 PR 与合并确认段——已 passed 判定不回滚）/ 已合并（走 §4.3 收尾补齐，现状语义）。
6. **sdlc 总控同步**：next-mode 路由表行 3 触发条件不变（implemented 工单有 approved 评审覆盖 → dev-ship），决策点列改为"合并候选验收 rejected 停点（指路 /dev-fix）+ 合并确认（单向门）"；行 10 不变（缺省形态承接已合并 spec 补验收）。sdlc SKILL.md §1 报告结构"交付期 ship/accept"判读措辞随链序同步。
7. **全量检查复用（need A2 落实）**：dev-ship 验收前 fresh 全量检查输出同时承载编排形态五条件"预演绿"判定与 PR Evidence 证据；dev-accept 编排形态验收段不再重复跑全量（缺省形态纪律内自跑全量的语义不变）。
8. **零改动声明**：check.sh 全部子命令（pre-push 机械校验语义不变，仅技能内调用时点前移）；dev-accept 判定分级判据（硬伤/瑕疵）、介质选择三态规则、使用方走查轴装载纪律、蒸馏五路内容与固定序、缺省形态门禁两条件；dev-execute 收口链全文（need 非目标 1）；fulfilled 门停点留人语义；验收报告模板与产物契约（蓝图 §6.5）。

## 测试决策

本仓库交付物为技能纪律文本，无运行时测试框架；验证 seam 清单：

- **dev-ship 链序一致性**：SKILL.md 链序条款、蓝图 §11.8 段、need FR-6 时序保持项三方逐段比对（dual-copy-assets 同批登记先例：spec 20261110-b2fc 测试决策 2）。
- **dev-accept 承载分流判据完备性**：编排形态触发源扩展后，两调用方（dev-execute 收口链 / dev-ship）与缺省形态门禁判据互斥完备、无漏态——条文自查 + validate。
- **重验入口触发源扩展**：三条件文本在三处（dev-accept SKILL.md、蓝图主册共享术语节词条、need FR-5）一致——比对自查。
- **路由表同步**：next-mode.md 行 3 决策点列与 dev-ship 链序语义一致——条文自查。
- **整链演练**：演练仓库（前序 spec 20261110-b2fc 演练形态：真 check.sh 门禁 + 真 git worktree/hook）跑一张多票 spec 的手动路径交付，核销集成级场景（验收承载声明落报告首行、rejected 停点主分支零合并提交、重验入口手动形态、缺省形态补验收不受扰、合并后序列时序）。
- 既有同类先例：spec 20261110-b2fc（编排路径同款改造 + 演练实录）、spec 20261108-2fe1（收口自动串联）。

## 验收场景

- [FR-1 | 工单级] Given dev-ship 合并确认前调用 dev-accept 且声明承载 = 合并候选（当前待合并分支），When 入口校验，Then 按编排形态五条件放行（spec approved + 工票全 implemented + 逐票评审 approved + fresh 全量绿 + 当前分支 = 声明承载分支），不要求工票 done 与 BASE_REF。
- [FR-2 | 工单级] Given 验收 passed，When dev-ship 生成 PR 正文，Then Evidence 节含验收报告编号、终态 passed 与硬伤/瑕疵结论摘要；Given 验收 rejected 或报告 draft，When 收口推进判定，Then 不放行进入合并确认门。
- [FR-3 | 工单级] Given 验收 rejected，When dev-ship 处置，Then 停下、验收报告终态落盘、指路 /dev-fix，不进入 PR 准备与合并确认门。
- [FR-4 | 工单级] Given 单独手动调用 /dev-accept（无承载声明、无重验声明），When 入口校验，Then 缺省形态门禁语义逐条不变（工票全 done + 当前分支 = BASE_REF），报告形态行"承载 = BASE_REF"。
- [FR-5 | 工单级] Given 上一份报告 rejected 终态且 fix 票 approved 合回且 fresh 全量绿，When dev-ship 重入随派发带重验声明，Then dev-accept 开新验收报告（标注重验轮次、引用前轮报告编号），旧报告不回改不删除；Given 无重验声明的调用，When 入口校验，Then "rejected 即终态不重开"门禁原样。
- [FR-6 | 工单级] Given 重排后的 dev-ship 链序条款，When 通读顺序，Then 票 done、蒸馏、清扫、spec 置 done、fulfilled 门全部位于执行合并之后，passed 判定即停不即时走序列，合并前无 fulfilled 确认停点。
- [FR-1 | 集成级 | 人工：整链演练由真实 dev-ship 会话驱动，链序时点无脚本化承载票] Given 演练 spec 工票全 implemented 且逐票评审 approved，When 走 /dev-ship，Then 合并确认前在待合并分支上执行验收，验收报告「场景结果」节首行形态行声明承载 = 合并候选（当前待合并分支，非 BASE_REF），passed 后才进入合并确认。
- [FR-3 | 集成级 | 人工：rejected 停点与主分支零污染需人在环观察] Given 演练首轮验收 rejected，When 处置，Then dev-ship 停在验收停点、`git log BASE_REF` 无该分支合并提交、报告终态落盘并指路 /dev-fix。
- [FR-5 | 集成级 | 人工：整链演练由真实 dev-ship 会话驱动] Given fix 票修复合回且 fresh 全量绿，When 重入 /dev-ship，Then 开具新验收报告（重验轮次标注、引用前轮编号），passed 后进入 PR 准备与合并门。
- [FR-2 | 集成级 | 人工：单向门拒绝语义需人在环观察] Given 负责人在合并确认拒绝合并，When 处置，Then 停在合并门、盘上状态即现状、不强推不清理、已 passed 的验收判定不回滚。
- [FR-4 | 集成级 | 人工：缺省形态对照需真门禁实测] Given 已合并 spec 单独调 /dev-accept，When 入口校验，Then 缺省形态放行且报告形态行"承载 = BASE_REF"，行为与改造前一致。
- [FR-6 | 集成级 | 人工：整链演练由真实 dev-ship 会话驱动] Given 全流程验收 passed 且负责人确认合并，When 合并完成，Then BASE_REF 含交付内容，票 done、蒸馏、清扫、spec 置 done 在合并提交之后发生，fulfilled 门为合并后停点。

## 非目标

- 不动编排路径 v1.35 链序——dev-execute 收口链零改动（need 非目标 1，用户原话"execute 技能的流程是正确的"）。
- 验收承载不迁移到部署/集成环境（need 非目标 2 承接）。
- 不引入手动路径自动重验环——rejected 停下指路 /dev-fix，人驱动（need 非目标 3 / 拍板 D2）。
- 缺省形态（合并后补验收）行为不改动（need 非目标 4 / 拍板 D3）。
- dev-accept 判定分级判据、介质选择三态、走查轴装载纪律的任何改动（need A1/A2 之外零改动声明）。

## 备注

- 输入：need 20261211-16cf（confirmed 2026-12-11，聚合单 #359）。拍板 D1–D4 已折入 FR-1 / FR-3 / FR-4 / FR-5 与方案段。
- 前序依赖：本 spec 是 need 20261110-f628 / spec 20261110-b2fc 的路径对齐续作——承载声明契约（v1.34）、编排形态门禁五条件、passed 序列承载时点机制、重验入口三条件均复用其已落盘机制。
- 治理顺序：蓝图修订先行（修订记录顺延 v1.53 → v1.54），随后技能正文落盘。
- 分轮拍板：round 1 覆盖 need 全部 6 FR——链序重排是链的整体时序变更，拆轮断链（前序 spec 20261110-b2fc 分轮拍板同款理由）；A1 已在 need 层拍板承接、A2/A3 已落实现决策 7 / 3 / 5，round 2 留 A1 实战观测。

done: 2026-12-11
