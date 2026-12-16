import {base64ToBytes} from './portable-backup.mjs';
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const filename=/^[a-zA-Z0-9_-]+\.(webp|jpe?g)$/i;
export function photoPlan(backup){
 const p=backup.snapshot.payload,rooms=new Map((p.rooms||[]).map(r=>[r.id,r])),roomPhotos=new Map((p.room_photos||[]).map(r=>[r.object_path,r])),cat=new Map((p.catalog||[]).filter(c=>c.image_path).map(c=>[c.image_path,c]));
 const seen=new Set(),out=[];
 for(const f of backup.files){
  if(!f||typeof f.path!=='string'||typeof f.data!=='string')throw Error('Invalid photo entry');
  const parts=f.path.split('/'),key=f.bucket+'/'+f.path;
  if(seen.has(key))continue;seen.add(key);
  const room=f.bucket==='room-photos',catalog=f.bucket==='catalog-photos';
  const rec=room?roomPhotos.get(f.path):catalog?cat.get(f.path):null;
  if(!rec||!filename.test(parts.at(-1)||'')||!parts.slice(0,-1).every(v=>uuid.test(v)))throw Error('Unrecognized photo path');
  if(room&&(parts.length!==3||parts[0]!==rec.school_id||parts[1]!==rec.room_id||rooms.get(rec.room_id)?.school_id!==rec.school_id))throw Error('Room photo scope mismatch');
  if(catalog&&(parts.length!==2||parts[0]!==rec.id))throw Error('Catalog photo scope mismatch');
  const bytes=base64ToBytes(f.data),type=f.type==='image/webp'?'image/webp':f.type==='image/jpeg'?'image/jpeg':null;
  if(!type||!bytes.length||bytes.length>(room?200000:50000))throw Error('Invalid photo type or size');
  const webp=bytes.length>=12&&String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP';
  const jpeg=bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
  if(type==='image/webp'&&!webp||type==='image/jpeg'&&!jpeg)throw Error('Invalid image signature');
  out.push({bucket:f.bucket,path:f.path,rec,bytes,type});
 }
 return out;
}
export async function restorePhotos(supa,backup){
 const plan=photoPlan(backup),result={uploaded:0,linked:0,skipped:0,errors:[]};
 for(const f of plan){
  try{
   const room=f.bucket==='room-photos';
   const check=await (room?supa.from('rooms').select('id,school_id').eq('id',f.rec.room_id):supa.from('catalog').select('id,image_path').eq('id',f.rec.id)).maybeSingle();
   if(check.error)throw check.error;
   if(!check.data||room&&check.data.school_id!==f.rec.school_id||!room&&check.data.image_path&&check.data.image_path!==f.path){result.skipped++;continue}
   const upload=await supa.storage.from(f.bucket).upload(f.path,new Blob([f.bytes],{type:f.type}),{contentType:f.type,upsert:false});
   if(upload.error){
    const existing=await supa.storage.from(f.bucket).download(f.path);
    if(existing.error)throw upload.error;
    const b=new Uint8Array(await existing.data.arrayBuffer());
    if(b.length!==f.bytes.length||!b.every((v,i)=>v===f.bytes[i])){result.skipped++;continue}
   }else result.uploaded++;
   if(room){
    const existing=await supa.from('room_photos').select('id,object_path,school_id,room_id').eq('id',f.rec.id).maybeSingle();
    if(existing.error)throw existing.error;
    if(existing.data){result.skipped++;continue}
    const {error}=await supa.from('room_photos').insert({id:f.rec.id,school_id:f.rec.school_id,room_id:f.rec.room_id,object_path:f.path,caption:f.rec.caption,archived:!!f.rec.archived,created_at:f.rec.created_at});
    if(error)throw error;
    result.linked++;
   }else if(!check.data.image_path){
    const {data,error}=await supa.from('catalog').update({image_path:f.path,image_source:f.rec.image_source,image_license:f.rec.image_license,reference_image:f.rec.reference_image}).eq('id',f.rec.id).is('image_path',null).select('id');
    if(error)throw error;
    result.linked+=data.length;
   }else result.skipped++;
  }catch(e){result.errors.push(String(e.message||e))}
 }
 return result;
}
