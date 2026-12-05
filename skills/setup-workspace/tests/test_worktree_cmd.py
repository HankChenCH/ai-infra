# worktree 子命令演练段（spec 20261205-f264 FR-3/FR-4 工单级承载，票 20261205-f49e）。
#
# seam：装配夹具仓的 .sdlc/check.sh `worktree` 子命令外部行为——退出码 + 按行标注
# （路径 / 分支 / 归属 / 四态信号 / 末行主工作区状态）。fixture 手法先例：
# legacy_stream 物化清单演练段——临时仓 + git worktree add 构造现场。
# 输出断言按行定位再断子串（parse-normalization 纪律）；期望值取 spec 验收场景
# 字面（四态：已合并干净 / 未合并 / 未提交改动 / 悬空 prunable；野位；主工作区
# 末行信号），零重算。
#
# sweep 测试同文件承载（AC2/AC3/AC4）：白名单安全集合判别 = 悬空仅 prune、
# 干净且已合并（merge-base 对 BASE_REF）才 remove+branch -d，其余列出不动 exit 0；
# `-D`、`--force`、时间阈值不存在于命令面（spec 实现决策 2）。
#
# 双态段级断言（AC6）：assets/check.sh 与本仓 .sdlc/check.sh 的 worktree 段逐字
# 一致（dual-copy-assets 纪律；整文件一致另有冻结面常驻条目 run-tests.sh:3413，
# 本断言钉「worktree 段存在且两态一致」这一票内新增面）。

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

import pytest

from conftest import CheckRepo

WT_ANCHOR = "# ---------- worktree"
WT_SECTION_END = "usage() {"
TESTS_DIR = Path(__file__).resolve().parent          # skills/setup-workspace/tests
SKILL_DIR = TESTS_DIR.parent                          # skills/setup-workspace
REPO_ROOT = TESTS_DIR.parents[2]                      # 票 worktree 根
LIVE_CHECK = REPO_ROOT / ".sdlc" / "check.sh"
ASSET_CHECK = SKILL_DIR / "assets" / "check.sh"


def _git(repo: CheckRepo, *args: str, cwd: Path | None = None) -> str:
    """夹具仓内跑 git（check=True：夹具构造失败即响亮报错，不静默带病断言）。"""
    proc = subprocess.run(
        ["git", *args],
        cwd=cwd or repo.root,
        check=True,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        encoding="utf-8",
        errors="surrogateescape",
    )
    return proc.stdout


def _runs_dir(repo: CheckRepo) -> Path:
    """约定现场目录 <repo>-runs/，与仓库目录平级（spec 实现决策 5）。"""
    return repo.root.parent / f"{repo.root.name}-runs"


def _add_worktree(
    repo: CheckRepo, name: str, branch: str, *, base: Path | None = None
) -> Path:
    """建一个 worktree（缺省落约定 runs 目录），返回其路径。"""
    path = (base or _runs_dir(repo)) / name
    path.parent.mkdir(parents=True, exist_ok=True)
    _git(repo, "worktree", "add", "-b", branch, str(path))
    return path


def _line_of(out: str, needle: str) -> str:
    """取输出中含 needle 的那一行（恰一行；测试按行断子串的定位入口）。"""
    hits = [ln for ln in out.splitlines() if needle in ln]
    assert len(hits) == 1, (
        f"期望恰一行含「{needle}」，实得 {len(hits)} 行\n输出全文：\n{out}"
    )
    return hits[0]


def _commit_main_tree(repo: CheckRepo) -> None:
    """把夹具主树现有未跟踪内容（.sdlc 装配等）提交掉，得到干净主工作区——
    夹具默认只提交 README，主树天然带 untracked .sdlc/，需干净态的测试先收口。"""
    _git(repo, "add", "-A")
    _git(repo, "commit", "-qm", "[trivial] settle fixture tree")


def _make_four_states(repo: CheckRepo) -> dict[str, Path]:
    """四态现场各一（spec FR-3 场景 1 的盘上形态）：已合并干净 / 未合并 /
    未提交改动 / 悬空（目录已删，元数据 prunable）。全部按约定落 runs 目录。"""
    merged = _add_worktree(repo, "wt-merged", "adhoc/merged")
    unmerged = _add_worktree(repo, "wt-unmerged", "adhoc/unmerged")
    (unmerged / "new.txt").write_text("ahead\n", encoding="utf-8")
    _git(repo, "add", ".", cwd=unmerged)
    _git(repo, "commit", "-qm", "wip", cwd=unmerged)
    dirty = _add_worktree(repo, "wt-dirty", "adhoc/dirty")
    (dirty / "scratch.txt").write_text("uncommitted\n", encoding="utf-8")
    gone = _add_worktree(repo, "wt-gone", "adhoc/gone")
    shutil.rmtree(gone)
    return {"merged": merged, "unmerged": unmerged, "dirty": dirty, "gone": gone}


