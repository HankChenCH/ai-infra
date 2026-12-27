---
name: dev-ship
description: 把已通过评审的分支交付出去：合并候选验收前置、准备 PR、经用户确认后合并，合并后把工单标 done 并承载收口序列。当用户要求合并、发 PR、交付、上线这批改动、把工单标 done 时使用。
---

# dev-ship：合并与交付

你只做一件事：把**一支评审已批准的分支**变成**合并候选验收通过后合入主干、工单全部 done 的交付**。
其余一切（没评审就要合并、验收未 passed 就放行合并门、替用户拍板合并、动 spec 状态）一律拒绝。
拒绝不是失礼，是本技能的职责。

## 0. 前置：工作区校验

- 仓库根目录必须存在 `.sdlc/check.sh`（由 /setup-workspace 生成）。
- 不存在 → 停止："本仓库未接入开发流程，先运行 /setup-workspace"，不做任何交付。

## 1. 入口门禁（全部通过才继续）

1. **重入判定先行**（按需求文件夹内 acceptance 盘上报告与合并状态判在途态）：
   - 当前 HEAD 已合入 BASE_REF（`git merge-base --is-ancestor` HEAD <BASE_REF>）→
     合并已完成，跳到 §4.3 收尾：工单没标 done 就补标，已全部 done 就走衔接出口
     （报告已 passed → 承载收口序列与 fulfilled 门；报告 rejected → 缺陷指路
     /dev-fix，重开归 dev-accept 重验判据，本技能不承载；无报告 → 补验收入口，
     见 §4.3）。
   - 未合并而需求文件夹内已有本 spec 验收报告：`status: draft` → 续接验收，从没有
     结论的场景继续（§3.2）；`status: rejected`（终态）→ 停，指路 /dev-fix——修复合回
     （fix 票 approved 合回）后重入，带重验声明走 §3.2 重验；`status: passed` → 验收段
     不重跑（已 passed 判定不回滚），直接从 §3.4 准备 PR 续接（fresh 检查证据缺失时
     补跑 §3.1）。
   - 无报告 → 正常链序继续。
2. **确定评审**：在需求文件夹内（`review-*.md`）找覆盖当前分支 implemented 工单的评审
   （`branch` 字段定位分支），`status` 必须是 `approved`。找不到 → 停止并转述
   缺什么："ticket 0007 还没有 approved 评审覆盖，先 /dev-review 出报告"；
   还是 draft → "评审 0002 还是 draft，先 /dev-review 走完三轴清零"。
3. 工作树必须干净（`git status --porcelain` 为空）；不干净 → 停下，让用户先处理。
4. **入口读主干健康（观测点①，红即停）**：入口门禁通过后读 BASE_REF 最近一次 CI
   run 的终态。GitHub / GitLab 出口用 `gh` / `glab` 等价命令（GitHub 实证形态：
   `gh run list --branch <BASE_REF> --limit 1`，status `completed` 即终态，conclusion
   读 `success` / `failure`；运行中 status `in_progress`、conclusion 为空——未终态
   不作判，等至终态再读）；local 出口或仓库无 CI 工作流 → 如实声明「无 CI 观测面」
   后跳过读数，不虚构终态、不拦截。终态非 success → **停下报告红项、指路修红**；
   用户显式豁免并在 PR Evidence 留痕后才续接，**沉默不算豁免**——修红交付自身经
   豁免续接。

## 2. 装载上下文

按顺序读：approved 评审全文 → 各工单及其 spec 的对应验收标准 → `git log/diff
<merge-base>..HEAD` 摘要。**再用 Skill 工具装载 ref-git-commit**：PR 描述与合并
信息的写法以它为准（工单引用语法随平台，平台编号 ≠ 盘上编号）。

然后用三五句话向用户复述：要交付哪几张工单、大致动了什么、链序怎么走
（fresh 全量检查 → 合并候选验收 → PR → PR 检查终态门 → pre-push → 合并门）。
有偏差，用户此刻纠正的成本最低。

## 3. 合并候选验收与 PR 准备

### 3.1 fresh 全量检查（验收前独立步）

运行 `.sdlc/check.sh all`（全量 lint / typecheck / test），必须全绿。仓库没有
定义任何检查命令 → 这本身就是发现：如实告知用户，不静默跳过。本次输出同时承载
两处证据、不重复跑：§3.2 dev-accept 编排形态门禁五条件的"预演绿"判定（随派发单
附上），与 §3.4 PR Evidence 的检查输出。

### 3.2 合并候选验收（合并前的放行段，义务）

**用 Skill 工具调用 dev-accept**，随派发声明**验收承载 = 合并候选 = 当前待合并
分支**，spec 编号随派发单直达（分支上工单的 `spec:` 关联；多张 spec 同分支时逐张
派发，全部 passed 才续接），派发单随附 §3.1 fresh 全量检查输出作门禁五条件的
"预演绿"证据。dev-accept 按编排形态执行纪律全文（先自动化段后人工段），五条件
机械满足：spec approved、工票全 implemented、逐票评审 approved 在盘、预演绿 =
§3.1 输出、当前分支 = 当前待合并分支。
**passed 判定即停——不即时走 dev-accept 收口序列**（蒸馏/清扫/置 done 时点延后
到合并后，§4.3 承载）。

