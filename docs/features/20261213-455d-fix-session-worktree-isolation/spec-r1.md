---
id: 20261213-0935
status: done
need: 20261213-455d
round: 1
created: 2026-12-13
approved: 2026-12-13
done: 2026-12-13
---
# fix 修复会话 worktree 隔离落地（dev-implement 入口建现场 + dev-ship 合并后清理）

## 问题陈述

用户视角：报告缺陷走 /dev-fix 修复时，修复代码直接改在主工作区当前分支上。同时开
两个修复（两个会话各跑一个 /dev-fix），双方在同一个工作区里改文件——A 的半成品
状态让 B 的全量门禁打红、B 的未提交改动混进 A 的提交、两人的提交挤在同一条分支
历史无法区分、票状态互相误改。修复越多并发越乱，且无任何隔离机制兜住。

## 方案

处置 = 现在修的 fix 票，修复链开工时默认先建隔离现场再改码：现场落
`<repo>-runs/<票ID段>-fix/`、分支 `fix/<票ID段>`（need 20261213-455d D4 拍板的
新命名段，位置与建步全套沿用 worktree 全生命周期约定，即 need 20261205-4410）。
现场内提交物化过程档过 commit-msg 门（ADR 0003 既有物化机制收编，门禁零改动）。
用户显式要求时豁免：主工作区直修、票 Progress 留痕（need D2 拍板）。
合并（dev-ship 单向门）后现场自动清理：同步评审报告回主工作区 → 票置 done →
清现场（need D3+D5 拍板）。清扫工具归属反推认 `fix/` 段，忘清残留按既有白名单
安全集合回收。

## 用户故事

1. 作为发起 /dev-fix 的用户，我想要修复默认在隔离现场推进，以便并发多个修复互不干扰。
2. 作为同时跑两个修复的用户，我想要各修复的门禁与提交基于各自现场，以便对方半成品
   不打红我的门禁、不混进我的提交。
3. 作为发起轻量修复的用户，我想要显式拒绝建现场时被尊重（豁免留痕可审计），
   以便单个小修复不被隔离流程拖累。
4. 作为中断后续接修复的用户，我想要从盘上现场续办不重复建现场，以便不丢工作。
5. 作为合并修复的用户，我想要合并确认后现场自动清理、评审报告不丢失，以便不留残余
   且评审证据可查。
6. 作为清扫残留的用户，我想要 sweep 认得 fix 现场，以便一键回收忘清的已合并残留。

## 实现决策

1. **建现场承载点 = dev-implement 入口分叉（FR-1 / FR-3）**：工单 `type: fix` 的
   开工在既有入口门禁（票 ready / spec approved / 依赖齐）全部通过、票翻
   `in-progress` 之后，先核对隔离现场——无现场 → 问人（默认建议建现场；用户显式
   拒绝 → 豁免，见决策 6）→ 按分册建现场（建前 `git worktree list` 查重 →
   `git worktree add` → 建后核对条目在位）→ 物化（决策 3）→ 在现场目录内推进；
   有现场 → 视为重入续办，进现场不重建（need U3；票 ready 但现场在的失配态亮牌
   一次后按现场续办并把票对齐 in-progress）。dev-fix 出口契约零改动（仍立即调
   dev-implement）；feature 票与手动直调路径零改动（need D1）。
2. **现场推进语义（FR-1）**：现场在盘时，实现、测试、提交、`check.sh all` 一律在
   现场目录内进行，主工作区保持零改动；票状态翻转落在物化副本上（commit-msg 门
   据此放行现场内提交）。dev-review 在现场内跑，评审报告落现场的 reviews 目录。
3. **物化收编 ADR 0003（FR-1 过门前提）**：建现场后立即把主工作区过程档目录全集
   盘上复制进现场——docs/tickets、docs/reviews、docs/acceptance、docs/overviews
   四目录（与 .gitignore 忽略清单与 ADR 0003「清单 = 门禁输入目录全集」对齐，
   不新增不改清单）；副本 untracked 不进任何提交。现场内提交带 `[#<fix票ID段>]`，
   commit-msg 门按物化副本的 in-progress 状态放行——门禁与 hooks 零改动（查证：
   `[#YYYYMMDD-4hex]` 形态已支持、票解析认谱系前缀文件名）。
4. **命名段（FR-2）**：分支 `fix/<fix票ID段>`、目录 `<fix票ID段>-fix/`（目录名与
   分支名同构，`/` 段写作 `-`，4410 同构规则实例）。4410 分册命名表加 `fix/` 行
   （使用路径 = fix 修复会话）；`wt_owner()` 归属反推加 `fix/` 段映射（归属列值
   `fix`），check.sh 与其生成源 assets 双态同步（f264 决策 3 同款 dual-copy-assets
   纪律）。
