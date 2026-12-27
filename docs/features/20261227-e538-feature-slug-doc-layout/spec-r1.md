---
id: 20261227-9c0f
status: done
need: 20261227-e538
round: 1
created: 2026-12-27
approved: 2026-12-27
done: 2026-12-27
---

# 流程产物目录按需求聚合落地（features 布局全量切换）

## 问题陈述

维护者查一个需求的全部产物要跨最多 7 个类型目录按 ID 前缀搜索（实测最长 4 段 ID 前缀）；归档、成套治理、新会话 AI 装载上下文均无「按需求」的操作单元。need 20261227-e538 已拍目标形态：`docs/features/<needId>-<slug>/` 一需求一文件夹 + 文件名去 ID 化，存量 163 个产物文件全量迁移，门禁、投影、技能正源同步适配。

## 方案

流程产物目录从「按类型分目录」整体切换为「按需求聚合」：新建 `docs/features/` 收口需求谱系产物，文件名只表类型与轮次；横切产物（retros / adr / sessions / standards）与独立调研留顶层；门禁五命令与 4 个 tracker 适配器按新结构适配（语义不变）；163 个存量文件按 frontmatter 谱系锚点全量迁移；约 20 个静态守护测试同步改写。机制与迁移一轮交付（分轮拍板 X，2026-12-27），`pnpm test` 全绿为迁移批完成判据。

## 用户故事

- US1 作为维护者，我要打开一个文件夹即见某需求从 need 到 acceptance 的全部产物，以便零跨目录 ID 搜索。
- US2 作为维护者，我要需求完结后以整个文件夹为单元归档与治理，以便成套处理不留尾巴。
- US3 作为新会话 AI，我要读一个需求文件夹装载其全上下文，以便不拼谱系直接进入工作。
- US4 作为维护者，我要 docs/ 顶层只余 `features/` 与横切目录，以便浏览清爽。

## 实现决策

依据 need 20261227-e538 FR-1～FR-12；实施顺序沿 need 风险 R2 钉死链：文档层 → 门禁层 → 投影层 → 技能层 → gitignore/迁移层 → 测试层。

1. **目录契约**（FR-1/2）：需求文件夹 `docs/features/<needId>-<slug>/`；文件名模式：`need.md`、`spec-r<N>.md`、`design-<slug>.md`（多份带序号 `design-<N>-<slug>.md`）、`ticket-<NN>-<slug>.md`、`review-<NN>.md`、`overview-<NN>.md`、`acceptance-r<N>.md`、`research-<NN>-<slug>.md`；多轮一律 `-r<N>`；`assets/` 子目录沿现状（其内部按产物 ID 分子目录的既有形态保留，assets 是产物附属非谱系身份）。
2. **无谱系存量归置**（起草新增决策，念稿确认）：实测 9 张 spec 无 need 锚点（3 序号代：0002 / 0003 / 0016，早期对话综合产物；6 时间戳代：20261122-3b77 / 20261219-51cc / 20261219-5832 / 20261219-58ed / 20261219-740f / 20261219-a18b，对话综合产物正文自认"无对应 need"）不可按谱系归位 → 归 `docs/features/legacy/` 原文件名保留，保持顶层只剩 features/ 与横切目录（need 动机 3/5）。arch 独立审查档（无 need 谱系）横切化，落 `docs/arch/`；存量 3 份 docs/reviews/arch-*.md 随迁移批归位（归票 be7a 面）。
3. **文档层适配**（R2 首环）：蓝图主册（11 处路径表述）→ METHOD.md（2 处）→ GLOSSARY.md（2 处）→ AGENTS.md（1 处）→ docs/standards/ 3 个分册 → docs/skills.md 技能清单；全部按目录契约新表述改写，治理规则「先改文档再改技能」不倒置。
4. **门禁层**（FR-7）：check.sh 五命令定位逻辑从目录 glob 前缀匹配改为文件夹内模式匹配——claim 返回 `docs/features/<id>-<slug>/need.md`（即建文件夹，FR-4）；validate 按文件夹内文件模式定位产物并校验状态机；publish 按新路径投影；phase 聚合显示；frontier 扫描 `docs/features/*/`。五命令语义与输出格式不变。
5. **投影层**（FR-8/12）：4 个 tracker 适配器（codeup / github / gitlab / local）产物类型判定从目录模式改文件名模式：`need.md → need`、`spec-*/design-*/research-* → knowledge`、`ticket-*/review-*/overview-*/acceptance-* → process`；投影语义不变（票不投影只 commit 留痕等规则原样）；映射账本历史行不改写（need A2），新投影用新路径；票级 → 聚合单映射行规则照旧。
6. **技能层**（R1）：skills/ 内 45 个引用产物路径的技能文件按目录契约同步；docs/skills.md 清单随批同步过 verify-pack 三查；npm 包发版不随本批强制（发版节拍另拍，仓库内正源同步为先决）。
7. **gitignore 层**（FR-9）：目录级排除改文件模式级——`docs/features/*/ticket-*.md`、`review-*.md`、`overview-*.md`、`acceptance-*.md` 四组；过程档「过程中不进库、验收后蒸馏清扫」机制不动（ADR 0002 沿用）。
8. **迁移层**（FR-6）：163 个存量产物按 frontmatter `need:` 锚点 + 文件名谱系前缀双信号判目标文件夹（need A4），git mv 保历史；多轮命名统一为 `-r<N>`（替换 round2 / r1 / round1 混用）；全仓 md 相对引用扫描修正；老目录清空后移除（横切目录除外）。
9. **测试层**（FR-11）：约 20 个静态守护测试按新路径改写（accept-retention-static-guard、accept-evidence-gate、overview-*-static-guard、*-adapter-stub 等）；`pnpm test` 全绿为迁移批完成判据。
10. **逆向沉淀**（FR-10）：setup-reconstruct / setup-migrate 的生成路径模板改新结构，随迁移批顺手适配（need FR-10 拍板不单独开轮）。

