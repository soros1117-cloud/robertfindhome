'use strict';
const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q)),val=id=>$(id).value.trim();
if(location.protocol==='file:'){
 all('a[href^="./"]').forEach(a=>{a.setAttribute('href','index.html'+a.getAttribute('href').slice(2))});
}
function menu(on){$('menu').setAttribute('aria-expanded',String(on));$('nav').classList.toggle('open',on)}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu')) menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){menu(false);$('menu').focus()}});
all('[data-copy]').forEach(b=>b.onclick=async()=>{
 const key=b.dataset.copy, field=$(key), status=b.parentElement.querySelector('.status');
 const s=key==='url'?document.querySelector('[rel=canonical]').href:field.value??field.innerText;
 if(!s.trim()){status.textContent='請先填寫訊息。';return}
 try{await navigator.clipboard.writeText(s);status.textContent=key==='url'?'連結已複製':'已複製，可貼到 LINE。'}
 catch{if(field?.select){field.focus();field.select()}else if(field){const r=document.createRange();r.selectNodeContents(field);getSelection().removeAllRanges();getSelection().addRange(r)}status.textContent=key==='url'?'請複製連結：'+s:'已選取內容，請長按或按 Ctrl/Cmd+C 複製。'}
});
if($('cat')){
 const filter=()=>{let n=0;all('[data-cat]').forEach(a=>{a.hidden=(val('cat')&&val('cat')!==a.dataset.cat)||!a.textContent.includes(val('find'));if(!a.hidden)n++});$('count').textContent=n?'共 '+n+' 篇':'找不到符合的文章，請換個字或選擇所有主題。'};
 $('cat').onchange=$('find').oninput=filter;filter()
}
if($('rooms')){
 const fields=all('.filters select,.filters input');
 function filter(){let n=0;const r=$('rooms').selectedIndex,p=$('priceFilter').selectedIndex,y=$('ageFilter').selectedIndex;
 all('.sale').forEach(a=>{const d=a.dataset;
 a.hidden=!d.name.includes(val('find'))||(r>0&&+d.rooms!==r+1)||(p>0&&p!==(d.price<1000?1:d.price<=1500?2:3))||(y>0&&y!==(d.age<3?1:d.age<10?2:3));if(!a.hidden)n++});
 $('count').textContent=n?'顯示 '+n+' 筆，共 8 筆':'本期無符合條件的揭露。請放寬篩選或重設。'}
 fields.forEach(el=>el.oninput=filter);$('clear').onclick=()=>{fields.forEach(el=>el.tagName==='SELECT'?el.selectedIndex=0:el.value='');filter()};filter()
}
if($('buyer')){
 const params=new URLSearchParams(location.search);
 if(params.get('community')==='yuemeiguan') $('community').value='八德閱美館';
 if(Number(params.get('price'))>=1&&Number(params.get('price'))<=100000)$('price').value=String(Number(params.get('price')));
 const area=j=>{all('[data-area]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===j));$('area'+i).hidden=i!==j})};
 all('[data-area]').forEach((b,i)=>b.onclick=()=>area(i));area(0);
 all('[data-choose]').forEach(b=>b.onclick=()=>{$('region').value=b.dataset.choose;$('buyerResult').hidden=true});
 const money=n=>Math.round(n).toLocaleString('zh-TW'),wan=n=>(n/10000).toLocaleString('zh-TW',{maximumFractionDigits:2});
 const factor=(r,m)=>r===0?1/m:(r/1200)/(1-Math.pow(1+r/1200,-m));
 const calc=()=>{
 const valid=all('#numbers input').every(e=>e.validity.valid);
 document.querySelector('[data-copy="calced"]').disabled=!valid;
 if(!valid){$('calced').textContent='請填妥數字，成數 0–100%，利率 0–25%，年限 1–50 年，費用與月付不可為負。';return}
 const [price,ratio,r,y,extra,limit]=all('#numbers input').map(e=>+e.value);
 const principal=price*ratio*100, down=price*10000-principal, m=y*12, amount=principal*factor(r,m),diff=amount-limit;
 const result=[['貸款本金',wan(principal)+' 萬'],['頭期款',wan(down)+' 萬'],['含預留費用的現金需求',wan(down+extra*10000)+' 萬'],['全期利息約',wan(Math.max(0,amount*m-principal))+' 萬'],['若利率增加 1 個百分點',money(principal*factor(r+1,m))+' 元／月']];
 if(ratio>0 && limit>0){
  const ceiling=limit/factor(r,m);
  result.push(['依希望月付反推總價約',wan(ceiling*100/ratio)+' 萬'],['該總價需自備約（含預留）',wan(ceiling*(100-ratio)/ratio+extra*10000)+' 萬'])
 }
 $('calced').innerHTML='<small>總價 '+price+' 萬 ・ 貸款 '+ratio+'% ・ 年息 '+r+'% ・ '+y+' 年</small><h3>每月房貸約</h3><strong>'+money(amount)+'</strong> 元<p>'+(Math.round(diff)===0?'剛好符合':diff>0?'高於':'低於')+'希望月付 '+money(limit)+' 元'+(Math.round(diff)===0?'':'，差額 '+money(Math.abs(diff))+' 元')+'</p>'+result.map(([k,v])=>'<div class="metric"><span>'+k+'</span> <b>'+v+'</b></div>').join('')+'<small>固定利率本息平均攤還，沿用上方成數與年限，實際貸款以銀行審核為準。</small>';
 };
 $('numbers').oninput=calc;calc();
 ['buyer','seller'].forEach(w=>{
 const form=$(w),res=$(w+'Result');
 form.oninput=()=>{res.hidden=true;$('community').setCustomValidity('')};
 form.onsubmit=e=>{e.preventDefault();if(w==='seller'&&!val('community')){$('community').setCustomValidity('請填社區或路段');$('community').reportValidity();return}
 const items=all('#'+w+' select,#'+w+' input:not([type=checkbox])').map(el=>el.parentElement.firstChild.textContent+'：'+el.value.trim());
 if(w==='buyer')items.push('特別在意：'+(all('.checks :checked').map(el=>el.value).join('、')||'想再討論'));
 $(w+'Text').value=(w==='buyer'?'阿樹你好，想請你協助找房。':'阿樹你好，想了解附近的成交與出售條件。')+'\n'+items.join('\n');
 res.hidden=false;res.querySelector('.status').textContent='';$(w+'Text').focus({preventScroll:true});res.scrollIntoView({block:'nearest'})}
 });
 const bar=document.querySelector('.mobilebar');
 const updateBar=()=>{bar.hidden=document.querySelector('.pathbar').getBoundingClientRect().bottom>72};
 window.addEventListener('scroll',updateBar,{passive:true});window.addEventListener('resize',updateBar);updateBar();
}

;(() => {
  const footer = document.querySelector('footer');
  if (!footer || !location.pathname.startsWith('/robertfindhome/')) return;
  const key = 'robertfindhome.analytics.v2';
  let enabled = false;
  try { enabled = localStorage.getItem(key) === 'yes'; } catch {}
  const panel = document.createElement('aside');
  panel.style.cssText = 'padding:16px;background:#f5f3ee;color:#203543;font:15px/1.6 sans-serif;text-align:center';
  panel.innerHTML = '<strong>網站使用分析</strong>　同意後，Google Analytics 會統計瀏覽頁面及 LINE、電話點擊，Microsoft Clarity 會使用 Cookie 並記錄點擊、捲動與頁面互動，供阿樹查看熱區與操作回放、改善網站。可隨時在頁尾變更選擇，拒絕不影響使用。<a style="color:inherit;text-decoration:underline" href="https://privacy.microsoft.com/zh-tw/privacystatement" target="_blank" rel="noopener">微軟隱私權聲明</a>　<a href="https://policies.google.com/privacy?hl=zh-TW" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">Google 隱私權政策</a><br><button type="button">同意分析</button><button type="button">拒絕分析</button><span role="status"></span>';
  footer.before(panel);
  const [yes,no] = panel.querySelectorAll('button');
  const status = panel.querySelector('span');
  for (const b of [yes,no]) b.style.cssText='margin:6px;padding:8px 14px;color:#203543;background:white;border:1px solid;border-radius:6px;cursor:pointer';
  status.textContent = enabled ? '已同意' : '分析已關閉';
  yes.disabled = enabled;
  function start() {
    document.querySelectorAll('#calculator,#needs,#owner,form,textarea').forEach(el=>el.setAttribute('data-clarity-mask','true'));
    const id = 'G-BK1WDH2QLL';
    window.dataLayer = window.dataLayer || [];
    function tag(){ window.dataLayer.push(arguments); }
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('js',new Date());
    tag('config',id,{page_location:location.origin+location.pathname,page_referrer:'',allow_google_signals:false});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id='+id;
    document.head.appendChild(script);
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      if (link.protocol === 'tel:') tag('event','phone_click');
      else if (['line.me','lin.ee'].includes(link.hostname)) tag('event','line_click');
    });
    (function(c,l,a,r,i,t,y){
      c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
      t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "zvk5pxkp68");
    window.clarity('consentv2',{analytics_Storage:'granted',ad_Storage:'denied'});
  }
  yes.onclick = () => {
    if (enabled) return;
    try { localStorage.setItem(key,'yes'); } catch {}
    enabled = yes.disabled = true;
    status.textContent = '已同意';
    start();
  };
  no.onclick = () => {
    try { localStorage.removeItem(key); } catch {}
    status.textContent = '已拒絕';
    if (enabled) {
      window['ga-disable-G-BK1WDH2QLL'] = true;
      window.clarity('consentv2',{analytics_Storage:'denied',ad_Storage:'denied'});
      location.reload();
    }
  };
  if (enabled) start();
})();
