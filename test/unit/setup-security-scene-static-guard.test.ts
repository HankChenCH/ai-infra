// setup-workspace 安全场景层静态守护（spec 20261220-65f5 round 1，票 20261220-0fbb）。
//
// 守护面（被守护文件均为无修订记录结构的普通文档，正向锚打全文；SKILL.md 按节切片钉位）：
// 1. assets 场景清单模板在盘且四段固定结构齐备（FR-2：头部覆盖声明/命中面清单/休眠类别
//    标记/过期信号条款——生成自模板画像填充，执行体不凭记忆手写）；
// 2. 模板第④段过期条款含两句（FR-5：判入休眠类别附过期提示指向重跑 + 休眠不豁免核验
//    义务、阻断判定与定级本体照旧——模板文本 grep）；
// 3. SKILL.md §0 前置校验清单覆盖骨架册与场景清单模板两项（FR-1：任一缺失即停止报告
//    安装损坏）；
// 4. SKILL.md §2 决策清单增决策 5「安全场景层」行（FR-3：默认建议生成、扫描已答的只
//    复述不重问、执行顺位在决策 3 之后）；
// 5. decisions.md 决策 5 细则在盘（FR-3 同款语义锚）；
// 6. generation.md 同名三态条文齐备（FR-4：自有册不拷骨架不生成清单报告保留 / 同名场景
//    清单不覆盖报告保留 / 两者皆无拷骨架按画像生成报告补缺/覆盖）；
// 7. generation.md 收尾报告模板含安全场景层覆盖/保留/补缺记录行（FR-3）；
// 8. scan-signals.md 安全面信号表对齐画像→场景映射规则（need A2：面级信号六面逐行 +
//    类别级信号五行逐行 + 维护仓特有面默认无信号 + 休眠判据——need A2）。
//
// 锚词来源 = spec 验收场景与实现决策字面（static-anchor-guard 纪律 7，期望值独立来源）；
// FR-5 句一钉 spec FR-5 验收场景字面的跨箭头整句（纪律 1：模板 §4 承载该箭头字面后整句
// 可落锚，不拆条件/后果两片段——碎片钉法在规则反转时仍绿的实证见纪律 1 反例）；
// generation 分支 3 锚为 spec FR-4 第三支「两者皆无」的复合态展开字面（评审 2026-12-20
// 拍板改写：骨架册缺 → 拷骨架、场景清单支独立按分支 1/2 判定）；decisions 计数行锚
// 「五个决策点全部」为正向钉（该行枚举漂移曾有实证——GLOSSARY 单边更新教训同型）。
// SKILL.md 场景点名节用节切片独占字面（纪律 2）。
// 折行策略（纪律 7）：51 锚均取不被被守护文件折行切断的短锚，比对不做去空白归一。
// 守护边界（纪律 5 披露）：受守护面 = 下列 8 测试锚组清单；未钉面（改动不受本测试拦截，
// 靠评审与反向审计批次守护）= SKILL.md §3 生成表行、decisions.md 决策 5 问法模板与规则
// 细目行、模板 §2/§3 槽位与示例行字面、generation.md 场景清单生成纪律两行、scan-signals
// 信号表信号描述细节列。
// 红证义务（纪律 5）：逐锚删除跑红 + 恢复全绿的反向审计在票 Progress 留证。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (rel: string): string => fs.readFileSync(path.join(packageRoot, rel), 'utf8');
const exists = (rel: string): boolean => fs.existsSync(path.join(packageRoot, rel));

/** 按标题行切出 SKILL.md 的某节（自 `## <标题>` 行起、至下一个 `## ` 标题前）。
 * 节标题缺失即抛错——读取面不可信不让它静默退化成全文（blueprintSpecText 同法）。 */
function skillSection(full: string, titlePrefix: string): string {
  const lines = full.split('\n');
  const start = lines.findIndex((line) => line.startsWith(`## ${titlePrefix}`));
  if (start === -1) {
    throw new Error(`SKILL.md 找不到节标题「## ${titlePrefix}」，节切片读取面不可信`);
  }
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i].startsWith('## ')) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join('\n');
}

function assertAnchored(text: string, label: string, needles: string[]): void {
  for (const needle of needles) {
    assert.ok(text.includes(needle), `${label} 应含锚词「${needle}」`);
  }
}

const templateRel = path.join('skills', 'setup-workspace', 'assets', 'standards', 'security-review-scene.md');
const skillRel = path.join('skills', 'setup-workspace', 'SKILL.md');
const decisionsRel = path.join('skills', 'setup-workspace', 'references', 'decisions.md');
const generationRel = path.join('skills', 'setup-workspace', 'references', 'generation.md');
const scanSignalsRel = path.join('skills', 'setup-workspace', 'references', 'scan-signals.md');

test('assets 场景清单模板在盘且四段固定结构齐备：头部覆盖声明/命中面清单/休眠类别标记/过期信号条款（FR-2）', () => {
  assert.ok(exists(templateRel), `场景清单模板不在盘：${templateRel}（场景清单生成自 assets 内模板画像填充，缺失即分发缺口）`);
  const template = read(templateRel);
  assertAnchored(template, '场景清单模板', [
    // ① 头部覆盖声明（spec 实现决策①字面）
    '## 1. 覆盖声明',
    '兜底判据句之上显式覆盖生效',
    '不重写判定形态',
    '八面八类、坏味道形态、核验义务、定级两级本体、两段式程序仍以骨架册为准',
    // ② 命中面清单（逐面一行 + 证据信号 + 示例行）
    '## 2. 命中面清单',
    '逐面一行，每行附证据信号',
    'workflow 面：.github/workflows/ 在盘',
    // ③ 休眠类别标记（逐类附休眠依据 + 存疑不标休眠）
    '## 3. 休眠类别标记',
    '该类全部适用面无正面信号',
    '存疑类别（信号缺失但不可判定面不存在）不标休眠',
    // ④ 过期信号条款（节标题在盘，两句由 FR-5 测试专钉）
    '## 4. 过期信号条款',
  ]);
});

