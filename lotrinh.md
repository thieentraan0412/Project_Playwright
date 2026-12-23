# Lộ trình học Playwright (TypeScript) với dự án OrangeHRM

> **Mục tiêu:** sau khoảng 14 tuần, bạn tự xây được một bộ kiểm thử tự động hoàn chỉnh (UI, API, nhiều vai trò, quy trình nghiệp vụ, visual, accessibility, CI/CD) cho **OrangeHRM**, một phần mềm quản lý nhân sự mã nguồn mở đang được doanh nghiệp dùng thật. Bộ test này đủ để đưa vào CV/portfolio và mang đi phỏng vấn vị trí Automation Tester.

> ✅ **Mức độ kiểm chứng:** các route, cấu trúc form, vai trò ARIA, trạng thái nghiệp vụ và API trong tài liệu đã được kiểm tra trực tiếp trên demo **OrangeHRM OS 5.9.1** (tháng 12/2026). Những chỗ ghi "**tự quan sát**" là phần bạn cần tự khám phá. Việc khám phá đó cũng là một phần của bài học.

**Nội dung**

1. OrangeHRM có đủ để học Playwright không?
2. Tổng quan và cách học
3. Dự án OrangeHRM: môi trường, tài khoản, bản đồ nghiệp vụ
4. Cấu trúc repo đích
5. Lộ trình 14 tuần (chi tiết từng tuần)
6. Quy ước và best practices
7. Lỗi thường gặp với OrangeHRM
8. Cheat sheet lệnh
9. Tài liệu tham khảo
10. Học gì sau lộ trình
11. Phụ lục A, B, C (config hoàn chỉnh, CI workflow, visual baseline trên Windows)

---

## 1. OrangeHRM có đủ để học Playwright không?

**Trả lời ngắn:** đủ cho phần lớn kỹ năng cần học, và **khó hơn, giống dự án thật hơn** các trang luyện tập thông thường. Một số kỹ năng OrangeHRM không có thì bù bằng bài phụ.

### Những gì OrangeHRM có (đã kiểm chứng)

| Kỹ năng cần luyện | OrangeHRM có? | Luyện ở đâu |
|---|---|---|
| Đăng nhập, nhiều vai trò, phân quyền | ✅ | Admin, ESS (nhân viên thường), Supervisor (ESS có cấp dưới); mỗi vai trò thấy menu và dữ liệu khác nhau |
| Form và validation | ✅ | Add Employee, Admin > Users, Pay Grades… (thông báo `Required`, độ dài, trùng lặp) |
| Dropdown tự vẽ, autocomplete, date picker | ✅ | Hầu hết các form. Dropdown có `role=listbox/option`, ô gợi ý tên hiện "Searching...." trước khi có kết quả |
| Bảng: lọc, sắp xếp, phân trang, chọn nhiều, xóa hàng loạt | ✅ | PIM, Admin. Bảng có đủ `role=table/row/columnheader/cell` |
| Quy trình duyệt nhiều bước | ✅ | **Leave**: Pending Approval → Scheduled / Rejected / Cancelled → Taken<br>**Claim**: Initiated → Submitted → Approved / Rejected → Paid<br>**Recruitment**: 9 trạng thái từ Application Initiated tới Hired |
| Tính toán nghiệp vụ | ✅ | Số ngày phép (trừ ngày nghỉ cuối tuần, ngày lễ, nửa ngày), số dư phép, tổng tiền claim, khoảng lương theo pay grade |
| Upload file | ✅ | Ảnh nhân viên (jpg/png/gif, tối đa 1MB), CV ứng viên (docx/doc/odt/pdf/rtf/txt, tối đa 1MB), file đính kèm, ảnh Buzz |
| Modal xác nhận, toast | ✅ | Hộp thoại "Are you Sure?" với nút `No, Cancel` / `Yes, Delete`; toast thành công/lỗi |
| REST API | ✅ | API v2 (`/web/index.php/api/v2/...`) dùng chung phiên đăng nhập; có lỗi 401 và 422 rõ ràng |
| Biểu đồ (visual test) | ✅ | Dashboard có 7 widget, 3 biểu đồ canvas |
| Thay đổi cấu hình toàn hệ thống | ✅ | Corporate Branding (màu, logo), Localization (ngôn ngữ, **định dạng ngày**), bật/tắt module |
| Responsive / mobile | ✅ | Giao diện co giãn được |

### Những gì OrangeHRM không có, và cách bù

| Thiếu | Ảnh hưởng | Cách bù |
|---|---|---|
| Thuộc tính `data-testid` / `data-test` | Locator khó hơn | **Đây lại là điểm mạnh:** dự án thật cũng thường không có. Bạn sẽ học viết helper locator (tuần 3) |
| `<label>` không gắn với `<input>` | `getByLabel()` **không dùng được** | Lọc theo nhóm `.oxd-input-group` có chứa nhãn (tuần 3) |
| Swagger cho API v2 | Phải tự tìm endpoint và payload | Đọc tab Network của DevTools, đúng như làm dự án thật |
| Bản cố tình cài lỗi | Không có sẵn bài săn bug | Chạy suite trên **2 phiên bản** (5.8 và 5.9.1) để làm regression test, cộng với exploratory testing tìm bug thật (tuần 14) |
| iframe, kéo-thả, WebSocket, nhiều tab | Thiếu bài tập cho các kỹ năng này | Làm bài phụ trên https://the-internet.herokuapp.com |
| Dữ liệu ổn định trên demo | Demo dùng chung, dữ liệu bị người khác sửa và đầy rác | Tự cài OrangeHRM bằng Docker từ tuần 5 |

---

## 2. Tổng quan và cách học

| Hạng mục | Nội dung |
|---|---|
| Thời lượng | 14 tuần, khoảng 8–10 giờ/tuần. Bận thì giãn ra 18–20 tuần |
| Ngôn ngữ | TypeScript |
| Công cụ | Node.js LTS, VS Code + extension **Playwright Test for VSCode**, Git/GitHub, **Docker Desktop** (cần từ tuần 5; máy bạn hiện chưa có lệnh `docker`) |
| Dự án | **OrangeHRM Open Source**: demo https://opensource-demo.orangehrmlive.com, bản local chạy bằng Docker |
| Đầu ra cuối cùng | Repo GitHub `orangehrm-playwright` có khoảng 120 test, CI xanh, report, test plan, ma trận phân quyền, bug report |

### Mỗi tuần học thế nào

- **30% lý thuyết, 60% làm trên dự án, 10% ghi chú và tự review.**
- Mỗi tuần làm trên một nhánh git riêng, ví dụ `week-03-locators`. Cuối tuần mở PR, tự review, merge rồi gắn tag `w03`.
- Ghi nhật ký vào `docs/learning-log.md`: học gì, vướng gì, gỡ ra sao. Đi phỏng vấn sẽ cần tới nó.
- **Gõ lại code, không copy-paste.** Chỉ sang bài mới khi đã hiểu vì sao test pass hoặc fail.
- **Hiểu nghiệp vụ trước, tự động hóa sau.** Với mỗi module, hãy thao tác bằng tay và ghi lại quy tắc trước khi viết test.

---

## 3. Dự án OrangeHRM

**OrangeHRM** là phần mềm quản lý nhân sự (HRM) mã nguồn mở, có từ năm 2005 và được nhiều doanh nghiệp dùng. Frontend viết bằng Vue với thư viện giao diện riêng tên "oxd"; backend là PHP và có REST API v2. Đây là sản phẩm thật, không phải trang làm ra để luyện tập. Vì vậy bạn sẽ gặp đúng những khó khăn của một dự án thật.

### Môi trường

| Môi trường | URL | Dùng khi nào |
|---|---|---|
| Demo công cộng | https://opensource-demo.orangehrmlive.com | Tuần 1–4: khảo sát và các test **chỉ đọc**. Về sau dùng cho smoke test trên CI |
| Local (Docker) | http://localhost:8080 | Từ tuần 5: mọi test tạo/sửa/xóa dữ liệu, test nhiều vai trò, quy trình nghiệp vụ |
| Local bản cũ (Docker) | http://localhost:8081 | Tuần 14: regression test giữa phiên bản 5.8 và 5.9.1 |

**Tài khoản demo** (in sẵn trên trang đăng nhập): `Admin` / `admin123`

> ⚠️ **Lưu ý về demo công cộng**
> - Nhiều người dùng chung nên dữ liệu thay đổi liên tục và có rác (user tên `@@@@@`, leave type tên người…). **Đừng viết test dựa vào dữ liệu có sẵn trên demo.**
> - Demo đang để định dạng ngày là **`yyyy-dd-mm`** (ngày đứng trước tháng!). Đừng hardcode định dạng ngày.
> - Một số trang bị chặn trên demo (ví dụ PIM Data Import).
> - Demo khá chậm: dùng `workers` 1–2 và tăng timeout.

### Bản đồ nghiệp vụ: module nào luyện kỹ năng nào

| Module | Nghiệp vụ chính | Kỹ năng Playwright | Tuần |
|---|---|---|---|
| **Admin** | Users (Admin/ESS), Job (titles, pay grades, employment status), Organization, Qualifications, Nationalities, Corporate Branding, Configuration | CRUD, validation, bảng, cấu hình toàn hệ thống | 4, 8, 11 |
| **PIM** | Danh sách nhân viên (lọc, sắp xếp, phân trang), thêm nhân viên kèm tạo tài khoản, hồ sơ 10 tab (Personal Details, Contact, Emergency Contacts, Dependents, Immigration, Job, Salary, Report-to, Qualifications, Memberships), báo cáo | Locator khó, form nhiều tab, upload ảnh | 3, 4, 8 |
| **Leave** | Apply, Assign, My Leave, Leave List, Entitlements, cấu hình (Leave Period, Leave Types, Work Week, Holidays) | E2E nhiều vai trò, tính số ngày, nhiều browser context | 9 |
| **Recruitment** | Vacancies, Candidates (9 trạng thái), upload CV | State machine, upload/download | 10 |
| **Claim** | Events, Expense Types, Submit → Approve → Pay | Quy trình duyệt, tính tổng tiền | 10 |
| **Time** | Timesheet (nộp, duyệt), Attendance (chấm công vào/ra), Projects, Reports | Quy trình duyệt (tùy chọn) | 10 |
| **Performance** | KPIs, Trackers, Reviews | Nhiều vai trò (tùy chọn) | 10 |
| **My Info** | Hồ sơ cá nhân của người đang đăng nhập | ESS tự phục vụ, phân quyền | 7 |
| **Dashboard** | 7 widget, 3 biểu đồ | Visual test, HAR | 11 |
| **Directory** | Danh bạ nhân viên, lọc | Layout dạng thẻ, autocomplete | 3 |
| **Maintenance** | Xóa vĩnh viễn dữ liệu nhân viên (yêu cầu nhập lại mật khẩu admin) | Xác thực lại, thao tác phá hủy (**chỉ chạy local**) | 8 |
| **Buzz** | Bài đăng, ảnh, like, bình luận | Upload nhiều file (tùy chọn) | 8 |
| **API v2** | Toàn bộ dữ liệu ở trên | `request`, schema, seed và dọn dữ liệu | 6 |

