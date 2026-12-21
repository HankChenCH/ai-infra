# Changelog

本项目的所有显著变更记录于此。
格式遵循 Keep a Changelog（https://keepachangelog.com），版本遵循语义化版本。

## [v0.8.0] - 2026-12-21

### Added

- test-* 测试技能族 round 1（need 20261212-c05e 定稿；治理先行票 20261212-fd04 蓝图 §11.31–11.36 六条目 + 计数 36→42；验收 20261213-4168 passed，need 置 fulfilled 残余风险经用户显式接受）：六新技能——test-env 环境档案分档建档（非敏感共享后端 / 敏感本地 gitignore、`${键名}` 引用缺键即停、删旧建新标题对号，PR #363 票 7d5d）、test-case-gen 用例生成与审核落库（六类别核销闭合，PR #364 票 8eed）、test-accept 提测零人工验收（PR #365 票 44a8）、test-smoke 冒烟转化与独立执行（PR #366 票 9a15）、test-regress 双重回归执行器（PR #367 票 3eca）、test-triage 归因三分 + store.md 兜底台账（PR #369 票 012a）；store.md 共享约定五份拷贝闭环，测试技能族独立管理不串联 dev-*（D4 拍板）。

- dev-review 安全轴三轴制 + 安全审查基线册（need 20261219-1dbe 分期定稿 D1 混合轴+降级 / D2 票级全量 / D3 新标准册 / D4 两级+核验义务；调研 20261219-6bda：OWASP 2025 / CWE 2026 / STRIDE 方法论 + severity×confidence，聚合单 #380）：dev-review 实加安全轴成三轴（PR #381 票 9cd7）；docs/standards/security-baseline 落册并入标准索引（票 8aa6）。

- dev-accept 安全组合走查轴（PR #385 票 f235）：每轴恰一结构 + 核验义务 + 报告模板新节；acceptance 必填节词表扩入安全组合走查（双份同步）。

- setup-workspace 安全场景层（need 20261219-60c6 / spec 20261220-65f5，验收 20261220-2558 passed，need 置 fulfilled 残余风险经用户显式接受）：场景清单模板 + 安全面信号 + 决策 5 同名三态单仓接入（PR #386 票 0fbb）；骨架册整文件拷入 assets 成第五册双份标准册 + 常驻逐字一致断言 + verify-pack 加骨架册双份第四查（缺失或漂移即拒绝发布并报差异块，PR #386 票 36a9）；安全场景层升级判别以场景清单在场为判别前提、接通多仓逐仓落装与升级重跑语义（PR #387 票 57db）。

- dev-design 共同设计化（need 20261209-a641 / spec 20261209-4ad3，PR #358 四票 c266/5b3d/2257/6f2c）：按需选视图（亮牌扩池：三视图 + 状态机，时序入池分册按需增补）+ 概念层分批拍板（clarify 纪律：分批 3–5 问、陈述句优先）+ 走查走不通当场问（设计层当场拍板 / need 缺陷指路 clarify）+ 最终回复当场呈现（图 + 方案 + 逐图说明）+ 拍板记录落盘重入不重问；dev-clarify 新增修订重入支（confirmed need 点名修订回 draft，票 5b3d）。

- fix 现场 worktree 隔离（need 20261213-455d / spec 20261213-0935，验收 20261213-f6c6 passed，PR #371 票 4b7b/9913/a6cb/2580）：dev-implement 入口 fix 票建现场分叉（worktree 命名 fix/ 段、wt_owner 归属映射、双态同步）+ dev-ship 合并后三步清现场收口（fixture 演练终态与拒删面四例集成实证）+ 并发隔离演练（双 fix 现场各自提交各自过门零波及）+ fix 残留集成测试；worktree 命名表与主册共享术语节补 fix/ 段行（词条「fix 现场」v0.13）。

- dev-ship 链序重排：合并候选验收前置到合并门（need 20261211-16cf / spec 20261211-fd5c，PR #360 票 78b8/fbd0，验收 20261211-effc passed）：手动路径对齐编排路径时序；dev-accept 承载触发源扩至 dev-ship 合并确认前调用、重验入口扩为重验声明（票 78b8）；dev-ship 三观测点与 run-mechanics 合回段同款门序落条文（票 ff98，spec 20261219-49c8 / need 20261219-2d51，PR #382，验收 20261219-a258 passed）。

