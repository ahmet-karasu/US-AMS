// Searches public catalog terms only. Never accepts or uploads a staff photograph.
const cache=new Map();
function permitted(value,host){try{const u=new URL(value);return u.protocol==="https:"&&u.hostname===host&&!u.username&&!u.password?u.href:null}catch{return null}}
function plain(s){const d=new DOMParser().parseFromString(String(s||""),"text/html");return d.body.textContent.trim().slice(0,300)}
export async function findExamples(publicLabel){
 const label=String(publicLabel||"").trim().slice(0,120);
 if(!label)return [];
 if(cache.has(label))return cache.get(label);
 const params=new URLSearchParams({action:"query",generator:"search",gsrnamespace:"6",gsrsearch:label,gsrlimit:"12",prop:"imageinfo",iiprop:"url|mime|extmetadata",iiurlwidth:"320",iiextmetadatafilter:"LicenseShortName|LicenseUrl|Artist",format:"json",formatversion:"2",origin:"*"});
 const res=await fetch("https://commons.wikimedia.org/w/api.php?"+params,{credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(12000)});
 if(!res.ok)throw Error("Image search unavailable");
 const data=await res.json(),rows=[];
 for(const page of (data.query?.pages||[]).sort((a,b)=>(a.index||0)-(b.index||0))){
  const info=page.imageinfo?.[0],meta=info?.extmetadata||{};
  if(!info||!["image/jpeg","image/png","image/webp"].includes(info.mime))continue;
  const license=plain(meta.LicenseShortName?.value),author=plain(meta.Artist?.value);
  const licenseUrl=permitted(String(meta.LicenseUrl?.value||"").replace(/^http:/,"https:"),"creativecommons.org");
  const image=permitted(info.thumburl,"upload.wikimedia.org"),source=permitted(info.descriptionurl,"commons.wikimedia.org");
  if(!licenseUrl||!image||!source||(!author&&!/^CC0/i.test(license))||!/^(CC BY(?:-SA)? [1-4]\.0|CC0(?: 1\.0)?)$/i.test(license))continue;
  rows.push({image,source,author,license,licenseUrl,title:page.title||label});
  if(rows.length===3)break;
 }
 cache.set(label,rows);return rows;
}