5. **清理 = dev-ship 合并单向门后惯例延伸（FR-5）**：dev-ship 对 fix 票执行合并
   （用户确认的单向门）后，收口序列加三步：同步评审报告回主工作区 reviews 目录
   （ADR 0003 裁决 4 同款）→ 主工作区票置 done（盘上落盘不提交，ADR 0003 裁决 3
   同款）→ 清现场（先 `git worktree remove` 后 `git branch -d`，分支已合并放行、
   拒删即停问人，末一个现场清完目录空则移除目录——4410 U4 全套顺序）。合并前
   清理意图被清理门拒绝（need E4.1：返工需要现场）。`-D` / `--force` 不进机械路径。
6. **豁免形态（FR-1 异常流）**：用户显式拒绝建现场 → 票 Progress 留痕「用户显式
   豁免，主工作区直修」+ 并发互踩风险亮牌一次，用户坚持即修；豁免会话不建现场
   不物化，走 dev-implement 现行主工作区路径，行为零变化。风险单向落在豁免侧
   （need E2.1）。
7. **清扫识别（FR-6）**：`worktree list` 对 `fix/` 前缀现场归属列显示 `fix`；
   `worktree sweep` 白名单判别零改动（信号判别前缀无关已证——已合并干净 fix 残留
   被回收，未合并/有未提交改动者列出不动）。输出行格式不变，归属枚举值扩一档。
8. **蓝图治理先行（先改文档再改技能）**：sdlc-skills-blueprint.md 先行修订三处——
   dev-implement 条目加「fix 票入口建现场分叉」段、dev-ship 条目加「fix 票合并后
   清现场」收口段、worktree 命名规则条目（4410 落地记录处）加 `fix/` 段行；技能
   条文（dev-implement / dev-ship 两处 SKILL.md）随后同批落地。dev-fix 条目与
   SKILL.md 零改动。「fix 现场」术语按双语态登记蓝图主册共享术语节（同批）。
9. **既有语义零改动声明**：commit-msg 门与 l4-guard 零改动（决策 3 查证）；4410
   分册除命名表加行外零改动；`run/`、`adhoc/` 段语义与 dev-execute、手动会话路径
   零改动；ADR 0003 零修订——fix 现场是其物化机制的第二个使用路径，无新裁决。

## 测试决策

seam 清单（既有同类测试作先例）：

- `wt_owner()` fix 段归属单测：临时仓 fixture 建 `fix/` 前缀现场，断言 list 归属
  列 = `fix`；sweep 对已合并干净 fix 残留回收、未合并 fix 现场列出不动。先例：
  f264 的 worktree 子命令判别函数单测（临时仓 + worktree add 同款手法）。
- 双态一致性：assets 生成源与仓库 `.sdlc/check.sh` 的 worktree 段一致（静态 diff
  断言，既有 dual-copy-assets 先例）。
- 条文挂链静态断言（文件即契约形态，先例 ci-workflow.test.ts）：4410 分册命名表
  含 `fix/` 行；dev-implement SKILL.md 含建现场分叉条文锚；dev-ship SKILL.md 含
  合并后清现场条文锚；蓝图三处修订锚；GLOSSARY / 蓝图主册「fix 现场」词条。
- 物化过门演练：临时仓 fixture——主工作区票翻 in-progress → 建现场 → 物化四目录
  → 现场内 `git commit` 带 `[#<票ID段>]` → commit-msg 门放行；未物化对照组被拦截
  （fail-loud 语义回归）。先例：setup-workspace 物化清单演练（ADR 0003 实证手法）。
- 并发隔离演练（双现场 fixture）：两个 fix 现场各自提交、各自跑门禁，断言主工作区
  与对方现场零波及（need 痛点四项核销载体）。

## 验收场景

- [FR-1 | 工单级] Given 处置 = 现在修的 fix 票入口门禁通过且票已翻 in-progress，
  When 开工核对现场，Then 默认建议建现场、确认后现场落 `<repo>-runs/<票ID段>-fix/`
  且过程档四目录已物化，改码在现场目录内进行。
- [FR-1 | 工单级] Given fix 票开工且用户显式拒绝建现场，When 豁免，Then 票
  Progress 留痕豁免记录，修复走主工作区现行路径且行为零变化。
- [FR-1 | 工单级] Given 同一 fix 票已有现场在盘（中断重入），When 再开工，Then
  不重建现场、进既有现场续办；票 ready 与现场在盘失配时亮牌一次并按现场对齐。
- [FR-1 | 工单级] Given 两个 fix 会话各持现场，When 各自提交并跑全量门禁，Then
  主工作区零改动、对方现场零波及、提交各在各的分支（need 痛点四项核销）。
