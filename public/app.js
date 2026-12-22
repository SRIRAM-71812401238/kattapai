import {products} from './catalog.js';
const $=id=>document.getElementById(id);
const money=n=>'₹'+n.toLocaleString('en-IN');
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
function image(p){const img=make('img');img.src=p.image;img.alt=p.name;img.loading='lazy';img.addEventListener('error',()=>{const f=make('div','fallback',p.name);img.replaceWith(f)},{once:true});return img}
let category='All',cart=[];
try{const saved=JSON.parse(localStorage.getItem('kattapai-cart')||'[]');cart=saved.filter(i=>products.some(p=>p.id===i.id&&p.sizes.includes(i.size))&&Number.isInteger(i.qty)&&i.qty>0&&i.qty<=20)}catch{}
let selected=null,history=[],busy=false,photo=null,preparing=false,photoGeneration=0;
function show(id){document.querySelectorAll('dialog[open]').forEach(d=>d.close());$(id).showModal()}
function toast(message){$('toast').textContent=message;$('toast').style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').style.display='none',2200)}
function render(){let list=products.filter(p=>(category==='All'||p.category===category)&&[p.name,p.category,p.color,p.tag,p.description].join(' ').toLowerCase().includes($('search').value.trim().toLowerCase()));
if($('sort').value==='low')list.sort((a,b)=>a.price-b.price);if($('sort').value==='high')list.sort((a,b)=>b.price-a.price);
$('results').textContent=list.length+' pieces';$('empty').hidden=list.length>0;$('grid').replaceChildren();
for(const p of list){const card=make('article','product'),photo=make('button','product-image');photo.setAttribute('aria-label','View '+p.name);photo.append(image(p),make('span','quick-add','+'));photo.onclick=()=>detail(p);const meta=make('div','product-meta'),name=make('button','',p.name);name.onclick=()=>detail(p);meta.append(name,make('strong','',money(p.price)));card.append(photo,meta,make('p','',p.color+' · '+p.category));$('grid').append(card)}
}
function filter(c){category=c;document.querySelectorAll('[data-category]').forEach(b=>{const active=b.dataset.category===c;b.classList.toggle(b.closest('nav')?'nav-active':'selected',active);b.setAttribute('aria-pressed',String(active))});render()}
document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{filter(b.dataset.category);if(b.closest('nav'))$('collection').scrollIntoView()});
$('search').oninput=render;$('sort').onchange=render;
function detail(p){selected=null;const modal=$('product-modal');modal.replaceChildren();const pic=make('div','detail-image');pic.append(image(p));const panel=make('div','detail'),close=make('button','close','×');close.setAttribute('aria-label','Close product');close.onclick=()=>modal.close();panel.append(close,make('p','eyebrow',p.category.toUpperCase()),make('h2','',p.name),make('strong','',money(p.price)),make('p','',p.description),make('p','', 'Color: '+p.color),make('strong','','Select size'));const sizes=make('div','sizes'),add=make('button','primary full','Add to bag');add.disabled=true;for(const s of p.sizes){const b=make('button','',s);b.setAttribute('aria-pressed','false');b.onclick=()=>{selected=s;sizes.querySelectorAll('button').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});add.disabled=false};sizes.append(b)}add.onclick=()=>{if(!selected)return;let item=cart.find(i=>i.id===p.id&&i.size===selected);if(item){if(item.qty>=20){toast('Maximum 20 per item');return}item.qty++}else cart.push({id:p.id,size:selected,qty:1});updateCart();modal.close();toast(p.name+' added to bag')};panel.append(sizes,add);modal.append(pic,panel);show('product-modal')}
function updateCart(){try{localStorage.setItem('kattapai-cart',JSON.stringify(cart))}catch{}$('count').textContent=cart.reduce((a,b)=>a+b.qty,0);$('cart-items').replaceChildren();let total=0;for(const item of cart){const p=products.find(x=>x.id===item.id);total+=p.price*item.qty;const row=make('div','cart-row'),info=make('div'),qty=make('div','qty');const minus=make('button','','−'),plus=make('button','','+');minus.setAttribute('aria-label','Decrease '+p.name+' quantity');plus.setAttribute('aria-label','Increase '+p.name+' quantity');minus.onclick=()=>{item.qty--;cart=cart.filter(i=>i.qty>0);updateCart()};plus.onclick=()=>{if(item.qty<20)item.qty++;updateCart()};qty.append(minus,make('span','',String(item.qty)),plus);const remove=make('button','remove','Remove');remove.onclick=()=>{cart=cart.filter(i=>i!==item);updateCart()};info.append(make('h3','',p.name),make('p','',p.color+' · '+item.size),qty,remove);row.append(image(p),info,make('strong','',money(p.price*item.qty)));$('cart-items').append(row)}if(!cart.length)$('cart-items').append(make('p','','Your bag is empty. Explore the collection to find your favorites.'));$('subtotal').textContent=money(total);$('checkout').disabled=!cart.length;$('checkout-status').textContent=''}
$('cart-open').onclick=()=>show('cart-modal');$('checkout').onclick=()=>{$('checkout-status').textContent='Demo only: checkout is not connected to payment or order processing.'};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
for(const id of ['ai-open','hero-ai','banner-ai'])$(id).onclick=()=>show('ai-modal');
function message(text,role){const e=make('div','message '+role,text);$('messages').append(e);$('messages').scrollTop=$('messages').scrollHeight;return e}
message('Hi! I’m your KATTAPAI AI stylist. Upload a photo for personalized styling, or tell me your occasion, preferred style, size or budget. I’ll suggest pieces from our collection.','assistant');
function recs(ids){for(const id of ids){const p=products.find(x=>x.id===id);if(!p)continue;const b=make('button','rec');const text=make('div');text.append(make('strong','',p.name),make('small','',money(p.price)+' · View product'));b.append(image(p),text);b.onclick=()=>detail(p);$('messages').append(b)}$('messages').scrollTop=$('messages').scrollHeight}

