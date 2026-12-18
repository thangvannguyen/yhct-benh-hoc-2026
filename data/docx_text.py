"""Đọc .docx thành danh sách dòng, giữ lại những gì trích xuất thường làm mất.

- Nhãn danh sách tự đánh số ("1.", "a)", "I.") nằm trong numbering.xml chứ không
  nằm trong text → dựng lại bằng cách đếm theo numId/ilvl, đúng như Word hiển thị.
- Ký tự font Symbol/Wingdings (≥ × µ ↑ ±…) được Word lưu bằng <w:sym>, không phải
  text → map sang Unicode. Ký tự chưa biết giữ dạng [sym:Font:XXXX] để dễ thấy.
- Chỉ số trên/dưới (10¹², β₂, 39°C) → ký tự Unicode tương ứng; không đổi được thì
  ghi ^(…) / _(…).

Dùng cho extract_text.py (xuất text làm tư liệu viết bài học).
"""
import re
import unicodedata

from docx import Document
from docx.oxml.ns import qn

SYMBOL = {
    'f0b3': '≥', 'f0a3': '≤', 'f0b4': '×', 'f06d': 'µ', 'f0ad': '↑', 'f0af': '↓',
    'f0ae': '→', 'f0ac': '←', 'f0b1': '±', 'f0b0': '°', 'f061': 'α', 'f062': 'β',
    'f067': 'γ', 'f064': 'δ', 'f044': 'Δ', 'f0b9': '≠', 'f0bb': '≈', 'f0de': '⇒',
    'f0db': '⇔', 'f0a5': '∞', 'f02d': '−', 'f0b7': '•', 'f03e': '>', 'f03c': '<',
    'f0b5': '∝', 'f02b': '+', 'f0b8': '÷', 'f0d7': '·', 'f0bc': '…',
}
WINGDINGS = {'f0e0': '→', 'f0e8': '→', 'f0d8': '➢', 'f0a7': '▪', 'f0fc': '✓', 'f0b7': '•', 'f0f0': '⇨'}

