# 生成与升级细则（§3–§5 阶段按需加载）

一切文件生成以 assets/ 模板为唯一来源，禁止凭记忆手写。每完成一个目标，向用户报告一行"覆盖 / 保留 / 补缺"决策。

## 1. 各目标的确切写法

### .sdlc/check.sh

- 拷贝 `assets/check.sh` → `<repo>/.sdlc/check.sh`，`chmod +x`。
- 重跑整体覆盖（纯逻辑，无用户数据）。
- `.sdlc/`、`.sdlc/trackers/` 目录随写随建。

### .sdlc/hooks/l4-guard.sh

- 拷贝 `assets/hooks/l4-guard.sh` → `<repo>/.sdlc/hooks/l4-guard.sh`，`chmod +x`，重跑整体覆盖（纯逻辑）。
- `.sdlc/hooks/` 目录随写随建。脚本自包含（stdin JSON 判定，读 config.sh 的 CODE_DIRS），不依赖 check.sh；deny/放行语义见蓝图 §14 与 spec 0005。
- 平台接线（hooks 配置块）属智能体额外动作，见 §2——仅命中 ZCode 适配器时执行。

### .sdlc/trackers/{local,github,gitlab,codeup}.sh

- 拷贝 `assets/trackers/local.sh` → `<repo>/.sdlc/trackers/local.sh`，`chmod +x`，可整体覆盖。
- 决策 1 选了 github / gitlab / codeup → 追加拷贝 `assets/trackers/<决策1>.sh` 并 `chmod +x`，可整体覆盖；codeup 形态为 MCP 优先（TRACKER=codeup 且检测到 Codeup MCP 即零配置投影，`TRACKER_REPO` 未配置时按仓库名自动匹配并回写记忆化；TRACKER=github/gitlab 时不进 MCP 路径）+ 适配器兜底（`TRACKER_REPO` 坐标与 `CODEUP_TOKEN` / `CODEUP_ASSIGNEE` / `CODEUP_WORKITEM_TYPE` 三项 REST 配置，未配 MCP 时必填，缺失逐项警告跳过）——待补项在收尾报告"config 待补项"中列出（写法见 references/decisions.md 决策 1）。
- 扫描发现的其他 `.sdlc/trackers/*.sh`（用户自定义适配器）**一律不动**。

### .sdlc/config.sh（仅缺失时生成）

```sh
# SDLC 流程配置（本文件归用户所有；setup-workspace 重跑绝不覆盖）
TRACKER=<决策1>
TRACKER_REPO="<决策1，local 时留空>"
BASE_REF=<探测：origin/HEAD 或 main，用户可改>
RUN_ENV=<决策2>
RUN_PREFIX="<决策2，构造法见 references/decisions.md>"
PKG_MGR=<决策2>
CODE_DIRS=<scan-signals §5 探测>

CHECK_LINT="<scan-signals §3 探测>"
CHECK_TYPE="<同上>"
CHECK_TEST="<同上>"
```

探测不到的项留空字符串，不编造。存在即跳过（读一下确认非空即可）。

### docs/METHOD.md

拷贝 `assets/METHOD.md` 整体覆盖（仅 setup 可写，无用户手改预期）。docs/ 目录随写随建。

### docs/standards/ 与 CODING_STANDARDS.md

- 按决策 3 执行导入/生成，细则见 references/decisions.md。
- CODING_STANDARDS.md 已存在非空内容 → 不动，只在收尾报告提醒可用决策 3 追加索引。

### docs/standards/ 安全场景层（决策 5 确认生成后执行）

两文件：骨架册 docs/standards/security-review.md（拷贝 assets/standards/security-review.md）+ 场景适用性清单 docs/standards/security-review-scene.md（模板画像填充生成）。同名三态逐文件判定，自有册一票短路两文件：

1. **已有自有安全标准册（docs/standards/security-review.md）→ 不拷骨架、不生成场景清单，收尾报告「保留：项目自有安全标准册优先」**——自有册已是项目级定制源，叠加场景清单形成双定制源打架；dev-review 装载自有册。
2. **已有同名场景清单（docs/standards/security-review-scene.md）→ 不覆盖，收尾报告「保留」**——场景清单归项目维护；骨架册照下一支判定。
3. **骨架册缺 → 拷骨架（场景清单支独立按分支 1/2 判定），收尾报告「补缺/覆盖」**——骨架在盘即跳过拷贝，缺则整文件复制（套件资产，升级重跑整体覆盖）；场景清单缺 → 以 assets/standards/security-review-scene.md 模板按扫描画像填充生成（执行体不凭记忆手写）。

场景清单生成纪律：