---

## 4. Cấu trúc repo đích (sau tuần 14)

```
orangehrm-playwright/
├── .github/workflows/playwright.yml   # CI (tuần 13)
├── .auth/                             # storageState từng vai trò: KHÔNG commit
├── api/                               # tuần 6
│   ├── auth.ts                        # đăng nhập bằng HTTP
│   ├── pim.api.ts
│   ├── admin.api.ts
│   └── leave.api.ts
├── components/
│   └── oxd.ts                         # helper cho thư viện giao diện oxd (tuần 3)
├── pages/                             # Page Objects (tuần 4)
│   ├── login.page.ts
│   ├── dashboard.page.ts
│   ├── pim/   employee-list.page.ts, add-employee.page.ts, employee-details.page.ts
│   ├── admin/ users.page.ts, job-titles.page.ts, pay-grades.page.ts
│   ├── leave/ apply-leave.page.ts, leave-list.page.ts, entitlements.page.ts
│   ├── recruitment/ candidates.page.ts, vacancies.page.ts
│   └── claim/ claims.page.ts
├── fixtures/index.ts                  # custom fixtures (tuần 4, mở rộng tuần 6)
├── data/
│   ├── permissions.ts                 # ma trận menu theo vai trò (tuần 7)
│   ├── files/                         # file upload mẫu (CV, ảnh)
│   └── har/                           # dữ liệu API "đóng băng" cho visual test (tuần 11)
├── tests/
│   ├── setup/admin.setup.ts           # tuần 6: đăng nhập admin bằng HTTP
│   ├── setup/seed.setup.ts            # tuần 6: dữ liệu nền (chỉ local)
│   ├── setup/roles.setup.ts           # tuần 7: đăng nhập ESS, Supervisor
│   ├── ui/ auth/ dashboard/ pim/ admin/ leave/ recruitment/ claim/ permissions/
│   ├── api/                           # tuần 6
│   ├── visual/                        # tuần 11
│   └── a11y/                          # tuần 11
├── utils/
│   ├── routes.ts
│   └── data-factory.ts
├── docs/
│   ├── test-plan.md
│   ├── coverage-matrix.md
│   ├── permission-matrix.md
│   ├── business-rules.md              # quy tắc nghiệp vụ tự quan sát được
│   ├── learning-log.md
│   ├── flaky-log.md
│   └── bug-reports/
├── .env.demo  .env.local  .env.example
├── playwright.config.ts
├── tsconfig.json
└── README.md

orangehrm-local/                       # thư mục riêng chứa docker-compose (tuần 5)
└── docker-compose.yml
```

---

## 5. Lộ trình 14 tuần

### Toàn cảnh

| Tuần | Chủ đề | Làm gì trên dự án | Số test (cộng dồn) |
|---|---|---|---|
| 1 | Nền tảng, khảo sát nghiệp vụ HR | Sitemap, test plan, hơn 40 test case thủ công | 0 |
| 2 | Làm quen Playwright | Đăng nhập, đăng xuất, dashboard, menu | ~8 |
| 3 | Locator khó của OrangeHRM, assertion | Bộ helper `oxd.ts`; test tìm kiếm PIM, Directory | ~20 |
| 4 | POM, fixtures | Refactor; lọc, sắp xếp, phân trang, hồ sơ nhân viên | ~30 |
| 5 | OrangeHRM local, đa môi trường | Docker, `.env.demo` / `.env.local` | ~30 |
| 6 | API testing, seed dữ liệu | Đăng nhập HTTP, API client, test API, tự dọn dữ liệu | ~50 |
| 7 | Nhiều vai trò, phân quyền | Setup cho 3 vai trò, ma trận phân quyền | ~62 |
| 8 | Data-driven, thiết kế test | Users, Pay Grades, Add Employee, BVA cho upload | ~80 |
| 9 | Nghiệp vụ 1: Leave | E2E xin nghỉ và duyệt, tính số ngày, số dư | ~92 |
| 10 | Nghiệp vụ 2: Recruitment, Claim; mock network | Quy trình tuyển dụng, upload CV, claim; mock API | ~105 |
| 11 | Visual, a11y, ARIA, localization | Dashboard dùng HAR, branding, đổi định dạng ngày | ~115 |
| 12 | Debug, flaky, report | Không còn test flaky, có Allure | ~115 |
| 13 | CI/CD | Smoke trên demo; full suite (thử thách) | ~115 |
| 14 | Capstone | Regression 5.8 và 5.9.1, săn bug, hoàn thiện README | 120+ |

---

### Tuần 1: Nền tảng và khảo sát nghiệp vụ HR

**Mục tiêu:** có đủ nền JS/TS để đọc và viết test; hiểu nghiệp vụ nhân sự của OrangeHRM trước khi tự động hóa.

**Kiến thức**

- **JavaScript/TypeScript:** `const/let`, kiểu dữ liệu, function và arrow function, object/array, destructuring, spread, `map/filter/reduce/sort`, template string, class, `import/export`, `try/catch`. Phần **Promise và `async/await`** là quan trọng nhất. Về TS: `type`, `interface`, union, optional, generics cơ bản.
- **Web:** HTML/DOM, CSS selector, DevTools (các tab Elements, Console, **Network**).
- **HTTP:** method, status code (200/401/422), header, JSON, cookie và session, CSRF token.
- **Kiểm thử:** các mức kiểm thử, kim tự tháp kiểm thử, kỹ thuật EP, BVA, bảng quyết định, **chuyển trạng thái** (rất hợp với Leave, Claim, Recruitment).
- **Nghiệp vụ HR cơ bản:** hồ sơ nhân viên, quan hệ quản lý và cấp dưới (report-to), số ngày phép được hưởng (entitlement), kỳ nghỉ phép (leave period), quy trình duyệt.
- **Git:** clone, branch, commit, push, pull request.

**Làm trên dự án**

1. Đăng nhập demo bằng `Admin` / `admin123`, đi hết 12 menu: Admin, PIM, Leave, Time, Recruitment, My Info, Performance, Dashboard, Directory, Maintenance, Claim, Buzz. Mở tab Network để xem mỗi trang gọi API nào.
2. Vẽ sitemap và **sơ đồ trạng thái** cho Leave, Claim, Recruitment vào `docs/test-plan.md`. Thêm phạm vi, chiến lược, môi trường, rủi ro, tiêu chí dừng.
3. Viết ít nhất 40 test case thủ công (ưu tiên P1, P2) vào `docs/coverage-matrix.md`. Các cột: `ID | Module | Tiêu đề | Vai trò | Ưu tiên | Loại (UI/API) | Đã tự động hóa?`
4. Bài khởi động TS `playground/dates.ts`: viết hàm `formatDate(date, pattern)` hỗ trợ `yyyy-mm-dd`, `yyyy-dd-mm`, `dd-mm-yyyy`. Chạy bằng `npx tsx playground/dates.ts`. Tuần 3 sẽ dùng lại hàm này.

**Hoàn thành khi**

- [ ] Có repo GitHub với README, test plan, sơ đồ trạng thái và ít nhất 40 test case
- [ ] Giải thích được `await` làm gì; session cookie và CSRF token dùng để làm gì

---

### Tuần 2: Làm quen Playwright

**Kiến thức**

- Cài đặt bằng `npm init playwright@latest`; hiểu cấu trúc project và vai trò của `playwright.config.ts`.
- Cấu trúc một test: `test`, `expect`, `test.describe`, `beforeEach`; các fixture có sẵn: `page`, `context`, `browser`, `request`.
- Thao tác cơ bản: `goto`, `click`, `fill`, `press`.
- Cách chạy và xem kết quả: CLI, `--headed`, **UI mode** (`--ui`), `--debug`, HTML report.
- Công cụ sinh code: `codegen`, và extension VS Code với các nút *Record new* và *Pick locator*.

**Làm trên dự án**

```powershell
cd D:\Learn
mkdir orangehrm-playwright; cd orangehrm-playwright
git init
npm init playwright@latest    # chọn TypeScript, thư mục tests, GitHub Actions: No, cài browsers: Yes
npm i -D dotenv
```

Config tối thiểu:

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2,                    // demo công cộng chậm, đừng để nhiều worker
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```

```ts
// utils/routes.ts: mọi đường dẫn để ở một chỗ
export const ROUTES = {
  login: '/web/index.php/auth/login',
  dashboard: '/web/index.php/dashboard/index',
  pimList: '/web/index.php/pim/viewEmployeeList',
  addEmployee: '/web/index.php/pim/addEmployee',
  employeeDetails: (empNumber: number) => `/web/index.php/pim/viewPersonalDetails/empNumber/${empNumber}`,
  adminUsers: '/web/index.php/admin/viewSystemUsers',
  applyLeave: '/web/index.php/leave/applyLeave',
  myLeave: '/web/index.php/leave/viewMyLeaveList',
  leaveList: '/web/index.php/leave/viewLeaveList',
  assignLeave: '/web/index.php/leave/assignLeave',
  entitlements: '/web/index.php/leave/addLeaveEntitlement',
  candidates: '/web/index.php/recruitment/viewCandidates',
  addCandidate: '/web/index.php/recruitment/addCandidate',
  claims: '/web/index.php/claim/viewAssignClaim',
  submitClaim: '/web/index.php/claim/submitClaim',
  directory: '/web/index.php/directory/viewDirectory',
} as const;

export const API = '/web/index.php/api/v2';
```

Bài tập:

1. Dùng codegen ghi lại luồng đăng nhập, mở PIM, đăng xuất. Đọc hiểu code sinh ra rồi **tự viết lại**:
   ```powershell
   npx playwright codegen https://opensource-demo.orangehrmlive.com
   ```
2. `tests/ui/auth/login.spec.ts`: đăng nhập đúng; sai mật khẩu; bỏ trống; đăng xuất.
3. `tests/ui/dashboard/menu.spec.ts`: Admin thấy đủ 12 menu; gõ "Lea" vào ô Search của menu thì chỉ còn "Leave".
4. Gắn tag `@smoke` cho 3–5 test quan trọng nhất.

```ts
// tests/ui/auth/login.spec.ts
import { test, expect } from '@playwright/test';
import { ROUTES } from '../../../utils/routes';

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

