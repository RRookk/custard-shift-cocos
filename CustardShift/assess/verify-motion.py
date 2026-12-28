"""Independent certificate verifier. No JavaScript engine or game module.
The verifier accepts ordinary runs and one-loss recovery probes. It consumes
4-bit controller input, recomputes contacts with exact fractions and hashes
the entire run. Hashes are compared after reconstruction, never as an oracle.
"""
from fractions import Fraction
from pathlib import Path
from hashlib import sha256
from math import floor
from collections import Counter
import json
HERE=Path(__file__).resolve().parent
def courses():
    raw=(HERE.parent/'pantry'/'courses.js').read_text(encoding='utf-8')
    return json.loads(raw.split('const courses=',1)[1].split(';\n',1)[0])
def frames(tape):
    prior=None
    for n,value in tape:
        assert type(n) is int and 0<n<32768 and type(value) is int and 0<=value<16
        assert value!=prior,'adjacent equal segments must be merged'
        prior=value
        yield from [value]*n
def top(s,t):
    x,y=s[1]*8,s[2]*8
    if s[0]!='lift':return x,y
    dx,dy,length,phase=s[4:]
    # Triangle wave represented as a rational, not by incremental motion.
    part=Fraction((phase+t)%length,length)
    k=1-abs(1-2*part)
    return floor(x+8*dx*k+Fraction(1,2)),floor(y+8*dy*k+Fraction(1,2))
def meets(x0,y0,x1,y1,rect):
    left,top_edge,width,height=rect[:4]
    limits=[(x0,x1,8*(left-14),8*(left+width+14)),
            (y0,y1,8*top_edge,8*(top_edge+height+36))]
    intervals=[(0,1)]
    for start,end,low,high in limits:
        if start==end:
            if not low<start<high:return False
        else:intervals.append(sorted([Fraction(a-start,end-start) for a in (low,high)]))
    return max(a for a,b in intervals)<min(b for a,b in intervals)
def crossings(slabs,t,x,y,X,Y,gone):
    hits=[]
    for k,s in enumerate(slabs):
        if gone>>k&1:continue
        start,old=top(s,t-1)
        end,new=top(s,t)
        # Signed separation of the feet from the one-way surface.
        before,after=old-y,new-Y
        if before<0 or after>0 or before==after:continue
        step=Fraction(before,before-after)
        left=start+(end-start)*step
        center=x+(X-x)*step
        if center+112>left and center-112<left+8*s[3]:hits.append((step,k,new))
    return sorted(hits)
