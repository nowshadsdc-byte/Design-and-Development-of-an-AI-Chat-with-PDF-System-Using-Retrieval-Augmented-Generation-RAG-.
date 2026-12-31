import { test, expect } from '@playwright/test'

const BASE = process.env.E2E_BASE_URL || 'http://localhost:3000'

test.describe('Frontend', () => {
  test('home page renders the RAG landing content', async ({ page }) => {
    await page.goto(BASE)
    await expect(page.locator('h1').first()).toContainText('Chat-with-PDF System')
    await expect(page.locator('#team')).toBeVisible()
    await expect(page.locator('#how-it-works')).toBeVisible()
    await expect(page.locator('#tech-stack')).toBeVisible()
  })

  test('about page renders the proposal', async ({ page }) => {
    await page.goto(`${BASE}/about`)
    await expect(page.locator('h1').first()).toContainText('Retrieval-Augmented Generation')
    await expect(page.getByText('Table 6. Budget summary')).toBeVisible()
  })

  test('chat redirects anonymous users to login', async ({ page }) => {
    await page.goto(`${BASE}/chat`)
    await expect(page).toHaveURL(/\/login/)
  })

  test('register → chat → logout', async ({ page }) => {
    const email = `e2e-${Date.now()}@example.com`
    await page.goto(`${BASE}/register`)
    await page.fill('#name', 'E2E Tester')
    await page.fill('#email', email)
    await page.fill('#password', 'password123')
    await page.fill('#confirm-password', 'password123')
    await page.getByRole('button', { name: 'Create Account' }).click()
    await expect(page).toHaveURL(/\/chat/)
    await expect(page.getByText('Ask anything about your PDF')).toBeVisible()

    await page.getByRole('button', { name: 'Logout' }).click()
    await expect(page).toHaveURL(new RegExp(`${BASE}/?$`))
  })
})
