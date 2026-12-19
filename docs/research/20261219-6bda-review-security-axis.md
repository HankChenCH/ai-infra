---
id: 20261219-6bda
created: 2026-12-19
---
# 代码评审安全轴调研：必要性（覆盖缺口）与方法论（分类学与落地形态）

## 调研问题与用途

- **Q1** 要回答：现有双轴评审对安全类缺陷的覆盖缺口具体在哪。为什么重要：堵着「安全独立成轴 vs 并入标准轴补材料」的方向决策。影响：spec 0016 预留的加轴机制是否动用（docs/specs/0016-review-axis-isolated-agents.md:59「不实加架构轴、安全轴或任何新评审轴——机制就绪，轴本体待独立需求提出」）。
- **Q2** 要回答：本仓库真实攻击面是什么、安全轴的判断依据候选材料有哪些。为什么重要：堵着评审轴三要素中「判断依据材料清单」的定义——评审轴 = 轴名 + 判断依据（该轴允许装载的材料）+ 产出节（GLOSSARY「评审轴」，dev-review SKILL.md:47）。影响：未来安全轴 spec 的轴定义行内容。
- **Q3** 要回答：业界代码安全审查的方法论——缺陷分类学与 finding 定级标准。为什么重要：堵着安全轴产出节的类别组织与阻断/建议定级怎么定。影响：安全轴 findings 与 ref-review finding 规则（`文件:行` + 怎么改 + 为什么 + 定级）的衔接。
- **Q4** 要回答：在「每轴恰一个独立子代理」既定纪律下，安全轴的可行落地形态、机械工具与 LLM 的分工、加轴成本与触发范围。为什么重要：堵着「何时上轴、什么形态上轴」的方案取舍。影响：未来 spec 的实现决策面与范围边界。

## 结论速览

- **Q1 必要性成立**：「安全」在兜底基线里是被点名的阻断类别（skills/ref-review/SKILL.md:17），但全仓无任何安全判定材料支撑它——标准轴判断依据四项白名单无一含安全内容，纯安全 finding 按 dev-review:131 降级纪律只能写为建议或不提；两处条文对纯安全 finding 的处置指向相反。OWASP 官方论点同向：安全评审是对常规评审的定向增强，不是同一件事（来源 1、2）。
- **Q2 攻击面六面盘点**：安装器写面（skill remove 路径穿越链在案）、外部命令面（spawnSync 数组 argv，无 shell 注入）、bash 门禁面（一个「frontmatter id 命令注入」候选威胁经最小复现实证否掉）、npm 供应链面（发布对账门与 workflow 钉版在位，缺 provenance）、prompt 内容面（内容全包内正源）、密钥面（无硬编码）（来源 3、4、5）。
- **Q3 方法论骨架**：类别学用 OWASP Top 10 2025（检索日最新，2021 已非最新）与 CWE Top 25 2026 对账；威胁轴用 STRIDE；定级用 severity × confidence 二维（Semgrep 官方一手形态），细化套 OWASP 风险评级 likelihood × impact（来源 9、16、17、18、19、20、21、22）。
- **Q4 落地形态**：官方分工共识 = 机械工具管模式可表达的类别、LLM 与人管业务逻辑与上下文裁量；三种候选形态各有事实支撑与代价，取舍归决策。加轴实际跨技能条文与门禁词表两处（dev-review SKILL.md:64-65 + check.sh:826）；串行退化宿主加轴时长约 +50%（判断）（来源 1、6、7、8、13、14、15）。

## 现状覆盖缺口（Q1）

**制度把「安全」点名为阻断类别，材料面为零。** 证据链（均为文件:行 事实）：

