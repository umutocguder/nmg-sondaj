# Created by 11Hopem
# Copyright (c) 2026 11Hopem. All rights reserved.
# Licensed under 11Hopem Proprietary License.
# Reads the transcribed handbook pages and builds tr/en/ru lookups for the catalog build.
import json, glob, re
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BASE = os.path.join(ROOT, 'public', 'data', 'tech') + '/'
PAGES = {}
for f in sorted(glob.glob(BASE + 'G*.json')):
    for p in json.load(open(f))['pages']:
        PAGES[p['page']] = p
NAMES, TEXTS = {}, {}
def norm(s): return re.sub(r'\s+', ' ', (s or '').strip()).lower()
def walk(x):
    if isinstance(x, dict):
        if x.get('tr') and ('en' in x):
            NAMES.setdefault(norm(x['tr']), {'tr': x['tr'].strip(), 'en': (x.get('en') or '').strip(), 'ru': (x.get('ru') or '').strip()})
        if x.get('text_tr'):
            TEXTS.setdefault(norm(x['text_tr']), {'tr': x['text_tr'].strip(), 'en': (x.get('text_en') or '').strip(), 'ru': (x.get('text_ru') or '').strip()})
        for v in x.values(): walk(v)
    elif isinstance(x, list):
        for v in x: walk(v)
walk(list(PAGES.values()))
MISSING = []
def L(tr, en, ru): return {'tr': tr, 'en': en, 'ru': ru}
def N(tr, en=None, ru=None):
    if en is not None: return L(tr, en, ru)
    d = NAMES.get(norm(tr))
    if not d or not d['en'] or not d['ru']:
        MISSING.append(tr); return L(tr, tr, tr)
    return dict(d, tr=tr)
def TX(tr_start):
    for k, v in TEXTS.items():
        if k.startswith(norm(tr_start)): return dict(v)
    MISSING.append('TEXT:' + tr_start); return L(tr_start, tr_start, tr_start)
def block(page, idx): return PAGES[page]['blocks'][idx]
