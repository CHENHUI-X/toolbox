---
name: x-post
description: >
  读取 X/Twitter 单条帖子全文：正文、作者、时间、互动数据、媒体、引用帖、展开后的链接。
  Use when 用户贴出 x.com / twitter.com 的帖子链接，或说"读一下这条推文 / 看看这条 X 帖子 /
  这条 tweet 说了什么 / read this tweet / fetch this X post"。
  走 FxTwitter 主接口 + vxTwitter 备接口，无需登录；不用于搜推文、看时间线、看回复串。
---

# 读取 X / Twitter 单条帖子（xpost）

用户给出一条 X 帖子链接（或帖子 ID）时，运行 `xpost`（`~/.local/bin/xpost`，已在 PATH）：

```bash
xpost '<x.com 链接>'                # 一行 JSON 输出
xpost <帖子ID>                      # 只给 ID 也行
xpost '<链接>' --pretty             # 缩进输出，方便人看
xpost '<链接>' --backend vx         # 只用某个后端：auto(默认) | fx | vx
xpost '<链接>' --raw                # 在 items[0].raw 附带上游原始 JSON
```

链接可带任意查询参数（`?a=...&s=46`），也支持 `twitter.com`、`mobile.x.com`、`/i/web/status/<id>`、`<用户名>/status/<id>`、`xpost <用户名> <ID>`。

## 输出

输出一个 JSON 对象，结构与 Agent Reach 一致：`{schema_version, ok, channel:"twitter", action:"post", backend, items, meta, error}`。

- `ok: true`：正文在 `items[0]`：
  - `text`：完整正文（FxTwitter 已把 t.co 展开为真实 URL）
  - `links`：展开后的链接列表；`hashtags`：话题标签
  - `author` / `author_username` / `published_at`(UTC ISO) / `url` / `id` / `lang`
  - `stats`：`likes / retweets / replies / quotes / bookmarks / views`
  - `media` 与 `media_urls`、`quote`（引用帖摘要）、`poll`、`article`、`community_note`、`replying_to`
  - `backend` 是实际命中的接口：`fxtwitter`（主）或 `vxtwitter`（备）
- `ok: false`：看 `error.code` 与 `error.hint`：
  - `NOT_FOUND`：帖子不存在、已删或账号受保护
  - `BAD_INPUT`：链接/ID 不是 X 帖子
  - `RATE_LIMITED`：接口限流，稍后再试
  - `TIMEOUT` / `UPSTREAM_BROKEN`：网络或两个接口都失败，可稍后重试一次
- `meta.attempts` 记录依次尝试了哪些接口。
- 若 `meta.warning` 出现（或 `items[0].text_possibly_truncated: true`），说明命中的是 vxTwitter 备路，vxTwitter 对长帖只返回约 400 字——回答时要明确告诉用户正文可能被截断，建议稍后用 FxTwitter 重试拿全文。

## 底层接口（公开、只读、无需登录）

按顺序尝试，主路失败（超时/5xx/网络错误/限流）自动切备路：

1. FxTwitter：`https://api.fxtwitter.com/<用户名>/status/<帖子ID>`（用户名未知用 `i`；也支持 `/status/<ID>`）
2. vxTwitter：`https://api.vxtwitter.com/<用户名>/status/<帖子ID>`

`xpost` 不在或想直接验证接口时用 curl：

```bash
curl -sS 'https://api.fxtwitter.com/<用户名>/status/<帖子ID>'
curl -sS 'https://api.vxtwitter.com/<用户名>/status/<帖子ID>'
```

FxTwitter 响应 `{"code":200,"message":"OK","tweet":{...}}`（404 时 `code:404, tweet:null`）；vxTwitter 直接返回推文对象（`tweetID/text/user_screen_name/date_epoch/likes/...`，失败时返回 200 HTML 页面）。

自托管实例：设置环境变量 `XPOST_FXTWITTER_BASE` / `XPOST_VXTWITTER_BASE` 指向自己的 FxEmbed / BetterTwitFix 实例即可。

## 注意

- 即使 `agent-reach` skill 也匹配 X 链接，**单条帖子优先用 `xpost`**：无需登录，返回全文、展开后的真实链接、互动数据、媒体和引用帖。`agent-reach read <x 链接>` 会走网页通道（jina）也能拿到正文，但链接仍是 `t.co` 短链，且没有互动数据/引用帖等结构化字段，可作应急兜底。
- 回复串 / 搜推文 / 用户时间线不在 `xpost` 范围内：走 Agent Reach 的 twitter 渠道（experimental，需登录，先 `agent-reach add twitter`）。
- 只读公开内容，不代登录、不发帖。
