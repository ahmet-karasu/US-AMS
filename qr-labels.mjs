// QR Model 2, version 5, error correction L, byte mode, mask 0.
// Fixed format is sufficient for US-AMS asset links (up to 106 bytes).
const N=37, DATA=108, ECC=26;
function mul(a,b){let t=0;while(b){if(b&1)t^=a;b>>=1;a=(a<<1)^((a&128)?0x11d:0)}return t}
function reedSolomon(data){
 let gen=[1],root=1;
 for(let i=0;i<ECC;i++){const next=Array(gen.length+1).fill(0);for(let j=0;j<gen.length;j++){next[j]^=gen[j];next[j+1]^=mul(gen[j],root)}gen=next;root=mul(root,2)}
 let rem=Array(ECC).fill(0);for(const d of data){const f=d^rem.shift();rem.push(0);for(let j=0;j<ECC;j++)rem[j]^=mul(gen[j+1],f)}return rem
}
export function qrMatrix(value){
 const bytes=new TextEncoder().encode(value);if(bytes.length>106)throw new Error('QR link is too long');
 const bits=[];const push=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>>i)&1)};
 push(4,4);push(bytes.length,8);for(const c of bytes)push(c,8);push(0,Math.min(4,DATA*8-bits.length));while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>(a<<1)|b,0));
 for(let i=0;data.length<DATA;i++)data.push(i%2?0x11:0xec);
 const codewords=[...data,...reedSolomon(data)];
 const m=Array.from({length:N},()=>Array(N).fill(null));
 const put=(r,c,b)=>{if(r>=0&&r<N&&c>=0&&c<N)m[r][c]=!!b};
 for(const [r,c] of [[0,0],[N-7,0],[0,N-7]]){
  for(let y=-1;y<=7;y++)for(let x=-1;x<=7;x++){
   const inner=x>=0&&x<=6&&y>=0&&y<=6;
   put(r+y,c+x,inner&&(x===0||x===6||y===0||y===6||(x>=2&&x<=4&&y>=2&&y<=4)))
  }
 }
 for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)put(30+y,30+x,Math.max(Math.abs(x),Math.abs(y))!==1);
 for(let k=8;k<N-8;k++){if(m[6][k]===null)put(6,k,k%2===0);if(m[k][6]===null)put(k,6,k%2===0)}
 const f=0x77c4; // format bits L/mask 0, including XOR mask
 for(let i=0;i<15;i++){
  const b=(f>>>i)&1;
  put(i<6?i:i<8?i+1:N-15+i,8,b);
  put(8,i<8?N-i-1:i===8?7:14-i,b)
 }
 put(N-8,8,true);
 let index=0,up=true;
 for(let col=N-1;col>0;col-=2){
  if(col===6)col--;
  for(let z=0;z<N;z++){const r=up?N-1-z:z;for(let c=col;c>=col-1;c--){
   if(m[r][c]!==null)continue;const b=index<codewords.length*8?((codewords[index>>3]>>>(7-index%8))&1):0;index++;
   put(r,c,b^((r+c)%2===0))
  }}
  up=!up
 }
 return m
}
export function qrSvg(value){
 const m=qrMatrix(value),paths=[];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(m[y][x])paths.push('M'+(x+4)+' '+(y+4)+'h1v1h-1z');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" shape-rendering="crispEdges" role="img" aria-label="QR"><path fill="#fff" d="M0 0h45v45H0z"/><path fill="#000" d="'+paths.join('')+'"/></svg>'
}
export function assetLink(id,unit=1){return 'https://ahmet-karasu.github.io/US-AMS/?asset='+encodeURIComponent(id)+'&unit='+encodeURIComponent(unit)}
