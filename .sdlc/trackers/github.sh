#!/usr/bin/env bash
# github tracker 适配器：publish 的投影路径（聚合口径，spec 20261122-cda7）。
# 投影受理面（三腿统一聚合口径，METHOD §7.1；识别基础 = 需求文件夹成员资格 + 文件名模式）：
#   need → 新建聚合单（一个 need 一个 issue，标题 = 产物一级标题，正文 = 指针行 + 全文）；
#   需求文件夹内 spec-*/design-*/research-* 与横切 adr（文件名 need<父ID>- 谱系前缀）
#     → 对应聚合单下追加评论（needId 取所在文件夹 ID 段）；
#   需求文件夹内 review-*/overview-*/acceptance-* → 按文件夹成员资格直取 needId 解析后
#     对应聚合单下追加评论（spec 名义归属语义不变）；
#   票（ticket-*.md）与无 need 谱系的独立知识档 → 不投（票审计留痕 = 源码提交 [#NNNN] 引用）。
# 迁移过渡兼容：老谱系目录（docs/needs|specs|designs|tickets|reviews|acceptance|overviews）
#   照旧按目录模式判定，行为零变化；横切 adr / 独立调研 research / 独立审查档 arch 永久走旧形态。
# 时间线不可变：投影对象一经创建不再编辑（edit-in-place 废止），同产物重复投影一律追加评论
#   （产物换盘上路径重投影亦不新建聚合单——账本需求单行按 needId 兜底定位）。
# 终态关闭：仅 need 形态触发——GLOSSARY 终态集合 → completed；rejected → not_planned。
# 契约：调用错误（未知子命令/缺文件/畸形名）exit 1；一切投影/关闭失败（配置缺失/gh 缺失/
# 未认证/API 失败/定位链缺环）明确警告并 exit 0——不阻断技能出口链，盘上产物是真相源。
# 幂等共账：映射文件三字段（盘上相对路径 / 对象标识 / 对象 URL）——need 行第二列 = 自身单号
# （两代语义恒同）；评论形态行第二列 = 承载需求单单号、第三列留空；行已存在不重复记账、
# 不回改旧代际行；评论定位恒走账本需求单行（旧知识档行第二列是旧自身单号，不作定位依据）。
set -u

SDL_DIR="$(cd "$(dirname "$0")" && pwd -P)"    # <repo>/.sdlc/trackers
SDL_ROOT="$(cd "$SDL_DIR/.." && pwd -P)"       # <repo>/.sdlc（config.sh 所在）
REPO_ROOT="$(cd "$SDL_DIR/../.." && pwd -P)"   # <repo>（产物相对路径键的基准）
[ -f "$SDL_ROOT/config.sh" ] && . "$SDL_ROOT/config.sh"
: "${TRACKER_REPO:=}"

MAP="$SDL_DIR/github.map"
BODY_MAX=60000   # 低于 GitHub issue 正文 65536 字节上限，留出指针行余量

cmd="${1:-}"
file="${2:-}"

warn_skip() { echo "github: $*，投影跳过（产物已在盘上，docs/ 是真相源）" >&2; exit 0; }

[ "$cmd" = "publish" ] || { echo "github: 未知子命令 ${cmd:-（空）}（支持 publish <file>）" >&2; exit 1; }
[ -f "$file" ] || { echo "github: 找不到产物文件 ${file:-（空）}" >&2; exit 1; }
# 文件名校验（spec 0017 决策 7 沿革）：投影只收产物名——features 布局去 ID 化文件名
# （need.md / spec-rN / design-slug 等，METHOD §4.2 模式表）、横切独立产物旧 ID 名
# （可带谱系前缀）与 arch- 独立审查档名，畸形名是调用错误 exit 1，不进投影与映射
base="$(basename "$file")"
# 控制字符拒入先于白名单：含 [[:cntrl:]] 的名字会撕裂映射账本行与 stderr 日志（LF 注入面）。
# 用 case 全串匹配而非 grep——grep 逐行处理、LF 永远只是行分隔符抓不到；不回显原名直接拒
case "$base" in
  *[[:cntrl:]]*) echo "github: 文件名含控制字符，拒绝受理" >&2; exit 1 ;;
