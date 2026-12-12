// Offline stereo mix, 48 kHz. Rendering from the beginning once makes a seek
// an exact sample offset, including the tails of sounds heard before the seek.
const rate=48000, duration=52, samples=rate*duration, tau=2*Math.PI;
function seed(n){
  return ()=>{
    n^=n<<13;n^=n>>>17;n^=n<<5;
    return (n>>>0)/4294967296;
  };
}
function rise(a,b,t){
  const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return x*x*(3-2*x);
}
const windowAt=(a,b,c,d,t)=>rise(a,b,t)-rise(c,d,t);
const near=(t,at,width)=>1/(1+((t-at)/width)**2);
const enclosed=t=>windowAt(14.8,18.6,43.6,46.93,t);
const shop=t=>windowAt(33.9,37.5,41.65,42.88,t);

// Smooth irregular gusts. Each layer gets its own non-repeating contour.
function drift(r,hz){
  const v=Float32Array.from({length:Math.ceil(duration*hz)+2},()=>2*r()-1);
  return t=>{
    const p=t*hz,i=p|0,u=p-i;
    return v[i]+u*u*(3-2*u)*(v[i+1]-v[i]);
  };
}

// Constant noise power band-pass. A uniform [-1,1] input has unit RMS at
// the output, even for the very narrow bands of the fans and air ducts.
class Band {
  constructor(hz,q=.7){
    const w=tau*hz/rate,a=Math.sin(w)/(2*q);
    this.b=2*Math.cos(w)/(1+a);this.c=(a-1)/(1+a);this.k=Math.sqrt(3*a/(1+a));
    this.x1=this.x2=this.y1=this.y2=0;
  }
  filter(x){
    const y=this.k*(x-this.x2)+this.b*this.y1+this.c*this.y2;
    this.x2=this.x1;this.x1=x;this.y2=this.y1;this.y1=y;
    return y;
  }
}

function rain(L,R){
  const r=seed(0x6c498a3b),wind=drift(r,.76),rainfall=drift(r,1.68),wake=drift(r,12);
  const low=new Band(59),street=new Band(142),rumble=new Band(46,1.2),roll=new Band(103);
  const washL=new Band(388),washR=new Band(388),fineL=new Band(2220),fineR=new Band(2220);
  const sprayL=new Band(6750),sprayR=new Band(6750);
  for(let i=0;i<samples;i++){
    const t=i/rate,inside=enclosed(t),sky=1-inside;
    const gust=.88+.23*wind(t),rain=.93+.17*rainfall(t);
    const roof=windowAt(7.7,8.45,13.9,15.8,t);
    const downwash=near(t,12.22,.76)*(.86+.23*wake(t));
    // A distant low thunder roll under the opening sweep.
    const thunder=rise(.51,.72,t)*(.044*near(t,.87,.41)+.023*near(t,1.82,.75)+.012*near(t,2.63,.9));
    const air=low.filter(2*r()-1)*(.007+.009*sky+.036*downwash+.012*near(t,46.3,.86))*gust
      +street.filter(2*r()-1)*(.007+.006*sky)*rain
      +thunder*(rumble.filter(2*r()-1)+.46*roll.filter(2*r()-1));
    const soft=rain*(.009+.007*sky+.005*roof+.009*downwash);
    const bright=rain*(.0048+.009*sky+.005*roof+.005*downwash);
    const hiss=rain*(.0013+.004*sky+.002*roof);
    L[i]=air+soft*washL.filter(2*r()-1)+bright*fineL.filter(2*r()-1)+hiss*sprayL.filter(2*r()-1);
    R[i]=air+soft*washR.filter(2*r()-1)+bright*fineR.filter(2*r()-1)+hiss*sprayR.filter(2*r()-1);
  }
}

