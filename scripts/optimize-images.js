import { readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const IMAGE_ROOT = fileURLToPath(new URL('../public/images/', import.meta.url))
const MIN_BYTES = 150 * 1024
const SOURCE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.tif', '.tiff', '.bmp'])

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await walk(fullPath))
    else if (entry.isFile()) files.push(fullPath)
  }
  return files
}

export async function optimizeImages() {
  const files = await walk(IMAGE_ROOT)
  const oversized = []
  for (const source of files) {
    if (!SOURCE_EXTENSIONS.has(path.extname(source).toLowerCase())) continue
    const sourceStats = await stat(source)
    if (sourceStats.size <= MIN_BYTES) continue
    oversized.push(source)
  }

  for (const source of oversized) {
    const destination = path.join(path.dirname(source), `${path.parse(source).name}.webp`)
    try {
      await stat(destination)
      console.info(`Skipped existing WebP: ${path.relative(IMAGE_ROOT, destination)}`)
      continue
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
    await sharp(source).webp({ quality: 82 }).toFile(destination)
    console.info(`Created ${path.relative(IMAGE_ROOT, destination)} from ${path.relative(IMAGE_ROOT, source)}`)
  }

  if (!oversized.length) console.info('No source images larger than 150 KB were found.')
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await optimizeImages()
}
