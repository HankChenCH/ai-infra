#!/usr/bin/env bash
# 依赖方向机械门——基线规则③精确化口径（docs/standards/architecture.md 规则③）的 grep 可判定表达式。
# spec 20261206-091d / 票 20261206-badb 判据①落支；蓝图 §11.29 机械门判定行承载。
# 扫描面 = test/ 全树（unit + e2e；规则③条款面 = 测试对 kernel 模块的纪律）。
# 三违规形态（条款原文见基线规则③）：
#   形态1 绕入口路径 import：测试对 src/kernel 的 import 行未指向模块入口文件。
#         kernel 为扁平模块，入口唯一形态 = src/kernel/<name>.ts（子目录 / 非入口文件即违规）。
#   形态2 消费非导出符号：import 行命名的符号未出现在该 kernel 模块的 export 声明中
#         （含 import type；namespace 导入 = 公共面整体放行；default 导入须有 export default）。
#   形态3 直拷内部实现（不经 import 行）：kernel 模块私有实现声明（非导出 function/const/let/class，
#         顶层）的符号名经词边界命中测试文件、且其实现体行（去首尾空白后 ≥20 字符）逐字出现在
#         同一测试文件——名称 + 体行双条件，排除类型/interface 镜像（外部格式 fixture 契约非实现）。
# 例外：agents 插件模块动态 URL import（蓝图已载）——本门只读 kernel import 行，天然不触及。
# 用法：dep-gate.sh [目标树根]（缺省 = 本仓根；供门禁与拒绝形态单测复用同一判定）。
# 输出：绿 = 扫描摘要 + 退出 0；红 = 逐条「文件:行 形态N（条款）：详情」+ 汇总 + 退出 1。
# 门红输出含文件与违反条款（机械门纪律：门红 = 依赖违规清单）。
# bash 3.2 兼容：无 declare -A、变量展开全花括号（docs/standards/bash-multibyte-bracing.md）。
set -u

ROOT="${1:-}"
if [ -z "${ROOT}" ]; then
  ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" \
    || { echo "✗ dep-gate：无法定位仓库根（不在 git 仓库且未传目标树）" >&2; exit 2; }
fi
TEST_TREE="${ROOT}/test"
[ -d "${TEST_TREE}" ] || { echo "✗ dep-gate：目标树无 test/ 目录：${ROOT}" >&2; exit 2; }

WORK="$(mktemp "${TMPDIR:-/tmp}/dep-gate.XXXXXX")" || { echo "✗ dep-gate：mktemp 失败，无法创建工作文件" >&2; exit 2; }
trap 'rc=$?; rm -f "${WORK}" "${WORK}.imports" "${WORK}.bodies" "${WORK}.names" "${WORK}.cands"; exit ${rc}' EXIT
: > "${WORK}.imports"

