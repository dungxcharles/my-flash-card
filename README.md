# Flashcard Nhật – Việt (955 từ) — Vercel Cloud Sync

Bản web app kèm backend Serverless (`/api/sync`) lưu dữ liệu nhóm, thẻ đã phân loại và tiến độ học lên **Upstash Redis** (miễn phí trên Vercel). Mở bằng bất kỳ trình duyệt hay điện thoại nào cũng tự đồng bộ.

## Cấu trúc thư mục
```
flashcard-vercel/
├── public/
│   └── index.html    # Giao diện flashcard + auto Cloud Sync
├── api/
│   └── sync.js       # Vercel Serverless Function (GET / POST)
├── package.json
└── vercel.json
```

## Cách deploy miễn phí lên Vercel (3 phút)

1. **Đẩy code lên GitHub**
   Giải nén thư mục này và push lên một repo GitHub mới (có thể để Private).

2. **Import vào Vercel**
   - Vào [vercel.com](https://vercel.com) → **Add New → Project** → chọn repo vừa tạo → nhấn **Deploy**.

3. **Gắn Database miễn phí (Upstash Redis)**
   - Trong dashboard của project vừa deploy, mở tab **Storage** → **Create Database** → chọn **Upstash Redis** (gói Free) → chọn region gần Việt Nam (ví dụ Singapore `ap-southeast-1`) → nhấn **Connect to Project**.
   - Vercel sẽ tự động thêm 2 biến môi trường `UPSTASH_REDIS_REST_URL` và `UPSTASH_REDIS_REST_TOKEN`.
   - Vào tab **Deployments** → nhấn dấu `...` ở bản deploy mới nhất → **Redeploy** để nhận biến môi trường.

4. *(Tùy chọn)* **Đặt mật khẩu đồng bộ**
   - Nếu không muốn người lạ biết link web sửa mất dữ liệu của bạn: vào **Settings → Environment Variables**, thêm biến `SYNC_SECRET` = mật khẩu bạn chọn rồi Redeploy.
   - Khi mở web, bấm vào nút `🔒 Cần mã đồng bộ` ở góc trên để nhập mã 1 lần duy nhất cho mỗi thiết bị.
