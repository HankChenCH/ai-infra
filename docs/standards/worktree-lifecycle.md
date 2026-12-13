# worktree-lifecycle.md —— worktree 全生命周期约定：位置与命名可推导、建用清扫四步有据、白名单清扫零误删

适用：本仓库内一切 git worktree 的创建 / 使用 / 清理 / 清扫——dev-execute 编排运行、
其余技能路径、手动会话一并遵循同一套规则（need 20261205-4410 U1–U5 五用例全归置；
spec 20261205-f264 实现决策 1）。约定管形态不管时机：凡建 worktree 必按本册，
何时建各路径自理——dev-quick-implement 维持不建 worktree、`quick/<spec-id>` 分支
保留不清理，是"管形态不管时机"的显式实例。

## 位置规则（U1）

凡建 git worktree 必落仓库同级 `<repo>-runs/` 目录——与仓库目录平级，不入版本库，
git 元数据自管理。`<repo>-runs/` 不存在则先建（机械自兜，无需问人）。

仓库根按 `git rev-parse --show-toplevel` 推导：当前目录在仓库子目录启动时同样推导到
仓库根，现场落仓库同级，不落子目录内。多仓工作区的成员子仓库各自成立——各成员仓落
自己的 `<子仓>-runs/`，互不特判。

## 命名规则（U1 / U2）

分支前缀按使用路径分段，从名字反推归属与用途：

| 使用路径 | 分支 | 目录（`<repo>-runs/` 下） |
|---|---|---|
| dev-execute 编排运行 | `run/<spec-id>` | `<spec-id>-run/` |
| dev-execute 票现场 | `run/<spec-id>-t<NNNN>` | `<spec-id>-t<NNNN>/` |
| fix 修复会话 | `fix/<fix票ID段>` | `<fix票ID段>-fix/` |
| 手动会话 | `adhoc/<slug>` | `adhoc-<slug>/` |

目录名与分支名同构，按段分两形：`adhoc/` 段**直写形**——分支的 `/` 段在目录名中
写作 `-`（`adhoc/fix-header` 对应 `adhoc-fix-header`）；`run/`、`fix/` 段**翻转形**——
第二段在前、段名缀尾（`run/<spec-id>-t<NNNN>` 对应 `<spec-id>-t<NNNN>/`、
`fix/<fix票ID段>` 对应 `<fix票ID段>-fix/`）；任一侧都能按命名表反推另一侧。
slug 取小写短横线形态、表达用途（如 `fix-header`）。dev-execute 既有条文
（run-mechanics §1）是 `run/` 段的实例，重入判定与 §8.6 清理顺序不变，本册只收编不重写。

## 建 / 用 / 清 / 扫四步流程（U1–U5）

**建（U1）**：推导位置与命名 → 建前 list 查重 → `git worktree add` → 核对
`git worktree list` 可见。

```bash
git worktree list                                  # ① 建前 list 查重：目标分支与目录名均无同名现场
git worktree add "<repo>-runs/adhoc-<slug>" -b "adhoc/<slug>"   # ② 建现场（<repo> 按 toplevel 推导）
git worktree list                                  # ③ 核对条目在位、分支名与目录名同构
```

撞名拦截（E1.1）：查重命中即中止建现场——列出现有现场供选复用 / 换名 / 清扫，
不静默覆盖。撞名是"现场可能仍在办"的信号，同归属复用不属撞名；技能路径沿用各自
既有查重入语义。

**用（U2）**：现场推进一律在 worktree 目录内进行，主工作区零污染；adhoc 提交走
`[trivial]` 豁免形态（`run/` 票提交经物化过门，ADR 0003）。跨会话接手从
`git worktree list` 的条目按命名规则反推归属与用途，中断后按盘上现场续办（U3），
不重复建现场。

**清（U4）**：先 `git worktree remove` 后 `git branch -d`——worktree 占用的分支
删不动，顺序不能反。未合并分支 `-d` 拒删即停问人，`-D` 与 `--force` 不进任何机械
路径（E4.1 / E4.2）；末一个现场清完且 `<repo>-runs/` 为空则移除该目录。

```bash
git worktree remove "<repo>-runs/adhoc-<slug>"     # ① 先移除 worktree
git branch -d "adhoc/<slug>"                       # ② 后删分支（已合并放行；拒删即停问人）
git worktree prune                                 # ③ 顺带清悬空元数据
```

**扫（U5）**：`.sdlc/check.sh worktree list` 只读列举全部现场（合规位 / 野位 /
悬空 + 归属与状态信号），`worktree sweep` 按白名单安全集合一键回收——两命令在
主工作区运行。命令不可用或人判后的手动清扫，走"清"步的两条命令。

## 白名单安全集合（E5.1）

清扫的可回收集合 = 分支已合并 + 无未提交改动 + 悬空元数据：分支已合并（merge-base
判定）且工作树无未提交改动的现场，`git worktree remove` + `git branch -d` 一并回收；
悬空元数据（目录已失、worktree 记录残留）`git worktree prune` 兜底。

其余一律列出不动，由人逐个决定——零误删优先：未合并的废弃现场不会被清扫命令自动
回收，需人判后手动清，这是显式接受的代价。纯分支（无 worktree 占用，如 `quick/`）
不在清扫范围。

## 野位非法性与迁移指引（E5.2）

野位 worktree（不在 `<repo>-runs/`）违反位置规则，列举时标"野位"；判别一体适用
白名单——满足安全集合者可清，不满足者列出不动。迁移指引：条文引导迁移至合规位——按命名规则重建
现场 → 把未提交工作带过去（`git stash` / diff 导出，或新现场 checkout 同分支）→
人判后清野位。存量迁移归人判清扫，无专项迁移脚本。
