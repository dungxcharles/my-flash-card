# Flashcard Nhật – Việt (955 từ) — Cloudflare Pages Cloud Sync

Ứng dụng web học flashcard Nhật – Việt (955 từ) kèm backend **Cloudflare Pages Functions** (`/api/sync`) lưu dữ liệu nhóm, thẻ đã phân loại và tiến độ học lên **Cloudflare Workers KV** (miễn phí). Mở trên máy tính hay điện thoại đều tự động đồng bộ.

- **Link sử dụng:** https://my-flash-card.pages.dev/
- **Không cần cài package:** Thuần HTML tĩnh + Cloudflare Pages Functions, không cần `npm install` hay `node_modules`.

## Cấu trúc thư mục

```text
.
├── public/
│   └── index.html          # Giao diện flashcard + auto Cloud Sync
├── functions/
│   └── api/
│       └── sync.js         # Cloudflare Pages Function (GET / POST /api/sync)
├── package.json
└── README.md
```

## Cách deploy miễn phí trên Cloudflare Pages

1. **Tạo Workers KV Namespace**
   - Vào [dash.cloudflare.com](https://dash.cloudflare.com) → **Storage & Databases → Workers KV** → **Create a namespace** → đặt tên `FLASHCARD_KV`.

2. **Tạo dự án Cloudflare Pages từ GitHub**
   - Vào **Workers & Pages → Create → Pages → Import an existing Git repository** → chọn repo này (nhánh `main`).
   - Cấu hình build:
     - **Framework preset:** `None`
     - **Build command:** *(để trống)*
     - **Build output directory:** `public`
   - Bấm **Save and Deploy**.

3. **Gắn KV Binding `FLASHCARD_KV`**
   - Trong trang dự án vừa tạo, vào **Settings → Bindings** → **Add** → chọn **KV namespace**.
   - **Variable name:** `FLASHCARD_KV`
   - **KV namespace:** chọn `FLASHCARD_KV` (gắn cho cả **Production** và **Preview**) → **Save**.
   - Vào **Deployments** → bấm **Retry deployment** ở bản deploy mới nhất để áp dụng binding.

4. *(Tùy chọn)* **Đặt mật khẩu đồng bộ (`SYNC_SECRET`)**
   - Nếu không muốn người lạ có link chỉnh sửa dữ liệu của bạn: vào **Settings → Variables and Secrets** → thêm biến `SYNC_SECRET` = mật khẩu bạn chọn → **Save** → **Retry deployment**.
   - Khi mở web lần đầu trên mỗi thiết bị, bấm biểu tượng `🔒` ở góc trên để nhập mã 1 lần duy nhất.
