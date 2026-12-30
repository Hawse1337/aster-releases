// Reproduce these synthetic predictions with Aster 2.1.2: python -m aster dry-demo --samples 64
const {points,front}={"points":[[1.88152,6.815,0],[5.74472,6.871,1],[2.98694,6.772,0],[6.78456,6.94,1],[4.59181,6.88,1],[4.14426,6.886,1],[4.01441,6.827,1],[2.55321,6.841,0],[5.81971,6.963,1],[6.83108,6.962,1],[-0.8372,6.726,0],[6.12663,6.863,1],[1.84434,6.736,0],[5.32575,6.819,1],[4.0358,6.803,1],[4.65648,6.887,1],[4.66174,6.819,1],[4.03299,6.903,1],[5.568,6.897,1],[6.4091,6.965,1],[5.1504,6.887,1],[6.91064,6.933,1],[5.39306,6.811,1],[4.35355,6.908,1],[4.84964,6.942,1],[6.38248,6.916,1],[4.72352,6.928,1],[3.98544,6.864,0],[5.83011,6.938,1],[5.53489,6.955,1],[3.92676,6.801,0],[6.12922,6.909,1],[6.75342,6.985,1],[3.10839,6.868,0],[3.12939,6.848,0],[6.24237,6.968,1],[4.25547,6.822,1],[3.75868,6.781,0],[6.2031,6.957,1],[5.27887,6.881,1],[5.29327,6.911,1],[6.51537,6.936,1],[6.439,6.931,1],[4.95586,6.804,1],[4.16888,6.883,1],[6.69345,6.885,1],[5.36547,6.909,1],[2.48338,6.757,0],[1.61618,6.737,0],[2.94737,6.789,0],[6.98877,6.922,1],[3.73021,6.83,0],[6.13048,6.96,1],[6.60355,6.885,1],[3.46814,6.771,0],[7.14051,6.957,1],[2.48235,6.87,0],[2.84679,6.768,0],[2.16385,6.734,0],[2.83626,6.838,0],[4.46062,6.868,1],[3.96708,6.801,0],[3.96919,6.86,0],[6.63126,6.947,1]],"front":[32,9,55]}
const zh = document.documentElement.lang === 'zh-CN'
const plot = document.querySelector('#plot')
const buttons = [...document.querySelectorAll('.pick')]
const verdict = document.querySelector('#verdict')
const text = [verdict.textContent,
  zh ? 'B 的带宽比 C 宽 5 MHz，峰值增益低约 0.31 dB。若需要至少 6.960 GHz 的带宽，B 是达标方案中增益最高的。' : 'B gains 5 MHz of bandwidth over C at a cost of 0.31 dB. With a 6.960 GHz minimum bandwidth, B gives the highest gain.',
  zh ? 'C 的峰值增益最高，比 A 高约 0.39 dB，带宽少了 28 MHz。若带宽门限为 6.960 GHz，C 会差 3 MHz。' : 'C has the most gain, 0.39 dB above A, with 28 MHz less bandwidth. It misses a 6.960 GHz minimum by 3 MHz.']
const x = v => 58 + (v + 1) * 59
const y = v => 268 - (v - 6.7) * 788
function mark(name, attr, content) {
  const elem = document.createElementNS('http://www.w3.org/2000/svg',name)
  Object.entries(attr).forEach(([k,v])=>elem.setAttribute(k,v))
  if (content !== undefined) elem.textContent = content
  plot.appendChild(elem)
  return elem
}
function draw(chosen){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)))
  plot.replaceChildren()
  verdict.textContent = text[chosen]
  const grid = {stroke:'#2a404e','stroke-width':1}
  const tick = {fill:'#a1b3c2','font-family':'Consolas,monospace','font-size':plot.clientWidth < 430 ? 17 : 13}
  for(let n=0;n<4;n++){
    const v=(67+n)/10
    mark('line',{x1:58,x2:589,y1:y(v),y2:y(v),...grid})
    mark('text',{x:47,y:y(v)+5,'text-anchor':'end',...tick},v.toFixed(1))
  }
  for(let v=-1;v<=8;v++){
    mark('line',{x1:x(v),x2:x(v),y1:y(7),y2:268,...grid})
    mark('text',{x:x(v),y:293,'text-anchor':'middle',...tick},v)
  }
  const [gx,bw] = points[front[chosen]]
  mark('path',{d:'M58 '+y(bw)+' H'+x(gx)+' V268',fill:'none',stroke:'#ffa176','stroke-width':1.3,'stroke-dasharray':'4 5'})
  points.forEach(([g,b,ok],i)=>{
    if(!front.includes(i)) mark('circle',{cx:x(g),cy:y(b),r:ok?4.5:3.75,fill:ok?'#69d7ce':'#788fa4',opacity:ok?.91:.8})
  })
  mark('polyline',{points:front.map(i=>x(points[i][0])+','+y(points[i][1])).join(' '),fill:'none',stroke:'#ff935f','stroke-width':2})
  front.forEach((i,j)=>{
    const [g,b] = points[i], cx=x(g),cy=y(b)
    if(chosen===j) mark('circle',{cx,cy,r:13,fill:'#ff935f2e',stroke:'#ff935f','stroke-width':1.4})
    mark('circle',{cx,cy,r:5.7,fill:chosen===j?'#fff5eb':'#ff935f',stroke:'#452416','stroke-width':1})
    const [tx,ty]=[[cx-25,cy-16],[cx-14,cy+35],[cx+19,cy-7]][j]
    mark('text',{x:tx,y:ty,fill:'#ffb080','font-size':17,'font-weight':700,'stroke':'#0d1823','stroke-width':4,'paint-order':'stroke'},'ABC'[j])
  })
}
buttons.forEach((b,i)=>b.addEventListener('click',()=>draw(i)))
draw(0)
window.addEventListener('resize',()=>draw(buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')))
const copy = document.querySelector('#copy')
const icon=copy.firstElementChild
let timer
copy.addEventListener('click',async()=>{
  const cmd=document.querySelector('.cmd code')
  try{
    await navigator.clipboard.writeText(cmd.textContent)
    copy.textContent=zh?'已复制':'Copied'
  }catch{
    const r=document.createRange()
    r.selectNodeContents(cmd)
    const sel=getSelection()
    sel.removeAllRanges()
    sel.addRange(r)
    copy.textContent=zh?'请复制':'Select'
  }
  clearTimeout(timer)
  timer=setTimeout(()=>copy.replaceChildren(icon),2000)
})
