"""Compare the public runner, the adjudicator and deliberately faulty local
implementations. Only temporary, trusted adapters are ever executed."""
from pathlib import Path
import sys,subprocess,json,os
here=Path(__file__).resolve().parent
app=here.parent/'PuddingShift'
grade=app/'assess/grade.cjs'
solution=app/'play/entry.js'
if not __debug__:raise RuntimeError('Use normal mode')
def go(*parameters,code=0):
    p=subprocess.run(['node','--max-old-space-size=96',*map(str,parameters)],capture_output=True)
    result=p.stdout.decode('utf-8')
    if code!=p.returncode:raise Exception(('unexpected return',p.returncode,result[:200],p.stderr.decode('utf8')[:200]))
    return result
def test():
    w=here/'trial-judges'
    w.mkdir(exist_ok=True)
    reports=[]
    baseline=go(grade)
    assert baseline.count('PASS T')==18 and baseline.count('PENDING M')==8
    assert 'AUTOMATIC 68 /68' in baseline and 'FINAL' not in baseline
    reports.append('PASS reference 18 automated, 8 unscored')
    empty=go(grade,app/'start/entry.js',code=1)
    assert empty.count('FAIL T')==18 and 'AUTOMATIC 0 /68' in empty
    reports.append('PASS unimplemented adapter 0, no accidental credit')
    blank=go(grade,solution,app/'brief/review.blank.json')
    assert baseline==blank
    reports.append('PASS null review left pending')
    doc=json.loads((app/'brief/review.blank.json').read_bytes())
    for v in doc.values():v.update(passPlaceholder=True,evidence='MOCK UNIT INPUT')
    for v in doc.values():v['pass']=v.pop('passPlaceholder')
    def score():
        f=w/'mock.json';f.write_text(json.dumps(doc))
        return go(grade,solution,f,code=0 if expected=='ACCEPT' else 1)
    expected='ACCEPT'
    assert 'FINAL 100 /100 ACCEPT' in score()
    doc['M01']['pass']=False
    expected='REVISE'
    assert 'FINAL 95 /100 REVISE' in score()
    doc['M01']['pass']=True
    for k in ('M03','M04','M05','M07'):doc[k]['pass']=False
    expected='ACCEPT'
    assert 'FINAL 85 /100 ACCEPT' in score()
    doc['M02']['pass']=False
    expected='REVISE'
    assert 'FINAL 80 /100 REVISE' in score()
    reports.append('PASS scoring branch and hard gates checked with synthetic reviews only')
    target=(app/'play/motor.js').read_text(encoding='utf8')
    (w/'entry.js').write_bytes(solution.read_bytes())
    for a,b,key in [('grace:6','grace:5','T03'),('buffer:7','buffer:6','T04'),
                    ('spring:136','spring:132','T06'),('s.bag=record?record.bag:0','s.bag=s.bag','T12')]:
        assert target.count(a)==1
        (w/'motor.js').write_text(target.replace(a,b),encoding='utf8')
        assert 'FAIL '+key in go(grade,w/'entry.js',code=1)
        reports.append('PASS fault caught by '+key)
    return '\n'.join(reports)+'\n'
if __name__=='__main__':
    result=test()
    (here/'judge.log').write_text(result,encoding='utf8',newline='\n')
    print(result)