- 验收证据纪律（spec 20261219-740f，验收 20261219-4241 passed；蓝图 v1.65/v1.67）：证据形态按介质分派 + 落盘归档内嵌 + check.sh 证据资产存在性机械门与行为三态测试（PR #376 票 4c23）；证据门收紧为三规则——图片必内嵌、反引号相对路径入校验、有图必内嵌（PR #379 票 4c9f）；机械门跳过纪律模板占位字面假红校验（PR #377 票 6acd）；dev-accept 补预存/环境性判定条文须附参考环境证据、非绿先归因红分流衔接、rejected 判据扩至验收场景 Then 点名的检查命令（票 ddb2，含一轮阻断修复复审）。

- 验收报告升格验收留存档（spec 20261219-5832，验收 20261219-c46a passed，PR #373 票 48fd/fc7e；立新 ADR 替代 ADR 0002 归置裁决）：验收报告升格留存档、清扫不再删除；check.sh spec_residue 残留扫描面收窄（acceptance 移出）；legacy_stream 三条枚举交叉钉点与分档定义成文同批翻转（METHOD / GLOSSARY / concepts 分档口径收窄）；seam 2 静态守卫常驻钉住验收留存档文本契约与机械面钉点。

- 保真三档制（need 20261220-db3f / spec 20261220-f517，验收 20261220-3a5a passed，三票 8268/93bb/bd6c 直推主干批，聚合单 #388）：mock / preview / hifi 三档口径成文（蓝图 §11 + 主册共享术语节「高保真级」「保真档位」「样张」词条，修订记录 v0.24/v0.25）；dev-overview 引用支扩展与判档回退 + 预览级分册回退档定位（票 93bb）；dev-clarify × design-ui 档位判定与双调用方联动接线 + 高保真级规格分册落册（票 8268）；评审标准轴阻断修复：零外部依赖锚换样张节独占字面（票 bd6c）。

- 提交通道判定分册（retro 20261219-f581 采纳批）：docs/standards/commit-channel-selection.md 落册并入索引——[trivial] 限 typo/纯文档、小代码走快通道，消「小修」口径歧义（采纳 B）；dev-retro 出口门禁落采纳项落实形态核验条并补报告「采纳与落实」节、豁免审计条补通道判定细则与钉点同批翻转分册指向（票 1326）。

- 注释标准（spec 20261219-a18b，验收 20261219-267c passed；蓝图 v1.61）：ref-implementation 增补第 8 条「注释只说为什么」（窄例外）+ 注释面行号改锚描述（PR #372 票 ce8b）；dev-accept 补取证纪律——集成级取证命令出具前核套件约束声明（PR #374 票 72d1）。

- 检查面自检与 CI：check.sh all 检查循环前落 engines.node 自检三态（票 bc9b）；regression-gate 拆 unit/e2e 两步，unit 红不再短路 e2e（票 2811）；plugin-install e2e 补 node 版本门 + 失败断言消息带输出尾部、assertGate 收敛 test/e2e/skip-gate.ts 单点（票 1d10）。

### Changed

- 42 条技能 description 按附录 A 收敛为「职责句 + 触发句」两段式（spec 20261219-51cc，验收 20261219-26e5 passed，PR #375 票 fc6f/bcae；蓝图 v1.64）：新增《技能描述写法》分册并登记索引 + 描述结构契约机械门与安装器读链不回归守护。

- dsh npx 回退执行体显式钉版 `0.3.0-rc.4` 替代浮动取版（票 6979，提交 c758418；`src/kernel/dsh-command.ts` 新增 `DSH_PINNED_VERSION`）：npm 对 `@*` 区间在 prerelease-only registry 结构性 ETARGET、CI 冷缓存必红；钉版依据与复核触发点注释在源。dsh-mcp e2e 真跑分支改同款钉版常量（票 63b6，ADR 20261118-ad91 决策 2 补录 supersede）。

- README 与 getting-started 最小闭环对齐 v1.35/v1.55 链序：合并候选验收前置（accept 在合并门前）、ship 内含验收与收口。

- Merge Danger 判定口径修正：判改动功能可逆性，不判流程清理（蓝图 v1.56 §11.8 括注 + concepts 单向门/双向门词条使用对象分层）。

- check.sh 双份对齐：豁免通道软守护块自 assets 反向同步活本。

### Fixed

- engines 自检测试提取锚定失效：pattern 改 match() 置 RSTART（双态）+ 上限形态误拦与 minified fail-open 修复 + 前置键序用例与 --version 失败态补齐（票 bc9b）。

- verify-pack 骨架册第四查三处修复：§11.1 锚组改规格行读取面，消同文遮蔽与修订记录假绿；缺件报错按侧分支报因；主册待回写漂移检出一条并消解（票 36a9）。

