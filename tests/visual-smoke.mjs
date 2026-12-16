import assert from 'node:assert/strict';
import { pipeline, env } from '@xenova/transformers';
env.allowLocalModels=false;
const classify=await pipeline('zero-shot-image-classification','Xenova/clip-vit-base-patch32',{quantized:true});
const labels=['compound microscope','laboratory centrifuge','autoclave','student chair','office chair','laptop','tablet','desktop computer','printer','refrigerator','bookshelf','projector','whiteboard','volleyball net','basketball hoop','piano','washing machine','fire extinguisher','telescope','office desk'];
const examples=[
 {file:'Laboratory_Optical_Microscope.jpg',expected:'compound microscope'},
 {file:'Centrifuges.jpg',expected:'laboratory centrifuge'},
 {file:'Autoclave_machine_at_University_For_Development_Laboratory.jpg',expected:'autoclave'}
];
let correct=0;
for(const e of examples){
 const url='https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(e.file)+'?width=480';
 const result=await classify(url,labels);
 assert.ok(Array.isArray(result)&&result.length>0,'No classification output');
 const top=result.slice(0,5).map(r=>r.label);
 console.log(e.expected+' => '+top.join(', '));
 if(top.includes(e.expected))correct++;
}
console.log('TOP-5: '+correct+'/'+examples.length);
assert.equal(correct,examples.length,'One or more expected labels missing from top five');