# ---- 第一步：抽取 test 树全部静态 import 语句（含多行），TSV：
#      文件 <TAB> 起始行 <TAB> 模块说明符 <TAB> kind(named|default|ns|side) <TAB> 命名符号
# 语句边界 = 从行首 import 起、缓冲至出现首个引号串（模块说明符；本仓不用 import 断言属性）。
# 引号处理走 index/substr 字符串定位（awk 程序内不写字面引号，规避嵌套转义）。
find "${TEST_TREE}" -type f -name '*.ts' | LC_ALL=C sort | while IFS= read -r f; do
  awk -v file="${f}" -v SQ="'" -v DQ='"' '
    function emit(   spec, q1, q2, qt, p, r, clause, names, kind, dflt) {
      spec = ""
      q1 = index(buf, SQ); q2 = index(buf, DQ)
      if (q1 > 0 || q2 > 0) {
        if (q1 == 0 || (q2 > 0 && q2 < q1)) { qt = DQ; p = q2 } else { qt = SQ; p = q1 }
        r = index(substr(buf, p + 1), qt)
        if (r > 0) spec = substr(buf, p + 1, r - 1)
      }
      kind = "side"; names = ""; dflt = ""
      if (buf ~ / from /) {
        clause = buf
        sub("from[[:space:]]*[" SQ DQ "].*$", "", clause)
        if (index(clause, "{") > 0) {
          kind = "named"
          names = clause
          sub("^[^{]*[{]", "", names)
          sub("[}].*$", "", names)
          gsub(/[ \t]+/, " ", names)
        } else if (index(clause, "*") > 0) {
          kind = "ns"
        } else {
          kind = "default"
          dflt = clause
          sub("^.*import([[:space:]]+type)?[[:space:]]*", "", dflt)
          gsub(/[ \t]+$/, "", dflt)
        }
      }
      printf "%s\t%d\t%s\t%s\t%s\n", file, start, spec, kind, (kind == "named" ? names : dflt)
    }
    {
      if (inimp == 0) {
        if ($0 ~ /^[ \t]*import([ \t(]|$)/) {
          inimp = 1; buf = $0; start = NR
          if (index(buf, SQ) > 0 || index(buf, DQ) > 0) { emit(); inimp = 0; buf = "" }
        }
      } else {
        buf = buf " " $0
        if (index(buf, SQ) > 0 || index(buf, DQ) > 0) { emit(); inimp = 0; buf = "" }
      }
    }
    END { if (inimp == 1) emit() }
  ' "${f}" >> "${WORK}.imports"
done

# ---- 第二步：逐条 import 判形态 1/2；kernel 模块集合随命中累积。
viol=0; c1=0; c2=0; c3=0
stmts=0
mods=""
while IFS=$'\t' read -r f start spec kind names; do
  case "${spec}" in
    *src/kernel/*) ;;            # kernel 面——进入判定
    *) continue ;;
  esac
  stmts=$((stmts + 1))
  rest="${spec#*src/kernel/}"
  entry=""
  case "${rest}" in
    */*) : ;;                    # src/kernel/ 之后仍有子路径 → 非入口形态
    *.ts) entry="${ROOT}/src/kernel/${rest}" ;;
    *) : ;;                      # 非入口形态（无 .ts 尾）
  esac
  if [ -z "${entry}" ] || [ ! -f "${entry}" ]; then
    c1=$((c1 + 1)); viol=$((viol + 1))
    printf '✗ %s:%d 形态1（绕入口路径 import）：`%s` ——规则③：import 行须指向模块入口文件 src/kernel/<name>.ts（kernel 扁平模块）\n' "${f#"${ROOT}"/}" "${start}" "${spec}"
    continue
  fi
  mod="${rest%.ts}"
  case "${mods}" in
    *"|"${mod}"|"*) ;;
    *) mods="${mods}|${mod}|" ;;
  esac
  # 形态2：ns = 公共面整体放行；side = 无符号消费；named/default = 逐符号核对 export 声明
  if [ "${kind}" = "named" ] || [ "${kind}" = "default" ]; then
    expo="$(awk '
      /^export[ \t]+default([ \t]|$)/ { print "__default__" }
      /^export[ \t]+(async[ \t]+)?(const|let|var|function|class|interface|type|enum)[ \t]+[A-Za-z_$]/ {
        line = $0
        sub(/^export[ \t]+/, "", line)
        sub(/^async[ \t]+/, "", line)
        sub(/^(const|let|var|function|class|interface|type|enum)[ \t]+/, "", line)
        sub(/[^A-Za-z0-9_$].*$/, "", line)
        print line
      }
      /^export[ \t]+\{/ { inlist = 1 }
      inlist {
        l = $0
        gsub(/^export[ \t]+\{/, "", l)
        gsub(/[ \t]*\}.*$/, "", l)
        n = split(l, parts, ",")
        for (i = 1; i <= n; i++) {
          p = parts[i]
          gsub(/^[ \t]+|[ \t]+$/, "", p)
          gsub(/^type[ \t]+/, "", p)
          gsub(/[ \t]+as[ \t]+.*$/, "", p)
          if (p != "") print p
        }
        if ($0 ~ /\}/) inlist = 0
      }
    ' "${entry}")"
    if [ "${kind}" = "default" ]; then
      if ! printf '%s\n' "${expo}" | grep -qx "__default__"; then
        c2=$((c2 + 1)); viol=$((viol + 1))
        printf '✗ %s:%d 形态2（消费非导出符号）：default 导入 `%s` 而 %s 无 export default ——规则③：仅消费模块 export 声明符号\n' "${f#"${ROOT}"/}" "${start}" "${names}" "${rest}"
      fi
    else
      oldifs="${IFS}"
      IFS=","
      # shellcheck disable=SC2086
      set -- ${names}
      IFS="${oldifs}"
      for item in "$@"; do
        sym="${item}"
        sym="${sym#"${sym%%[! ]*}"}"    # 去前导空格（POSIX trim 惯语，bash 3.2 兼容）
        sym="${sym%"${sym##*[! ]}"}"    # 去尾随空格
        case "${sym}" in
          type\ *) sym="${sym#type }" ;;
        esac
        case "${sym}" in
          *\ as\ *) sym="${sym%% as *}" ;;
        esac
        [ -n "${sym}" ] || continue
        if ! printf '%s\n' "${expo}" | grep -qx -- "${sym}"; then
          c2=$((c2 + 1)); viol=$((viol + 1))
          printf '✗ %s:%d 形态2（消费非导出符号）：`%s` 不在 %s 的 export 声明中 ——规则③：仅消费模块 export 声明符号（import 模块私有内部即违规）\n' "${f#"${ROOT}"/}" "${start}" "${sym}" "${rest}"
        fi
      done
    fi
  fi