- store-sync 守护测试哈希改 node:crypto 内建，清 unit 段平台分叉红因（票 b3c4）。

## [v0.7.0] - 2026-12-09

### Added

- 项目蓝图体系 round 1（spec 20261124-6c73 + 深化 20261124-7e10，PR #349，票 20261124-6543/f9e5/cfa8/7ce8/6366/6891 与 58b8/2df8/d86f/b584/2800）：新增 dev-blueprint 技能（skills/dev-blueprint/，五过程：立骨架 / 存量汇合 / 轮次回写 / 拆册与对账 / 施工装载面计算，单入口退化形态全链）；docs/blueprints/ 蓝图集落盘——项目主册（七段：定位与边界 / 入口索引 / 架构分层与模块地图 / 关键决策关联 / 共享术语节 / 修订记录段 / 待回写漂移标记行区）+ adoption/maintenance/skills/plugins 四入口册；GLOSSARY 项目术语章迁蓝图主册共享术语节（原章替换为指针行）；AGENTS.md「改动前必读」改从蓝图主册入、docs 目录全集口径补 overviews/retros/sessions；既有技能三处接线（dev-design 亮牌立骨架、setup-reconstruct 出口亮牌汇合、dev-implement 开工按入口装载）；深化（spec 20261124-7e10）：多入口立册、广谱漂移检测三处登记与漂移信号持久载体；守护测试 test/unit/blueprint-wiring-static-guard.test.ts。

- arch-* 架构技能族 round 1 + round 2（spec 20261206-3707 / 20261206-091d，PR #355/#356；round 1 票 20261206-3a6f 治理先行 / 2a89 arch-design / 991a arch-baseline / 05bf arch-review；round 2 票 68c4 依赖规则③精确化 / da7d arch-assess 落册 / 86b3 arch-assess 技能 / fc74 arch-review 两态）：四新技能——skills/arch-design/（走查清单四题定架构与 ADR 留痕）、skills/arch-baseline/（架构基线分册建立/读入/跟随）、skills/arch-review/（架构基线对照审查与方案评审两态模式：入口对象判定 + 方案评审四题清单，dev-accept 走查轴接线）、skills/arch-assess/（既有库架构现状分析七段骨架）；dogfood 交付物：docs/standards/architecture.md（架构基线分册，十四模块计数）、ADR 20261206-762b（模块单体风格）/ 20261206-b93a（目录边界）、CODING_STANDARDS 索引行；全库枚举面 35→36 同批翻转；round 2 折回（need 20261206-cba5，验收 20261207-a53a passed）补基线十四模块计数、dep-gate 入 .sdlc 枚举、docs 目录全集口径三项。

- 依赖方向机械门（票 20261206-badb，提交 a709743，spec 20261206-091d 判据①落支）：新增 .sdlc/dep-gate.sh，按 grep 可判定口径对架构基线依赖规则③做三形态拒绝，注册 .sdlc/config.sh `CHECK_LINT` 进 lint 面（check.sh all 即含）；全仓零误报与拒绝形态由 test/unit/dep-gate.test.ts 常驻钉住。

- 调研归位 round 1（spec 20261122-c702，PR #346，票 20261123-9492/e5b2；验收 20261124-a369 passed）：dev-clarify 调研驱动法就地联动 dev-research——研究问题三要素规整 → 问题清单经用户确认 → Skill 工具就地触发检索出报告 → 结论回填 need 后才定稿（报告先于 spec，报告取号带 need 谱系前缀）；逃生舱退役——「转调研」不再是绕过查证过滤闸的通道，用户拒绝联动或 dev-research 不可用即条目标注「未经系统调研」；调研分两态归置（背景调研入 need、正式调研出报告落 docs/research/）；纯调研 need 直达 fulfilled 支出口以 ADR 20261124-4b4a 留痕；守护测试 test/unit/research-linkage-static-guard.test.ts。

- worktree 全生命周期约定落地（spec 20261205-f264，PR #351，票 20261205-73c7/f49e/ef15；need 20261205-4410；验收 20261205-4bf6 passed）：条文分册 docs/standards/worktree-lifecycle.md（凡建 worktree 必落 `<repo>-runs/`、分支前缀分段、建用清扫四步）；check.sh 新增 worktree 子命令（`list` 只读列现场；`sweep` 仅回收已合回 BASE_REF 的白名单安全集合——merge-base 判据，未合并的列出不动 exit 0，从链接 worktree 调用时锚点不漂，票 20261205-f49e）；setup-workspace 同批 tests/test_worktree_cmd.py（355 用例行）；守护 test/unit/worktree-lifecycle-standards.test.ts 与 worktree-multirepo / worktree-run-residue 集成用例。

