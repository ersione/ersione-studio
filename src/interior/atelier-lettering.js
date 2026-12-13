// A small dependency-free alphabet for the engraved plates and retro screens.
// Pixels are drawn directly so the scene does not depend on a font download.
const glyphs={
  A:'0E11111F111111',B:'1E11111E11111E',C:'0E11101010110E',D:'1E11111111111E',
  E:'1F10101E10101F',F:'1F10101E101010',G:'0E11101711110E',H:'1111111F111111',
  I:'0E04040404040E',J:'0702020212120C',K:'11121418141211',L:'1010101010101F',
  M:'111B1515111111',N:'11191915131311',O:'0E11111111110E',P:'1E11111E101010',
  Q:'0E11111115120D',R:'1E11111E141211',S:'0F10100E01011E',T:'1F040404040404',
  U:'1111111111110E',V:'11111111110A04',W:'1111111515150A',X:'11110A040A1111',
  Y:'11110A04040404',Z:'1F01020408101F',
  0:'0E11131519110E',1:'040C040404040E',2:'0E11010204081F',3:'1E01010601011E',
  4:'02060A121F0202',5:'1F101E0101110E',6:'0608101E11110E',7:'1F010204080808',
  8:'0E11110E11110E',9:'0E11110F01020C',
  '.':'00000000000C0C','/':'01010204081010','&':'0C12140A15120D','-':'0000001F000000',
  '✦':'00040E1F0E0400','▶':'10181412141810'
};

export function drawLettering(ctx,text,x,y,maxWidth,targetHeight,align='center'){
  const letters=Array.from(text.toUpperCase());
  const units=letters.reduce((w,l)=>w+(l===' '?3.5:6),-1);
  if(units<=0)return;
  const s=Math.min(maxWidth/units,targetHeight/7);
  let left=align==='center'?x-units*s/2:x;
  const top=y-s*3.5;
  for(const char of letters){
    const shape=glyphs[char];
    if(shape) for(let row=0;row<7;row++){
      const bits=parseInt(shape.slice(2*row,2*row+2),16);
      for(let col=0;col<5;col++) if(bits&(16>>col)){
        // Snap boundaries independently so neighbouring pixels never have seams.
        const xx=Math.round(left+col*s),yy=Math.round(top+row*s);
        ctx.fillRect(xx,yy,Math.round(left+(col+1)*s)-xx,Math.round(top+(row+1)*s)-yy);
      }
    }
    left+=(char===' '?3.5:6)*s;
  }
}
