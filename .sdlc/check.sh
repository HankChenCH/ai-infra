#!/usr/bin/env bash
# SDLC 门禁脚本——全部机械判断的单一落点（由 setup-workspace 安装，重跑可整体覆盖）。
# 依赖：bash 3.2+、awk、grep、sed、git（node 仅当项目 package.json 声明 engines.node 时用于自检）；所有判断以 docs/ 产物 frontmatter 为唯一事实。
# 用法：check.sh <子命令> [参数]，help 查看全部子命令。
set -u

# ---------- 基础 ----------

die()  { echo "ERROR: $*" >&2; exit 1; }
info() { echo "$*"; }

abs_path() {
  case "$1" in
    /*) printf '%s\n' "$1" ;;
    *)  printf '%s\n' "$(cd "$(dirname "$1")" && pwd -P)/$(basename "$1")" ;;
  esac
}

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || die "不在 git 仓库内，无法定位 .sdlc/"
ROOT="$(cd "$ROOT" && pwd -P)"   # 物理路径，避免 /var 等符号链接导致路径前缀不匹配
SDL="$ROOT/.sdlc"
DOCS="$ROOT/docs"
FEATURES="$DOCS/features"   # 需求谱系产物收口目录（一需求一文件夹，文件名只表类型与轮次）

# ---------- frontmatter 解析 ----------

# fm_get FILE KEY：打印标量值（去首尾空白），缺失或无值输出空
fm_get() {
  awk -v key="$2" '
    NR==1 && $0=="---" { infm=1; next }
    infm && $0=="---" { exit }
    infm && index($0, key":")==1 {
      v=substr($0, length(key)+2)
      gsub(/^[ \t]+/, "", v); gsub(/[ \t]+$/, "", v)
      print v; exit
    }
  ' "$1"
}

# fm_list FILE KEY：打印单行列表元素（每行一个）；[a, b] 或 []
fm_list() {
  fm_get "$1" "$2" | awk '
    {
      gsub(/^[ \t]*\[/, ""); gsub(/\][ \t]*$/, ""); gsub(/[ \t]/, "")
      if ($0=="") exit
      n=split($0, a, ",")
      for (i=1;i<=n;i++) if (a[i]!="") print a[i]
    }
  '
}

# fm_bare_key FILE KEY：key 存在但无值（裸 "key:"，疑似多行列表）时返回 0
fm_bare_key() {
  awk -v key="$2" '
    NR==1 && $0=="---" { infm=1; next }
    infm && $0=="---" { exit }
    infm && index($0, key":")==1 {
      v=substr($0, length(key)+2)
      gsub(/^[ \t]+/, "", v); gsub(/[ \t]+$/, "", v)
      if (v=="") bare=1
      exit
    }
    END { exit (bare?0:1) }
  ' "$1"
}

fm_open()  { [ "$(head -n 1 "$1")" = "---" ]; }
fm_closed() {
  awk 'NR==1&&$0=="---"{infm=1;next} infm&&$0=="---"{ok=1} END{exit(ok?0:1)}' "$1"
}

# has_sec FILE 节名：存在 "## 节名" 标题行
has_sec() {
  awk -v pat="^##[ \t]+$2[ \t]*$" '$0 ~ pat { found=1 } END { exit (found?0:1) }' "$1"
}

# sec_body FILE 节名：打印该节正文（到下一个 ## 标题为止）
sec_body() {
  awk -v pat="^##[ \t]+$2[ \t]*$" '
    $0 ~ pat { body=1; next }
    body && /^## / { exit }
    body { print }
  ' "$1"
}

# ---------- 产物模型 ----------

dir_of_type() {
  case "$1" in
    need) echo needs ;;        spec) echo specs ;;
    design) echo designs ;;    ticket) echo tickets ;;
    overview) echo overviews ;;
    review) echo reviews ;;    acceptance) echo acceptance ;;
    adr) echo adr ;;           research) echo research ;;
    retro) echo retros ;;      # 轻产物（票 0041）：仅 claim 取号落盘入口，type_of/validate 不受理
    *) return 1 ;;
  esac
}

type_of() {
  case "$1" in
    "$FEATURES"/*)
      # 需求文件夹内类型按文件名模式粗路由（精确形态门在 new_name_ok / validate）；legacy
      # 归置目录按原文件名保留，类型按 legacy_type_of 判型分派
      case "$(basename "$1")" in
        need.md) echo need ;;
        spec-*.md) echo spec ;;
        design-*.md) echo design ;;
        ticket-*.md) echo ticket ;;
        review-*.md) echo review ;;
        overview-*.md) echo overview ;;
        acceptance-*.md) echo acceptance ;;
        research-*.md) echo research ;;
        *)
          case "$1" in "$FEATURES"/legacy/*) legacy_type_of "$1" ;; *) return 1 ;; esac
          ;;
      esac
      ;;
    "$DOCS"/adr/*) echo adr ;;             "$DOCS"/research/*) echo research ;;
    *) return 1 ;;
  esac
}

allowed_list() {
  case "$1" in
    need) echo "draft confirmed fulfilled reconstructed" ;;
    spec) echo "draft approved done reconstructed" ;;
    design) echo "draft analyzed approved" ;;
    ticket) echo "ready in-progress implemented done" ;;
    overview) echo "draft reviewed" ;;
    review) echo "draft approved blocked" ;;
    acceptance) echo "draft passed rejected" ;;
    adr) echo "accepted superseded" ;;
    *) echo "" ;;
  esac
}

status_allowed() { # VALUE TYPE
  local v t; v="$1"; t="$2"
  for w in $(allowed_list "$t"); do [ "$v" = "$w" ] && return 0; done
  return 1
}

# pad4 N：四位零填充；非数字返回失败
pad4() {
  case "$1" in ''|*[!0-9]*) return 1 ;; esac
  printf '%04d' "$((10#$1))"
}

# ref_key REF：双格式引用规整键（spec 0017），ID 形态判定与截段的唯一落点——
# 新时间戳 ID：恰 YYYYMMDD-4hex 原样返回；可带 -slug 尾（短横线起头才截前 13 位），
# 5 位 hex 等非法形态与旧路径同样拒绝不透传。旧纯数字（可带 -slug 尾）截号段补零
# 四位，超四位数字不透传。供关联字段等值比较、依赖图键、定位分派与文件名 ID 段
# 提取用；无法规整返回 1。
ref_key() {
  local r="$1"
  case "$r" in
    [0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f])
      printf '%s\n' "$r"; return 0 ;;
    [0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-*)
      printf '%s\n' "${r:0:13}"; return 0 ;;
  esac
  r="${r%%-*}"
  case "$r" in ''|*[!0-9]*) return 1 ;; esac
  [ "${#r}" -le 4 ] || return 1
  pad4 "$r"
}

# id_hits DIR ID：列出同目录下 ID 段相同的产物文件——ID 在文件名中的位置只有两种：
# 无前缀时居首（ID-*），有前缀时居父前缀之后（*-ID-*）；每行一个。
# 供占号查重与新格式定位共用（票 0038 评审核销：两种位置的知识只落这一处）。
id_hits() {
  local f
  for f in "$1/${2}"-*.md "$1/"*-"${2}"-*.md; do
    [ -f "$f" ] && printf '%s\n' "$f"
  done
}

# ---------- 需求文件夹（features 布局）定位面 ----------
# 单一形态：一需求一文件夹 docs/features/<needId>-<slug>/，文件名只表类型与轮次（模式表八
# 种）；老谱系目录（docs/needs|specs|tickets|reviews|acceptance|overviews|designs）已随存量
# 迁移清空移除，门禁定位不再有目录形态分支。横切目录（adr/research/retros/arch）保留 ID
# 文件名定位；legacy 归置目录收无谱系冻结存量（原名保留，类型按 frontmatter 判型分派）。

# legacy_type_of FILE：legacy 归置目录（原名保留的无谱系存量）类型分派——谱系前缀名
# （<父类型><父ID>-<ID>-…）按 frontmatter 判型字段分派（branch→review、type→ticket、
# round→acceptance），裸 ID 名为 spec 本体（序号代与对话综合 spec 均裸名）；判不出返回 1。
legacy_type_of() {
  local parse
  # 名字面解析失败（畸形 slug 等）宽松回落 spec——让 validate 的命名门报准确报因，
  # 而非在类型识别处提前 die（旧目录行为：目录定型 + 命名门报错）
  parse="$(artifact_name_id "$(basename "$1")")" || { echo spec; return 0; }
  # 判型字段优先于名字段数：legacy 存量含裸 ID 名的非 spec 产物（如旧取号裸名票
  # 20261121-3169-…）与谱系前缀名 spec 名下过程档两族，frontmatter 判型字段
  # （type/branch/round）是跨两族的唯一可靠判据
  [ -n "$(fm_get "$1" type)" ] && { echo ticket; return 0; }
  [ -n "$(fm_get "$1" branch)" ] && { echo review; return 0; }
  case "$parse" in
    *\ *)
      [ -n "$(fm_get "$1" round)" ] && { echo acceptance; return 0; }
      return 1 ;;
    *) echo spec ;;
  esac
}

# new_name_ok TYPE BASENAME：需求文件夹内文件名严格模式表判定（八种；slug 字符集与 claim
# 同规）。type_of 是粗路由，此处是 validate 用的精确形态门。
new_name_ok() {
  case "$1" in
    need)       [ "$2" = "need.md" ] ;;
    spec)       printf '%s\n' "$2" | grep -qE '^spec-r[0-9]+\.md$' ;;
    design)     printf '%s\n' "$2" | grep -qE '^design-([0-9]+-[a-z0-9]+(-[a-z0-9]+)*|[a-z0-9]+(-[a-z0-9]+)*)\.md$' ;;
    ticket)     printf '%s\n' "$2" | grep -qE '^ticket-[0-9]+-[a-z0-9]+(-[a-z0-9]+)*\.md$' ;;
    review)     printf '%s\n' "$2" | grep -qE '^review-[0-9]+\.md$' ;;
    overview)   printf '%s\n' "$2" | grep -qE '^overview-[0-9]+\.md$' ;;
    acceptance) printf '%s\n' "$2" | grep -qE '^acceptance-r[0-9]+\.md$' ;;
    research)   printf '%s\n' "$2" | grep -qE '^research-[0-9]+-[a-z0-9]+(-[a-z0-9]+)*\.md$' ;;
    *) return 1 ;;
  esac
}

# features_id_index：需求文件夹内全部 md 的 frontmatter id 索引（单次 awk，输出「ID<TAB>路径」）。
# 谱系产物文件名去 ID 化，frontmatter id 是其盘上唯一身份落点——按 ID 定位与取号查重共用本索引。
features_id_index() {
  awk '
    FNR==1 { infm=0; if ($0=="---") { infm=1; next } }
    infm && $0=="---" { infm=0; nextfile }
    infm && index($0, "id:")==1 {
      v=substr($0, 4)
      gsub(/^[ \t]+/, "", v); gsub(/[ \t]+$/, "", v)
      print v "\t" FILENAME
    }
  ' "$FEATURES"/*/*.md 2>/dev/null
}