done < "${WORK}.imports"

# ---- 第三步：形态 3——kernel 私有实现声明（非导出 function/const/let/class，顶层）的
# 名称 + 实现体行逐字直拷进测试文件（不经 import 行）。类型/interface 排除（外部格式镜像
# 的 fixture 契约无实现体，不属「直拷实现」）。记录形态：符号名 <TAB> 体行（去首尾空白、≥20 字符）。
: > "${WORK}.bodies"
for k in "${ROOT}"/src/kernel/*.ts; do
  [ -f "${k}" ] || continue
  awk '
    {
      if (depth > 0) {
        line = $0
        gsub(/^[ \t]+|[ \t]+$/, "", line)
        if (length(line) >= 20) print name "\t" line
        depth += gsub(/\{/, "{", $0)
        depth -= gsub(/\}/, "}", $0)
        if (depth < 0) depth = 0
        next
      }
      if ($0 ~ /^(async[ \t]+)?(function|const|let|class)[ \t]+[A-Za-z_$]/) {
        l = $0
        sub(/^async[ \t]+/, "", l)
        sub(/^(function|const|let|class)[ \t]+/, "", l)
        sub(/[^A-Za-z0-9_$].*$/, "", l)
        name = l
        line = $0
        gsub(/^[ \t]+|[ \t]+$/, "", line)
        if (length(line) >= 20) print name "\t" line
        depth = gsub(/\{/, "{", $0)
        depth -= gsub(/\}/, "}", $0)
        if (depth < 0) depth = 0
      }
    }
  ' "${k}" >> "${WORK}.bodies"
done

cut -f1 "${WORK}.bodies" | sort -u > "${WORK}.names"
: > "${WORK}.cands"
nsym=0
while IFS= read -r name; do
  [ -n "${name}" ] || continue
  nsym=$((nsym + 1))
  grep -rlnw --include='*.ts' -e "${name}" "${TEST_TREE}" \
    | while IFS= read -r cand; do printf '%s\t%s\n' "${name}" "${cand}"; done >> "${WORK}.cands"
done < "${WORK}.names"
while IFS=$'\t' read -r name cand; do
  while IFS=$'\t' read -r bname bline; do
    [ "${bname}" = "${name}" ] || continue
    hit="$(grep -nF -- "${bline}" "${cand}" | head -n 1)"
    if [ -n "${hit}" ]; then
      c3=$((c3 + 1)); viol=$((viol + 1))
      printf '✗ %s:%d 形态3（直拷内部实现）：kernel 私有实现 `%s` 的实现体行不经 import 行逐字出现于测试 ——规则③：直拷内部实现同样违规\n' "${cand#"${ROOT}"/}" "${hit%%:*}" "${name}"
      break
    fi
  done < "${WORK}.bodies"
done < "${WORK}.cands"

# ---- 汇总：红 = 违规清单 + 退出 1；绿 = 扫描摘要 + 退出 0。
nmods=0
[ -n "${mods}" ] && nmods=$(printf '%s' "${mods}" | tr -cd '|' | wc -c | tr -d ' ')
nmods=$((nmods / 2))
if [ "${viol}" -gt 0 ]; then
  printf '✗ 依赖方向机械门：%d 处违规（形态1×%d 形态2×%d 形态3×%d；kernel 面 import 语句 %d 条、kernel 模块 %d 个、私有实现符号 %d 个）——按条款修复后重跑\n' \
    "${viol}" "${c1}" "${c2}" "${c3}" "${stmts}" "${nmods}" "${nsym}"
  exit 1
fi
printf '✓ 依赖方向机械门：零违规（kernel 面 import 语句 %d 条 / kernel 模块 %d 个 / 私有实现符号 %d 个——规则③精确化口径全量放行）\n' \
  "${stmts}" "${nmods}" "${nsym}"
exit 0