1. 兜底基线点名安全为阻断类别：skills/ref-review/SKILL.md:17「阻断：违反已文档化的标准、正确性 / 安全 / 数据风险、偏离 spec。」
2. 同文件 :19-20 要求判断依据写得出：「判断依据必须写得出——出自 CODING_STANDARDS.md 或下方坏味道基线；写不出依据的，降为建议或不提」；:36-52 坏味道基线 12 条全为 Fowler《重构》条目（神秘命名、重复代码、霰弹式修改等），无一条安全坏味道。
3. 标准轴判断依据四项白名单（dev-review SKILL.md:52）逐项核验：
   - CODING_STANDARDS.md 索引 17 册无安全专册——grep 安全/security/注入/escape/sanitiz/密钥/secret/漏洞/越权/鉴权，命中均为异义（bash-multibyte-bracing:8 的「安全」指花括号兼容性、stub-fidelity 的「注入」指测试替身、worktree-lifecycle:70 的「安全集合」指清扫不误删）；
   - ref-implementation 8 条标准上述词零命中（grep 计数 0）；
   - ref-review 坏味道 12 条零安全命中；
   - 全仓唯一真安全可判定条目是 docs/standards/agents-layout.md:68（T7 配置文件「JSON/YAML 可解析；不含 secrets」），且该册未入 CODING_STANDARDS.md 索引。
4. 降级规则把依据钉死为两类：dev-review SKILL.md:131「用个人品味阻断；写不出依据（标准或坏味道基线）的降为建议」。

**两处条文对纯安全 finding 的处置指向相反（事实并立）**：ref-review:17 把「安全」列为独立于「违反标准」的阻断类别（可读作不需引用材料的独立依据）；dev-review:131 括注把「依据」定义为「标准或坏味道基线」。标准轴子代理按 :52 白名单装载材料后，遇到一条既非正确性缺陷又非 spec 偏离的纯安全 finding（例：输出未转义、越权路径），两处条文给出相反的处置指向。

**判断**（依据上述事实）：「安全阻断无依据材料支撑」成立。必要性主张：安全轴的核心价值是给安全 finding 提供可装载的判断依据材料（评审轴三要素的第二要素），当前这一要素对安全是空的。

一手来源佐证：「A typical code review verifies that an application works as expected and that all requirements are met and implemented correctly. A secure code review, however, focuses on the manual and automated verification of security requirements.」来源：https://raw.githubusercontent.com/OWASP/www-project-code-review-guide/master/discussion/sections/whatisscr.md（检索 2026-12-19，官方仓库工作稿）。官方 v2 正式版同口径：「Secure Code Review is an enhancement to the standard code review practice where the structure of the review process places security considerations… at the forefront of the decision-making」。来源：https://owasp.org/www-project-code-review-guide/assets/OWASP_Code_Review_Guide_v2.pdf（检索 2026-12-19）。

## 本仓库攻击面（Q2）

按面盘点：威胁类别 + 证据（文件:行）+ 风险；事实与判断分开标。

**面 1 安装器写面（威胁类别：路径穿越删除、覆盖丢数据）**
- 事实：`skill remove` 路径穿越链三点在案——锁文件结构校验只查 `skills` 是对象、键名无形态校验（src/kernel/lockfile.ts:71-73）；remove 候选名只对锁文件记账校验（src/commands/skill/names.ts:108-110）；命中即 `fs.rmSync(entityPath, { recursive: true, force: true })`（src/kernel/skill-uninstall.ts:70）。锁文件键含 `../` 即目录穿越删除。
- 判断（依据：攻击链需用户动作）：现实风险中等——触发前提是恶意仓库投毒 `.infra-lock.json` 且受害者在其仓库主动跑 `skill remove`。
- 事实：install 面无穿越——add 条目名先对包编目校验，不在包内 readdir 清单即拒（src/kernel/installer.ts:76-80）；install 覆盖语义为整目录替换（installer.ts:97 rmSync 后 cpSync）。判断：同名技能静默替换属设计拍板，不是漏洞。

