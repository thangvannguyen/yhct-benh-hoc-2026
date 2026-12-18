"""Tra ảnh minh họa trên Wikimedia Commons để chèn link trực tiếp vào bài học.

    python3 data/commons.py search "blood pressure measurement"     # tìm file
    python3 data/commons.py info "File:Sphygmomanometer.jpg" ...      # URL + tác giả + giấy phép
    python3 data/commons.py md "File:X.jpg" "Chú thích" ["File:Y.jpg" "Chú thích"...]  # in sẵn dòng Markdown

Dòng Markdown in ra có dạng (title của ảnh = nguồn, web hiển thị dưới ảnh):
    ![Chú thích](https://upload.wikimedia.org/... "Ảnh: Tác giả · CC BY-SA 4.0 · Wikimedia Commons|https://commons.wikimedia.org/wiki/File:...")
Ảnh lớn được trỏ vào bản thu nhỏ 960px cho nhẹ (SVG → PNG).
"""
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.error
import urllib.request

API = 'https://commons.wikimedia.org/w/api.php'
UA = {'User-Agent': 'yhct-benh-hoc-2026/1.0 (educational study site; contact via GitHub repo)'}


def get(params, tries=10):
    params = {**params, 'format': 'json', 'formatversion': '2'}
    req = urllib.request.Request(API + '?' + urllib.parse.urlencode(params), headers=UA)
    data = {}
    for k in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                data = json.load(r)
        except urllib.error.HTTPError as e:
            # 429 Too Many Requests / 503: đợi rồi thử lại
            if e.code in (429, 503):
                time.sleep(5 * (k + 1))
                continue
            raise
        # Commons đôi khi báo "search too busy" — đợi rồi thử lại.
        if 'error' not in data:
            return data
        time.sleep(4 + 4 * k)
    raise RuntimeError(str(data.get('error', 'Commons API lỗi')))


# Wikimedia chỉ cho phép một số bề rộng ảnh thu nhỏ chuẩn (250, 330, 500, 960,
# 1280…); bề rộng khác trả lỗi 400. Web dùng 960px, PDF dùng 500px (md.js).
WEB_WIDTH = 960


def thumb(url, width):
    """Link ảnh gốc upload.wikimedia.org → bản thu nhỏ 960px (SVG → PNG)."""
    m = re.match(r'^(https://upload\.wikimedia\.org/wikipedia/[a-z]+)/([0-9a-f])/([0-9a-f]{2})/([^/]+)$', url)
    svg = url.lower().endswith('.svg')
    if not m or (width <= WEB_WIDTH and not svg):
        return url
    base, a, ab, f = m.groups()
    return f'{base}/thumb/{a}/{ab}/{f}/{WEB_WIDTH}px-{f}' + ('.png' if svg else '')


def strip_html(s):
    return html.unescape(re.sub(r'<[^>]+>', '', s or '')).strip()


def search(q, n=15):
    # chỉ lấy ảnh (bỏ PDF, DjVu, video…)
    q = f'{q} -filemime:pdf -filemime:djvu -filemime:video -filemime:tiff -filemime:audio'
    data = get({'action': 'query', 'list': 'search', 'srnamespace': 6, 'srsearch': q, 'srlimit': n})
    for it in data['query']['search']:
        print(it['title'])


def infos(titles, width=WEB_WIDTH):
    """Thông tin nhiều file trong một lần gọi API (tránh bị giới hạn tốc độ)."""
    data = get({
        'action': 'query', 'titles': '|'.join(titles), 'prop': 'imageinfo',
        'iiprop': 'url|extmetadata|size|mime',
    })
    norm = {n['to']: n['from'] for n in data['query'].get('normalized', [])}
    out = {}
    for page in data['query']['pages']:
        title = norm.get(page['title'], page['title'])
        if 'imageinfo' not in page:
            out[title] = None
            continue
        ii = page['imageinfo'][0]
        meta = ii.get('extmetadata', {})
        artist = strip_html(meta.get('Artist', {}).get('value', '')) or 'Không rõ tác giả'
        artist = re.sub(r'\s+', ' ', artist)[:80]
        lic = strip_html(meta.get('LicenseShortName', {}).get('value', '')) or '?'
        url = thumb(ii['url'].split('?')[0], ii.get('width', 0))
        out[title] = {
            'title': title, 'url': url, 'page': ii['descriptionurl'], 'artist': artist,
            'license': lic, 'size': f"{ii.get('width')}x{ii.get('height')}", 'mime': ii.get('mime'),
        }
    return out


def info(title, width=WEB_WIDTH):
    return infos([title], width).get(title)


def md_line(i, caption):
    credit = f"Ảnh: {i['artist']} · {i['license']} · Wikimedia Commons|{i['page']}"
    credit = credit.replace('"', "'")
    return f'![{caption}]({i["url"]} "{credit}")'


if __name__ == '__main__':
    cmd, *args = sys.argv[1:]
    if cmd == 'search':
        search(' '.join(args))
    elif cmd == 'info':
        print(json.dumps(infos(args), ensure_ascii=False, indent=1))
    elif cmd == 'md':
        # md "File:A.jpg" "chú thích A" "File:B.jpg" "chú thích B" ...
        pairs = list(zip(args[0::2], args[1::2]))
        found = infos([t for t, _ in pairs])
        for t, cap in pairs:
            i = found.get(t)
            print(md_line(i, cap) if i else f'<!-- KHÔNG TÌM THẤY {t} -->')
            print(f'   [{i["license"]} · {i["size"]} · {i["mime"]}]' if i else '')