## 测试决策

seam 清单与既有同类测试先例：

- check.sh 命令行为：e2e / unit 先例（claim 取号原子性、validate 状态机拦截）。
- tracker 适配器 kind 判定：stub 单测先例 `github-adapter-stub.test.ts`、`gitlab-adapter-stub.test.ts`——kind 判定矩阵按文件名模式逐格断言。
- 落盘路径静态守护：先例 accept-retention-static-guard、overview-pitch-static-guard——迁移后路径断言逐个改写，不删守护。
- 迁移完整性：脚本断言 163 文件零残留（老谱系目录清空）+ 全仓相对链接零断链，随迁移票执行。
- gitignore 行为：`git check-ignore` 断言四组模式命中、`need.md` 等知识档不命中。

## 验收场景

- [FR-1 | 工单级] Given 新想法取号，When 运行 claim need，Then 创建 `docs/features/<needId>-<slug>/` 文件夹并返回该路径，文件夹名携带全历史唯一 ID 段。
- [FR-1 | 工单级] Given 两个不同需求取相同 slug，When 先后取号，Then 两个文件夹以不同 ID 段并存互不冲突（need 异常流：slug 撞名兜底）。
- [FR-2 | 工单级] Given 需求文件夹内各阶段落盘，When spec / design / ticket / review / overview / acceptance / research 产物写盘，Then 文件名逐一匹配实现决策 1 的模式表，多轮 spec 命名 `spec-r1.md` / `spec-r2.md`（need 异常流：多轮命名统一）。
- [FR-3 | 工单级] Given 迁移完成的存量 spec，When 读 frontmatter，Then `id:` / `need:` 锚点与状态机字段原样未动，`check.sh validate` 通过。
- [FR-4 | 工单级] Given dev-clarify 会话取号，When claim 返回，Then 需求文件夹与 `need.md` 占位已在盘（时机断言，区别于 FR-1 形态断言）。
- [FR-5 | 工单级] Given 迁移完成，When 查顶层目录，Then retros / adr / sessions / standards 原地未动；挂 need 谱系的调研报告在需求文件夹内、独立调研留顶层 `research/`（need 异常流：无主产物归置）。
- [FR-6 | 集成级 | 人工：迁移完整性须迁移执行后全仓实操核验——163 文件零残留 + 全仓相对链接零断链，静态单测无法背书全仓状态] Given 迁移批执行完毕，When 扫描全仓，Then 老谱系目录（needs / tickets / reviews / acceptance / overviews / designs）清空移除、specs/ 仅余无谱系 9 张（3 序号代 + 6 时间戳代）的 legacy 归置、全部引用指向新路径（验收 20261227-a459 实测补注——边界行为：「库内零残留」达成，tracked 扫描空输出；盘上 4 老目录 untracked 过程档残留清扫归归档批，.gitignore 老四行恢复并存已防误入库）。
- [FR-7 | 集成级 | 人工：门禁五命令须新结构下逐命令实操——frontier 出待办、phase 显示、validate/publish 通过，自动化断言不覆盖命令编排链] Given 机制切换完成，When 依次运行 claim / validate / publish / phase / frontier，Then 五命令语义与输出格式不变、在新路径上正常工作。
- [FR-8 | 工单级] Given 投影新产物，When 适配器按新路径判定，Then 映射账本新增行用新路径、历史行未改写，票级 → 聚合单绑定行照旧落。
- [FR-9 | 工单级] Given 需求文件夹内过程档与知识档混居，When `git check-ignore`，Then `ticket-*.md` / `review-*.md` / `overview-*.md` / `acceptance-*.md` 四组命中排除、`need.md` / `spec-*.md` / `design-*.md` 不命中。
- [FR-10 | 工单级] Given 逆向沉淀工具执行，When setup-reconstruct / setup-migrate 生成文档，Then 落盘路径为 `docs/features/<needId>-<slug>/` 新结构。
- [FR-11 | 工单级] Given 约 20 个守护测试改写完成，When `pnpm test`，Then unit + e2e 全绿（迁移批每票开工门禁与批完成判据共用此条）。
- [FR-12 | 工单级] Given 4 个适配器判定逻辑切换，When 分别喂三类产物路径，Then kind 判定矩阵按实现决策 5 的文件名模式逐格命中。

