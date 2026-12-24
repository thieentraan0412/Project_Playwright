import { test, expect } from '@playwright/test';
import { ROUTES } from '../../../utils/routes';

test.describe('Đăng nhập và đăng xuất', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(ROUTES.login);
  });

  test('đăng nhập thành công với tài khoản Admin', { tag: '@smoke' }, async ({ page }) => {
    await page.getByPlaceholder('Username').fill('Admin');
    await page.getByPlaceholder('Password').fill('admin123');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/dashboard\/index/);
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  });

  test('sai mật khẩu hiện thông báo "Invalid credentials"', { tag: '@smoke' }, async ({ page }) => {
    await page.getByPlaceholder('Username').fill('Admin');
    await page.getByPlaceholder('Password').fill('sai-mat-khau');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByRole('alert')).toContainText('Invalid credentials');
    await expect(page).toHaveURL(/auth\/login/);
  });

  test('bỏ trống cả hai ô hiện 2 lỗi "Required"', async ({ page }) => {
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByText('Required', { exact: true })).toHaveCount(2);
  });

  test('đăng xuất xong không vào lại được dashboard', { tag: '@smoke' }, async ({ page }) => {
    await page.getByPlaceholder('Username').fill('Admin');
    await page.getByPlaceholder('Password').fill('admin123');
    await page.getByRole('button', { name: 'Login' }).click();

    // Nút mở menu người dùng không có role hay tên truy cập được, nên phải dùng CSS
    await page.locator('.oxd-userdropdown-tab').click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();
    await expect(page).toHaveURL(/auth\/login/);

    // Phiên đã bị hủy: mở thẳng dashboard phải bị đẩy về trang đăng nhập
    await page.goto(ROUTES.dashboard);
    await expect(page).toHaveURL(/auth\/login/);
  });
});