**面 2 外部命令面（威胁类别：shell 注入、argv 注入）**
- 事实：插件安装经 `spawnSync` 数组 argv（src/kernel/plugin-install.ts:32-35），命令组装为独立 argv 元素、不拼 shell（src/kernel/dsh-command.ts:50-66）——无 shell 注入。
- 判断：profile 参数仅非空校验（src/commands/plugin/run.ts:92-96），可传 `--flag` 形态构成对下游 dsh 的 argv 注入，影响限官方 CLI 参数混淆，低。
- 事实：dsh 不在 PATH 时经 `npx --yes @deepseek-ai/dsh` 转发（dsh-command.ts:14/18/43），信任锚 = registry 该包。

**面 3 bash 门禁面（威胁类别：仓库内容驱动执行）**
- 事实：`cmd_all` 用 `eval "$RUN_PREFIX $cmd"` 执行门禁命令（.sdlc/check.sh:470），输入 = config.sh（:456 源加载）；config 改动须过门禁提交。判断：属自伤面，低。
- 事实 + 实证否案：validate 对 acceptance 文件 frontmatter id 的错误只计数不中止（err 定义 check.sh:724），非法 id 值继续流入 :862 的 grep 正则拼接上下文（`'…'"${id}"'…'`）。候选威胁「id 写 `$(任意命令)` 过 validate 即命令执行」经最小复现否掉：bash 变量值拼接不构成命令替换（复现：`id='$(touch znx_flag)' && ref="$(echo test | grep -oE 'tes'"${id}"'t' || true)"`，flag 未生成）；且非法 id 在 :733 已记 err，validate 整体 rc=1 拒绝。无可利用面。
- 事实：多字节花括号标准两处不合规——check.sh:667 `$hexseg（`、:687 `$path（`（均在 die 消息内，语义无损）；外部输入有规整门——git 引用经 ref_key 白名单（check.sh:141-153）。

**面 4 npm 供应链面（威胁类别：发布篡改、CI 注入）**
- 事实：发布对账门完整——verify-pack 核 tarball↔仓库技能清单/插件三查/禁 node_modules/bin（scripts/verify-pack.ts）；prepublishOnly 恒拒目录直发（scripts/publish-gate.ts:14）。
- 事实：regression-gate.yml 触发器 push/pull_request（非 pull_request_target，:32-34）、permissions `contents: read`（:36-37）、actions 钉完整 commit SHA（:45/:58）。
- 事实：仓库无 npm provenance / trusted publishing 配置痕迹；npm 官方威胁模型下属「发布来源不可验证」档（来源 3、4、5）。判断：剩余信任假设 = maintainer 本机 npm publish 与 registry 账号。

**面 5 prompt 内容面（威胁类别：提示注入——判断）**
- 事实：技能/插件内容全为包内正源——installer 只从包内拷贝（installer.ts:75）、编目只读包内（catalog.ts:23-50）；运行时外联指示入口一处：skills/setup-workspace/references/decisions.md:54「URL 用 curl/WebFetch 获取」。
- 判断（依据：该指示驱动 LLM 拉外部文本）：LLM 拉取外部文本是间接提示注入的理论入气口；本仓技能正文自身不是外部可控输入。

**面 6 密钥面**：事实——全仓无硬编码密钥（grep 命中均为 `${credential:REF}` 模板占位与测试假值）；`.infra-lock.json` 只含指纹与时间戳（lockfile.ts:14-23）。

**安全轴判断依据候选材料（Q2 交付物，事实清单，改动面命中即装载）**：① skill remove/installer 路径处理 diff；② .sdlc/ bash 门禁命令构造 diff（eval 与引号）；③ workflow 触发器/权限/钉版 diff；④ npm files/bin/prepack 发布面 diff；⑤ 插件资产双份同步 diff（verify-pack/bundle 对账）；⑥ 技能正文外联指示 diff（curl/WebFetch 指示）；⑦ 锁文件与 tracker map 产物内容 diff；⑧ shell 多字节花括号合规 diff。

**盘点副产品（事实，主题外如实记录）**：AGENTS.md 双处漂移——「32 个技能」（AGENTS.md:5/7）vs 盘上 skills/ 42 目录；「src/ + bin/infra.ts」（AGENTS.md:9）vs 实际 src/kernel/ 布局。

