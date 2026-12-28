"""Export the Cocos application as a local, self-contained HTML file."""
from pathlib import Path
import json,re,base64,hashlib,sys
BASE=Path(__file__).resolve().parents[1]
ENGINE=BASE/'engine'
def signature(data):return hashlib.sha256(data).hexdigest()
def bundle():
    main=BASE/'play'
    html=(main/'index.html').read_text(encoding='utf8')
    css=(main/'patisserie.css').read_text(encoding='utf8')
    html=html.replace('<link rel="stylesheet" href="patisserie.css">','<style>\n'+css+'</style>')
    html=html.replace("'self' file: ",'')
    specs=(BASE/'TERMS.md').read_text(encoding='utf8').splitlines()
    notes=[s for s in specs if s.startswith(('本题使用生成式 AI','成交并按约付款后','引擎沿用上游 MIT'))]
    assert len(notes)==3
    notes[2]=notes[2].split('请以')[0]
    meta=json.loads((ENGINE/'source.json').read_bytes())
    license_data={}
    for item in meta['licenses']:
        assert item['name'] in ('LICENSE_cocos2d-html5.txt','LICENSE_cocos2d-x.txt')
        raw=(ENGINE/item['name']).read_bytes()
        assert signature(raw)==item['sha256']
        license_data[item['name']]=raw.decode('utf8')
    rules=json.dumps({'rights':'\n\n'.join(notes),'licenses':license_data,'source':meta},ensure_ascii=True,separators=(',',':')).replace('<','\\u003c')
    tags=re.findall('<script src="([^"]+)"[>]'+r'</script>',html)
    assert len(tags)==9 and tags[0]=='../engine/cocos-3.12.js'
    for relative in tags:
        script=(main/relative).resolve()
        assert script.suffix=='.js' and script.is_relative_to(BASE.resolve())
        if script.parent==ENGINE:
            # The source contains a literal script end tag in a comment. Preserve
            # all bytes using an inert Base64 element and a local decode step.
            raw=script.read_bytes()
            assert signature(raw)==meta['bundle_sha256']=='02faed057595f63dbcd3a3acb16cd92194e1827cd11c31b4f5da19136935c85b'
            body=base64.b64encode(raw).decode('ascii')
            block=('<script id="puddingRights" type="application/json">'+rules+'</script>\n'
                   '<script id="cocosSource" type="application/octet-stream">'+body+'</script>\n'
                   '<script>(()=>{const data=document.getElementById("cocosSource").textContent;'
                   'const js=new TextDecoder("utf-8",{ignoreBOM:true}).decode(Uint8Array.from(atob(data),x=>x.charCodeAt(0)));'
                   'const asset=document.createElement("script");asset.textContent=js;document.head.append(asset);})();</script>')
        else:
            js=script.read_text(encoding='utf8')
            assert '</script' not in js.lower()
            block='<script>\n'+js+'</script>'
        html=html.replace('<script src="'+relative+'"></script>',block)
    assert '<script src=' not in html and 'rel="stylesheet"' not in html
    assert base64.b64decode(re.search('id="cocosSource" [^>]+>([^<]+)',html)[1],validate=True)==(ENGINE/'cocos-3.12.js').read_bytes()
    info=json.loads(re.search('id="puddingRights" [^>]+>([^<]+)',html)[1])
    for label,body in info['licenses'].items():assert body.encode('utf8')==(ENGINE/label).read_bytes()
    return html.encode('utf8')
if __name__=='__main__':
    if not __debug__:raise RuntimeError('Use normal Python mode')
    content=bundle()
    dest=BASE/'Trial.html'
    if '--write' in sys.argv:dest.write_bytes(content)
    assert dest.read_bytes()==content
    print('PASS Trial.html bytes',len(content),'SHA256',signature(content))
    print('PASS nine scripts assembled, byte-identical Cocos engine and both upstream licenses')
