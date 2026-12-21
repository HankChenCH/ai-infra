---
id: 20261221-f6b7
status: done
created: 2026-12-21
done: 2026-12-21
---
# 安全轴交付批与 v0.8.0 发布周期复盘

## 复盘范围

- git 区间：`4d1acef..HEAD`（100 提交；起点 = 上一份 done 复盘 20261219-f581 落盘提交之后，终点 = 2026-12-21 发布收口 `252d756`）；范围经用户 2026-12-21 确认。
- 关联 spec 与 acceptance：spec 20261220-65f5（验收 20261220-2558 passed）、spec 20261219-fccc（验收 20261219-449c passed）、spec 20261220-f517（验收 20261220-3a5a passed）；v0.8.0 发布周期（记账 `252d756`、tag `v0.8.0`、GitHub Release、npm publish `@hankchen/infra@0.8.0`）。
- 用户口述主题：v0.8.0 发布周期复盘。

## 豁免审计

区间 `[trivial]` 提交共 **26 笔**（口径修正：范围确认时预估 13–15 笔，实际以 `git log --grep='\[trivial\]'` 圈定 26 笔）。逐条 diff 证据（`git log --numstat` + 定点 `git show`）判定：

| 提交 | diff 证据 | 判定 | 依据 |
|---|---|---|---|
| 252d756 | CHANGELOG.md +50 / package.json +1（版本字段） | 合规 | 发布记账（dev-release §4.3 规定形态）；豁免理由与用户 §3 版本确认在 message |
| 01089fb | .sdlc/trackers/github.map +3 | 合规 | 记账面触碰附载体引用（验收留存档 3a5a + 聚合单 #388 评论双源）与验证注记（pre-push 过门），通道判定细则例外形态 |
| ebc2864 | skills/dev-accept/SKILL.md +1 / skills/dev-spec/SKILL.md +1 | 合规 | 钉点同批翻转跨会话残留补齐：载体 = docs/standards/commit-channel-selection.md（分册已在库 dacd8ba），用户 2026-12-21 拍板；纯条文增量 |
| 75780b7 | .sdlc/check.sh +7 / skills/setup-workspace/assets/check.sh +7（双份逐字一致） | 合规（踩线） | 门禁可执行逻辑增量经 [trivial]：载体引用（用户 2026-12-20 票 20261220-bd6c 收口显式授权吸收在途反改）与验证注记（check.sh all 全绿、两处双份漂移红同源消解）齐备，通道判定细则例外形态；该块即本周期会话观察到 ⚠ 软守护的来源 |
| 687d16e | docs/needs/…db3f… +2 | 合规 | need 状态置位（纯文档） |
| ff26f00 | github.map +1 / 蓝图 README +1 / need +28 / spec +2 | 合规 | 收口置 done + 蒸馏折回 + 投影记账（纯文档） |
| 7f06d08 | github.map +2 / spec +1 | 合规 | 记账 + spec 备注 |
| e7756c7 | need +1 / spec +80 | 合规 | spec 定稿 approved 入库（纯文档） |
| 2bb8036 | 蓝图 README +2 / need +163 | 合规 | need 定稿落库 + 主册词条登记 |
| d9d5966 | need +2 | 合规 | 状态置位 |
| 1f411c9 | github.map +1 / 蓝图 README +1 / need +9 / spec +104 | 合规 | 收口 + spec 入库 + 记账 |
| 4848098 | need +2 | 合规 | 状态置位 |
| 4bb4f6b | need +11 / spec +101 | 合规 | 收口 + spec 入库 |
| c79a51f | need +2 | 合规 | 状态置位 |
| dd75656 | github.map +3 / need +6 / spec +2 | 合规 | 收口 + 记账 |
| c9c9b31 | need +69 | 合规 | need 定稿落库 |
| e05f7c9 | need +77 | 合规 | need 定稿落库 |
| 33a6140 | need +2 | 合规 | 状态置位 |
| 5cd139a | need +6 / spec +2 | 合规 | 收口置 done |
| df08def | spec +104（父 = 44e603a，PR #381 合并点，远端线） | 合规 | spec 定稿入库（纯文档）；涉并行线重复落库，见其他发现 1 |
| f1783fb | spec +104（父 = 852e6cd，本地线） | 合规 | 与 df08def 内容逐字一致（`git diff df08def f1783fb -- <file>` 为空），互非祖先；见其他发现 1 |
| 852e6cd | github.map +3 | 合规 | 投影记账 |
| 5a06c46 | need +4 / spec +88 | 合规 | 分期回填 + spec approved |
| 94384b8 | need +58 | 合规 | need 定稿落库 |
| e121c01 | need +15 | 合规 | need 定稿落库 |
| 4b1e4e3 | docs/research/…6bda… +149 | 合规 | 调研报告落盘 |

滥用：0 笔；存疑：0 笔。

**--no-verify 嫌疑提交清单：无**（区间 100 提交 subject 全部带 `[#YYYYMMDD-4hex]` / `[#NNNN]` / `[trivial]` / `Merge` 形态；机械扫描 `git log --format=%s` 过滤零命中）。

## 其他发现