# features_id_file ID [SELF]：frontmatter id 命中的需求文件夹内产物路径；给 SELF 时排除该
# 路径（claim 并发同掷核验的自见豁免——自身占位已带 id 存根）。
features_id_file() {
  features_id_index | awk -v id="$1" -v self="${2:-}" -F'\t' '$1==id && $2!=self {print $2; exit}'
}

# id_used_on_disk ID：全盘产物面 ID 查重——需求文件夹名 ID 段 / 横切目录文件名 /
# 需求文件夹内 frontmatter id（含 legacy 归置目录）。谱系产物文件名去 ID 化后，ID 唯一键
# 是文件夹名段 + frontmatter 存根；横切目录（adr/research/retros/arch）保留 ID 文件名查重，
# ID 全历史唯一的语义不变。
id_used_on_disk() {
  local id="$1" f dir
  for f in "$FEATURES/${id}"-*/; do [ -d "$f" ] && return 0; done
  for dir in research retros adr arch; do
    for f in "$DOCS/$dir/${id}"-*.md "$DOCS/$dir/"*-"${id}"-*.md; do [ -f "$f" ] && return 0; done
  done
  [ -n "$(features_id_file "$id")" ] && return 0
  return 1
}

# scan_type TYPE：某类型产物全集（需求文件夹内模式文件 + legacy 判型命中 + 横切目录），
# 每行一个绝对路径。统一遍历点：phase / frontier / 依赖环 / 残留扫描 / 总览门 / 评审覆盖
# 共用。legacy 归置目录为冻结存量区：spec/票/评审/验收按 legacy_type_of 判型并入（done
# spec 的残留门与 pre-push 覆盖面因此照旧可见存量过程档），overview 无存量不并。
scan_type() {
  local type="$1" f
  case "$type" in
    need)
      for f in "$FEATURES"/*/need.md; do [ -f "$f" ] && printf '%s\n' "$f"; done ;;
    spec|design|ticket|review|acceptance)
      for f in "$FEATURES"/*/"$type"-*.md; do [ -f "$f" ] && printf '%s\n' "$f"; done
      for f in "$FEATURES"/legacy/*.md; do
        [ -f "$f" ] && [ "$(type_of "$f")" = "$type" ] && printf '%s\n' "$f"
      done ;;
    overview|research)
      for f in "$FEATURES"/*/"$type"-*.md; do [ -f "$f" ] && printf '%s\n' "$f"; done
      if [ "$type" = research ]; then
        for f in "$DOCS/research"/*.md; do [ -f "$f" ] && printf '%s\n' "$f"; done
      fi ;;
    adr)
      for f in "$DOCS/adr"/*.md; do [ -f "$f" ] && printf '%s\n' "$f"; done ;;
  esac
  return 0
}

# features_basename_hits TYPE NAME：需求文件夹内按文件名 basename 的全部命中（每行一个
# 路径）。同名模式表名跨需求文件夹合法并存，多命中由调用方拒绝并指路消歧（ID 引用或
# <文件夹>/<票名> 限定形态）。
features_basename_hits() {
  local type="$1" want="${2%.md}" f
  while IFS= read -r f; do
    [ "$(basename "$f" .md)" = "$want" ] && printf '%s\n' "$f"
  done < <(scan_type "$type")
  return 0
}

# features_qualified_file TYPE FOLDER NAME：需求文件夹限定形态定位（<文件夹>/<模式表名>，
# phase 展示名可回喂）。文件夹段限 ASCII 小写数字短横线（防越界），类型经 type_of 复核。
features_qualified_file() {
  local type="$1" folder="$2" want="${3%.md}" f
  case "$folder" in
    ''|*[!a-z0-9-]*) return 1 ;;
  esac
  f="$FEATURES/$folder"
  [ -d "$f" ] || return 1
  f="$f/$want.md"
  [ -f "$f" ] && [ "$(type_of "$f")" = "$type" ] && { printf '%s\n' "$f"; return 0; }
  return 1
}

# lineage_folder PFILE：谱系父产物 → 所在需求文件夹（归属即所在文件夹——存量迁移后全部
# 谱系产物已按锚归位，归属判断 = 所在文件夹）。legacy 归置目录无谱系（冻结存量区）返回 1；
# 需求文件夹外路径返回 1。
lineage_folder() {
  case "$1" in
    "$FEATURES"/legacy/*) return 1 ;;
    "$FEATURES"/*) printf '%s\n' "$(dirname "$1")"; return 0 ;;
    *) return 1 ;;
  esac
}

# name_seq PREFIX BASENAME：模式表序号族文件名 → 序号数字（无序号输出空）。prefix 传序号
# 段前的完整前缀（含分隔短横线，如 ticket- / review- / spec-r），整行锚定防 s/// 残尾。
name_seq() {
  printf '%s\n' "$2" | sed -En "s/^${1}0*([0-9]+)(-.*|\.md)\$/\1/p"
}

# lineage_new_name TYPE SLUG FOLDER PARENT_ID：需求文件夹内新形态文件名推导（模式表八种）。
# 序号 = 文件夹内同族最大序号 + 1；spec / acceptance 轮次以文件夹内既有 -r<N> 为准（存量
# 迁移后同谱系全部轮次已收在文件夹内）。review / overview 文件名不含 slug（模式表字面），
# slug 仅作取号参数。
lineage_new_name() {
  local type="$1" slug="$2" folder="$3" ppid="$4" f n max=0 any=0
  case "$type" in
    need) printf 'need.md\n'; return 0 ;;
    spec|acceptance)
      for f in "$folder/${type}-r"*.md; do
        [ -f "$f" ] || continue
        n="$(name_seq "${type}-r" "$(basename "$f")")"
        case "$n" in ''|*[!0-9]*) continue ;; esac
        [ "$n" -gt "$max" ] && max="$n"
      done
      printf '%s-r%d.md\n' "$type" "$((max+1))"
      ;;
    design)
      for f in "$folder"/design-*.md; do [ -f "$f" ] && any=$((any+1)); done
      if [ "$any" -eq 0 ]; then printf 'design-%s.md\n' "$slug"
      else printf 'design-%d-%s.md\n' "$((any+1))" "$slug"; fi
      ;;
    review|overview)
      for f in "$folder/${type}-"*.md; do
        [ -f "$f" ] || continue
        n="$(name_seq "${type}-" "$(basename "$f")")"
        case "$n" in ''|*[!0-9]*) continue ;; esac
        [ "$n" -gt "$max" ] && max="$n"
      done
      printf '%s-%02d.md\n' "$type" "$((max+1))"
      ;;
    ticket|research)
      for f in "$folder/${type}-"*.md; do
        [ -f "$f" ] || continue
        n="$(name_seq "${type}-" "$(basename "$f")")"
        case "$n" in ''|*[!0-9]*) continue ;; esac
        [ "$n" -gt "$max" ] && max="$n"
      done
      printf '%s-%02d-%s.md\n' "$type" "$((max+1))" "$slug"
      ;;
    *) return 1 ;;
  esac
}

# claim_id_free ID：取号候选号全来源查重（盘上产物面 + tracker map + git 历史）。
# map 检索从老目录锚扩为 docs/ 全路径锚——新形态行的路径在需求文件夹（文件夹名含 needId）。
claim_id_free() {
  id_used_on_disk "$1" && return 1
  grep -Eq -- "docs/.*$1" "$SDL"/trackers/*.map 2>/dev/null && return 1
  [ -n "$(git log --fixed-strings --format=%h --grep="$1" -1 2>/dev/null)" ] && return 1
  return 0
}

# artifact_file TYPE REF：按 NNNN（旧四位）或 YYYYMMDD-4hex（新）定位产物文件；找不到返回 1。
# 落点两分：横切目录（adr/research/retro）永久走 ID 文件名 glob（含谱系前缀两种位置，>4 位
# 走 id_hits）；谱系七类去 ID 化，need 按文件夹名 ID 段，其余按 frontmatter id 索引定位后
# 核对类型（含 legacy 判型）。引用先经 ref_key 规整（spec 0017 决策 5）。
artifact_file() {
  local dir key f
  dir="$(dir_of_type "$1")" || return 1
  key="$(ref_key "$2")" || return 1
  case "$1" in
    adr|research|retro)
      for f in "$DOCS/$dir/${key}"-*.md; do
        [ -f "$f" ] || continue
        echo "$f"; return 0
      done
      if [ "${#key}" -gt 4 ]; then
        f="$(id_hits "$DOCS/$dir" "$key" | head -n 1)"
        [ -n "$f" ] && { printf '%s\n' "$f"; return 0; }
      fi
      return 1 ;;
  esac
  if [ "$1" = need ]; then
    for f in "$FEATURES/${key}"-*/need.md; do
      [ -f "$f" ] || continue
      echo "$f"; return 0
    done
    return 1
  fi
  f="$(features_id_file "$key")"
  [ -n "$f" ] && [ "$(type_of "$f")" = "$1" ] && { printf '%s\n' "$f"; return 0; }
  return 1
}

# artifact_name_id BASE：解析产物文件名 → 输出「ID段」或「谱系前缀 ID段」（前缀形如
# <父类型><父ID>，spec 0017 决策 1/4）；识别顺序：带前缀新格式、无前缀新格式、旧四位格式。
# 各分支以单次 sed -En 同时判定并提取（每条正则只写一遍）；不识别返回 1（输出空）。
# frontmatter id 必须与输出的 ID 段一致。
artifact_name_id() {
  local b="${1%.md}" out
  out="$(printf '%s\n' "$b" | sed -En 's/^(need|spec|design|adr|research)([0-9]{4}|[0-9]{8}-[0-9a-f]{4})-([0-9]{8}-[0-9a-f]{4})-[a-z0-9]+(-[a-z0-9]+)*$/\1\2 \3/p')"
  [ -n "$out" ] && { printf '%s\n' "$out"; return 0; }
  out="$(printf '%s\n' "$b" | sed -En 's/^([0-9]{8}-[0-9a-f]{4})-[a-z0-9]+(-[a-z0-9]+)*$/\1/p')"
  [ -n "$out" ] && { printf '%s\n' "$out"; return 0; }
  out="$(printf '%s\n' "$b" | sed -En 's/^([0-9]{4})-[a-z0-9]+(-[a-z0-9]+)*$/\1/p')"
  [ -n "$out" ] && { printf '%s\n' "$out"; return 0; }
  return 1
}

