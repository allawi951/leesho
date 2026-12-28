# يحوّل أساس VRoid الرسمي (CC0) إلى ملف خفيف للعبة: شبكة وحدة + أوزان + تعابير + صورة وحدة لكل الملابس والوجه.
# python3 tools/avatar.py <مجلد ملفات VRM> [hijab.json]
import struct,json,io,sys,os
import numpy as np
from PIL import Image, ImageFilter
D=sys.argv[1]; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); SC=.93
class Vrm:
    def __init__(s,f,flip=False):
        b=open(os.path.join(D,f+'.vrm'),'rb').read(); n=struct.unpack('<I',b[12:16])[0]; s.j=json.loads(b[20:20+n]); s.B=b[28+n:]; j=s.j; s.flip=flip
        W=[None]*len(j['nodes'])
        def mat(n):
            if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
            m=np.eye(4); x,y,z,w=n.get('rotation',[0,0,0,1]); m[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])*np.array(n.get('scale',[1,1,1])); m[:3,3]=n.get('translation',[0,0,0]); return m
        def go(i,P):
            W[i]=P@mat(j['nodes'][i]); [go(c,W[i]) for c in j['nodes'][i].get('children',[])]
        for r in j['scenes'][0]['nodes']: go(r,np.eye(4))
        s.W=W; s.name={n['name']:i for i,n in enumerate(j['nodes']) if 'name' in n}
    def acc(s,i):
        a=s.j['accessors'][i]; c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; t={5126:'f4',5123:'u2',5125:'u4',5121:'u1'}[a['componentType']]
        if 'bufferView' not in a: return np.zeros((a['count'],c),t)
        v=s.j['bufferViews'][a['bufferView']]; st=v.get('byteStride',0); sz=np.dtype(t).itemsize*c; o=v.get('byteOffset',0)+a.get('byteOffset',0)
        r=np.frombuffer(s.B,t,a['count']*c,o).reshape(-1,c) if st in(0,sz) else np.stack([np.frombuffer(s.B,t,c,o+k*st) for k in range(a['count'])]); r=r.copy()
        if 'sparse' in a:
            q=a['sparse']; iv=s.j['bufferViews'][q['indices']['bufferView']]; it={5123:'u2',5125:'u4',5121:'u1'}[q['indices']['componentType']]; ix=np.frombuffer(s.B,it,q['count'],iv.get('byteOffset',0)+q['indices'].get('byteOffset',0)); vv=s.j['bufferViews'][q['values']['bufferView']]; r[ix]=np.frombuffer(s.B,t,q['count']*c,vv.get('byteOffset',0)+q['values'].get('byteOffset',0)).reshape(-1,c)
        return r
    def jp(s,n): p=s.W[s.name[n]][:3,3].copy(); return p*[-1,1,-1] if s.flip else p
    def tex(s,key):
        m=[m for m in s.j['materials'] if key in m['name']][0]; t=m['pbrMetallicRoughness']['baseColorTexture']['index']; v=s.j['bufferViews'][s.j['images'][s.j['textures'][t]['source']]['bufferView']]; return Image.open(io.BytesIO(s.B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGBA')
    def prims(s,key):
        """كل مثلثات مادة: موضع، ناظم، uv، أسماء العظام والأوزان، تعابير"""
        out=[]
        for ni,n in enumerate(s.j['nodes']):
            if 'mesh' not in n: continue
            m=s.j['meshes'][n['mesh']]; sk=s.j['skins'][n['skin']]; ib=s.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); JW=np.array([s.W[x] for x in sk['joints']])@ib; nm=[s.j['nodes'][x]['name'] for x in sk['joints']]
            for p in m['primitives']:
                if key not in s.j['materials'][p['material']]['name']: continue
                ix=s.acc(p['indices'])[:,0]; u,inv=np.unique(ix,return_inverse=True); A=p['attributes']; P=s.acc(A['POSITION'])[u]; N=s.acc(A['NORMAL'])[u]; T=s.acc(A['TEXCOORD_0'])[u]; J=s.acc(A['JOINTS_0'])[u]; w=s.acc(A['WEIGHTS_0'])[u].astype(float); w/=w.sum(1,keepdims=True)
                M=np.einsum('vk,vkij->vij',w,JW[J]); f=lambda q,h:np.einsum('vij,vj->vi',M[:,:3,:3],q)+(M[:,:3,3] if h else 0); P2=f(P,1); N2=f(N,0); tg=[f(s.acc(t['POSITION'])[u],0) for t in (p.get('targets') or [])]
                if s.flip: fl=np.array([-1,1,-1]); P2=P2*fl; N2=N2*fl; tg=[t*fl for t in tg]
                out.append(dict(P=P2,N=N2,T=T,J=[[nm[c] for c in r] for r in J],w=w,I=inv.reshape(-1,3),tg=tg))
        return out
B={'hips':0,'spine':1,'chest':2,'neck':3,'head':4,'uaL':5,'faL':6,'haL':7,'uaR':8,'faR':9,'haR':10,'thL':11,'shL':12,'ftL':13,'thR':14,'shR':15,'ftR':16,'clL':17,'clR':18}
def bone(n):
    if 'Hair' in n or 'Head' in n or 'FaceEye' in n: return 4
    if 'C_Hood' in n: return 19
    if 'Hood' in n: return 2
    s='L' if '_L_' in n else 'R'
    for k,v in (('UpperLeg','th'),('LowerLeg','sh'),('Foot','ft'),('Toe','ft'),('Shoulder','cl'),('UpperArm','ua'),('LowerArm','fa'),('Elbow','fa'),('Hand','ha'),('Index','ha'),('Middle','ha'),('Ring','ha'),('Little','ha'),('Thumb','ha')):
        if k in n: return B[v+s]
    return 3 if 'Neck' in n else 2 if 'Chest' in n else 1 if 'Spine' in n else 0
m=Vrm('HairSample_Male'); g=Vrm('HairSample_Female'); tw=Vrm('twist',True)
# ===== الصورة المجمّعة =====
AW,AH=2048,2560; atlas=Image.new('RGBA',(AW,AH),(128,128,128,0)); RECT={}
def put(k,im,x,y,w,h,bg=None,rep=1):
    im=im.resize((w,h),Image.LANCZOS)
    if bg: b=Image.new('RGBA',im.size,bg); b.alpha_composite(im); im=b
    for r in range(rep): atlas.paste(im,(x+r*w,y))
    RECT[k]=(x/AW,y/AH,w/AW,h/AH)
def bleed(im,op=True): # نمد الألوان تحت الشفاف عشان ما تطلع حواف
    a=np.array(im).astype(float); al=a[...,3:]/255; c=a[...,:3]*al
    for r in (2,4,8,16,32):
        cb=np.array(Image.fromarray(np.clip(c,0,255).astype('u1')).filter(ImageFilter.BoxBlur(r))).astype(float); ab=np.array(Image.fromarray((al[...,0]*255).astype('u1')).filter(ImageFilter.BoxBlur(r))).astype(float)[...,None]/255; k=(al<.02)&(ab>.004); c=np.where(k,cb/np.maximum(ab,.004),c); al=np.where(k,1,al)
    a[...,:3]=np.where(np.array(im)[...,3:]>5,a[...,:3],c)
    if op: a[...,3]=255
    return Image.fromarray(np.clip(a,0,255).astype('u1'),'RGBA')
put('top',bleed(m.tex('Tops')),0,0,1024,1024); put('bot',bleed(m.tex('Bottoms')),1024,0,1024,1024); put('fm',bleed(m.tex('Face_00_SKIN')),0,1024,512,512); put('ff',bleed(g.tex('Face_00_SKIN')),512,1024,512,512); put('body',bleed(m.tex('Body')),1024,1024,512,512); put('shoe',bleed(tw.tex('Shoes')),1536,1024,512,512)
for r,(v,s) in enumerate(((m,'m'),(g,'f'))):
    y=1536+r*256
    for i,(k,t) in enumerate((('ir','EyeIris'),('hl','EyeHighlight'),('wh','EyeWhite'),('br','FaceBrow'),('el','FaceEyeline'),('la','FaceEyelash'),('mo','FaceMouth'))): im=v.tex(t); put(k+s,bleed(im) if k in('wh','mo') else im,i*256+4,y+4,248,248)
put('hair',bleed(m.tex('Hair_00')),0,2048,256,512,rep=2)
# ===== الشبكات =====
ID=dict(top=0,bot=1,shoe=2,skin=3,face=4,hair=5,mo=6,ir=7,hl=8,wh=9,br=10,el=11,la=12,hij=13,cap=14,capt=15)
class Out:
    def __init__(s): s.v=[]; s.i=[]; s.n=0
    def add(s,pr,idk,rect,X=lambda p:p*SC,joy=None,blink=None,force=None,morph=None,keep=None):
        for p in pr:
            P=X(p['P']); N=p['N']/np.maximum(1e-6,np.linalg.norm(p['N'],axis=1,keepdims=True)); I=p['I']
            if keep is not None: k=keep(P); I=I[k[I].all(1)]
            if not len(I): continue
            x,y,w,h=RECT[rect]; uv=np.stack([x+p['T'][:,0]*w,y+p['T'][:,1]*h],1); wt=np.zeros((len(P),20))
            for a,(jn,ww) in enumerate(zip(p['J'],p['w'])):
                for q,b in zip(jn,ww): wt[a,force if force is not None else bone(q)]+=b
            if force=='side': pass
            M=np.zeros((len(P),6)); 
            if joy is not None and p['tg']: M[:,:3]=p['tg'][joy]*SC; M[:,3:]=p['tg'][blink]*SC
            if morph is not None: M[:,:3]=morph(p,P)
            t=np.argsort(-wt,1)[:,:4]; tw_=np.take_along_axis(wt,t,1); tw_/=tw_.sum(1,keepdims=True)
            u,inv=np.unique(I,return_inverse=True); s.v.append(np.concatenate([P[u],N[u],uv[u],np.array([16 if idk=='top' and 'HoodString' in q[int(np.argmax(w))] else ID[idk] for q,w in zip(p['J'],p['w'])])[u][:,None],t[u],tw_[u],M[u]],1)); s.i.append(inv.reshape(-1,3)+s.n); s.n+=len(u)
# أصابع مرتخية، وقبضة كتعبير ثاني
def curl(p,P,deg):
    Q=P.copy()
    for S,q in (('L',-1),('R',1)):
        for f in ('Index','Middle','Ring','Little','Thumb'):
            ch=[f'J_Bip_{S}_{f}{k}' for k in (1,2,3)]; piv=[m.jp(c)*SC for c in ch]; wt=np.array([[sum(w for n,w in zip(jn,ww) if n.startswith(c)) for c in ch] for jn,ww in zip(p['J'],p['w'])]); wt[:,1]+=wt[:,2]; wt[:,0]+=wt[:,1]
            for k in (2,1,0):
                if f=='Thumb': ax=np.array([.35*q,.55*q,.0]) if 0 else np.array([0,q,0.])*.6+np.array([1.,0,0])*-.5; a=np.radians(deg*.45)
                else: ax=np.array([0,0,-q*1.]); a=np.radians(deg*(1 if k<2 else .8))
                ax=ax/np.linalg.norm(ax); th=(a*wt[:,k])[:,None]; r=Q-piv[k]; Q=np.where(wt[:,k:k+1]>.001,piv[k]+r*np.cos(th)+np.cross(ax,r)*np.sin(th)+ax*(r@ax)[:,None]*(1-np.cos(th)),Q)
    return Q
body=Out(); boy=Out(); girl=Out()
body.add(m.prims('Tops'),'top','top'); HEM=min((p['P'][:,1]*SC)[np.abs(p['P'][:,0])<.2].min() for p in m.prims('Tops')); print('hem',HEM)
body.add(m.prims('Bottoms'),'bot','bot',keep=lambda P:P[:,1]<HEM+.045) # اللي تحت الهودي ما له داعي، وكان يطلع منه
sk=m.prims('Body')
for p in sk: p['P0']=p['P']; p['grip']=curl(p,p['P']*SC,68); p['P']=curl(p,p['P']*SC,20)/SC
wx=abs(m.jp('J_Bip_L_Hand')[0])*SC; body.add(sk,'skin','body',morph=lambda p,P:p['grip']-P,keep=lambda P:(np.abs(P[:,0])>wx-.045)|((P[:,1]>1.335)&(np.abs(P[:,0])<.075)))
an=m.jp('J_Bip_R_Foot')*SC; ta=tw.jp('J_Bip_R_Foot'); shp=tw.prims('Shoes'); lo=min(p['P'][:,1].min() for p in shp); FS=1.0
for S,q,f in (('L',-1,13),('R',1,16)):
    body.add(shp,'shoe','shoe',X=lambda P,q=q:np.stack([(P[:,0]-ta[0]*q)*FS*1.04+an[0]*q,(P[:,1]-lo)*FS,(P[:,2]-ta[2])*FS+an[2]],1),force=f,keep=lambda P,q=q:P[:,0]*q>0)
J0,BL=3,10
def head(o,v,s,X):
    for k,t,r in (('face','Face_00_SKIN','f'+s),('mo','FaceMouth','mo'+s),('wh','EyeWhite','wh'+s),('ir','EyeIris','ir'+s),('hl','EyeHighlight','hl'+s),('el','FaceEyeline','el'+s),('la','FaceEyelash','la'+s),('br','FaceBrow','br'+s)): o.add(v.prims(t),k,r,X=X,joy=J0,blink=BL,force=4 if s=='f' else None,keep=(lambda P:(P[:,2]<-.015)&(P[:,1]>1.405)) if s=='f' and k=='face' else None)
head(boy,m,'m',lambda P:P*SC); hr=m.prims('Hair_00'); boy.add(hr,'hair','hair')
hm=m.jp('J_Bip_C_Head')*SC; hf=g.jp('J_Bip_C_Head'); head(girl,g,'f',lambda P:(P-hf)*SC*1.0+hm)
fp=np.concatenate([v[:,:3] for v in girl.v]); fb=np.concatenate([v[:,:3] for v in boy.v if v[0,8]==4]); hh=np.concatenate([v[:,:3] for v in boy.v if v[0,8]==5]); print('girl face',fp.min(0).round(3),fp.max(0).round(3)); print('boy face',fb.min(0).round(3),fb.max(0).round(3)); print('hair',hh.min(0).round(3),hh.max(0).round(3))
def save_sdf(o,f):
    if not os.path.exists(f): print('no hijab yet'); return
    for q in json.load(open(f)):
        P=np.array(q['P']); w=np.zeros((len(P),20)); 
        for a,(bi,bw) in enumerate(zip(q['bi'],q['bw'])):
            for b,x in zip(bi,bw): w[a,b]+=x
        t=np.argsort(-w,1)[:,:4]; tw_=np.take_along_axis(w,t,1); tw_=tw_/tw_.sum(1,keepdims=True); x,y,W,H=RECT['hair']; o.v.append(np.concatenate([P,np.array(q['N']),np.tile([x+.5*W,y+.5*H],(len(P),1)),np.array(q['id'])[:,None],t,tw_,np.zeros((len(P),6))],1)); o.i.append(np.array(q['I']).reshape(-1,3)+o.n); o.n+=len(P)
if len(sys.argv)>2: save_sdf(girl,sys.argv[2])
bs=[]
for o in (body,boy,girl):
    v=np.concatenate(o.v); i=np.concatenate(o.i); n=len(v); assert n<65536; print(n,len(i)); bs.append(struct.pack('<II',n,i.size)); pad=lambda b:b+b'\0'*(-len(b)%4)
    bs+=[pad((v[:,:3]*16000).round().astype('<i2').tobytes()),np.concatenate([(v[:,3:6]*127).round(),v[:,8:9]],1).astype('i1').tobytes(),(v[:,6:8]*65535).round().astype('<u2').tobytes(),v[:,9:13].astype('u1').tobytes(),(v[:,13:17]*255).round().astype('u1').tobytes(),pad((v[:,17:23]*250000).clip(-32767,32767).round().astype('<i2').tobytes()),pad(i.astype('<u2').tobytes())]
open(os.path.join(OUT,'js/body.bin'),'wb').write(b''.join(bs)); atlas.save(os.path.join(OUT,'img/rider.webp'),quality=88,method=6,exact=True)
r=lambda n:[round(float(x),4) for x in m.jp(n)*SC]
print(json.dumps({'hip':r('J_Bip_C_Hips'),'spine':r('J_Bip_C_Spine'),'chest':r('J_Bip_C_Chest'),'neck':r('J_Bip_C_Neck'),'head':r('J_Bip_C_Head'),'cl':r('J_Bip_R_Shoulder'),'sh':r('J_Bip_R_UpperArm'),'el':r('J_Bip_R_LowerArm'),'hood':r('J_Sec_C_Hood'),'wr':r('J_Bip_R_Hand'),'hj':r('J_Bip_R_UpperLeg'),'kn':r('J_Bip_R_LowerLeg'),'an':r('J_Bip_R_Foot')})); print(json.dumps({k:[round(x,5) for x in v] for k,v in RECT.items()})); print('shoe ankle',(ta[1]-lo),'mine',an[1])
