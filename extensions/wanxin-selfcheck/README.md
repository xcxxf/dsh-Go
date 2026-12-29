# 万心体检（wanxin-selfcheck）

给 DSH Go 增加一个只读、离线的环境体检技能，不需要重编 App。

- **self-check 技能**：运行 `scripts/selfcheck.mjs`，检查本机引擎、App 版本、插件、技能目录、存储/内存、诊断快照和凭据环境变量是否设置（只看是否设置，不读值），生成脱敏 Markdown 报告。
- **不检查**：模型连通性/Key/余额、联网搜索、网页或手机自动化、手机权限、平台登录态、插件安全审计；这些需要联网或额外授权，报告里会列为「未检查」。
- **不改动**：不写系统设置、不装/卸插件、不读取或输出密钥、不调用付费接口。

## 安装

```sh
dsh plugin --profile web add "$DSH_HOME/dsh-go/plugins/wanxin-selfcheck"
```

## 怎么用

- 输入框上方会出现「体检」胶囊，点一下会把提示词放进输入框，再发送。
- 或直接说「用 self-check 技能给 DSH Go 做一次体检」。
- 报告默认保存到工作区 `reports/dsh-go-selfcheck-<时间>.md`。

## 验证

```sh
node scripts/selfcheck.mjs
node "$DSH_HOME/skills/dsh-go-plugin/kit/bin/check.mjs" . --load
```

## 许可

本插件代码与技能文本由本项目（万心）编写，采用 MIT 许可；只调用 DSH Go / DeepSeek Harness 的公开能力，不复制 DSH Go 源码或品牌素材。