esac
printf '%s\n' "$base" | grep -qE '^(need\.md|spec-r[0-9]+\.md|design-([0-9]+-)?[a-z0-9]+(-[a-z0-9]+)*\.md|ticket-[0-9]+-[a-z0-9]+(-[a-z0-9]+)*\.md|review-[0-9]+\.md|overview-[0-9]+\.md|acceptance-r[0-9]+\.md|research-[0-9]+-[a-z0-9]+(-[a-z0-9]+)*\.md|arch-[0-9]{8}-[0-9a-f]{4}-[a-z0-9]+(-[a-z0-9]+)*\.md|((need|spec|design|adr|research)([0-9]{4}|[0-9]{8}-[0-9a-f]{4})-[0-9]{8}-[0-9a-f]{4}|[0-9]{8}-[0-9a-f]{4}|[0-9]{4})-[a-z0-9]+(-[a-z0-9]+)*\.md)$' \
  || { echo "github: 文件名不符合产物命名（去 ID 化产物名或旧谱系 ID 名）：$base" >&2; exit 1; }

rel="${file#"$REPO_ROOT"/}"

# ── 受理面判定（METHOD §7.1，与环境配置无关先判定）：kind 按文件名模式判定（features
#    新契约主判定面），needId 取所在需求文件夹 ID 段（成员资格）；老谱系目录迁移过渡兼容
#    照旧按目录模式判定，横切 adr / 独立调研 research / 独立审查档 arch 永久走旧形态 ──
kind=""
need_id=""
case "$rel" in
  docs/features/*)
    need_id="$(printf '%s\n' "$rel" | grep -oE '^docs/features/([0-9]{4}|[0-9]{8}-[0-9a-f]{4})-' || true)"
    need_id="${need_id#docs/features/}"; need_id="${need_id%-}"
    [ -n "$need_id" ] || warn_skip "无 need 谱系（文件夹名无 ID 段：legacy 归置产物不入聚合投影）"
    case "$base" in
      need.md) kind="need" ;;
      spec-*.md|design-*.md|research-*.md) kind="knowledge" ;;
      ticket-*.md) warn_skip "票不入聚合投影，审计留痕 = commit 引用（源码提交 [#NNNN]）" ;;
      review-*.md|overview-*.md|acceptance-*.md) kind="process" ;;
      *) warn_skip "需求文件夹内文件不符合产物文件名模式（assets 附属等不投影）" ;;
    esac
    ;;
  docs/adr/*|docs/arch/*|docs/research/*) kind="knowledge" ;;
  docs/needs/*)
    kind="need"
    need_id="$(printf '%s\n' "$base" | grep -oE '^([0-9]{4}|[0-9]{8}-[0-9a-f]{4})-' || true)"
    need_id="${need_id%-}"
    ;;
  docs/specs/*|docs/designs/*) kind="knowledge" ;;
  docs/tickets/*) warn_skip "票不入聚合投影，审计留痕 = commit 引用（源码提交 [#NNNN]）" ;;
  docs/reviews/*|docs/acceptance/*|docs/overviews/*) kind="process" ;;
  *) warn_skip "产物不在 docs/ 产物目录，无法判定类型" ;;
esac

# ── 谱系解析：需求文件夹成员资格已在受理面判定段直取 needId（features 形态）；余下形态
#    从文件名前缀上溯——知识档 need<父ID>- 前缀，旧目录过程档 spec<父ID>- 前缀经盘上
#    spec 文件名转接；链上任一环缺失即警告跳过 ──
if [ -z "$need_id" ]; then
  case "$kind" in
    knowledge)
      need_prefix="$(printf '%s\n' "$base" | grep -oE '^need([0-9]{4}|[0-9]{8}-[0-9a-f]{4})-[0-9]{8}-[0-9a-f]{4}-' || true)"
      if [ -n "$need_prefix" ]; then
        need_id="${need_prefix#need}"
        need_id="${need_id%-[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-}"
        need_id="${need_id%-}"
      fi
      [ -n "$need_id" ] || warn_skip "无 need 谱系（文件名无 need<父ID>- 前缀，独立知识档不入聚合投影）"
      ;;
    process)
      spec_prefix="$(printf '%s\n' "$base" | grep -oE '^spec([0-9]{4}|[0-9]{8}-[0-9a-f]{4})-[0-9]{8}-[0-9a-f]{4}-' || true)"
      [ -n "$spec_prefix" ] || warn_skip "无 spec 名义归属前缀（评审/验收/总览定位链缺环——旧取号产物不带谱系，重走 /dev-review 取号后才可投影）"
      spec_id="${spec_prefix#spec}"
      spec_id="${spec_id%-[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-}"
      spec_id="${spec_id%-}"
      spec_base=""
      for cand in "$REPO_ROOT"/docs/specs/*.md; do
        [ -e "$cand" ] || continue
        cb="$(basename "$cand")"
        case "$cb" in
          "$spec_id"-*|need*"-$spec_id"-*) spec_base="$cb"; break ;;
        esac
      done
      [ -n "$spec_base" ] || warn_skip "定位链缺环：docs/specs/ 找不到 spec ${spec_id} 产物文件（spec 是知识档永不清扫，缺失即未落盘）"
      need_id="$(printf '%s\n' "$spec_base" | grep -oE '^need([0-9]{4}|[0-9]{8}-[0-9a-f]{4})-' || true)"
      [ -n "$need_id" ] || warn_skip "定位链缺环：spec 文件名无 need 前缀（legacy 产物链不解析）：${spec_base}"
      need_id="${need_id#need}"
      need_id="${need_id%-}"
      ;;
  esac
fi

# ledger_need_num <needId>：账本需求单行定位（旧 docs/needs/ 行与新 features need.md 行
# 双形态，恒走需求单行——评论形态行不作定位依据；文件序首个命中）
ledger_need_num() {
  awk -F'\t' -v id="$1" '
    $1 ~ /^docs\/needs\// {
      key = substr($1, length("docs/needs/") + 1)
      if (index(key, id "-") == 1) { print $2; exit }
    }
    $1 ~ /^docs\/features\// && $1 ~ /\/need\.md$/ {
      key = substr($1, length("docs/features/") + 1)
      sub(/\/need\.md$/, "", key)
      if (index(key, id "-") == 1) { print $2; exit }
    }' "$MAP" 2>/dev/null
}

# 评论形态的聚合单定位（纯本地账本读取，先于环境检查——缺行即零调用退出）
issue_num=""
if [ "$kind" != "need" ]; then
  issue_num="$(ledger_need_num "$need_id")"
  [ -n "$issue_num" ] || warn_skip "映射账本无其需求单行（need ${need_id}），先投影对应 need 再发布本产物"
fi

[ -n "$TRACKER_REPO" ] || warn_skip "TRACKER_REPO 未配置（config.sh，格式 owner/repo）"
command -v gh >/dev/null 2>&1 || warn_skip "gh 未安装（brew install gh 或见 cli.github.com）"
gh auth status >/dev/null 2>&1 || warn_skip "gh 未认证（gh auth status 失败，先 gh auth login）"

title="$(grep -m1 '^# ' "$file" | sed 's/^#[[:space:]]*//')"
[ -n "$title" ] || title="$(basename "$file")"