### 3.3 rejected 出口与重验

验收 rejected → **停下**（验收报告终态落盘，dev-accept 纪律），缺陷指路
/dev-fix，**不进 §3.4 PR 准备与合并确认门**——rejected 的改动停在待合并分支上，
主分支零污染。fix 票 approved 合回后重入：§1.1 判定 rejected 终态在盘，重入带
**重验声明**（上一份报告 rejected 终态 + fix 票 approved 合回 + §3.1 fresh 全量
绿）再调 dev-accept——开新验收报告（标注重验轮次、引用前轮报告编号，旧报告不回
改不删除）。自动重验环不设——重验由人驱动（rejected 停下是停点，不是回路）。

### 3.4 准备 PR

验收 passed 后写 PR 正文，三节固定：
- `## Summary`：伪代码 / 调用树 / 文件树 / mermaid，选**最小可表达**的视图讲清改动。
- `## Evidence`：Before/After 证据——引用 §3.1 全量检查的输出、关键测试结果或
  截图，**加验收报告编号、终态 passed 与硬伤/瑕疵结论摘要**；入口主干红经用户
  显式豁免续接的（§1.4），本节写明豁免留痕（红项与豁免）——豁免未经留痕不得
  续接合并段。
- `## Merge Danger`：单向门 / 双向门判定 + 影响半径（谁依赖它）。判定对象是**改动本身的功能可逆性**——合入后回滚的路径与代价（revert 即净 / 需数据迁移或对外接口回滚 / 需下游配置联动）；分支与工票清理是每次合并都发生的流程惯例，不作判定依据。
落点跟 `.sdlc/config.sh` 里 setup 定下的 `TRACKER` 走，不自行预设：
- `github` / `gitlab` → push 分支，用 `gh` / `glab` 创建（或更新）PR；CLI 未认证
  → 明确告知，抛决策问题（默认建议回落本地合并），不静默降级。
- `local`，或 `codeup`（publish 适配器只做产物投影，不承载 PR 创建）→ 把正文作为合并清单在会话中完整
  呈现，不让用户盲批。

### 3.5 PR 检查终态门（观测点②，红即停）

PR 准备后、pre-push 门与合并确认前：**等 PR 自身检查至终态**（GitHub：`gh pr
checks <PR 号>`——逐检查列 name / state / 耗时 / 链接，state `pass` / `fail` 为
终态、`pending` 未终态；`--watch` 等待检查至终态，检查 pending 时退出码 8）。
**未终态不进合并确认**——不以「还没出结果」放行。终态非 success → 停下报告红项，
指路 /dev-fix，不进 pre-push 门与合并确认。

### 3.6 pre-push 门

`.sdlc/check.sh pre-push` 必须通过——它机械校验分支上全部 implemented 工单都有
approved 评审覆盖（子命令机械校验语义不变，仅调用时点自入口移至此——PR 后、合并
确认前）。不过 → 停下转述缺口，指路 /dev-review 补齐；覆盖不齐不进合并确认。

## 4. 合并与收尾

### 4.1 合并确认（单向门，必须问人）

抛出决策问题，带默认建议，一次问清：① 合并方式（merge commit / squash /
fast-forward，跟仓库历史约定给建议）；② 是否打 tag（默认不打——发布点 tag 的
语义化版本与 CHANGELOG 归 dev-release）。**用户显式确认才执行；沉默或"都行"
不算确认。** 拒绝 → 停在合并门，盘上状态即现状，不强推、不清理，已 passed 的
验收判定不回滚。

### 4.2 执行合并

TRACKER 指向平台且 PR 已建 → 按确认的方式在平台合并；否则本地执行：push 分支 →
切到 BASE_REF → 按确认方式合并（merge commit 首行讲清合入什么，squash 按首行
规范重写，fast-forward 历史即提交本身，见 ref-git-commit）→ push BASE_REF。

执行合并完成后：**观测 BASE_REF 触发的 run 至终态（观测点③，红即停）**（GitHub：
`gh run watch <run-id> --exit-status`——观测 run 至完成、失败退非零；或
`gh run view <run-id> --json status,conclusion` 轮询至 status `completed` 读
conclusion），**结论写入收口留痕**（PR Evidence 或工单 Progress）。终态红 →
停下报告红项，**收口序列（§4.3）不带主干红继续**。

### 4.3 工单 → done 与收尾承载（合并后）

