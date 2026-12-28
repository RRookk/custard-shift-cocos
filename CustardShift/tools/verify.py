"""Check a freshly unpacked package, the vendored Cocos sources and HTML links.
Requires Python 3.10 or later. Writes nothing. Use normal, non-optimized mode.
"""
from pathlib import Path,PurePosixPath
from html.parser import HTMLParser
from urllib.parse import unquote,urlsplit
import hashlib,json,re,sys
BASE=Path(__file__).resolve().parents[1]
MANIFEST='SHA256SUMS.txt'
def sha(b):return hashlib.sha256(b).hexdigest()
def require(ok,message):
    if not ok:raise ValueError(message)
def safe(path):
    s=PurePosixPath(path)
    require(not s.is_absolute() and '..' not in s.parts and all(not x.startswith('.') for x in s.parts),
            'unsafe relative name')
    require(path==s.as_posix() and re.fullmatch('[A-Za-z0-9_./-]+',path),'unsupported package name')
    return path
def inventory():
    content={}
    for p in BASE.rglob('*'):
        require(not p.is_symlink(),'unexpected symlink')
        if not p.is_file():continue
        rel=safe(p.relative_to(BASE).as_posix())
        if rel!=MANIFEST:content[rel]=p.read_bytes()
    require(len(set(s.casefold() for s in content))==len(content),'case collision')
    return content
def manifest(data):
    return ''.join(sha(data[k])+'  '+safe(k)+'\n' for k in sorted(data)).encode('ascii')
def engine(data):
    index=data['engine/source.json']
    require(sha(index)=='bd53c737eb316961bc8d073005db76f356c45ce272e1ccfe5c4e72d577ab3094','source index altered')
    source=json.loads(index)
    raw=data['engine/cocos-3.12.js']
    require(sha(raw)==source['bundle_sha256'],'engine mismatch')
    require(source['engine']=='Cocos2d-JS v3.12' and len(source['files'])==75,'unexpected vendor subset')
    end=0
    for f in source['files']:
        start=f['offset']
        require(start>=end and f['bytes']>0,'vendor offsets')
        end=start+f['bytes'];body=raw[start:end]
        require(sha(body)==f['sha256'],'engine source altered')
        gid=hashlib.sha1(b'blob '+str(len(body)).encode('ascii')+b'\0'+body).hexdigest()
        require(gid==f['git_blob'],'vendor identifier mismatch')
    require(len(source['licenses'])==2,'license count')
    for doc in source['licenses']:
        raw=data['engine/'+safe(doc['name'])]
        require(sha(raw)==doc['sha256'] and b'Permission is hereby granted' in raw,'upstream notice')
    print('PASS engine 75 parts, 2 notices')
def markers(data):
    reports=sorted(k for k in data if re.match(r'journal/\d\d-[a-z-]+/record\.json$',k))
    for i,k in enumerate(reports):
        d=json.loads(data[k])
        base=PurePosixPath(k).parent
        require(d['stage']==base.name and base.name.startswith(str(i).zfill(2)+'-'),'invalid stage order')
        for path,item in d['files'].items():
            raw=data[(base/safe(path)).as_posix()]
            require(len(raw)==item['bytes'] and sha(raw)==item['sha256'],'stage mismatch')
    print('PASS stage snapshots',len(reports))
    if 'evidence/browser.json' in data:
        web=json.loads(data['evidence/browser.json'])
        require(web['complete'] and web['disconnected'] and web['ownProcessEnded'],'browser report incomplete')
        require(sha(data['Trial.html'])==web['trialSHA256'],'different trial build')
        for name,img in web['screenshots'].items():
            raw=data['evidence/'+safe(name)]
            require(len(raw)==img['bytes'] and sha(raw)==img['sha256'],'screenshot mismatch')
        print('PASS offline trial, screenshots',len(web['screenshots']))
class Page(HTMLParser):
    def __init__(self,k,data):
        super().__init__()
        self.file=k
        self.bank=data
    def handle_starttag(self,tag,attrs):
        for key,value in attrs:
            if key not in ('src','href'):continue
            if not value or value.startswith(('data:','#')):continue
            u=urlsplit(value)
            require(not u.scheme and not u.netloc and not u.query,'unexpected external resource')
            p=(BASE/PurePosixPath(self.file).parent/unquote(u.path)).resolve()
            require(p.is_relative_to(BASE) and p.relative_to(BASE).as_posix() in self.bank,'broken local dependency')
def inspect(data):
    engine(data)
    for k in ('start/index.html','play/index.html','Trial.html'):
        if k in data:
            p=Page(k,data);p.feed(data[k].decode('utf8'));p.close()
    rows=json.loads(data['brief/presets.json'])['cases']
    spec=json.loads(data['brief/rules.json'])
    require(sum(s['pts'] for s in rows)==54,'public score')
    require(sum(s['pts'] for s in spec['extra'])==14,'additional score')
    require(sum(s['pts'] for s in spec['manual'])==32,'review score')
    all_rows=rows+spec['extra']+spec['manual']
    require(len(set(r['code'] for r in all_rows))==26,'test identifiers')
    require({v for r in all_rows for v in r['needs']}=={'J%02d'%n for n in range(1,13)},'coverage')
    if 'Trial.html' in data:
        require('play/motor.js' in data and 'assess/grade.cjs' in data,'reference missing')
        markers(data)
    else:
        prefixes=('brief/','start/','pantry/','engine/')
        files={'README.md','ENVIRONMENT.md','TERMS.md','tools/verify.py'}
        require(all(k in files or k.startswith(prefixes) for k in data),'answers in starter')
        require(b'Implement create(course)' in data['start/entry.js'],'starter adapter')
        print('PASS isolated starter')
    print('PASS local entry references, 26 tests cover all 12 requirements')
if __name__=='__main__':
    files=inventory()
    require((BASE/MANIFEST).read_bytes()==manifest(files),'checksum or file list mismatch')
    inspect(files)
    print('PASS all',len(files),'manifest entries')
