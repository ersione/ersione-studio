// Paint-only assets. Silhouettes are centered on the original flight coordinates.
const curves=new Map()
function shape(g,d,fill,stroke,width=1){
 let p=curves.get(d)
 if(!p){p=new Path2D(d);curves.set(d,p)}
 if(fill){g.fillStyle=fill;g.fill(p)}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
}
function ellipse(g,x,y,rx,ry,paint,stroke,width=1){
 g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI)
 if(paint){g.fillStyle=paint;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
const wash=(g,a,b,...colors)=>{
 const shade=g.createLinearGradient(0,a,0,b)
 colors.forEach((color,i)=>shade.addColorStop(i/(colors.length-1),color))
 return shade
}
const hull='M-32 2Q-8-10 14-6Q27-6 34-1Q26 9-3 12Q-19 11-30 7Z'
const sail='M-8-3-2-22Q11-15 23-5Q12-7-8-3Z'
const fore='M-17-2-12-16Q-3-11 1-5Z'
const mark='M-3-17Q3-13 11-9M-5-13Q0-10 5-8'
export function courier(g,x,y,scale,t,angle=0,boost=false){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);g.lineJoin='round'
 const burner=g.createRadialGradient(-29,5,1,-28,5,boost?23:16)
 burner.addColorStop(0,'#bfffe9bd');burner.addColorStop(1,'#55f6e600')
 ellipse(g,-28,5,boost?22:15,boost?20:14,burner)
 shape(g,'M-24 1-30-12q8 6 15 6l4 7Zm-1 7 5 8 11-6Z','#60969a','#1a3b52',1.25)
 shape(g,'M-15 5Q-5 8 7 7L-9 21-20 16Z',wash(g,6,21,'#b1e1c9','#458b9c'),'#1e4252',1.25)
 shape(g,'M-13 11q6 2 12-1l-10 8M-17 13l9 1',null,'#e5f6d2',.85)
 shape(g,hull,wash(g,-7,12,'#badbc9','#719c9d','#223f57'),'#183246',1.45)
 shape(g,'M-29 3Q3 2 17-2q9-1 16 1M-24 8Q3 12 24 3',null,'#eecc86',1.1)
 shape(g,'M-15-3 0-9 16-8 23-4 10-2Z','#486273','#e7bb82',1.05)
 shape(g,'M11-7 16-13q9 1 12 8L22-4Z',wash(g,-14,-3,'#eaffe2','#376f81'),'#254453',1)
 shape(g,'M-6-1-2-24M-13-1-12-17M-26 4-2-22 28-1',null,'#f1d59c',1)
 shape(g,sail,wash(g,-22,-3,'#f9f5dc','#d5edd5','#75bbb2'),'#244851',.9)
 shape(g,fore,wash(g,-16,-4,'#f0e7bf','#8fc8bd'),'#355965',.85)
 shape(g,mark,null,'#5d999b',.8)
 shape(g,'M-2-23q6-3 11 0l-3 2q-4-2-8 0Z','#f0ba68')
 for(let i=0;i<5;i++)ellipse(g,-15+i*6,4-(i-2)*.55,1.5,1.05,i%2?'#ffdf88':'#f8ffcf','#32505c',.45)
 ellipse(g,31,-.4,1.45,1.2,'#fcffec')
 ellipse(g,-29,5,boost?3:2.1,1.28+Math.sin(t*28)*.44,'#defff1')
 g.restore()
}

