export interface TileOptions {
  threads: number; mode: 'percent' | 'custom'; preset: string;
  percentWidth: number; percentHeight: number; width: number; height: number;
  columns?: number; rows?: number;
}
const finite = (value: number | undefined, fallback: number) => Number.isFinite(value) ? Number(value) : fallback;
const count = (value: number | undefined) => Math.max(1, Math.min(20, Math.floor(finite(value, 1))));
export function resolveTileGrid(screenWidth: number, screenHeight: number, options: TileOptions) {
 if(!Number.isFinite(screenWidth)||!Number.isFinite(screenHeight)||screenWidth<1||screenHeight<1)throw Error('Không có vùng màn hình khả dụng.');
 const w=screenWidth,h=screenHeight;
 let cols=1,rows=1,pW=50,pH=50,winWidth=0,winHeight=0;
 if(options.mode==='custom'){
   winWidth=Math.max(200,finite(options.width,800));winHeight=Math.max(200,finite(options.height,600));
   cols=Math.max(1,Math.floor(w/winWidth));rows=Math.max(1,Math.floor(h/winHeight));
 }else{
   const presets:Record<string,[number,number]>={'2x1':[2,1],'2x2':[2,2],'3x2':[3,2],'4x2':[4,2],'5x2':[5,2]};
   if(options.preset==='custom'){
     pW=Math.max(10,Math.min(100,finite(options.percentWidth,50)));pH=Math.max(10,Math.min(100,finite(options.percentHeight,50)));
     cols=Math.max(1,Math.floor((100+1e-8)/pW));rows=Math.max(1,Math.floor((100+1e-8)/pH));
   }else{
     if(options.preset==='grid'){cols=count(options.columns);rows=count(options.rows);}
     else if(presets[options.preset]){[cols,rows]=presets[options.preset];}
     else{const n=Math.max(1,Math.floor(finite(options.threads,1)));if(n<=2){cols=n;rows=1;}else if(n<=10){cols=Math.ceil(n/2);rows=2;}else{cols=Math.ceil(Math.sqrt(n));rows=Math.ceil(n/cols);}}
     pW=100/cols;pH=100/rows;
   }
   winWidth=Math.max(1,Math.floor(w*pW/100));winHeight=Math.max(1,Math.floor(h*pH/100));
 }
 return {cols,rows,winWidth,winHeight,percentWidth:Number((winWidth/w*100).toFixed(2)),percentHeight:Number((winHeight/h*100).toFixed(2))};
}
export function tilePosition(slot:number,left:number,top:number,screenWidth:number,screenHeight:number,width:number,height:number,cols:number,rows:number){
 const c=Math.max(1,Math.floor(cols)),r=Math.max(1,Math.floor(rows)),index=Math.max(0,Math.floor(slot))%(c*r);
 const column=index%c,row=Math.floor(index/c);
 const fillsWidth=Math.abs(width*c-screenWidth)<=c,fillsHeight=Math.abs(height*r-screenHeight)<=r;
 const x=fillsWidth?Math.floor(column*screenWidth/c):column*width,y=fillsHeight?Math.floor(row*screenHeight/r):row*height;
 const right=fillsWidth?Math.floor((column+1)*screenWidth/c):x+width,bottom=fillsHeight?Math.floor((row+1)*screenHeight/r):y+height;
 return {x:Math.round(left+x),y:Math.round(top+y),width:Math.round(right-x),height:Math.round(bottom-y)};
}

export function selectRuntimeScreen<T extends {label:string;isPrimary?:boolean;isCurrent?:boolean}>(displays:T[],target='auto'):T|undefined{
 return (target!=='auto'?displays.find(d=>d.label===target):undefined)||displays.find(d=>d.isCurrent)||displays.find(d=>d.isPrimary)||displays[0];
}
