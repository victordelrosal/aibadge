#!/usr/bin/env python3
"""Lesson lint: every lesson that asks for work must give the learner a place to hand it in.

Born 15 Dec 2026: The Harness told learners to "submit via Moodle", the site had no box,
and a learner emailed Victor. Run before every push that touches tutorials/, index.html or g/.
Exit 1 on any problem.
"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
quest = (root / 'g/lessons.js').read_text()
index = (root / 'index.html').read_text()
problems = []
ASKS = re.compile(r'submit (it|your (work|url|link|page|project))|paste (the|a) (public )?(link|url)|hand (it )?in\b|moodle', re.I)
for m in re.finditer(r"\['([a-z0-9-]+)',(\d),'[^']*','[^']*','([^']+)'(,1)?\]", quest):
    lid, path, qsub = m.group(1), m.group(3), bool(m.group(4))
    f = root / path
    if not f.exists():
        problems.append(f'{lid}: lesson file missing ({path})'); continue
    html = f.read_text()
    has_box = f'data-exercise-submission="{lid}"' in html
    im = re.search(r"\{ id: '" + re.escape(lid) + r"', moduleId:[^}]*\}", index)
    isub = bool(im and 'submit: true' in im.group(0))
    if 'moodle' in html.lower():
        problems.append(f'{lid}: mentions Moodle; learners on aibadge.app cannot reach it')
    if qsub != isub:
        problems.append(f'{lid}: submit flag differs (g/lessons.js={qsub}, index.html={isub})')
    if (qsub or isub) and not has_box:
        problems.append(f'{lid}: marked as a submit lesson but has no submit box')
    if has_box and not (qsub and isub):
        problems.append(f'{lid}: has a submit box but is not marked submit in both lists')
    if not has_box and ASKS.search(re.sub(r'<[^>]+>', ' ', html)):
        problems.append(f'{lid}: asks the learner to submit or hand in work, but has no submit box')
for p in problems: print('FAIL', p)
print(f'{len(problems)} problem(s)')
sys.exit(1 if problems else 0)