- 样张保真两档制（spec 20261205-8685，PR #353，票 20261205-294c/1a42/e0d8；need 20261205-d1eb；验收 20261206-4643 passed）：dev-overview 样张与 design-* 原型升预览级（preview tier）并联动出样复述，新增 skills/dev-overview/references/preview-prototype.md；守护测试 test/unit/overview-preview-tier-static-guard.test.ts / design-linkage-preview-static-guard.test.ts / mock-tier-static-guard.test.ts（mock/preview 两档保真口径钉住）。

### Changed

- tracker 投影聚合化（spec 20261122-cda7，投影 issue #343；验收 20261122-39cc passed）：github/gitlab 适配器投影形态从逐产物建单改为聚合单——need 建聚合单，知识档与评审/验收/总览以评论进单，票不再单独投影；github.map 记账行随投影落盘（评论形态新口径首条 = 评审 20261122-5912，聚合单 #342）；双态资产整文件 cp 同步（.sdlc/trackers/ 与 skills/setup-workspace/assets/trackers/ 逐字一致）；替身测试 test/unit/github-adapter-stub.test.ts / gitlab-adapter-stub.test.ts 钉住调用面。

## [v0.6.0] - 2026-11-22

### Added

- CLI 命令面补全：`skill` 与 `plugin` 命令组各新增 `remove`（别名 `rm`）、`list`（别名 `ls`）、`list-remote`（别名 `ls-remote`）三动词（spec 20261122-edb2，need 20261122-6d44，PR #338 四票：20261122-bdb8 skill 卸载 / 20261122-0204 plugin 卸载 / 20261122-64e9 清单四动词 / 20261122-350f 文档对齐与升号）。卸载账本驱动——「是我装的」以锁文件记账为准：带名免交互直接执行（多名归一化与 add 同构，并集保序去重）、无参 PTY 环境进已装条目勾选、`--all` 一键全卸、无记账或部分未记账整体拒卸并列已装清单指路 `ls`；实体目录与 `.claude/skills` 软链双落点清理，账在实亡（实体被手动删）照清账并删悬空软链、软链被替换为真实目录的冲突位跳过不删且摘要注明。插件卸载经官方命令 `dsh plugin --profile <名> remove <包>` 转发，profile 由账面自动定位（`--profile` 显式覆盖并在摘要注明），卸后对账两落点消失再清账。清单纯读双命令（fnm 式拆分，need D8 翻案拍板）：`list`/`ls` 列锁文件已装（插件按 profile 分组）、`list-remote`/`ls-remote` 列包内编目可装。顶层帮助契约收口：六新动词入帮助、逐动词别名行、未知动词报错列合法清单。配套：面向人的文档对齐（README 双侧形态示例与卸载叙事、getting-started 已知边界、GLOSSARY 术语登记）；e2e 样张覆盖装卸全链、清单输出逐字节、纯读零落盘、别名矩阵三通道一致、PTY 勾选与取消空选；unit 新增 skill-uninstall / plugin-uninstall / 清单装配测试。包版本 0.5.0 → 0.6.0（新用户可见能力 minor 升号）。

### Changed

- run-mechanics §6 预演节补两条运行纪律（票 20261122-fe59，提交 5f2a897，spec 0016 运行两次假绿实证教训折回）：门禁命令执行细则——一律以仓库根为 cwd、退出码直取 zsh `pipestatus[1]` / bash `PIPESTATUS[0]`，管道尾退出码不得当门禁判据（cwd 错位时 `.sdlc/check.sh: no such file or directory` 被管道尾吞掉、退出码 0 假绿）；门红先甄别再处置——异常终止形态 + 复跑全绿 + 代码零变化判环境偶发、报授权复跑一次，可复现失败摘要（真回归特征）不经此通道直走预演失败流。静态守护 test/unit/run-mechanics-gate-discipline.test.ts 3/3。

### Fixed

- pre-push 门 trunk 直推时追溯校验空转放行（票 20261122-61d2，提交 c1c9d49，spec 0011 名义归属；受控复现 + 现场双实例实证）：HEAD == BASE_REF（主干直推）时 merge-base 比较退化恒空集，门报「无领先提交」放行，implemented↔approved 评审覆盖核验空转（受控复现：空提交领先 1 条退 0；现场实例 e24524d/181fe8d 两次直推均被放行）。修复：subjects 空且 base==HEAD 时改对 `origin/<BASE_REF>..HEAD`（本次推送内容）做同款校验，origin 缺失或与本地基准一致时行为不变（单机形态与既有 STREAM 快照用例不受影响）。回归测试 skills/setup-workspace/tests/test_prepush_trunk.py 3/3（修复前 2 failed 均为空转形态），双态资产整文件 cp 同步（check.sh 与 assets 副本逐字一致）。