- 命中面清单与休眠类别标记按 scan-signals §7 安全面信号判定：命中面逐行附证据信号；休眠逐类附「该类全部适用面无正面信号」依据；存疑类别不标休眠，保持可达。
- 四段固定结构照模板保留（覆盖声明/命中面清单/休眠类别标记/过期信号条款），模板使用说明段与标注「示例行」的行在生成时删除，不进目标项目清单。

升级语义（已接入仓库重跑——`.sdlc/check.sh` 在盘即升级模式，SKILL §1 判定）：骨架升级整体替换以场景清单在场为前提——场景清单（security-review-scene.md）与骨架册安装同原子（同名三态分支 3 才生成两件，分支 1 自有册态永不生成场景清单），场景清单在盘即证明同名册为套件骨架（可能旧版）→ 整体替换（整文件复制覆盖），收尾报告「覆盖」；场景清单不在盘的同名册一律按自有册保留（不替换），收尾报告「保留：项目自有安全标准册优先」；场景清单在盘而同名册不在 → 补缺拷贝，收尾报告「覆盖」；场景清单本身照分支 2 不覆盖，收尾报告「保留」；逐项覆盖/保留/补缺沿用既有收尾口径。本段是分支 3 括注「升级重跑整体覆盖」的执行细则——升级模式下骨架在盘不再一律跳过拷贝，按场景清单在场性判别后处置；上方三态分支字面不变，唯升级模式触发时骨架侧按本段处置。多仓工作区逐仓同规则：逐仓场景清单即逐仓痕迹，逐仓判别逐仓处置。

### GLOSSARY.md

- 不存在 → 用 `assets/GLOSSARY.md` 创建。
- 已存在 → 只补缺失的"流程术语与状态"章：检查是否含 `## 流程术语与状态` 标题；缺失则把 assets/GLOSSARY.md 的该章内容追加到文件**末尾**（项目术语章在前就在其后追加，保持既有内容一字不动）。已含该章 → 跳过。

### .gitignore

逐行幂等追加八条过程档忽略行（老谱系四目录目录级排除 + features 布局四组文件模式——升级工作树的老目录 untracked 过程档残留与需求文件夹内过程档一律不进库），确切写法（逐字落盘）：

```
docs/tickets/
docs/reviews/
docs/acceptance/
docs/overviews/
docs/features/*/ticket-*.md
docs/features/*/review-*.md
docs/features/*/overview-*.md
docs/features/*/acceptance-*.md
```

- 幂等语义：每行先 grep 后追加——缺哪行补哪行，八行齐备即跳过，重跑零变化。目录级条目罩住已废弃老目录的 untracked 残留，文件模式条目需求文件夹懒创建，对不存在路径均无副作用。
- 用户已有 .gitignore 内容一行不动：只追加缺失行，不改写、不重排、不删任何已有行。
- 不设标记块：八行内容固定、追加去重即幂等，无需标记判定（标记段只有多仓工作区模式的成员登记在用，见「多仓工作区模式」）。

### .git/hooks/commit-msg、pre-push

每个 hook 写成一行转发（以 commit-msg 为例，`sdlc-managed` 标记必须保留，幂等判定靠它）：

```sh
#!/bin/sh
# sdlc-managed: forward to .sdlc/check.sh（由 setup-workspace 安装，重装会覆盖本文件）
exec "$(git rev-parse --show-toplevel)/.sdlc/check.sh" commit-msg "$@"
```

pre-push 同理，子命令换为 `pre-push`（无参数转发）。写完 `chmod +x`。
轻门禁必须挂 commit-msg 而非 pre-commit：git 在 commit-msg 时点才写入 commit message，pre-commit 时消息尚不存在。

**外来 hook 处置**：已存在且不含 `sdlc-managed` → **不覆盖**；读出其内容摘要告知用户，给两个选项：把原有逻辑并进 check.sh 后重装，或用户自行串联（`exec` 前加调原 hook）。用户不选就跳过并列入收尾报告。

### docs/ 产物目录

**不创建**。流程产物按需落盘：需求文件夹 `docs/features/<needId>-<slug>/` 由 claim 取号时创建并落 `need.md` 占位，不留 .gitkeep。

### 多仓工作区模式（仅 SKILL §0 判定进入该模式时执行）