- [FR-2 | 工单级] Given fix 票 ID 段 `X`，When 建现场，Then 目录名 `<X>-fix/`、
  分支名 `fix/<X>`，目录名与分支名可机械互推（同构）。
- [FR-3 | 工单级] Given 目标分支或目录名已有同名现场且非同票重入，When 建现场，
  Then 建前三查命中即中止并列出现场供选复用/清扫/换名（fail-loud，不静默覆盖）。
- [FR-4 | 工单级] Given feature 票经 dev-implement 开工，When 入口分叉判定，Then
  不建现场不物化（现状路径零变化）。
- [FR-5 | 工单级] Given fix 现场修复已验收 passed 且合并已执行，When dev-ship
  收口，Then 评审报告同步回主工作区、主工作区票置 done（无 `[trivial]` 提交）、
  现场按先 remove 后 `-d` 清理，`git worktree list` 与目录均无该现场痕迹。
- [FR-5 | 工单级] Given fix 现场修复未合并（验收未 passed 或合并未执行），When
  出现清理意图，Then dev-ship 不执行清理（清理门拒绝，现场保留供返工）。
- [FR-5 | 工单级] Given 清理时现场分支未合并或有未提交改动，When 执行清理，Then
  git 拒删即停问人，`-D` 与 `--force` 未出现在任何机械路径。
- [FR-6 | 工单级] Given `fix/` 前缀现场在盘，When `worktree list`，Then 该现场
  归属列显示 `fix`，输出行格式与既有两段现场一致。
- [FR-6 | 工单级] Given 已合并且无未提交改动的 fix 残留现场，When `worktree
  sweep`，Then 被回收（remove + `-d`）；Given 未合并的 fix 现场同盘，When sweep，
  Then 列出不动且 exit 0（白名单语义回归）。
- [FR-1 | 集成级 | 人工：真实 fix 链（dev-fix→dev-implement→dev-review→dev-ship）
  的 Skill 链会话级演练无法进自动化测试，由验收会话在真实仓库实操] Given 真实
  缺陷报告，When 走完整修复链，Then 全程现场隔离、现场内提交过门、合并确认后
  自动清场、sweep 无残留。
  （2026-12-13 验收实测边界补记，验收报告 20261213-f6c6 passed：演练票为构造工单
  （零 tracker 副作用形态）；实操止于合并确认门（单向门全模式留人）——隔离 / 物化
  过门 / 现场内评审 / 清理门拒绝 / sweep 归属与保留全段实操实证，「合并确认后自动
  清场」段由承载票 20261213-2580 fixture 四例自动化实证 + §4.4 条文锚承载；演练
  现场 `20261213-acc1-fix` 留盘作 FR-5 未合并态活证据。）

## 非目标

- feature 票与手动直调 /dev-implement 路径不建现场（need D1；另立 need 可后续补）。
- dev-quick-implement `quick/` 分支语义不动（4410 Q5 既有拍板延续）。
- 不做自动 GC，清扫仍走 4410 白名单 + 人判（4410 D4 延续）。
- commit-msg 门、l4-guard、ADR 0003、dev-execute run/ 语义零改动（实现决策 9）。
- dev-fix SKILL.md 与蓝图 dev-fix 条目零改动（出口契约不变）。

## 备注

- need 覆盖：FR-1～FR-6 全覆盖，无孤儿 FR；异常流 E1.1/E1.2/E2.1/E2.3/E3.1/
  E3.2/E4.1/E4.2/E4.3/E5.1/E5.2 逐条落实现决策与验收场景（E2.2 同票并发归 E1.2
  重入、E3.3 悬空走 4410 既有归置）。
- 分轮拍板（2026-12-13 用户确认）：round 1 全量 FR-1～FR-6。理由：need 假设与风险
  表残余风险均已显式接受、无高风险项可圈 MVP；FR 间强耦合（建现场依赖命名段、
  清理与清扫识别依赖现场存在），切片交付会产出「建了现场但 sweep 不识别」中间态。
- 建现场承载点归置说明：need 场景 U1 Actor 写「dev-fix 会话」，本 spec 落
  dev-implement 入口分叉——不属偏离：need FR-1 只约束「修复链开工前现场在位」，
  need 明说承载点归 spec；dev-fix 与 dev-implement 经 Skill 链同会话推进，Actor
  语义一致。入口分叉收益：U3 重入天然归入口判定、dev-fix 契约零改动。
- ADR 0003 收编声明：物化四目录全集、状态盘上语义、done 落盘不提交、评审报告
  同步四裁决全部复用；fix 现场是既有机制第二个使用路径，ADR 零修订。
- 蓝图治理先行：实现拆票时蓝图三处修订先行或同票先行段承载（先改文档再改技能），
  技能条文随后。
