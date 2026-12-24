/* Animations for the "Why we count" page. Runs once each time the page is shown. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt=(v,d)=>d?v.toFixed(d):Math.round(v).toLocaleString('en-GB');
function count(el,ms=1400){const to=+el.dataset.count,d=+(el.dataset.dec||0),suf=el.dataset.suffix||'';
 if(calm){el.textContent=fmt(to,d)+suf;return}
 const t0=performance.now();const tick=t=>{const p=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-p,3);el.textContent=fmt(to*e,d)+suf;if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
const field=$('#v-why .field');$('#v-why .plq').innerHTML='<i></i>'.repeat(287);$$('#v-why .cmp .dd').forEach(d=>d.innerHTML='<i></i>'.repeat(+d.dataset.n));field.innerHTML='<i></i>'.repeat(400);
$$('#v-why .row10').forEach(r=>r.innerHTML='<i></i>'.repeat(+r.dataset.n));
const run={
 bars(el){$$('.f',el).forEach((f,i)=>setTimeout(()=>f.style.width=f.dataset.w+'%',calm?0:i*180));$$('[data-count]',el).forEach(count)},
 field(el){const d=$$('i',el),k=Math.round(d.length*.65);
  if(calm){d.forEach((x,i)=>{x.classList.add('in');if(i<k)x.classList.add('c')});return}
  d.forEach((x,i)=>setTimeout(()=>x.classList.add('in'),i*3));
  setTimeout(()=>{for(let i=0;i<k;i++)setTimeout(()=>d[i].classList.add('c'),i*5)},d.length*3+300)},
 twin(el){$$('[data-count]',el).forEach(b=>count(b,900));
  $$('.row10',el).forEach(r=>{const g=+(r.dataset.ghost||0),d=$$('i',r);d.forEach((x,i)=>{if(i>=d.length-g)x.classList.add('ghost');setTimeout(()=>x.classList.add('in'),calm?0:i*110+(g&&i>=d.length-g?600:0))})})},
 nums(el){$$('[data-count]',el).forEach(b=>count(b))},
 plq(el){const d=$$('i',el);d.forEach((x,i)=>setTimeout(()=>x.classList.add('in'),calm?0:i*9))},
 cmp(el){$$('.dd',el).forEach((r,k)=>{const d=$$('i',r),m=+r.dataset.miss;d.forEach((x,i)=>setTimeout(()=>x.classList.add('in'),calm?0:k*500+i*120));setTimeout(()=>d.slice(d.length-m).forEach(x=>x.classList.add('miss')),calm?0:1800)})},
 steps(el){$$('i',el).forEach((x,i)=>setTimeout(()=>x.style.height=(22+i*11)+'%',calm?0:i*140))}
};
function reset(){
 $$('#v-why .f').forEach(f=>f.style.width='0');$$('#v-why .field i,#v-why .row10 i,#v-why .plq i,#v-why .cmp i').forEach(x=>x.classList.remove('in','c','miss'));
 $$('#v-why .steps i').forEach(x=>x.style.height='0');$$('#v-why [data-count]').forEach(b=>b.textContent='0'+(b.dataset.suffix||''));
}
let io;
function start(){
 if(location.hash!=='#why')return;
 reset();count($('#v-why .wy-big b'),1600);
 io&&io.disconnect();
 io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);run[e.target.dataset.anim](e.target)}}),{threshold:.35});
 $$('#v-why [data-anim]').forEach(el=>io.observe(el));
}
addEventListener('hashchange',start);start();
})();
