import { copyFile, mkdir, readdir, rm } from "node:fs/promises"
import path from "node:path"

async function collect(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)

    if (entry.isDirectory()) {
      files.push(...(await collect(fullPath)))
      continue
    }

    if (entry.name.endsWith(".html")) {
      files.push(fullPath)
    }
  }

  return files
}

const files = await collect(path.resolve("public"))
let moved = 0

for (const file of files) {
  const base = path.basename(file)
  if (base === "index.html" || base === "404.html") {
    continue
  }

  const parsed = path.parse(file)
  const targetDir = path.join(parsed.dir, parsed.name)
  const targetPath = path.join(targetDir, "index.html")

  await rm(targetDir, { recursive: true, force: true })
  await mkdir(targetDir, { recursive: true })
  await copyFile(file, targetPath)
  await rm(file, { force: true })
  moved += 1
}

console.log(`Rewrote ${moved} HTML files for pretty URLs.`)
