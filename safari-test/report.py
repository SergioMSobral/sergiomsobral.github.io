# One page with all the results and pictures.
import json, os, glob, base64, subprocess, html, sys
OUT = os.environ['OUT']; rows = []; txt = []
if os.path.exists(OUT + 'results.txt'):
    for l in open(OUT + 'results.txt', encoding='utf-8'):
        d = json.loads(l); txt.append('## ' + d['test'] + ' | ' + d.get('agent', '')[-60:])
        for r in d.get('R', []): txt.append('  ' + ' | '.join([r['size'], str(r['screens']) + ' screens', 'errors ' + json.dumps(r['errs']), 'safe ' + str(r.get('safe')), 'hover ' + str(r.get('hover')), 'demo shown after ms: ' + str(r.get('open')), str(len(r['out'])) + ' notes ' + json.dumps(r['out'])]))
        for k, v in d.get('D', {}).items(): txt.append('  ' + k + ' ' + json.dumps(v))
try:
    import paint; txt += paint.check(OUT)
except Exception as e: txt.append('paint check failed: ' + repr(e))
if os.path.exists(OUT + 'twice.txt'):
    K = [json.loads(l) for l in open(OUT + 'twice.txt', encoding='utf-8')]; Z = [k for k in K if k[1] != 0]
    txt.append('## something old left standing? %d screens painted twice, %d differ %s' % (len(K), len(Z), json.dumps(Z)))
t = '\n'.join(txt) or 'no results'; print(t)
# the same lines as notes on the run: those can be read without signing in (notes.py)
i = t.find('## painted?')
for l in [x.strip() for x in (t[:i] if i >= 0 else t).split('\n') if ' screens | ' in x] + [x for x in t.split('\n') if x.startswith('## something old')] + (t[i:].split('\n')[1:9] if i >= 0 else []): print('::notice title=' + sys.argv[1] + '::' + l.strip()[:3000].replace('%', '%25'))
open(os.environ.get('GITHUB_STEP_SUMMARY', '/dev/null'), 'a').write('```\n' + t + '\n```\n')
pics = ''
for f in sorted(glob.glob(OUT + '*.png')):
    if os.environ.get('TRY') and 'NOTHING WAS CHECKED' not in t and not (f in paint.BAD or '_start' in f or 'noanswer' in f): continue
    j = f[:-4] + '.jpg'; subprocess.run(['sips', '-Z', '760', '-s', 'format', 'jpeg', '-s', 'formatOptions', '60', f, '--out', j], capture_output=True)
    if os.path.exists(j): pics += '<figure data-n="%s"><img src="data:image/jpeg;base64,%s"><figcaption>%s</figcaption></figure>' % (os.path.basename(f)[:-4], base64.b64encode(open(j, 'rb').read()).decode(), os.path.basename(f)[:-4])
open(OUT + sys.argv[1], 'w', encoding='utf-8').write('<!doctype html><meta charset=utf-8><style>body{margin:6px;font:12px Arial;background:#999}figure{display:inline-block;margin:3px;vertical-align:top}img{height:300px;display:block}pre{white-space:pre-wrap;background:#fff}</style>' + pics + '<pre>' + html.escape(t) + '</pre>')
