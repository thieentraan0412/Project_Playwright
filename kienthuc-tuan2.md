# Kiến thức tuần 2

> Làm quen **Playwright**: cấu trúc project, cách viết một test, cách chạy và đọc kết quả. Ví dụ lấy từ code thật trong repo này.

---

## 1. Cấu trúc project

| File / thư mục | Vai trò |
|---|---|
| `package.json` | Danh sách thư viện và các lệnh tắt (`npm test`, `npm run test:ui`…) |
| `playwright.config.ts` | Cấu hình chung cho mọi test |
| `tests/` | Các file test, tên kết thúc bằng `.spec.ts` |
| `utils/routes.ts` | Mọi đường dẫn của OrangeHRM để ở một chỗ |
| `playwright-report/`, `test-results/` | Report, trace sinh ra khi chạy. Không commit |

Các mục quan trọng trong `playwright.config.ts`:

| Mục | Ý nghĩa |
|---|---|
| `baseURL` | Địa chỉ gốc. Nhờ nó, `page.goto('/web/...')` chỉ cần phần đuôi |
| `timeout: 60_000` | Mỗi test được chạy tối đa 60 giây |
| `expect.timeout: 10_000` | Mỗi assertion được chờ tối đa 10 giây |
| `workers: 2` | Số tiến trình chạy song song. Demo chậm nên để ít |
| `trace: 'on-first-retry'` | Chỉ ghi trace khi test **chạy lại** lần đầu. Config hiện chưa bật `retries`, nên muốn có trace phải thêm `--trace on` |
| `projects` | Chạy trên trình duyệt nào |

---

## 2. Cấu trúc một test

```ts
import { test, expect } from '@playwright/test';

test.describe('Đăng nhập', () => {              // gom các test cùng chủ đề
  test.beforeEach(async ({ page }) => {         // chạy trước MỖI test
    await page.goto('/web/index.php/auth/login');
  });

  test('sai mật khẩu', { tag: '@smoke' }, async ({ page }) => {
    await page.getByPlaceholder('Username').fill('Admin');          // chuẩn bị
    await page.getByPlaceholder('Password').fill('sai');
    await page.getByRole('button', { name: 'Login' }).click();      // hành động
    await expect(page.getByRole('alert')).toContainText('Invalid'); // kiểm tra
  });
});
```

### Fixture có sẵn

Fixture là thứ Playwright chuẩn bị sẵn và đưa vào test qua `{ ... }`.

| Fixture | Là gì |
|---|---|
| `page` | Một tab trình duyệt. Dùng nhiều nhất |
| `context` | Một phiên trình duyệt riêng (cookie riêng), chứa một hoặc nhiều `page` |
| `browser` | Trình duyệt, dùng chung cho các test trong cùng worker |
| `request` | Gọi API không cần giao diện (tuần 6) |

Mỗi test nhận một `context` **mới tinh**, nên test này đăng nhập không ảnh hưởng test kia. Đó cũng là lý do `menu.spec.ts` phải đăng nhập lại trong `beforeEach`.

### Thao tác cơ bản

| Lệnh | Việc làm |
|---|---|
| `page.goto(url)` | Mở trang |
| `locator.click()` | Bấm |
| `locator.fill('abc')` | Xóa nội dung cũ rồi điền |
| `locator.clear()` | Xóa ô nhập |
| `locator.press('Enter')` | Bấm phím |

---

## 3. Tự chờ (auto-waiting)

- **Hành động** như `click` tự chờ phần tử hiện ra, đứng yên, không bị che và bấm được.
- **Assertion** có `await expect(locator)` tự thử lại cho tới khi đúng hoặc hết 10 giây.

```ts
// ĐÚNG: tự thử lại
await expect(page.getByRole('alert')).toBeVisible();

// SAI: chỉ kiểm tra một lần, dễ đỏ oan khi trang chậm
expect(await page.getByRole('alert').isVisible()).toBe(true);
```

> **Bẫy:** assertion "không có gì" có thể đúng quá sớm. `toHaveCount(0)` pass ngay cả khi menu chưa kịp vẽ. Vì vậy test tìm menu trong repo chờ đủ 12 mục **trước**, rồi mới lọc và kiểm tra còn 0.

---

## 4. Vì sao `getByRole('alert')` tốt hơn `.oxd-alert-content-text`?

HTML thật của thông báo (đã rút gọn):

```html
<div class="oxd-alert oxd-alert--error" role="alert">
  <p class="oxd-text oxd-text--p oxd-alert-content-text">Invalid credentials</p>
</div>
```

1. **Bền hơn:** class là chi tiết về giao diện, có thể đổi khi nâng cấp thư viện oxd. Role mô tả **ý nghĩa** của phần tử nên ít đổi hơn.
2. **Gần với người dùng:** trình đọc màn hình dựa vào `role="alert"` để đọc lỗi. Nếu ai đó làm mất role này, test đỏ là đúng, vì đó là lỗi trợ năng thật.
3. **Dễ đọc:** nhìn vào biết ngay đang kiểm tra một cảnh báo.

Khi phần tử không có role hay tên thì đành dùng CSS, ví dụ nút mở menu người dùng `.oxd-userdropdown-tab`.

---

## 5. Chạy và xem kết quả

| Muốn | Lệnh |
|---|---|
| Chạy tất cả | `npm test` |
| Chỉ chạy smoke | `npm run test:smoke` |
| Chạy một file | `npx playwright test login.spec.ts` |
| Chạy theo tên test | `npx playwright test -g "sai mật khẩu"` |
| Nhìn thấy trình duyệt | `npm run test:headed` |
| UI mode: xem lại từng bước | `npm run test:ui` |
| Dừng ở từng bước để gỡ lỗi | `npm run test:debug` |
| Mở HTML report | `npm run report` |
| Ghi trace cho mọi test | `npx playwright test --trace on` |

**Trong VS Code:** cài extension *Playwright Test for VSCode*, mở tab **Testing**, bấm ▶ cạnh từng test. **Pick locator** giúp tìm locator, **Record new** ghi thao tác thành test mới.

---

## 6. Codegen

```powershell
npm run codegen
```

Codegen mở trình duyệt và sinh code theo thao tác của bạn. Dùng nó để **tìm locator nhanh**, không dùng nguyên làm test, vì:

- Thường thừa các bước `click()` vào ô trước khi `fill()`.
- Không tự biết cần kiểm tra điều gì; assertion là phần bạn phải nghĩ.
- Đường dẫn bị viết cứng, chưa dùng `baseURL` hay `ROUTES`.

---

## Tự kiểm tra cuối tuần

- [ ] Tự ghi luồng đăng nhập → PIM → đăng xuất bằng codegen, rồi tự viết lại cho gọn
- [ ] Chạy được test bằng CLI, UI mode và VS Code; mở được HTML report
- [ ] Cố ý sửa sai một assertion, đọc report và chỉ ra được test hỏng ở dòng nào
- [ ] Giải thích được vì sao mỗi test phải đăng nhập lại
- [ ] Giải thích được vì sao `getByRole('alert')` tốt hơn `.oxd-alert-content-text`
- [ ] Phân biệt được `timeout` của test và của `expect`