1. 同步本地 BASE_REF（平台合并过就先 pull），逐张把本次交付覆盖的工单 frontmatter
   `status` 改为 `done` 并追加 `done: <今日>`；每张跑 `.sdlc/check.sh validate`
   与 `publish`。状态变更**落盘不提交**（ADR 0003 裁决 3：过程档无可提交内容，
   审计链 = tracker 投影 + 源码 `[#NNNN]` 引用 + 盘上状态）。
   投影按 METHOD「投影约定」执行：config.sh TRACKER=codeup 且会话有 Codeup MCP 工具走 MCP 路径零 REST 配置，其余一律走 REST 适配器同口径，失败警告跳过 exit 0 不阻断。
2. 验收报告已 passed（正常链序合并后的必经步）→ **承载调用 dev-accept passed
   出口固定序列**（内容与固定序不变，按 dev-accept §4.4 执行，时点由本段承载）：
   蒸馏五路（need 假设验证与残余风险折回 → spec「验收场景」修订 → ADR →
   standards/ → 蓝图回写）→ 清扫（删除该 spec 名下全部过程档：tickets / overviews / reviews；验收报告为验收留存档，收口后留盘、不在清扫面）→
   spec 置 done（frontmatter 改 `done`、追加 `done: <今日>`，validate 必须过、
   publish 照旧）→ 恰一个 `[trivial]` 原子提交（蒸馏编辑 + 清扫删除 + 置 done
   合为一次提交，不产生中间态提交；流程状态落盘，不是绕门禁——dev-retro 可审计）。
3. 序列完成后处理 need（有 need 时）——**fulfilled 门（停点留人，沉默不算接受
   残余风险）**：成功标准逐条核销，残余风险为空或逐条经用户显式接受 → need
   `status` 改 `fulfilled`、追加 `fulfilled: <今日>`；存在未核销标准或未接受
   风险 → 抛决策问题："开不开下一轮？"（默认建议按残余风险性质给——建议开则
   下一轮从 /dev-spec 起步，round 递增，范围 = 残余风险；用户显式确认才开轮）。
   不开 → need 保持原状，说明差距，停。
4. 无验收报告的在途分支（合并未经本技能验收段）→ 工单补标 done 后用 Skill 工具
   调用 dev-accept 缺省形态补验收（工票全 done + 当前分支 = BASE_REF 门禁，
   已合并 spec 补验收入口语义不变；其 passed 出口按缺省形态即时执行序列与
   fulfilled 门）。名下仍有工单未 done → 列出哪几张还开着，停，不串联。

### 4.4 fix 票合并单向门后清现场（惯例延伸）

dev-ship 对 fix 票执行合并（用户确认的单向门）后，收口序列加三步惯例延伸，顺序固定：

1. 同步评审报告回主工作区对应需求文件夹（ADR 0003 裁决 4 同款，先于任何现场删除）
   ——dev-review 在现场内跑，评审报告落现场物化的需求文件夹内 review-<NN>.md，合并后
   同步回主工作区供门禁与审计读取。
2. 主工作区票置 done（盘上落盘不提交，ADR 0003 裁决 3 同款）：主工作区盘上的工单
   frontmatter `status` 改 `done` 并追加 `done: <今日>`，validate 必须过——无
   `[trivial]` 提交（过程档无可提交内容）。
3. 清现场：先 `git worktree remove` 后 `git branch -d`（分支已合并放行、拒删即停
   问人，`-D` 与 `--force` 不进机械路径），顺带 `git worktree prune` 清悬空元数据，
   末一个现场清完目录空则移除目录（4410「清」步全套顺序）。

清理门：合并前清理意图被清理门拒绝——验收未 passed 或合并未执行不清理，现场保留
供返工（need E4.1：返工需要现场）。

非 fix 票合并路径零 diff 回归：feature 票与手动直调路径零改动——本段不触发，既有
收尾行为不变。

## 5. 中断与交接

会话可能在任何时刻结束。停下前把下一步写进在办产物（验收报告 `status: draft`
或工单 `## Progress`），再停。重入从 §1.1 判定，盘上状态推导断点：验收在途
（报告 draft）续接 §3.2；rejected 终态指路 /dev-fix，修复合回带重验声明重入；
passed 未合并直接续 §3.4 PR 准备（fresh 检查证据缺失时补跑 §3.1）；已合并未
收尾走 §4.3 补齐；平台已有 PR 则更新不重建。状态在盘上，不在对话里。

## 禁止事项（任何时候）

- 未经用户显式确认执行合并——合并是单向门，沉默不是确认。
- **验收未 passed 放行合并门**——rejected 或报告 draft 时推进 PR 之后的合并段，
  同罪；rejected 的改动不进主分支。
- 把未实现的工单标 done，或改动 spec 的 status——spec → done 与收口序列的判定
  归 dev-accept，dev-ship 只承载调用时点。
- 跳过 `.sdlc/check.sh all`，或检查有红灯时写出"全绿"证据。
- 在 PR / 合并信息里把盘上工单编号当平台编号用（`Closes NNNN` 联动不了任何东西）。
- 使用 --no-verify，或以任何方式绕过 .sdlc/check.sh。
- 顺手做版本号、CHANGELOG、部署验证——那是 dev-release 的事。