body_file="$(mktemp)"
trap 'rm -f "$body_file"' EXIT
{
  printf '> 盘上产物：%s（盘上是真相源，本条为单向投影，请勿在此定稿）\n\n' "$rel"
  if [ "$(wc -c < "$file")" -gt "$BODY_MAX" ]; then
    head -c "$BODY_MAX" "$file"
    printf '\n\n> 内容超限已截断，全文见盘上文件。'
  else
    cat "$file"
  fi
} > "$body_file"

existing="$(awk -F'\t' -v k="$rel" '$1 == k { print $2 "\t" $3; exit }' "$MAP" 2>/dev/null)"
# 迁移改路兜底：该 need 已在旧路径键下记账（历史行不回改不迁移）而精确行缺失时，按
# needId 定位既有需求单行——同产物换路径重投影恒走既有聚合单追加评论，账本零改动
if [ "$kind" = "need" ] && [ -z "$existing" ] && [ -n "$need_id" ]; then
  prev_num="$(ledger_need_num "$need_id")"
  [ -n "$prev_num" ] && existing="${prev_num}"$'\t'
fi

if [ "$kind" = "need" ]; then
  if [ -n "$existing" ]; then
    num="${existing%%$'\t'*}"
    gh issue comment "$num" -R "$TRACKER_REPO" --body-file "$body_file" >/dev/null 2>&1 \
      || warn_skip "聚合单 #${num} 评论失败（gh issue comment 非零）"
    echo "github: 已投影（追加评论）${rel} → 聚合单 #${num}"
  else
    url="$(gh issue create -R "$TRACKER_REPO" --title "$title" --body-file "$body_file" 2>/dev/null)" \
      || warn_skip "issue 创建失败（gh issue create 非零）"
    num="${url##*/}"
    case "$num" in
      ''|*[!0-9]*) warn_skip "无法从 gh 输出解析 issue 编号：${url:-（空输出）}（单可能已创建但未记账，重发会重复创建——请先人工核对 ${TRACKER_REPO}）" ;;
    esac
    printf '%s\t%s\t%s\n' "$rel" "$num" "$url" >> "$MAP"
    echo "github: 已投影 ${rel} → 聚合单 #${num}（${url}）"
  fi