## 业界方法论：分类学与定级（Q3）

**类别学（事实；时效见快照意识节）**

- OWASP Top 10 2025（top10.owasp.org 现指向 2025 版，2021 已非最新）：A01 Broken Access Control / A02 Security Misconfiguration / A03 Software Supply Chain Failures / A04 Cryptographic Failures / A05 Injection / A06 Insecure Design / A07 Authentication Failures / A08 Software or Data Integrity Failures / A09 Security Logging and Alerting Failures / A10 Mishandling of Exceptional Conditions。来源：https://top10.owasp.org/2025/（检索 2026-12-19）。
- CWE Top 25 2026（首个纳入利用指标的版本，基于 81,550 条 CVE 记录）：前 10 = CWE-79 XSS（44.24）/ CWE-78 OS 命令注入（44.19）/ CWE-89 SQL 注入（39.93）/ CWE-306 关键功能缺失认证（39.09）/ CWE-284 访问控制不当（38.28）/ CWE-94 代码生成控制不当（37.99）/ CWE-22 路径穿越（37.73）/ CWE-502 不可信数据反序列化（36.47）/ CWE-416 Use After Free（34.84）/ CWE-862 缺失授权（33.73）。来源：https://cwe.mitre.org/top25/ 与 https://cwe.mitre.org/top25/archive/2026/2026_cwe_top25.html（检索 2026-12-19）。对账锚点：CodeQL 查询 tags（`cwe-020` 形态）与 Semgrep security 规则强制元数据 `cwe` 均以 CWE 编号对账（事实）。
- STRIDE 六类（Microsoft Learn 官方原文）：Spoofing（冒用认证信息）/ Tampering（恶意篡改数据）/ Repudiation（否认操作且无法追溯）/ Information Disclosure（信息暴露给无权者）/ Denial of Service（损害可用性）/ Elevation of Privilege（非特权者获得特权）；适用设计期威胁建模（DFD + 信任边界逐类排查）。来源：https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats（检索 2026-12-19）。
- OWASP CRG v2 方法论：风险驱动（按模块暴露难易/损失价值/合规要求定审查强度）+ checklist 审查（数据验证/认证/会话/授权/加密/错误处理/日志/配置）。来源：来源 1（检索 2026-12-19）。

**定级标准（事实）**

- Semgrep security 类规则强制元数据：cwe、owasp、confidence、likelihood、impact、subcategory、vulnerability_class；confidence 三档原文——HIGH「高真阳性，适合 CI/CD」、MEDIUM「有误报仍可用」、LOW「预期误报多，audit 风格」；severity 四档 LOW/MEDIUM/HIGH/CRITICAL。来源：https://docs.semgrep.dev/contributing/contributing-to-semgrep-rules-repository（检索 2026-12-19）。
- OWASP 风险评级方法论：Risk = Likelihood × Impact（威胁代理 + 脆弱性 × 技术/业务影响），因子 0-9 打分取均值 → LOW/MEDIUM/HIGH → 严重度矩阵。来源：https://community.owasp.org/OWASP_Risk_Rating_Methodology（检索 2026-12-19）。
- CVSS（FIRST 官方）定位是漏洞数值评分标准（现行 v4.0），官方页不提代码评审用途；Semgrep 仅 Supply Chain 类用 CVE 定级——代码 finding 用 CVSS 定级无一手依据。来源：https://www.first.org/cvss/（检索 2026-12-19）。
- LLM 评审专用置信度标准：未找到一手来源；一手形态即 Semgrep 的 severity × confidence 二维。

**归纳骨架（判断）**：候选审查类别九类——①注入与不可信数据、②访问控制与授权、③认证与会话、④密码学使用、⑤安全配置、⑥依赖与供应链完整性（含密钥泄漏）、⑦日志/错误处理/信息泄漏、⑧设计与业务逻辑（STRIDE 作攻击者目标轴）、⑨内存与并发（涉系统语言时）。定级双轴 = severity（坏了多大事）× confidence（是不是真的），两维正交——LLM 评审最缺的是把两维显式分开（判断，依据 = Semgrep 一手形态 + 本调研实证否案：未经核验的 LLM finding 不该直接进阻断）。

