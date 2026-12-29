// 万心研究：给 DSH Go 注册两个技能（深度研究、多模型会审）。
// 插件代码只跑在 DSH 引擎里；不读取密钥、不联网、不执行副作用。
// 技能内容放在 skills/*.md，由 get() 按需读取。
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const PLUGIN_DIR = join(dirname(fileURLToPath(import.meta.url)), '..')
const PROVIDER = 'wanxin-research'

export const name = 'wanxin-research'

const SKILLS = [
  {
    name: 'deep-research',
    file: 'skills/deep-research.md',
    description:
      '深度研究：先拆研究问题与检索方向，再用 web_search/web_fetch（或当前可用的搜索工具）多轮查证，必要时用子代理并行，最后输出带来源、区分事实与不确定性的研究报告。适用于「深度研究/调研一下/帮我查清楚」这类请求。',
    whenToUse:
      '用户要求深度研究、系统调研、查清一个话题并给出有来源的结论时使用；普通的一句话问答不需要。',
  },
  {
    name: 'multi-model-review',
    file: 'skills/multi-model-review.md',
    description:
      '多模型会审：先查看可用子代理模型，再让多个不同模型或不同角色分别回答同一问题，由主代理汇总共识、分歧、依据强弱与置信度。适用于重要方案选型、代码/文案评审、需要多视角交叉验证的问题。',
    whenToUse:
      '用户要求多模型会审、对比不同模型观点、交叉验证一个重要判断时使用；简单问题不要用。',
  },
]

const candidates = SKILLS.map((skill) => ({
  name: skill.name,
  description: skill.description,
  whenToUse: skill.whenToUse,
  invocation: { modelInvocable: true, userInvocable: true },
  provider: PROVIDER,
  source: 'plugin',
  rank: 600,
  resourceBase: { kind: 'directory', path: PLUGIN_DIR },
}))

export function apply(ctx) {
  ctx.inject(['skills'], (ctx) => {
    ctx.skills.registerProvider(() => ({
      name: PROVIDER,
      list: () => Promise.resolve(candidates.map((candidate) => ({ ...candidate }))),
      get: (candidate) => {
        const skill = SKILLS.find((item) => item.name === candidate.name)
        if (!skill) return Promise.reject(new Error('没有这个技能：' + String(candidate.name)))
        let content = readFileSync(join(PLUGIN_DIR, skill.file), 'utf8')
        content = content.replaceAll('{{PLUGIN_DIR}}', PLUGIN_DIR)
        const summary = candidates.find((item) => item.name === skill.name)
        return Promise.resolve({ ...summary, content })
      },
    }))
  })
}
