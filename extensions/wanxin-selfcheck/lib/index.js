// 万心体检：给 DSH Go 注册 self-check 技能。
// 插件的 Node 代码只读本地状态；真正的体检由 scripts/selfcheck.mjs 完成，
// 不读取 API Key/token/cookie，不联网，不调用付费模型。
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const PLUGIN_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const PROVIDER = 'wanxin-selfcheck'

export const name = 'wanxin-selfcheck'

const SKILL = {
  name: 'self-check',
  file: 'skills/self-check.md',
  description:
    'DSH Go 体检/自检：只读检查本机环境、引擎版本、插件、技能、磁盘/内存和诊断快照，生成脱敏的 Markdown 报告；不调用模型/搜索/手机操控，不读取密钥。适用于「给 DSH Go 做个体检/自检/健康检查」这类请求。',
  whenToUse:
    '用户要求体检、自检、健康检查、看看环境/插件/磁盘是否正常，或反馈卡顿/异常需要先收集本机信息时使用。',
}

const candidate = {
  name: SKILL.name,
  description: SKILL.description,
  whenToUse: SKILL.whenToUse,
  invocation: { modelInvocable: true, userInvocable: true },
  provider: PROVIDER,
  source: 'plugin',
  rank: 600,
  resourceBase: { kind: 'directory', path: PLUGIN_DIR },
}

export function apply(ctx) {
  ctx.inject(['skills'], (ctx) => {
    ctx.skills.registerProvider(() => ({
      name: PROVIDER,
      list: () => Promise.resolve([{ ...candidate }]),
      get: (requested) => {
        if (requested.name !== SKILL.name) {
          return Promise.reject(new Error('没有这个技能：' + String(requested.name)))
        }
        let content = readFileSync(join(PLUGIN_DIR, SKILL.file), 'utf8')
        content = content.replaceAll('{{PLUGIN_DIR}}', PLUGIN_DIR)
        return Promise.resolve({ ...candidate, content })
      },
    }))
  })
}
