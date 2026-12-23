# Credits — nguồn tài nguyên (assets)

## Hình đại diện của bé, hình thẻ trò chơi — `images/emoji/`
- **Microsoft Fluent Emoji** (kiểu *Color*, SVG)
- Nguồn: https://github.com/microsoft/fluentui-emoji
- Giấy phép: **MIT License** — Copyright (c) Microsoft Corporation.
- Tên file = mã Unicode của emoji (🐱 → `1f431.svg`).
- Chép từ dự án BeHocVui (2026-12-22).

## Font — `fonts/`
- **Baloo 2** (variable font, độ đậm 400–800, có hỗ trợ tiếng Việt)
- Nguồn: https://github.com/google/fonts/tree/main/ofl/baloo2
  (dự án gốc: https://github.com/EkType/Baloo2)
- Giấy phép: **SIL Open Font License 1.1** — xem `fonts/OFL.txt`.
- Chép từ dự án BeHocVui (2026-12-22).

## Thư viện 3D — `lib/`
- **three.js** bản **r159** (`lib/three.min.js`), dùng để vẽ bàn chơi và Cún con 3D
  (`js/pup3d.js`; mọi hình do code của game ghép, không dùng file mô hình của ai).
- Nguồn: https://github.com/mrdoob/three.js/blob/r159/build/three.min.js
  (SHA-256 `7b1c5d75b28d9de15042e2b374f83566d8c7146697af8fdeb4558b0fb528a585`).
- Giấy phép: **MIT License** — Copyright © 2010-2023 three.js authors, xem
  `lib/three-LICENSE.txt`.
- r159 là bản cuối còn file `three.min.js` kiểu cũ (không phải ES module) →
  chạy được khi mở `index.html` trực tiếp bằng `file://`.
- Chép từ dự án BeHocVui (2026-12-23).
