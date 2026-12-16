import assert from 'node:assert/strict';
import {pipeline,env} from '@xenova/transformers';
import fixture from './catalog-fixture.mjs';
import {visualLabel,visualGroup,rankUnique} from '../visual-labels.mjs';
env.allowLocalModels=false;
const entries=fixture.labels.map(c=>({...c,id:String(c.code)}));
assert.equal(entries.length,362);
const labels=[...new Set(entries.map(visualLabel))];
const model=await pipeline('zero-shot-image-classification','Xenova/clip-vit-base-patch32',{quantized:true});
let available=0,correct1=0,correct5=0,group5=0;
for(const sample of fixture.examples){
 const target=entries.find(c=>c.id===String(sample.code));
 assert.ok(target);
 const url='https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(sample.file.replaceAll(' ','_'))+'?width=480';
 try{
  const predictions=await model(url,labels);
  const ranked=rankUnique(predictions,entries,5).map(r=>r.item.id);
  const group=entries.filter(c=>visualGroup(c)===visualGroup(target));
  const scoped=rankUnique(await model(url,[...new Set(group.map(visualLabel))]),group,5).map(r=>r.item.id);
  available++;correct1+=Number(ranked[0]===target.id);correct5+=Number(ranked.includes(target.id));group5+=Number(scoped.includes(target.id));
  console.log(target.name_en+' | all top5 '+ranked.join(',')+' | category top5 '+scoped.join(','));
 }catch(e){console.log('UNAVAILABLE '+target.name_en+': '+e.message);if(/429|too many requests/i.test(e.message))break}
 await new Promise(r=>setTimeout(r,2000));
}
console.log('CATALOG TEST: labels='+labels.length+' items='+entries.length+' photos='+available+'/'+fixture.examples.length+' top1='+correct1+' top5='+correct5+' grouped_top5='+group5);
assert.equal(available,fixture.examples.length,'Some photo tests could not run');
assert.ok(correct5>=4,'Full catalog recognition did not meet the provisional 4/7 top-five target');
