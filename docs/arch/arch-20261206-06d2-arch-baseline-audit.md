---
id: 20261206-06d2
status: done
created: 2026-12-06
branch: run/20261206-3707
baseline: docs/standards/architecture.md
---
# 20261206-06d2: 对照架构基线审查 ai-infra 仓库七模块（arch-review dogfood 首轮）

> 恢复注记：本报告为运行收口后的盘上重建本——原文件随运行 worktree 清理丢失（gitignore 目录未列入清理前置同步面），按验收报告 20261206-bcee 引文与会话正本忠实重建，内容以引文为据（验收 FR-5 场景行已核销其存在与结论）。

## 逐模块结论

- skills / `skills/`（35 技能正源，arch-* 三技能 + dev-accept 接线在盘）/ 基线「目录结构约定」纵切簇与「模块边界清单」skills 行 / 结论：跟随
- bin+src / `bin/infra.ts` + `src/`（program / commands / kernel 分层）/ 基线「分层与依赖方向规则」安装器内部按层横切条款 / 结论：跟随
- scripts / `scripts/`（prepack / postpack / verify-pack / verify-bundle / publish-gate）/ 基线「模块边界清单」scripts 行（发布面簇）/ 结论：跟随
- test / `test/unit`、`test/e2e` / 基线「依赖方向规则」③后半「test 禁直摸 kernel 私有模块」/ 结论：**偏离**（D1，见下）
- .sdlc / `.sdlc/`（check.sh / config.sh / hooks / trackers）/ 基线「模块边界清单」.sdlc 行（自宿主门禁簇）/ 结论：跟随
- agents / `agents/dsh/plugins/`（插件资产两级布局）/ 基线「模块边界清单」agents 行 / 结论：跟随
- docs / `docs/`（九类流程产物 + standards/ 分册 + METHOD.md）/ 基线「目录结构约定」docs 簇与「ADR 索引」（762b / b93a 两张在册）/ 结论：跟随

## 偏离项与 fix 票

- D1：基线依赖规则③后半「test 禁直摸 kernel 私有模块」与既有形态冲突——`grep -rln "src/kernel" test/unit/*.ts | wc -l` = 14 处 unit 静态直测内核模块，样例 `test/unit/asset-map.test.ts:12`。属基线措辞超前于代码现状（规则方向正确、边界粒度待精确化），按纪律开 fix 票回实现链处置（基线修订留用户显式指定后经 arch-baseline 定稿，审查会话不改基线）→ fix 票 `docs/tickets/20261206-2066-arch-baseline-rule3-test-import-precision.md`（status: todo）。
  - 收口注记（2026-12-06）：fix 票随 spec 20261206-3707 收口被清扫（名下过程档，done 零残留门），两支处置内容与证据由 need 20261206-cba5「round 1 收口折回」节承载；下轮（dev-fix 链或 round 2 spec）重立票以此节与本行为准。上票路径为清扫前原路径，留痕不回改。

## 汇总

对照物 = docs/standards/architecture.md（本轮 dogfood 新立基线，含 ADR 索引 762b / b93a）；审了七模块（skills / bin+src / scripts / test / .sdlc / agents / docs）；跟随 6 条、偏离 1 条（D1 → fix 票 20261206-2066）。报告无脚本化机械门，三条自查过（技能 §4.3 口径）：frontmatter 无 `tickets:` 字段、终态 done 不用 approved、未混用 spec 谱系取号形态。
