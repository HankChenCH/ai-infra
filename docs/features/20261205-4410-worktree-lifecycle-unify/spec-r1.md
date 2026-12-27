---
id: 20261205-f264
status: done
need: 20261205-4410
round: 1
created: 2026-12-05
approved: 2026-12-05
done: 2026-12-05
---
# worktree 全生命周期约定落地（条文分册 + check.sh worktree 子命令）

## 问题陈述

worktree 在不同会话间用法不一：有的在仓库工作树内建、有的在上层随手建；命名随会话自定、
无法从名字反推归属；会话结束忘清理则残余目录持续积累，且无从机械辨认"在办现场 vs 垃圾
残留"。dev-execute 已有一套 run worktree 约定但仅约束自身编排运行，手动会话与其余技能
路径零约束——错建位置的残余、忘清理的目录没有任何机械兜底。

## 方案

把 dev-execute 现有约定提升为仓库级通用约定（worktree 全生命周期约定）：凡建 worktree
必落仓库同级 `<repo>-runs/`，分支前缀按使用路径分段（`run/<spec-id>` dev-execute、
`adhoc/<slug>` 手动会话），目录名与分支名同构、从名字可反推归属。约定条文落
docs/standards/ 分册并在 CODING_STANDARDS.md 与 AGENTS.md 挂指针；check.sh 新增
`worktree` 子命令承载机械面——`list` 只读列举全部 worktree（合规位 / 野位 / 悬空 +
状态信号），`sweep` 按白名单安全集合（分支已合并 + 无未提交改动 + 悬空元数据）一键
回收，非安全项列出不动。dev-execute 既有纪律零改动。

## 用户故事

- 作为手动开会的开发者，我想要一条可推导的建 worktree 规则（位置与命名），以便不必每次
  临场决定"建在哪、叫什么"。
- 作为手动开会的开发者，我想要一条清扫命令，以便忘清理的残余一条命令回收、且绝不误删
  在办现场。
- 作为跨会话接手的 AI 执行者，我想从 worktree 名字反推归属与用途，以便中断后直接续办、
  不重复建现场。
- 作为 dev-execute 编排者，我想保持既有 run worktree 纪律不变，以便已验收行为零回归。
- 作为评审人，我想让 worktree 违约（野位 / 乱名）成为可评审项，以便约定有标准轴兜底。
- 作为多仓工作区使用者，我想让约定在成员子仓库各自成立，以便多仓形态无需特判。

## 实现决策

1. **条文承载（FR-1 / FR-2 / FR-4）**：新分册 `docs/standards/worktree-lifecycle.md`
   承载约定全文，骨架 = need 场景节 U1–U5 五用例：位置规则（`<repo>-runs/` 与仓库根
   平级，根按 toplevel 推导）、命名规则（前缀分段 + 目录名与分支名同构）、建 / 用 /
   清 / 扫四步流程、白名单安全集合定义、野位非法性与迁移指引；CODING_STANDARDS.md
   索引登记（评审标准轴）；AGENTS.md 常规区（非哨兵区）加一行指针，覆盖非技能驱动的
   手动会话。
2. **机械工具（FR-3）**：`.sdlc/check.sh` 新增 `worktree` 子命令，两动作：
   - `worktree list`：只读。逐条显示路径 / 分支 / 归属（前缀反推）/ 状态信号（未提交
     改动、未合并提交、悬空 `prunable`、野位标记）；末行显示主工作区状态信号
     （E2.1 可见性承载）。
   - `worktree sweep`：白名单安全集合回收——悬空项 `git worktree prune`；工作树无
     未提交改动且分支已合并（merge-base 判定）的现场 `git worktree remove` +
     `git branch -d`；其余列出不动、exit 0；`-D`、`--force`、时间阈值不存在于命令面。
3. **生成源双态**：子命令落在 `skills/setup-workspace/assets/check.sh` 与仓库
   `.sdlc/check.sh` 双态同步（dual-copy-assets 纪律）；setup-workspace 测试跟改。
   不新增门禁输入目录——物化清单（ADR 0003）不动，sweep / list 均在主工作区运行、
   无 worktree 内物化交互。
4. **既有语义零改动（业务目标 3）**：dev-execute run-mechanics §1 命名与放置条文原样
   保留，分册交叉引用其为 `run/` 实例；重入判定与 §8.6 清理顺序不变。sweep 对 `run/`
   前缀现场同样适用白名单判别——只处理"已合并且干净"者（合回后的收口残余），验收未
   passed 未合并者必列不动，与 §8.6"验收未 passed 且合并未执行不清理"互补不冲突。
5. **多仓形态（Q7 归置）**：`<repo>-runs/` 按 `git rev-parse --show-toplevel` 推导，
   与仓库目录平级；多仓工作区（spec 0009）成员子仓库各自成立，无需特判。
6. **dev-quick-implement（D6 / Q5 归置）**：零改动——维持不建 worktree、`quick/`
   分支保留不清理；分册以"管形态不管时机"一句话声明其为显式实例。

## 测试决策

seam 清单（既有同类测试作先例）：

