// Local, approximate identification for square collection portraits. Scores (0..1)
// combine spatial colour correlation with the mean colour of the visible face.
// A high score is not a probability and never establishes account ownership.
window.GCScreenMatch=(()=>{
  const clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const points=[];
  // Avoid the level, attribute emblem, rarity glyph and awakening stars.
  for(let y=0;y<7;y++)for(let x=0;x<8;x++){
    const u=.13+.105*x,v=.17+.093*y;
    if((v<.32&&(u<.28||u>.73))||(v>.58&&u<.31)||(v>.65&&u>.78))continue;
    points.push([u,v]);
  }
  function raster(source,limit){
    const sw=source.naturalWidth||source.width,sh=source.naturalHeight||source.height;
    if(!(sw>0&&sh>0))throw Error('Пустое изображение.');
    const scale=Math.min(1,limit/Math.max(sw,sh)),w=Math.max(1,Math.round(sw*scale)),h=Math.max(1,Math.round(sh*scale));
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0,w,h);
    const data=ctx.getImageData(0,0,w,h).data,stride=w+1;
    const sums=Array.from({length:3},()=>new Uint32Array(stride*(h+1)));
    for(let y=0;y<h;y++){
      const line=[0,0,0];
      for(let x=0;x<w;x++){
        const i=(y*w+x)*4,j=(y+1)*stride+x+1;
        for(let k=0;k<3;k++){line[k]+=data[i+k];sums[k][j]=sums[k][j-stride]+line[k];}
      }
    }
    return {w,h,data,stride,sums,sx:w/sw,sy:h/sh};
  }
  function descriptor(r,x,y,w,h){
    const f=new Float32Array(points.length*3),mean=[0,0,0],{stride,sums}=r;
    let i=0,chroma=0;
    for(const [u,v] of points){
      const cx=x+w*u,cy=y+h*v;
      const l=clip(Math.floor(cx-w*.027),0,r.w-1),t=clip(Math.floor(cy-h*.027),0,r.h-1);
      const rr=clip(Math.ceil(cx+w*.027),l+1,r.w),bb=clip(Math.ceil(cy+h*.027),t+1,r.h);
      const a=t*stride+l,b=t*stride+rr,c=bb*stride+l,d=bb*stride+rr,area=(rr-l)*(bb-t);
      for(let k=0;k<3;k++){const s=sums[k],value=(s[d]+s[a]-s[b]-s[c])/area;f[i++]=value;mean[k]+=value;}
      chroma+=Math.max(f[i-3],f[i-2],f[i-1])-Math.min(f[i-3],f[i-2],f[i-1]);
    }
    for(let k=0;k<3;k++)mean[k]/=points.length;
    let sum=0;
    for(let j=0;j<f.length;j++){f[j]-=mean[j%3];sum+=f[j]*f[j];}
    let rb=0,gb=0;
    for(let j=0;j<f.length;j+=3){rb+=(f[j]-f[j+2])**2;gb+=(f[j+1]-(f[j]+f[j+2])/2)**2;}
    // Sepia screenshots retain texture and even substantial saturation. Their
    // opponent colours, however, are almost entirely explained by luminance.
    let lum=0,br=0,bg=0,rr=0,gg=0,usable=0,sepiaPixels=0;
    for(let j=0;j<f.length;j+=3){
      const redValue=f[j]+mean[0],greenValue=f[j+1]+mean[1],blueValue=f[j+2]+mean[2];
      if(Math.max(redValue,greenValue,blueValue)>240)continue;
      if(Math.abs(redValue-greenValue*1.122)<8&&Math.abs(blueValue-greenValue*.778)<9)sepiaPixels++;
      const z=(f[j]+f[j+1]+f[j+2])/3,red=f[j]-f[j+2],green=f[j+1]-(f[j]+f[j+2])/2;
      lum+=z*z;br+=red*z;bg+=green*z;rr+=red*red;gg+=green*green;usable++;
    }
    const colourSpread=Math.sqrt((rb+gb*3)/points.length),norm=Math.sqrt(sum);
    const colourResidual=Math.sqrt(Math.max(0,rr+3*gg-(br*br+3*bg*bg)/Math.max(1,lum))/Math.max(1,usable));
    if(norm)for(let j=0;j<f.length;j++)f[j]/=norm;
    return {f,mean,sd:norm/Math.sqrt(f.length),chroma:chroma/points.length,colourSpread,colourResidual,sepia:usable>=6&&sepiaPixels/usable>.88,
      light:.299*mean[0]+.587*mean[1]+.114*mean[2]};
  }
  function coveredEdge(r,x,y,w,h){
    for(const edge of [0,1,2,3]){
      let total=0,squares=0,count=0;
      for(const inset of [.125,.18])for(let n=0;n<11;n++){
        const along=.14+n*.072,u=edge===0?inset:edge===1?1-inset:along,v=edge===2?inset:edge===3?1-inset:along;
        const col=clip(Math.floor(x+w*u),0,r.w-1),row=clip(Math.floor(y+h*v),0,r.h-1),i=4*(row*r.w+col);
        const light=.299*r.data[i]+.587*r.data[i+1]+.114*r.data[i+2];
        total+=light;squares+=light*light;count++;
      }
      if(squares/count-(total/count)**2<32)return true;
    }
    return false;
  }
  function tinted(r,x,y,w,h){
    let brown=0,usable=0;
    for(const [u,v] of points){
      const col=clip(Math.floor(x+w*u),0,r.w-1),row=clip(Math.floor(y+h*v),0,r.h-1),i=4*(row*r.w+col);
      const red=r.data[i],green=r.data[i+1],blue=r.data[i+2];
      if(red>246||green>246||blue>246||green<20)continue;
      usable++;
      if(Math.abs(red-1.122*green)<8&&Math.abs(blue-.778*green)<9)brown++;
    }
    return usable>=6&&brown/usable>.85;
  }
  function attribute(r,x,y,w,h){
    const votes=[0,0,0,0,0],cx=x+w*.864,cy=y+h*.13,rx=Math.max(1,w*.061),ry=Math.max(1,h*.061);
    let total=0,area=0;
    for(let j=Math.max(0,Math.floor(cy-ry));j<Math.min(r.h,cy+ry);j++)for(let i=Math.max(0,Math.floor(cx-rx));i<Math.min(r.w,cx+rx);i++){
      if(((i-cx)/rx)**2+((j-cy)/ry)**2>1)continue;
      area++;
      const n=(j*r.w+i)*4,a=r.data[n],b=r.data[n+1],c=r.data[n+2],hi=Math.max(a,b,c),d=hi-Math.min(a,b,c);
      if(d<34||d<hi*.33||hi<48)continue;
      let hue=hi===a?(b-c)/d:hi===b?2+(c-a)/d:4+(a-b)/d;
      hue=(hue*60+360)%360;
      const type=hue<34||hue>=337?0:hue<71?3:hue<166?1:hue<254?2:4;
      votes[type]+=d;total+=d;
    }
    const n=Math.max(...votes),type=votes.indexOf(n);
    return n>area*19&&n>total*.68?type+1:0;
  }
  function score(a,b){
    let corr=0;for(let i=0;i<a.f.length;i++)corr+=a.f[i]*b.f[i];
    const dc=Math.hypot(a.mean[0]-b.mean[0],a.mean[1]-b.mean[1],a.mean[2]-b.mean[2])/Math.sqrt(3);
    return .76*Math.max(0,corr)+.24*Math.max(0,1-dc/100);
  }
  async function prepare(list,progress){
    if(!Array.isArray(list))throw Error('Необходим список портретов.');
    const result=[],seen=new Set();let done=0;
    for(let start=0;start<list.length;start+=12){
      const batch=await Promise.all(list.slice(start,start+12).map(async item=>{
        const id=Number(item?.id);if(!Number.isSafeInteger(id)||id<=0||!item.image)return null;
        try {
          let img=item.image;
          if(typeof img==='string'){
            const image=new Image();image.crossOrigin='anonymous';image.src=img;
            await image.decode();img=image;
          }else if(img.bitmap){
            const size=Number(img.size),x=Number(img.x),y=Number(img.y);
            if(!(size>0)||![x,y,size].every(Number.isFinite))return null;
            const tile=document.createElement('canvas');tile.width=tile.height=Math.min(128,Math.ceil(size));
            tile.getContext('2d').drawImage(img.bitmap,x,y,size,size,0,0,tile.width,tile.height);img=tile;
          }
          const r=raster(img,96),d=descriptor(r,0,0,r.w,r.h);
          const known=Number(item.attribute);
          return d.sd>4?{id,d,attribute:Number.isInteger(known)&&known>=1&&known<=5?known:attribute(r,0,0,r.w,r.h)}:null;
        }catch{return null;}
      }));
      for(const row of batch)if(row&&!seen.has(row.id)){result.push(row);seen.add(row.id);}
      done+=batch.length;if(progress)progress(done,list.length);
      if(start+12<list.length)await new Promise(resolve=>setTimeout(resolve,0));
    }
    return result;
  }
  function blocked(a,b){
    // Grayscale/sepia LOCKED cards and screen dimming can retain near-perfect edges.
    return a.light<37||a.sd<13||a.light<b.light*.71||a.chroma<Math.max(9,b.chroma*.44)||a.colourSpread<10||a.colourResidual<5||a.sepia;
  }
  function identify(r,templates,x,y,w,h,quick=false){
    const ranks=new Map(),best={score:-1},type=attribute(r,x,y,w,h);
    const transforms=quick?[[.96,0,0]]:[[.96,0,0],[1,0,0],[.91,0,0],[.96,-.022,0],[.96,.022,0],[.96,0,-.025],[.96,0,.025]];
    for(const [s,ox,oy] of transforms){
      const a=descriptor(r,x+w*((1-s)/2+ox),y+h*((1-s)/2+oy),w*s,h*s);
      if(a.sd<5||a.light<15)continue;
      for(const ref of templates){
        const mismatch=type&&ref.attribute&&type!==ref.attribute;
        const value=clip(score(a,ref.d)-(mismatch ? .14 : 0),0,1);
        if(quick){if(!mismatch&&!blocked(a,ref.d)&&value>best.score)best.score=value;continue;}
        const old=ranks.get(ref.id);
        if(!old||value>old.score)ranks.set(ref.id,{id:ref.id,score:value,blocked:blocked(a,ref.d)||mismatch,attributeMatch:type&&type===ref.attribute});
      }
    }
    if(quick)return best.score;
    const top=[...ranks.values()].sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,3);
    const first=top[0],margin=first?first.score-(top[1]?.score||0):0;
    const visible=x>=-1&&y>=-1&&x+w<=r.w+1&&y+h<=r.h+1;
    const plausible=Boolean(visible&&first&&!first.blocked&&first.score>=.64&&!coveredEdge(r,x,y,w,h)&&!tinted(r,x,y,w,h));
    const strong=Boolean(plausible&&first.attributeMatch&&first.score>=.84&&margin>=.052);
    return {candidates:top.map(({id,score})=>({id,score:Math.round(score*1000)/1000})),strong,plausible};
  }
  function projection(r,axis,start=0,end=axis==='x'?r.h:r.w){
    const n=axis==='x'?r.w:r.h,raw=new Float64Array(n),out=new Float64Array(n);
    start=clip(Math.floor(start),0,axis==='x'?r.h:r.w);end=clip(Math.ceil(end),start,axis==='x'?r.h:r.w);
    for(let j=1;j<n;j++){
      let total=0;
      for(let k=start;k<end;k++){
        const i=4*(axis==='x'?k*r.w+j:j*r.w+k),a=i-(axis==='x'?4:r.w*4);
        total+=Math.abs(r.data[i]-r.data[a])+Math.abs(r.data[i+1]-r.data[a+1])+Math.abs(r.data[i+2]-r.data[a+2]);
      }
      raw[j]=total/(3*Math.max(1,end-start));
    }
    for(let j=1;j<n-1;j++){
      let s=0,count=0;
      for(let k=Math.max(1,j-5);k<=Math.min(n-1,j+5);k++){s+=raw[k];count++;}
      out[j]=Math.max(0,raw[j]-s/count);
    }
    return out;
  }
  // Fit repeated frame boundaries, allowing individual borders to lie on either side
  // of a gutter. Use portrait evidence below to reject decorative rectangles.
  function periods(signal,minStep,maxStep,minCells,limit){
    const n=signal.length,peaks=[];
    for(let i=1;i<n-1;i++)if(signal[i]>=signal[i-1]&&signal[i]>signal[i+1]&&signal[i]>1.4)peaks.push(i);
    peaks.sort((a,b)=>signal[b]-signal[a]);peaks.splice(84);
    if(peaks.length<minCells+1)return [];
    const cut=Math.max(2,signal[peaks[Math.min(5,peaks.length-1)]]*.13),good=[];
    for(const origin of peaks){
      for(let step=Math.max(10,Math.ceil(minStep*2)/2);step<=maxStep;step+=.5){
        const tol=Math.max(1,Math.round(step*.042));let sum=signal[origin],last=-1,missing=0;
        for(let k=1;k<=15;k++){
          const pos=Math.round(origin+k*step);if(pos>=n)break;
          let mag=0,at=pos;
          for(let t=Math.max(1,pos-tol);t<=Math.min(n-1,pos+tol);t++)if(signal[t]>mag){mag=signal[t];at=t;}
          if(mag<cut){if(++missing>1)break;continue;}
          last=at;sum+=mag;
          if(k<minCells||missing>Math.floor(k/4))continue;
          const fit=(last-origin)/k;
          const strength=sum/(k+1)*Math.pow(Math.min(k,8),.62)*(1-missing/(k+1));
          good.push({start:origin,step:fit,count:k,strength});
        }
      }
    }
    good.sort((a,b)=>b.strength-a.strength);
    const selected=[];
    for(const candidate of good){
      const duplicate=selected.some(p=>Math.abs(p.step-candidate.step)<candidate.step*.07&&
        Math.abs(p.start-candidate.start)<candidate.step*.17&&Math.abs(p.count-candidate.count)<=1);
      if(!duplicate)selected.push(candidate);
      if(selected.length===limit)break;
    }
    return selected;
  }
  function locate(r,templates){
    const minStep=Math.max(13,Math.min(r.w,r.h)*.049);
    const xx=periods(projection(r,'x'),minStep,Math.min(r.w/3,r.h/2,170),3,10);
    if(!xx.length)return null;
    let best=null;
    for(const xc of xx){
      const yy=periods(projection(r,'y',xc.start,xc.start+xc.step*xc.count),xc.step*.93,xc.step*1.07,2,4);
      for(const yc of yy){
        const quality=[],hits=new Set();
        const cols=[...new Set([0,Math.floor(xc.count/2),xc.count-1])];
        const rows=[...new Set([0,1,Math.floor(yc.count/2),yc.count-1])].filter(y=>y<yc.count);
        for(const y of rows)for(const x of cols){
          const confidence=identify(r,templates,xc.start+x*xc.step,yc.start+y*yc.step,xc.step,yc.step,true);
          quality.push(confidence);if(confidence>.72){hits.add('x'+x);hits.add('y'+y);}
        }
        const clear=quality.filter(s=>s>.72).length;
        if(clear<3||hits.size<4)continue;
        const top=quality.sort((a,b)=>b-a).slice(0,5),mean=top.reduce((s,v)=>s+v,0)/top.length;
        const weight=mean+.012*Math.min(clear,8)+.016*Math.min(yc.count,7)+.06*Math.min(xc.count,7)+
          .10*xc.strength/xx[0].strength-.85*Math.abs(1-xc.step/yc.step);
        if(!best||weight>best.weight)best={x:xc.start,y:yc.start,width:xc.step*xc.count,height:yc.step*yc.count,columns:xc.count,rows:yc.count,weight};
      }
    }
    if(!best)return null;
    const {weight,...grid}=best;
    return refine(r,templates,grid);
  }
  function refine(r,templates,initial){
    let grid={...initial};
    function probes(g){
      const stepX=g.width/g.columns,stepY=g.height/g.rows,values=[];
      const ys=[...new Set([0,1,Math.floor((g.rows-1)/2)])],xs=[...new Set([0,Math.floor(g.columns/2),g.columns-1])];
      for(const row of ys)for(const col of xs){
        values.push(identify(r,templates,g.x+col*stepX,g.y+row*stepY,stepX,stepY,true));
      }
      const scores=values.sort((a,b)=>b-a).slice(0,6);
      return scores.reduce((s,n)=>s+Math.max(0,n-.48),0);
    }
    // Each peak can come from the inside or outside of the frame. Tune both ends
    // to actual portrait artwork so a small pitch error does not accumulate.
    for(const [axis,extent,count] of [['x','width','columns'],['y','height','rows']]){
      const original={...grid},unit=original[extent]/original[count];let best=probes(original);
      for(const l of [-.08,-.04,0,.04,.08])for(const h of [-.08,-.04,0,.04,.08]){
        if(!l&&!h)continue;
        const g={...original,[axis]:original[axis]+unit*l,[extent]:original[extent]+unit*(h-l)};
        const v=probes(g);
        if(v>best+.004){grid=g;best=v;}
      }
    }
    const sx=grid.width/grid.columns,sy=grid.height/grid.rows;
    function rowEvidence(row){
      const top=grid.y+sy*row;
      if(top<0||top+sy>r.h)return false;
      let votes=0,frames=0,locked=0;
      for(let col=0;col<grid.columns;col++){
        const x=grid.x+sx*col;
        const d=descriptor(r,x,top,sx,sy);
        if(d.colourSpread<11&&d.mean[0]-d.mean[2]>42&&d.sd>10){locked++;continue;}
        if(attribute(r,x,top,sx,sy)&&d.colourSpread>=10&&d.sd>16){
          frames++;if(identify(r,templates,x,top,sx,sy,true)>.69)votes++;
        }
      }
      return votes>=2||frames>=Math.max(3,grid.columns-1)||locked>=Math.ceil(grid.columns*.6);
    }
    // Keep occupied rows and extend through adjacent detectable rows, e.g. when
    // an off-centre screenshot has stronger borders in the middle of the roster.
    let first=0,last=grid.rows-1;
    while(first<last&&!rowEvidence(first))first++;
    while(last>first&&!rowEvidence(last))last--;
    while(last-first<15&&rowEvidence(first-1))first--;
    while(last-first<15&&rowEvidence(last+1))last++;
    return {...grid,y:grid.y+first*sy,height:(last-first+1)*sy,rows:last-first+1};
  }
  function analyze(canvas,templates,grid){
    if(!Array.isArray(templates)||!templates.length)return {grid:null,cells:[]};
    const r=raster(canvas,720);
    if(grid){
      const {x,y,width,height,columns,rows}=grid;
      if(![x,y,width,height].every(Number.isFinite)||width<=0||height<=0||
        !Number.isInteger(columns)||!Number.isInteger(rows)||columns<1||rows<1||columns*rows>300)return {grid:null,cells:[]};
      grid={x:x*r.sx,y:y*r.sy,width:width*r.sx,height:height*r.sy,columns,rows};
    }else grid=locate(r,templates);
    if(!grid)return {grid:null,cells:[]};
    const {x,y,width,height,columns,rows}=grid,w=width/columns,h=height/rows,cells=[];
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
      const left=x+col*w,top=y+row*h;
      cells.push({x:left/r.sx,y:top/r.sy,width:w/r.sx,height:h/r.sy,...identify(r,templates,left,top,w,h)});
    }
    return {grid:{x:x/r.sx,y:y/r.sy,width:width/r.sx,height:height/r.sy,columns,rows},cells};
  }
  return {prepare,analyze};
})();