else
  # 评论形态：定位已在环境检查前完成（恒走账本需求单行——需求单行两代语义第二列恒为
  # 自身单号，无代际歧义；本产物行仅记账——旧代际行第二列是旧自身单号，不作定位依据，也不回改）
  gh issue comment "$issue_num" -R "$TRACKER_REPO" --body-file "$body_file" >/dev/null 2>&1 \
    || warn_skip "聚合单 #${issue_num} 评论失败（gh issue comment 非零）"
  [ -n "$existing" ] || printf '%s\t%s\t\n' "$rel" "$issue_num" >> "$MAP"
  echo "github: 已投影 ${rel} → 聚合单 #${issue_num} 下评论"
  exit 0
fi

# 终态投影关闭（仅 need 形态到达此处；评论形态已提前退出——spec 20261122-cda7 实现决策 5）。
# 聚合单代表整次需求开发，随 need 自身终态关闭；中间态不流转，其他产物终态不触发。
# 终态集合与关闭理由对齐 GLOSSARY 状态机；rejected 以 not_planned 关闭（实现被否走 fix 票另开）。
# 只读 frontmatter 不做状态推断；research 无 status 行不命中。关闭失败警告留痕不阻断（exit 0），
# 已关再关的非零同款留痕（幂等无害）。关闭是生命周期终点表达，不是清扫回删。
status="$(grep -m1 '^status:' "$file" | awk '{print $2}')"
case "$status" in
  done|fulfilled|passed|accepted|superseded|approved|reviewed|reconstructed)
    if gh issue close "$num" -R "$TRACKER_REPO" --reason completed \
      --comment "产物已终态收口（status: ${status}），聚合单随 need 终态同步关闭；盘上产物为真相源。" >/dev/null 2>&1; then
      echo "github: 聚合单 #${num} 随 need 终态 ${status} 同步关闭"
    else
      echo "github: 聚合单 #${num} 终态关闭失败（gh issue close 非零，可能已关闭）——投影已完成，关闭留待下次" >&2
    fi ;;
  rejected)
    if gh issue close "$num" -R "$TRACKER_REPO" --reason not_planned \
      --comment "产物判定 rejected（实现被否，缺陷走 fix 票另开），聚合单同步关闭；盘上产物为真相源。" >/dev/null 2>&1; then
      echo "github: 聚合单 #${num} 随 need rejected 同步关闭（not_planned）"
    else
      echo "github: 聚合单 #${num} 终态关闭失败（gh issue close 非零，可能已关闭）——投影已完成，关闭留待下次" >&2
    fi ;;
esac