@pytest.fixture()
def four_states(repo: CheckRepo) -> dict[str, Path]:
    return _make_four_states(repo)


# ── worktree list：四态标注与归属（AC1 / FR-3 场景 1）──


def test_worktree_list_marks_four_states_and_ownership(repo, four_states):
    rc, out = repo.run("check.sh worktree list")

    assert rc == 0, f"list 应只读放行\n输出全文：\n{out}"

    merged_line = _line_of(out, str(four_states["merged"]))
    assert "信号=（无）" in merged_line, f"已合并干净现场不应带信号\n行：{merged_line}"

    unmerged_line = _line_of(out, str(four_states["unmerged"]))
    assert "未合并提交" in unmerged_line, f"未合并现场未标注\n行：{unmerged_line}"

    dirty_line = _line_of(out, str(four_states["dirty"]))
    assert "未提交改动" in dirty_line, f"有未提交改动现场未标注\n行：{dirty_line}"

    gone_line = _line_of(out, str(four_states["gone"]))
    assert gone_line.startswith("[悬空] "), f"悬空现场未标 [悬空]\n行：{gone_line}"
    assert "prunable" in gone_line, f"悬空现场未标 prunable\n行：{gone_line}"

    for p in four_states.values():
        ln = _line_of(out, str(p))
        assert "分支=adhoc/" in ln, f"分支列缺失\n行：{ln}"
        assert "归属=adhoc" in ln, f"归属（前缀反推）未标注\n行：{ln}"


def test_worktree_list_reports_run_prefix_as_dev_execute(repo):
    wt = _add_worktree(repo, "wt-run", "run/20261205-f264")

    rc, out = repo.run("check.sh worktree list")

    assert rc == 0
    ln = _line_of(out, str(wt))
    assert "归属=dev-execute" in ln, f"run/ 前缀归属未反推为 dev-execute\n行：{ln}"


def test_worktree_list_counts_main_worktree_out_of_site_list(repo, four_states):
    """主工作区条目不计入现场清单（FR-4 场景 12）：[现场]/[悬空] 行恰四条，
    主工作区只在末行状态行出现。"""
    _commit_main_tree(repo)

    rc, out = repo.run("check.sh worktree list")

    assert rc == 0
    site_lines = [
        ln for ln in out.splitlines() if ln.startswith(("[现场] ", "[悬空] "))
    ]
    assert len(site_lines) == 4, (
        f"现场清单应恰 4 条（主工作区不计入）\n现场行：{site_lines}\n输出全文：\n{out}"
    )
    last = out.strip().splitlines()[-1]
    assert last.startswith("主工作区 "), f"末行不是主工作区状态行\n末行：{last}"
    assert "干净" in last, f"主工作区无改动时应标干净\n末行：{last}"


# ── worktree list：主工作区状态信号（AC5 / FR-4 场景 12）──


def test_worktree_list_last_line_reports_main_dirty_state(repo, four_states):
    _commit_main_tree(repo)   # 先收口夹具自带的 untracked .sdlc，钉死因果：末行信号由本测试写入的改动导致
    (repo.root / "untracked-main.txt").write_text("dirty\n", encoding="utf-8")

    rc, out = repo.run("check.sh worktree list")

    assert rc == 0
    last = out.strip().splitlines()[-1]
    assert last.startswith("主工作区 "), f"末行不是主工作区状态行\n末行：{last}"
    assert "有未提交改动" in last, f"主工作区未提交改动未标注\n末行：{last}"


# ── worktree list：从链接 worktree 调用（runs 目录锚主工作区，评审阻断防回归）──


