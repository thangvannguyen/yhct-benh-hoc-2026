# Bệnh Học Nội Khoa 12-2026

Web **học tập** môn Bệnh học nội khoa (YHCT 2026), soạn lại từ tài liệu của BS Huân. Dựng bằng React 19, Vite 7 và Tailwind CSS v4; deploy lên GitHub Pages.

- **59 bài, 10 chương**, sắp theo trình tự: khám bệnh → hội chứng → bệnh theo từng hệ cơ quan → cấp cứu → ngộ độc.
- **Giữ khung bài của thầy** để ôn thi, nhưng sửa chỗ sai:
  - hộp **✏ Đã sửa** (`[!FIX]`): tài liệu gốc ghi gì, đúng là gì, kèm nguồn;
  - hộp **Cập nhật** (`[!NEW]`): chỗ tài liệu đã cũ, giữ ý thầy và ghi thêm kiến thức hiện nay;
  - trang **Đã sửa** (`#/da-sua`) gom mọi chỗ sửa để đối chiếu.
- **Tóm tắt 1 phút** cuối mỗi bài; trang **Ôn nhanh** (`#/on-nhanh`) gom tóm tắt của mọi bài.
- **Ôn trắc nghiệm** (`#/trac-nghiem`): 168 câu tách từ 5 đề thi *Sinh lý bệnh – Miễn dịch* (280 câu, đã gộp câu trùng), chia 10 chủ đề, có giải thích, mẹo ghi nhớ và liên kết tới bài liên quan.
  - Đầu trang là **Phân tích việc học**: tỉ lệ đúng, câu cần ôn lại, số câu mỗi ngày, chủ đề còn yếu, bài kiểm tra gần đây.
  - Ôn theo chủ đề, theo bài học, tất cả câu hoặc chỉ câu đã sai; làm bài kiểm tra tự chọn hoặc nguyên đề gốc. Mọi màn hình đều hiện câu hỏi dạng **danh sách**, màu và cách trình bày theo web Hóa sinh.
- Mỗi bài có **≥ 2 hình minh họa** (link trực tiếp, ghi nguồn dưới ảnh) và **icon SVG tự vẽ**.
- **Tải về**: file Word cho từng bài, định dạng tài liệu học tập để in, photo, đóng cuốn (A4, Times New Roman 13, chữ đen, lề trái 3 cm; hộp ghi chú là khung viền đen; hình chỉ ghi chú thích); **ZIP** toàn bộ file Word xếp theo chương, kèm mục lục.
- Mục lục dính, nhớ vị trí đọc, đánh dấu đã học, chỉnh cỡ chữ, chế độ giấy A4, tìm kiếm không dấu, giao diện tối.

## Chạy

```bash
npm install
npm run dev          # http://localhost:5173
npm run check        # kiểm tra nội dung (đủ ảnh, có Tóm tắt 1 phút, hộp Đã sửa đúng mẫu, ngân hàng câu hỏi)
npm run check:images # kiểm tra thêm mọi link ảnh còn tải được không
npm run downloads    # tạo file Word từng bài + ZIP vào public/downloads
npm run build        # ra thư mục dist/
```

## Cấu trúc

```
docs/source/*.docx              tài liệu gốc của thầy, GIỮ NGUYÊN TÊN để truy nguồn
docs/source/_tong-hop/          "Bai 1 Thap tim.docx" — thực ra là bản gộp cả giáo trình (37 bài)
docs/source/_ban-trung/         bản trùng hoàn toàn (Bai 25 ≡ Bai 12)
data/lessons.meta.json          NGUỒN DUY NHẤT: chương, bài, thứ tự, icon, file nguồn của từng bài
data/docx_text.py               đọc .docx: dựng lại số thứ tự tự động, ký tự font Symbol (≥ × µ ↑), chỉ số trên/dưới
data/extract_text.py            → data/lecture_text/<id>/<file>.txt (tư liệu viết bài, gitignored)
data/commons.py                 tra ảnh Wikimedia Commons, in sẵn dòng Markdown có ghi nguồn
data/questions.json             NGUỒN DUY NHẤT của câu trắc nghiệm (5 file PDF đề gốc đã bỏ khỏi repo)
content/lessons/<id>.md         nội dung bài học
public/images/lessons/<id>/     6 hình thật trích từ file gốc (các ảnh khác là link ngoài)
src/lib/catalog.js              mã bài CC-BB, tên file tải về (dùng chung web + script)
src/lib/quiz.js                 bộ câu theo chủ đề / bài / đề, trộn câu, số liệu phân tích việc học
src/lib/remarkLesson.js         plugin Markdown (hộp ghi chú, Tóm tắt 1 phút) dùng chung web + file Word
scripts/build_downloads.mjs     Word từng bài + ZIP + manifest.json
scripts/check_content.mjs       kiểm tra nội dung
```

## Chuẩn đặt tên

- **Mã bài `CC-BB`**: CC = số chương, BB = số bài trong chương, tự đánh theo thứ tự trong `lessons.meta.json`.
- **`id` bài** (slug, ví dụ `tang-huyet-ap`) dùng cho URL và tên file `.md`, **không đổi về sau**.
- **File tải về**: `BH-03-05_Tang-huyet-ap.docx`. Không dấu, chỉ ASCII, vì giải nén zip trên Windows hay lỗi với tên có dấu.
- **Trong ZIP** (`BH-Benh-hoc-noi-khoa-2026_Word.zip`): `00_Muc-luc.docx`, `README.txt`, mỗi chương một thư mục `03_Tim-mach/…`.

