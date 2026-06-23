# 🏛️ Nam Định Travel – Website Giới Thiệu Nam Định

Website fullstack giới thiệu toàn diện về tỉnh Nam Định với giao diện đẹp, hiện đại theo phong cách Dark/Gold lấy cảm hứng từ vương triều Trần.

## 🚀 Cài đặt & Chạy

```bash
# Di chuyển vào thư mục server
cd server

# Cài đặt dependencies
npm install

# Chạy server
npm start
```

Mở trình duyệt tại: **http://localhost:3000**

## 📁 Cấu trúc dự án

```
Nam Dinh Travel/
├── server/
│   ├── server.js          # Express server chính
│   ├── package.json       # Dependencies
│   └── data/
│       ├── overview.json  # Thông tin tổng quan
│       ├── attractions.json # Địa danh du lịch
│       ├── cuisine.json   # Ẩm thực đặc sản
│       ├── festivals.json # Lễ hội truyền thống
│       ├── crafts.json    # Làng nghề
│       ├── people.json    # Danh nhân lịch sử
│       └── contacts.json  # Liên hệ (tự tạo)
├── public/
│   ├── index.html         # Trang chủ
│   ├── css/style.css      # Giao diện
│   └── js/main.js         # JavaScript
└── README.md
```

## 🌐 API Endpoints

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/api/overview` | Thông tin tổng quan |
| GET | `/api/attractions` | Địa danh (`?category=tamlinh\|thiennhien\|bien\|dichkhac`) |
| GET | `/api/cuisine` | Ẩm thực (`?specialty=true`) |
| GET | `/api/festivals` | Lễ hội (`?month=1-12`) |
| GET | `/api/crafts` | Làng nghề |
| GET | `/api/people` | Danh nhân (`?category=`) |
| GET | `/api/search?q=` | Tìm kiếm toàn bộ |
| POST | `/api/contact` | Gửi liên hệ |
| GET | `/api/stats` | Thống kê |

## 🎨 Tính năng

- ✅ **10 sections** đầy đủ thông tin
- ✅ **Dark/Gold theme** sang trọng lấy cảm hứng từ triều Trần
- ✅ **Responsive** hoàn toàn cho mobile/tablet
- ✅ **Particle animation** hero section
- ✅ **Filter địa danh** theo danh mục
- ✅ **Tìm kiếm toàn bộ** (Ctrl+K)
- ✅ **Counter animation** thống kê
- ✅ **Scroll reveal** animations
- ✅ **REST API** đầy đủ 8 endpoints
- ✅ **Contact form** lưu vào JSON
- ✅ **Timeline lịch sử** trực quan

## 📦 Dependencies

- [Express.js](https://expressjs.com/) – Web framework
- [CORS](https://www.npmjs.com/package/cors) – Cross-Origin Resource Sharing
- [body-parser](https://www.npmjs.com/package/body-parser) – Request body parsing
