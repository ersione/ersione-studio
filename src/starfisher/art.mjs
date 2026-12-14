const artUrls=import.meta.glob('./art/*.webp',{eager:true,query:'?url',import:'default'});
const cache=new Map();
export const artHref=name=>artUrls['./art/'+name+'.webp']||null;
export function art(name){
 const url=artHref(name);
 if(!url||typeof Image==='undefined')return null;
 if(!cache.has(name)){const img=new Image();img.decoding='async';img.src=url;cache.set(name,img);}
 const img=cache.get(name);
 return img.complete&&img.naturalWidth>0?img:null;
}
export function landscape(ctx,img,w,h,cam,theme){
 if(!img)return false;
 const W=img.naturalWidth,H=img.naturalHeight;
 const stretch=Math.min(2.06,Math.max(1,w/h*1.49));
 const scale=Math.max((w+50)/(W*stretch),(h+32)/H),dw=W*scale*stretch,dh=H*scale;
 const dx=(w-dw)*.5+Math.sin(cam*.0013)*Math.min(22,(dw-w)*.46);
 const pan=theme==='dawn'?.31:theme==='storm'?.35:.075;
 const dy=(h-dh)*pan+Math.sin(cam*.00053)*Math.min(45,(dh-h)*.14);
 ctx.save();ctx.imageSmoothingQuality='high';ctx.drawImage(img,dx,dy,dw,dh);ctx.restore();
 return true;
}