def inspect(course,record,full=True,recover=False):
    slabs=course['slabs']
    x,support=course['start']
    x*=8;y=top(slabs[support],0)[1]
    vx=vy=held=gone=inventory=0
    rising=plunge=checked=won=gate=False
    patience=6;queue=0
    seals=sum(1<<i for i,a in enumerate(course['items']) if a[0]=='seal')
    all_items=(1<<len(course['items']))-1
    runhash=sha256()
    actions=[];materials=set();hits=0
    phase=deaths=frozen=0
    saved=None
    for tick,buttons in enumerate(frames(record['input']),1):
        assert not won,'extra input after win'
        signals=[]
        if frozen:
            assert buttons==0 and saved,'release all keys during the recovery test'
            held=0;frozen-=1
            if not frozen:
                phase,inventory,gone=saved
                x,support=course['save'];x*=8
                y=top(slabs[support],phase)[1]
                vx=vy=queue=0
                rising=plunge=gate=False
                patience=6
                signals.append('respawn')
            if signals:actions.append([tick,*signals])
            sample=[buttons,x,y,vx,vy,support,phase,tick,inventory,gone,deaths,frozen,int(checked),0]
            runhash.update((','.join(map(str,sample))+'\n').encode('ascii'))
            continue
        phase+=1
        on=support>=0
        heading=int(buttons&2!=0)-int(buttons&1!=0)
        target=heading*42
        rate=((7,6) if on else (3,2))[not heading]
        vx=max(vx-rate,min(vx+rate,target))
        pressed=buttons&(~held)
        held=buttons
        if on:patience=6
        if pressed&4:queue=7
        if queue and (on or patience) and not plunge:
            if not on:signals.append('grace')
            if not pressed&4:signals.append('queued')
            vy=-92;rising=True;support=-1;patience=queue=0
            signals.append('jump')
        elif pressed&8 and not on and not plunge:
            rising=False;plunge=True;patience=queue=0
            vx=(1 if vx>0 else -1)*(abs(vx)//2)
            vy=176
            signals.append('dive')
        if rising and vy<0 and not buttons&4:
            rising=False;vy=max(-38,vy)
        if not on:patience=max(patience-1,0)
        queue=max(0,queue-1)
        x0,y0=x,y
        x+=vx
        if support!=-1:
            slab=slabs[support]
            materials.add(slab[0])
            old_left=top(slab,phase-1)[0]
            left,y=top(slab,phase)
            x+=left-old_left
            if slab[0]=='belt':x+=slab[4]
            x=min(course['width']*8-112,max(112,x))
            vy=0
            if not left-112<x<left+8*slab[3]+112:
                support=-1;signals.append('edge')
        else:
            x=min(course['width']*8-112,max(112,x))
            vy=176 if plunge else min(vy+4,136)
            if vy>=0:rising=False
            y+=vy
            if y<288:y=288;vy=0;rising=False
            for fraction,k,bottom in crossings(slabs,phase,x0,y0,x,y,gone):
                hits+=1
                kind=slabs[k][0];materials.add(kind)
                if kind=='crisp' and plunge:
                    gone|=1<<k;signals.append('crack:'+str(k));continue
                y=bottom
                if kind=='foam' and plunge:
                    vy=-136;support=-1;queue=patience=0
                    signals.append('spring:'+str(k))
                else:
                    vy=0;patience=6;support=k;signals.append('land:'+str(k))
                rising=plunge=False
                break
        if x==112 or x==course['width']*8-112:vx=0
        spike=any(meets(x0,y0,x,y,v) for v in course['spikes'])
        if spike or y>=4160:
            assert recover and deaths==0 and saved and inventory!=saved[1],('unexpected hazard',tick)
            deaths+=1;frozen=24
            signals.append('spike' if spike else 'syrup')
            actions.append([tick,*signals])
            sample=[buttons,x,y,vx,vy,support,phase,tick,inventory,gone,deaths,frozen,int(checked),0]
            runhash.update((','.join(map(str,sample))+'\n').encode('ascii'))
            continue
        for idx,(typ,u,v) in enumerate(course['items']):
            if inventory>>idx&1:continue
            if meets(x0,y0,x,y,[u-12,v-12,24,24]):
                inventory|=1<<idx;signals.append('pick:'+str(idx))
        if course.get('save') and not checked:
            sx,ground=course['save']
            if support==ground and abs(x-sx*8)<=224:
                saved=(phase,inventory,gone)
                checked=True;signals.append('check')
        ex,base=course['exit']
        touching=support==base and abs(x-ex*8)<=240
        if touching and inventory&seals==seals:
            won=True;signals.append('finish')
        elif touching and not gate:signals.append('missing')
        gate=touching
        if signals:actions.append([tick,*signals])
        sample=[buttons,x,y,vx,vy,support,phase,tick,inventory,gone,deaths,frozen,int(checked),int(won)]
        runhash.update((','.join(map(str,sample))+'\n').encode('ascii'))
    assert deaths==int(recover)
    assert won and tick==record['frames']
    assert checked==bool(course.get('save'))
    if full:
        assert inventory==all_items
        assert runhash.hexdigest()==record['traceSHA256'],('trace',record['id'])
        assert actions==record['events'],('events',record['id'])
        assert dict(Counter(e.split(':')[0] for r in actions for e in r[1:]))==record['counts']
    else:
        assert inventory==seals,'optional-star no longer optional'
    return tick,hits,materials
def main():
    if not __debug__:raise RuntimeError('Run without Python optimization')
    data=courses()
    checks=json.loads((HERE/'witness.json').read_bytes())
    assert len(checks)==len(data)==12
    total=contact=0
    for i,(course,record) in enumerate(zip(data,checks),1):
        assert i==record['id'] and record['name']==course['name']
        assert len([s for s in course['items'] if s[0]=='sweet'])==3
        ticks,n,materials=inspect(course,record)
        if i>=9:assert {'foam','crisp','lift'}<=materials
        total+=ticks;contact+=n
        print('PASS',i,ticks,'ticks',n,'contacts',','.join(sorted(materials)))
    few=json.loads((HERE/'alternate.json').read_bytes())
    alt,_,_=inspect(data[0],few,False)
    recovery=json.loads((HERE/'recovery.json').read_bytes())
    assert [w['id'] for w in recovery]==[k+1 for k,v in enumerate(data) if 'save' in v]
    retries=retry_hits=0
    for w in recovery:
        d=data[w['id']-1]
        assert d['name']==w['name']
        t,h,_=inspect(d,w,recover=True)
        retries+=t;retry_hits+=h
        print('PASS recovery',w['id'],t,'ticks',h,'contacts, one loss and changed inventory')
    print('PASS complete recovery runs',retries,'ticks',retry_hits,'contacts')
    print('PASS independent simulation',total,'ticks',contact,'contacts. Alternate zero-sweet finish',alt,'ticks')
if __name__=='__main__':main()