- check.sh `worktree` 子命令：判别函数单测——临时 git 仓 fixture 构造四态现场（已合并
  干净 / 未合并 / 有未提交改动 / 悬空），断言 list 四态标记与 sweep 只收安全集合；
  输出格式按行前缀断言（parse-normalization 纪律）。先例：setup-workspace
  tests/legacy_stream.py 物化清单演练（临时仓 + worktree add 同款手法）。
- sweep 幂等：安全集合清空后重跑 exit 0 且零动作。
- 双态一致性：assets/check.sh 与 .sdlc/check.sh 的 worktree 段一致（dual-copy-assets
  静态断言先例：GLOSSARY 模板整文件复制同步）。
- 条文挂链：CODING_STANDARDS.md 索引含分册行、AGENTS.md 指针行存在（静态锚断言，
  先例：ci-workflow.test.ts 文件即契约形态）。
- setup-workspace 测试面：run-tests.sh / legacy_stream 增 worktree 子命令演练段，
  equivalence_index 锚同步（既有锚同步纪律）。

## 验收场景

- [FR-1 | 工单级] Given 仓库根下按约定建现场，When 创建完成，Then worktree 落于
  `<toplevel>-runs/` 且 `git worktree list` 可见该条目。
- [FR-1 | 工单级] Given 当前目录为仓库子目录，When 推导建现场位置，Then 仓库根按
  toplevel 推导、现场落仓库同级，不落子目录内（E1.2）。
- [FR-2 | 工单级] Given 手动会话以 slug `fix-header` 建现场，When 创建完成，Then 目录
  为 `<repo>-runs/` 下 `adhoc-fix-header`、分支为 `adhoc/fix-header`，目录名与分支名
  同构。
- [FR-2 | 工单级] Given 已存在 `adhoc/fix-header` 现场且非同归属重入，When 再建同名，
  Then 拦截并列出现有现场供选复用 / 换名 / 清扫，不静默覆盖（E1.1）。
- [FR-3 | 工单级] Given 盘上存在四态现场各一（已合并干净 / 未合并 / 有未提交改动 /
  悬空元数据），When `worktree list`，Then 四态各自标出归属与状态信号，悬空项标
  `prunable`。
- [FR-3 | 工单级] Given 同上四态，When `worktree sweep`，Then 仅已合并干净现场被移除
  （含分支）、悬空元数据被 prune，其余两态列出不动且 exit 0（E5.1 / E3.1）。
- [FR-3 | 工单级] Given 现场分支未合并（含 `run/` 前缀现场验收未 passed 情形），When
  `worktree sweep`，Then 该现场保留且输出标"未合并"，不做强删（E4.1）。
- [FR-3 | 工单级] Given 现场有未提交改动，When `worktree sweep`，Then 该现场保留且
  输出标"未提交改动"，`--force` 未被使用（E4.2）。
- [FR-3 | 工单级] Given 安全集合已清空，When 再跑 `worktree sweep`，Then exit 0 且
  零动作（幂等）。
- [FR-3 | 工单级] Given 存在不在 `<repo>-runs/` 的野位 worktree 且已合并干净，When
  sweep，Then 野位被回收；若不满足安全集合则标"野位"列出不动（E5.2）。
- [FR-4 | 工单级] Given 分册落盘，When 读 CODING_STANDARDS.md 与 AGENTS.md，Then
  各含指向分册的指针行，且 AGENTS.md 哨兵块未被触碰。
- [FR-4 | 工单级] Given 主工作区有未提交改动，When `worktree list`，Then 末行显示主
  工作区状态信号，主工作区条目不计入现场清单（E2.1 可见性承载）。
- [FR-3 | 集成级 | 承载票 NNNN] Given 多仓工作区（根 + 两个成员子仓库），When 在各
  成员仓内跑 list / sweep，Then 各成员仓 `<子仓>-runs/` 独立成立、互不串扰（Q7）。
- [FR-3 | 集成级 | 承载票 NNNN] Given dev-execute 真实运行合回后的 `run/` 现场（分支
  已合并、工作树干净），When `worktree sweep`，Then 现场与运行分支被回收，且既有重入
  判定与 §8.6 清理语义不受影响（实现决策 4 并存性）。

## 非目标

- 自动 GC 与时间阈值判别（D4 / D8 拍板不做）。
- `git branch -D` 与 `worktree remove --force` 进机械路径（E4 拍板禁止）。
- `quick/<spec-id>` 分支清理纳入（Q5 拍板不纳入，dev-quick-implement 零改动）。
- dev-execute 既有条文重写——只交叉引用不搬移（业务目标 3）。
- 使用时机强制（D6 管形态不管时机）。
- 存量野位的一次性迁移脚本——存量清理归 sweep 人判，不做专项迁移工具。

## 备注

- need：20261205-4410（status: confirmed，开放问题清零）；round 1 范围 = 全量一ship
  （条文 + 工具 + 双态同步，用户拍板 2026-12-05）。
- 术语「worktree 全生命周期约定」已登记蓝图主册共享术语节（定稿同批）。
- 无设计产物、无调研报告——探索结论直接入实现决策；ADR 0003（物化）与本 spec 无冲突
  （不新增门禁输入目录）。
