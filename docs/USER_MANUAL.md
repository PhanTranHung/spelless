# Hướng Dẫn Sử Dụng Spelless

Chào mừng bạn đến với **Spelless** - Nền tảng học tiếng Anh thông minh qua video YouTube với sự hỗ trợ của AI (Google Gemini).

## 🌟 Chức Năng Chính

### 1. Xem Video Với Phụ Đề Thông Minh
Khi bạn mở một video trên Spelless, ứng dụng sẽ tự động tải phụ đề tiếng Anh và các phân tích ngữ cảnh đi kèm.
- **Phụ đề tương tác**: Bạn có thể nhấn vào bất kỳ từ nào trong phụ đề để xem giải nghĩa ngay lập tức.
- **Giải nghĩa theo ngữ cảnh**: Không giống các từ điển thông thường, Spelless sử dụng AI để giải thích chính xác ý nghĩa của từ đó trong câu đang nói.

### 2. Chế Độ Song Ngữ (Bilingual)
Bạn có thể dễ dàng chuyển đổi giữa tiếng Anh và tiếng Việt:
- Nhấn nút **Dịch (EN/VI)** trên thanh công cụ để bật/tắt bản dịch tiếng Việt cho cả câu.
- Xem nghĩa tiếng Việt chi tiết cho các từ vựng khó được AI gợi ý.

### 3. Danh Sách Phụ Đề
Phía dưới video là danh sách toàn bộ phụ đề của video. Bạn có thể:
- Cuộn để xem trước nội dung.
- Nhấn vào một câu phụ đề để tua video đến đúng thời điểm đó.

---

## 🛠 Cách Cài Đặt (Cho Nhà Phát Triển)

Để chạy ứng dụng trên máy cá nhân, bạn cần thực hiện các bước sau:

1. **Chạy Backend**:
   - Sử dụng Docker Compose: `docker-compose up -d`.
   - Đảm bảo bạn đã cấu hình `GEMINI_API_KEY`.

2. **Chạy Ứng Dụng Mobile**:
   - Mở thư mục `application`.
   - Chạy lệnh `flutter run`.

---

## 💡 Mẹo Học Tập Hiệu Quả
- **Tận dụng ngữ cảnh**: Đừng chỉ học từ vựng riêng lẻ, hãy nhấn vào từ trong câu để xem AI giải thích cách dùng từ đó trong thực tế.
- **Nghe và Lặp lại**: Sử dụng danh sách phụ đề để nghe đi nghe lại các đoạn hội thoại khó.

Cảm ơn bạn đã sử dụng Spelless! Chúc bạn có những giờ phút học tập thú vị.
