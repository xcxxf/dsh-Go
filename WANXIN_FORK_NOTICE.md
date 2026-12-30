# 万心（Wanxin）— DSH Go fork 说明

本仓库是 [ccch1mneyyy/dsh-go](https://github.com/ccch1mneyyy/dsh-go) 的修改版，用于构建「万心」Android 测试包。

- 上游：https://github.com/ccch1mneyyy/dsh-go （AGPL-3.0）
- 本 fork：https://github.com/xcxxf/dsh-Go ，分支 `main`
- 修改：新增/预装 `wanxin-research`、`wanxin-selfcheck` 两个本地插件；修复上游构建漂移（proot 5.1.107.106、仓库内 proot COPYING）；应用 ID 改为 `com.siyuan.wanxin`，名称/图标/主要界面文案改为「万心」；关闭应用内上游更新检查；签名构建通过 GitHub Actions secrets 注入。
- 许可：AGPL-3.0。修改版源码随仓库公开；分发 APK 时须同时提供对应源码与 AGPL 许可文本。
- 品牌素材：上游 DSH Go 的鲸鱼/Deepy/鲸娘/小粉鱼等品牌素材已删除；桌宠、活动指示器、启动/图标/品牌标使用万心原创黑金鱼。当前 `4.0.0-wanxin.x` 仅用于内部测试，不对外发布。
- 上游作者与社区：ccch1mneyyy 及 DSH Go 贡献者；DeepSeek Harness 引擎版权归其作者所有。

## 2026-12-30 全量品牌重塑（4.0.0-wanxin.2）
- 视觉：默认深色曜黑 + 曜金（#050505/#0B0B0D、#D9A441/#F0C766、#F5F0E6）；启动/欢迎/品牌标/桌面图标/聊天活动指示器/桌宠全部换成万心原创黑金鱼；旧 DSH Go 鲸鱼、Deepy、鲸娘、粉鱼素材删除。
- 功能：伙伴小屋、鲸屿、社区/论坛/创意工坊、GitHub 星标提示、DSH Go 插件市场、官方渠道个人社交链接永久隐藏/移除；保留核心聊天、引擎、手机操控、文件、终端、酒馆、本地插件与技能（技能与插件岛资产保留）。
- 服务：已禁用托管对话链接（`go.chimneys.ai/c`）、匿名使用统计上报（`go.chimneys.ai/api/usage`）、DSH Go 插件市场与社区索引、创意工坊、应用内更新检查；不调用 DSH Go 的插件市场/工坊/社区/鲸屿/伙伴小屋接口。分享码的静态落地页仍沿用 `go.chimneys.ai/share/` 与 `dshgo://share` 兼容地址，需部署自有落地页后替换。
- 法律：保留 AGPL-3.0、`LICENSE`、`THIRD_PARTY_NOTICES.md` 与上游/fork 来源署名；应用内「关于」只链接 fork 仓库。
