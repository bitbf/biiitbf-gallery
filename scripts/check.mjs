// Run with node scripts/check.mjs. No network connection or npm install needed.
import {createHash} from 'node:crypto'
import {existsSync, readFileSync, statSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = name => {
  const file = resolve(root, name)
  if (!file.startsWith(root)) throw Error('路径超出网站目录')
  return readFileSync(file)
}
const errors = []
const checkFile = name => {
  try {
    const file = resolve(root,name)
    if (!file.startsWith(root) || !statSync(file).isFile()) throw Error('无效文件')
  } catch { errors.push('文件缺失或不可读  ' + name) }
}

// Treat the site data as JSON. No need to run browser scripts.
const source = read('src/content.js').toString('utf8')
const site = JSON.parse(source.slice(source.indexOf('{'), source.lastIndexOf('}')+1))
const photos = new Set([site.portrait])
for (const section of Object.values(site)) {
  if (section?.image) photos.add(section.image)
}
const slugs = new Set()
for (const item of site.projects) {
  if (!item.slug || slugs.has(item.slug)) errors.push('作品路径缺失或重复  ' + item.title)
  slugs.add(item.slug)
  photos.add(item.image)
  for (const filename of item.plates) if (filename) photos.add(filename)
}
for (const filename of photos) checkFile('assets/images/' + filename)
for (const filename of ['index.html','src/app.js','src/style.css','assets/index.html']) checkFile(filename)
for (const [,file] of read('index.html').toString('utf8').matchAll(/<script\b[^>]*src="([^"]+)"/g)) checkFile(file)
const packed = read('src/vendor/folds.js').toString('utf8')
const folds = JSON.parse(packed.slice(packed.indexOf('{'),packed.lastIndexOf('}')+1))
if (!folds.history.some(item => item.type === 'mouse') ||
    !folds.history.some(item => item.type === 'blinds') ||
    !folds.history.some(item => item.data?.texture?.src?.startsWith('data:image/png;base64,'))) {
  errors.push('封面鼠标动效缺少场景数据或内嵌纹理')
}
for (const [,name] of read('src/style.css').toString('utf8').matchAll(/\.\.\/(assets\/fonts\/[\w.-]+)/g)) checkFile(name)
for (const [,name] of read('assets/index.html').toString('utf8').matchAll(/'([\w.-]+\.(?:jpg|png|webp|svg))'/g)) checkFile('assets/images/' + name)
console.log(`可编辑版 · ${slugs.size} 个系列，页面引用 ${photos.size} 张不同的图片`)

if (existsSync(resolve(root, 'original/manifest.json'))) {
  const entries = Object.values(JSON.parse(read('original/manifest.json')))
  for (const info of entries) {
    try {
      const bytes = read(info.path)
      const digest = createHash('sha256').update(bytes).digest('hex')
      if (bytes.length !== info.bytes || digest !== info.sha256) errors.push('内容有变化  ' + info.path)
    } catch { errors.push('无法读取  ' + info.path) }
  }
  console.log(`原站归档 · 已比对 ${entries.length} 项文件的字节数和 SHA-256`)
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else {
  console.log('检查通过')
}
