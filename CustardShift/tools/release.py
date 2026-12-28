"""Rebuild both ZIP archives and the one-file trial without any network access."""
import sys,hashlib,runpy,zipfile,json,datetime,argparse
from pathlib import Path
BASE=Path(__file__).resolve().parents[1]
if not __debug__:raise RuntimeError('Use normal Python mode')
util=runpy.run_path(str(BASE/'tools/verify.py'))
one=runpy.run_path(str(BASE/'tools/export.py'))
parser=argparse.ArgumentParser()
parser.add_argument('--out',required=True,help='new directory outside the source tree')
args=parser.parse_args()
dst=Path(args.out).resolve()
if dst.is_relative_to(BASE):raise SystemExit('Output must be outside the source tree')
data=util['inventory']()
util['inspect'](data)
assert data['Trial.html']==one['bundle']()
assert 'evidence/browser.json' in data
approved=('assess/','brief/','engine/','evidence/','journal/','pantry/','play/','start/','tools/')
top={'README.md','TERMS.md','ENVIRONMENT.md','Trial.html'}
assert all(k in top or k.startswith(approved) for k in data)
assert not any(k.endswith(('.zip','.pyc','.tmp','.bak','.exe')) or '__pycache__' in k for k in data)
if (BASE/'SHA256SUMS.txt').is_file():
    assert (BASE/'SHA256SUMS.txt').read_bytes()==util['manifest'](data)
part={k:v for k,v in data.items() if k.startswith(('brief/','engine/','pantry/','start/'))
      or k in ('TERMS.md','ENVIRONMENT.md','tools/verify.py')}
part['README.md']=data['start/README.md']
assert not any('traceSHA256' in b.decode('utf8') for b in part.values())
util['inspect'](part)
record=max(json.loads(v)['captured'] for k,v in data.items() if k.startswith('journal/') and k.endswith('/record.json'))
moment=datetime.datetime.fromisoformat(record)
# ZIP's DOS header stores local times in even seconds. Stage JSON is authoritative.
stamp=(moment.year,moment.month,moment.day,moment.hour,moment.minute,moment.second//2*2)
dst.mkdir(parents=True,exist_ok=False)
def emit(root,name,content):
    payload={**content,'SHA256SUMS.txt':util['manifest'](content)}
    file=dst/name
    with zipfile.ZipFile(file,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for rel in sorted(payload):
            entry=zipfile.ZipInfo(root+'/'+rel,stamp)
            entry.create_system=3
            entry.external_attr=0o100644<<16
            z.writestr(entry,payload[rel],compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    with zipfile.ZipFile(file) as z:
        assert z.testzip() is None
        assert len(z.namelist())==len(payload)
        assert all(z.read(root+'/'+rel)==content for rel,content in payload.items())
    print('PASS',file.name,len(payload),'files',file.stat().st_size,'bytes')
emit('CustardShift','Custard-Full.zip',data)
emit('CustardStarter','Custard-Start.zip',part)
(dst/'Custard-Play.html').write_bytes(data['Trial.html'])
contents={p.name:p.read_bytes() for p in dst.iterdir() if p.is_file()}
(dst/'SHA256SUMS.txt').write_bytes(util['manifest'](contents))
print((dst/'SHA256SUMS.txt').read_text('ascii').strip())
