import { test, expect } from '@playwright/test'

test.describe('MindSpace core flow', () => {
  test('landing page renders sign-in and sign-up tabs', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByText('MindSpace', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Join Free' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Sign In' }).first()).toBeVisible()
  })

  test('sign-up tab shows anonymous username and community guidelines', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Join Free' }).click()
    await expect(page.getByPlaceholder('e.g. tranquil_fox_42')).toBeVisible()
    await expect(page.getByText('Community Guidelines')).toBeVisible()
  })
})
