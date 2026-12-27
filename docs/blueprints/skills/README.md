# 技能入口主册（skills）

> 使用者群体：技能作者与维护者——42 个技能正源的设计与规格面（全部已实现）。
> 设计真相源：[docs/sdlc-skills-blueprint.md](../../sdlc-skills-blueprint.md)（治理规则「先改文档再改技能」）；流程规则唯一来源：[docs/METHOD.md](../../METHOD.md)；技能清单：[docs/skills.md](../../skills.md)。

## 定位与边界（入口范围）

- **是什么**：`skills/` 正源 42 技能（全部已实现；sdlc 总控 / setup-\* / dev-\* 脊柱 / design-\* / arch-\* 架构治理 / test-\* 测试 / ref-\* 参考层），安装器原样拷入目标项目；每技能 SKILL.md + references/ 自含。
- **不是什么**：不覆盖安装器（→ adoption 入口）、插件资产（→ plugins 入口）；不承载具体项目的轮次产物（need / spec / design / ticket 照旧归 docs/ 各目录）。
- **双态同步坑**：改 skills/ 内容后 docs/skills.md 技能清单与包内清单须同步，`verify-pack` 对账不过即拒绝发布。

## 模块面（本入口归属模块）

- `skills/`：42 技能目录（已清点：`ls -d skills/*/ | wc -l` = 42）。
- `docs/sdlc-skills-blueprint.md`：设计真相源——改任何技能前先改其对应规格。
- `docs/skills.md`：技能清单，与包内清单由 verify-pack 相等校验守护。

## 关键决策关联（入口决策）

流程域四决策（本套件行为设计；本仓库自宿主，即本仓库自身流程同受约束）：

- **过程档 gitignore 化 + 蒸馏清扫**——现状：知识档（need / spec / design / adr / research / standards）进库永久留存，过程档（ticket / review / overview）自创建起被 .gitignore 排除、过程中盘上存在门禁照常，验收通过后随蒸馏清扫删除；验收报告为验收留存档（归置同过程档——.gitignore 排除、不进提交，收口后留盘不随清扫删除，ADR 20261219-76b1）；收口 = 蒸馏折回 + 清扫 + spec 置 done 恰一个 `[trivial]` 原子提交。为什么：过程档提交持续稀释 git 历史；tracker 投影与源码 `[#NNNN]` 引用已可承载审计链，旧否决前提（审计链离开版本库即门禁失据）失效。取舍：存量过程档提交不回改；门禁只依赖盘上文件。superseded 链：替代 [ADR 0001](../../adr/0001-artifact-tiering-atomic-closeout.md)「过程档照常进库、验收后原子收口」；0002 的 acceptance 归置面又被 [ADR 20261219-76b1](../../adr/20261219-76b1-accept-report-retention-tiering.md)「验收报告升格验收留存档」取代。→ [docs/adr/0002-process-tier-gitignore-distill.md](../../adr/0002-process-tier-gitignore-distill.md)
- **运行 worktree 过程档物化**——现状：编排者建立任何运行/票 worktree 后立即把过程档目录复制进该 worktree（untracked、不进提交），工单 status 翻转是纯盘上操作、合回前由编排者同步到运行 worktree。为什么：`git worktree add` 不携带 gitignore 过程档，而门禁（validate / commit-msg / pre-push）全读当前目录盘上文件，不物化则门禁误拦一切 `[#NNNN]` 提交。取舍：物化清单 = 门禁输入目录全集，新增门禁输入目录须与清单同批成文（漏枚举的失败模式 = 门禁在 worktree 内 fail-loud 误拦）。→ [docs/adr/0003-run-worktree-process-materialization.md](../../adr/0003-run-worktree-process-materialization.md)
- **时间戳派生 ID 与单一原子取号**——现状：产物号 = `YYYYMMDD-4hex`，全部取号收敛到 check.sh `claim` 单一原子入口（排他创建占号、撞号重掷，返回产物落盘路径——需求文件夹 `docs/features/<needId>-<slug>/` 内、文件名只表类型与轮次）。为什么：旧「每类独立、目录内最大号 +1」在清扫后号复用、多会话并发撞号。取舍：无中央计数器、无锁目录，唯一性由排他创建 + map/git 历史号双源查重保证；旧四位纯数字纪元止于存量产物，新旧格式可区分。→ [docs/adr/20261105-945d-timestamp-id-scheme.md](../../adr/20261105-945d-timestamp-id-scheme.md)
- **纯调研需求直达终态**——现状：`need.fulfilled` 增 dev-research / dev-clarify 两个记账出口，纯调研 need 不经 spec / 票 / 运行管道，报告交付即终态。为什么：报告走实现管道会被 dev-implement 纪律（红绿循环）执行、调研纪律（一手来源、引用与检索日期、防编造）全程不生效；不走管道此前又无合规终态路径。取舍：两态判据 = 报告之后是否还有实现交付物；实现前调研照常经管道。→ [docs/adr/20261124-4b4a-pure-research-need-direct-fulfillment.md](../../adr/20261124-4b4a-pure-research-need-direct-fulfillment.md)

