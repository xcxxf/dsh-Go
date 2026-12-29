# 万心研究（wanxin-research）

给 DSH Go 增加两个技能，不需要重编 App：

- **deep-research（深度研究）**：拆检索方向 → 多轮 `web_search` / `web_fetch` → 交叉验证与日期判断 → 带来源的研究报告，可保存到工作区。
- **multi-model-review（多模型会审）**：用 `list_subagent_models` 查看可用模型，再让 2–3 个不同模型/角色通过 `subagent` 分别回答，主代理汇总共识、分歧、依据与置信度。

## 安装（Android 本机引擎）

插件目录放在 `$DSH_HOME/dsh-go/plugins/wanxin-research/`（即本目录），然后：

```sh
dsh plugin --profile web add "$DSH_HOME/dsh-go/plugins/wanxin-research"
```

也可以在 DSH Go 的插件页用本地 `.tgz` 导入（需要 `npm pack` 生成，`package.json` 已声明 `dsh.bundle`）。

## 怎么用

- 输入框上方会出现「深研」「会审」两个胶囊；点一下会把提示词放进输入框，不会自动发送；补上主题再发。
- 也可以直接说「用 deep-research 技能，深度研究一下……」「用 multi-model-review 技能会审一下……」。
- 技能由当前模型按需加载；需要模型支持技能/工具调用。

## 验证

```sh
node "$DSH_HOME/skills/dsh-go-plugin/kit/bin/check.mjs" . --load
```

## 限制

- 深度研究会消耗搜索/模型额度；没有搜索工具或未配置搜索时，技能要求如实说明，不会编造来源。
- 多模型会审依赖 DSH Go 的子代理与模型发现能力；没有时降级为单模型多角色，并在结果里说明，不会假装调用了多个模型。
- 技能是提示词 + 工作流程，不读取密钥、不联网、不改系统。

## 许可

本插件代码与技能文本由本项目（万心）编写，采用 MIT 许可；它只调用 DSH Go / DeepSeek Harness 的公开能力，不复制 DSH Go 源码或品牌素材。
