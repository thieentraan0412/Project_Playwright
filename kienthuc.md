# Kiến thức tuần 1

> Tóm tắt ngắn gọn 3 mảng của tuần 1: **Web**, **HTTP**, **Kiểm thử**. Ví dụ lấy từ OrangeHRM demo (https://opensource-demo.orangehrmlive.com, tài khoản `Admin` / `admin123`).

---

## 1. Web cơ bản

### 1.1 HTML và DOM

- **HTML** là mã mô tả trang web, gồm các **thẻ** (tag) và **thuộc tính** (attribute).
  Ví dụ ô Username trên trang đăng nhập OrangeHRM:
  ```html
  <input name="username" placeholder="Username" type="text">
  ```
  Trong đó thẻ là `input`; các thuộc tính là `name`, `placeholder`, `type`.
- **DOM** là cây các phần tử mà trình duyệt dựng lên từ HTML. JavaScript có thể thêm, sửa, xóa phần tử trong DOM bất cứ lúc nào.
  - Giao diện OrangeHRM do Vue vẽ ra **sau khi** trang tải xong, và dữ liệu bảng về sau đó nữa.
  - Vì vậy test luôn phải **chờ** phần tử xuất hiện. Playwright tự chờ giúp bạn.
- **Role (vai trò):** mỗi phần tử có một vai trò theo chuẩn trợ năng, như `button`, `link`, `textbox`, `table`, `row`, `cell`. Playwright tìm phần tử theo vai trò bằng `getByRole()`. Đây là cách được khuyên dùng nhất.

### 1.2 CSS selector

Là cú pháp dùng để "chỉ" vào phần tử.

| Selector | Ý nghĩa | Ví dụ |
|---|---|---|
| `input` | Theo tên thẻ | mọi ô nhập |
| `.oxd-toast` | Theo class (dấu chấm) | thông báo toast |
| `#app` | Theo id (dấu thăng) | phần tử có `id="app"` |
| `[name="username"]` | Theo thuộc tính | ô Username |
| `.oxd-input-group input` | Phần tử con nằm bên trong (dấu cách) | ô nhập trong nhóm form |
| `button[type="submit"]` | Kết hợp thẻ và thuộc tính | nút Login |

> Với Playwright, CSS chỉ là **phương án dự phòng**. Ưu tiên `getByRole`, `getByPlaceholder`, `getByText` (học ở tuần 3).

### 1.3 DevTools (bấm F12)

| Tab | Dùng để | Thử ngay trên OrangeHRM |
|---|---|---|
| **Elements** | Xem HTML/DOM của trang | Bấm `Ctrl+F` trong tab này rồi gõ selector `.oxd-main-menu-item` để xem có bao nhiêu phần tử khớp |
| **Console** | Chạy lệnh JavaScript | Gõ `$$('.oxd-main-menu-item').length` → ra `12` (12 menu của Admin) |
| **Network** | Xem các request trang gửi đi | Lọc **Fetch/XHR**, vào menu PIM → thấy `GET .../api/v2/pim/employees?limit=50&offset=0...`. Bấm vào request để xem **Headers**, **Payload**, **Response** |

> Tab **Network** là công cụ quan trọng nhất với dự án này, vì OrangeHRM không có tài liệu API đầy đủ. Muốn biết một thao tác gọi API nào thì cứ thao tác trên UI và nhìn tab Network.

---

## 2. HTTP cơ bản

### 2.1 Request và response

Trình duyệt (hoặc test) gửi **request**, server trả về **response**. Một request gồm: **method**, **URL**, **header**, và có thể có **body**.

### 2.2 Method

| Method | Ý nghĩa | Ví dụ trên OrangeHRM |
|---|---|---|
| `GET` | Lấy dữ liệu | `GET /api/v2/pim/employees`: lấy danh sách nhân viên |
| `POST` | Tạo mới | `POST /api/v2/pim/employees`: tạo nhân viên |
| `PUT` / `PATCH` | Sửa | Sửa hồ sơ nhân viên |
| `DELETE` | Xóa | `DELETE /api/v2/pim/employees` với body `{"ids":[...]}` |

**Query params** là phần sau dấu `?` trên URL, dùng để lọc hoặc phân trang. Ví dụ `?limit=50&offset=0` nghĩa là lấy 50 dòng, bắt đầu từ dòng 0.

### 2.3 Status code

| Nhóm | Ý nghĩa | Hay gặp |
|---|---|---|
| **2xx** | Thành công | `200 OK`. Nhiều API trả `201 Created` khi tạo mới, riêng OrangeHRM trả `200` |
| **3xx** | Chuyển hướng | `302`: đăng nhập xong, server chuyển bạn sang trang dashboard |
| **4xx** | Lỗi phía người gọi | `401` chưa đăng nhập. OrangeHRM trả `{"message":"Session expired"}`<br>`403` không có quyền<br>`404` không tìm thấy<br>`422` dữ liệu không hợp lệ. Ví dụ tạo nhân viên thiếu tên → `"invalidParamKeys": ["firstName","lastName"]` |
| **5xx** | Lỗi phía server | `500 Internal Server Error` |

### 2.4 Header và JSON

- **Header** là thông tin kèm theo request/response. Hay gặp:
  - `Content-Type: application/json`: body là JSON.
  - `Cookie` / `Set-Cookie`: gửi và nhận cookie.
  - `Authorization`: gửi token (nhiều API khác dùng, OrangeHRM thì không).
- **JSON** là định dạng dữ liệu dạng `"khóa": giá trị`. Ví dụ response của OrangeHRM:
  ```json
  {
    "data": { "empNumber": 7, "firstName": "John", "lastName": "Doe", "employeeId": "55555" },
    "meta": [],
    "rels": []
  }
  ```

### 2.5 Cookie, session, CSRF token

- **Session:** khi bạn đăng nhập đúng, server tạo một "phiên" và gửi về một **cookie** chứa mã phiên. Ở mọi request sau, trình duyệt **tự gửi kèm** cookie này, nhờ đó server biết bạn là ai.
  - Không có cookie hợp lệ → API trả `401`.
  - Playwright lưu cookie vào file (**storageState**) để các test sau khỏi phải đăng nhập lại (tuần 6).
- **Token:** nhiều API khác không dùng cookie mà gửi header `Authorization: Bearer <token>`. OrangeHRM API v2 dùng **session cookie**.
- **CSRF token:** là mã bí mật nằm ẩn trong form. Ví dụ form đăng nhập OrangeHRM có `<input type="hidden" name="_token">`. Server chỉ chấp nhận form có đúng mã này, để chống trang web khác giả mạo gửi form thay bạn. Tuần 6 bạn sẽ đọc mã này ra để đăng nhập mà không cần qua giao diện.

---

## 3. Kiến thức kiểm thử

### 3.1 Các mức kiểm thử

| Mức | Kiểm tra cái gì | Ai làm | Ví dụ |
|---|---|---|---|
| **Unit** | Một hàm hoặc class riêng lẻ | Developer | Hàm tính số ngày phép |
| **Integration** | Các phần ghép với nhau, API | Dev / Tester | `POST /pim/employees` lưu đúng vào database |
| **System** | Toàn bộ hệ thống, từ đầu tới cuối | Tester | Nhân viên xin nghỉ → quản lý duyệt → trạng thái đổi |
| **Acceptance** | Có đúng nhu cầu người dùng không | Khách hàng / PO | Phòng nhân sự dùng thử trước khi mua |

### 3.2 Kim tự tháp kiểm thử

```
        /\        UI / E2E   → ít test: chậm, dễ vỡ
       /  \
      /----\      API        → vừa phải: nhanh, ổn định
     /      \
    /--------\    Unit       → nhiều test: rất nhanh, rẻ
```

**Ý nghĩa:** đừng kiểm tra mọi thứ qua giao diện. Trong lộ trình áp dụng như sau: **chuẩn bị dữ liệu bằng API, chỉ kiểm tra bằng UI phần thật sự cần UI**.

### 3.3 Kỹ thuật thiết kế test case

#### a) Phân vùng tương đương (EP: Equivalence Partitioning)

Chia dữ liệu thành các **nhóm cho kết quả giống nhau**, mỗi nhóm chỉ cần thử **1 giá trị**.

Ví dụ: ảnh nhân viên (giao diện ghi *"Accepts jpg, .png, .gif up to 1MB"*)

| Nhóm | Giá trị đại diện | Kỳ vọng |
|---|---|---|
| Định dạng hợp lệ | `avatar.png` | Chấp nhận |
| Định dạng không hợp lệ | `cv.pdf` | Từ chối |

#### b) Phân tích giá trị biên (BVA: Boundary Value Analysis)

Lỗi hay nằm **ở biên**, nên thử giá trị ngay tại biên và sát hai bên biên.

Ví dụ: Employee Id tối đa 10 ký tự

| Giá trị | Kỳ vọng |
|---|---|
| 9 ký tự | Hợp lệ |
| **10 ký tự** | Hợp lệ (đúng biên) |
| 11 ký tự | Không hợp lệ (API OrangeHRM trả `422`) |

Tương tự với kích thước ảnh quanh mốc 1MB.

#### c) Bảng quyết định (Decision Table)

Dùng khi **kết quả phụ thuộc vào nhiều điều kiện kết hợp**. Mỗi cột là một test case.

Ví dụ: đăng nhập

| Điều kiện / Kết quả | TC1 | TC2 | TC3 | TC4 |
|---|---|---|---|---|
| Username | Đúng | Đúng | Sai | Trống |
| Password | Đúng | Sai | Đúng | Trống |
| **Kết quả** | Vào Dashboard | "Invalid credentials" | "Invalid credentials" | 2 lỗi "Required" |

#### d) Chuyển trạng thái (State Transition)

Dùng khi đối tượng có **nhiều trạng thái** và chuyển qua lại theo hành động. Rất hợp với OrangeHRM.

Ví dụ: đơn nghỉ phép

```
                    duyệt                 qua ngày nghỉ
 [Pending Approval] ──────► [Scheduled] ───────────────► [Taken]
        │    │                   │
 từ chối│    │hủy                │hủy (tự kiểm chứng)
        ▼    ▼                   ▼
  [Rejected] [Cancelled] ◄───────┘
```

Cần test:
- Mọi mũi tên **hợp lệ**, ví dụ Pending → duyệt → Scheduled.
- Các chuyển đổi **không được phép**, ví dụ đơn đã Rejected thì không duyệt lại được nữa.

### 3.4 Cách viết một test case

| Trường | Ví dụ |
|---|---|
| **ID** | TC-LOGIN-02 |
| **Tiêu đề** | Đăng nhập với mật khẩu sai |
| **Tiền điều kiện** | Đang ở trang đăng nhập |
| **Các bước** | 1. Nhập Username `Admin`<br>2. Nhập Password `sai123`<br>3. Bấm Login |
| **Kết quả mong đợi** | Hiện thông báo "Invalid credentials", vẫn ở trang đăng nhập |
| **Ưu tiên** | P1 |

Nguyên tắc: mỗi test case kiểm tra **một điều**; các bước đủ rõ để **người khác làm lại được**; kết quả mong đợi phải **kiểm chứng được** (tránh viết chung chung kiểu "hệ thống chạy tốt").

---

## Tự kiểm tra cuối tuần

- [ ] Mở DevTools, tìm được ô Username bằng selector `[name="username"]`
- [ ] Trong tab Network, chỉ ra được request lấy danh sách nhân viên khi vào PIM
- [ ] Phân biệt được 401, 403, 404, 422
- [ ] Giải thích được cookie/session hoạt động thế nào khi đăng nhập
- [ ] Áp dụng BVA cho ô "Employee Id", liệt kê được các giá trị cần test
- [ ] Vẽ được sơ đồ trạng thái cho **Claim**: Initiated → Submitted → Approved / Rejected → Paid, và Cancelled
