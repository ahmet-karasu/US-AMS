import assert from 'node:assert/strict';
import {pipeline,env} from '@xenova/transformers';
import {visualLabel,rankUnique} from '../visual-labels.mjs';
env.allowLocalModels=false;
const classify=await pipeline('zero-shot-image-classification','Xenova/clip-vit-base-patch32',{quantized:true});
const names=['compound microscope','laboratory centrifuge','autoclave','student chair','office chair','laptop','tablet','desktop computer','printer','refrigerator','bookshelf','projector','whiteboard','volleyball net','basketball hoop','piano','washing machine','fire extinguisher','telescope','office desk'];
const codes=[207,211,214,168,358,185,186,14,15,21,33,75,142,244,69,263,326,51,243,1];
const items=names.map((name_en,i)=>({id:String(codes[i]),code:codes[i],name_en}));
const labels=items.map(visualLabel);
const examples=[
 {file:'Laboratory_Optical_Microscope.jpg',expected:'207'},
 {file:'Centrifuges.jpg',expected:'211'},
 {file:'Autoclave_machine_at_University_For_Development_Laboratory.jpg',expected:'214'}
];
let correct=0;
for(const e of examples){
 const url='https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(e.file)+'?width=480';
 const result=await classify(url,labels);
 assert.ok(Array.isArray(result)&&result.length>0,'No classification output');
 const top=rankUnique(result,items).map(r=>r.item);
 console.log(e.expected+' => '+top.map(r=>r.name_en).join(', '));
 if(top.some(r=>r.id===e.expected))correct++;
}
console.log('TOP-5: '+correct+'/'+examples.length);
assert.equal(correct,examples.length,'One or more expected labels missing from top five');
