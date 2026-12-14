import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const CLI_PATH = path.join(ROOT_DIR, 'dist/cli.mjs')
const pkg = JSON.parse(
  readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'),
)

function runCli(args, cwd = os.tmpdir()) {
  try {
    const stdout = execFileSync(process.execPath, [CLI_PATH, ...args], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    return { status: 0, stdout, stderr: '' }
  } catch (error) {
    return {
      status: error.status ?? 1,
      stdout: error.stdout?.toString() ?? '',
      stderr: error.stderr?.toString() ?? '',
    }
  }
}

describe('asdfjkl CLI', () => {
  it('evaluates text via --try and positional arguments from any CWD', () => {
    const gibberish = runCli(['--try', 'asdfjkl'])
    assert.equal(gibberish.status, 0)
    assert.equal(gibberish.stdout.trim(), 'Result for "asdfjkl": true')

    const english = runCli(['Hello World!'])
    assert.equal(english.status, 0)
    assert.equal(english.stdout.trim(), 'Result for "Hello World!": false')

    const leadingDash = runCli(['--', '-asdfjkl'])
    assert.equal(leadingDash.status, 0)
    assert.equal(leadingDash.stdout.trim(), 'Result for "-asdfjkl": true')
  })

  it('handles --try with an empty string instead of printing help', () => {
    const res = runCli(['--try', ''])
    assert.equal(res.status, 0)
    assert.equal(res.stdout.trim(), 'Result for "": false')
  })

  it('escapes control characters in displayed output', () => {
    const res = runCli(['--try', 'hello\x1b[31mworld'])
    assert.equal(res.status, 0)
    assert.ok(res.stdout.includes('\\u001b[31m'))
  })

  it('prints version (-V and --version) and help cleanly', () => {
    for (const flag of ['-V', '--version']) {
      const ver = runCli([flag])
      assert.equal(ver.status, 0)
      assert.equal(ver.stdout.trim(), pkg.version)
    }

    const help = runCli(['--help'])
    assert.equal(help.status, 0)
    assert.match(help.stdout, /Usage: asdfjkl/)

    const noArgs = runCli([])
    assert.equal(noArgs.status, 0)
    assert.match(noArgs.stdout, /Usage: asdfjkl/)
  })

  it('exits non-zero on unknown flags, conflicting args, or stray positionals', () => {
    assert.notEqual(runCli(['--unknown']).status, 0)
    assert.notEqual(runCli(['--try', 'foo', 'bar']).status, 0)
    assert.notEqual(runCli(['foo', 'bar']).status, 0)
  })
})
