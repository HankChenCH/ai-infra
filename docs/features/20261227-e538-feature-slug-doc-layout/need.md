---
id: 20261227-e538
status: fulfilled
created: 2026-12-27
fulfilled: 2026-12-27
confirmed: 2026-12-27
---

# 文档目录按需求聚合（feature-slug 文件夹）

## 背景与业务目标

一个需求从立项到落地的流程产物散布在 `docs/` 下最多 7 个类型目录（needs / specs / designs / tickets / reviews / acceptance / overviews），归属靠文件名里堆叠的 ID 前缀辨认（实测最长 4 段：`spec20261219-740f-20261219-6acd-…`）。

目标形态：改为按需求聚合——一个需求一个文件夹，其全部流程产物收在其中。业务收益（用户 2026-12-27 原话圈定，全要）：

1. **归属好分辨**：打开一个文件夹即见一个需求的全部产物，零跨目录 ID 搜索。
2. **归档即搬文件夹**：需求完结后的清扫/归档/删除 = 操作一个目录，不按 ID 撒网。
3. **顶层清爽**：`docs/` 顶层产物目录数量显著减少。
4. **AI 一步装载**：新会话 AI 处理某需求时读一个文件夹即得全上下文。
5. **成套治理**：日后做文档治理（审计、留痕检查）能一套一套按需求处理。

不做的代价：文件名 ID 前缀继续堆积，人与 AI 的归属辨认成本随产物量线性上升。

## 干系人与用户

| Actor | 角色 | 要完成什么（2026-12-27 用户确认） |
|---|---|---|
| 维护者（主） | 仓库唯一人类维护者 | 查需求全产物一步定位；归档成套处理 |
| AI 执行者（副） | dev-\* 技能、新会话 AI | 按新路径落盘产物；读一个文件夹装载需求全上下文 |
| check.sh 门禁（副） | 流程门禁脚本 | claim/validate/publish/phase/frontier 在新结构下继续工作 |

单人维护仓库，无第三类人类协作者。

## 系统能力需求

溯源标注：FR-1/2/3 ← 决策卡 D1-B、D3-A（用户 2026-12-27「全按建议」拍板）；FR-5 ← 横切陈述句确认；FR-6 ← 决策卡 D2-A；FR-4/9/10 ← 查证 + 走查陈述；FR-7/8 ← 用例清单 U10/U11 圈定。

- FR-1：`docs/` 下设 `features/` 目录，一个需求一个文件夹，文件夹名 = `<needId>-<slug>`（needId 为取号 ID 段，形如 `20261227-e538`，全历史唯一 → 零撞名）。
- FR-2：需求文件夹内文件平铺，命名去 ID 化：`need.md`、`spec-rN.md`、`design-*.md`、`ticket-NN-<slug>.md`、`review-NN.md`、`overview-*.md`、`acceptance-rN.md`；多轮一律 `-rN` 短后缀（替换现状 `round2`/`r1`/`round1` 混用）；assets 子目录沿现状。
- FR-3：frontmatter `id:` 取号体系、产物状态机、tracker 投影账本原样保留；归属判断 = 所在文件夹，frontmatter `need:` 锚点保留为兜底校验。
- FR-4：dev-clarify 取号（claim need）时即创建需求文件夹并落 `need.md` 占位，返回路径为新形态。
- FR-5：横切产物留顶层不动——retros / adr / sessions / standards 原目录保留；research 分裂：挂 need 谱系的调研报告进需求文件夹，独立调研留顶层 `research/`。
- FR-6：存量全量迁移——已落盘流程产物（含新旧两代命名：序号代与谱系前缀代）按谱系归位新文件夹，全仓相对引用修正。
- FR-7：check.sh 五命令（claim / validate / publish / phase / frontier）按新结构适配定位与校验。
- FR-8：tracker 投影适配——映射账本行与 Codeup 投影评论的路径锚定改为新结构路径。
- FR-9：`.gitignore` 从目录级排除改文件模式级（`docs/features/*/ticket-*.md` 等），过程档机制本身不动（ADR 0002 沿用）。
- FR-10：setup-reconstruct / setup-migrate 逆向沉淀的生成路径改为新结构，随迁移专项顺手适配、不单独开轮（用户 2026-12-27 确认）。
- FR-11：静态守护测试同步修正——约 10 个 unit 测试静态断言现有目录路径（accept-retention-static-guard、accept-evidence-gate、overview-\*-static-guard、\*-adapter-stub 等），迁移批内同步改写，`pnpm test` 全绿为迁移批完成判据（用户 2026-12-27 确认）。
- FR-12：tracker 适配器产物类型判定改文件名模式——4 个适配器（codeup/github/gitlab/local）的 kind 判定从目录模式改为：`need.md → need`、`spec-\*/design-\*/research-\* → knowledge`、`ticket-\*/review-\*/overview-\*/acceptance-\* → process`；投影语义不变（票不投影只 commit 留痕等规则原样）；映射账本历史行不改写（用户 2026-12-27 确认）。