## 入口专属术语节

- **测试用例库** —— test-\* 技能族的需求级测试资产库：按 TC 编号组织的用例集（标题 `TC-<NNN>：<标题>` 查重递增，介质与覆盖类别标签、来源行、审核留痕行），双后端存储（云效 TestHub MCP 读写 / 本地 docs/test/cases/ markdown 兜底），生命周期状态全部派生不存储——留存 = 在库、稳定 = 连续 N 轮执行 PASS（N=2 本轮拍板值，环境阻塞轮不计入不打断）、已转化 = 冒烟脚本头注对号；共享约定 store.md 整文件五份拷贝随消费技能（首次出现：need 20261212-c05e）。
- **环境档案** —— test-\* 技能族的项目级测试上下文档案，分档存储：非敏感段（项目背景、环境地址、角色与业务规则要点）存共享后端（TestHub 用例库「环境档案」目录，无 TestHub 时本地 docs/test/env.md），敏感段（操作端账号密码）存本地 docs/test/env.secret.local.md（gitignore）以 `${键名}` 引用，解析缺键即停不拿空值硬跑；档案条目更新 = 删旧建新标题不变对号（TestHub 无用例更新原语）（首次出现：need 20261212-c05e）。
- **提测验收门** —— test-accept 承载的独立验收门：测试人员触发后零人工逐用例端对端执行并自动判定三态（PASS / FAILURE / 环境阻塞单列 POSTPONE），轮次结果落 TestHub 测试计划（每轮一个计划 + update_test_result 原生写路径）或本地 runs 台账，报告落 docs/test/reports/ 自证；与 dev-accept 的使用方/消费方视角验收互为独立新门，不串联 dev-\* 链（首次出现：need 20261212-c05e）。
- **冒烟脚本** —— 由已稳定用例转化的自足自动化脚本：Web → playwright、小程序 → miniprogram-automator 双介质形态（头注引用 TC 编号），落目标项目 test/smoke/<介质>/，无智能体依赖可 CI 直跑；转化时机 = 连续 2 轮 PASS 提示 + 人确认（首次出现：need 20261212-c05e）。
- **归因三分** —— test-triage 的回归失败分流判据：真缺陷（功能行为不符预期、脚本操作正确）→ 经 tracker 投影体系开缺陷单（标题 `[TC-NNN]`，`.sdlc/trackers/<tracker>.map` 台账幂等防重）；脚本问题（选择器失效、等待不足、脚本自身缺陷）→ 修脚本不自动 git 提交；环境 / 数据类（账号失效、数据被改）→ 处置建议修档案补数据，不开缺陷单不误修脚本（首次出现：need 20261212-c05e）。
- **安全组合走查** —— dev-accept 验收段的第二条验收轴（安全组合走查轴，v1.69 实加，验收轴清单恰两条）的轴名与产出节：独立隔离代理只装本轴材料（项目安全标准册（存在时装载）+ 安全审查基线册 docs/standards/security-review.md + 覆盖本轮全部交付改动的 diff + 轴内机械检查清单，初始恰 gitleaks），对「各票改动组合后与既有代码组合的集成态是否引入安全缺陷」判定并出具「安全组合走查」节——节首命中面声明（零命中「命中面：无 / 命中类别：∅」空节合法）、条目 = finding 四元组、阻断条目附实证核验记录（无核验记录的阻断 = 验收出口违规）；材料与核验义务与 dev-review 票级安全轴同款，是票级评审的补充不作替代；每轮验收全量触发，缺省形态 diff 取法 = 票合回点归集（首次出现：need 20261219-8e4b / spec 20261219-fccc）。

## 修订记录段

- v0.1 / 2026-11-25 / 立骨架：随四入口拍板首建。
- v0.4 / 2026-12-19 / dev-accept 安全组合走查轴治理先行（need 20261219-8e4b / spec 20261219-fccc / 票 20261219-f235，蓝图 v1.69 同批）：入口专属术语节登记新词条「安全组合走查」（双语态登记，命中入口 = skills 入口主册术语节）；蓝图侧修订记录见 docs/sdlc-skills-blueprint.md v1.69。
- v0.3 / 2026-12-13 / test-\* 测试技能族 round 1 蒸馏回写（need 20261212-c05e / spec 20261212-f428，验收 20261213-4168 passed）：定位行/模块面行转「42 个全部已实现」实态（六技能已交付）；术语节五词条零改动（round 1 交付面与词条定义一致）。
- v0.2 / 2026-12-12 / test-\* 测试技能族治理先行（need 20261212-c05e / spec 20261212-f428 / 票 20261212-fd04，蓝图 v1.57 同批）：入口专属术语节登记五词条（测试用例库 / 环境档案 / 提测验收门 / 冒烟脚本 / 归因三分）；定位行 / 模块面行计数 36 → 42（36 已实现、test-\* 六技能治理先行建设中）。