test('sai mật khẩu hiện thông báo "Invalid credentials"', async ({ page }) => {
  await page.getByPlaceholder('Username').fill('Admin');
  await page.getByPlaceholder('Password').fill('sai-mat-khau');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByRole('alert')).toContainText('Invalid credentials');
});

test('bỏ trống cả hai ô hiện 2 lỗi "Required"', async ({ page }) => {
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByText('Required', { exact: true })).toHaveCount(2);
});

test('đăng xuất quay về trang đăng nhập', async ({ page }) => {
  await page.getByPlaceholder('Username').fill('Admin');
  await page.getByPlaceholder('Password').fill('admin123');
  await page.getByRole('button', { name: 'Login' }).click();

  await page.locator('.oxd-userdropdown-tab').click();
  await page.getByRole('menuitem', { name: 'Logout' }).click();
  await expect(page).toHaveURL(/auth\/login/);
});
```

**Hoàn thành khi**

- [ ] Có 6–8 test xanh
- [ ] Chạy được test bằng CLI, UI mode và VS Code; mở được HTML report
- [ ] Giải thích được vì sao `getByRole('alert')` tốt hơn `.oxd-alert-content-text`

---

### Tuần 3: Locator khó của OrangeHRM và assertion (tuần quan trọng nhất)

**Kiến thức**

- **Thứ tự ưu tiên locator:** `getByRole`, rồi `getByLabel`, `getByPlaceholder`, `getByText`, `getByTestId`, CSS. Tránh XPath.
- **Thu hẹp phạm vi:** chain locator, `filter({ hasText, has, hasNot })`, `first/last/nth`. Hiểu **strict mode** là gì.
- **Auto-waiting** và **web-first assertion**: `toBeVisible`, `toHaveText` (nhận cả mảng), `toContainText`, `toHaveCount`, `toHaveURL`, `toHaveValue`, `toHaveCSS`; thêm `expect.soft`, `expect.poll`, `expect(...).toPass()`.
- **`waitForResponse`:** đăng ký chờ **trước** khi bấm. OrangeHRM tải dữ liệu bảng qua API sau khi trang đã hiện ra.
- **Bốn "cái bẫy" của OrangeHRM (đã kiểm chứng):**
  1. `<label>` không gắn với `<input>` → `getByLabel('Employee Id')` trả về **0 phần tử**.
  2. Dropdown là `div` tự vẽ, không phải `<select>` → `selectOption()` **không dùng được**. Phải click mở rồi chọn `role=option`.
  3. Ô autocomplete hiện option "Searching...." trước khi có kết quả thật.
  4. Ô ngày có định dạng thay đổi theo cấu hình; demo đang là `yyyy-dd-mm`.

**Làm trên dự án**

1. Viết `components/oxd.ts`, bộ helper dùng cho toàn dự án (xem bên dưới).
2. `tests/ui/pim/search.spec.ts`: lọc theo Employment Status; tìm theo Employee Id; Reset bộ lọc.
3. `tests/ui/pim/sort.spec.ts`: sắp xếp theo Last Name tăng và giảm. Kiểm tra cả request (`sortField`, `sortOrder`) lẫn thứ tự hiển thị.
4. Phân trang: sang trang 2 thì danh sách khác trang 1.
5. `tests/ui/directory.spec.ts`: lọc danh bạ theo Job Title hoặc Location.

```ts
// components/oxd.ts: helper cho thư viện giao diện "oxd" của OrangeHRM
import type { Locator, Page } from '@playwright/test';

/** Nhóm ô nhập theo nhãn. OrangeHRM không gắn <label> với <input>, nên getByLabel() không dùng được. */
export function field(page: Page, label: string, within?: Locator): Locator {
  const root = within ?? page.locator('body');
  return root.locator('.oxd-input-group').filter({ has: page.getByText(label, { exact: true }) });
}

/** Ô nhập (input/textarea) bên trong nhóm có nhãn tương ứng */
export function input(page: Page, label: string, within?: Locator): Locator {
  return field(page, label, within).locator('input, textarea');
}

/** Dropdown tự vẽ: click mở rồi chọn option theo tên */
export async function choose(page: Page, label: string, option: string) {
  await field(page, label).locator('.oxd-select-text').click();
  await page.getByRole('listbox').getByRole('option', { name: option, exact: true }).click();
}

/** Ô gợi ý tên nhân viên: gõ rồi chờ option thật (option "Searching...." không khớp tên nên tự bị bỏ qua) */
export async function autocomplete(page: Page, label: string, typed: string, pick = typed) {
  await input(page, label).fill(typed);
  await page.getByRole('listbox').getByRole('option', { name: pick }).first().click();
}

/** Ô ngày: đọc placeholder để biết định dạng hiện tại thay vì hardcode */
export async function fillDate(page: Page, label: string, date: Date) {
  const box = input(page, label);
  const pattern = (await box.getAttribute('placeholder')) || 'yyyy-mm-dd';
  await box.fill(formatDate(date, pattern));
}

export function formatDate(d: Date, pattern: string): string {
  return pattern
    .replace('yyyy', String(d.getFullYear()))
    .replace('mm', String(d.getMonth() + 1).padStart(2, '0'))
    .replace('dd', String(d.getDate()).padStart(2, '0'));
}

/** Các dòng dữ liệu của bảng (bỏ dòng tiêu đề) */
export function dataRows(page: Page): Locator {
  return page.getByRole('table').getByRole('row').filter({ has: page.getByRole('cell') });
}

export const toast = (page: Page) => page.locator('.oxd-toast');

export async function confirmDelete(page: Page) {
  await page.getByRole('dialog').getByRole('button', { name: 'Yes, Delete' }).click();
}
```

```ts
// tests/ui/pim/search.spec.ts
import { test, expect } from '@playwright/test';
import { choose, dataRows } from '../../../components/oxd';
import { ROUTES } from '../../../utils/routes';

test.beforeEach(async ({ page }) => {
  // Tạm đăng nhập bằng UI trước mỗi test; tuần 6–7 sẽ thay bằng storageState
  await page.goto(ROUTES.login);
  await page.getByPlaceholder('Username').fill('Admin');
  await page.getByPlaceholder('Password').fill('admin123');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForURL(/dashboard/);
});