## 场景

### 场景 1：立项落盘（U1）

Given 维护者有一个新想法，When 运行 dev-clarify 并取号，Then 创建 `docs/features/<needId>-<slug>/` 文件夹并落 `need.md` 占位，澄清定稿后 publish 投影。

### 场景 2：开发期产物落盘（U2–U5、U7）

Given 需求文件夹已存在，When dev-spec / design / plan / implement / review / overview 各阶段落盘，Then 全部产物写入同一文件夹（`spec-r1.md`、`ticket-01-<slug>.md`、`review-01.md`…），过程档由文件模式级 gitignore 排除不进库，知识档正常进库。

### 场景 3：查需求全产物（U9）

Given 需求 R 已有若干流程产物落盘，When 维护者想看 R 的全部产物，Then 打开 `docs/features/<needId>-<slug>/` 一个文件夹即见全部，零跨目录 grep。

### 场景 4：验收收口与归档（U6）

Given 验收通过进入收口，When 蒸馏清扫执行，Then 过程档（ticket-\* / review-\* / overview-\*）从盘上删除、文件夹收敛为知识档终态（need / spec / design / acceptance / research + assets）；此后归档、审计、成套治理均以文件夹为操作单元。

### 主要异常流（均已在 U9 走查收口）

主成功场景（阳光路径，用户 2026-12-27 确认）：Given 需求 R 已有若干流程产物落盘，When 维护者想看 R 的全部产物，Then 打开 `docs/` 下 R 对应的一个文件夹，need/spec/design/tickets/reviews/acceptance 全在眼前，零跨目录 grep。

异常流收口（四条，均已归置）：

1. 无主产物（独立调研、ADR、retro）不挂单一需求 → 归置规则归 U13 走查。
2. 一个 need 多轮 spec（现状 `-round2`/`-r1`/`-round1` 后缀混用）→ 命名规则进决策卡 D1。
3. slug 撞名 → 取号 ID 段全历史唯一，文件夹名携带 ID 段即零撞名（查证变事实）。
4. 存量文件迁移断链（specs 目录新旧两代命名混居：`0011-` 序号代与 `need<id>-<id>-` 前缀代并存）→ 存量处置进决策卡 D2。

## 假设与风险

假设（过滤闸后剩余，按代价×不确定度排序）：

- A1：需求文件夹内文件数峰值（多轮 spec + 全部票 + 评审，估 15–20 个）平铺浏览可接受。依据：历史单需求峰值约 3 票/轮。风险：未来大需求票数暴涨使平铺变密——届时升级为类型子目录（D1 的 C 选项后手），来得及改。
  → **验证通过**（验收 20261227-a459 round 2 passed，下同）：实测峰值最大 14（e538 自身），低于假设 15–20。
- A2：投影账本历史行不改写不破坏下游。依据：用户 2026-12-27 确认（旧 issue 挂旧路径是历史事实，单向发布不回删）。
  → **验证通过**：348 条历史行 HEAD 与工作树逐一相等零改写、新路径行照落、读面正常。
- A3：全量迁移可一次专项批原子交付。依据：单人仓库零并发冲突；估 300+ 文件移动 + 全仓引用修正 + 门禁重写 + 约 10 个守护测试修正。缓解：迁移批内不做其他事。
  → **验证通过**：130 rename 一一对应、七老目录 tracked 零残留、全仓零本批断链、门禁五命令全通、pnpm test 936 全绿（unit 844 + e2e 92）；整批 228 files / 34 commits（存量实测 163 个 md，少于原估 300+）。
- A4：「挂不挂 need 谱系」可机械判定。依据：frontmatter `need:` 字段与文件名谱系前缀双信号，现状混居文件均可判定。
  → **验证通过（边界 1 例）**：全量迁移按双信号归位完成；边界 = spec20261110-091d 双信号冲突未裁定（残余风险 2，见下）。

风险：

- R1：skills/ 是 npm 包分发正源——引用路径的技能改动需同步 docs/skills.md 清单并过 verify-pack 对账与包版本发布，改动面比仓库内多一层。
- R2：蓝图治理规则「先改文档再改技能」——实施顺序被钉死：蓝图主册与 skills 入口 → METHOD.md → check.sh/trackers → skills/ → 存量迁移，不能倒置。
- R3：蓝图主册与四入口大量引用产物目录路径，文档层适配面与 U10 同量级，须计入迁移批。

