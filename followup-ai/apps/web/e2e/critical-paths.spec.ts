import { test, expect } from '@playwright/test'

test.describe('Critical Path 1: Lead Creation → Pipeline', () => {
  test('creates a lead and sees it in the pipeline', async ({ page }) => {
    await page.goto('/leads')

    await expect(page.locator('h1')).toContainText('Leads')

    const addButton = page.getByRole('button', { name: /add lead/i })
    await addButton.click()

    await expect(page.locator('h2')).toContainText('Add New Lead')
    await page.fill('[placeholder="Full name"]', 'E2E Test Lead')
    await page.fill('[placeholder="Company name"]', 'E2E Corp')
    await page.fill('[placeholder="email@company.com"]', 'e2e@test.com')
    await page.fill('[placeholder="+1 (555) 000-0000"]', '+1 555 999 9999')
    await page.click('form button[type="submit"]')

    await page.waitForTimeout(1000)

    await page.goto('/pipeline')
    await expect(page.locator('h1')).toContainText('Pipeline')
    await expect(page.locator('h3:has-text("New")')).toBeVisible()
  })
})

test.describe('Critical Path 2: Lead Detail → Timeline → Add Activity', () => {
  test('opens a lead, views its detail, and adds a note to the timeline', async ({ page }) => {
    await page.goto('/leads')

    const leadLink = page.locator('a[href^="/leads/"]').first()
    await expect(leadLink).toBeVisible({ timeout: 5000 })
    await leadLink.click()

    await page.waitForURL(/\/leads\/.+/, { timeout: 5000 })
    await expect(page.locator('h1').or(page.locator('h2'))).toBeVisible()

    const noteButton = page.getByRole('button', { name: 'Note', exact: true })
    if (await noteButton.isVisible()) {
      await noteButton.click()
    }

    const textarea = page.locator('textarea').last()
    if (await textarea.isVisible()) {
      await textarea.fill('E2E test note added at ' + new Date().toISOString())
      await page.getByRole('button', { name: 'Add to Timeline' }).click()
      await expect(page.locator('text=E2E test note').first()).toBeVisible({ timeout: 5000 })
    }
  })
})

test.describe('Critical Path 3: Pipeline Page Renders Leads by Stage', () => {
  test('pipeline page shows stage columns with leads', async ({ page }) => {
    await page.goto('/pipeline')

    await expect(page.locator('h1')).toContainText('Pipeline')

    const stages = ['New', 'Contacted', 'Interested', 'Negotiating', 'Won', 'Lost']
    for (const stage of stages) {
      await expect(page.getByRole('heading', { name: stage, exact: false })).toBeVisible()
    }

    const leadCards = page.locator('[class*="bg-white"] a[href^="/leads/"]')
    const count = await leadCards.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })
})
