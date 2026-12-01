import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deploymentSiteId } from '../lib/deployment-target.mjs'

test('migration selects the configured Netlify project instead of the existing project', () => {
  assert.equal(deploymentSiteId({ NETLIFY_SITE_ID: ' 11111111-2222-3333-4444-555555555555 ' }), '11111111-2222-3333-4444-555555555555')
})

test('an invalid migration target fails instead of falling back to the old project', () => {
  for (const NETLIFY_SITE_ID of ['one-dream-immigration', 'https://example.netlify.app', '   ']) {
    assert.throws(() => deploymentSiteId({ NETLIFY_SITE_ID }), /Netlify Project ID/)
  }
})

test('cloud publication defaults to the linked Hospitality121 project', () => {
  assert.equal(deploymentSiteId({}), '7b971775-1cad-43b5-9172-701405749ba8')
})
