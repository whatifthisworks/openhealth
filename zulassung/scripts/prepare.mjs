import { kvdtFiles } from './kvdt.mjs'
import { workingFiles, dossier } from './akte.mjs'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { germanyFiles, prescriptionCases } from './germany.mjs'

const { version } = JSON.parse(readFileSync('../package.json', 'utf8'))
mkdirSync('generated', { recursive: true })
mkdirSync('public/downloads', { recursive: true })
writeFileSync('content/docs/germany/hmv-cases.mdx', prescriptionCases())
writeFileSync('generated/akte.json', JSON.stringify(dossier(), null, 2) + '\n')
const files = germanyFiles(version, (review) => {
  writeFileSync('generated/review.json', JSON.stringify(review, null, 2) + '\n')
})
for (const [file, contents] of Object.entries({ ...files, ...workingFiles(), ...kvdtFiles() })) writeFileSync('public/downloads/' + file, contents)