# artifact_id_of_name BASE：产物文件名 → ID 段（artifact_name_id 双字段输出取末字段，
# 兼容谱系前缀文件名）。供依赖图节点键与清扫覆盖匹配从文件名归约 ID；不识别返回 1。
artifact_id_of_name() {
  local parse
  parse="$(artifact_name_id "$1")" || return 1
  # shellcheck disable=SC2086
  set -- $parse
  if [ $# -ge 2 ]; then printf '%s\n' "$2"; else printf '%s\n' "$1"; fi
}

title_of() { head -n 30 "$1" | grep -m1 '^# ' | sed 's/^#[[:space:]]*//'; }

# 依赖环检测：读全部工单的 blocked-by 建图，输出 "CYCLE a -> b -> a" 或无输出。
# 节点键经 artifact_id_of_name 从文件名归约 ID 段（兼容谱系前缀文件名）；需求文件夹内工票
# 文件名去 ID 化，归约失败回退 frontmatter id。边键走 ref_key 规整引用，两键同处 ID 段空间：
# 新旧格式、带前缀与否的工单互指环均可检出（票 0038 评审核销）。
ticket_cycles() {
  local f id deps edges="" pad
  while IFS= read -r f; do
    id="$(artifact_id_of_name "$(basename "$f" .md)")" || id="$(fm_get "$f" id)"
    [ -n "$id" ] || continue
    deps=""
    for d in $(fm_list "$f" blocked-by); do
      pad="$(ref_key "$d")" && deps="$deps $pad"
    done
    edges="$edges$id$deps
"
  done < <(scan_type ticket)
  printf '%s' "$edges" | awk '
    {
      id=$1; n[id]=NF-1
      for (i=2;i<=NF;i++) dep[id "," i-1]=$i
    }
    function dfs(v,   i, d) {
      if (mark[v]==1) { cyc=v; return 1 }
      if (mark[v]==2) return 0
      mark[v]=1; sp++; stack[sp]=v
      for (i=1;i<=n[v];i++) {
        d=dep[v "," i]
        if (d!="" && (d in n) && dfs(d)) return 1
      }
      mark[v]=2; sp--
      return 0
    }
    END {
      for (v in n) {
        sp=0
        if (dfs(v)) {
          line=""; started=0
          for (i=1;i<=sp;i++) {
            if (started || stack[i]==cyc) { started=1; line=line stack[i] " -> " }
          }
          print "CYCLE " line cyc
          exit 1
        }
      }
      exit 0
    }
  '
}

# spec_residue SPECID：输出该 spec 名下仍在盘上的过程档路径（相对仓库根，每行一个）。
# 名下关系：ticket / overview 的 spec 字段指向该 spec；review 的 tickets 与名下工单有交集。
# 验收报告（acceptance）为验收留存档、收口后留盘，不属残留扫描面（ADR 20261219-76b1）。
# SPECID 经 ref_key 规整，新旧双格式等值比较（spec 0017）。
# 供 validate 清扫门禁使用：done 的 spec 名下过程档必须为零。
spec_residue() {
  local sid f tspec t tids tid
  sid="$(ref_key "$1" 2>/dev/null)" || return 0
  tids=" "
  while IFS= read -r f; do
    tspec="$(ref_key "$(fm_get "$f" spec)" 2>/dev/null)" || continue
    [ "$tspec" = "$sid" ] || continue
    echo "${f#"$ROOT"/}"
    # 老 ID 段在文件名，需求文件夹内工票去 ID 化——归约失败回退 frontmatter id
    tid="$(artifact_id_of_name "$(basename "$f" .md)")" || tid="$(fm_get "$f" id)"
    [ -n "$tid" ] || continue
    tids="$tids$tid "
  done < <(scan_type ticket)
  while IFS= read -r f; do
    tspec="$(ref_key "$(fm_get "$f" spec)" 2>/dev/null)" || continue
    [ "$tspec" = "$sid" ] && echo "${f#"$ROOT"/}"
  done < <(scan_type overview)
  while IFS= read -r f; do
    for t in $(fm_list "$f" tickets); do
      tid="$(ref_key "$t" 2>/dev/null)" || continue
      case "$tids" in
        *" $tid "*) echo "${f#"$ROOT"/}"; break ;;
      esac
    done
  done < <(scan_type review)
}

# overview_gate SPEC_ID：FR-7 开工门禁——名下票 ≥2 的 spec 须有 reviewed 总览才准开工。
# 名下关系与 spec_residue 同一定义（票 frontmatter spec 字段指向该 spec）。
# 单票豁免放行；缺失或 draft 总览 → 非零退出并指路 /dev-overview。
# 仅 approved spec 调用（done 豁免——总览义务验收时已履行，清扫后不在盘，见调用点）。
overview_gate() {
  local sid own tf tspec of ospec found draft
  sid="$(ref_key "$1" 2>/dev/null)" || return 0
  own=0
  while IFS= read -r tf; do
    tspec="$(ref_key "$(fm_get "$tf" spec)" 2>/dev/null)" || continue
    [ "$tspec" = "$sid" ] || continue
    own=$((own+1))
  done < <(scan_type ticket)
  if [ "$own" -le 1 ]; then
    [ "$own" -eq 1 ] && info "✓ spec $1 单票，免总览门禁"
    return 0
  fi
  found=""; draft=""
  while IFS= read -r of; do
    ospec="$(ref_key "$(fm_get "$of" spec)" 2>/dev/null)" || continue
    [ "$ospec" = "$sid" ] || continue
    if [ "$(fm_get "$of" status)" = "reviewed" ]; then found="$of"; break; fi
    [ -n "$draft" ] || draft="$of"
  done < <(scan_type overview)
  if [ -n "$found" ]; then
    info "✓ spec $1 名下 ${own} 张票，总览 $(basename "$found") 已 reviewed"
    return 0
  fi
  if [ -n "$draft" ]; then
    echo "✗ spec $1 名下 ${own} 张票，总览 $(basename "$draft") 还是 draft——开工前置：在 /dev-overview 完成走查（缝隙归置清零 + 用户显式确认）置 reviewed"
  else
      echo "✗ spec $1 名下 ${own} 张票，缺 reviewed 总览（需求文件夹 overview-<NN>.md）——开工前置：先 /dev-overview 合成总览、走查归置并确认后置 reviewed"
  fi
  return 1
}

# ---------- 子命令 ----------

cmd_phase() {
  info "== SDLC 状态总览（${ROOT}）=="
  local t f any extra v disp
  for t in need spec design ticket overview review acceptance adr research; do
    any=0
    while IFS= read -r f; do
      any=1; extra=""
      case "$f" in
        # 需求文件夹内文件名去 ID 化、单文件名不唯一：显示名带文件夹限定
        "$FEATURES"/*) disp="${f#"$FEATURES"/}"; disp="${disp%.md}" ;;
        *) disp="$(basename "$f" .md)" ;;
      esac
      case "$t" in
        spec)
          v="$(fm_get "$f" need)";   [ -n "$v" ] && extra="$extra need=$v"
          v="$(fm_get "$f" round)";  [ -n "$v" ] && extra="$extra round=$v" ;;
        design|ticket|acceptance|overview)
          v="$(fm_get "$f" spec)";   [ -n "$v" ] && extra="$extra spec=$v" ;;
      esac
      printf '%-11s %s %s%s\n' "$t" "$disp" "$(fm_get "$f" status)" "$extra"
    done < <(scan_type "$t")
    [ "$any" = 0 ] && printf '%-11s （无）\n' "$t"
  done
  local ids; ids="$(frontier_ids)"
  if [ -n "$ids" ]; then
    ids="$(printf '%s\n' "$ids" | while IFS= read -r f; do basename "$f" .md; done)"
    printf 'frontier    %s\n' "$(printf '%s\n' "$ids" | tr '\n' ' ')"
  else
    printf 'frontier    （空）\n'
  fi
  return 0
}

# frontier_ids：可开工工单（ready 且 blocked-by 全部 implemented/done），每行一个完整路径。
# 全集遍历（需求文件夹 + legacy 判型）；需求文件夹内工票文件名去 ID 化，路径是唯一无歧义
# 形态——basename 显示与回喂由调用方派生。
frontier_ids() {
  local f dep dep_f st ok
  while IFS= read -r f; do
    [ "$(fm_get "$f" status)" = "ready" ] || continue
    ok=1
    for dep in $(fm_list "$f" blocked-by); do
      dep_f="$(artifact_file ticket "$dep")" || { ok=0; break; }
      st="$(fm_get "$dep_f" status)"
      case "$st" in implemented|done) ;; *) ok=0; break ;; esac
    done
    [ "$ok" = 1 ] && printf '%s\n' "$f"
  done < <(scan_type ticket)
  return 0
}

cmd_frontier() {
  local f ids title
  ids="$(frontier_ids)"
  if [ -z "$ids" ]; then
    info "frontier：（空）当前没有阻塞已清、可开工的工单"
  else
    info "frontier：可开工工单"
    while IFS= read -r f; do
      # 路径直用（frontier_ids 返回全集路径），标题读文件本身——不经 ref 解析：
      # ref_key 不认谱系前缀与模式表文件名，直喂 artifact_file 空转（票 20261108-7b58）。
      title="$(title_of "$f")"
      info "  $(basename "$f" .md)  $title"
    done <<< "$ids"
  fi
  return 0
}

cmd_ticket() {
  [ -n "${1:-}" ] || die "用法：check.sh ticket NNNN 或 YYYYMMDD-4hex"
  local disp f ref rid hits fdir fname
  ref="$1"
  case "$ref" in
    */*)
      # 需求文件夹限定形态（<文件夹>/<票名>[.md]）：phase 展示名回喂，先于引用归约识别
      fdir="${ref%.md}"; fname="${fdir#*/}"; fdir="${fdir%%/*}"
      f="$(features_qualified_file ticket "$fdir" "$fname")" \
        || die "工单限定形态无法定位（<需求文件夹>/<票文件名>）：$1"
      rid="$(fm_get "$f" id)"
      [ -n "$rid" ] || die "工单 $1 尚未落 frontmatter（取号占位未写正文）"
      ref="$rid"
      ;;
    *)
      # frontier 输出的票 basename 可直接回喂：引用形态走 ref_key；需求文件夹内票文件名
      # 去 ID 化（ticket-<NN>-<slug>），按名定位后取 frontmatter id——同名跨文件夹多命中
      # 拒绝并指路消歧；legacy 原名（谱系前缀）经 artifact_name_id 单点归约成 ID 段定位
      # （.md 尾归约内部自剥，票 20261108-7b58）。
      if ! ref_key "$ref" >/dev/null 2>&1; then
        if ! rid="$(artifact_id_of_name "$ref")"; then
          hits="$(features_basename_hits ticket "$ref")"
          case "$(printf '%s\n' "$hits" | grep -c .)" in
            0) die "工单号必须是 NNNN-slug 或 YYYYMMDD-4hex：$1" ;;
            1)
              rid="$(fm_get "$hits" id)"
              [ -n "$rid" ] || die "工单 $1 尚未落 frontmatter（取号占位未写正文）"
              ref="$rid"
              ;;
            *)
              { echo "✗ 票文件名 $1 跨需求文件夹多命中，须消歧："
                printf '    %s\n' "$hits"
                echo "  改用工单 ID 引用（ticket <YYYYMMDD-4hex>）或限定形态（ticket <需求文件夹>/<票文件名>）。"
              } >&2
              return 1
              ;;
          esac
        else
          ref="$rid"
        fi
      fi
      ;;
  esac
  disp="$(ref_key "$ref")"
  f="$(artifact_file ticket "$ref")" || die "工单 ${disp} 不存在（需求文件夹 ticket-<NN>-<slug>.md）"
  local rc=0 st dep dep_f dst spec_id spec_f sst
  st="$(fm_get "$f" status)"
  case "$st" in
    ready)       info "✓ 工单 $disp 就绪（status: ready，新开工）" ;;
    in-progress) info "✓ 工单 $disp 重入（status: in-progress，从 ## Progress 续接）" ;;
    implemented) die "工单 $disp 已 implemented——评审走 /dev-review，不要重复开工" ;;
    done)        die "工单 $disp 已 done——缺陷请走 /dev-fix 开新工单" ;;
    *)           die "工单 $disp 状态非法：${st}（先运行 check.sh validate 检查该文件）" ;;
  esac
  for dep in $(fm_list "$f" blocked-by); do
    dep_f="$(artifact_file ticket "$dep")" \
      || { echo "✗ 阻塞工单 $dep 不存在"; rc=1; continue; }
    dst="$(fm_get "$dep_f" status)"
    case "$dst" in
      implemented|done) info "✓ 阻塞 $dep 已完成（${dst}）" ;;
      *)                echo "✗ 阻塞未清：工单 $dep 状态 ${dst}（等它 implemented/done）"; rc=1 ;;
    esac
  done
  spec_id="$(fm_get "$f" spec)"
  if [ -z "$spec_id" ]; then
    echo "✗ 工单缺 frontmatter 字段 spec"; rc=1
  else
    if spec_f="$(artifact_file spec "$spec_id")"; then
      sst="$(fm_get "$spec_f" status)"
      case "$sst" in
        approved) info "✓ 关联 spec $spec_id 已批准" ;;
        done)     info "✓ 关联 spec $spec_id 已验收（done）" ;;
        draft)    echo "✗ spec $spec_id 还是 draft，先 /dev-spec 完成批准"; rc=1 ;;
        *)        echo "✗ spec $spec_id 状态非法：$sst"; rc=1 ;;
      esac
      # FR-7 开工门禁：仅 approved spec 校验 reviewed 总览（名下 ≥2 票才触发，单票豁免）。
      # done 豁免：总览是开工前过程档，验收清扫保证其不在盘——对 done 再要求 reviewed
      # 总览在设计上不可满足（20261107-23b0 验收后 fix 票入口实证，自指死锁），
      # 总览义务已在验收履行。[trivial] 豁免修复 2026-11-07，dev-retro 审计。
      if [ "$sst" = "approved" ]; then
        overview_gate "$spec_id" || rc=1
      fi
    else
      echo "✗ 关联 spec $spec_id 不存在"; rc=1
    fi
  fi
  ticket_cycles >/dev/null 2>&1 || {
    echo "✗ 工单依赖存在环：$(ticket_cycles | sed 's/^CYCLE //')"
    rc=1
  }
  if [ "$rc" = 0 ]; then info "ticket ${disp}：入口校验通过"; else info "ticket ${disp}：入口校验未通过（见上）"; fi
  return "$rc"
}

