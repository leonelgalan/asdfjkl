#!/usr/bin/env node

import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import asdfjkl from './index.mjs'

const pkg = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
)

const HELP = `Usage: asdfjkl [options] [text]

Determines if text contains gibberish.

Options:
  -t, --try <text>  Text to evaluate
  -v, --version     Show version number
  -h, --help        Show help`

let parsed
try {
  parsed = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    options: {
      try: { type: 'string', short: 't' },
      version: { type: 'boolean', short: 'v' },
      help: { type: 'boolean', short: 'h' },
    },
  })
} catch (error) {
  console.error(`Error: ${error.message}`)
  console.error(HELP)
  process.exit(1)
}

const { values, positionals } = parsed

if (values.help) {
  console.log(HELP)
  process.exit(0)
}

if (values.version) {
  console.log(pkg.version)
  process.exit(0)
}

const hasTryFlag = values.try !== undefined
const hasPositional = positionals.length > 0

if (hasTryFlag && hasPositional) {
  console.error(
    'Error: pass either --try <text> or a positional argument, not both.',
  )
  process.exit(1)
}

if (!hasTryFlag && !hasPositional) {
  console.log(HELP)
  process.exit(0)
}

if (positionals.length > 1) {
  console.error(
    'Error: expected a single text argument (wrap multi-word text in quotes).',
  )
  process.exit(1)
}

const text = hasTryFlag ? values.try : positionals[0]
const result = asdfjkl(text)
console.log(`Result for ${JSON.stringify(text)}: ${result}`)
