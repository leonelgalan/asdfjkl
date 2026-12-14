import { readFileSync } from 'node:fs'
import { Command } from 'commander'
import asdfjkl from './index.ts'

const pkg = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as {
  version: string
}

const program = new Command()

program
  .name('asdfjkl')
  .description('Determines if text contains gibberish.')
  .version(pkg.version, '-v, --version', 'Show version number')
  .argument('[text]', 'Text to evaluate')
  .option('-t, --try <text>', 'Text to evaluate')
  .action((positional: string | undefined, options: { try?: string }) => {
    if (options.try !== undefined && positional !== undefined) {
      console.error(
        'Error: pass either --try <text> or a positional argument, not both.',
      )
      process.exit(1)
    }

    const text = options.try ?? positional
    if (text === undefined) {
      program.outputHelp()
      return
    }

    const result = asdfjkl(text)
    console.log(`Result for ${JSON.stringify(text)}: ${result}`)
  })

program.parse(process.argv)
