import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { germanyFiles, prescriptionCases } from './germany.mjs'

const { version } = JSON.parse(readFileSync('../package.json', 'utf8'))
mkdirSync('generated', { recursive: true })
mkdirSync('public/downloads', { recursive: true })
writeFileSync('content/docs/germany/hmv-cases.mdx', prescriptionCases())
const files = germanyFiles(version, (review) => {
  writeFileSync('generated/review.json', JSON.stringify(review, null, 2) + '\n')
})
for (const [file, contents] of Object.entries(files)) writeFileSync('public/downloads/' + file, contents)
