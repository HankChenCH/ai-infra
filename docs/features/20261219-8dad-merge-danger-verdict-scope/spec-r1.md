---
id: 20261219-776e
status: done
need: 20261219-8dad
round: 1
created: 2026-12-19
approved: 2026-12-19
done: 2026-12-19
---
# Merge Danger 节判定口径修正（快通道追认登记）

## 问题陈述

PR 正文 `## Merge Danger` 节以「分支即清理」作单向门判据。判据恒真，每次合并都输出「单向门」，节内不承载改动的风险信息（need 20261219-8dad 背景节）。

## 方案

判定对象改为改动本身的功能可逆性：合入后回滚的路径与代价分三档——revert 即净、需数据迁移或对外接口回滚、需下游配置联动。分支清理与工票归档列为流程惯例，不作判定依据。dev-ship 手动路径与 dev-execute 编排路径同口径。

## 用户故事

- 作为执行合并的代理，我想按改动的回滚代价填 Merge Danger 节，以便给合并确认的决策人提供真实风险信息。

## 实现决策

- 口径单点写在蓝图 §11.8（v1.56）；dev-ship §3.4 承载全文，dev-execute SKILL 第 3 步指向 run-mechanics §8.3 细则。
- `docs/concepts.md` 单向门与双向门词条按使用对象分层：合并确认决策点问决策权，Merge Danger 节判功能可逆性。
- 合并确认决策点的单向门语义零改动。

## 测试决策

- 蓝图版本行钉点随批翻转：mock-tier-static-guard、run-mechanics-gate-discipline、codeup-projection-sync 三个测试，1.55 → 1.56。
- 本批没有新增测试断言：改动是技能条文的规则句，规则句无静态锚；当时的回归证据是提交自述的 typecheck 与单测 629 全绿。

## 验收场景

- [FR-1 | 工单级] Given `skills/dev-ship/SKILL.md` §3.4，When 阅读 Merge Danger 条目，Then 判定对象写明为改动本身的功能可逆性，分支与工票清理注明不作判定依据。
- [FR-2 | 工单级] Given `skills/dev-execute/SKILL.md` 与 `skills/dev-execute/references/run-mechanics.md` §8.3，When 阅读，Then 口径与 FR-1 一致，不含「合入后不可逆」预填判词。

## 非目标

- 合并确认决策点的触发条件、值守模式分档、影响半径节语义。

## 备注

- 本 spec 为快通道追认登记：复盘 20261219-f581 审计补救 R1 补登记。实现已随提交 `642748c`（2026-12-12）落盘。