## [dsh-mcp 0.4.1] - 2026-11-22

### Fixed

- `@hankchen/dsh-mcp` 0.4.1：发布态 files 白名单补 `img`（票 20261122-6b28，spec 20261115-ed9f FR-7；评审 20261122-4475 approved）——插件包 prepack 的 `PUBLISHED_FILES` 硬编码清单在打包时覆写 files，源码态声明的截图目录 `img/` 被静默丢弃，装出去的包在 dsh 介绍页渲染 README 时图片 404（介绍页把相对路径重写为 `/api/plugin-manager/detail-file` 从安装目录直读，缺文件即 404，官方 `@deepseek-ai/dsh-plugin-detail` localFiles 一手源码 + 端点 404/200 对照实测闭环）。守护测试 `test/unit/dsh-mcp-prepack-published-files.test.ts` 探针真跑 prepack 断言换载清单覆盖源码态声明资产（当前缺登记即红）；同批修正 0.4.0 引入的两处连带：README 使用者化重构（使用者文档与维护者笔记分离，维护配方移 `MAINTAINER.md`）后处方契约守护指针跟配方现居文档走、carrier 测试发布态/还原态枚举加 `img`。插件版本 0.4.0→0.4.1（缺陷修复按 patch 升号）。

## [dsh-mcp 0.4.0] - 2026-11-22

### Added

- `@hankchen/dsh-mcp` 0.4.0：Dock 页空清单态添加入口（spec 20261122-3b77，票 20261122-a559，PR #326；验收 20261122-fd7b passed，真浏览器全流程走查）——空态渲染与非空清单态完全同构的面板头（标题 + `0 项` + 「添加」常驻钮）与同一张添加表单，点头部按钮即可不切回会话直接接入首个 MCP server，虚线框引导文案逐字保留；推翻 round 1 拍板 D4「空态无按钮无表单入口」（原契约所在 spec need20261118-11f8-0de6 已 done 不回改，废止记录见新 spec 备注）。写通道零新路径（提交沿既有 addServer → settings.update 语义），加载态/错误降级/其余布局契约零变化（替身契约与 e2e 全量零修改通过）。插件版本 0.3.3→0.4.0（0.3.3 已被依赖剥离版占用，新能力按 minor 升号，0.3.4 跳过不烧号）。

## [v0.5.0] - 2026-11-21

### Added

- dev-design 双形态重定位——新增**分析形态**（spec 20261120-fedf，need 20261120-3afe，票 20261120-8594，PR #321；验收 20261121-22fc passed，561 pytest + unit/e2e/typecheck 全绿）：输入 confirmed 的 need，信号清单亮牌 + 用户点名进入，探索代码库后以 mermaid 三视图（流程模型 / 对象模型 / 数据模型）起草系统分析，固定「缺口与矛盾」节，沿 need 场景逐条走查批准（第一道门）→ 状态 `analyzed` → 指路 dev-spec；**方案形态**保留现状（approved spec 后回补模块划分/数据流/seam/ADR，第二道门独立批准）——同一张 design 产物两段续写。方法内容依据调研报告 20261120-0b9e，参考层四分册落 skills/dev-design/references/{flows,objects,data,walkthrough}.md。外部人工校验：need 20261120-3afe 全量 FR-1~FR-10 逐条核销。

### Changed

- 下游四技能接线设计产物消费面（票 20261120-ca88，提交 2087328）：dev-plan / dev-implement / dev-review / dev-clarify 引用话术接 design 产物；dev-spec 入口补缺口节读取归置与偏离记录制接线（提交 1a7b999）——spec「实现决策」可引用设计结论，偏离记录显式豁免留痕。
- check.sh 机械面适配双形态（票 20261120-8594，提交 c0f9bcb）：design 词表加 `analyzed` 中间态并立 design frontmatter 三态校验（need 谱系必填），新形态产物过 validate / publish 不靠自觉。
- 契约面文档同步（票 20261120-f4ba）：蓝图 §6.1 design 行改双形态契约并新增修订记录 v1.42（12fea63）、§6.5 design 模板补分析段四节（5922256）、§8/§11.12 决策点改两道门（fd6411e）；METHOD §5 状态机表 design 行同步 `analyzed` 中间态（57f2381）；GLOSSARY 双份登记「分析形态/方案形态」词条 + design.analyzed 状态行（b32ccb0）；docs/skills.md dev-design 清单行改双形态描述（07d3c81）。

