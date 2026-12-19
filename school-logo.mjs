// School logos are converted locally to a bounded, static raster image.
export const MAX_LOGO_DATA = 100000;
export const MAX_FILE_SIZE = 8 * 1024 * 1024;
const PDF_CDN = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.6.205/build/';
const PDF_RESOURCES = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.6.205/';
export function validLogo(value) {
 return typeof value === 'string' && value.length <= MAX_LOGO_DATA && /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}
export function fileKind(bytes) {
 const head = new TextDecoder('latin1').decode(bytes.subarray(0,1024));
 if (head.includes('%PDF-')) return 'pdf';
 if (bytes[0]===137 && head.slice(1,4)==='PNG' && bytes[4]===13 && bytes[5]===10 && bytes[6]===26 && bytes[7]===10) return 'image/png';
 if (bytes[0]===255&&bytes[1]===216&&bytes[2]===255) return 'image/jpeg';
 if (head.slice(0,4)==='RIFF'&&head.slice(8,12)==='WEBP') return 'image/webp';
 return '';
}
function canvas(w,h) {
 const c=document.createElement('canvas');
 c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c;
}
function limitDimensions(width,height,max=1800) {
 if (!(width>0 && height>0 && Number.isFinite(width) && Number.isFinite(height))) throw Error('Invalid logo dimensions');
 const s=Math.min(max/Math.max(width,height),1);
 return [Math.max(1,Math.round(width*s)),Math.max(1,Math.round(height*s))];
}
// Trim surrounding white or transparent margins; keep the original aspect ratio.
export function logoBounds(data,w,h) {
 let x0=w,y0=h,x1=-1,y1=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let i=(y*w+x)*4;if(data[i+3]<24||Math.min(data[i],data[i+1],data[i+2])>246)continue;
  x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);
 }
 if(x1<0)return {x:0,y:0,w,h};
 const pad=Math.max(3,Math.round(Math.max(x1-x0+1,y1-y0+1)*.04));
 x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(w-1,x1+pad);y1=Math.min(h-1,y1+pad);
 return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
}
function encodeLogo(source) {
 const {width:w,height:h}=source,ctx=source.getContext('2d',{willReadFrequently:true});
 const b=logoBounds(ctx.getImageData(0,0,w,h).data,w,h);
 let [width,height]=limitDimensions(b.w,b.h,950);
 for(let i=0;i<10;i++){
  const c=canvas(width,height);c.getContext('2d').drawImage(source,b.x,b.y,b.w,b.h,0,0,c.width,c.height);
  const png=c.toDataURL('image/png');if(validLogo(png))return png;
  for(const quality of [.94,.86,.76,.64]){const webp=c.toDataURL('image/webp',quality);if(validLogo(webp))return webp;}
  width=Math.max(1,Math.round(width*.74));height=Math.max(1,Math.round(height*.74));
 }
 throw Error('Logo cannot be compressed');
}
async function pdfCanvas(bytes) {
 // Deferred pinned browser build. Only the first page is rendered, no interactive
 // actions/annotations are executed, and the PDF is never sent to the CDN.
 const pdfjs=await import(PDF_CDN+'pdf.min.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc=PDF_CDN+'pdf.worker.min.mjs';
 const task=pdfjs.getDocument({data:bytes,isEvalSupported:false,stopAtErrors:true,
  maxImageSize:16000000,cMapUrl:PDF_RESOURCES+'cmaps/',cMapPacked:true,
  standardFontDataUrl:PDF_RESOURCES+'standard_fonts/',wasmUrl:PDF_RESOURCES+'wasm/'});
 try{
  const pdf=await task.promise,page=await pdf.getPage(1),v=page.getViewport({scale:1});
  if(!(v.width>0&&v.height>0))throw Error('Invalid PDF page');
  const viewport=page.getViewport({scale:1800/Math.max(v.width,v.height)}),c=canvas(Math.ceil(viewport.width),Math.ceil(viewport.height));
  await page.render({canvas:c,canvasContext:c.getContext('2d'),viewport,background:'rgb(255,255,255)'}).promise;
  return c;
 }finally{await task.destroy();}
}
export async function logoFromFile(file) {
 if(!file||!file.size||file.size>MAX_FILE_SIZE)throw Error('FILE_SIZE');
 const bytes=new Uint8Array(await file.arrayBuffer()),kind=fileKind(bytes);
 if(!kind)throw Error('FILE_TYPE');
 if(kind==='pdf')return encodeLogo(await pdfCanvas(bytes));
 const bitmap=await createImageBitmap(new Blob([bytes],{type:kind}));
 try{
  const [w,h]=limitDimensions(bitmap.width,bitmap.height),c=canvas(w,h);
  c.getContext('2d',{willReadFrequently:true}).drawImage(bitmap,0,0,c.width,c.height);
  return encodeLogo(c);
 }finally{bitmap.close();}
}