function water(L,R){
  const r=seed(0x1db763ee);
  // Individual impacts with interaural delay. A brief noisy crown precedes
  // the upward chirp of the air bubble trapped just beneath the surface.
  function hit(t,pan,gain,freq,decay,chirp=0){
    const start=Math.round(t*rate),delay=Math.round(25*pan);
    const l=start+Math.max(0,delay),h=start+Math.max(0,-delay);
    const a=gain*Math.sqrt(1-pan),b=gain*Math.sqrt(1+pan);
    const len=Math.min(samples-Math.max(l,h),Math.floor(5.5*decay*rate));
    const damp=Math.exp(-1/(decay*rate)),res=new Band(freq,1.1+r()*1.8);
    const step=tau*freq/rate,slope=step*chirp/(decay*rate);
    let env=1;
    for(let i=0;i<len;i++){
      const e=env*env,s=env*(1-e*e*e)*res.filter(2*r()-1);
      const y=chirp?s*.42+env*Math.sin(i*(step+slope*i)):s;
      L[l+i]+=a*y;R[h+i]+=b*y;
      env*=damp;
    }
  }
  // Rain on concrete and sheet metal, thinning to scattered patter indoors.
  for(let t=0;t<duration;t+=-Math.log(1-r())/223){
    const sky=1-enclosed(t),roof=windowAt(7.85,8.6,14,15.56,t);
    if(r()>.23+.77*sky)continue;
    const pan=1.85*r()-.925,size=r()**3;
    const gain=(.008+.041*size)*(.78+.3*sky+.44*roof);
    hit(t,pan,gain,1370+r()*5430,.00065+.0018*r());
    if(r()<.25+.26*roof)hit(t,pan,gain*.58,370+r()*950,.0016+.0031*r());
  }
  // Pass separate leaking joints, each with its own irregular interval,
  // position, drop size, puddle resonance and small secondary splashes.
  for(let j=0;j<23;j++){
    const at=17.28+1.213*j+.57*r(),side=r()<.5?-1:1;
    const gap=.15+.78*r(),f=660+1690*r(),width=.57+1.13*r();
    for(let t=at-2.9+r()*gap;t<at+2.93;t+=gap*(.53+.98*r())){
      const proximity=near(t,at,width),pan=side*(.28+.59*proximity);
      const gain=(.061+.091*r())*(.16+.84*proximity)*(1-.41*shop(t));
      hit(t,pan,.65*gain,990+r()*3590,.0017+.0029*r());
      hit(t+.003,pan,.43*gain,218+r()*435,.003+.004*r());
      if(r()<.77)hit(t+.006+.013*r(),pan,gain,f*(.82+.39*r()),.003+.005*r(),.025+.079*r());
      for(let k=0;k<3;k++)hit(t+.004+.061*r(),pan*.93,gain*.27,1530+3760*r(),.0016+.0019*r());
    }
  }
  // Antenna wire and a loose roof panel vibrating in the wake.
  for(let t=11.73;t<13.45;t+=.019+.083*r()){
    const p=.68-r()*1.31,g=.031*near(t,12.11,.41);
    hit(t,p,g,290+55*r(),.014);
    hit(t,p,g*.72,940+173*r(),.005);
  }
  // Stockpot to the right of the television, close to the centre of frame.
  for(let t=34;t<42.9;t+=-Math.log(1-r())/94){
    const g=shop(t)*(.01+.046*r()**2),p=.08+.22*r();
    hit(t,p,g,255+928*r(),.002+.006*r(),.026+.052*r());
    hit(t+.002,p,.51*g,1800+r()*2100,.0015);
  }
}

function interiors(L,R){
  const r=seed(0x96ccf501),motor=new Band(96,8),fan=new Band(274,2.4),tube=new Band(199,19);
  const burner=new Band(519),steam=new Band(3100),tv=new Band(1670,1.25),fizz=new Band(4680);
  const pressure=drift(r,4),snow=drift(r,13),flutter=drift(r,8);
  for(let i=15*rate;i<46*rate;i++){
    const t=i/rate,open=shop(t);
    const ac=(motor.filter(2*r()-1)+.65*fan.filter(2*r()-1))*
      (.009*near(t,17.44,.66)+.006*near(t,26.42,1.55)+.007*near(t,44.18,.92));
    const lamp=tube.filter(2*r()-1)*(.82+.18*flutter(t))*
      (.003*near(t,22.8,.76)+.0035*near(t,29.75,1.34)+.002*near(t,33.62,.65));
    const heat=open*(.9+.14*pressure(t))*(.011*burner.filter(2*r()-1)+.006*steam.filter(2*r()-1));
    const staticTV=open*(.76+.29*snow(t))*(.006*tv.filter(2*r()-1)+.003*fizz.filter(2*r()-1));
    L[i]+=.56*ac+lamp+.89*heat+staticTV;
    R[i]+=ac+.68*lamp+heat+.41*staticTV;
  }
}

