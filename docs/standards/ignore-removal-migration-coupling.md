// 组合失防模式分册（2026-12-27 验收 20261227-1b19 F1 阻断实录采纳，spec 20261227-9c0f 修复形态；重验闭合 = 验收 20261227-a459）。

# ignore 移除 × tracked 迁移解耦执行：untracked 保护面失防

适用：凡同批涉及「移除 / 改写 .gitignore 排除规则」与「git mv 迁移 tracked 文件」两个操作的变更批——目录结构重组、产物目录迁移、忽略规则升级。两操作各自合规、组合后失防，是典型的组合链缺陷：失防不在任一操作内部，在两者的耦合缝上。

## 失防机理

目录级排除规则（`.gitignore` 写 `docs/tickets/` 这样的目录行）的保护面不止 tracked 文件——它罩住该目录下**全部 untracked 内容**：过程档、截图资产、临时产物。迁移操作只迁 tracked（`git mv` 天然只动 index 内文件，untracked 残留原地不动）。两操作解耦执行——排除行先行移除、存量迁移照常完成——目录里未被迁移的 untracked 残留即从 ignored 退化为普通 untracked：一次 `git add -A` 整面写进版本历史，排除规则原本挡住的入库面整体失防。

实录（验收 20261227-1b19 F1，集成态可复现）：features 布局切换批中 .gitignore 老四目录排除行整体移除 × 163 文件 git mv 全量迁移，两票各自合规组合后 HEAD 态四老目录 40 个 untracked 过程档（含截图资产）暴露为可 add 面——`git status --porcelain` 四目录全 `??`、`git add -A --dry-run -- docs/` 40 行且过程档与截图成分俱在。「过程档不进库、留盘」是 ADR 0002 / 20261219-76b1 明确契约，此失防直接击穿契约。

## 纪律

1. **移除目录级排除前，先确认该目录 untracked 残留归置完成**。清点用 `git status --porcelain --ignored=matching -- <目录>`（被排除规则罩住时普通 porcelain 全静默，`--ignored=matching` 才见全貌）；untracked 残留为零（清扫或迁移归位到位）才动排除行。
2. **新老规则并存过渡**：排除行移除无法与残留归置同刻完成时，保留老目录级排除行与新文件模式组并存——tracked 存量已清空后旧行只罩 untracked 残留，与新规则零冲突；残留清扫批再移除旧行。并存过渡是本实录批采用的修复形态（fix 票 20261227-05d2）。
3. **组合变更批的验收须含「排除面 × 迁移面」组合走查**：两操作各自合规不等于组合合规——用 `git status --porcelain`（应为空）+ `git add -A --dry-run`（应零过程档行）双向实证入库面，不满足于单票各自的路径断言。

## 反例信号

- 排除规则移除票与迁移票分立，两票的验收标准各自都不含对方操作面，且无人在组合态上复验。
- 迁移完成后以 `git status --porcelain` 零改动宣布「目录干净」——untracked 残留被移除前的排除行罩住时该命令全静默，须 `--ignored=matching` 才见真实盘面。
- 幂等生成面（如 setup-workspace 的 generation.md）只补新规则不回补老排除行——目标项目从 main 升级后，其内部同构目录同样失防。

## 自查口令

这批改动是否既动 .gitignore 排除规则又动 tracked 文件位置？是的话：排除面缩小的目录，在排除行生效变化前后，untracked 残留归置了吗？`--ignored=matching` 清点过吗？