1. **并行历史线重复落库**（流程卫生，无内容损害）：f1783fb（本地线，父 852e6cd）与 df08def（远端线，父 44e603a）同内容各落库一次（同主题、同文件、各 +104 行），互非祖先，经 9aa49e6「BASE_REF 同步——文件面零交集」汇合，终态一致。同源提交在「本地线 + PR 线」双线交付场景有复发面；机械面无低成本守卫，登记观察。
2. **验收残余风险与下一轮建议**（均已随 fulfilled 经用户显式接受，载体在盘）：
   - 3a5a（保真三档制）：残余风险 8 条瑕疵级 + 下一轮建议 6 条（need 20261220-db3f fulfilled 标注 round 2 候选归后续独立立项）；
   - 2558（安全场景生成）：残余风险 6 条（need 20261219-60c6 fulfilled 同上标注）；
   - 449c（安全组合走查）：残余风险 2 条（need 20261219-8e4b fulfilled）。
3. **会话经验**（v0.8.0 发布周期实证）：
   - AGENTS.md「常用命令」行写 `node .sdlc/check.sh …`；实态 check.sh 是 bash 脚本（shebang `#!/usr/bin/env bash`），经 node 直跑必报 `ERR_UNKNOWN_FILE_EXTENSION`。且非交互 shell 缺省 node v22.23.5 低于 engines ≥24.9.0（.nvmrc 钉 24.22.1），须先 `fnm use`。本次发布 §4.1 首发即踩此双坑（后台任务 exit 1）。
   - 聚合化时代「清扫先于推送」首例：票文件 gitignore 清扫后 pre-push 回退查账全空（票级映射行从未落过——聚合化后票不再单独投影），三票幽灵引用拒推，靠补账 01089fb 解；fallback 判据注释「票投影过即有行」的假设在聚合化后不再自然成立。
   - npm publish 受理后 registry 传播延迟实测约 4 分钟（`npm view` 前 12 次轮询返回 0.7.0、第 13 次返回 0.8.0，轮询间隔 20s）；dev-release §4.5 判据若按单发查证会误判失败。

## 改动清单

| # | 类型 | 目标文件 | 建议改动 | 理由 | 默认建议 |
|---|---|---|---|---|---|
| 1 | 标准 | AGENTS.md（常规区「常用命令」行） | 门禁命令行改为 `./.sdlc/check.sh …` 直跑形态，并注明 node 版本前置（`fnm use`，随 .nvmrc） | 文档与脚本实态相悖（bash 脚本不能经 node 直跑），本次发布 §4.1 首发误发即源于此 | 采纳 |
| 2 | 技能 | docs/sdlc-skills-blueprint.md（dev-spec / dev-accept 收口批规格节）→ skills/dev-spec/SKILL.md、skills/dev-accept/SKILL.md 对应钉点 | 收口批「投影账本随批」义务明确含票级 → 聚合单映射行（票无独立单也落绑定行）；治理通道先蓝图后技能 | 聚合化后票级行缺失，使 pre-push fallback 在「清扫先于推送」场景必然落空（本次首例，靠补账解） | 采纳 |
| 3 | 技能 | docs/sdlc-skills-blueprint.md（dev-release 规格节）→ skills/dev-release/SKILL.md §4.5 | 判据条补「registry 传播延迟下 `npm view` 须轮询重试（如每 20s 至命中或超时），单发非命中不判失败」 | 本次实测传播约 4 分钟，单发查证会误判发布失败 | 采纳 |

## 采纳与落实

用户 2026-12-21「全采纳」。逐条落实形态与载体：

| # | 落实形态 | 载体 | 提交 |
|---|---|---|---|
| 1（AGENTS.md 门禁命令行纠错） | 文档承载——AGENTS.md 为每会话入口上下文，命令行修正对执行代理直接生效 | 本报告改动清单第 1 行（已落实） | 2be02b5 `[trivial]`（纯文档通道） |
| 2（收口批票级 → 聚合单映射行义务） | 技能步骤——dev-spec SKILL.md 批准投影句与 dev-accept SKILL.md 报告投影句条文承载（执行代理义务落技能文件，出口门禁 §4.3 形态合规），蓝图 §11.4 / §11.9 规格节先行（v1.73） | 票 20261221-3169（在盘，验收标准全核销；gitignore 过程档留盘不随批、推送前不清扫） | 7729d15 `[#20261221-3169]` |
| 3（registry 判据轮询重试） | 技能步骤——dev-release SKILL.md §4.5 判据句条文承载，蓝图 §11.15 规格节先行（v1.73） | 票 20261221-3169（同上） | 7729d15 `[#20261221-3169]` |

落实过程留痕：蓝图版本行 1.72 → 1.73 触发版本钉守护红两轮（run-mechanics-gate-discipline 转义正则钉 + codeup-projection-sync / mock-tier-static-guard 直字面钉；首轮 grep 双口径漏检——转义正则躲过点号检索、直字面命中被 head 截断），按用例名反查三处翻齐后 `check.sh all` 全绿；检索教训写进测试注释与蓝图 v1.73 修订记录 ③。无延后项。