# ---------- engines.node 运行前自检（cmd_all 检查循环前置） ----------

# engines_node_value FILE：打印 package.json engines.node 的字符串字面值；未声明输出空。
# awk 提取只承结构契约（engines 块内 node 键值面），不做 package.json 可解析性判据——
# 可解析性归 npm/node 工具链，本门不越权拦它。
engines_node_value() {
  awk '
    # match() 才置 RSTART/RLENGTH（pattern 匹配不置）——rest 必须锚 engines 块自身的 {
    # ，minified 单行里块前/块后另有 node 键时键序无关
    match($0, /"engines"[[:space:]]*:[[:space:]]*\{/) {
      rest = substr($0, RSTART + RLENGTH - 1)
      if (rest ~ /"node"[[:space:]]*:/) { print engines_value(rest); exit }
      # engines 值恒为字符串、不含右括号，行内见 } 即块闭
      ineng = (rest ~ /\}/ ? 0 : 1)
      next
    }
    ineng {
      if ($0 ~ /"node"[[:space:]]*:/) { print engines_value($0); exit }
      if ($0 ~ /\}/) ineng = 0
    }
    function engines_value(s) {
      # 先截 engines 块闭括号前的文本（值恒为字符串不含 }）——块外（前后）的 node 键
      # 不得参与取值，与 match 锚定构成双防线：锚定管块内起点、截闭管块内终点
      sub(/\}.*/, "", s)
      sub(/^.*"node"[[:space:]]*:[[:space:]]*"/, "", s)
      sub(/".*/, "", s)
      return s
    }
  ' "$1" 2>/dev/null
}

# engines_floor VALUE：从 engines.node 字面值提取下限 X.Y.Z（首个版本核，缺段补 0）；
# 无下限形态输出空不拦——上限（首字符 <，只封顶不设下限）、*、latest 均无可判定下限。
engines_floor() {
  awk '{
    if ($0 ~ /^[[:space:]]*</) next
    if (match($0, /[0-9]+(\.[0-9]+)?(\.[0-9]+)?/)) {
      n = split(substr($0, RSTART, RLENGTH), p, "[.]")
      printf "%d.%d.%d\n", p[1]+0, p[2]+0, p[3]+0
    }
  }' <<<"$1" 2>/dev/null
}

# ver_at_least CUR FLOOR：CUR >= FLOOR 退出 0（逐段数值比较、缺段补 0——语义同安装内核
# CLI 版本守卫）。
ver_at_least() {
  awk -v cur="$1" -v floor="$2" 'BEGIN {
    n = split(cur, c, "[.]"); m = split(floor, f, "[.]")
    for (i = 1; i <= 3; i += 1) {
      ci = (i <= n ? c[i] + 0 : 0)
      fi = (i <= m ? f[i] + 0 : 0)
      if (ci != fi) exit (ci > fi ? 0 : 1)
    }
    exit 0
  }'
}

# engines.node 自检：项目声明 engines.node 且当前 node 低于下限 → 明确报错退出并给升级
# 处置命令（升级命令形态沿安装内核 CLI 版本守卫先例：报当前版本、下限值、升级动作），
# 不静默换运行时、检查循环零执行；未声明 → 原样返回，行为逐字不变（零新增输出、零拦截
# ——package.json 读不了同样按未声明处理，理由同上：可解析性非本门职责）。
selfcheck_engines_node() {
  local pkg="$ROOT/package.json"
  [ -f "$pkg" ] || return 0
  local value
  value="$(engines_node_value "$pkg")"
  [ -n "$value" ] || return 0
  command -v node >/dev/null 2>&1 \
    || die "package.json 声明 engines.node（${value}），但 PATH 上找不到 node——无法核验版本下限，拒绝运行检查。请先安装 node 后重试。"
  local cur cur_rc
  cur="$(node --version 2>/dev/null)"
  cur_rc=$?
  [ "$cur_rc" -eq 0 ] || die "node --version 失败（退出码 ${cur_rc}）——无法核验 engines.node（${value}）下限，拒绝运行检查。"
  local floor
  floor="$(engines_floor "$value")"
  [ -n "$floor" ] || return 0
  cur="${cur#v}"
  ver_at_least "$cur" "$floor" && return 0
  die "node 版本 v${cur} 低于项目 engines.node 下限 ${floor}，拒绝运行检查（低于下限的 node 会产出无法归因的成片测试红）。请先升级 node 再重试：fnm use ${floor}，或 nvm install ${floor} && nvm use ${floor}"
}

cmd_all() {
  local cfg="$SDL/config.sh"
  [ -f "$cfg" ] || die "缺 $SDL/config.sh——先运行 /setup-workspace"
  # shellcheck disable=SC1090
  . "$cfg"
  : "${CHECK_LINT:-}" "${CHECK_TYPE:-}" "${CHECK_TEST:-}" "${RUN_PREFIX:-}"
  selfcheck_engines_node
  local any=0 rc=0
  local name cmd
  for name in CHECK_LINT CHECK_TYPE CHECK_TEST; do
    case "$name" in
      CHECK_LINT) cmd="$CHECK_LINT" ;;
      CHECK_TYPE) cmd="$CHECK_TYPE" ;;
      CHECK_TEST) cmd="$CHECK_TEST" ;;
    esac
    [ -n "$cmd" ] || continue
    any=1
    echo "== $name: $cmd =="
    if [ -n "$RUN_PREFIX" ]; then
      eval "$RUN_PREFIX $cmd" || { echo "✗ $name 失败"; rc=1; }
    else
      eval "$cmd" || { echo "✗ $name 失败"; rc=1; }
    fi
  done
  if [ "$any" = 0 ]; then
    echo "⚠️  config.sh 未定义任何检查命令（CHECK_LINT/CHECK_TYPE/CHECK_TEST 全空）。"
    echo "    这是发现，不是跳过：门禁无法替你保证质量。请在 .sdlc/config.sh 填入仓库自己的检查命令后重跑。"
    return 0
  fi
  [ "$rc" = 0 ] && info "✓ 全量检查通过"
  return "$rc"
}

