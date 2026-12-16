// Public catalog visual hints only; never transmits user images.
export function visualLabel(c){
 const en=String(c.name_en||'').trim();
 const hints={
  207:'compound optical microscope with eyepiece and objective lenses',
  208:'stereo dissecting microscope with binocular eyepieces',
  209:'digital laboratory weighing balance with a display',
  210:'mechanical laboratory balance with weighing pans',
  211:'benchtop laboratory centrifuge with a round lid and sample tube rotor',
  212:'laboratory drying oven with a temperature control panel',
  213:'laboratory incubator cabinet for biological samples',
  214:'laboratory steam sterilizer autoclave with a sealed pressure chamber',
  215:'laboratory fume hood with glass sash and ventilation cabinet',
  216:'laboratory magnetic stirrer with a flat plate and control knobs',
  217:'laboratory hot plate for heating glass beakers',
  218:'laboratory water bath with a stainless steel tank',
  219:'digital pH meter with a probe',
  220:'electrical conductivity meter with a probe',
  221:'laboratory spectrophotometer with a sample chamber',
  222:'laboratory water distiller',
  223:'laboratory thermometer',
  224:'set of glass beakers flasks and test tubes',
  225:'laboratory retort stands rods and clamps',
  226:'laboratory burette stand and clamp'
 };
 return hints[Number(c.code)]||en;
}
export function visualGroup(c){
 const n=Number(c.code);
 if(n>=207&&n<=243||n===165||n===166)return 'lab';
 if(n>=244&&n<=262)return 'sport';
 if(n>=263&&n<=279)return 'art';
 if(n>=280&&n<=293)return 'health';
 if(n>=294&&n<=324)return 'technical';
 if(n>=325&&n<=345)return 'service';
 if(n>=346&&n<=356)return 'other';
 if(n>=185&&n<=206)return 'it';
 if(n>=168&&n<=184||n>=357&&n<=362)return 'furniture';
 return 'general';
}
export function rankUnique(predictions,eligible,limit=5){
 const map=new Map();
 for(const c of eligible){const label=visualLabel(c);if(!map.has(label))map.set(label,[]);map.get(label).push(c)}
 const seen=new Set(),out=[];
 for(const p of predictions){
  for(const c of map.get(p.label)||[]){
   if(seen.has(c.id))continue;
   seen.add(c.id);out.push({item:c,score:p.score});
   if(out.length>=limit)return out;
  }
 }
 return out;
}