### Fixed

- 投影判定树 MCP 路径加 `TRACKER=codeup` 前置门（票 20261121-6089，PR #323，提交 58c4a5c/0925396；评审 20261121-a2f8 阻断项修复）：TRACKER≠codeup（github/gitlab/local）的项目一律走对应 REST 适配器，即使会话挂了 Codeup MCP 工具也不走 MCP 路径。此前三级判定树第一级只看「会话检测到 Codeup MCP 工具」，全局配了云效 MCP 的用户任何 TRACKER 的项目 publish 都先执行 MCP 发现链（组织/空间/类型/负责人多次调用），产物可能投错目标（本仓库 TRACKER=github 实况复现：开票投影投向云效）。守 spec 20261119-20b1 非目标「github/gitlab 腿零改动」承诺。改动面：METHOD §7.1 判定树 + 七技能 publish 投影引用话术（PUBLISH_CITATION 同步契约对）+ 蓝图 v1.43 修订记录；静态守护测试契约升级——test/unit/codeup-projection-sync.test.ts 先红 5（判定树无门/七技能旧话术/无 v1.43）后转绿 13/13。

## [v0.4.0] - 2026-11-20

### Added

- Codeup MCP 投影路径——codeup 腿三级判定树（spec 20261119-20b1 FR-1/FR-3，票 20261119-2521，提交 a43b2c6/7636e8f）：TRACKER=codeup 时会话检测到 Codeup MCP 工具即走 MCP 路径（零 REST 配置——组织经 `get_current_organization_info`、空间按仓库名 `search_projects` 自动匹配（唯一命中直用/多命中问人并回写 `TRACKER_REPO` 记忆化）、Req 默认类型与当前用户负责人均由 MCP 工具发现）；未配 MCP 回落 REST 适配器同口径；路径失败警告跳过 exit 0、投影永不断出口链。判定树单点落 docs/METHOD.md §7.1「投影约定」+ 蓝图 v1.41（§5.4/§11.1/§14），七技能 publish 步骤引用话术（d7dc245）。外部人工校验：另一真实项目（已装本套件）开单实测 MCP 投影云效正确。
- codeup 腿产物终态同步关闭云效工作项（FR-5，a43b2c6）：产物 status 终态（GLOSSARY 终态集合 8 态）→ 已完成 100014、rejected → 已取消 141230（2026-11-19 需求工作流 `get_work_item_workflow` 一手实探 + UpdateWorkitem 官方文档核验；REST 路径用系统内置 ID，MCP 路径经 nameEn 解析回落内置 ID）。github 腿同款语义 v1.40 已有，本轮补齐 codeup 腿。

### Changed

- codeup.sh 适配器投影形态新口径（FR-2/FR-4/FR-6，a43b2c6）：由「全产物各自独立 Task 单」改为 need → Req 类需求单、带 need 谱系前缀的 spec/design/adr/research → 对应需求单下追加 MARKDOWN 评论（首行盘上指针行 + 全文，60000 字节超限截断注记）、票与过程档及无谱系独立知识档不投（stderr 说明后 exit 0）；幂等靠两路径共用映射文件 `codeup.map`（三字段契约不变，知识档行第二列记承载 need 的工作项标识），重复投影一律追加评论不新建。`CODEUP_WORKITEM_TYPE` 配置语义由 Task 类类型标识变更为需求类（Req）类型标识——已配四项 REST 的项目升级后需手动更新该值（经 MCP `get_work_item_types(category=Req)` 一次查得）；MCP 路径项目零配置零动作。
- setup-workspace 决策 1 Codeup 分支改「MCP 优先（零配置）+ 适配器兜底（三项 REST 配置）」（FR-7，8b3ba66）：decisions.md / SKILL.md / generation.md 同步，assets/trackers/codeup.sh 与 `.sdlc/trackers/codeup.sh` 双副本同文（cmp 逐字校验 + 静态断言常驻）。
- GLOSSARY「投影」「映射文件」词条随形态变更修订（7636e8f）：codeup 终态关闭补齐、投影约定引用 METHOD §7.1。

### Fixed

