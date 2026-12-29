# 万心扩展（自定义插件）

这些是本 fork 新增的本地 DSH Go 插件，不属于上游 DSH Go。它们通过 DSH 的公开插件接口工作，不改 Flutter 源码；可装在官方 DSH Go 上，也可在自有构建中预装（预装需要改 runtime 构建流程，见 docs/plugins/from-zero.md）。

| 插件 | 提供 | 说明 |
| --- | --- | --- |
| `wanxin-research` | 技能 `deep-research`、`multi-model-review`；输入框胶囊「深研」「会审」 | 深度研究流程、多模型会审流程 |
| `wanxin-selfcheck` | 技能 `self-check`；输入框胶囊「体检」 | 只读、离线的 DSH Go 环境体检与脱敏报告 |

## 安装到本机

```sh
dsh plugin --profile web add "$PWD/extensions/wanxin-research" "$PWD/extensions/wanxin-selfcheck"
# 或在 DSH Go 插件页导入对应的 .tgz
```

安装后无需重编 App；如胶囊没出现，在 App 的「引擎」页重启引擎。

## 验证

```sh
node "$DSH_HOME/skills/dsh-go-plugin/kit/bin/check.mjs" extensions/wanxin-research --load
node "$DSH_HOME/skills/dsh-go-plugin/kit/bin/check.mjs" extensions/wanxin-selfcheck --load
node extensions/wanxin-selfcheck/scripts/selfcheck.mjs
```

## 限制

- 体检不调用模型/搜索/手机操控，不读取密钥；模型/联网项列为「未检查」。
- 深度研究/多模型会审依赖模型支持技能/工具调用；没有搜索或子代理能力时会如实降级说明。
- 本目录插件代码与技能文本为 MIT；DSH Go 内核仍是 AGPL-3.0，品牌素材限制见仓库根 ASSETS.md。
