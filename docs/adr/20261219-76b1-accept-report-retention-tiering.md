---
id: 20261219-76b1
status: accepted
created: 2026-12-19
---
# 20261219-76b1: 验收报告升格验收留存档，清扫不再删除，替代 ADR 0002 的 acceptance 归置裁决

acceptance（验收报告）移出过程档、升格**验收留存档**：该 spec 名下全部验收报告在收口后留盘——本次报告、重验环前轮 rejected 报告、历史轮报告均留存，新旧互引不悬空；收口清扫面随之收窄为 tickets / overviews / reviews。过程中归置照旧：自创建起被 `.gitignore` 排除、不进任何提交（盘上存在、门禁照常）；tracker 投影照旧（经 spec 名义归属定位链挂聚合单评论）。本 ADR 替代 [ADR 0002](0002-process-tier-gitignore-distill.md) 中 acceptance 属过程档的归置裁决；其 gitignore 化、蒸馏清扫机制与"蒸馏折回 + 清扫删除 + spec 置 done 合为恰一个 `[trivial]` 原子提交"的收口形态照旧沿用。

## 背景（动机）

ADR 0002 把 acceptance 归过程档后，验收通过收口序列把该 spec 名下验收报告一并从盘上删除，两处失去证据：① dev-accept 的 fulfilled 门停点要问"残余风险接不接受、need 置不置 fulfilled"，此刻恰需复审验收报告原文（逐场景结果、假设验证、残余风险全文），报告已被序列前一步清扫删除；② 闭单后排查"为什么当初验收过了还出问题"时无处复盘——是漏跑了哪条验收场景，还是验收条件本身没写错。蒸馏只把残余风险折回 need「假设与风险」节，场景级核销证据不折回；rejected 与重验 passed 的报告互相引用，删任一份证据链即悬空。前提变化：验收报告是全流程唯一逐场景核销记录，其证据价值越过终态（与知识档判据"价值越过终态仍被回读"同构），而其过程性（不进 git、不稀释历史）与证据价值并不绑定——归置可以只改清扫面，不动 gitignore 化。

## 后果

- 显式代价：docs/acceptance/ 随闭单持续累积、盘上只增不减——untracked 文件不稀释 git 历史；不设归档 / 索引策略，膨胀再议（显式接受，spec 20261219-5832 非目标）。
- 沿用重申：ADR 0002 的过程档 gitignore 化（tickets / overviews / reviews 照旧不进提交）、蒸馏清扫机制（先蒸馏后清扫、与 spec 置 done 原子完成）、恰一个 `[trivial]` 原子收口提交全部照旧；改动仅两处——清扫面收窄（acceptance 移出）、validate 残留扫描口径同步（不再计验收报告）。
- 存量不追溯：历史 done spec 名下验收报告已被既往清扫删除（TRACKER=local 段 git 无痕），不回填；留存自本裁决生效起的收口起算。
- 不设"done spec 必须有验收报告在盘"强制门禁——会拦全部存量 done spec。