test('lọc nhân viên theo Employment Status', async ({ page }) => {
  await page.goto(ROUTES.pimList);
  await expect(dataRows(page).first()).toBeVisible(); // chờ lần tải đầu xong rồi mới lọc

  await choose(page, 'Employment Status', 'Full-Time Permanent');
  const searched = page.waitForResponse(
    (r) => r.url().includes('/api/v2/pim/employees') && r.request().method() === 'GET',
  );
  await page.getByRole('button', { name: 'Search' }).click();
  await searched;

  // Cột thứ 6 (index 5) là "Employment Status". Dùng toPass để thử lại tới khi bảng render xong.
  await expect(async () => {
    const rows = await dataRows(page).all();
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(await row.getByRole('cell').nth(5).innerText()).toBe('Full-Time Permanent');
    }
  }).toPass({ timeout: 15_000 });
});
```

```ts
// Sắp xếp: kiểm tra request gửi đúng tham số
const sortRequest = page.waitForRequest((r) => r.url().includes('sortOrder=DESC'));
const lastName = page.getByRole('columnheader', { name: 'Last Name' });
await lastName.locator('.oxd-table-header-sort').click();
await lastName.locator('.oxd-table-header-sort-dropdown-item', { hasText: 'Descending' }).click();
expect((await sortRequest).url()).toContain('sortField=employee.lastName');
// Bài tập: kiểm tra thêm thứ tự hiển thị (dùng localeCompare, chú ý chữ hoa/thường)
```

> 💡 **Bẫy hay gặp:** nếu đăng ký `waitForResponse` khi lần tải đầu của bảng chưa xong, bạn có thể "bắt" nhầm response của lần tải đầu. Vì vậy cần chờ dòng đầu tiên hiện ra trước, rồi mới lọc.

**Hoàn thành khi**

- [ ] Có ít nhất 20 test
- [ ] Không còn `waitForTimeout` và XPath nào trong code
- [ ] Tự giải thích được 4 cái bẫy ở trên và cách `oxd.ts` xử lý từng cái

---

### Tuần 4: Page Object Model và fixtures

**Kiến thức**

- **POM:** mỗi trang là một class, chứa locator và hành động. **Component helper** (`oxd.ts`) dùng lại cho mọi trang.
- **Custom fixture** (`test.extend`): đưa page object vào test, scope `test` và `worker`, phần dọn dẹp chạy sau `use()`.
- **Tổ chức test:** `test.describe`, hooks, `test.step`, annotation (`skip`, `fixme`, `slow`), tag và `--grep`.
- **Công cụ:** path alias trong `tsconfig.json`; ESLint + `eslint-plugin-playwright` (bật preset `flat/recommended` và rule `@typescript-eslint/no-floating-promises`); Prettier.

**Làm trên dự án**

1. Tạo `pages/login.page.ts`, `pages/dashboard.page.ts`, `pages/pim/employee-list.page.ts`, `pages/pim/employee-details.page.ts` và `fixtures/index.ts`.
2. Chuyển toàn bộ test của tuần 2–3 sang POM và fixtures, dùng alias `@pages`, `@components`, `@utils`. Bước đăng nhập lặp lại thì gom vào một chỗ (ví dụ phương thức `loginPage.loginAsAdmin()` gọi trong `beforeEach`). Tuần 6 sẽ thay bằng storageState.
3. Test mới (chỉ đọc, chạy trên demo): phân trang PIM; đủ 10 tab trong hồ sơ nhân viên; xem tab Job và Report-to; Directory.

```json
// tsconfig.json (trích phần path alias)
{
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@pages/*": ["pages/*"],
      "@components/*": ["components/*"],
      "@api/*": ["api/*"],
      "@utils/*": ["utils/*"],
      "@data/*": ["data/*"],
      "@fixtures": ["fixtures/index.ts"]
    }
  }
}
```

```ts
// pages/pim/employee-list.page.ts
import { type Locator, type Page, expect } from '@playwright/test';
import { choose, dataRows, input } from '@components/oxd';
import { ROUTES } from '@utils/routes';

export class EmployeeListPage {
  readonly rows: Locator;

  constructor(private readonly page: Page) {
    this.rows = dataRows(page);
  }

  async goto() {
    await this.page.goto(ROUTES.pimList);
    await expect(this.rows.first()).toBeVisible(); // chờ đồng bộ, không phải assertion nghiệp vụ
  }

  async search(filters: { employeeId?: string; employmentStatus?: string }) {
    if (filters.employeeId) await input(this.page, 'Employee Id').fill(filters.employeeId);
    if (filters.employmentStatus) await choose(this.page, 'Employment Status', filters.employmentStatus);
    const done = this.page.waitForResponse(
      (r) => r.url().includes('/api/v2/pim/employees') && r.request().method() === 'GET',
    );
    await this.page.getByRole('button', { name: 'Search' }).click();
    await done;
  }

  rowByText(text: string): Locator {
    return this.rows.filter({ hasText: text });
  }

  cell(row: Locator, column: 'Id' | 'First (& Middle) Name' | 'Last Name' | 'Employment Status'): Locator {
    const index = { Id: 1, 'First (& Middle) Name': 2, 'Last Name': 3, 'Employment Status': 5 }[column];
    return row.getByRole('cell').nth(index);
  }
}
```

```ts
// fixtures/index.ts (bản đầu; tuần 6 sẽ thêm adminApi và employees)
import { test as base, expect } from '@playwright/test';
import { LoginPage } from '@pages/login.page';
import { DashboardPage } from '@pages/dashboard.page';
import { EmployeeListPage } from '@pages/pim/employee-list.page';

type Pages = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  employeeListPage: EmployeeListPage;
};

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
  dashboardPage: async ({ page }, use) => { await use(new DashboardPage(page)); },
  employeeListPage: async ({ page }, use) => { await use(new EmployeeListPage(page)); },
});

export { expect };
```

**Hoàn thành khi**

- [ ] Locator chỉ nằm trong `pages/` và `components/`; đổi một locator thì chỉ phải sửa một chỗ
- [ ] `npx eslint .` không báo lỗi
- [ ] Có ít nhất 30 test

---

### Tuần 5: Dựng OrangeHRM local và cấu hình đa môi trường

**Kiến thức**

- Docker cơ bản: image, container, volume, port, `docker compose`.
- Cấu hình nhiều môi trường bằng file `.env` riêng cho từng nơi.
- Vì sao cần môi trường riêng: dữ liệu ổn định, được phép tạo và xóa thoải mái, chạy nhanh.

**Làm trên dự án**

1. Cài **Docker Desktop** (cần bật WSL 2). Tạo thư mục `D:\Learn\orangehrm-local` với file sau:

```yaml
# D:\Learn\orangehrm-local\docker-compose.yml
services:
  orangehrm:
    image: orangehrm/orangehrm:5.9.1      # image chính thức, Apache + PHP, cổng 80
    ports:
      - "8080:80"
    volumes:
      - ohrm_web:/var/www/html            # giữ file cấu hình sau khi cài đặt
    depends_on:
      - db
  db:
    image: mariadb:10.11
    environment:
      MARIADB_ROOT_PASSWORD: root123
    volumes:
      - db_data:/var/lib/mysql
volumes:
  ohrm_web:
  db_data:
```

2. Chạy rồi cài đặt qua trình duyệt:

```powershell
cd D:\Learn\orangehrm-local
docker compose up -d
# Mở http://localhost:8080 rồi làm theo trình cài đặt (Fresh Installation):
#   Database host: db | Port: 3306 | Database name: orangehrm | Privileged user: root / root123
#   Tạo tài khoản admin của riêng bạn (ví dụ: admin / Admin@12345)
```

3. Quản lý môi trường:

| Việc cần làm | Lệnh |
|---|---|
| Tạm dừng, giữ nguyên dữ liệu | `docker compose stop` rồi `docker compose start` |
| Xóa sạch để cài lại từ đầu | `docker compose down -v` (phải chạy lại trình cài đặt) |
| Sao lưu database | `docker compose exec db mariadb-dump -uroot -proot123 --all-databases > backup.sql` |

4. Tạo 2 file môi trường và sửa config để đọc theo biến `ENV`:

```bash
# .env.demo
BASE_URL=https://opensource-demo.orangehrmlive.com
ADMIN_USERNAME=Admin
ADMIN_PASSWORD=admin123

# .env.local
BASE_URL=http://localhost:8080
ADMIN_USERNAME=admin
ADMIN_PASSWORD=Admin@12345
ESS_USERNAME=pw.ess
ESS_PASSWORD=Ess@12345
SUPERVISOR_USERNAME=pw.supervisor
SUPERVISOR_PASSWORD=Sup@12345
```

```ts
// playwright.config.ts (đầu file)
import dotenv from 'dotenv';
dotenv.config({ path: `.env.${process.env.ENV || 'demo'}` });
```

```powershell
npx playwright test                                # chạy trên demo
$env:ENV="local"; npx playwright test              # chạy trên Docker local
```

5. Bản cài mới **gần như trống**: chỉ có 1 nhân viên (admin). Hãy tự cấu hình bằng tay một lần (Leave Period, một Leave Type, Work Week) và ghi lại các bước vào `docs/business-rules.md`. Tuần 6 bạn sẽ tự động hóa phần này bằng API.

**Hoàn thành khi**

- [ ] OrangeHRM chạy ở http://localhost:8080
- [ ] Cùng một bộ test chạy được trên cả demo lẫn local, chỉ đổi biến `ENV`
- [ ] `.env.*` (trừ `.env.example`) đã nằm trong `.gitignore`

---

### Tuần 6: API testing, đăng nhập bằng HTTP và seed dữ liệu

**Kiến thức**

- `APIRequestContext`: fixture `request`, `playwright.request.newContext({ baseURL, storageState })`, `page.request` (dùng chung cookie với trang).
- Kiểm tra status, header, body; `await expect(response).toBeOK()`; kiểm tra schema bằng `zod`.
- **OrangeHRM dùng session cookie, không dùng token** (đã kiểm chứng):
  - Không có phiên thì API trả `401 {"message":"Session expired"}`.
  - Có thể đăng nhập không qua giao diện: lấy CSRF token trên trang login, rồi POST form tới `/web/index.php/auth/validate`.
  - Phiên đó lưu thành `storageState` và dùng được cho **cả API lẫn trình duyệt**.
- Cách tìm endpoint và payload khi không có Swagger: thao tác trên UI, mở tab Network, xem request.
- API client pattern; fixture tự dọn dữ liệu; seed **idempotent** (chạy lại nhiều lần vẫn an toàn).

**Làm trên dự án**

1. Viết `api/auth.ts` (đăng nhập HTTP) và `tests/setup/admin.setup.ts`. Thêm các project `setup-admin`, `seed`, `setup-roles` và `storageState: '.auth/admin.json'` vào config (xem Phụ lục A). Bỏ đăng nhập bằng UI trong `beforeEach`.
2. Viết `api/pim.api.ts`, `api/admin.api.ts`, `api/leave.api.ts`. Payload lấy từ tab Network.
3. Thêm fixture `adminApi` và `employees` (tự xóa nhân viên đã tạo sau mỗi test).
4. `tests/api/`:
   - PIM: danh sách đúng schema, phân trang (`limit`, `offset`), tạo, sửa, xóa; thiếu tên thì 422.
   - Không có phiên đăng nhập thì 401.
   - `/pim/myself`, users, leave types: đúng schema.
5. `tests/setup/seed.setup.ts` (**chỉ chạy local**): tạo nhân viên Supervisor và ESS cùng tài khoản đăng nhập, gắn quan hệ report-to, tạo Leave Type `PW Annual` và cấp entitlement cho ESS. Chưa có thì tạo, có rồi thì bỏ qua.
6. Test hybrid: tạo nhân viên qua API, tìm và xóa trên UI, rồi kiểm tra lại trên UI là không còn.

```ts
// api/auth.ts
import { type APIRequestContext, expect } from '@playwright/test';
import { ROUTES } from '@utils/routes';

/** Đăng nhập không qua giao diện: lấy CSRF token trên trang login rồi gửi form. */
export async function loginViaHttp(request: APIRequestContext, username: string, password: string) {
  const html = await (await request.get(ROUTES.login)).text();
  const token = html.match(/:token="&quot;([^&]+)&quot;"/)?.[1];
  expect(token, 'Không tìm thấy CSRF token trên trang login').toBeTruthy();

  const res = await request.post('/web/index.php/auth/validate', {
    form: { _token: token!, username, password },
  });
  // Đăng nhập đúng thì được chuyển hướng về dashboard, sai thì quay lại trang login
  expect(res.url(), `Đăng nhập thất bại với tài khoản ${username}`).toContain('/dashboard/index');
}
```

```ts
// tests/setup/admin.setup.ts
import { test as setup } from '@playwright/test';
import { loginViaHttp } from '@api/auth';

setup('đăng nhập admin', async ({ playwright, baseURL }) => {
  const ctx = await playwright.request.newContext({ baseURL });
  await loginViaHttp(ctx, process.env.ADMIN_USERNAME!, process.env.ADMIN_PASSWORD!);
  await ctx.storageState({ path: '.auth/admin.json' }); // dùng được cho cả API lẫn trình duyệt
  await ctx.dispose();
});
```

```ts
// tests/setup/seed.setup.ts: chạy sau setup-admin, trước setup-roles
import { test as setup } from '@fixtures';

setup('seed dữ liệu nền cho local', async ({ adminApi }) => {
  setup.skip(process.env.ENV !== 'local', 'Chỉ seed trên môi trường local, không seed lên demo công cộng');
  // Mỗi bước: tìm trước, chưa có thì mới tạo (idempotent)
  // 1. Nhân viên Supervisor và ESS: tìm theo employeeId, chưa có thì tạo (PimApi)
  // 2. Tài khoản đăng nhập (ESS_USERNAME, SUPERVISOR_USERNAME): payload lấy từ tab Network khi tạo user trên UI
  // 3. Report-to: Supervisor là quản lý trực tiếp của ESS
  // 4. Leave Type "PW Annual" và entitlement cho ESS trong kỳ nghỉ phép hiện tại
});
```

```ts
// api/pim.api.ts
import { type APIRequestContext, expect } from '@playwright/test';
import { API } from '@utils/routes';

export class PimApi {
  constructor(private readonly request: APIRequestContext) {}

  /** employeeId tối đa 10 ký tự (11 ký tự sẽ bị trả về 422, đã kiểm chứng) */
  async createEmployee(data: { firstName: string; lastName: string; employeeId?: string }): Promise<number> {
    const res = await this.request.post(`${API}/pim/employees`, { data });
    await expect(res).toBeOK();
    return (await res.json()).data.empNumber;
  }

  async deleteEmployees(empNumbers: number[]) {
    const res = await this.request.delete(`${API}/pim/employees`, { data: { ids: empNumbers } });
    await expect(res).toBeOK();
  }
}
```

```ts
// fixtures/index.ts (bổ sung)
import type { APIRequestContext } from '@playwright/test';
import { faker } from '@faker-js/faker';
import { PimApi } from '@api/pim.api';
import { API } from '@utils/routes';

type NewEmployee = { empNumber: number; employeeId: string; firstName: string; lastName: string };

// thêm vào type fixtures:
//   adminApi: APIRequestContext;
//   employees: { create(overrides?: Partial<NewEmployee>): Promise<NewEmployee> };

adminApi: async ({ playwright, baseURL }, use) => {
  const ctx = await playwright.request.newContext({ baseURL, storageState: '.auth/admin.json' });
  await use(ctx);
  await ctx.dispose();
},

employees: async ({ adminApi }, use) => {
  const pim = new PimApi(adminApi);
  const created: number[] = [];
  await use({
    async create(overrides = {}) {
      const firstName = overrides.firstName ?? faker.person.firstName();
      const lastName = overrides.lastName ?? `PW${Date.now()}`;
      const employeeId = overrides.employeeId ?? `PW${faker.string.alphanumeric(8)}`; // unique, đúng 10 ký tự
      const empNumber = await pim.createEmployee({ firstName, lastName, employeeId });
      created.push(empNumber);
      return { empNumber, employeeId, firstName, lastName };
    },
  });
  // Dọn dẹp dù test pass hay fail. Không assert, vì test có thể đã tự xóa trên UI.
  if (created.length) await adminApi.delete(`${API}/pim/employees`, { data: { ids: created } });
},
```

```ts
// tests/api/pim-employees.spec.ts
import { test, expect } from '@fixtures';
import { z } from 'zod';
import { API } from '@utils/routes';

const Employee = z.object({
  empNumber: z.number(),
  employeeId: z.string().nullable(),
  firstName: z.string(),
  middleName: z.string().nullable(),
  lastName: z.string(),
  terminationId: z.number().nullable(),
});
const EmployeeList = z.object({
  data: z.array(Employee),
  meta: z.object({ total: z.number() }),
});

test('GET /pim/employees trả về danh sách đúng schema', { tag: '@smoke' }, async ({ adminApi }) => {
  const res = await adminApi.get(`${API}/pim/employees`, { params: { limit: 5, offset: 0 } });
  await expect(res).toBeOK();
  const body = EmployeeList.parse(await res.json());
  expect(body.data.length).toBeLessThanOrEqual(5);
});

test('không có phiên đăng nhập thì trả về 401', async ({ request }) => {
  const res = await request.get(`${API}/pim/employees`);
  expect(res.status()).toBe(401);
});

test('thiếu firstName và lastName thì trả về 422', async ({ adminApi }) => {
  const res = await adminApi.post(`${API}/pim/employees`, { data: {} });
  expect(res.status()).toBe(422);
  const body = await res.json();
  expect(body.error.data.invalidParamKeys).toEqual(expect.arrayContaining(['firstName', 'lastName']));
});
```

```ts
// tests/ui/pim/delete-employee.spec.ts: hybrid API + UI
import { test, expect } from '@fixtures';
import { confirmDelete, toast } from '@components/oxd';

test('xóa nhân viên trên UI', async ({ employees, employeeListPage, page }) => {
  const emp = await employees.create();          // tạo nhanh qua API, có employeeId riêng

  await employeeListPage.goto();
  await employeeListPage.search({ employeeId: emp.employeeId });
  const row = employeeListPage.rowByText(emp.employeeId);
  await expect(row).toHaveCount(1);
  await row.locator('.bi-trash').click();
  await confirmDelete(page);

  await expect(toast(page)).toBeVisible();
  await expect(row).toHaveCount(0);
});
```

> Cài thêm: `npm i -D @faker-js/faker zod`

**Hoàn thành khi**

- [ ] Có ít nhất 20 test API, có kiểm tra schema
- [ ] Đăng nhập bằng HTTP chạy được cho admin; seed chạy lại nhiều lần vẫn an toàn
- [ ] Sau khi chạy cả suite, local không còn nhân viên rác `PW...`

---

### Tuần 7: Nhiều vai trò và phân quyền

**Kiến thức**

- `storageState` theo từng vai trò; setup project và `dependencies`; ghi đè bằng `test.use({ storageState })`.
- Chạy test ở trạng thái chưa đăng nhập: `test.use({ storageState: { cookies: [], origins: [] } })`.
- **Nhiều vai trò trong một test:** mỗi vai trò một `browser.newContext({ storageState })`.
- Vai trò trong OrangeHRM:
  - Hai vai trò chính: **Admin** và **ESS**.
  - Vai trò ngầm: một ESS có cấp dưới (report-to) sẽ trở thành **Supervisor**.
  - Ngoài ra còn Hiring Manager, Interviewer…

**Làm trên dự án**

1. Viết `tests/setup/roles.setup.ts` đăng nhập ESS và Supervisor (dùng tài khoản đã seed ở tuần 6):

```ts
// tests/setup/roles.setup.ts: chạy sau seed
import { test as setup } from '@playwright/test';
import { loginViaHttp } from '@api/auth';

const roles = [
  { name: 'ess', username: process.env.ESS_USERNAME, password: process.env.ESS_PASSWORD },
  { name: 'supervisor', username: process.env.SUPERVISOR_USERNAME, password: process.env.SUPERVISOR_PASSWORD },
];

for (const role of roles) {
  setup(`đăng nhập ${role.name}`, async ({ playwright, baseURL }) => {
    setup.skip(!role.username, `Chưa cấu hình tài khoản ${role.name} cho môi trường này`);
    const ctx = await playwright.request.newContext({ baseURL });
    await loginViaHttp(ctx, role.username!, role.password!);
    await ctx.storageState({ path: `.auth/${role.name}.json` });
    await ctx.dispose();
  });
}
```
2. **Tự đăng nhập từng vai trò và quan sát:** mỗi vai trò thấy những menu nào, vào URL nào thì bị chặn, xem được dữ liệu của ai. Ghi lại thành `docs/permission-matrix.md`.
3. Chuyển ma trận đó thành `data/permissions.ts` và viết test data-driven.
4. Test truy cập trực tiếp URL không được phép (ví dụ ESS mở `/admin/viewSystemUsers`). Tự quan sát hệ thống phản ứng thế nào, rồi viết assertion.
5. My Info: ESS sửa hồ sơ của chính mình được; Supervisor xem được thông tin cấp dưới.
6. Gắn tag `@local` cho các test cần ESS hoặc Supervisor. Khi chạy trên demo thì bỏ qua bằng `--grep-invert @local`.

```ts
// data/permissions.ts: danh sách menu của admin đã kiểm chứng; ESS và Supervisor bạn tự quan sát rồi điền
export const menuByRole: Record<string, string[]> = {
  admin: ['Admin', 'PIM', 'Leave', 'Time', 'Recruitment', 'My Info', 'Performance',
          'Dashboard', 'Directory', 'Maintenance', 'Claim', 'Buzz'],
  ess: [/* tự quan sát và điền */],
  supervisor: [/* tự quan sát và điền */],
};
```

```ts
// tests/ui/permissions/menu.spec.ts
import { test, expect } from '@fixtures';
import { menuByRole } from '@data/permissions';
import { ROUTES } from '@utils/routes';

for (const [role, menus] of Object.entries(menuByRole)) {
  test.describe(`Menu của vai trò ${role}`, { tag: role === 'admin' ? [] : ['@local'] }, () => {
    test.use({ storageState: `.auth/${role}.json` });

    test(`thấy đúng ${menus.length} mục menu`, async ({ page }) => {
      await page.goto(ROUTES.dashboard);
      const sidepanel = page.getByRole('navigation', { name: 'Sidepanel' });
      await expect(sidepanel.locator('.oxd-main-menu-item')).toHaveText(menus); // đúng cả thứ tự
    });
  });
}
```

**Hoàn thành khi**

- [ ] Test UI không phải đăng nhập lại qua giao diện
- [ ] Có `permission-matrix.md` và ít nhất 8 test phân quyền
- [ ] Biết khi nào dùng `test.use({ storageState })`, khi nào dùng `browser.newContext()`

---

### Tuần 8: Data-driven và thiết kế test

**Kiến thức**

- Tham số hóa test bằng vòng lặp trên mảng dữ liệu; dữ liệu từ JSON.
- Áp dụng **EP, BVA, bảng quyết định** để thiết kế dữ liệu.
- Upload file: `setInputFiles` với file thật hoặc với **buffer tạo ngay trong test** (để tạo file đúng kích thước biên).
- Dữ liệu unique (timestamp + chuỗi ngẫu nhiên) để chạy song song an toàn.

**Làm trên dự án** (chạy local)

1. **Add Employee:** bỏ trống, độ dài tên, Employee Id trùng, độ dài Employee Id (thử 10 và 11 ký tự; API đã được kiểm chứng là từ chối 11 ký tự, còn UI báo gì thì bạn tự quan sát), bật "Create Login Details" rồi kiểm tra validation username và mật khẩu.
2. **Admin > Users:** tự quan sát các luật (độ dài tối thiểu, mật khẩu xác nhận phải khớp, username trùng…), lập bảng quyết định rồi viết test data-driven.
3. **Admin > Job > Pay Grades:** khoảng lương min/max (max nhỏ hơn min, bằng min, số âm, chữ).
4. **Upload ảnh nhân viên** (giao diện ghi *"Accepts jpg, .png, .gif up to 1MB"*) và **CV ứng viên** (*".docx, .doc, .odt, .pdf, .rtf, .txt up to 1MB"*): kiểm tra định dạng hợp lệ/không hợp lệ và BVA quanh mốc 1MB.
5. **Maintenance > Purge Records:** phải nhập lại mật khẩu admin (trang "Administrator Access"). Thử mật khẩu sai và đúng.
6. Ghi các quy tắc tìm được vào `docs/business-rules.md`.

```ts
// tests/ui/pim/photo-upload.spec.ts: BVA kích thước file
import { test, expect } from '@fixtures';
import { ROUTES } from '@utils/routes';

const KB = 1024;
// Câu hỏi BVA cần tự trả lời: "1MB" là 1.000.000 hay 1.048.576 byte?
const cases = [
  { bytes: 1_000_000, label: '1.000.000 byte' },
  { bytes: 1024 * KB, label: '1.048.576 byte (đúng 1MiB)' },
  { bytes: 1024 * KB + 1, label: '1MiB + 1 byte' },
];

for (const c of cases) {
  test(`upload ảnh ${c.label}`, { tag: '@local' }, async ({ page }) => {
    await page.goto(ROUTES.addEmployee);
    await page.locator('input[type="file"]').setInputFiles({
      name: 'avatar.png',
      mimeType: 'image/png',
      buffer: Buffer.alloc(c.bytes),
    });
    // Tự quan sát: mốc nào bị từ chối, thông báo là gì? Rồi viết assertion.
  });
}
```

**Hoàn thành khi**

- [ ] Có ít nhất 15 test data-driven
- [ ] `business-rules.md` ghi lại ít nhất 10 quy tắc tự tìm ra
- [ ] Trả lời được câu hỏi BVA "1MB là bao nhiêu byte" bằng bằng chứng từ test

---

### Tuần 9: Nghiệp vụ 1, quy trình nghỉ phép (Leave)

**Kiến thức**

- Test E2E cho **quy trình nhiều vai trò**: 2 browser context trong 1 test; `test.step` cho từng bước.
- Kỹ thuật **chuyển trạng thái**. Leave có các trạng thái (đã kiểm chứng): `Pending Approval`, `Scheduled`, `Rejected`, `Cancelled`, `Taken`.
- **Cô lập dữ liệu:** nhiều test cùng xin nghỉ cho một nhân viên vào cùng ngày sẽ đụng nhau. Hoặc mỗi test dùng một nhân viên riêng (tạo qua API), hoặc mỗi test dùng một ngày riêng.

**Điều kiện trước** (seed ở tuần 6, chạy local): đã cấu hình Leave Period; có Leave Type `PW Annual`; Work Week là thứ 2 tới thứ 6; ESS đã được cấp entitlement; Supervisor là quản lý của ESS.

**Làm trên dự án**

1. ESS xin nghỉ 1 ngày → trạng thái `Pending Approval` trong My Leave.
2. Supervisor duyệt → `Scheduled`. Supervisor từ chối → `Rejected`. ESS tự hủy → `Cancelled`.
3. Admin dùng **Assign Leave** cho nhân viên → tự quan sát trạng thái.
4. **Tính số ngày:**
   - Xin nghỉ từ thứ 6 tới thứ 2 (qua cuối tuần) → mấy ngày?
   - Thêm một ngày lễ trong khoảng nghỉ → có bị trừ không?
   - Nửa ngày (Partial Days) → bao nhiêu?
5. **Số dư phép:** ô "Leave Balance" trên trang Apply thay đổi thế nào sau khi cấp entitlement, sau khi xin, sau khi bị từ chối. Tự rút ra công thức, ghi vào `business-rules.md`, rồi kiểm chứng bằng test.
6. Xin nghỉ trùng ngày đã xin, và xin vượt số dư → tự quan sát hành vi.

```ts
// tests/ui/leave/approve-flow.spec.ts
import { test, expect } from '@fixtures';
import { choose, fillDate, toast } from '@components/oxd';
import { ROUTES } from '@utils/routes';

test('ESS xin nghỉ, Supervisor duyệt, trạng thái chuyển sang Scheduled',
  { tag: ['@local', '@e2e'] },
  async ({ browser, baseURL }) => {
    const leaveDate = new Date(2027, 2, 10); // mỗi test một ngày riêng để tránh trùng

    const essCtx = await browser.newContext({ baseURL, storageState: '.auth/ess.json' });
    const supCtx = await browser.newContext({ baseURL, storageState: '.auth/supervisor.json' });
    const ess = await essCtx.newPage();
    const sup = await supCtx.newPage();

    await test.step('ESS xin nghỉ 1 ngày', async () => {
      await ess.goto(ROUTES.applyLeave);
      await choose(ess, 'Leave Type', 'PW Annual');
      await fillDate(ess, 'From Date', leaveDate);
      await fillDate(ess, 'To Date', leaveDate);
      await ess.getByRole('button', { name: 'Apply' }).click();
      await expect(toast(ess)).toBeVisible();          // tự quan sát nội dung toast rồi assert chặt hơn
    });

    await test.step('Supervisor duyệt trong Leave List', async () => {
      await sup.goto(ROUTES.leaveList);
      // tìm dòng của ESS theo tên + ngày, bấm nút duyệt
    });

    await test.step('ESS thấy trạng thái Scheduled', async () => {
      await ess.goto(ROUTES.myLeave);
      // kiểm tra dòng tương ứng có chữ "Scheduled"
    });

    await essCtx.close();
    await supCtx.close();
  });
```

**Hoàn thành khi**

- [ ] Có đủ các nhánh chuyển trạng thái của Leave (duyệt, từ chối, hủy)
- [ ] Ít nhất 4 test tính số ngày/số dư, có công thức ghi trong `business-rules.md`
- [ ] Chạy song song 2 lần liên tiếp không đụng dữ liệu

---

### Tuần 10: Nghiệp vụ 2 (Recruitment, Claim) và mock network

**Kiến thức**

- `page.route`: `fulfill` để mock, `abort`, sửa response bằng `route.fetch()`; ghi và phát lại bằng `routeFromHAR`.
- `waitForResponse` / `waitForRequest`; download (`waitForEvent('download')`).
- Khi nào nên mock, khi nào không: mock để kiểm tra cách UI xử lý lỗi và dữ liệu đặc biệt; **không** mock khi đang kiểm tra nghiệp vụ thật.

**Làm trên dự án** (chạy local)

1. **Recruitment:** Admin tạo vacancy; thêm ứng viên kèm upload CV; đi hết quy trình: `Application Initiated` → `Shortlisted` → `Interview Scheduled` → `Interview Passed` → `Job Offered` → `Hired`. Thêm các nhánh `Rejected`, `Interview Failed`, `Offer Declined`. Tự quan sát: ứng viên `Hired` có được tạo thành nhân viên trong PIM không? Tải CV về và kiểm tra tên file.
2. **Claim:** cấu hình Event và Expense Type; ESS tạo claim (Event, Currency, Remarks), thêm nhiều khoản chi, rồi Submit. Kiểm tra **tổng tiền = tổng các khoản chi**. Admin duyệt và Pay. Trạng thái: `Initiated` → `Submitted` → `Approved` / `Rejected` → `Paid`, ngoài ra có `Cancelled`.
3. **(Tùy chọn)** Time: timesheet nộp rồi duyệt. Performance: tạo review cho nhân viên.
4. **Mock API:** bảng PIM rỗng; API lỗi 500; tên nhân viên cực dài; quan sát UI xử lý thế nào.
5. Bài phụ cho những gì OrangeHRM không có (iframe, nhiều tab, JS alert, kéo-thả): làm trên https://the-internet.herokuapp.com

```ts
// tests/ui/pim/network-mock.spec.ts
import { test, expect } from '@fixtures';
import { dataRows } from '@components/oxd';
import { ROUTES } from '@utils/routes';

const EMPLOYEES_API = /\/api\/v2\/pim\/employees\?/;

test('bảng PIM hiển thị đúng khi API trả về danh sách rỗng', async ({ page }) => {
  await page.route(EMPLOYEES_API, (route) =>
    route.fulfill({ json: { data: [], meta: { total: 0 }, rels: [] } }),
  );
  await page.goto(ROUTES.pimList);
  await expect(dataRows(page)).toHaveCount(0);
  // Bài tập: dòng "Records Found" và toast hiển thị gì? Thêm assertion cho chúng.
});

test('UI xử lý được khi API lỗi 500', async ({ page }) => {
  await page.route(EMPLOYEES_API, (route) => route.fulfill({ status: 500, json: { error: 'boom' } }));
  await page.goto(ROUTES.pimList);
  // Tự quan sát: có thông báo lỗi không? Nếu không có thì ghi nhận thành bug UX.
});

test('tên nhân viên rất dài không làm vỡ bảng', async ({ page }) => {
  await page.route(EMPLOYEES_API, async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    json.data[0].lastName = 'Nguyễn'.repeat(40);
    await route.fulfill({ response, json });
  });
  await page.goto(ROUTES.pimList);
  await expect(dataRows(page).first()).toContainText('NguyễnNguyễn');
});
```

**Hoàn thành khi**

- [ ] Quy trình Recruitment và Claim có đủ nhánh thành công lẫn thất bại
- [ ] Có ít nhất 3 test mock network và 1 test download
- [ ] Đã làm xong bài phụ iframe, nhiều tab, kéo-thả trên the-internet

---

### Tuần 11: Visual, accessibility, ARIA snapshot, localization

**Kiến thức**

- `toHaveScreenshot`: baseline, `mask`, `maxDiffPixelRatio`, `--update-snapshots`.
  - Ảnh chụp trên Windows và Linux khác nhau → baseline nên sinh trong Docker/Linux (Phụ lục C).
  - **Dữ liệu động làm ảnh chụp không ổn định** → "đóng băng" dữ liệu API bằng HAR.
- `toMatchAriaSnapshot`: kiểm tra cấu trúc trợ năng.
- `@axe-core/playwright`: quét WCAG 2 A/AA.
- **i18n và cấu hình toàn hệ thống:** đổi ngôn ngữ hoặc định dạng ngày thì test có còn chạy không?

**Làm trên dự án** (chạy local)

1. Ghi HAR cho các API của Dashboard một lần (`update: true`), sau đó phát lại để chụp Dashboard ổn định.
2. ARIA snapshot cho menu bên trái (`navigation` tên `Sidepanel`, đã kiểm chứng).
3. Quét a11y các trang Login, Dashboard, Add Employee. **Rất có thể sẽ ra lỗi thật**, vì nhiều ô nhập không gắn nhãn (chính là lý do `getByLabel` không chạy được). Đính kèm kết quả vào report và viết bug report a11y.
4. **Corporate Branding:** đổi màu chính, kiểm tra bằng `toHaveCSS` trên một phần tử dùng màu đó, rồi khôi phục mặc định trong teardown.
5. **Localization:** đổi định dạng ngày (ví dụ sang `dd-mm-yyyy`) rồi chạy lại test Leave. Helper `fillDate` đọc placeholder nên vẫn phải chạy đúng. Đổi ngôn ngữ giao diện → những test dựa vào chữ tiếng Anh sẽ vỡ. Ghi lại bài học về chiến lược locator.

```ts
// tests/visual/dashboard.spec.ts
import { test, expect } from '@fixtures';
import { ROUTES } from '@utils/routes';

