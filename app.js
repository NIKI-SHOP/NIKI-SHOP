{
/* ===== 設定 Settings ===== */
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbx-X-APUB0KqlP44bgihRl4eUz5ZJtc-yUATiMtZkkKbsa3juoOjGL0gbt_63yo6_lZ/exec';            // 貼上 Google Apps Script 網頁應用程式網址（/exec 結尾）
const EMAIL = 'alisharosesamia90@gmail.com';
const VAT = 0.12;
const PAY_QR = 'images/pay-qr.webp';   // GCash / InstaPay 收款碼
const PAY_NAME = 'RO*****Y S.';
const SEED = {"cats": [{"id": "home", "name": "Home care", "store": "clean"}, {"id": "solar", "name": "Solar panel care", "store": "clean"}, {"id": "perfume", "name": "Perfume", "store": "parfum"}], "products": [{"id": "niki", "name": "NIKI Parfum", "cat": "perfume", "tl": "Eau de parfum in a faceted black bottle, gift-boxed.", "ft": [], "img": "images/img02.webp", "sizes": [{"s": "1 bottle", "p": 0, "img": ""}], "optName": "Scent", "opts": [], "on": true}, {"id": "fc", "name": "Floor Cleaner", "cat": "home", "tl": "Clean floors and keep cockroaches away — in one step.", "ft": ["Cockroach repellency 93% in 24 h, bed bugs 76% (National University of Kaohsiung test)", "No chemical insecticides — safe for children and pets", ">97% biodegradable — mop water can go straight down the drain"], "img": "images/img03.webp", "sizes": [{"s": "20L", "p": 5680, "img": "images/img04.webp"}, {"s": "4L", "p": 1400, "img": "images/img05.webp"}, {"s": "500ml", "p": 450, "img": "images/img03.webp"}, {"s": "100ml", "p": 95, "img": "images/img06.webp"}], "on": true}, {"id": "dw", "name": "Dishwashing Liquid", "cat": "home", "tl": "Food-grade cleaning for everything that touches your food.", "ft": ["95% food-grade ingredients, no chemical additives", "SGS-tested to break down pesticide residues", "One bottle for fruits, vegetables, dishes, pots and pet bowls", "Diluted rinse water is safe for watering plants"], "img": "images/img07.webp", "sizes": [{"s": "20L", "p": 32900, "img": "images/img08.webp"}, {"s": "4L", "p": 6850, "img": "images/img09.webp"}, {"s": "500ml", "p": 1050, "img": "images/img07.webp"}], "on": true}, {"id": "mp", "name": "Multi-Purpose Cleaning Spray", "cat": "home", "tl": "One spray for every surface at home and at work.", "ft": ["SGS-tested 99.99% antibacterial efficacy", "Fully plant-based formula", "Cuts grease and grime, long-lasting odor removal"], "img": "images/img10.webp", "sizes": [{"s": "20L", "p": 4380, "img": "images/img11.webp"}, {"s": "400ml", "p": 460, "img": "images/img10.webp"}], "on": true}, {"id": "hs", "name": "Foaming Hand Soap", "cat": "home", "tl": "Rich foam, gentle protection.", "ft": ["No chemical additives — antibacterial without drying skin", "Rich mousse rinses easily and lasts longer", "Bulk refills available for offices and public restrooms"], "img": "images/img12.webp", "sizes": [{"s": "280ml", "p": 450, "img": ""}], "on": true}, {"id": "ld", "name": "2 in 1 Laundry Detergent Extra", "cat": "home", "tl": "Clean clothes and a clean washing machine — every wash.", "ft": ["Laundry + drum cleaning in one", "No fluorescent agents or chemical foaming agents", "Strong antibacterial effect — no musty smell", "Gentle on sensitive skin and baby clothes"], "img": "images/img13.webp", "sizes": [{"s": "4L", "p": 3750, "img": "images/img14.webp"}, {"s": "500ml", "p": 700, "img": "images/img13.webp"}], "on": true}, {"id": "sr", "name": "Regular Solar Panel Cleaner", "cat": "solar", "tl": "EcoShield neutral formula that restores panel output.", "ft": ["pH 7.3 neutral — won’t corrode panels, aluminum frames or steel supports", "98% plant-based surfactant, >97% biodegradable", "Leaves a water-repellent layer that slows scale build-up", "Removes dust, oil, bird droppings and grime; dilute 10–20× with water"], "img": "images/img15.webp", "sizes": [{"s": "20L", "p": 16800, "img": "images/img16.webp"}, {"s": "4L", "p": 3760, "img": "images/img17.webp"}, {"s": "500ml", "p": 700, "img": "images/img15.webp"}], "on": true}, {"id": "sp", "name": "Professional Solar Panel Cleaner", "cat": "solar", "tl": "EcoShield professional grade for solar farms and rooftop PV.", "ft": ["pH 7.3 neutral — won’t corrode panels, aluminum frames or steel supports", "98% plant-based surfactant, >97% biodegradable", "Leaves a water-repellent layer that slows scale build-up", "Removes dust, oil, bird droppings and grime; dilute 10–20× with water"], "img": "images/img18.webp", "sizes": [{"s": "20L", "p": 20000, "img": "images/img19.webp"}, {"s": "4L", "p": 5500, "img": "images/img18.webp"}], "on": true}]};

const $ = id => document.getElementById(id);
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pesoF = n => '₱' + n.toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
const peso = n => '₱' + n.toLocaleString('en-PH');
const safeImg = u => /^(data:image\/|https:\/\/|images\/)/.test(u||'') ? u : '';
const LS = {get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};

let D = {cats:[],products:[]}, live = false, pw = '';
let store = '', carts = {clean:[],parfum:[]}, cart = [], filter = 'all'; const sel = {}, osel = {};
const storeOfCat = id => { const c=D.cats.find(x=>x.id===id); return (c&&c.store) || (id==='perfume'?'parfum':'clean'); };
const P = () => D.products.filter(p=>p.on!==false);
const SP = () => P().filter(p=>storeOfCat(p.cat)===store);
const STORE = {clean:{title:'Order cleaning products',label:'NIKI SHOP · WASHWISE cleaning',hash:'cleaning'},parfum:{title:'Choose your scent',label:'NIKI PARFUM',hash:'perfume'}};
const catName = id => (D.cats.find(c=>c.id===id)||{}).name || id;
function findSize(id,size){ const p=D.products.find(x=>x.id===id&&x.on!==false); return p && p.sizes.find(s=>s.s===size); }
const optsOf = p => (p.opts||[]).filter(Boolean);
const lineKey = l => l.id+'|'+l.size+'|'+(l.opt||'');
function defSize(p){ return (p.sizes.find(s=>/^(500ml|400ml|50ml)$/i.test(s.s))||p.sizes[p.sizes.length-1]||{}).s; }

async function api(body){
 const r = await fetch(ENDPOINT,{method:'POST',body:JSON.stringify(body)});
 const j = await r.json(); if(!j.ok) throw new Error(j.error||'error'); return j;
}
async function load(){
 if(ENDPOINT){ try{ const r=await fetch(ENDPOINT+'?a=list'); const j=await r.json(); if(j.ok){ D={cats:j.cats,products:j.products}; live=true; return; } }catch(e){} }
 D = LS.get('niki-data', null) || JSON.parse(JSON.stringify(SEED));
}
function saveLocal(){ if(!live && !LS.set('niki-data',D)) toast('Browser storage is full — please use smaller images'); }

/* ===== shop ===== */
function renderHero(){
 const pics=P().filter(p=>storeOfCat(p.cat)==='clean').map(p=>safeImg(p.img)||safeImg((p.sizes.find(s=>s.img)||{}).img)).filter(Boolean).slice(0,3);
 $('heroPics').innerHTML=$('heroPics2').innerHTML=pics.map(u=>`<div><img src="${esc(u)}" alt=""></div>`).join('');
 const pf=P().find(p=>storeOfCat(p.cat)==='parfum'&&safeImg(p.img)); if(pf) $('doorParfum').src=pf.img; $('doorParfum').style.display=pf?'':'none';
}
function renderFilters(){
 const used=new Set(SP().map(p=>p.cat)); const cats=D.cats.filter(c=>storeOfCat(c.id)===store);
 if(filter!=='all'&&!used.has(filter)) filter='all';
 $('filters').innerHTML=`<button data-f="all" aria-pressed="${filter==='all'}">All products</button>`+
  cats.map(c=>used.has(c.id)?`<button data-f="${esc(c.id)}" aria-pressed="${filter===c.id}">${esc(c.name)}</button>`:`<button disabled>${esc(c.name)} · coming soon</button>`).join('');
}
function renderGrid(){
 $('filters').style.display=D.cats.filter(c=>storeOfCat(c.id)===store).length>1?'':'none';
 const list=SP().filter(p=>filter==='all'||p.cat===filter);
 $('grid').innerHTML = list.length ? list.map(p=>{
  if(!findSize(p.id,sel[p.id])) sel[p.id]=defSize(p);
  if(!optsOf(p).includes(osel[p.id])) osel[p.id]=optsOf(p)[0]||'';
  const z=findSize(p.id,sel[p.id])||{s:'',p:0}; const src=safeImg(z.img)||safeImg(p.img);
  return `<article class="card" data-id="${esc(p.id)}">
   <div class="pic"><span class="tag">${esc(catName(p.cat))}</span>${src?`<img src="${esc(src)}" alt="${esc(p.name)} ${esc(z.s)}" loading="lazy">`:`<div class="noimg">${esc(p.name.slice(0,1))}</div>`}</div>
   <div class="body"><h3>${esc(p.name)}</h3>${p.tl?`<p class="tl">${esc(p.tl)}</p>`:''}
    <div class="sizes" role="group" aria-label="Size">${p.sizes.map(s=>`<button data-size="${esc(s.s)}" aria-pressed="${s.s===z.s}">${esc(s.s)}</button>`).join('')}</div>
    ${optsOf(p).length?`<div class="olab">${esc(p.optName||'Scent')}</div><div class="sizes" role="group" aria-label="${esc(p.optName||'Scent')}">${optsOf(p).map(o=>`<button data-opt="${esc(o)}" aria-pressed="${o===osel[p.id]}">${esc(o)}</button>`).join('')}</div>`:(p.optName?`<p class="note">${esc(p.optName)}s coming soon</p>`:'')}
    ${z.p?`<div class="price">${peso(z.p)} <small>per unit, ex-VAT</small></div>`:`<div class="price soon">Coming soon</div>`}
    ${p.ft&&p.ft.length?`<div class="feat"><b>Key features</b><ul>${p.ft.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></div>`:''}
    <div class="row"><div class="qty"><button data-q="-1" aria-label="Less">−</button><input type="number" min="1" value="1" aria-label="Quantity"><button data-q="1" aria-label="More">+</button></div><button class="add"${z.p?'':' disabled'}>${z.p?'Add to order':'Coming soon'}</button></div>
   </div></article>`;}).join('') : `<div class="empty">No products yet.</div>`;
}
function totals(){ const sub=cart.reduce((a,l)=>a+findSize(l.id,l.size).p*l.qty,0); const vat=Math.round(sub*VAT*100)/100; return {sub,vat,total:sub+vat,count:cart.reduce((a,l)=>a+l.qty,0)}; }
function renderCart(){
 cart=cart.filter(l=>findSize(l.id,l.size)&&findSize(l.id,l.size).p); const t=totals();
 $('items').innerHTML = cart.length ? cart.map((l,i)=>{const p=D.products.find(x=>x.id===l.id),pr=findSize(l.id,l.size).p;return `<div class="line" data-i="${i}">
   <div><b>${esc(p.name)}</b><div class="s">${esc(l.size)}${l.opt?' · '+esc(l.opt):''} · ${peso(pr)} each</div></div><div class="amt">${peso(pr*l.qty)}</div>
   <div class="ctl"><div class="qty"><button data-q="-1" aria-label="Less">−</button><input type="number" min="1" value="${l.qty}" aria-label="Quantity"><button data-q="1" aria-label="More">+</button></div><button class="rm">Remove</button></div></div>`}).join('')
  : `<div class="empty">Your order is empty.<br>Choose a size and tap “Add to order”.</div>`;
 $('tot').innerHTML=`<div><span>Subtotal</span><span>${pesoF(t.sub)}</span></div><div><span>VAT 12%</span><span>${pesoF(t.vat)}</span></div><div class="g"><span>Total</span><span>${pesoF(t.total)}</span></div><div class="note">Shipping quoted separately</div>`;
 $('toCheckout').disabled=!cart.length; $('barCount').textContent=t.count; $('barTotal').textContent=pesoF(t.total);
 carts[store]=cart; LS.set('niki-carts',carts);
}
function renderAll(){ renderHero(); if(store){ renderFilters(); renderGrid(); renderCart(); } }
function add(id,size,qty,opt){ opt=opt||''; const l=cart.find(x=>lineKey(x)===lineKey({id,size,opt})); if(l) l.qty+=qty; else cart.push({id,size,opt,qty}); renderCart(); }

$('grid').addEventListener('click',e=>{
 const card=e.target.closest('.card'); if(!card) return; const id=card.dataset.id;
 const sz=e.target.closest('[data-size]'); if(sz){ sel[id]=sz.dataset.size; renderGrid(); return; }
 const op=e.target.closest('[data-opt]'); if(op){ osel[id]=op.dataset.opt; renderGrid(); return; }
 const q=e.target.closest('[data-q]'); if(q){ const inp=card.querySelector('.qty input'); inp.value=Math.max(1,(parseInt(inp.value)||1)+ +q.dataset.q); return; }
 const a=e.target.closest('.add');
 if(a&&!a.disabled){ add(id,sel[id],Math.max(1,parseInt(card.querySelector('.qty input').value)||1),osel[id]); a.textContent='Added ✓'; a.classList.add('done'); setTimeout(()=>{a.textContent='Add to order';a.classList.remove('done')},1200); }
});
$('filters').addEventListener('click',e=>{ const b=e.target.closest('button[data-f]'); if(!b) return; filter=b.dataset.f; renderFilters(); renderGrid(); });
$('items').addEventListener('click',e=>{
 const line=e.target.closest('.line'); if(!line) return; const i=+line.dataset.i;
 if(e.target.closest('.rm')){ cart.splice(i,1); renderCart(); return; }
 const q=e.target.closest('[data-q]'); if(q){ cart[i].qty=Math.max(1,cart[i].qty+ +q.dataset.q); renderCart(); }
});
$('items').addEventListener('change',e=>{ const line=e.target.closest('.line'); if(!line||e.target.tagName!=='INPUT') return; cart[+line.dataset.i].qty=Math.max(1,parseInt(e.target.value)||1); renderCart(); });
const cartEl=$('cart');
$('bar').addEventListener('click',()=>cartEl.classList.add('open'));
$('closeCart').addEventListener('click',()=>cartEl.classList.remove('open'));
function showForm(on){ $('cartView').style.display=on?'none':'contents'; $('form').style.display=on?'grid':'none'; $('atitle').textContent=on?'Your details':'Your order'; }
$('toCheckout').addEventListener('click',()=>showForm(true));
$('backCart').addEventListener('click',()=>showForm(false));

let lastText='';
$('form').addEventListener('submit',async e=>{
 e.preventDefault();
 const f=Object.fromEntries(new FormData(e.target)); for(const k in f) f[k]=f[k].trim();
 if(!f.name||!f.phone||!f.address){ $('err').textContent='Please fill in contact person, mobile number and delivery address.'; return; }
 if(f.email && !/^\S+@\S+\.\S+$/.test(f.email)){ $('err').textContent='Please check the email address.'; return; }
 $('err').textContent='';
 const d=new Date(), pad=n=>String(n).padStart(2,'0');
 const no=`${store==='parfum'?'NP':'NK'}-${String(d.getFullYear()).slice(2)}${pad(d.getMonth()+1)}${pad(d.getDate())}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;
 const t=totals();
 const lines=cart.map(l=>{const p=D.products.find(x=>x.id===l.id),pr=findSize(l.id,l.size).p;return {product:p.name,size:l.size,option:l.opt||'',qty:l.qty,price:pr,amount:pr*l.qty};});
 lastText=`${STORE[store].label} — ORDER ${no}\nDate: ${d.toLocaleString('en-PH')}\n\n`+(f.company?`Company: ${f.company}\n`:'')+`Contact: ${f.name}\nMobile: ${f.phone}\n`+(f.email?`Email: ${f.email}\n`:'')+`Deliver to: ${f.address}\n`+(f.date?`Preferred date: ${f.date}\n`:'')+(f.notes?`Notes: ${f.notes}\n`:'')+
  `\nITEMS\n`+lines.map(l=>`- ${l.product} ${l.size}${l.option?' ('+l.option+')':''} × ${l.qty} @ ${pesoF(l.price)} = ${pesoF(l.amount)}`).join('\n')+`\n\nSubtotal: ${pesoF(t.sub)}\nVAT 12%: ${pesoF(t.vat)}\nTOTAL: ${pesoF(t.total)}\n(Shipping to be quoted separately)\n\nPAYMENT: GCash / InstaPay QR (${PAY_NAME}). Please write ${no} in the payment note and send your receipt screenshot to ${EMAIL}.`;
 let sent=false;
 if(live){ try{ await api({a:'order',orderNo:no,shop:STORE[store].label,...f,items:lines,subtotal:t.sub,vat:t.vat,total:t.total}); sent=true; }catch(err){} }
 $('ono').textContent=no;
 $('doneT').textContent=sent?'Order received':'Order ready to send';
 $('doneMsg').textContent=sent?'Thank you! We have your order and will contact you to confirm stock, delivery fee and payment.':'Please email or copy this order to us so we can confirm stock, delivery fee and payment.';
 $('summary').textContent=lastText; $('payTotal').textContent=pesoF(t.total); $('payRef').textContent=no;
 $('mail').href=`mailto:${EMAIL}?subject=${encodeURIComponent(STORE[store].label+' Order '+no)}&body=${encodeURIComponent(lastText)}`;
 $('done').classList.add('on'); cartEl.classList.remove('open');
});
$('copy').addEventListener('click',async()=>{ try{ await navigator.clipboard.writeText(lastText); $('copy').textContent='Copied ✓'; }catch(e){ $('copy').textContent='Select the text above to copy'; } });
$('newOrder').addEventListener('click',()=>{ cart=[]; carts[store]=cart; renderCart(); $('form').reset(); showForm(false); $('copy').textContent='Copy order'; $('done').classList.remove('on'); });

/* ===== owner panel 店家管理 ===== */
const A=$('admBody'); let view='login', edit=null, armDel='', busy=false;
function toast(m){ const n=$('admMsg'); if(n) n.textContent=m; }
function openAdm(){ view = pw||!live ? 'list' : 'login'; drawAdm(); $('adm').classList.add('on'); }
$('openAdm').addEventListener('click',openAdm);
$('closeAdm').addEventListener('click',()=>{ $('adm').classList.remove('on'); if(location.hash==='#admin') history.replaceState(null,'',location.pathname); });
const modeNote=()=> live?`<p class="mode">Live mode: products are saved in Google Sheets. Customers see changes right away.</p>`
 :`<p class="mode">Demo mode: no ENDPOINT is set yet, so changes are saved only in this browser and customers cannot see them. Connect Google Apps Script to switch to live mode.</p>`;
function drawAdm(){
 if(view==='login'){ A.innerHTML=`<form id="lg"><label>Admin password<input class="f" type="password" name="pw" autocomplete="current-password" required></label><p class="err" id="admMsg"></p><button class="btn p" type="submit">Sign in</button></form>`; return; }
 if(view==='edit') return drawEdit();
 A.innerHTML = modeNote()+`<div class="btns" style="margin:0"><button class="btn p" data-act="new">+ Add product</button><button class="btn" data-act="cats">Categories</button>${live&&!D.products.length?`<button class="btn" data-act="seed">Import the 7 default products</button>`:''}${!live?`<button class="btn" data-act="export">Copy data (JSON)</button><button class="btn d" data-act="reset">${armDel==='reset'?'Click again to confirm reset':'Reset to default products'}</button>`:''}</div>
 <p class="err" id="admMsg" role="status"></p>
 <div class="plist">${D.products.map((p,i)=>{const src=safeImg(p.img)||safeImg((p.sizes.find(s=>s.img)||{}).img);return `<div class="pr${p.on===false?' off':''}" data-i="${i}">
  ${src?`<img src="${esc(src)}" alt="">`:`<div class="noimg">${esc(p.name.slice(0,1))}</div>`}
  <div><b>${esc(p.name)}</b><div class="meta">${esc(catName(p.cat))} · ${p.sizes.map(s=>esc(s.s)+' '+(s.p?peso(s.p):'coming soon')).join(' / ')}${optsOf(p).length?' · '+esc(p.optName||'Options')+': '+optsOf(p).map(esc).join(', '):''}${p.on===false?' · Hidden':''}</div></div>
  <div class="acts"><button data-act="up" aria-label="Move up">↑</button><button data-act="down" aria-label="Move down">↓</button><button data-act="toggle">${p.on===false?'Show':'Hide'}</button><button data-act="link">Copy link</button><button data-act="edit">Edit</button><button data-act="del" style="color:#c0392b">${armDel===p.id?'Confirm delete':'Delete'}</button></div></div>`}).join('')}</div>
 <div id="catBox"></div>`;
}
function drawCats(){
 $('catBox').innerHTML=`<h3 style="margin-top:10px">Categories</h3><p class="note">Each category belongs to the Cleaning shop or the Perfume shop. Inside a shop, categories become the filter buttons; a category with no products shows “coming soon”.</p>
 <div class="plist">${D.cats.map((c,i)=>`<div class="crow" data-ci="${i}"><input class="f" value="${esc(c.name)}" aria-label="Category name"><select class="f" style="flex:0 1 190px" aria-label="Shop"><option value="clean"${storeOfCat(c.id)==='clean'?' selected':''}>Cleaning shop</option><option value="parfum"${storeOfCat(c.id)==='parfum'?' selected':''}>Perfume shop</option></select><button class="btn d" data-act="cdel">${armDel==='c'+c.id?'Confirm delete':'Delete'}</button></div>`).join('')}</div>
 <div class="crow" style="margin-top:8px"><input class="f" id="newCat" placeholder="New category name, e.g. Perfume"><button class="btn" data-act="cadd">Add category</button></div>
 <button class="btn p" data-act="csave" style="margin-top:10px">Save categories</button>`;
}
async function persist(fn,msg){
 if(busy) return; busy=true; toast('Saving…');
 try{ await fn(); saveLocal(); renderAll(); drawAdm(); toast(msg||'Saved'); }
 catch(e){ toast('Save failed: '+e.message); if(/password/i.test(e.message)){ pw=''; view='login'; drawAdm(); } }
 busy=false;
}
const saveProduct = p => live ? api({a:'save',pw,product:p}).then(j=>{ const i=D.products.findIndex(x=>x.id===p.id); const np=j.product||p; i<0?D.products.push(np):D.products[i]=np; })
 : Promise.resolve().then(()=>{ const i=D.products.findIndex(x=>x.id===p.id); i<0?D.products.push(p):D.products[i]=p; });
const saveOrder = () => live ? api({a:'order_ids',pw,ids:D.products.map(p=>p.id)}) : Promise.resolve();

A.addEventListener('submit',async e=>{
 e.preventDefault();
 if(e.target.id==='lg'){ const v=e.target.pw.value; try{ await api({a:'login',pw:v}); pw=v; view='list'; drawAdm(); }catch(err){ toast('Wrong password or no connection'); } }
 if(e.target.id==='pe') submitEdit(e.target);
});
A.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]'); if(!b) return; const act=b.dataset.act;
 const row=b.closest('.pr'); const i=row?+row.dataset.i:-1; const p=D.products[i];
 if(act!=='del'&&act!=='reset'&&act!=='cdel') armDel='';
 if(act==='new'){ edit={id:'',name:'',cat:(D.cats[0]||{}).id||'',tl:'',ft:[],img:'',sizes:[{s:'',p:0,img:''}],on:true}; view='edit'; drawAdm(); }
 if(act==='edit'){ edit=JSON.parse(JSON.stringify(p)); view='edit'; drawAdm(); }
 if(act==='toggle') persist(()=>saveProduct({...p,on:p.on===false}), p.on===false?'Product is now visible':'Product is now hidden');
 if(act==='up'||act==='down'){ const j=act==='up'?i-1:i+1; if(j<0||j>=D.products.length) return; [D.products[i],D.products[j]]=[D.products[j],D.products[i]]; persist(saveOrder,'Order updated'); }
 if(act==='del'){ if(armDel!==p.id){ armDel=p.id; drawAdm(); return; } armDel=''; persist(()=> (live?api({a:'del',pw,id:p.id}):Promise.resolve()).then(()=>{D.products.splice(i,1)}),'Deleted'); }
 if(act==='link'){ const u=location.href.split('#')[0]+'#add-'+p.id+'-'+String(p.sizes[0].s).toLowerCase().replace(/[^0-9a-z]/g,''); navigator.clipboard.writeText(u).then(()=>toast('Copied: '+u),()=>toast(u)); }
 if(act==='cats'){ drawCats(); }
 if(act==='cadd'){ const n=$('newCat').value.trim(); if(!n) return; D.cats.push({id:'c'+Date.now().toString(36),name:n,store:'clean'}); drawCats(); toast('Remember to click “Save categories”'); }
 if(act==='cdel'){ const ci=+b.closest('.crow').dataset.ci, c=D.cats[ci]; if(D.products.some(x=>x.cat===c.id)){ toast('This category still has products — move them to another category first'); return; } if(armDel!=='c'+c.id){ armDel='c'+c.id; drawCats(); return; } armDel=''; D.cats.splice(ci,1); drawCats(); toast('Remember to click “Save categories”'); }
 if(act==='csave'){ A.querySelectorAll('.crow[data-ci]').forEach(r=>{ const n=r.querySelector('input').value.trim(), c=D.cats[+r.dataset.ci]; if(n) c.name=n; c.store=r.querySelector('select').value; }); persist(()=> live?api({a:'cats',pw,cats:D.cats}):Promise.resolve(),'Categories saved'); }
 if(act==='export'){ navigator.clipboard.writeText(JSON.stringify(D)).then(()=>toast('All data copied'),()=>toast('Could not copy')); }
 if(act==='reset'){ if(armDel!=='reset'){ armDel='reset'; drawAdm(); return; } armDel=''; D=JSON.parse(JSON.stringify(SEED)); saveLocal(); renderAll(); drawAdm(); toast('Reset done'); }
 if(act==='seed') persist(async()=>{ await api({a:'cats',pw,cats:SEED.cats}); D.cats=SEED.cats; for(const sp of SEED.products){ toast('Importing '+sp.name+'…'); await saveProduct(JSON.parse(JSON.stringify(sp))); } },'Default products imported');
 /* editor */
 if(act==='addsize'){ readEdit(); edit.sizes.push({s:'',p:0,img:''}); drawEdit(); }
 if(act==='rmsize'){ readEdit(); edit.sizes.splice(+b.closest('.srow').dataset.si,1); if(!edit.sizes.length) edit.sizes.push({s:'',p:0,img:''}); drawEdit(); }
 if(act==='cancel'){ view='list'; edit=null; drawAdm(); }
});
function drawEdit(){
 const e=edit;
 A.innerHTML=`<form id="pe" novalidate>
  <h3>${e.id?'Edit product':'Add product'}</h3>
  <label><span>Product name <i>*</i></span><input class="f" name="name" value="${esc(e.name)}" placeholder="e.g. Rose Eau de Parfum"></label>
  <label>Category<select name="cat">${D.cats.map(c=>`<option value="${esc(c.id)}"${c.id===e.cat?' selected':''}>${esc(c.name)} (${storeOfCat(c.id)==='parfum'?'Perfume shop':'Cleaning shop'})</option>`).join('')}</select></label>
  <label>Short description (one line)<input class="f" name="tl" value="${esc(e.tl)}"></label>
  <div class="crow"><label style="flex:1;min-width:140px">Option name<input class="f" name="optName" value="${esc(e.optName||'')}" placeholder="e.g. Scent"></label>
   <label style="flex:2;min-width:200px">Choices (one per line)<textarea name="opts" rows="3" placeholder="e.g. Rose Oud&#10;Vanilla Musk">${esc((e.opts||[]).join('\n'))}</textarea></label></div>
  <p class="note" style="margin-top:-6px">Customers pick one choice (for example a scent). Leave empty if the product has no options. A size with price 0 shows as “Coming soon”.</p>
  <label>Key features (one per line)<textarea name="ft" rows="4">${esc((e.ft||[]).join('\n'))}</textarea></label>
  <div><b style="font-size:14px">Main image (shown when a size has no image of its own)</b><div class="mainimg" style="margin-top:6px">${safeImg(e.img)?`<img src="${esc(e.img)}" alt="">`:''}<label class="up">Upload main image<input type="file" accept="image/*" data-img="main"></label></div></div>
  <div><b style="font-size:14px">Sizes and prices (₱, ex-VAT)<i style="color:var(--rose)">*</i></b>
   <div class="plist" style="margin-top:6px">${e.sizes.map((s,si)=>`<div class="srow" data-si="${si}"><input class="f" name="s" value="${esc(s.s)}" placeholder="Size, e.g. 50ml" aria-label="Size"><input class="f" name="p" type="number" min="0" step="0.01" value="${s.p||''}" placeholder="Price" aria-label="Price"><label class="up">${safeImg(s.img)?`<img src="${esc(s.img)}" alt="">`:'Image'}<input type="file" accept="image/*" data-img="${si}"></label><button type="button" class="btn d" data-act="rmsize" aria-label="Remove size">✕</button></div>`).join('')}</div>
   <button type="button" class="btn" data-act="addsize" style="margin-top:8px">+ Add size</button></div>
  <label class="ck"><input type="checkbox" name="on"${e.on!==false?' checked':''}>Visible in shop</label>
  <p class="err" id="admMsg" role="status"></p>
  <div class="btns" style="margin:0"><button class="btn p" type="submit">Save product</button><button type="button" class="btn" data-act="cancel">Cancel</button></div>
 </form>`;
}
function readEdit(){
 const f=$('pe'); if(!f) return;
 edit.name=f.name.value.trim(); edit.cat=f.cat.value; edit.tl=f.tl.value.trim();
 edit.ft=f.ft.value.split('\n').map(x=>x.trim()).filter(Boolean); edit.on=f.on.checked;
 edit.optName=f.optName.value.trim(); edit.opts=f.opts.value.split('\n').map(x=>x.trim()).filter(Boolean);
 f.querySelectorAll('.srow').forEach(r=>{ const s=edit.sizes[+r.dataset.si]; s.s=r.querySelector('[name=s]').value.trim(); s.p=Math.max(0,parseFloat(r.querySelector('[name=p]').value)||0); });
}
function submitEdit(){
 readEdit(); const e=edit;
 e.sizes=e.sizes.filter(s=>s.s);
 if(!e.name){ toast('Please enter a product name'); return; }
 if(!e.sizes.length){ e.sizes.push({s:'',p:0,img:''}); drawEdit(); toast('Add at least one size'); return; }
 if(new Set(e.sizes.map(s=>s.s.toLowerCase())).size!==e.sizes.length){ toast('Size names must be different'); return; }
 if(!e.id){ let base=e.name.toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,10)||'p', id=base, n=2; while(D.products.some(x=>x.id===id)) id=base+n++; e.id=id; }
 const p=JSON.parse(JSON.stringify(e));
 persist(()=>saveProduct(p).then(()=>{ view='list'; edit=null; }),'Product saved — the shop is updated');
}
A.addEventListener('change',async e=>{
 const inp=e.target.closest('input[type=file][data-img]'); if(!inp||!inp.files[0]) return;
 readEdit(); toast('Processing image…');
 try{ const url=await shrink(inp.files[0]); if(inp.dataset.img==='main') edit.img=url; else edit.sizes[+inp.dataset.img].img=url; drawEdit(); toast('Image added — click “Save product” to keep it'); }
 catch(err){ toast('Could not read this file — please use JPG or PNG'); }
});
/* 壓縮圖片：最長邊 700px，確保存得進試算表儲存格（< 45,000 字元） */
function shrink(file){
 return new Promise((res,rej)=>{ const img=new Image(); img.onload=()=>{ let side=700, q=.82, out='';
  for(let k=0;k<8;k++){ const r=Math.min(1,side/Math.max(img.width,img.height)); const c=document.createElement('canvas'); c.width=Math.round(img.width*r); c.height=Math.round(img.height*r);
   const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(img,0,0,c.width,c.height);
   out=c.toDataURL('image/webp',q); if(!out.startsWith('data:image/webp')) out=c.toDataURL('image/jpeg',q);
   if(out.length<45000) break; side=Math.round(side*.82); q=Math.max(.55,q-.06); }
  URL.revokeObjectURL(img.src); res(out); }; img.onerror=rej; img.src=URL.createObjectURL(file); });
}

/* QR deep link: #add-fc-4l adds Floor Cleaner 4L ; #admin opens owner panel */
function go(st,scroll){
 if(st!==store){ if(store) carts[store]=cart; store=st; cart=(carts[st]||[]).slice(); filter='all'; showForm(false); cartEl.classList.remove('open'); }
 document.body.classList.toggle('parfum',st==='parfum');
 $('homeView').style.display=st?'none':'';
 $('cleanHero').style.display=st==='clean'?'block':'none'; $('parfumHero').style.display=st==='parfum'?'block':'none';
 $('shop').style.display=st?'block':'none'; $('awards').style.display=st==='clean'?'block':'none';
 $('bar').style.display=st?'':'none';
 if(st){ $('shopTitle').textContent=STORE[st].title; renderFilters(); renderGrid(); renderCart(); }
 if(scroll!==false) scrollTo(0,0);
}
document.addEventListener('click',e=>{ if(e.target.closest('[data-home]')) location.hash='home'; });
$('exploreLink').addEventListener('click',e=>{ e.preventDefault(); $('shop').scrollIntoView(); });
function fromHash(){
 const h=location.hash;
 if(h==='#admin'){ openAdm(); return; }
 if(h==='#cleaning'){ go('clean'); return; } if(h==='#perfume'){ go('parfum'); return; }
 if(h===''||h==='#home'){ go(''); return; }
 const m=location.hash.match(/^#add-([a-z0-9]+)-([0-9a-z]+)$/i); if(!m) return;
 const p=P().find(x=>x.id===m[1]); const s=p&&p.sizes.find(z=>z.s.toLowerCase().replace(/[^0-9a-z]/g,'')===m[2].toLowerCase());
 if(s&&s.p){ go(storeOfCat(p.cat),false); add(p.id,s.s,1,optsOf(p)[0]); sel[p.id]=s.s; renderGrid(); cartEl.classList.add('open'); $('shop').scrollIntoView(); }
}
$('payQr').addEventListener('click',()=>$('payQr').parentNode.classList.toggle('big'));
$('payQr').src=PAY_QR; $('payQr').alt='GCash and InstaPay QR code for '+PAY_NAME;
load().then(()=>{ const c=LS.get('niki-carts',null); if(c&&Array.isArray(c.clean)&&Array.isArray(c.parfum)) carts=c; renderHero(); fromHash(); });
addEventListener('hashchange',fromHash);
}
