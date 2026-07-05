import { LemmaClient } from './lib/lemma-client'
import { mockLeads, mockActivities, mockPromises } from './lib/mock-data'

async function seed() {
  console.log('Seeding FollowUp AI pod with demo data...')

  for (const lead of mockLeads) {
    const { id, ...data } = lead
    try {
      await LemmaClient.createLead(data)
      console.log(`  ✓ Lead: ${lead.name}`)
    } catch (err) {
      console.error(`  ✗ Lead ${lead.name}:`, err)
    }
  }

  for (const activity of mockActivities) {
    const { id, ...data } = activity
    try {
      await LemmaClient.addActivity(data)
      console.log(`  ✓ Activity: ${activity.content.slice(0, 40)}...`)
    } catch (err) {
      console.error(`  ✗ Activity:`, err)
    }
  }

  for (const promise of mockPromises) {
    const { id, ...data } = promise
    try {
      await LemmaClient.addPromise(data)
      console.log(`  ✓ Promise: ${promise.content.slice(0, 40)}...`)
    } catch (err) {
      console.error(`  ✗ Promise:`, err)
    }
  }

  console.log('Seed complete!')
}

seed()