- legacy 守护套件 codeup 节同批重指向新契约（a43b2c6，spec 20261119-20b1 测试决策 round 1 缺口处置 d3242e6）：12 条断言保留 case id 与流结构重指向 need 夹具（建单/评论/映射/幂等），新增「无谱系知识档跳过 + 零平台调用」2 条——非删测非改弱；test/unit 新增适配器进程替身（假 curl，11 断言）与技能文档同步静态断言（10 断言）两文件常驻守护。

## [v0.3.0] - 2026-11-20

### Added

- 初始化器 `plugin add` 装后就绪核验（spec 20261119-7a9a FR-4/FR-5/FR-6，票 20261119-9bd3；新增 `src/kernel/readiness.ts` 窄接口内核）：装完插件即对账目标 profile 的运行时 dsh 版本与 manager 解析版——精确同版通过并在完成摘要报告两版本号；非精确同版或缺副本退出非零并输出三段可复制处方（profile 级依赖覆盖写法 / manager 补装命令 / 插件管理器重载指引，与插件 README「已知边界」恢复配方逐段一致）；探测失败降级警告继续安装、不虚构通过。核验仅对 `@hankchen/dsh-mcp` 触发，其余插件行为零变化；manager 副本落点经本机 desktop profile（2026-11-19 事故现场）一手探针实证留痕。

### Changed

- `@hankchen/dsh-mcp` 0.3.3：插件剥离 `@deepseek-ai/dsh-mcp-manager` 依赖副本——`dependencies` 键整体移除、兼容意图改可选 peer（`peerDependencies` `^0.2.2-rc.2` + `peerDependenciesMeta.optional`），任何安装形态装插件不再使 profile 依赖树出现 manager 副本，从根上杜绝「依赖副本劫持官方 manager 行解析」的 desktop 事故（spec 20261119-7a9a FR-1，票 20261119-f3e4；ADR 20261120-5606 取代 ADR 20261118-ad91 决策 1）。registry 已烧 0.3.2 仍为事故依赖面，升 0.3.3 后即修复
- 初始化器放行 desktop profile 插件安装：保留名拒装分支删除，`plugin add --profile desktop` 带名与交互勾选两路径放行，官方命令转发/两落点对账/锁文件记账照旧（官方 CLI 2026-11-19 实证已放行 desktop 插件管理，need 339e F4 拒装结论失效；spec 20261119-7a9a FR-3，票 20261119-443c）
- verify-bundle 双态判定单点固化依赖面常驻拒绝校验：任何插件 bundle `dependencies` 携带 `@deepseek-ai/dsh-mcp-manager` 即缺陷（源码态与 tarball 发布态同查，verify-pack 复用同一判定函数），缺陷信息引用 desktop 事故（falsified-form-gate 证伪形态常驻门；票 20261119-f3e4 评审阻断 1 修复）
- 就绪核验版本解析整行锚定 + 集成守卫 IO 错收窄：非法变体（截段/日期横幅错位）不再被静默接受为运行时版本；`scanManagerCopies` 只容忍根调用 ENOENT，其余 IO 错带路径上抛，消除 FR-1 集成级守卫假绿面（票 20261119-9bd3/d0ff 评审阻断修复，red-green 实证）

### Fixed

- `@hankchen/dsh-mcp` 0.3.3：README「已知边界」随依赖剥离对齐——副本劫持改述为历史形态、挂载行表述去依赖歧义（票 20261119-f3e4）

## [v0.2.4] - 2026-11-19

### Changed

- 随包插件树与流程文档更新：spec 20261119-7a9a（manager 依赖与宿主运行时解耦 round 2）批准落盘（issue #301）；README「已知边界」补 manager 版本对齐三联征与恢复配方、desktop 直装放行修正（c6a4a83）；design 0004 间距注记修订（53c113c）

### Fixed

- `@hankchen/dsh-mcp` 0.3.2：Dock 页面板卡外边距 8px——宿主侧栏容器自身零 padding，面板卡贴边呈现、边距 ≈0（用户截图实测；53c113c，样式契约断言钉值防回归）
- `@hankchen/dsh-mcp` 0.3.2：`/mcp add` 选项值含引号在添加期拒收并提示复杂值入口——此前引号原样入库、值内空格劈裂选项，失败延迟到连接期才暴露（7a25c54，red-green 单测）

## [v0.2.1] - 2026-11-17

### Fixed