test('场景清单模板过期条款含两句：判入休眠类别附过期提示指向重跑 + 休眠不豁免核验义务本体照旧（FR-5）', () => {
  const template = read(templateRel);
  assertAnchored(template, '模板第④段过期条款', [
    // 句一单锚钉 spec FR-5 验收场景字面跨箭头整句（模板 §4 承载该字面——
    // 条件「finding 判入休眠类别」与后果「附过期提示并指向重跑」不得拆片段）
    'finding 判入休眠类别 → 该 finding 附场景清单过期提示并指向重跑 setup-workspace',
    // 句二：休眠不豁免核验义务、阻断判定与定级本体照旧（完整规则句，无箭头不涉碎片钉法）
    '休眠不豁免核验义务，阻断判定与定级本体照旧',
  ]);
});

test('SKILL.md §0 前置校验清单覆盖骨架册与场景清单模板两项：任一缺失即停止报告安装损坏（FR-1）', () => {
  const precheck = skillSection(read(skillRel), '0. 前置校验');
  assertAnchored(precheck, 'SKILL.md §0 前置校验', [
    '骨架册 security-review.md',
    '场景清单模板 security-review-scene.md',
    // 独占字面：「停止报告安装损坏」同节既有行已有（一般 assets 校验），钉本行独有的
    // 「任一缺失」前缀句，防删本行停止语义后同句遮蔽假绿
    '任一缺失 → 停止报告安装损坏',
  ]);
});

test('SKILL.md §2 决策清单增决策 5「安全场景层」行：默认建议生成、已答只复述、顺位在决策 3 之后（FR-3）', () => {
  const decisions = skillSection(read(skillRel), '2. 决策点');
  assertAnchored(decisions, 'SKILL.md §2 决策清单', [
    '5. **安全场景层**',
    '默认建议生成',
    '只复述三态结论不重问',
    '决策 3 之后',
  ]);
});

test('decisions.md 决策 5 细则在盘：问法带默认建议生成 + 扫描已答只复述三态结论不重问 + 顺位在决策 3 之后（FR-3）', () => {
  const decisions = read(decisionsRel);
  assertAnchored(decisions, 'decisions.md', [
    // 头部计数行（枚举漂移曾有实证，正向钉）
    '五个决策点全部',
    '## 决策 5：安全场景层',
    '默认建议 = 生成',
    '不重问，只复述三态结论',
    '执行顺位在决策 3 之后',
  ]);
});

test('generation.md 同名三态条文齐备：自有册保留不生成清单 / 同名场景清单不覆盖 / 皆无拷骨架按画像生成（FR-4）', () => {
  const generation = read(generationRel);
  assertAnchored(generation, 'generation.md 安全场景层节', [
    // 三支各钉跨箭头整句（报告话术在句内）；分支 3 为 spec FR-4 第三支「两者皆无」的
    // 复合态展开字面（骨架册缺拷骨架、场景清单支独立按分支 1/2 判定，评审拍板改写）
    '已有自有安全标准册（docs/standards/security-review.md）→ 不拷骨架、不生成场景清单，收尾报告「保留：项目自有安全标准册优先」',
    '已有同名场景清单（docs/standards/security-review-scene.md）→ 不覆盖，收尾报告「保留」',
    '骨架册缺 → 拷骨架（场景清单支独立按分支 1/2 判定），收尾报告「补缺/覆盖」',
    // 生成纪律：模板为唯一来源 + 休眠依据与存疑不标休眠
    'assets/standards/security-review-scene.md',
    '该类全部适用面无正面信号',
    '存疑类别不标休眠',
  ]);
});

test('generation.md 收尾报告模板含安全场景层覆盖/保留/补缺记录行（FR-3）', () => {
  const generation = read(generationRel);
  assertAnchored(generation, 'generation.md 收尾报告模板', [
    '- 安全场景层（决策 5）：<',
  ]);
});

test('scan-signals.md 安全面信号表：面级信号逐面对齐映射规则 + 类别级信号 + 维护仓特有面默认无信号 + 休眠判据（need A2）', () => {
  const scan = read(scanSignalsRel);
  assertAnchored(scan, 'scan-signals.md', [
    // 面级信号逐面行锚（六面各至少一锚，锚 = 该行信号描述核心字面）
    '## 7. 安全面信号',
    'workflow 触发器·权限·钉版',
    '.github/workflows/、.gitlab-ci.yml',
    'shell 脚本在盘（*.sh、scripts/ 下脚本）',
    '同 bash 命令构造面',
    '源码含文件路径写/删/拼接代码面',
    '包 manifest 含发布配置',
    '按项目语言栈判对应发布面',
    'AGENTS.md、CLAUDE.md、skills/',
    // 维护仓特有面默认无信号
    '插件双份同步、锁文件与 tracker map 产物',
    '默认无正面信号，不入命中面清单',
    // 类别级信号逐行锚（五行全覆盖）
    '命令构造/路径信号（上表面级信号命中即①可达）',
    '鉴权/服务框架依赖或 auth 代码目录',
    'crypto/tls/jwt 类依赖',
    'workflow/发布配置信号（上表面级信号命中即⑤⑥可达）',
    '日志库依赖或输出打点',
    // 休眠判据（正面证据制：存疑不标休眠）
    '该类全部适用面无任何正面信号',
    '存疑（信号缺失但不可判定面不存在）不标休眠',
    '任一疑似信号在 → 保持可达',
  ]);
});
