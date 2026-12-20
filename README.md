# ai-infra

**门禁式 SDLC 技能套件 + 其 npm 安装器 `@hankchen/infra`。**

把「团队 + AI 协作开发」的流程规矩变成机器门禁：42 个技能（全部已实现，随 npm 包 `@hankchen/infra` 原样分发）驱动一条脊柱流水线，九类落盘产物承载全部流程状态，`.sdlc/check.sh` 把规矩变成机器判断。一次软件变更从想法送到验收，全程可中断、可审计、可续接：

```
need（澄清）→ spec（规格）→ plan（拆票）→ implement（实现）→ review（评审）→ accept（验收 = 合并候选放行门）→ ship（交付 = 合并 + 收口）
```

设计动机与特色设计见[设计动机与特色](./docs/design-rationale.md)；全部技能的分组职责表见[技能清单](./docs/skills.md)。

## 快速上手

依赖 git 与 bash；安装资产另需 Node.js ≥ 24.9.0。在目标 git 项目根目录装技能：

```bash
npx @hankchen/infra skill add    # 交互勾选要安装的技能（skill add <名...>、--all 免交互）
```

装卸对称，卸载与清单同在：`skill` 与 `plugin` 命令组各有 `remove`/`list`/`list-remote`（别名 `rm`/`ls`/`ls-remote`，行为一致）。卸载以 `.infra-lock.json` 记账为准——实体目录、agent 目录软链与记账一次清干净，无记账的名字不会被动（不误删自建内容）：

```bash
npx @hankchen/infra skill rm dev-spec             # 免交互卸载已装技能（rm = remove）
npx @hankchen/infra skill ls                      # 列已装技能（ls = list；ls-remote 列可装）
npx @hankchen/infra plugin rm @hankchen/dsh-demo  # 卸载插件（profile 由账面定位）
npx @hankchen/infra plugin ls                     # 列已装插件（按 profile 分组）
```

然后在目标仓库的会话里运行 `/setup-workspace` 接门禁。顺序固定：先装技能、后接门禁；只装技能不接门禁，流程技能会在入口校验时拒绝并提示先运行 /setup-workspace。安装与卸载命令形态、插件安装、npm 镜像代理与 tracker 配置见[安装与接入](./docs/getting-started.md)。

一轮最小闭环：

```
/dev-clarify → /dev-spec → /dev-plan → /dev-implement → /dev-review → /dev-ship
```

/dev-ship 内部自动串联合并候选验收（/dev-accept，passed 才放行合并单向门）与合并后收口；需在主干上手动补验收时才单独运行 /dev-accept。

## 文档

| 文档 | 说明 |
|---|---|
| [docs/getting-started.md](./docs/getting-started.md) | **安装与接入**：技能/插件安装与卸载命令、清单视图、npm 镜像代理、接入后的工作区、check.sh 子命令 |
| [docs/design-rationale.md](./docs/design-rationale.md) | **设计动机与特色**：要解决的三种失控、四层防线、七个特色设计、致谢 |
| [docs/skills.md](./docs/skills.md) | **技能清单**：42 个技能的分组职责表 |
| [docs/maintainer-guide.md](./docs/maintainer-guide.md) | **维护者指南**：仓库结构、src 模块、开发命令与类型硬约束、已知坑、发布流程 |
| [docs/METHOD.md](./docs/METHOD.md) | 流程规范（唯一来源） |
| [docs/sdlc-skills-blueprint.md](./docs/sdlc-skills-blueprint.md) | 设计蓝图（唯一设计真相源；治理规则：先改文档再改技能） |
| [docs/concepts.md](./docs/concepts.md) | 概念定位档案 |
| [docs/plugin-assets.md](./docs/plugin-assets.md) | 插件资产规范 |
| [docs/standards/](./docs/standards/) | 编码标准分册 |
| [docs/sessions/](./docs/sessions/) | 设计会话纪要 |
| [GLOSSARY.md](./GLOSSARY.md) | 术语表 |

## 项目状态

42 个技能（全部已实现；test-\* 测试技能族 6 个随 spec 20261212-f428 round 1 交付（2026-12-13）——「环境档案 → 用例生成审核 → 提测零人工验收 → 冒烟转化 → 双重回归 → 归因三分」独立测试链，测试人员手动触发不串联 dev-\*，规则文本随蓝图 v1.57 同批、清单翻转随蓝图 v1.59 同批；arch-assess 既有库现状分析随 spec 20261206-091d round 2 交付——规则文本随蓝图 v1.52 同批；arch-\* 架构技能族 3 个随 spec 20261206-3707 交付——「走查定架构 → 基线 → 审查防跑偏」链，规则文本随蓝图 v1.51 同批；含 design-\* 界面设计套件 4 个，spec 0015 交付；dev-quick-implement 快通道随 spec 20261111-1dcd 交付）。样张保真两档制（dev-overview 样张与 design-\* 原型升预览级、走查联动出样复述）随 spec 20261205-8685 交付（规则文本随蓝图 v1.50 同批）；样张保真三档制与原型留档复用（澄清级 / 预览级回退 / 高保真级首选——澄清期原型经 design-ui 高保真出样、定稿留档 assets、走查期引用不重做）随 spec 20261220-f517 交付（规则文本随蓝图 v1.72 同批）。
