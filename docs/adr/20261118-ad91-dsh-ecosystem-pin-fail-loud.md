---
id: 20261118-ad91
status: accepted
created: 2026-11-18
---
# 20261118-ad91: dsh 官方发布星座错位期间的插件依赖策略——如实钉版 fail-loud + 集成前置门兜底

> 决策 2 中「真跑分支运行时解析官方 next 标签取版」的机制已被显式钉版常量取代（该机制标
> superseded；替代决策依据 = spec 20261219-49c8 实现决策「dsh-mcp e2e 钉版与断言对齐」，
> 承载票 20261219-63b6，详见决策 2 内 supersede 记录）。本 ADR 整体仍 accepted：决策 1/3
> 不受影响，决策 2 的背景事实（兼容星座只存在于 rc 同版组合、peer 精确钉同版）沿用为钉版
> 选型依据。

## 背景

`@hankchen/dsh-mcp`（spec 20261117-34d4）依赖官方 `@deepseek-ai/dsh-mcp-manager` 挂载 server 舰队引擎。实现期实证（票 20261117-975b 三轮真实 boot 探针 + 票 20261118-2d72 npm view 逐一核验）：官方各包**peer 精确钉同 rc 兄弟套件**（manager 0.2.2-rc.X 的 peer 钉 dsh-tools/mcp-client/util-values/typert-protocol 0.2.2-rc.X），而主包 `@deepseek-ai/dsh` 的 npm `latest` 标签（0.2.2-rc.1）没有兼容 manager——`latest` 星座组合无法安装，兼容组合只存在于 `next` 标签（0.2.2-rc.2+）。官方 `dsh plugin install --allow-version` 豁免路径被探针证伪：精确版本豁免后 boot 兼容门再次禁用 manager 行，双豁免后 manager activate 因 peer 解析缺 `ReconnectSchema` 导出失败，连带插件行 pending、settings 命名空间 `mcp` 不存在——豁免不可达。

## 决策

1. **插件依赖如实钉版，不做兼容性伪装**：`engines.dsh: ">=0.2.2-rc.2"`（显式排除无兼容 manager 的官方 latest rc.1）、`dependencies.@deepseek-ai/dsh-mcp-manager: "^0.2.2-rc.2"`（覆盖 rc.2/3/4 与 0.2.2 正式版、prerelease 语义不误吸 0.3.x）。错配组合（latest 宿主 + 本插件）被官方安装门显式拒绝——fail-loud 优于静默错配（静默错配的失败形态是插件 pending 无提示，排障成本远高于安装期拒绝）。
2. **集成验证用显式钉版本组合真跑，不由 latest 不可用阻塞**：集成测试前置门四条件（node <24 / registry 不可达 / 包未发布 / 兼容星座不可达），真跑分支显式钉 `dsh@<dist-tags.next>` + 同版 manager；latest 错位期间端到端覆盖不静默消失（skip 必须留因，版本家族正则不得硬钉——评审 20261118-923e 阻断 1 的教训）。
   **〔supersede 补录 2026-12-19〕**本决策「运行时解析官方 next 标签取版」的机制被显式钉版常量替代（机制级 superseded）：浮动探测在上游 0.3.0-rc.1 发版日被实证为 CI 红因（仓内零提交、上游一发版即红，复盘 20261219-f581 A 段红因）；替代决策依据 = spec 20261219-49c8 实现决策「dsh-mcp e2e 钉版与断言对齐」，承载 = 票 20261219-63b6（钉版常量落 test/e2e/dsh-mcp-e2e-integration.test.ts，注明钉版依据与复核触发点；前置门对钉版组合做在架探测，失达 skip 留因）。决策其余内容沿用：显式钉版本组合真跑、前置门 skip 留因、版本家族正则不得硬钉；钉版选型沿用本决策背景事实（宿主与 manager 同版才满足 peer 星座）。
3. **不绕开官方 manager 自实现管理面**（spec 非目标 6 的延续）：生态错位是官方发布节奏问题，插件侧唯一正确动作是如实声明 + 显式拒绝，官方补发兼容星座后无需改插件即可直装（`engines` 无上界 + manager 范围覆盖式声明）。

## 后果

- 正面：错配在安装期显式暴露（用户可执行动作明确：切 next 标签宿主）；官方对齐 latest 后零改动直装；集成覆盖随生态前移自动恢复真跑。
- 代价：latest 宿主用户当前装不上本插件（README「已知边界」写明）；发布面必须随官方星座演进观察（`npm view` 核验留痕进发布纪律）。
- 复核触发点：官方 latest 升至 rc.2+ 时本 ADR 的背景事实失效，届时钉版范围无需改（已覆盖），此 ADR 记录的错位处置不再活跃。（2026-12-19 实况：官方 latest = 0.3.0-rc.4，触发点已触发，错位处置不再活跃；集成验证侧的取版机制 supersede 另见决策 2 补录。）
