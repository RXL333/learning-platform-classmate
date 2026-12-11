import { copyFile } from 'node:fs/promises'

// GitHub Pages serves these .html files at the matching extensionless paths.
await Promise.all(['assignment3', 'assignment4'].map(name => copyFile('dist/index.html', `dist/${name}.html`)))