## Thêm hoặc sửa bài

1. Đặt file `.docx` vào `docs/source/`, thêm/sửa một dòng trong `data/lessons.meta.json` (`sources`: `role` `chinh` = bản chính giữ khung bài, `phu` = gộp thêm ý).
2. `python3 -m pip install python-docx` (lần đầu), rồi `python3 data/extract_text.py <id>`.
3. Viết `content/lessons/<id>.md` theo quy ước bên dưới.
4. `npm run check` (và `npm run check:images`). Web tự nhận bài mới, không cần sửa code.

## Quy ước viết bài (Markdown)

- **Không** viết tiêu đề `#` — tên bài lấy từ meta. Dùng `##` và `###`, gắn id: `## 6. Chẩn đoán {#chan-doan}`.
  - Id chuẩn: `muc-tieu`, `dai-cuong`, `nguyen-nhan`, `trieu-chung`, `lam-sang`, `can-lam-sang`, `bien-chung`, `chan-doan`, `dieu-tri`, `xu-tri` (bài cấp cứu), `phong-benh`, `thuoc-nam`, `on-tap`, `tom-tat`.
- **Giữ thứ tự mục và ý của tài liệu thầy.** Lỗi chính tả, ký tự mất do font: sửa thẳng, không cần hộp.
- **Hộp sửa lỗi** (bắt buộc có "Nguồn"; mỗi dòng là một ý):

  ```md
  > [!FIX] Liều Amlodipin
  > **Tài liệu gốc:** "Amlordipin 20 mg x 1 viên/ngày"
  > **Đúng là:** tối đa 10 mg/ngày.
  >
  > *Nguồn: Dược thư Quốc gia Việt Nam 2018.*

  > [!NEW] Chẩn đoán THA hiện nay
  > Nội dung cập nhật…
  >
  > *Nguồn: …*
  ```

  Hộp khác: `[!KEY]` ý chính, `[!TIP]` mẹo nhớ, `[!WARN]` dễ nhầm, `[!NOTE]` ghi chú — dùng tiết chế.
- **Tóm tắt 1 phút**: mục cuối bài `## Tóm tắt 1 phút {#tom-tat}`, tối đa ~8 gạch đầu dòng, từ khóa in đậm.
- **Câu hỏi ôn tập** của tài liệu (nếu có): mục `## Câu hỏi ôn tập (theo tài liệu) {#on-tap}` ngay trước Tóm tắt.
- **Bảng GFM** cho mọi nội dung so sánh, phân độ, liều thuốc.
- **Hình minh họa** (≥ 2 ảnh/bài), luôn đứng thành đoạn riêng, không đặt trong bảng hay danh sách:

  ```md
  ![Chú thích tiếng Việt](https://upload.wikimedia.org/…/960px-File.jpg "Ảnh: Tác giả · CC BY-SA 4.0 · Wikimedia Commons|https://commons.wikimedia.org/wiki/File:…")
  ```

  - Lấy sẵn dòng này bằng `python3 data/commons.py search "từ khóa"` rồi `python3 data/commons.py md "File:…" "chú thích"`.
  - Nhiều ảnh trên cùng một dòng → hiện thành lưới.
  - Ảnh hỏng link → web hiện thẻ thay thế kèm link trang nguồn.
  - Wikimedia chỉ nhận bề rộng thu nhỏ chuẩn (500, 960…).
  - File Word không chèn ảnh (cho nhẹ), chỉ ghi chú thích ảnh.
- **Sơ đồ các bước** (cơ chế, xử trí cấp cứu, phác đồ): khối ` ```flow ` — `@ tiêu đề`, mỗi dòng một bước (có thể gắn `[Nơi] …`), `-> nhãn mũi tên`, `~> dòng khép vòng`.

## Sửa hoặc thêm câu trắc nghiệm

Sửa thẳng `data/questions.json` rồi chạy `npm run check`. Mỗi câu:

- `answer`: chữ cái của phương án đúng **theo đề**; web chấm theo đáp án này.
- `explain`, `tip`: giải thích và mẹo ghi nhớ một dòng, do web soạn (không phải của đề).
- `sources`: `"142.7"` = đề 142 câu 7. Câu trùng giữa các đề gộp làm một và ghi đủ nguồn; `npm run check` báo lỗi nếu thiếu câu nào của đề gốc.
- `refs`: `"<id bài>/<id mục>"` tới phần lý thuyết. Câu có `refs` tự hiện ở cuối bài học đó.
- `note.kind`: `doubt` = đáp án của đề có thể sai (vẫn chấm theo đề, kèm lý do), `missing` = đề không ghi đáp án, `info` = lưu ý thêm.
- Câu có phương án kiểu "A và C đúng", "Tất cả đều đúng" không bị trộn thứ tự phương án (`keepsOptionOrder` trong `src/lib/quiz.js`).

## Lưu ý

- **localStorage dùng tiền tố `bh_`.** Các web môn khác cùng chạy trên `thangvannguyen.github.io` (`vskst_`, `shdt_`, `hs_`); trùng tiền tố sẽ làm tiến độ đè lên nhau.
- **Google Analytics:** `G-8LM2RGFMKM`, khai báo trong `index.html`. `Layout.jsx` gửi `page_view` mỗi lần đổi trang.
- **Deploy:** push lên `main` → GitHub Actions (`.github/workflows/deploy.yml`): `npm run check` → `npm run downloads` → `npm run build` → GitHub Pages. Thư mục `public/downloads/` không đưa vào git.
- Trang ẩn `#/icons` hiển thị toàn bộ icon tự vẽ để soát.
