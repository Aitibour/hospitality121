import fs from 'node:fs'
import { test } from 'node:test'
import assert from 'node:assert/strict'

test('auto publisher verifies generated content before committing', () => {
  const source = fs.readFileSync('scripts/lib/publish.mjs', 'utf8')
  const verifyIndex = source.indexOf('verifyGeneratedContent()')
  const commitIndex = source.indexOf("run('git', ['commit'")

  assert.notEqual(verifyIndex, -1)
  assert.notEqual(commitIndex, -1)
  assert.ok(verifyIndex < commitIndex)
  assert.match(source, /run\('npm', \['run', 'content:audit:strict'\]\)/)
  assert.match(source, /run\('npm', \['test'\]\)/)
  assert.match(source, /run\('npm', \['run', 'build'\]\)/)
})

test('blog articles publish to main only after checks, while generated news stays on review branches', () => {
  const source = fs.readFileSync('scripts/lib/publish.mjs', 'utf8')
  assert.match(source, /run\('git', \['push', 'origin', 'HEAD:main'\]\)/)
  assert.match(source, /if \(scope === 'news'\) run\('git', \['switch', '-c', reviewBranch\]\)/)
  assert.match(source, /run\('git', \['push', '-u', 'origin', reviewBranch\]\)/)
  const pipeline = fs.readFileSync('scripts/auto-blog.mjs', 'utf8')
  assert.match(pipeline, /reviewBlogSourceSupport\(candidate, post\)/)
  assert.match(pipeline, /autoApprove: true/)
})
