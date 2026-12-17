---
name: paper-analyzer
description: "将学术论文写成可分享的深度 HTML 解读时使用。仅问术语、摘要或某个公式时不触发。"
---

# 论文深度解读

以可读到的原文、图表和实验为依据，写清问题、方法、证据、局限和复现状态。缺全文时说明范围，不冒称通读。复现、实现细节或源码对照相关时核对作者仓库与版本，能在线核对就无需克隆。明确区分作者发布、未发布、第三方实现和未核实。

按用户指定的风格输出。未指定且会影响交付时询问一次并给出建议，已有明确受众或风格时沿用。保留学术型作为未获选择时的默认值。
- 故事型、学术型和精炼型分别使用 styles/storytelling.md、styles/academic.md、styles/concise.md，并只读取 styles/delivery.md 中对应风格的标准、HTML 模板和检查项。
- 公式或源码相关时参考 styles/with-formulas.md 或 styles/with-code.md。生成工具见 scripts/generate_html.py。
- 核对 HTML 可打开、引用和实验数字可追溯、所选风格的图表及公式可用。原文缺材料时说明缺口，不虚构引用或凑数。
