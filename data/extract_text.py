"""Xuất text các file nguồn của từng bài ra data/lecture_text/<id>/<file>.txt.

Text giữ nhãn danh sách tự đánh số, bảng, ký tự Symbol (≥ × µ ↑) và chỉ số
trên/dưới — làm tư liệu để viết lại bài học (content/lessons/<id>.md). Thư mục
đầu ra được gitignore.

    python3 data/extract_text.py              # tất cả các bài
    python3 data/extract_text.py tang-huyet-ap  # một bài
    python3 data/extract_text.py --all-files  # thêm: mọi file trong docs/source (kể cả _tong-hop, _ban-trung)
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from docx_text import read_lines, render_line  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
META = json.load(open(os.path.join(ROOT, 'data', 'lessons.meta.json'), encoding='utf-8'))
SRC = os.path.join(ROOT, 'docs', 'source')
OUT = os.path.join(ROOT, 'data', 'lecture_text')


def dump(src_rel, dest):
    lines = read_lines(os.path.join(SRC, src_rel))
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    with open(dest, 'w', encoding='utf-8') as f:
        f.write('\n'.join(render_line(x) for x in lines) + '\n')
    return len(lines)


def main():
    args = sys.argv[1:]
    all_files = '--all-files' in args
    only = {a for a in args if not a.startswith('--')}
    for les in META['lessons']:
        if only and les['id'] not in only:
            continue
        for s in les['sources']:
            name = os.path.splitext(os.path.basename(s['file']))[0] + '.txt'
            dest = os.path.join(OUT, les['id'], name)
            n = dump(s['file'], dest)
            print(f"{les['id']:30} {n:5} dòng ← {s['file']}")
    if all_files:
        for d in ('', '_tong-hop', '_ban-trung'):
            for f in sorted(os.listdir(os.path.join(SRC, d))):
                if f.endswith('.docx'):
                    rel = os.path.join(d, f)
                    n = dump(rel, os.path.join(OUT, '_all', d, os.path.splitext(f)[0] + '.txt'))
                    print(f"{'_all/' + rel:60} {n:5} dòng")


if __name__ == '__main__':
    main()
