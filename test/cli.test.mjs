import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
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

function runCli(args, { cwd = os.tmpdir(), input } = {}) {
  try {
    const stdout = execFileSync(process.execPath, [CLI_PATH, ...args], {
      cwd,
      input,
      encoding: 'utf8',
      stdio: [input !== undefined ? 'pipe' : 'ignore', 'pipe', 'pipe'],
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
    assert.notEqual(runCli(['--stdin', 'foo']).status, 0)
    assert.notEqual(runCli(['--stdin', '--try', 'foo']).status, 0)
  })

  it('supports --json output with text, gibberish, and score', () => {
    const res = runCli(['--json', 'asdfjkl'])
    assert.equal(res.status, 0)
    const parsed = JSON.parse(res.stdout.trim())
    assert.equal(parsed.text, 'asdfjkl')
    assert.equal(parsed.gibberish, true)
    assert.equal(typeof parsed.score, 'number')
    assert.equal(Number.isFinite(parsed.score), true)
  })

  it('supports --exit-code (exits 1 on gibberish, 0 on valid English)', () => {
    const bad = runCli(['--exit-code', 'asdfjkl'])
    assert.equal(bad.status, 1)
    assert.equal(bad.stdout.trim(), 'Result for "asdfjkl": true')

    const good = runCli(['--exit-code', 'Hello World!'])
    assert.equal(good.status, 0)
    assert.equal(good.stdout.trim(), 'Result for "Hello World!": false')
  })

  it('supports --stdin line-by-line, combining with --json and --exit-code', () => {
    const plain = runCli(['--stdin'], { input: 'Hello World!\nasdfjkl\n' })
    assert.equal(plain.status, 0)
    assert.deepEqual(plain.stdout.trim().split('\n'), [
      'Result for "Hello World!": false',
      'Result for "asdfjkl": true',
    ])

    const jsonExit = runCli(['--stdin', '--json', '--exit-code'], {
      input: 'Hello World!\nasdfjkl\n',
    })
    assert.equal(jsonExit.status, 1)
    const rows = jsonExit.stdout
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line))
    assert.equal(rows.length, 2)
    assert.equal(rows[0].text, 'Hello World!')
    assert.equal(rows[0].gibberish, false)
    assert.equal(rows[1].text, 'asdfjkl')
    assert.equal(rows[1].gibberish, true)

    const allGood = runCli(['--stdin', '--exit-code'], {
      input: 'Hello World!\nThe quick brown fox\n',
    })
    assert.equal(allGood.status, 0)

    const empty = runCli(['--stdin', '--exit-code'], { input: '' })
    assert.equal(empty.status, 0)
    assert.equal(empty.stdout, '')
  })

  it('exits quietly when stdout is closed early (EPIPE)', async () => {
    const child = spawn(process.execPath, [CLI_PATH, '--stdin'], {
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    let stderr = ''
    child.stderr.on('data', (chunk) => {
      stderr += chunk
    })
    child.stdout.once('data', () => child.stdout.destroy())
    child.stdin.on('error', () => {})
    child.stdin.end('Hello World!\n'.repeat(200_000))

    const status = await new Promise((resolve) => child.on('close', resolve))
    assert.equal(stderr, '')
    assert.equal(status, 0)
  })
})
