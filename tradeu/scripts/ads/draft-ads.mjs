#!/usr/bin/env node
// Creates Meta ads for what's currently deployed, always PAUSED.
// Nothing here can spend money: you review the drafts in Ads Manager
// and switch on the ones you want.
//
// Each ad links to https://tradeuni.app/play with UTM tags that include
// the deployed commit, so leads (Formspree) and funnel events can be
// tied back to the exact build an ad sent people to.
//
// Setup (one time): see ads/README.md. Needs .env.ads with
// META_ACCESS_TOKEN, META_AD_ACCOUNT_ID, META_PAGE_ID, META_AD_SET_ID.
//
// Usage:
//   npm run ads:draft            preview what would be created, change nothing
//   npm run ads:draft -- --create  upload images and create the paused ads

import { execSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const SITE_URL = 'https://tradeuni.app/play'
const create = process.argv.includes('--create')

function fail(message) {
  console.error(`\n${message}`)
  process.exit(1)
}

function loadEnvFile(path) {
  if (!existsSync(path)) return
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2]
  }
}

loadEnvFile(join(ROOT, '.env.ads'))
const {
  META_ACCESS_TOKEN,
  META_AD_ACCOUNT_ID,
  META_PAGE_ID,
  META_AD_SET_ID,
  // Check developers.facebook.com/docs/graph-api/changelog for the
  // current version; Meta retires each one about two years after release.
  META_GRAPH_VERSION = 'v23.0',
} = process.env

// Which build is live: the last line deploy.sh wrote.
const historyPath = join(ROOT, '.deploy-history')
const lastDeploy = existsSync(historyPath) ? readFileSync(historyPath, 'utf8').trim().split('\n').pop() : null
const deployedCommit = lastDeploy?.split(' ')[2]
const headCommit = execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim()
if (!deployedCommit) {
  fail('No deploy on record (.deploy-history is missing). Run npm run deploy first, so ads point at a live build.')
}
if (deployedCommit !== headCommit) {
  console.warn(`Note: HEAD is ${headCommit} but the live build is ${deployedCommit}. Ads will be tagged ${deployedCommit}.`)
}

const config = JSON.parse(readFileSync(join(ROOT, 'ads/ads.json'), 'utf8'))
const campaignTag = config.utmCampaign
if (!campaignTag) fail('ads/ads.json needs a "utmCampaign" value.')

function landingUrl(variant) {
  const params = new URLSearchParams({
    utm_source: 'meta',
    utm_medium: 'paid_social',
    utm_campaign: campaignTag,
    utm_content: `${variant.id}-${deployedCommit}`,
  })
  return `${SITE_URL}?${params}`
}

const drafts = config.variants.map((variant) => {
  const imagePath = join(ROOT, 'ads', variant.image)
  if (!existsSync(imagePath)) fail(`Image not found for "${variant.id}": ads/${variant.image}`)
  return {
    variant,
    imagePath,
    name: `${campaignTag} · ${variant.id} · ${deployedCommit}`,
    link: landingUrl(variant),
  }
})

console.log(`\n${drafts.length} ad(s) for live build ${deployedCommit}, all PAUSED:\n`)
for (const d of drafts) {
  console.log(`  ${d.name}`)
  console.log(`    headline: ${d.variant.headline}`)
  console.log(`    text:     ${d.variant.primaryText}`)
  console.log(`    image:    ads/${d.variant.image}`)
  console.log(`    link:     ${d.link}\n`)
}

if (!create) {
  console.log('Preview only. Run with --create to make these in Ads Manager (paused).')
  process.exit(0)
}

for (const [key, value] of Object.entries({ META_ACCESS_TOKEN, META_AD_ACCOUNT_ID, META_PAGE_ID, META_AD_SET_ID })) {
  if (!value) fail(`Missing ${key} in .env.ads (see ads/README.md).`)
}
const account = META_AD_ACCOUNT_ID.startsWith('act_') ? META_AD_ACCOUNT_ID : `act_${META_AD_ACCOUNT_ID}`
const graph = `https://graph.facebook.com/${META_GRAPH_VERSION}`

async function post(path, body) {
  body.append('access_token', META_ACCESS_TOKEN)
  const res = await fetch(`${graph}/${path}`, { method: 'POST', body })
  const json = await res.json()
  if (!res.ok || json.error) {
    fail(`Meta API error on ${path}: ${json.error?.message ?? res.statusText}`)
  }
  return json
}

function form(fields) {
  const body = new FormData()
  for (const [key, value] of Object.entries(fields)) {
    body.append(key, typeof value === 'string' ? value : JSON.stringify(value))
  }
  return body
}

for (const d of drafts) {
  const imageBody = new FormData()
  imageBody.append('filename', new Blob([readFileSync(d.imagePath)]), basename(d.imagePath))
  const uploaded = await post(`${account}/adimages`, imageBody)
  const imageHash = Object.values(uploaded.images)[0].hash

  const creative = await post(
    `${account}/adcreatives`,
    form({
      name: d.name,
      object_story_spec: {
        page_id: META_PAGE_ID,
        link_data: {
          link: d.link,
          message: d.variant.primaryText,
          name: d.variant.headline,
          image_hash: imageHash,
          call_to_action: { type: d.variant.callToAction ?? 'PLAY_GAME', value: { link: d.link } },
        },
      },
    }),
  )

  const ad = await post(
    `${account}/ads`,
    form({
      name: d.name,
      adset_id: META_AD_SET_ID,
      creative: { creative_id: creative.id },
      status: 'PAUSED',
    }),
  )
  console.log(`Created paused ad ${ad.id}: ${d.name}`)
}

console.log(`\nReview and switch them on: https://adsmanager.facebook.com/adsmanager/manage/ads?act=${account.replace('act_', '')}`)
