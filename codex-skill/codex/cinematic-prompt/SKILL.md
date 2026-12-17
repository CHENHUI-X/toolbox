---
name: cinematic-prompt
description: "为影视、短视频或生成式视频写剧本、分镜或镜头提示词时使用。普通脚本、模型提示词或代码任务不触发。"
metadata:
  version: 2.0.0
---

# 影视提示词

用户只要提示词或一节内容时，仅交付该部分，不生成图片或视频。沿用已定角色、参考素材、时长、画幅与平台。待补素材用占位符。主题明确时合理补齐非关键细节，只问影响成品的缺口。

完整方案默认 60–90 秒，单段不超过 15 秒。完整方案的章节、引用块、角色与场景细节、分镜对应关系和文件命名见 instructions/full-project.md。

创作约束查 instructions/core.md，角色或场景图提示查 instructions/image-prompt.md，分镜结构查 instructions/templates.md。按实际需要选择下列参考。

- `references/movie-styles.md` — 300+ 电影风格词库
- `references/storyboard-prompts.md` — 分镜画面词库（镜头/动作/情绪/环境/时间）
- `references/camera-language.md` — 运镜/景别/转场速查
- `references/script-principles.md` — 剧本构思原则
- `references/art-design.md` — 美术设计原则
- `references/sound-design.md` — 声音设计/平台适配