def test_worktree_list_from_linked_worktree_anchors_runs_dir_at_main(repo):
    """runs 目录锚主工作区而非调用方 toplevel（评审 20261205-ea8b 阻断防回归）：
    夹具原恒以主仓 cwd 执行，拦不住锚点错算——从链接树调用时表头打出不存在的
    约定目录、合规 run/ 现场被系统性标野位。本测试以链接 worktree 为 cwd 复跑
    list，钉住：表头约定目录 = 主工作区推导值、合规现场不标野位。"""
    _commit_main_tree(repo)   # 主树先收口：链接树 checkout 才带 .sdlc（config.sh 在盘），信号不被夹具自身污染
    caller = _add_worktree(repo, "wt-caller", "run/20261205-f264-caller")
    site = _add_worktree(repo, "wt-site", "adhoc/anchored")

    rc, out = repo.run("check.sh worktree list", cwd=caller)

    assert rc == 0, f"从链接 worktree 调用应正常列出\n输出全文：\n{out}"
    header = _line_of(out, "约定目录")
    want = f"约定目录 {_runs_dir(repo)}；"
    assert want in header, (
        f"表头约定目录应为主工作区推导值 {_runs_dir(repo)}（链接树 cwd 下不得取"
        f"调用方 toplevel 推导）\n表头：{header}"
    )
    for path in (caller, site):
        ln = _line_of(out, str(path))
        assert "野位" not in ln, (
            f"链接树调用时约定目录内现场被误标野位\n行：{ln}\n输出全文：\n{out}"
        )


# ── help：子命令帮助面 ──


def test_help_lists_worktree_subcommand(repo):
    rc, out = repo.run("check.sh help")

    assert rc == 0
    assert "worktree" in out, f"help 未列 worktree 子命令\n输出全文：\n{out}"


# ── AC6：worktree 段双态一致（assets/check.sh ↔ .sdlc/check.sh）──


def _wt_section(path: Path) -> str:
    text = path.read_text(encoding="utf-8")
    start = text.find(WT_ANCHOR)
    assert start >= 0, f"{path} 缺 worktree 段锚行（{WT_ANCHOR}）"
    end = text.find(WT_SECTION_END, start)
    assert end > start, f"{path} 缺段尾锚（{WT_SECTION_END}）"
    return text[start:end]


def test_worktree_section_is_identical_across_dual_copies():
    """双态纪律：改动落活本后整段 cp 同步——两态 worktree 段逐字一致。"""
    live = _wt_section(LIVE_CHECK)
    asset = _wt_section(ASSET_CHECK)
    assert live == asset, (
        "worktree 段双态漂移：.sdlc/check.sh 与 assets/check.sh 不一致\n"
        f"活本段 {len(live)} 字符 / 资产段 {len(asset)} 字符"
    )


def _wt_section_commands(path: Path) -> str:
    """worktree 段的命令面文本 = 去整行注释后的段（静态锚断言的取证口径）。"""
    lines = [
        ln
        for ln in _wt_section(path).splitlines()
        if not ln.lstrip().startswith("#")
    ]
    return "\n".join(lines)


def test_worktree_section_command_surface_has_no_force_or_time_thresholds():
    """spec FR-3 场景 8 与非目标（E4 / D4、D8）的静态锚：`--force`、`branch -D`、
    时间阈值字样不存在于 worktree 段命令面——头注释声称之外由测试钉死防回归。
    时间阈值的机械形态唯一候选是 find 的 -mtime/-atime/-ctime，取三字面为锚。"""
    for path in (LIVE_CHECK, ASSET_CHECK):
        surface = _wt_section_commands(path)
        for banned in ("--force", "branch -D", "-mtime", "-atime", "-ctime"):
            assert banned not in surface, (
                f"{path} worktree 段命令面出现禁字「{banned}」\n段文本：\n{surface}"
            )


# ── worktree sweep：白名单安全集合（AC2 / FR-3 场景 2、5–7）──


def test_worktree_sweep_reclaims_only_merged_clean_and_prunes_dangling(
    repo, four_states
):
    rc, out = repo.run("check.sh worktree sweep")

    assert rc == 0, f"sweep 对非安全项应列出不动且 exit 0\n输出全文：\n{out}"

    # 已合并干净：现场移除 + 分支 -d
    assert not four_states["merged"].exists(), "已合并干净现场未被移除"
    branches = _git(repo, "branch", "--list", "adhoc/merged")
    assert "adhoc/merged" not in branches, f"分支未随现场删除\n{branches}"
    reclaim_line = _line_of(out, str(four_states["merged"]))
    assert "[回收]" in reclaim_line, f"回收动作未标注\n行：{reclaim_line}"

    # 悬空：prune（worktree list 不再含该条目）
    listing = _git(repo, "worktree", "list")
    assert str(four_states["gone"]) not in listing, "悬空元数据未被 prune"
    assert "悬空元数据 prune" in out, "prune 动作未标注"

    # 未合并与未提交两态：保留并标出
    assert four_states["unmerged"].exists(), "未合并现场被误删"
    keep_unmerged = _line_of(out, str(four_states["unmerged"]))
    assert "[保留]" in keep_unmerged and "未合并提交" in keep_unmerged, (
        f"未合并现场未标保留\n行：{keep_unmerged}"
    )
    assert four_states["dirty"].exists(), "有未提交改动的现场被误删"
    keep_dirty = _line_of(out, str(four_states["dirty"]))
    assert "[保留]" in keep_dirty and "未提交改动" in keep_dirty, (
        f"未提交改动现场未标保留\n行：{keep_dirty}"
    )
    assert _git(repo, "branch", "--list", "adhoc/unmerged").strip(), "未合并分支被误删"


