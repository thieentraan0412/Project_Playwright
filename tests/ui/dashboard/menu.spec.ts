import { test, expect } from '@playwright/test';
import { ROUTES } from '../../../utils/routes';

const ADMIN_MENU = [
  'Admin', 'PIM', 'Leave', 'Time', 'Recruitment', 'My Info',
  'Performance', 'Dashboard', 'Directory', 'Maintenance', 'Claim', 'Buzz',
];

test.describe('Menu trái của Admin', () => {
  // Tuần 6 sẽ thay bước đăng nhập lặp lại này bằng storageState
  test.beforeEach(async ({ page }) => {
    await page.goto(ROUTES.login);
    await page.getByPlaceholder('Username').fill('Admin');
    await page.getByPlaceholder('Password').fill('admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/dashboard\/index/);
  });

  test('hiện đủ 12 menu, đúng thứ tự', { tag: '@smoke' }, async ({ page }) => {
    // Trang có 2 thẻ navigation, phải chỉ rõ tên để không bị strict mode violation
    const menu = page.getByRole('navigation', { name: 'Sidepanel' });

    await expect(menu.getByRole('listitem')).toHaveText(ADMIN_MENU);
  });

  test('gõ "Lea" vào ô Search thì chỉ còn "Leave"', async ({ page }) => {
    const menu = page.getByRole('navigation', { name: 'Sidepanel' });
    await menu.getByPlaceholder('Search').fill('Lea');

    await expect(menu.getByRole('listitem')).toHaveText(['Leave']);
  });

  test('tìm từ không tồn tại thì menu trống, xóa đi thì hiện lại đủ', async ({ page }) => {
    const menu = page.getByRole('navigation', { name: 'Sidepanel' });
    const items = menu.getByRole('listitem');
    // Chờ menu hiện đủ trước, nếu không toHaveCount(0) có thể pass khi menu chưa kịp vẽ
    await expect(items).toHaveCount(ADMIN_MENU.length);

    await menu.getByPlaceholder('Search').fill('khong-ton-tai');
    await expect(items).toHaveCount(0);

    await menu.getByPlaceholder('Search').clear();
    await expect(items).toHaveText(ADMIN_MENU);
  });

  test('bấm menu PIM mở trang danh sách nhân viên', async ({ page }) => {
    await page.getByRole('navigation', { name: 'Sidepanel' }).getByRole('link', { name: 'PIM' }).click();

    await expect(page).toHaveURL(ROUTES.pimList);
    await expect(page.getByRole('heading', { name: 'PIM' })).toBeVisible();
  });
});