function clearPhoto(){
  photoGeneration++;preparing=false;photo=null;
  $('photo-input').value='';$('photo-thumb').removeAttribute('src');$('photo-preview').hidden=true;$('photo-consent-row').hidden=true;$('photo-consent').checked=false;$('photo-status').textContent='';syncControls();
}
function syncControls(){
  $('photo-select').disabled=busy||preparing;
  $('photo-remove').disabled=busy;
  $('photo-consent').disabled=busy;
  $('chat-input').disabled=busy;
  $('chat-form').querySelector('button').disabled=busy||preparing||(!!photo&&!$('photo-consent').checked);
  $('suggestions').querySelectorAll('button').forEach(b=>b.disabled=busy||preparing||(!!photo&&!$('photo-consent').checked));
}
$('photo-select').onclick=()=>$('photo-input').click();
$('photo-remove').onclick=clearPhoto;
$('photo-consent').onchange=syncControls;
$('photo-input').onchange=async()=>{
  const file=$('photo-input').files[0];if(!file)return;
  clearPhoto();const generation=photoGeneration;
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10_000_000){$('photo-status').textContent='Choose a JPG, PNG or WebP image under 10 MB.';return}
  preparing=true;syncControls();$('photo-status').textContent='Preparing photo…';
  let url;
  try {
    url=URL.createObjectURL(file);
    const img=new Image();img.src=url;await img.decode();
    if(img.naturalWidth*img.naturalHeight>50_000_000)throw Error('Image is too large. Choose a smaller photo.');
    const scale=Math.min(1,1440/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
    let encoded=canvas.toDataURL('image/jpeg',0.82);
    if(encoded.length>2_350_000)encoded=canvas.toDataURL('image/jpeg',0.58);
    if(encoded.length>2_350_000||!encoded.startsWith('data:image/jpeg;base64,'))throw Error('Photo could not be compressed. Try a smaller image.');
    if(generation!==photoGeneration)return;
    photo=encoded;$('photo-thumb').src=encoded;$('photo-preview').hidden=false;$('photo-consent-row').hidden=false;$('photo-status').textContent='Photo stays on this page until you send it.';
  } catch(e){if(generation===photoGeneration)$('photo-status').textContent=e.message||'Unable to open image.'}
  finally{if(url)URL.revokeObjectURL(url);if(generation===photoGeneration){preparing=false;syncControls()}}
};
$('ai-modal').addEventListener('close',()=>{if(!busy)clearPhoto()});
async function send(text){
  if(busy||preparing||(!text.trim()&&!photo))return;
  if(photo&&!$('photo-consent').checked){$('photo-status').textContent='Please consent before sending the photo.';return}
  const attached=photo;const question=text.trim()||'Suggest an outfit based on the visible style in my photo. Ask me for budget, size and preferences if needed.';
  busy=true;syncControls();const input=$('chat-input');input.value='';
  message(attached?question+' (Photo attached)':question,'user');const waiting=message(attached?'Analyzing your photo and matching styles…':'Finding your style…','assistant');
  try{
    const payload={messages:[...history,{role:'user',content:question}].slice(-9)};
    if(attached){payload.photo=attached;payload.photoConsent=true}
    const response=await fetch('/api/stylist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    const data=await response.json();if(!response.ok)throw new Error(data.error||'The stylist is unavailable. Try again.');
    waiting.textContent=data.reply;history.push({role:'user',content:question},{role:'assistant',content:data.reply});history=history.slice(-8);recs(data.productIds||[]);
  } catch(error){waiting.textContent=error.message==='Failed to fetch'?'Could not connect to the stylist. Please try again.':error.message;input.value=text}
  finally{busy=false;clearPhoto();syncControls();if($('ai-modal').open)input.focus()}
}
$('chat-form').onsubmit=e=>{e.preventDefault();send($('chat-input').value.trim())};$('suggestions').querySelectorAll('button').forEach(b=>b.onclick=()=>send(b.textContent));
render();updateCart();syncControls();