commit_refs() { # [MSGFILE]，缺省读 stdin -> 工单号（旧补零四位 / 新 YYYYMMDD-4hex 原样），去重每行一个
  local src="${1:--}" key
  awk '{
    line=$0
    while (match(line, /\[#[0-9]+(-[0-9a-f]+)?\]/)) {
      print substr(line, RSTART+2, RLENGTH-3)
      line=substr(line, RSTART+RLENGTH)
    }
  }' "$src" | sort -u | while IFS= read -r r; do
    # 规整失败的引用原样出列：交由下游「工单不存在」分支显式点名，不静默蒸发
    key="$(ref_key "$r")" || { printf '%s\n' "$r"; continue; }
    printf '%s\n' "$key"
  done
}

cmd_commit_msg() {
  local msg="${1:-}"
  [ -n "$msg" ] || die "用法：check.sh commit-msg <msgfile>（由 git commit-msg hook 传入）"
  [ -f "$msg" ] || die "找不到 commit message 文件：$msg"
  if grep -qF '[trivial]' "$msg"; then
    # 豁免通道软守护：门禁/平台配置是可执行逻辑非纯文档（docs/standards/commit-channel-selection.md），
    # 豁免须附载体引用与验证注记——警告不阻断，dev-retro 审计兜底
    local guarded
    guarded="$(git diff --cached --name-only --diff-filter=ACMR 2>/dev/null | grep -E '^(\.sdlc|\.zcode)/' || true)"
    if [ -n "$guarded" ]; then
      { echo "⚠ [trivial] 豁免提交触碰门禁/平台配置面（非纯文档：豁免须附载体引用与验证注记，细则见 docs/standards/commit-channel-selection.md）"; printf '%s\n' "$guarded" | sed 's/^/    /'; } >&2
    fi
    info "✓ [trivial] 豁免提交（留痕于 commit message，dev-retro 审计）"
    return 0
  fi
  # Merge/Revert 信息头是 git 操作产物而非署名工作，机械放行（要求带空格/引号的完整头形态）
  local first_line
  first_line="$(head -n 1 "$msg")"
  case "$first_line" in
    Merge\ *|'Revert "'*)
      info "✓ Merge/Revert 信息头机械放行（合并/回退无需工单引用）"
      return 0
      ;;
  esac
  local refs rc=0 d f st
  refs="$(commit_refs "$msg")"
  if [ -z "$refs" ]; then
    cat >&2 <<'EOT'
✗ commit message 既无 [#NNNN] 也无 [#YYYYMMDD-4hex]，也无 [trivial]。
  规则：功能/修复提交带 [#NNNN] 或 [#YYYYMMDD-4hex]（对应工单须 in-progress/implemented）；
  小修（typo、纯文档）带 [trivial]（每次豁免留痕，dev-retro 审计）。
EOT
    return 1
  fi
  for d in $refs; do
    if f="$(artifact_file ticket "$d")"; then
      st="$(fm_get "$f" status)"
      case "$st" in
        in-progress|implemented) info "✓ [$d] 状态 $st" ;;
        ready)  echo "✗ 工单 $d 还是 ready——先 /dev-implement 开工再提交"; rc=1 ;;
        done)   echo "✗ 工单 $d 已 done——回归问题请开新 fix 工单（/dev-fix）"; rc=1 ;;
        *)      echo "✗ 工单 $d 状态非法：$st"; rc=1 ;;
      esac
    else
      echo "✗ 提交引用的工单 $d 不存在（需求文件夹 ticket-<NN>-<slug>.md）"; rc=1
    fi
  done
  [ "$rc" = 0 ] && info "✓ commit-msg 门禁通过"
  return "$rc"
}

cmd_pre_push() {
  cat >/dev/null 2>&1   # 消费 git 从 stdin 传入的行，避免管道破裂
  local cfg="$SDL/config.sh"
  [ -f "$cfg" ] || die "缺 $SDL/config.sh——先运行 /setup-workspace"
  # shellcheck disable=SC1090
  . "$cfg"
  : "${BASE_REF:=main}"
  local base mb
  base="$(git rev-parse --verify --quiet "refs/heads/$BASE_REF" \
     || git rev-parse --verify --quiet "refs/remotes/origin/$BASE_REF" || true)"
  [ -n "$base" ] || die "找不到基准分支 ${BASE_REF}（本地与 origin 都没有）——检查 .sdlc/config.sh 的 BASE_REF"
  mb="$(git merge-base "$base" HEAD 2>/dev/null)" \
    || die "无法计算与 $BASE_REF 的 merge-base（当前 HEAD 不含该历史？）"
  local subjects refs rc=0 d f st cov rv t origin_base delivered
  origin_base="$(git rev-parse --verify --quiet "refs/remotes/origin/$BASE_REF" || true)"
  subjects="$(git log --format=%s "$mb..HEAD")"
  # 主干直推（HEAD == BASE_REF，如 trunk 上直接提交后 push）：merge-base 比较退化为
  # 空集、implemented↔approved 评审覆盖核验空转（retro 0004 实证，受控复现坐实票
  # 20261122-61d2）——此时改对 origin/<BASE_REF>..HEAD（即本次推送内容）做同款校验；
  # origin 缺失或与本地基准一致（真无领先）时 subjects 仍空，行为不变。
  if [ -z "$subjects" ] && [ "$base" = "$(git rev-parse HEAD 2>/dev/null)" ]; then
    if [ -n "$origin_base" ] && [ "$origin_base" != "$base" ]; then
      subjects="$(git log --format=%s "$origin_base..HEAD")"
    fi
  fi
  if [ -z "$subjects" ]; then
    info "✓ 分支无领先提交，pre-push 通过"
    return 0
  fi
  refs="$(printf '%s\n' "$subjects" | commit_refs)"
  if [ -z "$refs" ]; then
    echo "⚠️  分支有领先提交但均未引用任何工单——若含源码改动，这是绕过门禁的信号（dev-retro 审计点）"
    return 0
  fi
  for d in $refs; do
    if ! f="$(artifact_file ticket "$d")"; then
      # 票文件落空 = 已验收清扫（清扫在验收 passed 后，流程序列保证该票曾 done 且
      # 被 approved 评审覆盖）——放行判定两腿：
      # ① tracker 映射持久记账（老代际票投影过即有行；路径锚 docs/tickets/ 是账本历史行
      #    不改写约束（need A2）的读侧锚，非门禁定位分支；先例同源：cmd_claim 历史号检查）
      # ② 基准侧已交付历史（features 形态票不入投影、票自身 ID 仅在 frontmatter，账本对新
      #    形态票结构性无行可查——交付凭证 = merge-base 侧（trunk 直推取 origin 基准）
      #    已合入提交中的 [#ID] 引用；本次推送提交集不在其内，幽灵引用不因本腿放行）
      if grep -qE -- "docs/tickets/((need|spec|design|adr|research)([0-9]{4}|[0-9]{8}-[0-9a-f]{4})-)?${d}(-[a-z0-9]+)*\.md" "$SDL"/trackers/*.map 2>/dev/null; then
        info "✓ [$d] 已交付已清扫（tracker 记账放行）"
        continue
      fi
      delivered="$mb"
      if [ -n "$origin_base" ] && [ "$(git rev-parse HEAD 2>/dev/null)" = "$base" ]; then
        delivered="$origin_base"
      fi
      if [ -n "$(git log --fixed-strings --format=%h --grep="[#${d}]" -1 "$delivered" 2>/dev/null)" ]; then
        info "✓ [$d] 已交付已清扫（基准侧历史记账放行）"
        continue
      fi
      echo "✗ 分支提交引用的工单 $d 不存在（tracker 记账与基准侧历史均未命中）"; rc=1; continue
    fi
    st="$(fm_get "$f" status)"
    case "$st" in
      done) info "✓ [$d] 已 done" ;;
      implemented)
        cov=0
        while IFS= read -r rv; do
          [ "$(fm_get "$rv" status)" = "approved" ] || continue
          for t in $(fm_list "$rv" tickets); do
            [ "$(ref_key "$t" 2>/dev/null)" = "$d" ] && { cov=1; break; }
          done
          [ "$cov" = 1 ] && break
        done < <(scan_type review)
        if [ "$cov" = 1 ]; then
          info "✓ [$d] 已被 approved 评审覆盖"
        else
          echo "✗ [$d] 已 implemented 但无 approved 评审覆盖——先走 /dev-review 出报告，评审的 tickets: [] 须声明覆盖 [$d]"; rc=1
        fi
        ;;
      ready|in-progress)
        echo "✗ [$d] 在分支上有提交但状态是 ${st}——先完成实现（/dev-implement）置 implemented"; rc=1 ;;
      *) echo "✗ 工单 $d 状态非法：$st"; rc=1 ;;
    esac
  done
  [ "$rc" = 0 ] && info "✓ pre-push 门禁通过"
  return "$rc"
}

cmd_publish() {
  [ -n "${1:-}" ] || die "用法：check.sh publish <file>"
  local file
  file="$(abs_path "$1")"
  [ -f "$file" ] || die "找不到产物文件：$file"
  local cfg="$SDL/config.sh"
  [ -f "$cfg" ] || die "缺 $SDL/config.sh——先运行 /setup-workspace"
  # shellcheck disable=SC1090
  . "$cfg"
  : "${TRACKER:=local}"
  local adapter="$SDL/trackers/$TRACKER.sh"
  if [ -f "$adapter" ]; then
    "$adapter" publish "$file"
    return $?
  fi
  case "$TRACKER" in
    local) die "TRACKER=local 但缺 ${adapter}——安装损坏，重跑 /setup-workspace" ;;
    *)
      echo "⚠️  TRACKER=$TRACKER 的适配器未安装（缺 ${adapter}）。产物已在盘上（docs/ 是真相源），本次发布跳过；重跑 /setup-workspace 可装上，或参照 trackers/local.sh 自写适配器。"
      return 0
      ;;
  esac
}

# cmd_claim TYPE SLUG [PARENT_TYPE PARENT_REF]：原子取号入口（spec 0017 引入，features
# 布局适配）。落点三分：need → 取号即建需求文件夹 docs/features/<needId>-<slug>/ 并落
# need.md 占位（文件夹与占位同时在盘）；规范谱系父对（spec←need、design←need|spec、
# research←need、ticket|review|overview|acceptance←spec）→ 落谱系根 need 的需求文件夹，
# 文件名按模式表（去 ID 化）；横切三型（adr / 独立 research 2 参 / retro）→ 顶层横切目录
# ID 名永久形态。谱系七类不带规范父对取号是调用错误（独立目录取号已随 features 布局收缩
# 移除）——fail-loud die。新形态占位落 frontmatter id 存根——文件名不携带 ID，存根使并发
# 同掷可互见（调用会话整文件覆盖写正文）。一次调用完成：生成 YYYYMMDD-4hex 候选号 →
# 全来源查重（盘上产物面 / map / git 历史）撞号重掷 → 排他创建（noclobber）占号 →
# 同掷互见重掷 → 返回仓库相对路径。
cmd_claim() {
  [ $# -eq 2 ] || [ $# -eq 4 ] || die "用法：check.sh claim <type> <slug> [父类型 父ID]"
  local type="$1" slug="$2" ptype="" pid="" pfile="" dir="" path="" id="" hexseg="" attempt="" dup="" g folder="" name="" name_clash=""
  dir="$(dir_of_type "$type")" || die "未知产物类型：${type}（须为九类产物之一，或轻产物 retro）"
  printf '%s\n' "$slug" | grep -qE '^[a-z0-9]+(-[a-z0-9]+)*$' \
    || die "slug 非法（限 ASCII 小写/数字/短横线）：$slug"
  local lineage=""
  if [ $# -eq 4 ]; then
    ptype="$3"; pid="$4"
    dir_of_type "$ptype" >/dev/null || die "未知父产物类型：${ptype}（须为九类产物之一，或轻产物 retro）"
    pfile="$(artifact_file "$ptype" "$pid")" || die "父产物 $ptype $pid 不存在（docs/）"
    pid="$(fm_get "$pfile" id)"   # 谱系根与 ID 查重键取父产物 frontmatter id（唯一事实源）
    # 守卫：id 非空且为规整键不动点，否则产出的文件名/文件夹过不了自家命名门
    if [ -z "$pid" ] || [ "$(ref_key "$pid")" != "$pid" ]; then
      die "父产物 frontmatter id 缺失或非法：$pfile"
    fi
    case "$type/$ptype" in
      spec/need | design/need | design/spec | research/need | \
      ticket/spec | review/spec | overview/spec | acceptance/spec) lineage=1 ;;
    esac
  fi
  if [ "$type" = need ]; then
    :   # 文件夹随候选号逐轮重掷，循环内建
  elif [ -n "$lineage" ]; then
    folder="$(lineage_folder "$pfile")" \
      || die "无法定位谱系根 need 的需求文件夹（父产物不在需求文件夹内）：$pfile"
    mkdir -p "$folder"
  else
    case "$type" in
      adr|research|retro)
        mkdir -p "$DOCS/$dir" ;;   # 横切目录 ID 名永久形态（独立调研留顶层，FR-5）
      review)
        dir="arch"; mkdir -p "$DOCS/$dir" ;;  # arch 独立审查 + 快评报告同族无谱系独立档（docs/arch/ spec 拍板目录）
      spec)
        dir="legacy"; mkdir -p "$FEATURES/$dir" ;;  # 无 need 锚 spec 统归 legacy 面（FR-6 无谱系存量语义）
      *)
        die "谱系产物 $type 须带规范谱系父对取号（claim $type <slug> <父类型> <父ID>）——独立目录取号已随 features 布局收缩移除" ;;
    esac
  fi
  for attempt in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16; do
    hexseg="$(od -An -N2 -tx1 /dev/urandom | tr -d ' \n')"
    [ "${#hexseg}" -eq 4 ] || die "随机段异常（${#hexseg} 字符）：${hexseg}（检查 od 与系统熵源）"
    id="$(date +%Y%m%d)-$hexseg"
    if [ "$type" = need ]; then
      folder="$FEATURES/${id}-${slug}"
      path="$folder/need.md"
    elif [ -n "$lineage" ]; then
      name="$(lineage_new_name "$type" "$slug" "$folder" "$pid")" \
        || die "未知谱系产物类型：${type}"
      path="$folder/$name"
    else
      if [ "$dir" = "legacy" ]; then
        path="$FEATURES/legacy/${id}-${slug}.md"
      else
        path="$DOCS/$dir/${id}-${slug}.md"
      fi
    fi
    # 唯一键是 ID 段而非全路径：产物面任意位置已有同 ID 产物即重掷
    if ! claim_id_free "$id"; then continue; fi
    # 文件夹名是 need 的 ID 载体：查重通过后才建（文件夹先于占位，noclobber 才能落盘）
    [ "$type" = need ] && mkdir -p "$folder"
    if ( set -C; : > "$path" ) 2>/dev/null; then
      if [ "$type" = need ] || [ -n "$lineage" ]; then
        printf -- '---\nid: %s\n---\n' "$id" > "$path"
        # 并发同掷核验：同 ID 在他处落盘（他文件夹 / 他存根）即删自身重掷
        # （互见者让位，恒至一者存活）
        dup=0
        for g in "$FEATURES/${id}"-*/; do
          [ -d "$g" ] || continue
          [ "${g%/}" = "$(dirname "$path")" ] || { dup=1; break; }
        done
        if [ "$dup" = 0 ] && [ -n "$(features_id_file "$id" "$path")" ]; then dup=1; fi
        if [ "$dup" = 1 ]; then
          rm -f "$path"
          [ "$type" = need ] && rmdir "$folder" 2>/dev/null
          continue
        fi
      else
        # 横切形态唯一键在文件名：同目录已有同 ID 产物（任意 slug）即重掷
        dup=0
        while IFS= read -r g; do
          [ "$g" = "$path" ] && continue
          dup=1; break
        done < <(id_hits "$([ "$dir" = "legacy" ] && echo "$FEATURES/legacy" || echo "$DOCS/$dir")" "$id")
        if [ "$dup" = 1 ]; then rm "$path"; continue; fi
      fi
      printf '%s\n' "${path#"$ROOT"/}"
      return 0
    fi
    # 谱系派生名 noclobber 恒败 = 同名产物已在盘（序号派生撞名，非 ID 撞号），留因给出口分支
    [ -n "$lineage" ] && [ -e "$path" ] && name_clash=1
    [ -e "$path" ] || die "占位文件创建失败：${path}（目录不可写？）"
  done
  if [ "$name_clash" = 1 ]; then
    die "谱系产物派生名已被同名占位占用（非 ID 撞号）：${path}——核对需求文件夹内既有产物的序号派生"
  fi
  die "取号连续 16 次撞号，放弃（$(date +%Y%m%d)-* 段拥挤或随机源异常）"
}

