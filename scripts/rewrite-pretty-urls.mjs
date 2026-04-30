import { copyFile, mkdir, readdir, rm } from "node:fs/promises"
import path from "node:path"

const publicDir = path.resolve("public")
const skipFiles = new Set(["index.html", "404.html"])

async function collectHtmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await collectHtmlFiles(fullPath)))
      continue
    }

    if (!entry.name.endsWith(".html")) {
      continue
    }

    files.push(fullPath)
  }

  return files
}

const htmlFiles = await collectHtmlFiles(publicDir)
let movedCount = 0

for (const file of htmlFiles) {
  const basename = path.basename(file)
  if (skipFiles.has(basename)) {
    continue
  }

  if (basename === "index.html") {
    continue
  }

  const parsed = path.parse(file)
  const targetDir = path.join(parsed.dir, parsed.name)
  const targetPath = path.join(targetDir, "index.html")

  await rm(targetDir, { recursive: true, force: true })
  await mkdir(targetDir, { recursive: true })
  await copyFile(file, targetPath)
  await rm(file, { force: true })
  movedCount += 1
}

console.log(`Rewrote ${movedCount} HTML files for pretty URLs.`)
