# skill-reference-mounting

参考技能挂载的落点纪律。来源：spec 20261107-2f42 运行评审 20261107-36a7 阻断 1——仅写 frontmatter description 的挂载在执行链路不可达（实测 Skill 工具装载返回不含 frontmatter，执行者看不到那句话）；spec 20261219-51cc 起收敛为正文单落点——description 只写职责句 + 触发句（docs/standards/skill-description.md），不再承载挂载语。

## 规则

1. **挂载 = 正文装载行 + 引用矩阵登记**：凡「A 技能要在 B 技能会话内加载参考 C」，成文落点只有两处——B 正文装载上下文/纪律节写装载动作行（形如「……时用 Skill 工具装载 C」，照 design-ui ref-writing 装载行先例；装载后执行者可见可达）+ 蓝图 §7.2 引用矩阵登记（见规则 2）。description 不写挂载语：它是技能元数据，只写职责句 + 触发句，挂载语义归正文。
2. **蓝图 §7.2 引用矩阵同批登记**：装载关系落 docs/sdlc-skills-blueprint.md §7.2 矩阵行，作为全库装载关系的成文单点；家族枚举值新增时按 dual-copy-assets #5 全库枚举点 grep 同批改（README 参考层、docs/concepts.md 内部参考条目）。

## 反例

只改 description 追加「加载 ref-C」、正文零装载行——装载后指令不可达，挂载意图落空；description 不是挂载落点（只写职责句 + 触发句），缺正文装载行即挂载失效。