## 落地形态与成本（Q4）

**分工事实（官方定位）**

- 机械工具 = 确定性引擎：Semgrep 规则扫描（18 个 GA 语言、Secrets 630+ 凭据类型）、gitleaks 密钥正则扫描（集成位 pre-commit/CI）、CodeQL 数据流分析且可设 required check 阻断合并。来源：https://docs.semgrep.dev/ 、https://github.com/gitleaks/gitleaks 、来源 6、来源 13（检索 2026-12-19）。
- LLM = 补业务逻辑与 triage，官方自认不可靠：Semgrep Assistant 官方分工「规则先出 finding，LLM 做 triage/解释/补业务逻辑（IDOR/越权）」且「Primarily supports findings generated by Semgrep Code」；Copilot code review 官方局限原文「not guaranteed to spot all problems」「has a risk of hallucination」「须辅以细致的人工评审」。来源：https://docs.semgrep.dev/docs/semgrep-assistant/overview 、来源 14、15（检索 2026-12-19）。
- OWASP CRG v2 §5.2：「All security code reviews are a combination of human effort and technology support」；工具「always need human verification… They do not understand context」。来源：来源 1（检索 2026-12-19）。

**三种候选形态（事实支撑 + 代价判断）**

1. **纯 LLM 安全轴**：轴清单加一行即成（dev-review SKILL.md:64-65「新轴 = 清单加一行……本节其余条文零改动」），零流程改动。代价（判断）：判断依据材料现状为零（Q1），须先有安全判断依据文档否则全降为建议；查全率官方自认不可靠，阻断定级会放大误报代价。
2. **LLM+工具混合轴**：与 Semgrep 官方分工同构（规则出 findings、LLM triage/补业务逻辑）。代价（判断）：轴表「判断依据」语义是装载文档，子代理持工具执行权须改轴表结构；聚合方「不重审不改写」（dev-review:62-63）下工具误报无法在聚合滤除。
3. **前置 SAST 门**：宿主侧机械检查已有单点——`cmd_all` 循环 config.sh 的 CHECK_LINT/CHECK_TYPE/CHECK_TEST（check.sh:452-482、config.sh:12-18），GitHub 官方 SAST 形态即 required check 阻断合并（来源 6、7）。代价（判断）：CHECK_* 均为全量命令无 diff 增量约定（事实）；机械门不裁量、误报直接卡提交；业务逻辑/上下文盲区仍无承接——门不替代轴（判断，依据来源 1）。

**结构事实**：加轴实际跨两处——技能条文（dev-review SKILL.md:64-65）+ 门禁词表（check.sh:826 `check_sections "$file" "标准轴 findings|Spec 轴 findings|汇总"` 对 review 报告硬校验必填节，新轴须扩该串）。

**成本与触发范围（判断）**

- 串行退化宿主：逐轴先后亲做（dev-review:59-61），2 轴→3 轴总时长 2T→3T 约 +50%（T = 单轴时长）；并行派发形态边际时长≈0（仅聚合加一节）。
- 全量 vs 按改动面触发：本仓安全敏感面集中于 src/kernel/ 安装器、.sdlc/ bash 门禁、workflow 与插件资产（Q2 盘点）；纯文档/技能条文改动跑安全轴收益趋零。轴清单现为静态枚举（dev-review:47-53），触发条件入轴定义则「加一行」须扩为「行带触发条件」；pre-push 覆盖口径只认 approved 评审（check.sh:591-604），与轴数无关，触发化不破坏门禁（事实）。

**范围边界（事实）**：危险操作判定（need 20261219-8dad FR-1/FR-2）判定对象 = 改动的功能可逆性、写入方 = dev-ship/dev-execute 写 PR 正文——与代码安全审查判定对象不同（操作可逆性 vs 代码内容缺陷）、阶段不同（PR 正文 vs dev-review findings），范围不重叠不互替。

