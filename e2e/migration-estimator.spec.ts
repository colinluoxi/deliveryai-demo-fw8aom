import { test, expect } from '@playwright/test'

test.describe('存储迁移窗口估算器', () => {
  test('MIGR-001: 1 TiB、100 MiB/s、100% → 10485.76 秒', async ({ page }) => {
    await page.goto('/#/migrator')
    await page.getByLabel(/待迁移容量|Capacity/).fill('1')
    // 默认单位为 TiB，无需切换
    await page.getByLabel(/链路速度|Link Speed/).fill('100')
    await page.getByLabel(/有效利用率|Effective Utilization/).fill('100')

    await expect(page.getByText('10485.76')).toBeVisible()
  })

  test('MIGR-002: 1 TiB、100 MiB/s、80% → 13107.20 秒', async ({ page }) => {
    await page.goto('/#/migrator')
    await page.getByLabel(/待迁移容量|Capacity/).fill('1')
    await page.getByLabel(/链路速度|Link Speed/).fill('100')
    await page.getByLabel(/有效利用率|Effective Utilization/).fill('80')

    await expect(page.getByText('13107.20')).toBeVisible()
  })

  test('MIGR-003: 1024 GiB、100 MiB/s、80% → 13107.20 秒', async ({ page }) => {
    await page.goto('/#/migrator')
    await page.getByLabel(/待迁移容量|Capacity/).fill('1024')
    // 切换单位为 GiB
    await page.getByRole('button', { name: 'GiB' }).click()
    await page.getByLabel(/链路速度|Link Speed/).fill('100')
    await page.getByLabel(/有效利用率|Effective Utilization/).fill('80')

    await expect(page.getByText('13107.20')).toBeVisible()
  })

  test('MIGR-004: 0 GiB、100 MiB/s、80% → 0.00 秒', async ({ page }) => {
    await page.goto('/#/migrator')
    await page.getByLabel(/待迁移容量|Capacity/).fill('0')
    await page.getByRole('button', { name: 'GiB' }).click()
    await page.getByLabel(/链路速度|Link Speed/).fill('100')
    await page.getByLabel(/有效利用率|Effective Utilization/).fill('80')

    await expect(page.getByText('0.00')).toBeVisible()
  })

  test('MIGR-005: 速度为 0 → 显示错误提示', async ({ page }) => {
    await page.goto('/#/migrator')
    await page.getByLabel(/待迁移容量|Capacity/).fill('1')
    await page.getByLabel(/链路速度|Link Speed/).fill('0')
    await page.getByLabel(/有效利用率|Effective Utilization/).fill('80')

    // 速度错误提示可见
    await expect(page.getByText(/必须大于 0|must be greater than 0/)).toBeVisible()
    // 不显示计算结果
    await expect(page.getByText('10485.76')).not.toBeVisible()
  })

  test('MIGR-006: 利用率为 0% → 显示错误提示', async ({ page }) => {
    await page.goto('/#/migrator')
    await page.getByLabel(/待迁移容量|Capacity/).fill('1')
    await page.getByLabel(/链路速度|Link Speed/).fill('100')
    await page.getByLabel(/有效利用率|Effective Utilization/).fill('0')

    await expect(page.getByText(/0-100%|between 0-100%/)).toBeVisible()
    await expect(page.getByText('10485.76')).not.toBeVisible()
  })

  test('MIGR-007: 利用率为 120% → 显示错误提示', async ({ page }) => {
    await page.goto('/#/migrator')
    await page.getByLabel(/待迁移容量|Capacity/).fill('1')
    await page.getByLabel(/链路速度|Link Speed/).fill('100')
    await page.getByLabel(/有效利用率|Effective Utilization/).fill('120')

    await expect(page.getByText(/0-100%|between 0-100%/)).toBeVisible()
    await expect(page.getByText('10485.76')).not.toBeVisible()
  })

  test('MIGR-008: 深链接直达 #/migrator', async ({ page }) => {
    await page.goto('/#/migrator')
    await expect(page).toHaveURL(/#\/migrator$/)
    // 页面标题可见
    await expect(page.getByText('存储迁移窗口估算器').first()).toBeVisible()
  })

  test('MIGR-009: 免责声明可见', async ({ page }) => {
    await page.goto('/#/migrator')
    await expect(page.getByText(/恒定有效吞吐假设|constant effective throughput/)).toBeVisible()
    await expect(page.getByText(/浏览器本地完成|locally in the browser/)).toBeVisible()
  })

  test('MIGR-010: 返回首页', async ({ page }) => {
    await page.goto('/#/migrator')
    await page.getByRole('button', { name: /返回首页|Back to Home/ }).click()
    await expect(page).toHaveURL(/#\/home$/)
  })
})