function plane(L,R,side,far){
  const r=seed((far?0x236a1289:0x564bef12)+side);
  const bass=new Band(81,.78),roar=new Band(218,.62),turb=new Band(657,.7),air=new Band(2180,.62);
  const fan=new Band(1023+side*8,24),compressor=new Band(2039+side*16,18);
  const power=drift(r,6),rough=drift(r,23),rpm=drift(r,1.72);
  const engine=new Float32Array(13*rate);
  let phase=0;
  for(let i=0;i<engine.length;i++){
    const t=i/rate,u=t-7;
    phase+=tau*(1023+side*8+rpm(t)*6)/rate;
    const inlet=1-rise(-.25,.71,u);
    const body=bass.filter(2*r()-1)+.775*roar.filter(2*r()-1);
    const wake=.49*turb.filter(2*r()-1)+.355*air.filter(2*r()-1);
    const blades=.111*fan.filter(2*r()-1)+.051*compressor.filter(2*r()-1)+.045*Math.sin(phase);
    engine[i]=(.99+.111*power(t)+.061*rough(t))*
      (body*(1-.34*inlet)+wake*(far ? .116 : 1)+blades*(.21+inlet));
  }
  // Retarded time: solve t = u + distance(u) / c. The same geometry drives
  // pitch, stereo position and distance loss without a separate pitch LFO.
  const c=343,v=far?38:60.16,c2=c*c,m=c2-v*v;
  const offset=far?266:1.4+side*6,height=far?131:5.42;
  const d2=height*height+offset*offset;
  const start=far?45:6,end=far?52:18;
  for(let i=start*rate;i<end*rate;i++){
    const t=i/rate,dt=t-(far?50:11.58);
    const u=(c2*dt-Math.sqrt(c2*v*v*dt*dt+m*d2))/m;
    const idx=(7+u)*rate,n=idx|0;
    const x=engine[n]+(idx-n)*(engine[n+1]-engine[n]);
    const distance=(dt-u)*c;
    const pan=far ? .56-.058*(t-46):.78*(offset+9*u)/distance;
    const amp=far ? .008*rise(45.72,49.45,t):
      .113*windowAt(6.03,8.4,14.16,17.74,t)*Math.pow(21/(distance+14),.79);
    L[i]+=x*amp*Math.sqrt(1-pan);R[i]+=x*amp*Math.sqrt(1+pan);
  }
}

// Four damped, cross-coupled echoes in the light wells. The first wall
// reflections are much earlier in the narrow passage than the diffuse tail.
function space(L,R){
  const a=new Float32Array(1423),b=new Float32Array(1789),c=new Float32Array(2017),d=new Float32Array(2423);
  let A=0,B=0,C=0,D=0,dcL=0,dcR=0;
  for(let i=0;i<samples;i++){
    const t=i/rate,inside=enclosed(t),well=near(t,17.75,2.2)+near(t,44.36,1.59);
    const wet=.056+.21*inside+.23*well,feedback=.25+.077*inside+.06*well;
    const ia=i%a.length,ib=i%b.length,ic=i%c.length,id=i%d.length;
    A+=.52*(a[ia]-A);B+=.48*(b[ib]-B);C+=.54*(c[ic]-C);D+=.51*(d[id]-D);
    const l=L[i],r=R[i];
    a[ia]=l+feedback*(A+B+C+D);b[ib]=r+feedback*(A-B+C-D);
    c[ic]=r+feedback*(A+B-C-D);d[id]=-l+feedback*(A-B-C+D);
    const fade=rise(0,1.81,t)*(1-rise(50.62,51.999,t));
    const x=l+wet*(A+C+.65*(i>=265?R[i-265]:0));
    const y=r+wet*(B-D+.65*(i>=371?L[i-371]:0));
    dcL+=.0033*(x-dcL);dcR+=.0033*(y-dcR);
    L[i]=fade*(x-dcL);R[i]=fade*(y-dcR);
  }
}

export function soundscape(){
  const L=new Float32Array(samples),R=new Float32Array(samples);
  rain(L,R);
  water(L,R);
  interiors(L,R);
  for(const side of [-1,1]){
    plane(L,R,side,false);
    plane(L,R,side,true);
  }
  space(L,R);
  return [L,R];
}
