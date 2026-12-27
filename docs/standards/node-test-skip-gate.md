# node-test-skip-gate.md —— node:test 前置门跳过纪律：t.skip 只标注不截断，门必须内联 return

适用：仓内全部 node:test 测试（node ≥24 直跑 .ts 形态）。

## 事实

node:test 的 `t.skip()`（实测 node v24.22.1）**只把该测试标记为 skipped，不停止测试体执行**——在 helper/门函数内部调用 skip 后，控制流回到调用方，后续代码照跑。后果信号（识别特征）：skipped 计数与 failing tests 同时出现、退出码 0 却有失败栈、离线环境白跑网络流程（安装/探测最长可达分钟级）后才失败。

## 纪律

环境前置门（node 版本 / registry / 外部工具存在性）必须写成**返回 boolean 的门函数 + 测试体内联截断**：

```ts
function assertGate(t: TestContext, profile: string): boolean {
  if (!满足前置) { t.skip("报因：……"); return false; }  // skip 只做标注
  // …硬断言照常抛错（门内失败 = fail，不是 skip）
  return true;
}

test("场景名", async (t) => {
  if (!assertGate(t, PROFILE)) return;                    // 截断在这里发生
  // …真跑段
});
```

禁止：把 skip 藏在无返回值的 helper 里且调用方无 `return`（skip 被架空）；用 try/catch 吞门失败。

## 先例与反例

- 正例：`test/e2e/skip-gate.ts`（单点门 helper `assertGate`，门返回 boolean + 各文件测试体内联 return 截断）；引用文件 `test/e2e/dsh-plugin-integration.test.ts`（门内联 return 先例）、`dsh-ts-loading.test.ts`、`dsh-mcp-e2e-integration.test.ts`、`dsh-mcp-web-e2e-integration.test.ts`、`plugin-install.test.ts`。
- 反例（已修）：`dsh-ts-loading.test.ts` 初版把 skip 封在 helper 内、调用方不截断——评审 20261115-67e2 阻断项，/tmp 新旧语义对照实证（旧形态 skip 后硬断言照跑把测试打成 fail，产出「skipped + exit 0 + 失败栈」矛盾报告）。

## 门覆盖面与守护（2026-12-19 增补，复盘 20261219-f581 采纳 S1）

适用面写「全部」不等于每个文件都有门；没有机械守护的标准只覆盖到作者记得的文件。实录：`test/e2e/plugin-install.test.ts` 没有 node 版本门，node 低于 24.9 时同一原因在另外四个 e2e 文件呈 8 条 skip 留因，在该文件呈 25 条红，被两份验收报告判成「main 预存红」放行。

1. **门清单在册**：环境前置门与承载文件在下表穷举；新增带环境前置的测试文件时同批加行。
2. **spawn 本仓 CLI 且走到插件安装路径的 e2e 文件必须调用 node 版本门**：写法仍按上节「纪律」。门函数收敛为单点 helper，不在各文件各写一份（已收敛：五文件共用 `test/e2e/skip-gate.ts` 的 `assertGate`，票 20261219-1d10 随守护测试同票落地）。
3. **清单落守护测试**：静态断言「表内每个应带门的文件都调用对应门函数」。表内文件未带门时该行标「待补门」并写明承载票号，不得静默缺行。

| 环境前置 | 现状 | 承载文件 |
|---|---|---|
| node ≥ 24.9 | 带门（`assertGate` 单点 helper） | `test/e2e/dsh-plugin-integration.test.ts`、`dsh-ts-loading.test.ts`、`dsh-mcp-e2e-integration.test.ts`、`dsh-mcp-web-e2e-integration.test.ts` |
| node ≥ 24.9 | 带门（`assertGate` 单点 helper，票 20261219-1d10 销项） | `test/e2e/plugin-install.test.ts` |
| registry 可达、包已发布、官方星座可钉 | 带门（`probeRegistryVersion` / `probePublishedVersion` / `probeConstellation`） | `dsh-plugin-integration.test.ts`、`dsh-mcp-e2e-integration.test.ts`、`dsh-mcp-web-e2e-integration.test.ts` |
| `expect` 在 PATH | 无门，缺失即红（CI 显式安装，见 `.github/workflows/regression-gate.yml` 头注） | `test/e2e/install.test.ts`、`plugin-install.test.ts` |
| git 可用（临时仓 fixture 前置） | 带门（内联门形：gitAvailable 门函数返回 boolean + t.skip 只标注 + 测试体内联 return 截断；括注先例 check-sh-engines-selfcheck.test.ts 为同名门形存量、未入册不判） | `test/unit/l4-guard-hook.test.ts` |

好 / 差对照：

- 差：node 版本守卫只在产品侧（CLI 拒装），测试侧没有门。环境不对时测试以「退出码 1」的红形态出现，读的人分不清是产品坏了还是环境不对。
- 好：测试侧同款门先于真跑段执行。环境不对时输出「`# SKIP 前置门（环境问题，非回归）：node 版本 … 低于 …，请先升级 node`」，红留给真失败。
