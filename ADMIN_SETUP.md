# Trạng thái cấu hình Admin CMS (Firestore + Cloudflare R2)

## Đã tự động cấu hình xong qua CLI trên máy này

1. **Firebase Project `master-dev-studio`**:
   - Đã liên kết project trong `.firebaserc`.
   - Đã tạo Firebase Web App: **Master Dev Studio Web** (`1:889239196704:web:c3ff05d46c82ae02c01845`).
   - Đã deploy Security Rules từ `firestore.rules` lên Cloud Firestore (`allow read: if true`, `allow write` chỉ cho `nganmaster13@gmail.com`).
2. **Cloudflare R2 Bucket `master-dev-assets`**:
   - Đã tạo bucket `master-dev-assets` và bật public URL tại:
     `https://pub-5da66ff721864333b6dae3fbb30a8973.r2.dev`
   - Đã upload toàn bộ **18 ảnh hiện có** (`public/brand/master-dev-mark.png` và `public/apps/**`) lên R2 và cập nhật `src/data/db.json` + `src/data/defaultSiteData.ts` sang link R2.
3. **Cloudflare Worker API upload ảnh (`master-dev-r2-api`)**:
   - Đã deploy Worker tại: `https://master-dev-r2-api.mastersdev.workers.dev`
   - Worker gắn trực tiếp R2 Binding `BUCKET -> master-dev-assets`, xác thực Firebase Auth JWT cho `nganmaster13@gmail.com`, và hỗ trợ CORS cho `https://masterdev13.netlify.app` + `localhost:3000`.
   - Nhờ dùng Cloudflare Worker, **không cần tạo hay lưu R2 Access Key / Secret Key trên Netlify**.
4. **File `.env.local`** đã được tạo sẵn (đã gitignore) để bạn chạy `npm run dev` ngay lập tức.

---

## 3 việc bạn cần làm nốt trên trình duyệt (chỉ mất ~2 phút)

### Việc 1: Bật Firebase Authentication trong Firebase Console
CLI không hỗ trợ bật provider đăng nhập lần đầu, bạn mở link sau và bật:
- Vào **Firebase Console (`master-dev-studio`) → Build → Authentication → Get started**:
  - Bật **Google** sign-in (chọn Support email `nganmaster13@gmail.com` → Save).
  - (Tuỳ chọn) Bật thêm **Email/Password** và tạo user `nganmaster13@gmail.com`.
  - Vào tab **Settings → Authorized domains** → nhấn **Add domain** và thêm domain Netlify của bạn (ví dụ `masterdev13.netlify.app`).

### Việc 2: Thêm 8 biến môi trường `VITE_*` vào Netlify & Deploy 1 lần cuối
Vào **Netlify → Site configuration → Environment variables** và thêm 8 biến public sau (chỉ copy từ `.env.local`):

```text
VITE_FIREBASE_API_KEY=<copy-tu-file-.env.local-hoac-Firebase-Console>
VITE_FIREBASE_AUTH_DOMAIN=master-dev-studio.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=master-dev-studio
VITE_FIREBASE_STORAGE_BUCKET=master-dev-studio.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=889239196704
VITE_FIREBASE_APP_ID=1:889239196704:web:c3ff05d46c82ae02c01845
VITE_ADMIN_EMAILS=nganmaster13@gmail.com
VITE_R2_API_BASE=https://master-dev-r2-api.mastersdev.workers.dev/api/r2
```

Sau đó push code mới lên GitHub (hoặc bấm **Trigger deploy** trên Netlify) **1 lần duy nhất**.

### Việc 3: Seed dữ liệu lên Firestore từ `/admin`
1. Mở `https://<domain-netlify-của-bạn>/admin` (hoặc `http://localhost:3000/admin` khi chạy `npm run dev`).
2. Đăng nhập bằng tài khoản Google `nganmaster13@gmail.com`.
3. Vào tab **Cài đặt & Đồng bộ** → nhấn **"Seed dữ liệu mặc định (chỉ thêm mục thiếu)"**.

Từ lúc này trở đi, toàn bộ 6 app, 18 ảnh trên R2, 5 bộ legal app và 3 trang legal studio đều sống trên Firestore + Cloudflare R2 — bạn sửa hoặc thêm app mới, thêm legal, tải ảnh mới trực tiếp ở `/admin` mà **không phải deploy Netlify nữa**.