- 发布 bin 元数据脱钩：`npm publish` 目录直发在打包后重读磁盘清单作上传元数据，registry 0.2.0 元数据 bin=`bin/infra.ts` 而 tarball 包内已换载为 `bin/infra.js`，npx 按元数据建 bin 链接即挂 `ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`（票 20261116-c1d6）——修复：verify-pack 新增常驻 bin 查（包内清单 bin 必须指 `.js` 且目标在包内）+ `prepublishOnly` 门封死目录直发（npm/pnpm 双通道实证均被拦），唯一放行通道改 tarball 三步 `pnpm pack → pnpm run verify:pack <tgz> → npm publish <tgz>`；maintainer-guide 与 ADR 20261115-f143 附注同步发布通道

## [v0.2.0] - 2026-11-16

### Added

- `skill add [名...]` 子命令：带名免交互安装（空格 variadic 与逗号分隔双收、并集保序去重）、`--all` 全装、无参 PTY 条目多选、取消/空选零落盘、未知名列可用清单、跨包版本重跑刷新、软链冲突跳过（spec 20261116-2c58 FR-1/FR-4，票 20261116-f761）
- `plugin add [名...] --profile <名>` 子命令：无参交互（插件多选 + profile 单选/无既有项输入新名）、无名预置 profile、缺 `--profile` 三行结构报错、`desktop` 官方保留名拒装 shim 零调用、dsh 不在 PATH 自动 npx 回退、装后对账 + 锁文件记账（spec 20261116-2c58 FR-1/FR-4，票 20261116-ccfb）
- 分级帮助：顶层 `--help`（含 `skill add` / `plugin add` 用法示例）+ 逐命令 `--help`；裸跑 / `skill` / `plugin` 无动词打印对应层级帮助退出 0；非 TTY 交互守卫文案（spec 20261116-2c58 FR-1/FR-3，票 20261116-f761/bfcf）
- src 三层分层：`src/program.ts` 程序装配层 / `src/commands/<命令>/` 命令定义层 / `src/kernel/` 安装内核层，「新增子命令 = 加命令目录 + 装配层注册一处」由分层契约测试守护（spec 20261116-2c58 FR-5，票 20261116-1875/f761；ADR 20261116-af69）

### Changed

- **破坏性**：命令面硬切子命令形态——旧旗标 `--all` / `--skills` / `--plugins` 退役，改按未知旗标口径报错并指路 `--help`；两层交互菜单与旧旗标解析状态机整体退役（spec 20261116-2c58 FR-2 拍板 D3，票 20261116-bfcf）
- README 与 docs/getting-started 命令示例改子命令形态，含 0.1.x 升级叙事（重跑 `skill add` 即刷新）；GLOSSARY 安装器词条补子命令描述（spec 20261116-2c58 FR-6，票 20261116-bfcf）
- 包版本 0.1.1 → 0.2.0（0.x minor 承载破坏性变更，need A1；票 20261116-bfcf）

### Fixed

- setup-workspace 门禁遗留哨兵（run-tests.sh:3435）断言锚随内容迁往 docs/getting-started.md——README 拆分（324332f）遗留的 `check.sh all` 红灯（票 20261116-ae48）

## [v0.1.1] - 2026-11-16

### Added

- agents/`<宿主>`/`<机制>`/ 两级扩展布局：包分发面随 `agents` 目录全量（files 白名单 `plugins` → `agents`），demo 插件迁位 `agents/dsh/plugins/dsh-demo/`，新宿主接入只加映射行（need 20261115-fc48 FR-1/FR-3，票 20261115-30f2）
- 发布面预编译管线：根包与插件包 prepack/postpack 钩子（tsc emit 同路径 .js 进 tarball + 打包清单换载/还原；spec 20261115-f650 D8 修订与 FR-7 回退，票 20261115-d437/cf39）
- CI 回归门 workflow（push/pull_request 触发：frozen 安装 → typecheck → 全量测试 → pnpm pack 后对账三查；spec 20261115-f650 FR-2，票 20261115-52d5）

### Changed

- 依赖管理 npm → pnpm workspace：双锁切换、`packageManager` 钉 12.15.0、CI frozen 安装（need 20261115-fc48 FR-4，票 20261115-d5f4）
- CLI 旗标解析 commander 15 承载，手写 cli-args 退役——对外文案/行为逐字节不变（FR-5 防线十六案例矩阵守护，FR-8，票 20261115-eed0）
- 发布对账扩展「包内禁 node_modules」查（RQ2 异常流 A）+ 对账键升级 `<宿主>/<插件目录>` 复合键（票 20261115-d5f4/30f2）

### Fixed

- 插件包 .ts 直发形态被宿主拒载（FR-7 端到端证伪：ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING）→ 发布 tarball 预编译 .js 形态，registry `@hankchen/dsh-demo@0.1.1` 真装真启动实证（票 20261115-cf39，run 43792529968）
