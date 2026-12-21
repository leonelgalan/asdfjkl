import { readFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { parseArgs } from 'node:util'
import asdfjkl, { averageTransitionProbability } from './index.ts'

const pkg = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as {
  version: string
}

const HELP = `Usage: asdfjkl [options] [text]

Determines if text contains gibberish.

Arguments:
  text                Text to evaluate

Options:
  -V, --version       output the version number
  -t, --try <text>    Text to evaluate
  --json              Output JSON objects ({ text, gibberish, score })
  --stdin             Read lines from stdin and evaluate each line
  --exit-code         Exit with status 1 if any input is gibberish
  -h, --help          display help for command`

let parsed: ReturnType<typeof parseArgs>
try {
  parsed = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    strict: true,
    options: {
      try: { type: 'string', short: 't' },
      version: { type: 'boolean', short: 'V' },
      help: { type: 'boolean', short: 'h' },
      json: { type: 'boolean' },
      stdin: { type: 'boolean' },
      'exit-code': { type: 'boolean' },
    },
  })
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`Error: ${message}`)
  process.exit(1)
}

const values = parsed.values as {
  try?: string
  version?: boolean
  help?: boolean
  json?: boolean
  stdin?: boolean
  'exit-code'?: boolean
}
const { positionals } = parsed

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
const useStdin = values.stdin === true
const inputModes = Number(hasTryFlag) + Number(hasPositional) + Number(useStdin)

if (inputModes > 1) {
  console.error(
    'Error: pass only one of --try <text>, a positional argument, or --stdin.',
  )
  process.exit(1)
}

if (positionals.length > 1) {
  console.error(
    'Error: expected a single text argument (wrap multi-word text in quotes).',
  )
  process.exit(1)
}

if (inputModes === 0) {
  console.log(HELP)
  process.exit(0)
}

process.stdout.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EPIPE') process.exit()
  throw error
})

function evaluateAndPrint(text: string): boolean {
  const gibberish = asdfjkl(text)
  if (values.json) {
    const score = averageTransitionProbability(text)
    console.log(JSON.stringify({ text, gibberish, score }))
  } else {
    console.log(`Result for ${JSON.stringify(text)}: ${gibberish}`)
  }
  return gibberish
}

async function main(): Promise<void> {
  let anyGibberish = false

  if (useStdin) {
    const rl = createInterface({
      input: process.stdin,
      crlfDelay: Number.POSITIVE_INFINITY,
    })
    for await (const line of rl) {
      if (evaluateAndPrint(line)) {
        anyGibberish = true
      }
    }
  } else {
    const text = values.try ?? positionals[0]
    if (text !== undefined && evaluateAndPrint(text)) {
      anyGibberish = true
    }
  }

  if (values['exit-code'] && anyGibberish) {
    process.exitCode = 1
  }
}

await main()