## 非目标

- 过程档机制本身（ADR 0002 的 gitignore 化 + 蒸馏清扫流程）——只改排除规则的表达方式。
- 取号体系、产物状态机、投影语义——全部原样。
- npm 包发版——仓库内 skills 正源同步为本批先决，发版节拍另行拍板。
- 需求文件夹内新增能力（索引文件、看板、模板等）——本批只做结构搬迁与适配。
- 两个历史 draft spec（research-at-clarify、dev-design-co-design 名下）的收口处置——与本轮无关，另行处理。

## 备注

- 分轮决策：round 1 = 机制 + 存量迁移全量一轮（用户 2026-12-27 选 X）；Y 方案（机制/迁移分轮）因双形态并存期门禁双模成本被否。
- need 假设 A3 的存量估计修正：实测谱系产物 163 个 md（need 原估 300+）；无谱系 9 张（3 序号代 + 6 时间戳代）归 `docs/features/legacy/` 为起草新增决策，待批准确认；6 张时间戳代清册 = 20261122-3b77 / 20261219-51cc / 20261219-5832 / 20261219-58ed / 20261219-740f / 20261219-a18b（正文均自认"对话综合，无对应 need"）。
- 集成级条目 2 条均走人工形态：迁移完整性与门禁命令链需全仓实操，静态断言无法背书。
- 投影语义与过程档机制的 ADR 依据：ADR 0002（过程档 gitignore 化）、ADR 20261219-76b1（验收留存档），本批不与任何 accepted ADR 冲突。
- docs/skills.md 落盘表述归实现决策 6 / 票 2c9f 承载（消解决策 3 与决策 6 枚举冲突，评审 20261227-0f4e Spec 轴建议登记）。
- arch 报告落点拍板 = docs/arch/（无人值守评审修复批 2026-12-27 自主拍板：候选 reviews/ 复用被 FR-6 否决，新横切目录命名取语义直白；实现决策 2 已随拍板扩展）。
- l4-guard 的 features 适配 = 运行中自主开票 20261227-2ad6 承载（评审 20261227-218f 2c9f Spec 轴 finding 2 转处置；hooks 层补入实现决策枚举的修正随本登记）。
- e2e pack 竞态收敛 = 运行中自主开票 20261227-3b9f 承载（票 2c9f 交接 + 2ad6 异常处置共同指认；既有缺陷非本 spec 引入，随本运行顺手收敛以免收口验收自动化段被动触发 rejected 重验环）。