- **工作区仓库**：根目录 `git init -b main`（分支 2 前提即根非仓库，无需防重）。随后按本节以上各目标在根落全套：check.sh、l4-guard、trackers、config.sh（仅缺失时生成）、METHOD.md、GLOSSARY、CODING_STANDARDS、AGENTS.md 哨兵（§2）、根 commit-msg/pre-push 转发，语义与单仓完全一致；docs/ 产物目录照旧懒创建（需求文件夹由 claim 即建）。根不装成员源码：CODE_DIRS 与 CHECK_* 探测不到即留空；fresh init 无 origin/HEAD，BASE_REF 落 `main` 默认值。
- **成员清单 `.sdlc/members.list`**：决策 4 确认后落盘，逐行一个成员目录名（相对根、无斜杠、按扫描顺序）；归 setup 所有权，重跑按新确认结果**整体重写**。被排除的候选不落行。`.sdlc/` 随写随建。
- **根 .gitignore 成员标记段**：登记成员目录，防嵌套 git 仓库被误收进工作区仓库索引。段格式（标记行措辞勿改，幂等判定靠 begin/end 标记）：

  ```
  # sdlc:members begin（setup-workspace 管理，勿手改；重跑按成员清单整体重写）
  frontend/
  backend/
  # sdlc:members end
  ```

  - .gitignore 不存在或无 begin 标记 → 文末追加：已有内容时先空一行再落段，新文件直接落段；段内为成员清单逐行 `<目录名>/`。
  - 已有 begin 标记 → 只重写 begin/end 之间的行；标记行与块外内容一字不动，不重复追加段。
  - 成员为零（用户排除全部候选）时段内留空，标记行保留。用户自有行（标记段外的任何行）任何情况下不动。

- **成员 hook `<成员>/.git/hooks/commit-msg`（成员提交门禁转发；只装 commit-msg，不装 pre-push——成员不跑 lint/test，need C3）**：转发模板如下，`sdlc-managed` 标记保留（幂等判定靠它，重装整体覆盖）：

  ```sh
  #!/bin/sh
  # sdlc-managed: forward to workspace root .sdlc/check.sh（由 setup-workspace 安装，重装会覆盖本文件）
  msg="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
  cd "$(dirname "$(git rev-parse --show-toplevel)")" && exec ./.sdlc/check.sh commit-msg "$msg"
  ```

  两步各有硬理由：git 传给 hook 的是相对成员仓库的消息文件路径，先取绝对路径，否则锚定后路径失效、读错消息文件；check.sh 以 `git rev-parse --show-toplevel` 自定位仓库根，成员内触发会落到成员仓库、根需求文件夹（docs/features/）被读空——先 `cd` 锚定到工作区仓库根再 `exec`，成员提交校验的才是工作区仓库根需求文件夹里的产物。外来 hook 沿用本节以上「.git/hooks/commit-msg、pre-push」条款：不覆盖，报告并给合并方案。成员被单独 clone 到工作区根之外时转发会因找不到 check.sh 拦截提交——那是安装损坏信号，重跑 /setup-workspace 复原。

- **安全场景层逐仓落装（决策 5 确认生成后执行）**：对成员清单逐仓循环，每个入册成员子仓库的 docs/standards/ 各落骨架册 + 场景清单两文件：逐仓扫描画像逐仓生成（按该成员仓内容跑 scan-signals §7 安全面信号，成员技术面不同场景清单逐仓不共享）；同名三态逐仓判定（「安全场景层」节三分支逐仓适用，逐仓独立判定互不影响）；幂等重装语义一致（重跑既有场景清单不覆盖）；逐仓收尾报告记录（收尾报告多仓行按仓列出安全场景层落装结果）；非成员目录零接触（决策 4 既有纪律，安全场景层同受约束）。

## 2. AGENTS.md 收口（§4，最后一步执行）

哨兵块固定文本（措辞勿改，与 assets/METHOD.md、GLOSSARY.md 的引用关系已内置；`assets/AGENTS.md` 开箱模板的哨兵块与本固定文本逐字一致，改一处须同步另一处）：

```markdown
<!-- sdlc:begin 由 setup-workspace 管理，勿在此块内手改 -->
## 开发流程（强制，不可协商）
完整规则见 docs/METHOD.md，术语与状态定义见 GLOSSARY.md。
- 改动源码前必须存在 status: approved 的 spec 与对应工单；小修走 [trivial] 豁免（retro 审计）。
- 提交必须通过 .sdlc/check.sh；禁止 --no-verify。
- 评审标准轴依据 CODING_STANDARDS.md 及其索引的 docs/standards/ 文件。
- 不确定当前阶段就运行 /sdlc，不要凭记忆推进。
<!-- sdlc:end -->
```

三态：
1. 文件不存在 → 用 `assets/AGENTS.md` 模板创建（一级标题 + 项目速览区含蓝图指针行占位——指向 docs/blueprints/、落非哨兵区 + 哨兵块，全以模板为准）；收尾报告说明已代建。
2. 存在但无 `<!-- sdlc:begin` → 原内容不动，文末空一行后追加哨兵块。
3. 已有标记 → 只替换 `<!-- sdlc:begin …` 到 `<!-- sdlc:end -->` 之间的内容，块外一字不动。