function pine(g,x,y,k,c){
 g.save();g.translate(x,y);g.scale(k,k)
 ellipse(g,6,1,11,2,'#10294462')
 shape(g,'M0-24q3 8 7 12l-3-1q4 7 9 10l-9-1 2 4-18-3q5-2 8-8l-3 1q4-6 7-14Z',c,'#264254',.75)
 shape(g,'M0-21-5-10l5-3-7 8 8-3 5 5-4-9 3 1Z','#c1d5ab78')
 g.restore()
}
const sheds=[
 {walls:'#acaa83',shadow:'#546575',roof:'#a46551',lamp:'#fff0ad'},
 {walls:'#d0a272',shadow:'#784c55',roof:'#8c535c',lamp:'#ffdf93'},
 {walls:'#8fa3ab',shadow:'#525477',roof:'#526c8e',lamp:'#afffea'}
]
export function station(g,x,y,s,ch,kind='house'){
 const c=sheds[ch]
 g.save();g.translate(x,y);g.scale(s,s);g.lineJoin='round'
 ellipse(g,8,5,28,6,'#16254068')
 if(kind==='house'){
 shape(g,'M-23 0v-19l23 6 21-9V0L0 11Z',c.walls,'#344253',1.2)
 shape(g,'M0 11v-24l21-9V0Z',c.shadow,'#384254',.75)
 shape(g,'M-27-18-15-39 7-32 2-9Z',c.roof,'#26364f',1.15)
 shape(g,'M2-9 7-32 29-31 24-20Z',c.shadow,'#26364f',1.15)
 shape(g,'m-15-39 20 7 24 1-22-9Z','#efc694b3')
 shape(g,'m-24-25 29 9m-25-16 26 9m7 4 13-8M-18-11v7l5 2v-7Zm9 3v7l5 2v-7ZM7-3l5-3v7L7 4Z',c.lamp,c.shadow,.8)
 }else{
 const h=kind==='spire'?67:53
 g.scale(1,h/53)
 shape(g,'M-19 3-15-30-18-34v-10l19-7 18 7v10l-5 4 5 32L0 11Z',wash(g,-50,9,c.walls,c.shadow),'#253447',1.35)
 shape(g,'M0 11v-52l18-4v11l-4 4 5 32Z','#2734457d')
 shape(g,'M-23-43 0-68 23-43 0-36Z',c.roof,'#293447',1.3)
 shape(g,'M0-68v32l-23-7Z','#f4cda45b')
 shape(g,'M-14-45 0-42l14-3v9L0-31l-14-4Z',c.lamp,'#384255',1.2)
 shape(g,'M-13-23 0-19l12-4m-14 12 12-4m-28 3 12 4M-5 8V-1q5-8 10 1v7',null,c.walls,1.6)
 shape(g,'M0-64v-15q10-4 19 0l-5 3 5 2Q11-73 0-75',c.roof,c.lamp,.75)
 }
 g.restore()
}
export function habitatDetail(g,k){
 const c=sheds[k]
 shape(g,'M-111-1q29-11 55-8t54 8q44 4 82-5m-155 12q27-4 49 4m71-4q23-9 57-4',null,c.walls+'91',2.8)
 for(const [x,y,s] of [[-99,-1,.6],[-83,-4,.72],[-73,3,.55],[74,-14,.63],[89,-12,.85],[106,-6,.68],[120,3,.48],[-28,-10,.68],[-11,-13,.56]])pine(g,x,y,s,k===0?'#397167':k===1?'#706352':'#456e79')
 station(g,-74,-6,.47,k)
 station(g,-15,-5,.48,k)
 station(g,99,-5,.39,k)
 if(k===1)shape(g,'M-102 5Q-65 9-32 1L30 0 52 9M-102 10Q-63 15-32 6L29 5l23 8',null,'#603c46',1.15)
 if(k===2)shape(g,'M-32-8Q-29-29-10-33q12 2 15 14M61-10q1-24 22-26m-8-3 8 3-5 8',null,'#9eebddc3',1.35)
}

export function raider(g,type,o,t){
 const skiff=type==='skiff',mine=type==='mine'
 if(mine){
  g.save();g.rotate(t*.74+o.id)
  for(let i=0;i<6;i++){
   g.rotate(Math.PI/3);shape(g,'M-5-8-6-16l6-7 6 7-2 8Z','#8d5261','#422842',1.5)
   ellipse(g,0,-17,1.7,1.1,'#ffd0a3')
  }
  ellipse(g,0,0,14,14,wash(g,-14,14,'#bb7180','#503952'),'#ffbdad',1)
  ellipse(g,0,0,9,9,'#251f35','#ad7188',1.6)
  ellipse(g,0,0,5,5,'#ffbd8e','#ffe5c0',1.65)
  g.restore();return
 }
 shape(g,skiff?'M-17-1-17-17Q-7-22 10-15L17-2ZM-17 1-16 17Q-6 19 13 10L15 1Z':'M-13-3Q-28-6-27-16-10-22 7-15l7 14Zm0 6Q-28 6-27 16-10 22 7 15l7-14Z',wash(g,-20,20,skiff?'#ba947e':'#a6a1ac',skiff?'#825165':'#725879'),'#4a344a',1.1)
 shape(g,'M-24 0-15-5 12-8 23-2 20 5 8 8-17 5Z',wash(g,-8,8,'#bf8c81','#604664','#362c43'),'#39283d',1.3)
 shape(g,'M-14-3 5-5l9 4-9 3-19-1M-13 4 9 5l9-3M-21-8l12-5m-11 21 12 5',null,'#ffcf9c',1.2)
 shape(g,'M10-5q6-4 11 2l-2 4q-8 1-12-3Z','#493859','#ffd0b4',.8)
 for(let i=0;i<4;i++)ellipse(g,-16+i*4,3,1.3,.85,'#ffda98')
 ellipse(g,21,1,1.7,1.42,'#ffc495')
}

export function guardianHull(g,stage,flash,t){
 const light=['#e9c38b','#ffc086','#b6ecdb'][stage],shadow=['#456779','#635063','#4e537f'][stage]
 shape(g,'M-60 10-49-23Q-35-37-15-31L24-26 54-41 61-28 39-9 53 13 46 27 9 34-38 31Z',wash(g,-38,36,light,shadow,'#253047'),'#182134',2)
 shape(g,'M-47-23-47-37-37-48-25-40-23-28m44 3 6-13 16-7 14 2m-65 73 9 15 19 4 8-18M-37 30l-8 14-13-7 4-19',null,light,3.2)
 shape(g,'M-58 11Q-18 17 9 10L53 12M-48 23Q-12 29 20 21M-29-23q15-7 33-3m26 2 16-9',null,light+'a5',1.6)
 ellipse(g,-10,-3,29,24,'#283548',light,3)
 ellipse(g,-10,-3,20,16,'#273c58',light+'cc',1.5)
 ellipse(g,-10,-3,flash?12:8+Math.sin(t*4)*1.5,7,flash?'#fffbd9':light)
 for(let i=0;i<6;i++)ellipse(g,-46+i*13,25-i*.62,2.2,1.4,light)
}