# 图片类归档资产的扩展名清单——验收证据门「图片必内嵌 / 有图必内嵌」两规则的唯一穷举点：
# 判定函数 is_image_file 循环本清单，识别正则的扩展名组由 image_ext_group 从本清单派生。
IMAGE_EXTS='png jpg jpeg gif webp svg'

# is_image_file PATH：图片类归档资产判定（扩展名不区分大小写）。
is_image_file() {
  local ext e
  ext="$(printf '%s' "${1##*.}" | tr '[:upper:]' '[:lower:]')"
  for e in ${IMAGE_EXTS}; do    # 故意不加引号：按空白拆词逐项比对
    [ "${ext}" = "${e}" ] && return 0
  done
  return 1
}

# image_ext_group：识别正则末尾的扩展名组 (png|jpg|…)，由 IMAGE_EXTS 派生。
image_ext_group() {
  local e sep='' group=''
  for e in ${IMAGE_EXTS}; do
    group="${group}${sep}${e}"
    sep='|'
  done
  printf '(%s)' "${group}"
}

cmd_validate() {
  [ -n "${1:-}" ] || die "用法：check.sh validate <file>"
  local file
  file="$(abs_path "$1")"
  [ -f "$file" ] || die "找不到文件：$file"
  local type
  type="$(type_of "$file")" || die "无法识别产物类型（文件须位于 docs/ 九个产物目录或需求文件夹内）：$file"
  local ERRORS=0
  err() { echo "  ✗ $*"; ERRORS=$((ERRORS+1)); }
  local base id id_key status spec_id need_id need_file frs covered missing round dep t any residue r
  base="$(basename "$file")"

  # --- 通用：frontmatter、id、文件名、状态（id 与文件名双格式，spec 0017 决策 1）---
  fm_open "$file"    || err "缺 frontmatter（首行须为 ---）"
  fm_closed "$file"  || err "frontmatter 未闭合（缺第二个 ---）"
  id="$(fm_get "$file" id)"
  # frontmatter id 须为规整键的不动点（四位数字或完整 YYYYMMDD-4hex，不带尾段）
  if ! id_key="$(ref_key "$id")" || [ "$id_key" != "$id" ]; then
    err "frontmatter id 必须是四位数字或 YYYYMMDD-4hex：${id:-（空）}"
  fi
  # 文件名门双形态：需求文件夹内按模式表（need.md 另核 frontmatter id 与文件夹 ID 段一致
  # ——文件夹名是 need 的命名身份）；legacy 归置目录按原文件名保留，沿用旧命名门（ID 在
  # 文件名），4 位序号代 id 不进全盘唯一核对（与同号 need 的跨类并存是按类型编号时代的
  # 冻结档案事实）。
  local name_parse="" name_id="" name_prefix="" fdir="" fid="" clash="" g h
  case "$file" in
    "$FEATURES"/legacy/*)
      name_parse="$(artifact_name_id "$base" 2>/dev/null)" || name_parse=""
      if [ -z "$name_parse" ]; then
        err "文件名不符合产物命名（NNNN-slug.md 或 [父类型父ID-]YYYYMMDD-4hex-slug.md，slug 限 ASCII 小写/数字/短横线）：$base"
      else
        # shellcheck disable=SC2086
        set -- $name_parse
        if [ $# -eq 2 ]; then name_id="$2"; else name_id="$1"; fi
        [ "$name_id" = "$id" ] \
          || err "id 与文件名前缀不一致（文件名 ID 段 ${name_id}，frontmatter id ${id}）：$base"
      fi
      ;;
    "$FEATURES"/*)
      if [ "$base" = "need.md" ]; then
        fdir="$(basename "$(dirname "$file")")"
        fid="$(ref_key "$fdir" 2>/dev/null)" || fid=""
        [ "$fid" = "$id" ] \
          || err "need.md frontmatter id 与所在需求文件夹 ID 段不一致（文件夹 ${fdir}，frontmatter id ${id:-（空）}）"
      else
        new_name_ok "$type" "$base" \
          || err "文件名不符合需求文件夹模式表（need.md / spec-r<N>.md / design-<slug>.md / ticket-<NN>-<slug>.md / review-<NN>.md / overview-<NN>.md / acceptance-r<N>.md / research-<NN>-<slug>.md）：$base"
        # frontmatter id 全盘唯一轻核对（去 ID 化文件名的身份面；need.md 由文件夹 ID 段核对
        # 覆盖）。仅新格式 id（YYYYMMDD-4hex）核对——4 位序号代存量不追溯。
        case "$id" in
          [0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f])
            clash=""
            for g in "$FEATURES/${id}"-*/; do [ -d "$g" ] && { clash="需求文件夹 docs/features/$(basename "$g")"; break; }; done
            [ -n "$clash" ] || clash="$(features_id_file "$id" "$file")"
            if [ -z "$clash" ]; then
              for g in research retros adr arch; do
                for h in "$DOCS/$g/${id}"-*.md "$DOCS/$g/"*-"${id}"-*.md; do
                  [ -f "$h" ] && { clash="${h#"$ROOT"/}"; break 2; }
                done
              done
            fi
            [ -n "$clash" ] && err "frontmatter id 已被其他产物占用（${clash}）：$base"
            ;;
        esac
      fi
      ;;
    *)
      name_parse="$(artifact_name_id "$base" 2>/dev/null)" || name_parse=""
      if [ -z "$name_parse" ]; then
        err "文件名不符合产物命名（NNNN-slug.md 或 [父类型父ID-]YYYYMMDD-4hex-slug.md，slug 限 ASCII 小写/数字/短横线）：$base"
      else
        # shellcheck disable=SC2086
        set -- $name_parse
        if [ $# -eq 2 ]; then name_prefix="$1"; name_id="$2"; else name_id="$1"; fi
        [ "$name_id" = "$id" ] \
          || err "id 与文件名前缀不一致（文件名 ID 段 ${name_id}，frontmatter id ${id}）：$base"
      fi
      ;;
  esac
  status="$(fm_get "$file" status)"
  if [ "$type" != research ]; then
    if [ -z "$status" ]; then
      err "缺 frontmatter 字段 status"
    else
      status_allowed "$status" "$type" || err "status 非法（$type 允许：$(allowed_list "$type")）：$status"
    fi
  fi

  check_sections() {
    local IFS='|'
    local s
    for s in $2; do has_sec "$1" "$s" || err "缺必填节：## $s"; done
  }

  case "$type" in
    need)
      check_sections "$file" "背景与业务目标|干系人与用户|系统能力需求|场景|假设与风险|范围与非目标|开放问题"
      ;;
    spec)
      check_sections "$file" "问题陈述|方案|用户故事|实现决策|测试决策|验收场景|非目标|备注"
      need_id="$(fm_get "$file" need)"
      if [ -n "$need_id" ]; then
        if need_file="$(artifact_file need "$need_id")"; then
          frs="$(sec_body "$need_file" "系统能力需求" | grep -oE 'FR-[0-9]+' | sort -u)"
          if [ -z "$frs" ]; then
            err "关联 need 的「系统能力需求」节没有任何 FR-N 编号，无法追溯"
          else
            covered="$(sec_body "$file" "验收场景" | grep '\[FR-' | grep -oE 'FR-[0-9]+' | sort -u)"
            missing=""
            for fr in $frs; do
              printf '%s\n' "$covered" | grep -qx "$fr" || missing="$missing $fr"
            done
            [ -n "$missing" ] && err "孤儿 FR：验收场景未覆盖 need 的:$missing"
            sec_body "$file" "验收场景" | grep -qE '\[FR-[0-9]+[[:space:]]*\|[[:space:]]*(工单级|集成级)\]' \
              || err "验收场景条目须带 [FR-N | 工单级] 或 [FR-N | 集成级] 标签"
          fi
        else
          err "need 字段指向的 need $need_id 不存在"
        fi
      fi
      # 清扫门禁：done 的 spec 名下必无过程档残留（蒸馏清扫完成后才允许置 done）
      if [ "$status" = "done" ]; then
        for residue in $(spec_residue "$id"); do
          err "spec 已置 done 但名下过程档未清扫：$residue"
        done
      fi
      ;;
    ticket)
      has_sec "$file" "Progress" || err "缺必填节：## Progress"
      grep -qE '^[[:space:]]*- \[( |x)\]' "$file" || err "缺验收标准条目（**验收标准：** 下至少一条 - [ ]）"
      fm_bare_key "$file" "blocked-by" && err "blocked-by 须单行书写：[] 或 [0006, 0008]"
      fm_bare_key "$file" "repos" && err "repos 须单行书写：[frontend, backend]"
      spec_id="$(fm_get "$file" spec)"
      if [ -n "$spec_id" ]; then
        artifact_file spec "$spec_id" >/dev/null 2>&1 || err "关联 spec $spec_id 不存在"
      else
        err "缺 frontmatter 字段 spec"
      fi
      for dep in $(fm_list "$file" blocked-by); do
        artifact_file ticket "$dep" >/dev/null 2>&1 || err "blocked-by 引用的工单 $dep 不存在"
      done
      # FR-9：repos 非空时逐值校验其在成员清单内，缺省不触发该校验
      for r in $(fm_list "$file" repos); do
        grep -qxF "$r" "$SDL/members.list" 2>/dev/null \
          || err "repos 值 $r 不在成员清单（.sdlc/members.list）"
      done
      ticket_cycles >/dev/null 2>&1 || err "工单依赖存在环：$(ticket_cycles | sed 's/^CYCLE //')"
      ;;
    overview)
      check_sections "$file" "问题清单拍板记录|归置记录"
      spec_id="$(fm_get "$file" spec)"
      if [ -n "$spec_id" ]; then
        artifact_file spec "$spec_id" >/dev/null 2>&1 || err "关联 spec $spec_id 不存在"
      else
        err "缺 frontmatter 字段 spec"
      fi
      ;;
    review)
      check_sections "$file" "标准轴 findings|Spec 轴 findings|安全轴 findings|汇总"
      fm_bare_key "$file" "tickets" && err "tickets 须单行书写：[0007, 0008]"
      any=0
      for t in $(fm_list "$file" tickets); do
        any=1
        artifact_file ticket "$t" >/dev/null 2>&1 || err "tickets 引用的工单 $t 不存在"
      done
      [ "$any" = 1 ] || err "tickets 不能为空（评审须声明覆盖面，pre-push 依据它校验）"
      [ -n "$(fm_get "$file" branch)" ] || err "缺 frontmatter 字段 branch"
      ;;
    acceptance)
      check_sections "$file" "场景结果|安全组合走查|假设验证|残余风险|下一轮建议"
      spec_id="$(fm_get "$file" spec)"
      if [ -n "$spec_id" ]; then
        artifact_file spec "$spec_id" >/dev/null 2>&1 || err "关联 spec $spec_id 不存在"
      else
        err "缺 frontmatter 字段 spec"
      fi
      round="$(fm_get "$file" round)"
      [ -n "$round" ] || err "缺 frontmatter 字段 round"
      # --- 证据资产存在性（蓝图 §5.4 validate 行）：引用即校验，零引用合法不强制带资产 ---
      # 三规则：① 引用即校验——引用的归档文件须在盘；② 图片必内嵌——图片类归档资产只认
      # ![…](assets/…) 图片语法，路径文字不是内嵌（预览不出图）；③ 有图必内嵌——归档目录含图片
      # 而场景结果节零内嵌图。
      # 识别三形态（排除集全 ASCII，规避 BSD grep 多字节字符类歧义；文件名允许中文；整体不区分
      # 大小写，扩展名大小写不一的图片不得绕过规则②）：
      # ① 内嵌图 ![…](assets/…)——alt 允许一层配对方括号、目标允许双引号 title，须为在盘文件；
      # ② 反引号路径——本报告归档目录下的相对路径 `assets/<报告ID>/…（含归档目录声明）；
      #    存在即过（-e）；
      # ③ 裸图片路径（非内嵌非反引号）——仅本报告归档目录 assets/<报告ID>/x.png。
      # 相对路径与裸路径形态锚定报告 id：构建输出、design 原型等非归档的 assets 路径不入识别面。
      # 规则②③ 命中图片即报红，不降级为存在性校验（图片类判定见 is_image_file）。
      # 含尖括号占位符或省略号字面的引用是纪律模板占位字面（报告引模板句为说明性引用非真实
      # 资产引用），跳过校验——bash case 字面比对无多字节字符类歧义。
      # 归档基目录 = 所在需求文件夹（assets/ 子目录收产物附属，内部按产物 ID 分子目录）。
      local rel_base assets_refs ref asset_path archive_dir archived embed_seen
      rel_base="$(dirname "$file")"
      embed_seen=0
      assets_refs="$(sec_body "$file" "场景结果" | grep -oiE '!\[[^][]*(\[[^][]*\][^][]*)*\]\(assets/[^)[:space:]"]+([[:space:]]+"[^"]*")?[[:space:]]*\)|`assets/'"${id}"'/[^`[:space:]]+|assets/'"${id}"'/[^[:space:]`]*\.'"$(image_ext_group)" || true)"
      if [ -n "${assets_refs}" ]; then
        while IFS= read -r ref; do
          [ -n "${ref}" ] || continue
          case "${ref}" in
            *'<'*|*'…'*) continue ;;
          esac
          if is_image_file "${ref}"; then
            err "图片证据须内嵌图形态（路径文字预览不出图，须 ![…](assets/…) 图片语法）：${ref}"
            continue
          fi
          case "${ref}" in
            '!['*'](assets/'*')'*)
              embed_seen=1
              asset_path="${ref#*](assets/}"
              asset_path="${asset_path%%[[:space:]]*}"
              asset_path="${asset_path%\)}"
              asset_path="${rel_base}/assets/${asset_path}"
              [ -f "${asset_path}" ] || err "证据资产缺失（内嵌图须为在盘文件）：${ref}"
              ;;
            '`'*)
              asset_path="${ref#\`}"
              case "${asset_path}" in
                docs/*) asset_path="${ROOT}/${asset_path}" ;;
                *) asset_path="${rel_base}/${asset_path}" ;;
              esac
              [ -e "${asset_path}" ] || err "证据资产缺失（引用路径不在盘）：${ref}"
              ;;
            *)
              err "证据资产引用形态不可解析（须为 ![…](assets/…) 内嵌图或反引号包裹的归档路径）：${ref}"
              ;;
          esac
        done <<EOF_ASSET_REFS
${assets_refs}
EOF_ASSET_REFS
      fi
      # 有图必内嵌：归档目录按报告 id 与报告落点布局定位；隐藏文件（.DS_Store）不计。
      archive_dir="${rel_base}/assets/${id}"
      if [ "${embed_seen}" = 0 ] && [ -n "${id}" ] && [ -d "${archive_dir}" ]; then
        for archived in "${archive_dir}"/*; do
          [ -f "${archived}" ] || continue
          is_image_file "${archived}" || continue
          err "证据归档目录含图片而场景结果节无内嵌图（图片须 ![…](assets/…) 图片语法内嵌）：${archive_dir#"$ROOT"/}"
          break
        done
      fi
      ;;
    design)
      # design frontmatter 三态约束（spec 20261120-fedf，蓝图 §6.1）：
      # draft 态 need 或 spec 至少其一（双形态两入口）；analyzed 态必有 need（分析态挂
      # need 谱系）；approved 态必有 spec（方案态挂 spec）——analyzed 缺 spec 时把 status
      # 改成 approved 会落在本分支被拦（两门制动线的机械面，dev-design 出口纪律据此拦停）。
      spec_id="$(fm_get "$file" spec)"
      need_id="$(fm_get "$file" need)"
      case "$status" in
        draft)
          [ -n "$spec_id" ] || [ -n "$need_id" ] || err "design draft 态须有 need 或 spec 至少其一（谱系父引用）"
          ;;
        analyzed)
          [ -n "$need_id" ] || err "design analyzed 态必有 need 字段（分析态挂 need 谱系）"
          ;;
        approved)
          [ -n "$spec_id" ] || err "design approved 态必有 spec 字段（方案态挂 spec）"
          ;;
      esac
      # 父引用存在性：与 spec 分支对 need 字段、ticket 分支对 spec 字段同构
      if [ -n "$need_id" ]; then
        artifact_file need "$need_id" >/dev/null 2>&1 || err "need 字段指向的 need $need_id 不存在"
      fi
      if [ -n "$spec_id" ]; then
        artifact_file spec "$spec_id" >/dev/null 2>&1 || err "spec 字段指向的 spec $spec_id 不存在"
      fi
      ;;
    adr|research)
      : ;;
  esac

  if [ "$ERRORS" -gt 0 ]; then
    echo "validate：$base 未通过（$ERRORS 处，类型 ${type}）"
    return 1
  fi
  echo "validate：$base 通过（${type}）"
  return 0
}

# ---------- worktree 全生命周期（spec 20261205-f264 FR-3/FR-4，票 20261205-f49e）----------
# list 只读逐条标注现场（路径/分支/归属/四态信号），末行主工作区状态（主工作区不计入
# 现场清单）；sweep 白名单安全集合回收——悬空仅 prune、工作树无未提交改动且分支已合并
# （merge-base 对 BASE_REF）才 worktree remove + branch -d，其余列出不动 exit 0；
# -D/--force/时间阈值不存在于命令面。run/ 前缀现场同款判别（f264 实现决策 4）；
# fix/ 前缀同款（20261213-0935 实现决策 4/7：归属列扩 fix，信号判别与安全集合零改动）；
# 约定目录 <repo>-runs/ 与主工作区平级（f264 实现决策 5；runs 锚主工作区与
# wt_main_path 同源，从链接 worktree 调用时锚点不漂）。输出行格式：
#   [现场] <path> 分支=<b> 归属=<dev-execute|adhoc|fix|未知> 信号=<词…|（无）>
#   [悬空] <path> …（同构，prunable 计入信号）
#   [保留] <path>（<信号…>）/ [回收] <path>（动作…）（sweep）

wt_base_ref() {  # 基准分支：BASE_REF（config.sh 必在盘，缺失显式拒绝不静默缺省）
  local cfg="$SDL/config.sh"
  [ -f "$cfg" ] || die "缺 $SDL/config.sh——先运行 /setup-workspace"
  # shellcheck disable=SC1090
  . "$cfg"
  printf '%s\n' "${BASE_REF:-main}"
}

wt_runs_dir() {  # 约定现场目录 <主工作区>-runs/，与主工作区平级（锚 wt_main_path
  # 同源推导，不锚调用方 ROOT——主仓上下文行为不变，链接树调用锚点不漂）
  local main
  main="$(wt_main_path)"
  printf '%s\n' "$(dirname "$main")/$(basename "$main")-runs"
}

wt_main_path() {  # 主工作区路径（porcelain 首条；git 保证主工作区列首）
  git worktree list --porcelain | awk '/^worktree /{print substr($0,10); exit}'
}

wt_entries() {  # 链接 worktree 三列 TSV：<path><TAB><refs/heads/x 或 -><TAB><prunable 1/空>
  # 主工作区（porcelain 第一条）不输出；prunable 标记取自 git 自身判定（悬空元数据）
  git worktree list --porcelain | awk '
    /^worktree / { path=substr($0, 10); ref="-"; pru=""; next }
    /^branch /   { ref=substr($0, 8); next }
    /^detached/  { ref="-"; next }
    /^prunable/  { pru=1; next }
    /^$/         { if (path != "") { emit(); path="" }; next }
    END          { if (path != "") emit() }
    function emit() { n++; if (n > 1) printf "%s\t%s\t%s\n", path, ref, pru }
  '
}

wt_ref_name() {  # refs/heads/x → x（分支短名唯一截取点，parse-normalization 纪律）
  printf '%s\n' "${1#refs/heads/}"
}

wt_owner() {  # 归属反推：分支前缀 run/ → dev-execute、adhoc/ → adhoc、fix/ → fix，其余未知
  case "$1" in
    refs/heads/run/*)   printf 'dev-execute' ;;
    refs/heads/adhoc/*) printf 'adhoc' ;;
    refs/heads/fix/*)   printf 'fix' ;;
    *)                  printf '未知' ;;
  esac
}

wt_signals() {  # PATH REF PRUNABLE BASE RUNS → 信号词（空格分隔；空=无信号）
  # prunable 取 git 判定；未提交改动按 status --porcelain；未合并按 merge-base
  # --is-ancestor 对基准分支（detached 无分支可判，与未合并同列——不在安全集合）
  local p="$1" ref="$2" pru="$3" base="$4" runs="$5" s="" pn
  [ "$pru" = "1" ] && s="prunable"
  if [ -d "$p" ]; then
    pn="$(cd "$p" && pwd -P)" && p="$pn"   # 野位前缀比对按物理路径
    if [ -n "$(git -C "$p" status --porcelain 2>/dev/null)" ]; then
      s="${s:+$s }未提交改动"
    fi
    if [ "$ref" = "-" ] || ! git merge-base --is-ancestor "$ref" "$base" >/dev/null 2>&1; then
      s="${s:+$s }未合并提交"
    fi
  fi
  case "$p" in
    "$runs"/*) ;;                                   # 合规位
    *) s="${s:+$s }野位" ;;
  esac
  printf '%s\n' "$s"
}

wt_list() {
  local base runs main_path p ref pru sig who tag bname ms
  base="$(wt_base_ref)"
  [ -n "$base" ] || die "缺基准分支——config.sh 装载失败"
  runs="$(wt_runs_dir)"
  main_path="$(wt_main_path)"
  info "worktree 现场（约定目录 ${runs}；基准分支 ${base}）："
  while IFS=$'\t' read -r p ref pru; do
    sig="$(wt_signals "$p" "$ref" "$pru" "$base" "$runs")"
    [ -n "$sig" ] || sig="（无）"
    if [ "$ref" = "-" ]; then bname="（detached）"; else bname="$(wt_ref_name "$ref")"; fi
    tag="[现场]"; [ "$pru" = "1" ] && tag="[悬空]"
    who="$(wt_owner "$ref")"
    printf '%s %s 分支=%s 归属=%s 信号=%s\n' "$tag" "$p" "$bname" "$who" "$sig"
  done < <(wt_entries)
  ms="干净"
  [ -n "$(git -C "$main_path" status --porcelain 2>/dev/null)" ] && ms="有未提交改动"
  printf '主工作区 %s：%s\n' "$main_path" "$ms"
  return 0
}

wt_sweep() {
  local base runs p ref pru sig
  local reclaimed=0 kept=0 pruned=0
  base="$(wt_base_ref)"
  [ -n "$base" ] || die "缺基准分支——config.sh 装载失败"
  runs="$(wt_runs_dir)"
  while IFS=$'\t' read -r p ref pru; do
    if [ "$pru" = "1" ]; then pruned=$((pruned+1)); continue; fi
    sig="$(wt_signals "$p" "$ref" "$pru" "$base" "$runs")"
    case "$sig" in
      *未提交改动*|*未合并提交*)
        kept=$((kept+1))
        printf '[保留] %s（%s）\n' "$p" "$sig"
        continue
        ;;
    esac
    # 安全集合：干净且已合并（野位合规不影响判别——位置维度独立于安全维度）
    if git worktree remove "$p" 2>/dev/null; then
      reclaimed=$((reclaimed+1))
      if [ "$ref" != "-" ] && git branch -d "$(wt_ref_name "$ref")" >/dev/null 2>&1; then
        printf '[回收] %s（worktree remove；分支 %s 已删）\n' "$p" "$(wt_ref_name "$ref")"
      else
        printf '[回收] %s（worktree remove；分支删除被 git 拒绝，分支保留）\n' "$p"
      fi
    else
      kept=$((kept+1))
      printf '[保留] %s（worktree remove 失败；信号=%s）\n' "$p" "${sig:-（无）}"
    fi
  done < <(wt_entries)
  if [ "$pruned" -gt 0 ]; then
    git worktree prune
    printf '[回收] 悬空元数据 prune（%d 项）\n' "$pruned"
  fi
  if [ "$reclaimed" -eq 0 ] && [ "$kept" -eq 0 ] && [ "$pruned" -eq 0 ]; then
    info "worktree sweep：安全集合为空，零动作"
  fi
  return 0
}

cmd_worktree() {
  local action="${1:-}"
  case "$action" in
    list)  wt_list ;;
    sweep) wt_sweep ;;
    *) die "用法：check.sh worktree list|sweep（list 只读列现场；sweep 回收白名单安全集合）" ;;
  esac
}

usage() {
  cat <<'EOF'
用法：check.sh <子命令> [参数]
  phase                 全库状态总览（九类产物 + frontier）
  frontier              列出阻塞已清、可开工的工单
  claim <type> <slug> [父类型 父ID]
                        原子取号：生成 YYYYMMDD-4hex 候选号、排他创建占位、撞号重掷，
                        返回产物落盘路径（need 即建需求文件夹 docs/features/<needId>-<slug>/
                        并落 need.md 占位；规范谱系父对落需求文件夹模式表名；横切
                        adr / 独立 research / retro 落顶层横切目录 ID 名）
  ticket NNNN 或 YYYYMMDD-4hex（或票文件名 basename）
                        dev-implement 入口校验（ready/重入、阻塞已清、spec approved、多票 spec 须 reviewed 总览）
  all                   全量 lint/typecheck/test（按 .sdlc/config.sh，经 RUN_PREFIX 包裹）
  validate <file>       产物模板完整性与追溯校验（必填节/frontmatter/文件名形态/FR 追溯/依赖环/done 残留扫描）
  worktree list|sweep   worktree 现场（只读清单：路径/分支/归属/四态信号/末行主工作区）；
                        sweep 按白名单安全集合回收（悬空 prune、已合并且干净 remove+branch -d，
                        其余列出不动 exit 0）
  commit-msg <msgfile>  轻门禁：[#NNNN] / [#YYYYMMDD-4hex] 且工单 in-progress/implemented，或 [trivial]；Merge/Revert 信息头机械放行
  pre-push              重门禁：分支上 implemented 工单须被 approved 评审覆盖
  publish <file>        按 TRACKER 发布产物（local=确认在盘）
  help                  本说明
EOF
}

main() {
  [ $# -ge 1 ] || { usage; exit 2; }
  local cmd="$1"; shift
  case "$cmd" in
    phase)      cmd_phase ;;
    frontier)   cmd_frontier ;;
    claim)      cmd_claim "$@" ;;
    ticket)     cmd_ticket "$@" ;;
    all)        cmd_all ;;
  validate)   cmd_validate "$@" ;;
    worktree)   cmd_worktree "$@" ;;
  commit-msg) cmd_commit_msg "$@" ;;
    pre-push)   cmd_pre_push "$@" ;;
    publish)    cmd_publish "$@" ;;
    help|-h|--help) usage ;;
    *) usage >&2; die "未知子命令：$cmd" ;;
  esac
}

main "$@"
