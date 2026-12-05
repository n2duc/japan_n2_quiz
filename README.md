# Japan N2 Quiz

Ứng dụng luyện tiếng Nhật N2 bằng Next.js với giao diện tiếng Việt và tiếng Nhật. Các bài ngữ pháp và câu hỏi JLPT có sẵn chạy cùng bản web tĩnh và bản desktop Tauri.

## Phát triển và kiểm tra

Yêu cầu Node.js 24 và phiên bản pnpm trong `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm validate:data
pnpm typecheck
pnpm lint
pnpm test
```

Chỉnh dữ liệu câu hỏi trong `data/gramma` hoặc `data/jlpt`, sau đó chạy `pnpm generate` và lưu thay đổi của registry. Bộ kiểm tra xác nhận cấu trúc chương, ID, lựa chọn, đáp án và thứ tự ★ khi dữ liệu có thứ tự.

## Bản dịch giao diện

Khi thêm hoặc sửa nội dung giao diện, khai báo message Lingui với ID ổn định và câu gốc tiếng Việt. Chạy `pnpm i18n:extract`, cập nhật bản dịch trong `locales/ja/messages.po`, rồi chạy `pnpm i18n:compile`. Lưu hai file `.po` cùng thay đổi mã nguồn. CI kiểm tra catalog đồng bộ với mã và phát hiện bản dịch thiếu. Next.js đóng gói catalog đã biên dịch cho web và Tauri.

## Bản web tĩnh

```sh
pnpm build
pnpm start --port 3000
```

Phục vụ thư mục `out/` với một máy chủ tĩnh. Bản desktop dùng cùng thư mục khi chạy `pnpm tauri build --bundles dmg`.

## Máy chủ AI và nhập PDF

Cấu hình `NEXT_PUBLIC_CHAT_API_URL` trước khi build để dùng chat và trích xuất PDF. Mặc định là `http://localhost:8000`. Với web triển khai qua HTTPS, dùng HTTPS cho API từ xa. Backend là dịch vụ riêng, cần chấp nhận CORS cho origin web hoặc Tauri và cung cấp `GET /ping`, `POST /api/chat/stream` và `POST /api/exams/import`.

Khi chạy `pnpm tauri dev` hoặc `pnpm tauri build`, trình chạy nạp cùng cấu hình môi trường với Next.js và bổ sung đúng origin của API vào `connect-src`. Cấu hình mặc định cho phép API loopback trên cổng 8000. Khi dùng Tauri CLI trực tiếp, cấu hình origin API tương ứng.

PDF câu hỏi, PDF đáp án và mã thiết bị được gửi đến API để trích xuất. Đề kết quả được lưu trong IndexedDB trên thiết bị. Tệp sao lưu phiên bản 2 chứa đề đã lưu, tiến độ từng phần, câu sai và bookmark của các đề đó. File JSON sao lưu cũ vẫn khôi phục được nội dung đề. Chỉ số “Câu đã luyện” đếm các câu khác nhau đã trả lời; số lần trả lời được giữ riêng trong tiến độ.

## Phạm vi dữ liệu

Các đề JLPT tích hợp hiện có nhóm kiến thức ngôn ngữ đến mục 問題8. Đọc hiểu, nghe hiểu và mục 問題9 của từng kỳ cần nguồn nội dung phù hợp trước khi bổ sung.

Thứ tự ghép của 70 câu ★ giai đoạn 2010–2016 đã đối chiếu với [chỉ mục bản chép N2](https://astrajlpt.github.io/astraJLPT-Editorial/levels/N2.html), gồm hai bộ workbook 2012 và 2018. Các chỉnh sửa của đề 07/2019, 12/2019 và 12/2021 đã đối chiếu với bản chép công khai [07/2019](https://astrajlpt.github.io/astraJLPT-Editorial/papers/N2_07_2019.html), [12/2019](https://astrajlpt.github.io/astraJLPT-Editorial/papers/N2_12_2019.html) và [12/2021](https://astrajlpt.github.io/astraJLPT-Editorial/papers/N2_12_2021.html). Vị trí ô ★ của các câu ngữ pháp chỉnh sửa được khớp với thứ tự ghép và đáp án đã có trong dữ liệu.
