#!/usr/bin/env node
// 万心体检：只读、离线的 DSH Go 环境体检脚本。
// 不读取 API Key/token/cookie，不输出凭据，不调用模型/搜索/手机操控。
// 结果打印为 Markdown；由 self-check 技能决定保存位置。
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const DSH_HOME = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
const warnings = []
const info = []

function fmtBytes(n) {
  if (!Number.isFinite(n) || n < 0) return '未知'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let value = n
  let i = 0
  while (value >= 1024 && i < units.length - 1) { value /= 1024; i += 1 }
  return value.toFixed(value >= 100 || i === 0 ? 0 : 1) + ' ' + units[i]
}
function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return null }
}
function fileInfo(file) {
  try {
    const st = fs.statSync(file)
    return { size: st.size, mtime: st.mtime }
  } catch { return null }
}
function fmtTime(date) {
  try {
    return new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', dateStyle: 'medium', timeStyle: 'medium' }).format(date)
  } catch { return date.toISOString() }
}
function run(cmd, args) {
  try {
    return execFileSync(cmd, args, { encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch { return '' }
}
function bool(value) { return value ? '已设置' : '未设置' }

const now = new Date()
const runtimeFile = '/etc/dsh-app/runtime.json'
const runtime = readJson(runtimeFile)
const enginePkg = readJson('/opt/dsh/node_modules/@deepseek-ai/dsh/package.json')
const diagDir = path.join(DSH_HOME, 'dsh-app')
const diagFile = path.join(diagDir, 'diagnostics.md')
const diagManual = path.join(diagDir, 'diagnostics-manual.md')
const profileFile = path.join(DSH_HOME, 'profiles', 'web', 'package.json')
const profile = readJson(profileFile)
const plugins = profile && profile.dependencies && typeof profile.dependencies === 'object'
  ? Object.keys(profile.dependencies) : []
const localPluginDir = path.join(DSH_HOME, 'dsh-go', 'plugins')
let localPlugins = []
try { localPlugins = fs.readdirSync(localPluginDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) } catch { }
const skillsDir = path.join(DSH_HOME, 'skills')
let skillDirs = []
try { skillDirs = fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) } catch { }

// 采集环境
const diagInfo = fileInfo(diagFile)
let appVersion = ''
let diagStamp = ''
if (diagInfo) {
  try {
    const text = fs.readFileSync(diagFile, 'utf8').slice(0, 4000)
    const m = text.match(/^- App：(.+)$/m)
    if (m) appVersion = m[1].trim().slice(0, 80)
    const t = text.match(/生成时间：([0-9:\- ]+)/)
    if (t) diagStamp = t[1].trim()
  } catch { }
}
let disk = null
try {
  const st = fs.statfsSync(fs.existsSync(DSH_HOME) ? DSH_HOME : '/')
  disk = { free: Number(st.bavail) * Number(st.bsize), total: Number(st.blocks) * Number(st.bsize) }
} catch { }
const mem = { total: os.totalmem(), free: os.freemem() }

// 提示项
if (!runtime) warnings.push('未检测到 /etc/dsh-app/runtime.json：可能不在 DSH Go 本机引擎环境里，原生插件界面和手机能力可能不可用。')
else if (!runtime.dshGoBridge) warnings.push('运行时没有 dshGoBridge 字段：本机桥接版本未知，原生插件界面可能不显示。')
if (!diagInfo) warnings.push('未找到本机诊断快照（diagnostics.md）；可在 设置 → 诊断 里生成一份。')
else {
  const ageDays = (Date.now() - diagInfo.mtime.getTime()) / 86400000
  if (ageDays > 7) warnings.push('诊断快照超过 7 天没更新（' + ageDays.toFixed(1) + ' 天前）；排查问题时建议重新生成。')
}
if (!profile) warnings.push('未读到 profile 的 package.json：插件清单检查不完整。')
if (disk && disk.free < 2 * 1024 ** 3) warnings.push('可用存储少于 2 GB（当前约 ' + fmtBytes(disk.free) + '）。')
if (mem.free < 512 * 1024 ** 2) warnings.push('可用内存少于 512 MB（当前约 ' + fmtBytes(mem.free) + '）。')
if (!/^v24\./.test(process.version)) warnings.push('引擎 Node 版本为 ' + process.version + '，DSH Go 当前要求 Node 24 系列；版本不一致时先别升级插件。')
if (!plugins.some((name) => name === 'wanxin-research') || !plugins.some((name) => name === 'wanxin-selfcheck')) {
  warnings.push('万心研究/万心体检插件未同时出现在 profile 依赖里；如果胶囊不可见，请重新安装插件。')
}

// 输出
const lines = []
lines.push('# DSH Go 体检报告')
lines.push('')
lines.push('- 时间：' + fmtTime(now))
lines.push('- 性质：只读、离线的本机环境体检；没有调用模型、搜索、手机操控或任何付费接口。')
lines.push('- 结论：' + (warnings.length ? '发现 ' + warnings.length + ' 项提示，见文末。' : '未发现明显环境问题，见下方各项。'))
lines.push('')
lines.push('## 环境')
lines.push('')
lines.push('- 主机：' + os.platform() + ' / ' + os.arch() + '，内核 ' + os.release())
lines.push('- 运行方式：' + (runtime ? 'DSH Go 本机引擎（' + (runtime.abi || 'ABI 未知') + '）' : '未识别为 DSH Go 本机引擎'))
lines.push('- App：' + (appVersion || '未能从诊断快照读到（不影响其他检查）'))
lines.push('- 引擎 Node：' + process.version + '；DSH 引擎包：' + (enginePkg && enginePkg.version ? enginePkg.version : '未读到 /opt/dsh 的 dsh 包'))
lines.push('- DSH Go 桥接：' + (runtime && runtime.dshGoBridge ? runtime.dshGoBridge : '未知') + '；内置运行时：' + (runtime && runtime.runtimeVersion ? runtime.runtimeVersion : '未知'))
lines.push('- 运行时组成：DSH ' + ((runtime && runtime.dshVersion) || '未知') + ' · Node ' + ((runtime && runtime.nodeVersion) || '未知') + ' · pnpm ' + ((runtime && runtime.pnpmVersion) || '未知') + ' · proot ' + ((runtime && runtime.prootVersion) || '未知') + ' · Ubuntu ' + ((runtime && runtime.ubuntuVersion) || '未知'))
lines.push('- DSH_HOME：' + (DSH_HOME ? DSH_HOME.replace(os.homedir(), '~') : '未知'))
lines.push('')
lines.push('## 存储与内存')
lines.push('')
if (disk) lines.push('- 存储：可用 ' + fmtBytes(disk.free) + ' / 共 ' + fmtBytes(disk.total) + '（' + (disk.free / disk.total * 100).toFixed(1) + '% 可用）')
else lines.push('- 存储：读取失败')
lines.push('- 内存：空闲约 ' + fmtBytes(mem.free) + ' / 共 ' + fmtBytes(mem.total))
lines.push('')
lines.push('## 已安装插件（' + plugins.length + ' 个）')
lines.push('')
if (plugins.length) plugins.forEach((name) => lines.push('- ' + name))
else lines.push('- 未读到插件清单')
lines.push('')
lines.push('## 本地插件目录（' + localPlugins.length + ' 个）')
lines.push('')
if (localPlugins.length) localPlugins.forEach((name) => lines.push('- ' + name))
else lines.push('- 无 / 未读到 ' + localPluginDir.replace(os.homedir(), '~'))
lines.push('')
lines.push('## 技能目录（' + skillDirs.length + ' 个）')
lines.push('')
if (skillDirs.length) lines.push('- ' + skillDirs.slice(0, 30).join('、') + (skillDirs.length > 30 ? ' 等' : ''))
else lines.push('- 未读到技能目录')
lines.push('- 注：插件自带的技能（deep-research、multi-model-review、self-check）不在这个目录里，由插件直接注册。')
lines.push('')
lines.push('## 诊断快照')
lines.push('')
lines.push('- diagnostics.md：' + (diagInfo ? fmtBytes(diagInfo.size) + '，更新于 ' + fmtTime(diagInfo.mtime) + (diagStamp ? '（报告生成时间 ' + diagStamp + '）' : '') : '未找到'))
const manualInfo = fileInfo(diagManual)
lines.push('- diagnostics-manual.md：' + (manualInfo ? fmtBytes(manualInfo.size) + '，更新于 ' + fmtTime(manualInfo.mtime) : '未找到'))
lines.push('')
lines.push('## 凭据环境变量（只看是否设置，不读值）')
lines.push('')
lines.push('- DEEPSEEK_API_KEY：' + bool(process.env.DEEPSEEK_API_KEY))
lines.push('- ZHIPU_API_KEY：' + bool(process.env.ZHIPU_API_KEY))
lines.push('- OPENAI_API_KEY：' + bool(process.env.OPENAI_API_KEY))
lines.push('- ANTHROPIC_API_KEY：' + bool(process.env.ANTHROPIC_API_KEY))
lines.push('- 说明：DSH Go 通常把凭据放在自己的凭据库/设置里，环境变量未设置不代表没有配置；本脚本不读取凭据库。')
lines.push('')
lines.push('## 未检查项（离线体检的边界）')
lines.push('')
lines.push('- 模型是否连通、Key 是否有效、余额、额度：需要发起真实模型调用，本脚本不发请求。')
lines.push('- 联网搜索/web_fetch、网页或 App 自动化、手机操控/无障碍/通知权限：涉及网络或系统权限，需要时在对话里单独实测。')
lines.push('- 平台账号登录态、更新源、官方/第三方插件安全性：本脚本只列本机插件名，不做安全审计。')
lines.push('')
lines.push('## 提示与建议')
lines.push('')
if (warnings.length) {
  warnings.forEach((w) => lines.push('- ' + w))
  lines.push('- 处理顺序：先看与本机引擎/诊断/存储相关的提示；模型与联网问题请再用真实请求验证。')
} else {
  lines.push('- 暂未发现需要处理的环境问题。')
  lines.push('- 想确认模型和搜索是否正常，可以在体检之后单独发一条真实请求测试（会消耗相应额度）。')
}
lines.push('')
lines.push('---')
lines.push('体检脚本：wanxin-selfcheck / scripts/selfcheck.mjs（只读、离线）；如需重新生成，点输入框上方「体检」或说「用 self-check 技能体检」。')

console.log(lines.join('\n'))
