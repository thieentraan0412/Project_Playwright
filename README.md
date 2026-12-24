# Project_Playwright

Học kiểm thử tự động với **Playwright (TypeScript)** qua dự án thật **OrangeHRM**.

- [lotrinh.md](lotrinh.md): lộ trình 14 tuần
- [kienthuc.md](kienthuc.md): kiến thức tuần 1
- [kienthuc-tuan2.md](kienthuc-tuan2.md): kiến thức tuần 2

## Chạy test

```powershell
npm install
npx playwright install chromium
npm test              # chạy tất cả trên demo công cộng
npm run test:smoke    # chỉ các test @smoke
npm run test:ui       # UI mode
npm run report        # mở HTML report
```