### 残余风险与下一轮建议（折回自验收 20261227-a459 round 2 passed，2026-12-27）

残余风险（6 条，全部瑕疵级不阻塞 passed）：

1. 【已降级】4 老目录 40 文件 untracked 残留仍在——老四行排除规则恢复后 `git status --porcelain` 零暴露（前轮 `??`×4 → 空输出 + `--ignored=matching` 全 `!!`），误入库风险解除；清扫归归档批；.gitignore legacy 显式行为零命中防御行的行位对齐同批收口。
2. 【维持】顶层 `research/` 滞留 spec20261110-091d——「挂不挂 need 谱系」双信号冲突裁定规则未成文。
3. 【维持】存量正文行内叙述路径未修正——历史正文原样纪律的自然结果，非门禁面。
4. 【维持】architecture.md:25 目录约定行滞后——主册漂移标记行在册，消解归 dev-blueprint 基线例行修订批。
5. 【留痕非缺陷】验收实操副作用：round 2 publish 对聚合单 #391 重复投影 1 评论（时间线不可变语义，map 无新增）；claim 测试文件夹已删净。
6. 【观察项存证】maintainer-guide.md 安装器源码表 11 处 `../src/<file>.ts` 链接先在漂移（main 同款，实际在 src/kernel/）——随文档基线批顺手收口。

下一轮建议（5 条）：

1. 归档清扫批：4 老目录残留清扫 + .gitignore legacy 零命中防御行行位收口（残余风险 1）。
2. research 双信号冲突裁定规则成文 + spec20261110-091d 归位（残余风险 2）。
3. dev-blueprint 基线例行修订批：architecture.md:25 对齐 features 实态 + maintainer-guide 11 处源码链接顺手收口（残余风险 4 / 观察项 6）。
4. 三外发腿投影适配器死代码收缩收尾票（be7a 交接登记）。
5. legacy_stream 529 条回放 skip 专项适配票或废弃拍板（be7a 交接登记）。

## 范围与非目标

### 用例清单（2026-12-27 用户圈定：全保留，无圈掉）

需求谱系内：

| # | 用例 | 现状落点 |
|---|---|---|
| U1 | 立项落盘 | dev-clarify → `docs/needs/`，claim 取号 |
| U2 | 规格起草 | dev-spec → `docs/specs/`，序号命名（无 need ID 前缀） |
| U3 | 方案设计 | dev-design → `docs/designs/`，`need<id>-<id>-` 双段前缀 |
| U4 | 拆工单与开工 | dev-plan/implement → `docs/tickets/`，`spec<id>-<id>-` 前缀 |
| U5 | 评审归档 | dev-review → `docs/reviews/`，`spec<id>-<id>-` 前缀 |
| U6 | 验收留档 | dev-accept → `docs/acceptance/` + 收口清扫过程档 |
| U7 | 总览讲述 | dev-overview → `docs/overviews/`（过程档） |
| U8 | 调研落盘 | dev-research → `docs/research/`，挂 need 谱系与独立调研混居 |
| U9 | 查需求全产物 | 痛点本体：跨目录按 ID 前缀拼归属 |

横切与支撑：

| # | 用例 | 现状事实 |
|---|---|---|
| U10 | 门禁扫描 | check.sh 的 claim/validate/publish/phase/frontier 按目录模式定位文件，结构变则必断，须适配 |
| U11 | tracker 投影 | 账本映射行 + Codeup 投影按路径定位，须适配 |
| U12 | 逆向沉淀 | setup-reconstruct/migrate 逆向扫描生成文档 |
| U13 | 横切产物落盘 | retros / adr / sessions / standards——周期性、跨需求 |

## 开放问题

（清零——三路归置完成）

### 拍板记录

- D1 → 目录形态 B（`docs/features/<needId>-<slug>/` + 文件平铺；理由：顶层清爽与一眼全见两头都要；去向 FR-1/2）
- D2 → 存量处置 A（全量迁移，一次专项批；理由：单人仓库零并发、动机立刻全兑现；去向 FR-6）
- D3 → 命名 A（去 ID 化，frontmatter 取号体系不动；去向 FR-2/3）
- D4（陈述句）→ 横切归置默认（retros/adr/sessions/standards 留顶层、research 分裂；去向 FR-5）
- 第二批 4 问 → 全按推荐（FR-9 gitignore 文件模式级、claim 即建文件夹、知识档终态生命周期、research-NN 命名；去向 FR-4/9 + 场景 4）
- 第三批 4 问 → 全对（U10 门禁定位改写语义不变、U11 投影判定改文件名模式、U12 随迁移专项顺手适配、守护测试同步修正；去向 FR-7/10/11/12）