SUP = str.maketrans('0123456789+-−=()n', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁼⁽⁾ⁿ')
SUB = str.maketrans('0123456789+-=()', '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎')

# OCR đôi khi nhận chữ Latin thành chữ Cyrillic trông giống hệt ("С. Нео").
CYRILLIC_TO_LATIN = str.maketrans({
    'А': 'A', 'В': 'B', 'С': 'C', 'Е': 'E', 'Н': 'H', 'К': 'K', 'М': 'M',
    'О': 'O', 'Р': 'P', 'Т': 'T', 'Х': 'X', 'а': 'a', 'с': 'c', 'е': 'e',
    'о': 'o', 'р': 'p', 'х': 'x', 'у': 'y', 'і': 'i',
})


def clean(s):
    s = unicodedata.normalize('NFC', s).translate(CYRILLIC_TO_LATIN)
    s = s.replace(' ', ' ').replace('​', '')
    return s


def _sym(el):
    font = (el.get(qn('w:font')) or '').lower()
    ch = (el.get(qn('w:char')) or '').lower()
    if len(ch) == 4 and not ch.startswith('f0'):
        ch = 'f0' + ch[2:]
    table = WINGDINGS if 'wingding' in font else SYMBOL
    return table.get(ch) or f'[sym:{font}:{ch}]'


def _script(text, kind):
    if not text.strip():
        return text
    if kind == 'superscript':
        if text.strip().lower() in ('o', '0') :
            return '°'
        t = text.translate(SUP)
        return t if all(c in '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿ ' for c in t) else f'^({text})'
    t = text.translate(SUB)
    return t if all(c in '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ ' for c in t) else f'_({text})'


def run_text(r):
    """Text của một <w:r>, có xử lý <w:sym>, tab, xuống dòng, chỉ số trên/dưới."""
    parts = []
    for c in r.iterchildren():
        tag = c.tag
        if tag == qn('w:t'):
            parts.append(c.text or '')
        elif tag == qn('w:tab'):
            parts.append('\t')
        elif tag in (qn('w:br'), qn('w:cr')):
            parts.append('\n')
        elif tag == qn('w:sym'):
            parts.append(_sym(c))
        elif tag == qn('w:noBreakHyphen'):
            parts.append('-')
    text = ''.join(parts)
    rpr = r.find(qn('w:rPr'))
    if rpr is not None:
        va = rpr.find(qn('w:vertAlign'))
        if va is not None and va.get(qn('w:val')) in ('superscript', 'subscript'):
            text = _script(text, va.get(qn('w:val')))
    return text


def para_text(p_el):
    """Text của một <w:p> (kể cả run nằm trong hyperlink / smartTag / ins)."""
    out = []
    for r in p_el.iter(qn('w:r')):
        # bỏ run bị xoá (track changes)
        anc = r.getparent()
        if anc is not None and anc.tag == qn('w:del'):
            continue
        out.append(run_text(r))
    return clean(''.join(out))


def _is_bold(p_el):
    runs = [r for r in p_el.iter(qn('w:r')) if run_text(r).strip()]
    if not runs:
        return False
    for r in runs:
        rpr = r.find(qn('w:rPr'))
        b = rpr.find(qn('w:b')) if rpr is not None else None
        if b is None or b.get(qn('w:val')) in ('0', 'false'):
            return False
    return True


def _roman(n):
    vals = [(1000, 'm'), (900, 'cm'), (500, 'd'), (400, 'cd'), (100, 'c'), (90, 'xc'),
            (50, 'l'), (40, 'xl'), (10, 'x'), (9, 'ix'), (5, 'v'), (4, 'iv'), (1, 'i')]
    out = ''
    for v, r in vals:
        while n >= v:
            out += r
            n -= v
    return out


def _fmt(n, numfmt):
    if numfmt == 'decimal':
        return str(n)
    if numfmt == 'upperLetter':
        return chr(64 + n) if 1 <= n <= 26 else str(n)
    if numfmt == 'lowerLetter':
        return chr(96 + n) if 1 <= n <= 26 else str(n)
    if numfmt == 'upperRoman':
        return _roman(n).upper()
    if numfmt == 'lowerRoman':
        return _roman(n)
    return None  # bullet / none


class Numbering:
    """Đếm nhãn danh sách theo numbering.xml."""

    def __init__(self, doc):
        self.levels = {}
        self.abstract_of = {}
        self.counters = {}
        try:
            root = doc.part.numbering_part.element
        except (KeyError, NotImplementedError):
            return
        abstracts = {}
        for an in root.findall(qn('w:abstractNum')):
            aid = an.get(qn('w:abstractNumId'))
            lv = {}
            for l in an.findall(qn('w:lvl')):
                ilvl = int(l.get(qn('w:ilvl')))
                f = l.find(qn('w:numFmt'))
                t = l.find(qn('w:lvlText'))
                st = l.find(qn('w:start'))
                lv[ilvl] = (
                    f.get(qn('w:val')) if f is not None else 'decimal',
                    t.get(qn('w:val')) if t is not None else '',
                    int(st.get(qn('w:val'))) if st is not None else 1,
                )
            abstracts[aid] = lv
        for num in root.findall(qn('w:num')):
            nid = num.get(qn('w:numId'))
            aid = num.find(qn('w:abstractNumId')).get(qn('w:val'))
            self.abstract_of[nid] = aid
            self.levels[nid] = abstracts.get(aid, {})

    def label(self, num_id, ilvl):
        lv = self.levels.get(num_id)
        if not lv or ilvl not in lv:
            return None
        aid = self.abstract_of[num_id]
        cnt = self.counters.setdefault(aid, [0] * 10)
        cnt[ilvl] = cnt[ilvl] + 1 if cnt[ilvl] else lv[ilvl][2]
        for deeper in range(ilvl + 1, 10):
            cnt[deeper] = 0
        numfmt, text, _ = lv[ilvl]
        if _fmt(1, numfmt) is None:
            return '•'

        def sub(m):
            k = int(m.group(1)) - 1
            f = lv.get(k, ('decimal', '', 1))[0]
            return _fmt(cnt[k] or lv.get(k, ('', '', 1))[2], f) or ''

        return re.sub(r'%(\d)', sub, text)


def _num_props(p_el, styles_numpr):
    ppr = p_el.find(qn('w:pPr'))
    numpr = ppr.find(qn('w:numPr')) if ppr is not None else None
    if numpr is None and ppr is not None:
        ps = ppr.find(qn('w:pStyle'))
        if ps is not None:
            numpr = styles_numpr.get(ps.get(qn('w:val')))
    if numpr is None:
        return None
    nid_el = numpr.find(qn('w:numId'))
    if nid_el is None:
        return None
    nid = nid_el.get(qn('w:val'))
    if nid == '0':
        return None
    il = numpr.find(qn('w:ilvl'))
    return nid, int(il.get(qn('w:val'))) if il is not None else 0


def read_lines(path):
    """Trả về list dict: {kind:'p', text, label, ilvl, bold} hoặc {kind:'table', rows}."""
    doc = Document(path)
    numbering = Numbering(doc)
    styles_numpr = {}
    for st in doc.styles.element.findall(qn('w:style')):
        ppr = st.find(qn('w:pPr'))
        if ppr is not None and ppr.find(qn('w:numPr')) is not None:
            styles_numpr[st.get(qn('w:styleId'))] = ppr.find(qn('w:numPr'))

    out = []

    def handle_p(el):
        text = para_text(el)
        np_ = _num_props(el, styles_numpr)
        label, ilvl = None, None
        if np_:
            ilvl = np_[1]
            label = numbering.label(*np_)
        if not text.strip() and not label:
            return
        out.append({'kind': 'p', 'text': text, 'label': label, 'ilvl': ilvl, 'bold': _is_bold(el)})

    def handle_tbl(el):
        rows = []
        for tr in el.findall(qn('w:tr')):
            cells = []
            for tc in tr.findall(qn('w:tc')):
                cells.append(' / '.join(para_text(p).strip() for p in tc.findall(qn('w:p')) if para_text(p).strip()))
            rows.append(cells)
        out.append({'kind': 'table', 'rows': rows})

    for child in doc.element.body.iterchildren():
        if child.tag == qn('w:p'):
            handle_p(child)
        elif child.tag == qn('w:tbl'):
            handle_tbl(child)
        elif child.tag == qn('w:sdt'):
            content = child.find(qn('w:sdtContent'))
            for c in (content if content is not None else []):
                if c.tag == qn('w:p'):
                    handle_p(c)
                elif c.tag == qn('w:tbl'):
                    handle_tbl(c)
    return out


def render_line(item):
    if item['kind'] == 'table':
        lines = ['[BẢNG]']
        for r in item['rows']:
            lines.append('| ' + ' | '.join(c.replace('\n', ' / ') for c in r) + ' |')
        lines.append('[/BẢNG]')
        return '\n'.join(lines)
    indent = '    ' * (item['ilvl'] or 0)
    lab = (item['label'] + ' ') if item['label'] else ''
    b = '**' if item['bold'] else ''
    return f"{indent}{lab}{b}{item['text'].strip()}{b}"