def test_worktree_sweep_is_idempotent_when_safety_set_empty(repo, four_states):
    repo.run("check.sh worktree sweep")

    rc2, out2 = repo.run("check.sh worktree sweep")

    assert rc2 == 0, f"安全集合清空后 sweep 应 exit 0\n输出全文：\n{out2}"
    assert "[回收]" not in out2, f"第二遍 sweep 不应有任何回收动作\n输出全文：\n{out2}"
    assert four_states["unmerged"].exists(), "幂等重跑误删未合并现场"
    assert four_states["dirty"].exists(), "幂等重跑误删未提交现场"


# ── worktree sweep：野位（AC4 / FR-3 场景 10）──


def test_worktree_sweep_reclaims_wild_site_when_merged_and_clean(repo):
    wild = _add_worktree(
        repo, "wt-wild-clean", "adhoc/wild-clean", base=repo.root.parent
    )
    assert _runs_dir(repo) not in wild.parents, "夹具失真：野位应不在 runs 目录下"

    rc, out = repo.run("check.sh worktree sweep")

    assert rc == 0
    assert not wild.exists(), "野位已合并干净现场未被 sweep 回收"
    ln = _line_of(out, "wt-wild-clean")
    assert "[回收]" in ln, f"野位回收未标注\n行：{ln}"


def test_worktree_sweep_keeps_wild_site_listed_when_not_safe(repo):
    wild = _add_worktree(repo, "wt-wild-dirty", "adhoc/wild-dirty", base=repo.root.parent)
    (wild / "keep.txt").write_text("uncommitted\n", encoding="utf-8")

    rc, out = repo.run("check.sh worktree sweep")

    assert rc == 0, f"不满足安全集合应列出不动且 exit 0\n输出全文：\n{out}"
    assert wild.exists(), "野位未提交现场被误删"
    ln = _line_of(out, "wt-wild-dirty")
    assert "[保留]" in ln, f"野位现场未标保留\n行：{ln}"
    assert "野位" in ln and "未提交改动" in ln, f"野位与未提交信号未同时标注\n行：{ln}"


# ── worktree：config.sh 缺失显式拒绝（评审 20261205-ea8b 残留处置，票 20261205-f49e）──


def test_worktree_dies_when_config_sh_missing(repo):
    """config.sh 缺失时 list/sweep 非零退出而非携空 base 走完 exit 0：wt_base_ref
    的 die 落在命令替换子壳内不能替主脚本退出，判空上抛必须在 wt_list/wt_sweep
    调用点——否则 list 打出空基准分支 + 全量「未合并提交」失真信号（评审
    20261205-ea8b 残留防回归）。sweep 拒绝发生在任何 worktree remove 之前。"""
    cfg = repo.root / ".sdlc" / "config.sh"
    away = cfg.with_name("config.sh.away")
    cfg.rename(away)
    try:
        rc_list, out_list = repo.run("check.sh worktree list")
        rc_sweep, out_sweep = repo.run("check.sh worktree sweep")
    finally:
        away.rename(cfg)
    for desc, rc, out in (("list", rc_list, out_list), ("sweep", rc_sweep, out_sweep)):
        assert rc != 0, f"config.sh 缺失时 {desc} 应非零退出\n输出全文：\n{out}"
        assert "缺基准分支——config.sh 装载失败" in out, (
            f"{desc} 未报调用点判空 die 消息\n输出全文：\n{out}"
        )
        assert "[现场]" not in out and "[保留]" not in out and "[回收]" not in out, (
            f"config.sh 缺失时 {desc} 不应带病产出标注行\n输出全文：\n{out}"
        )
