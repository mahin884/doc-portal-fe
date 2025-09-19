// Ensures our customized CopyPage is present after install/build.
// Safe for CI/CD and local dev. No bundler changes.

const fs = require('fs')
const path = require('path')

function main() {
  try {
    const projectRoot = process.cwd()
    const src = path.resolve(projectRoot, 'overrides', 'nextra', 'copy-page.js')
    const dst = path.resolve(projectRoot, 'node_modules', 'nextra-theme-docs', 'dist', 'components', 'copy-page.js')

    if (!fs.existsSync(src)) {
      console.warn('[patch-nextra] override not found:', src)
      return
    }
    if (!fs.existsSync(dst)) {
      console.warn('[patch-nextra] destination not found, is nextra-theme-docs installed?', dst)
      return
    }

    const srcCode = fs.readFileSync(src)
    fs.writeFileSync(dst, srcCode)
    console.log('[patch-nextra] Applied custom CopyPage to', dst)
  } catch (e) {
    console.warn('[patch-nextra] Failed to apply override:', e?.message)
  }
}

main()


