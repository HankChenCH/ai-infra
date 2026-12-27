#!/usr/bin/env bash
# local tracker 适配器：docs/ 即真相源，本地流程无外发动作。
# 由 setup-workspace 安装；check.sh publish 按 config.sh 的 TRACKER 调用本文件。
set -u

cmd="${1:-}"
file="${2:-}"

case "$cmd" in
  publish)
    [ -f "$file" ] || { echo "local: 找不到产物文件 $file" >&2; exit 1; }
    # 文件名校验（spec 0017 决策 7 沿革）：与其他适配器同判——features 布局去 ID 化产物名
    # （need.md / spec-rN / design-slug 等，METHOD §4.2 模式表）、横切独立产物旧 ID 名
    # （adr / 独立调研，可带谱系前缀，永久形态）与 arch- 独立审查档名才认产物；畸形名是
    # 调用错误 exit 1，不因 TRACKER=local 而放宽
    base="$(basename "$file")"
    # 控制字符拒入先于白名单：含 [[:cntrl:]] 的名字会撕裂日志行（LF 注入面）。
    # 用 case 全串匹配而非 grep——grep 逐行处理、LF 永远只是行分隔符抓不到；不回显原名直接拒
    case "$base" in
      *[[:cntrl:]]*) echo "local: 文件名含控制字符，拒绝受理" >&2; exit 1 ;;
    esac
    printf '%s\n' "$base" | grep -qE '^(need\.md|spec-r[0-9]+\.md|design-([0-9]+-)?[a-z0-9]+(-[a-z0-9]+)*\.md|ticket-[0-9]+-[a-z0-9]+(-[a-z0-9]+)*\.md|review-[0-9]+\.md|overview-[0-9]+\.md|acceptance-r[0-9]+\.md|research-[0-9]+-[a-z0-9]+(-[a-z0-9]+)*\.md|arch-[0-9]{8}-[0-9a-f]{4}-[a-z0-9]+(-[a-z0-9]+)*\.md|((adr|research)([0-9]{4}|[0-9]{8}-[0-9a-f]{4})-[0-9]{8}-[0-9a-f]{4}|[0-9]{8}-[0-9a-f]{4}|[0-9]{4})-[a-z0-9]+(-[a-z0-9]+)*\.md)$' \
      || { echo "local: 文件名不符合产物命名（去 ID 化产物名或横切独立产物旧 ID 名）：$base" >&2; exit 1; }
    echo "local: $(basename "$file") 已在盘上（docs/ 是真相源，无需外发）"
    ;;
  *)
    echo "local: 未知子命令 ${cmd}（支持 publish <file>）" >&2
    exit 1
    ;;
esac
