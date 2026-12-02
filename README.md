# Bunary Frontend – Nền tảng học từ vựng & Cộng đồng học tập

Giao diện web của **Bunary**, được xây dựng bằng **React 18** và **Vite**, cung cấp trải nghiệm học từ vựng qua flashcard, lộ trình học thích ứng, gamification (điểm danh, nhiệm vụ, bảng xếp hạng, cửa hàng vật phẩm) và kết nối cộng đồng thời gian thực.

## ✨ Tính năng chính

- **Trang chủ & Điểm danh hàng ngày (`home`, `quest`)**:
  - Thẻ điểm danh hàng ngày (**Daily Check-in**), theo dõi chuỗi ngày học (Streak) và hoàn thành nhiệm vụ (**Quests**) nhận thưởng.
- **Học từ vựng & Quản lý bộ từ (`wordsets`, `learning`, `collection`)**:
  - Xem chi tiết bộ từ vựng (từ, định nghĩa, phiên âm, hình ảnh minh họa).
  - Nhiều chế độ học: **Flashcards**, **Trắc nghiệm**, **Kiểm tra** và **Lộ trình học thích ứng**.
  - Tạo, chỉnh sửa bộ từ vựng cá nhân; lưu bộ từ yêu thích vào **Bộ sưu tập (`collection`)**.
  - Đánh giá (1–5 sao) và bình luận cho các bộ từ vựng.
- **Gamification & Cửa hàng (`leaderboard`, `shop`, `payment`)**:
  - **Bảng xếp hạng & Giải đấu tuần**: Hệ thống Weekly League, khiên bảo vệ hạng (Rank Shield) và nhận thưởng cuối tuần.
  - **Cửa hàng (`shop`)**: Mua và trang bị vật phẩm bằng Crystal.
  - **Thanh toán (`payment`)**: Nạp Crystal và xử lý kết quả thanh toán.
- **Cộng đồng & Thời gian thực (`bunsnap`, `chat`, `profile`, `user`, `search`)**:
  - **BunSnap**: Chia sẻ và xem khoảnh khắc học tập cùng bạn bè.
  - **Chat & Thông báo thời gian thực**: Nhắn tin trực tiếp qua WebSocket (STOMP + SockJS).
  - **Tìm kiếm**: Thanh tìm kiếm nhanh dạng dropdown trên Header và trang kết quả tìm kiếm.
  - **Hồ sơ & Cài đặt (`profile`, `setting`)**: Thống kê học tập (biểu đồ Chart.js), huy hiệu, tùy chỉnh giao diện (Light/Dark theme) và đa ngôn ngữ (`i18next`).
- **Xác thực & Quản trị (`auth`, `admin`)**:
  - Đăng nhập, đăng ký, phân quyền route (`PrivateRoute`, `GuestRoute`, `RoleRoute`).
  - **Admin Dashboard**: Giao diện quản trị với `AdminLayout` để quản lý người dùng và vận hành hệ thống.

## 🚀 Công nghệ sử dụng

- **Core**: React 18 (`^18.2.0`), Vite (`^6.2.0`)
- **Routing**: React Router DOM (`^7.6.3`)
- **HTTP & Realtime**: Axios, STOMP (`@stomp/stompjs`, `stompjs`), SockJS (`sockjs-client`)
- **UI & Styling**: Bootstrap 5, Sass, CSS Modules (`.module.css`), `classnames`
- **Biểu đồ & Đa ngôn ngữ**: Chart.js (`^4.5.1`), `i18next` & `react-i18next`
- **Icons**: Font Awesome, Lucide React

## 📂 Cấu trúc thư mục

Dự án được tổ chức theo **Feature-based Architecture**:

```text
src/
├── api/              # Cấu hình Axios client và interceptors
├── assets/           # Hình ảnh, fonts, media tĩnh
├── components/       # Các UI component dùng chung (Button, Dialog, Loading...)
├── config/           # Cấu hình ứng dụng
├── context/          # React Context providers (AuthProvider, UserProvider, WebSocketProvider, ThemeContext, UIContext...)
├── features/         # Các module tính năng độc lập
│   ├── admin/
│   ├── auth/
│   ├── bunsnap/
│   ├── chat/
│   ├── collection/
│   ├── home/
│   ├── leaderboard/
│   ├── learning/
│   ├── payment/
│   ├── profile/
│   ├── quest/
│   ├── search/
│   ├── setting/
│   ├── shop/
│   ├── user/
│   └── wordsets/
├── hooks/            # Custom hooks dùng chung
├── i18n/             # Cấu hình và file dịch đa ngôn ngữ
├── layouts/          # Các layout (DefaultLayout, AdminLayout, ProfileLayout, LeaningLayout, HeaderOnly)
├── pages/            # Các trang fallback / chung
├── routes/           # Định nghĩa route và route guards (PrivateRoute, GuestRoute, RoleRoute)
├── service/          # Các service hỗ trợ
├── styles/           # Global styles, biến CSS/SCSS
└── utils/            # Các hàm tiện ích
```

## 🏁 Bắt đầu

### Yêu cầu

- **Node.js** (phiên bản 18.x trở lên khuyến nghị cho Vite 6)
- **npm** hoặc **yarn**

### Cài đặt và Chạy dự án

1. **Clone repository:**

   ```bash
   git clone <your-repository-url>
   cd Bunary-Frontend
   ```

2. **Cài đặt dependencies:**

   ```bash
   npm install
   ```

3. **Chạy môi trường development:**

   ```bash
   npm run dev
   # hoặc
   npm start
   ```

   Ứng dụng sẽ chạy tại `http://localhost:3000`.

4. **Build cho production:**

   ```bash
   npm run build
   ```

5. **Hoặc chạy bằng Docker (Development):**

   ```bash
   docker-compose -f docker-compose.dev.yml up --build
   ```

## 🤝 Đóng góp

Mọi đóng góp đều được hoan nghênh! Hãy tạo Pull Request nếu bạn muốn cải thiện hoặc bổ sung tính năng cho dự án.