test('Dashboard ổn định khi dữ liệu được đóng băng bằng HAR', { tag: ['@visual', '@local'] }, async ({ page }) => {
  // Lần đầu đổi update thành true để ghi HAR, sau đó để false để phát lại
  await page.routeFromHAR('data/har/dashboard.har', { url: /\/api\/v2\/dashboard\//, update: false });
  await page.goto(ROUTES.dashboard);
  await expect(page).toHaveScreenshot('dashboard.png', {
    fullPage: true,
    mask: [page.locator('.oxd-userdropdown-name')],
  });
});

test('cấu trúc trợ năng của menu trái', async ({ page }) => {
  await page.goto(ROUTES.dashboard);
  // Lần đầu chạy với --update-snapshots để sinh file .aria.yml, đọc kỹ rồi mới commit
  await expect(page.getByRole('navigation', { name: 'Sidepanel' })).toMatchAriaSnapshot();
});
```

```ts
// tests/a11y/pages.a11y.spec.ts
import { test, expect } from '@fixtures';
import AxeBuilder from '@axe-core/playwright';
import { ROUTES } from '@utils/routes';

test('trang Add Employee: không có lỗi a11y mức critical', async ({ page }, testInfo) => {
  await page.goto(ROUTES.addEmployee);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  await testInfo.attach('axe-violations', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });
  const critical = results.violations.filter((v) => v.impact === 'critical');
  expect(critical.map((v) => v.id)).toEqual([]);
});
```

> Cài thêm: `npm i -D @axe-core/playwright`

**Hoàn thành khi**

- [ ] Visual test chạy `--repeat-each=5` không fail lần nào
- [ ] Có bug report a11y kèm bằng chứng từ axe
- [ ] Test Leave vẫn pass sau khi đổi định dạng ngày

---

### Tuần 12: Debug, flaky test và báo cáo

**Kiến thức**

- **Debug:** Trace Viewer, time-travel trong UI mode, `--debug`, `page.pause()`, breakpoint trong VS Code.
- **Nguyên nhân flaky hay gặp ở OrangeHRM:**
  - Bảng đang tải mà đã đọc dữ liệu.
  - Autocomplete còn hiện "Searching....".
  - **Toast che nút** → lỗi "element intercepts pointer events".
  - Spinner loading.
  - Demo chậm.
  - Dữ liệu dùng chung giữa các test.
- Công cụ: `retries`, `--repeat-each`, `--fail-on-flaky-tests`; các mức timeout.
- **Reporter:** `html`, `list`, `junit`, `blob`; Allure (`allure-playwright`); `testInfo.attach`.

**Làm trên dự án**

1. Chạy cả suite trên local với `--repeat-each=5`. Test nào flaky thì ghi vào `docs/flaky-log.md` (triệu chứng, nguyên nhân gốc, cách sửa) rồi sửa tận gốc. **Không tăng timeout cho qua.**
2. Cố ý làm hỏng helper `choose()`, sau đó dùng trace để tìm lỗi trong vòng 5 phút.
3. Thêm Allure report; viết `test.step` rõ ràng để người không biết code đọc report vẫn hiểu luồng Leave.

**Hoàn thành khi**

- [ ] Không còn test flaky sau 5 lần chạy lặp
- [ ] `flaky-log.md` có ít nhất 3 mục
- [ ] Người không biết code đọc report vẫn hiểu được test nào hỏng và hỏng ở đâu

---

### Tuần 13: CI/CD với GitHub Actions

**Kiến thức**

- Workflow, job, step, `secrets`/`vars`, `matrix`, artifact, `schedule`, `workflow_dispatch`.
- Chạy gì ở đâu:
  - PR và nightly: chạy `@smoke` trên **demo công cộng** (chỉ đọc, ít worker).
  - Full suite: chạy trên local, hoặc trên CI theo thử thách nâng cao bên dưới.
- Sharding và `merge-reports` (đọc docs, áp dụng khi suite đủ lớn).

**Làm trên dự án**

1. Tạo secrets `ADMIN_USERNAME` và `ADMIN_PASSWORD` trong repo GitHub.
2. Tạo `.github/workflows/playwright.yml` theo Phụ lục B (dùng project `smoke` trong config).
3. Bật branch protection: PR phải qua check mới được merge. Thêm badge CI vào README.
4. **Thử thách nâng cao:** trong CI, chạy `docker compose up` cho OrangeHRM; dùng chính Playwright để **tự động hóa trình cài đặt** (`tests/setup/install.setup.ts`); chạy seed; rồi chạy full suite. Đây là bài tập rất tốt về form nhiều bước và chờ hệ thống sẵn sàng.

**Hoàn thành khi**

- [ ] CI xanh; tải được report từ artifact
- [ ] PR bị chặn merge khi có test đỏ

---

### Tuần 14: Capstone (regression giữa 2 phiên bản, săn bug, portfolio)

**Làm trên dự án**

1. **Regression test khi nâng cấp phiên bản**, một tình huống rất hay gặp ở công ty:
   - Dựng thêm OrangeHRM **5.8** ở cổng 8081: copy thư mục `orangehrm-local` thành `orangehrm-58`, đổi image thành `orangehrm/orangehrm:5.8` và cổng thành `8081:80`. Tên thư mục khác nhau nên volume cũng tách riêng.
   - Chạy cùng một suite trên cả hai bản. Mỗi khác biệt cần phân loại: bug mới, thay đổi có chủ đích, hay test viết chưa chắc.
2. **Exploratory testing** 2–3 giờ vào các vùng rủi ro: tính ngày phép, phân quyền, upload, cấu hình. Mỗi bug tìm được thì viết bug report và thêm test tự động.
3. Tra GitHub issues của OrangeHRM xem bug đã có ai báo chưa. Nếu là bug thật và chưa có ai báo, bạn có thể báo lên (theo hướng dẫn đóng góp của dự án).
4. Hoàn thiện README: giới thiệu, kiến trúc, cách chạy trên demo và local, chiến lược test, ma trận phân quyền, coverage, ảnh chụp report, bài học rút ra. Gắn tag `v1.0.0`.
5. **(Tùy chọn)** Thử **Playwright MCP** hoặc **Playwright Test Agents** (planner, generator, healer) để AI sinh test cho một module, rồi **so sánh với code tự viết**: AI có xử lý được 4 cái bẫy của OrangeHRM không?

**Ví dụ thật để luyện viết bug report.** Lúc khảo sát demo 5.9.1 cho tài liệu này, tôi gặp hiện tượng sau. Hãy **tự tái hiện** trước khi báo cáo.

```markdown
**ID:** BUG-001
**Tiêu đề:** [PIM] Tìm theo Employee Id quá dài: bảng trống nhưng số đếm vẫn hiện tổng cũ
**Môi trường:** OrangeHRM OS 5.9.1 (demo), Edge/Chromium, Windows 11
**Mức độ:** Minor | **Ưu tiên:** Medium
**Các bước:**
1. Đăng nhập Admin, vào PIM > Employee List
2. Nhập Employee Id = "zz-khong-ton-tai-999" (20 ký tự), bấm Search
**Kết quả mong đợi:** Báo lỗi validation ngay tại ô nhập (ví dụ "Should not exceed 10 characters"), hoặc bảng trống kèm "No Records Found"
**Kết quả thực tế:** Toast "Error: Invalid Parameter"; bảng trống nhưng dòng đếm vẫn hiện "(244) Records Found"
**Bằng chứng:** trace.zip, screenshot.png
**Test phát hiện:** tests/ui/pim/search.spec.ts › "tìm theo Employee Id quá dài"
```

**Tự luyện câu hỏi phỏng vấn**

1. Playwright khác Selenium và Cypress ở những điểm nào?
2. Vì sao `getByLabel` không dùng được trên OrangeHRM, và bạn xử lý thế nào?
3. Auto-waiting hoạt động ra sao? Vì sao vẫn phải chờ response sau khi bấm Search?
4. Fixture khác `beforeEach` thế nào? Fixture `employees` của bạn dọn dữ liệu ra sao?
5. Bạn xử lý đăng nhập cho 3 vai trò thế nào? Vì sao đăng nhập bằng HTTP nhanh hơn?
6. Làm sao test một quy trình cần 2 người dùng cùng lúc?
7. Kể về một test flaky bạn từng sửa: nguyên nhân là gì, sửa ra sao?
8. Khi nào nên mock API, khi nào không nên?
9. Bạn đảm bảo test chạy song song không đụng dữ liệu nhau bằng cách nào?
10. Bạn làm regression test khi nâng cấp phiên bản phần mềm như thế nào?

**Hoàn thành khi**

- [ ] Có báo cáo so sánh 5.8 và 5.9.1, cùng ít nhất 5 bug report
- [ ] Repo đã public, sẵn sàng đưa vào CV; tự trình bày được dự án trong 5 phút

---

## 6. Quy ước và best practices

1. **Mỗi test độc lập:** không phụ thuộc test khác, không phụ thuộc thứ tự chạy, **không dựa vào dữ liệu có sẵn trên demo**.
2. **Setup bằng API, kiểm tra bằng UI.** Tạo nhân viên, user, entitlement qua API; chỉ đi qua UI ở phần đang thực sự kiểm tra.
3. **Mỗi test tự dọn dữ liệu của mình** (fixture có teardown), dù pass hay fail.
4. **Ưu tiên locator theo cách người dùng nhìn thấy.** Khi thư viện giao diện không hỗ trợ (như oxd), gói cách xử lý vào **một helper duy nhất** (`oxd.ts`).
5. **Chỉ dùng web-first assertion.** Không bao giờ dùng `waitForTimeout`. Khi bảng tải qua API thì dùng `waitForResponse` hoặc `toPass`.
6. **Không hardcode** định dạng ngày, URL hay tài khoản. Đọc placeholder, `ROUTES` và `.env`.
7. **Page Object chỉ chứa locator và hành động.** Assertion nghiệp vụ đặt trong test.
8. **Tag rõ ràng:** `@smoke`, `@e2e`, `@local`, `@visual`.
9. **Không commit** `.env.*` (trừ `.env.example`), `.auth/`, `test-results/`, `playwright-report/`.
10. **Bắt buộc `await`:** bật rule lint `no-floating-promises` và `playwright/missing-playwright-await`.
11. **Ghi lại quy tắc nghiệp vụ** trước khi viết test (`business-rules.md`). Test phải kiểm chứng quy tắc, không chỉ "bấm cho chạy".
12. **Commit nhỏ, message rõ ràng,** ví dụ: `test(leave): kiểm tra số ngày khi xin nghỉ qua cuối tuần`.

---

## 7. Lỗi thường gặp với OrangeHRM

| Triệu chứng | Nguyên nhân | Cách xử lý |
|---|---|---|
| `getByLabel('...')` không tìm thấy gì | Nhãn không gắn với ô nhập | Dùng `field()` / `input()` trong `oxd.ts` |
| `selectOption()` báo lỗi "not a select element" | Dropdown là div tự vẽ | Dùng `choose()` |
| Autocomplete chọn nhầm hoặc timeout | Option "Searching...." hiện trước kết quả thật | Click option theo tên cụ thể (`autocomplete()`) |
| Ngày bị lưu sai tháng | Demo dùng `yyyy-dd-mm` | Đọc placeholder rồi định dạng ngày (`fillDate()`) |
| `element intercepts pointer events` | Toast hoặc spinner đang che nút | Chờ toast ẩn đi (`await expect(toast(page)).toBeHidden()`) hoặc chờ spinner biến mất |
| Kiểm tra trúng dữ liệu cũ của bảng | Chưa chờ API trả về | `waitForResponse` trước khi bấm, hoặc `toPass` |
| `strict mode violation` | Locator khớp nhiều phần tử (ví dụ 2 thẻ `navigation`) | Thêm name: `getByRole('navigation', { name: 'Sidepanel' })` |
| Chạy local thì xanh, chạy demo thì đỏ | Dữ liệu demo bị người khác sửa; demo chậm | Không dựa vào dữ liệu demo; tăng timeout cho project demo; tag `@local` |
| API trả 401 "Session expired" | Phiên hết hạn hoặc thiếu `storageState` | Chạy lại setup project; kiểm tra `adminApi` có dùng `.auth/admin.json` |
| Test làm hỏng nhau khi chạy song song | Dùng chung nhân viên hoặc ngày nghỉ | Mỗi test tự tạo dữ liệu riêng qua fixture |
| Mở http://localhost:8080 lại ra trình cài đặt | Container bị xóa bằng `down` (không có volume web) | Dùng `stop`/`start`, hoặc giữ volume `ohrm_web` như trong compose mẫu |

---

## 8. Cheat sheet lệnh

```powershell
# Playwright
npx playwright test                           # chạy tất cả (mặc định trên demo)
$env:ENV="local"; npx playwright test         # chạy trên Docker local
npx playwright test --project=smoke           # chỉ chạy smoke
npx playwright test --grep @e2e               # lọc theo tag
npx playwright test --grep-invert @local      # bỏ các test chỉ chạy được trên local
npx playwright test tests/ui/leave            # chạy một thư mục
npx playwright test --ui                      # UI mode
npx playwright test --debug                   # Playwright Inspector
npx playwright test --last-failed             # chạy lại các test vừa fail
npx playwright test --repeat-each=5           # săn test flaky
npx playwright test --update-snapshots        # cập nhật baseline
npx playwright codegen http://localhost:8080
npx playwright show-report
npx playwright show-trace test-results/.../trace.zip

# Docker (trong thư mục orangehrm-local)
docker compose up -d                          # khởi động
docker compose stop                           # tạm dừng, giữ dữ liệu
docker compose start                          # chạy lại
docker compose logs -f orangehrm              # xem log
docker compose down -v                        # xóa sạch (phải cài lại)
```

---

## 9. Tài liệu tham khảo

**OrangeHRM**

- Demo: https://opensource-demo.orangehrmlive.com
- Mã nguồn: https://github.com/orangehrm/orangehrm
- Docker image chính thức: https://hub.docker.com/r/orangehrm/orangehrm
- Hướng dẫn sử dụng (để hiểu nghiệp vụ): https://starterhelp.orangehrm.com
- Tài liệu API: https://orangehrm.github.io/orangehrm-api-doc/ (tham khảo thêm; nguồn chính vẫn là tab Network)

**Playwright (chính thức, đọc theo từng tuần)**

- Bắt đầu: https://playwright.dev/docs/intro
- Best practices: https://playwright.dev/docs/best-practices
- Locators: https://playwright.dev/docs/locators
- Assertions: https://playwright.dev/docs/test-assertions
- Page Object Model: https://playwright.dev/docs/pom
- Fixtures: https://playwright.dev/docs/test-fixtures
- Authentication (nhiều vai trò): https://playwright.dev/docs/auth
- Browser contexts: https://playwright.dev/docs/browser-contexts
- Parameterize: https://playwright.dev/docs/test-parameterize
- API testing: https://playwright.dev/docs/api-testing
- Mock API và HAR: https://playwright.dev/docs/mock
- Visual comparisons: https://playwright.dev/docs/test-snapshots
- ARIA snapshots: https://playwright.dev/docs/aria-snapshots
- Accessibility testing: https://playwright.dev/docs/accessibility-testing
- Trace viewer: https://playwright.dev/docs/trace-viewer
- CI: https://playwright.dev/docs/ci-intro và Sharding: https://playwright.dev/docs/test-sharding
- Test agents (AI): https://playwright.dev/docs/test-agents
- Release notes: https://playwright.dev/docs/release-notes

**Nền tảng**

- JavaScript: https://javascript.info
- TypeScript Handbook: https://www.typescriptlang.org/docs/handbook/intro.html
- ISTQB Foundation Level (CTFL) syllabus

**Bài phụ**

- The Internet (iframe, nhiều tab, alert, kéo-thả): https://the-internet.herokuapp.com

---

## 10. Học gì sau lộ trình

- **Một ERP lớn hơn:** Odoo Community hoặc ERPNext, với luồng nghiệp vụ xuyên nhiều phân hệ (bán hàng → kho → kế toán).
- **Ngôn ngữ khác:** Playwright cho Python (pytest) hoặc Java/C#, nếu công ty bạn nhắm tới dùng các ngôn ngữ đó.
- **Performance:** k6 cho API v2 của OrangeHRM. **Security cơ bản:** OWASP Juice Shop.
- **Mobile app:** OrangeHRM có app trên Android/iOS, có thể luyện Appium.
- **Quản lý test:** Jira + Xray/Zephyr, đẩy kết quả từ CI lên.
- **Chứng chỉ:** ISTQB CTFL, rồi tới CTAL-TAE (Test Automation Engineering).

---

## Phụ lục A: `playwright.config.ts` hoàn chỉnh

```ts
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({ path: `.env.${process.env.ENV || 'demo'}` });
const isDemo = (process.env.ENV || 'demo') === 'demo';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: isDemo ? 2 : 4,                 // demo công cộng: nhẹ tay
  timeout: isDemo ? 90_000 : 45_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI
    ? [['html', { open: 'never' }], ['github']]
    : [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: process.env.BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // Thứ tự: đăng nhập admin → seed (chỉ local) → đăng nhập ESS/Supervisor (bỏ qua nếu chưa cấu hình)
    { name: 'setup-admin', testMatch: /admin\.setup\.ts/ },
    { name: 'seed', testMatch: /seed\.setup\.ts/, dependencies: ['setup-admin'] },
    { name: 'setup-roles', testMatch: /roles\.setup\.ts/, dependencies: ['seed'] },
    {
      name: 'api',
      testDir: './tests/api',
      dependencies: ['setup-roles'],
    },
    {
      name: 'chromium',
      testIgnore: '**/api/**',
      use: { ...devices['Desktop Chrome'], storageState: '.auth/admin.json' },
      dependencies: ['setup-roles'],
    },
    {
      name: 'smoke',                       // dùng cho CI trên demo: chỉ cần admin
      grep: /@smoke/,
      grepInvert: /@local/,
      use: { ...devices['Desktop Chrome'], storageState: '.auth/admin.json' },
      dependencies: ['setup-admin'],
    },
    {
      name: 'mobile',
      testIgnore: '**/api/**',
      grep: /@smoke/,
      grepInvert: /@local/,
      use: { ...devices['Pixel 7'], storageState: '.auth/admin.json' },
      dependencies: ['setup-admin'],
    },
  ],
});
```

> Lệnh `npx playwright test` không chỉ định project sẽ chạy **tất cả** project, kể cả `smoke` và `mobile` (trùng test). Khi làm hằng ngày hãy chỉ định rõ, ví dụ: `npx playwright test --project=chromium --project=api`.

`.gitignore` nên có:

```
node_modules/
test-results/
playwright-report/
blob-report/
allure-results/
allure-report/
.auth/
.env.*
!.env.example
```

---

## Phụ lục B: `.github/workflows/playwright.yml` (smoke trên demo)

```yaml
name: Playwright smoke (demo)

