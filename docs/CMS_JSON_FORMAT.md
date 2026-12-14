# Master Dev CMS — JSON Quick-Import & Shared Skill Guide

## 1. Import nhanh trong `/admin`
Trong trang `/admin`, bạn có thể nhấn **Import JSON** ở thanh trên cùng hoặc trong từng tab (`Ứng dụng`, `Pháp lý theo App`, `Pháp lý Studio`) để:
- Kéo thả file `cms-import.json` hoặc chọn **cả thư mục Release** (chứa `cms-import.json` + thư mục `assets/`).
- Hệ thống tự động nhận diện **Tạo mới (`create`)** hay **Cập nhật (`update`)** dựa theo `app.id`, `legalGroup.id` / `appId` / `slug`, hoặc `studioLegalPage.id` / `route`.
- Nếu là **Cập nhật**, tab **So sánh Trước / Sau** sẽ hiển thị rõ từng trường, danh sách highlights và từng dòng Markdown thay đổi trong Privacy Policy / Terms / Support.
- Tab **Xem trước trang thực tế** cho phép xem ngay giao diện **Thẻ App + Popup chi tiết**, **Trang chủ (`/`)** và **Trang Legal** (hỗ trợ Desktop / Tablet / Mobile) trước khi bấm **Xác nhận**.
- Nếu ảnh trong JSON là đường dẫn cục bộ (ví dụ `./assets/icon.webp`), hệ thống tự động ghép file từ thư mục bạn chọn và upload lên **Cloudflare R2** (`apps/<slug>/...`) khi bạn xác nhận.

## 2. Shared Cross-Agent Skill (`master-dev-cms`)
Skill được cài đặt dùng chung trên máy này cho **Claude Code**, **Codex**, và **Antigravity**:
- Thư mục gốc: `~/.agents/skills/master-dev-cms/`
- Symlink Claude Code: `~/.claude/skills/master-dev-cms`
- Symlink Codex: `~/.codex/skills/master-dev-cms`
- Symlink Antigravity: `~/.gemini/config/skills/master-dev-cms`

### Lệnh gọi nhanh (Preset rút gọn)
- Trên Claude Code / Antigravity: gõ `/master-dev-cms <preset> [flags]`
- Trên Codex: gõ `$master-dev-cms <preset> [flags]`

| Preset | Ý nghĩa mặc định |
| --- | --- |
| *(để trống)* / `auto` | Tự nhận diện Tạo mới hay Cập nhật, xuất đủ `app` + `legalGroup` + ảnh `.webp` |
| `create` / `new` | Tạo mới đủ cả App + bộ Legal (`Privacy`, `Terms`, `Support`) + ảnh `.webp` |
| `update` / `sync` | Cập nhật cả App + đồng bộ lại toàn bộ Legal theo code mới |
| `create app` / `update app` | Chỉ tạo mới hoặc cập nhật thông tin App trên trang chủ |
| `bump 1.2.0` / `release 1.2.0` | Tăng version + cập nhật ngày `updatedOn` (không đụng tới Legal) |
| `assets` / `update assets` | Chỉ tối ưu lại ảnh `icon.webp`, `cover.webp`, `preview.webp` |
| `create legal` / `update legal` | Chỉ tạo mới hoặc cập nhật toàn bộ trang Legal theo code (không cần ảnh) |
| `update policy` / `update terms` / `update support` / `add overview` | Chỉ sửa đúng trang được chọn (vẫn giữ nguyên vẹn các trang Legal còn lại) |
| `child-safety` / `csae` | Tạo hoặc cập nhật trang Child Safety Standards cấp Studio |
| `create studio` / `update studio` | Tạo hoặc cập nhật trang pháp lý cấp Studio (`/policy`, `/terms`...) |
| `draft` | Xuất dưới dạng bản nháp (`published: false`) |
| `audit` / `check` | Chỉ kiểm tra & đối chiếu code với CMS, không tạo file |

**Cờ kết hợp tùy chọn:** `--r2` (upload R2 sẵn), `--draft`, `--no-assets`, `--ios`, `--android`, `--both`, `--v <semver>`, `--slug <slug>`.

Khi làm việc trong một project app mới hoặc cập nhật một app cũ, agent sẽ tự đọc code + store assets của project đó, tối ưu ảnh WebP vào `master-dev-release/<slug>/assets/`, sinh file `cms-import.json` chuẩn và chạy kiểm tra bằng `validate-bundle.mjs` trước khi bàn giao.
