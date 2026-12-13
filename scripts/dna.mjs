#!/usr/bin/env node
import { fileURLToPath } from 'node:url'
process.env.DNA_HOME ||= fileURLToPath(new URL('../', import.meta.url))
const { run } = await import('../collector/store.mjs')
const { root } = await import('../collector/capture.mjs')
import path from 'node:path'
const [op = 'search', a, b, c] = process.argv.slice(2)
try {
  const o =
    op === 'json'
      ? JSON.parse(a)
      : op === 'export'
        ? { op, base: a, parts: JSON.parse(b || '{}'), dest: path.resolve(c || 'dna-preview') }
        : op === 'recipe'
          ? { op: 'export', plan: a, dest: path.resolve(b || 'dna-preview') }
          : op === 'pref'
            ? { op, id: a, data: JSON.parse(b) }
            : op === 'save'
              ? { op, name: a, base: b, parts: JSON.parse(c || '{}') }
              : { op, id: a, url: a, query: process.argv.slice(3).join(' '), refresh: b === '--refresh' }
  if (o.op === 'init') o.demoDir = fileURLToPath(new URL('../demo/covers/', import.meta.url))
  let result
  if (op === 'audit') {
    const { audit } = await import('./audit.mjs')
    result = await audit(a, path.resolve(b || 'dna-audit'))
  } else if (op === 'plans') result = (await run({ op: 'list' })).plans
  else if (op === 'root') result = root
  else result = await run(o)
  console.log(JSON.stringify(result, null, 2))
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
}