on:
  pull_request:
  push:
    branches: [main]
  schedule:
    - cron: '0 18 * * *'   # 01:00 giờ Việt Nam
  workflow_dispatch:

jobs:
  smoke:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    env:
      ENV: demo
      BASE_URL: https://opensource-demo.orangehrmlive.com
      ADMIN_USERNAME: ${{ secrets.ADMIN_USERNAME }}
      ADMIN_PASSWORD: ${{ secrets.ADMIN_PASSWORD }}
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version: lts/*
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test --project=smoke --project=api
      - uses: actions/upload-artifact@v4
        if: ${{ !cancelled() }}
        with:
          name: playwright-report
          path: playwright-report
          retention-days: 14
```

> Trên CI không có file `.env.demo`, nên các biến được truyền qua `env` của job. Biến đã có sẵn trong môi trường thì `dotenv` sẽ không ghi đè. Nhớ kiểm tra phiên bản mới nhất của các action trên GitHub Marketplace.

---

## Phụ lục C: Sinh baseline visual trên Windows bằng Docker

Baseline sinh trên Windows sẽ không khớp với CI chạy Linux. Vì vậy hãy sinh baseline trong image Playwright chính thức, và **phiên bản image phải trùng với `@playwright/test`** (xem bằng `npx playwright --version`).

OrangeHRM local đang chạy trên máy Windows của bạn, nên bên trong container phải dùng `host.docker.internal` thay cho `localhost`:

```powershell
# Thay v1.XX.0 bằng đúng phiên bản bạn đang dùng.
# Tham số -v /work/node_modules giữ node_modules của Windows không bị ghi đè.
docker run --rm -it `
  -v ${PWD}:/work -v /work/node_modules -w /work `
  -e ENV=local -e BASE_URL=http://host.docker.internal:8080 `
  mcr.microsoft.com/playwright:v1.XX.0-noble `
  bash -c "npm ci && npx playwright test --project=chromium --grep @visual --update-snapshots"
```

Khi chạy hằng ngày trên Windows, bỏ qua visual test bằng `--grep-invert @visual`.

---

> **Chúc bạn học tốt!** OrangeHRM khó hơn các trang luyện tập, nhưng mỗi lần gỡ được một cái bẫy của nó là bạn tiến gần thêm một bước tới công việc thật. Học đều mỗi ngày quan trọng hơn học dồn, và tuần nào cũng có ít nhất một test mới chạy xanh.