## 对本项目的映射要点

- **回答了哪个决策**：Q1 证实「安全阻断零材料支撑 + 两处条文处置相反」——是立项安全轴 need 的核心事实；Q2 给出轴判断依据候选八类材料面；Q3 给出类别学（OWASP Top 10 2025 + CWE 编号对账）与定级骨架（severity × confidence）；Q4 给出三种形态的事实支撑与代价。
- **否掉的方案**：①「acceptance id 命令注入」候选威胁——经最小复现实证否掉（bash 变量值不二次解析 + :733 err 整体拒绝）；方法论含义：LLM 子代理出具的安全 finding 须经实证核验才能进阻断。②「安全轴可零材料运行」——被 dev-review:131 降级规则否掉，任何形态都需先有判断依据材料。
- **遗留给决策卡 / 未来 spec（不拍板）**：形态取舍（纯 LLM / 混合 / 前置门）；触发范围（全量 vs 按面）；判断依据材料的载体（新标准册入 CODING_STANDARDS 索引 vs 轴表内嵌清单）；findings 定级是否引入 confidence 维（现轴规则只有阻断/建议两级）。
- **快照意识**：OWASP Top 10 2025、CWE Top 25 2026 为检索日（2026-12-19）最新版，实现时请复核是否已有新年度版；Semgrep Assistant 能力描述同日口径。

## 来源清单（检索日期 2026-12-19）

一手来源：

1. OWASP Code Review Guide v2（官方 PDF）：https://owasp.org/www-project-code-review-guide/assets/OWASP_Code_Review_Guide_v2.pdf
2. OWASP What is Secure Code Review（官方仓库工作稿）：https://raw.githubusercontent.com/OWASP/www-project-code-review-guide/master/discussion/sections/whatisscr.md
3. npm Generating provenance statements：https://docs.npmjs.com/generating-provenance-statements
4. npm Trusted publishing：https://docs.npmjs.com/trusted-publishers
5. npm Viewing package provenance：https://docs.npmjs.com/viewing-package-provenance
6. GitHub About code scanning with CodeQL：https://docs.github.com/en/code-security/code-scanning/introduction-to-code-scanning/about-code-scanning-with-codeql
7. GitHub About code scanning alerts：https://docs.github.com/en/code-security/code-scanning/managing-code-scanning-alerts/about-code-scanning-alerts
8. Semgrep 文档主页：https://docs.semgrep.dev/
9. Semgrep security 规则强制元数据：https://docs.semgrep.dev/contributing/contributing-to-semgrep-rules-repository
10. Semgrep 规则语法：https://docs.semgrep.dev/writing-rules/rule-syntax/
11. CodeQL 查询套件定制：https://docs.github.com/en/code-security/code-scanning/creating-an-advanced-setup-for-code-scanning/customizing-your-advanced-setup-for-code-scanning
12. CodeQL 概览：https://codeql.github.com/docs/codeql-overview/
13. gitleaks 官方仓库：https://github.com/gitleaks/gitleaks
14. GitHub Copilot code review：https://docs.github.com/copilot/concepts/agents/code-review
15. GitHub Copilot responsible use：https://docs.github.com/en/copilot/responsible-use/agents
16. OWASP Top 10 2025：https://top10.owasp.org/2025/
17. OWASP Top 10 2021：https://top10.owasp.org/2021
18. CWE Top 25 主页：https://cwe.mitre.org/top25/
19. CWE Top 25 2026 榜单：https://cwe.mitre.org/top25/archive/2026/2026_cwe_top25.html
20. STRIDE（Microsoft Learn）：https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats
21. OWASP 风险评级方法论：https://community.owasp.org/OWASP_Risk_Rating_Methodology
22. CVSS（FIRST）：https://www.first.org/cvss/

仓库证据：全部为盘上文件:行，见正文引用。二手线索：无（未用博客/教程承结论）。
