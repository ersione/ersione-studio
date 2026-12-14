const artUrls=import.meta.glob('./art/*.webp',{eager:true,query:'?url',import:'default'});
const cache=new Map();
export function art(name){
 const url=artUrls['./art/'+name+'.webp'];
 if(!url||typeof Image==='undefined')return null;
 if(!cache.has(name)){const img=new Image();img.decoding='async';img.src=url;cache.set(name,img);}
 const img=cache.get(name);
 return img.complete&&img.naturalWidth>0?img:null;
}
export function vista(c,img,w,h,camera,y,zone,hero){
 if(!img)return false;
 const W=img.naturalWidth,H=img.naturalHeight, aspect=w/h;
 // Broaden the original camera slightly, then track a shallow crop.
 const stretch=Math.min(2.13,Math.max(1,w/h*1.54));
 const scale=Math.max((w+70)/(W*stretch),(h+28)/H),dw=W*scale*stretch,dh=H*scale;
 const dx=(w-dw)*.5+Math.sin(camera*.0016)*Math.min(26,Math.max(0,(dw-w)*.49));
 const pan=hero?(zone==='reef'?.16:zone==='caves'?.26:.32):(zone==='reef'?.38:zone==='caves'?.42:.50);
 const dy=(h-dh)*pan+Math.sin(y*.009+.8)*Math.min(28,Math.max(0,(dh-h)*.14));
 c.save();c.imageSmoothingQuality='high';c.drawImage(img,dx,dy,dw,dh);c.restore();
 return aspect>0;
}