智能体额外动作（命中 references/agent-adapters/ 时）在此一并执行——如 Claude Code：CLAUDE.md 不存在则创建一行 `@AGENTS.md`；已存在则在文末追加该行（已有则跳过）。ZCode：把 L4 的 PreToolUse hooks 块合并进工作区 `<repo>/.zcode/config.json`（模板与幂等语义见 references/agent-adapters/zcode.md）——文件不存在则创建；已存在则只替换/新增 `hooks` 键，其余内容（如 mcp 配置）一字不动；`hooks.enabled` 必须为 `true`（配置文件 hooks 缺省禁用），用户已有其他 hooks 一并保留，收尾报告说明置 true 的连带影响（原本禁用的配置 hooks 将一并生效）；合并后确认全文仍是可解析的 JSON，不可解析即回滚本次合并并报告。

### 成员 AGENTS.md 哨兵块（仅多仓工作区模式）

多仓工作区模式下，对每个入册成员子仓库落**成员版**哨兵块（成员内不落根版流程块）；
固定文本如下，落装时 `<成员目录名>` 替换为成员清单中的目录名（措辞勿改）：

```markdown
<!-- sdlc:begin 由 setup-workspace 管理，勿在此块内手改 -->
## 开发流程（本仓库是 SDLC 多仓工作区的成员子仓库）
本仓库 `<成员目录名>` 是多仓工作区的成员子仓库，所属工作区仓库在上级目录：need/spec/工单、docs/、.sdlc/ 等流程产物全在工作区根。
- 流程操作（/sdlc、need/spec/工单、check.sh）一律回工作区根进行，本仓库内不落流程产物。
- 代码修改在本仓库内照常进行；提交须带 [#NNNN] 或 [trivial] 豁免，成员 commit-msg hook 会转发到工作区根校验。
- 完整规则见工作区根 docs/METHOD.md，术语与状态定义见工作区根 GLOSSARY.md。
<!-- sdlc:end -->
```

三态与根版同规则：
1. 文件不存在 → 创建：一级标题 `# AGENTS.md`、空行、成员哨兵块；收尾报告说明已代建。
2. 存在但无 `<!-- sdlc:begin` 标记 → 原内容不动，文末空一行后追加成员哨兵块。
3. 已有标记 → 只替换 `<!-- sdlc:begin …` 到 `<!-- sdlc:end -->` 之间的内容为成员哨兵块。

块外内容任何情况下一字不动；幂等重装靠标记判定，同文本重跑文件零变化。

## 3. 自检（§5 第 1 步）

依次运行并确认正常输出（在仓库根执行）：

```sh
<repo>/.sdlc/check.sh phase      # 空库各类型显示（无），不报错
<repo>/.sdlc/check.sh frontier   # 显示（空）提示
```

任一报错即安装损坏：停止，读报错修复（多为 config.sh 语法或可执行位），修完重跑自检。

## 4. 收尾报告模板（§5 第 2 步）

```markdown
## setup-workspace 完成报告

**本次动作**（覆盖/保留逐项）：
- 覆盖 .sdlc/check.sh；生成 .sdlc/config.sh（模板）；生成 .sdlc/trackers/local.sh
- 覆盖 docs/METHOD.md；GLOSSARY.md 补"流程术语与状态"章
- .gitignore <幂等追加过程档忽略八行 | 八行已齐备跳过>（docs/tickets/、docs/reviews/、docs/acceptance/、docs/overviews/ 老四目录 + docs/features/*/ticket-*.md、review-*.md、overview-*.md、acceptance-*.md 四组）
- AGENTS.md <创建|追加哨兵块|替换块内内容>；hooks <安装 commit-msg/pre-push|发现外来 hook：说明>；L4 hook <已装（guard 脚本 + .zcode/config.json hooks 块，ZCode 会话）|未识别 ZCode 会话，未装平台接线，guard 脚本仍就位>
- 编码标准：<导入 N 份到 docs/standards/ | 引入 <lang> starter | 跳过>
- 安全场景层（决策 5）：<骨架册 + 场景清单两文件落盘（补缺/覆盖）| 保留：项目自有安全标准册优先，未拷骨架未生成清单 | 同名场景清单保留，骨架册补缺 | 跳过（用户未确认生成）>
- 识别智能体：<name|未识别，走通用流程>；仓库类型：<单仓库|monorepo（N 包）|多仓工作区（N 成员）>
- 多仓工作区：<git init 根为工作区仓库；成员清单 .sdlc/members.list 落 N 名（<目录名、…>）；用户排除：<目录名、…|无>；.gitignore 标记段 <追加|重写>；非成员目录零接触>

**探测画像**：语言 <…>；版本管理 <…>；包管理器 <…>；检查命令 <…或"未发现">

**config 待补项**：
- TRACKER_REPO（<原因>）
- CHECK_LINT/CHECK_TYPE/CHECK_TEST 留空（<原因>）
- <Codeup MCP / gh 登录等待办>

**下一步**：运行 /sdlc 查看流程状态总览（总控技能未实现时：告知"建议实现 sdlc 技能后使用"）。
```
