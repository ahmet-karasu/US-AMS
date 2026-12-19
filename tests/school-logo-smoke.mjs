import assert from 'node:assert/strict';
import {validLogo,fileKind,logoBounds,MAX_LOGO_DATA} from '../school-logo.mjs';
assert.equal(validLogo('data:image/png;base64,AA=='),true);
assert.equal(validLogo('data:image/svg+xml;base64,AA=='),false);
assert.equal(validLogo('javascript:alert(1)'),false);
assert.equal(validLogo('data:image/png;base64,'+'A'.repeat(MAX_LOGO_DATA)),false);
assert.equal(fileKind(new TextEncoder().encode('%PDF-1.7')), 'pdf');
assert.equal(fileKind(Uint8Array.from([137,80,78,71,13,10,26,10])), 'image/png');
assert.equal(fileKind(Uint8Array.from([255,216,255])), 'image/jpeg');
assert.equal(fileKind(new TextEncoder().encode('RIFF0000WEBP')), 'image/webp');
assert.equal(fileKind(new Uint8Array(8)), '');
const w=100,h=100,rgba=new Uint8ClampedArray(w*h*4).fill(255);
for(let y=40;y<60;y++)for(let x=30;x<70;x++){let i=(y*w+x)*4;rgba[i]=15;rgba[i+1]=108;rgba[i+2]=118;}
assert.deepEqual(logoBounds(rgba,w,h),{x:27,y:37,w:46,h:26});
console.log('School logo smoke OK');
