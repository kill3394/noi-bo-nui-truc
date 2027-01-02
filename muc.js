// hai mục Chưa check xong / Tem đúng với nhiều tem: bấm đúng ở giữa danh sách thì tem kế tiếp vào đúng chỗ, không nhảy trang
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});let sai=0;const ok=(c,m)=>{console.log(c?'  ok':'  SAI',m);if(!c)sai++};
 const N=Date.now(),H=36e5,d=new Date(),ng=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2),K=['Kho','Quầy'];
 const items=[...Array(8)].map((_,i)=>({key:K[i%2]+'|M'+i,area:K[i%2],name:'M'+i,hsd:'9 ngày',qty:'1',note:'',store:'Lạnh'})),tags=items.map((t,i)=>({id:'t'+i,key:t.key,start:N-H,exp:N+9*24*H,store:'Lạnh'}));
 const anh=items.map((t,i)=>({u:'u'+i+'00000000000',ng,g:'10:00',n:'',m:'t'+i,t:t.name,k:t.area,c:i===1?'Khớp':i===2?'Sai':'Chưa chắc',d:'{}'}));
 const viec=items.map((t,i)=>({m:'t'+i,key:t.key,t:t.name,k:t.area,l:N-H+i,st:N-H,ex:N+9*24*H,bq:'Lạnh',s:'Đang dùng',cu:0}));
 for(const vp of[{width:390,height:844},{width:1280,height:800}]){const p=await b.newPage({viewport:vp}),er=[];p.on('pageerror',e=>er.push(e.message));
  await p.exposeFunction('__goi',(f,a)=>{a=JSON.parse(a);if(f==='getData')return{v:'1',items,tags,checks:{},none:{},log:[]};if(f==='ping')return{v:'1',n:1};if(f==='anhNgay')return{ngay:ng,anh,viec,het:[]};if(f==='anhChot')return{u:a[0],c:a[1]?'Đúng':'Sai',d:'{}'};return{}});
  await p.addInitScript(()=>{const mk=(o,n)=>new Proxy({},{get:(t,k)=>k==='withSuccessHandler'?f=>mk(f,n):k==='withFailureHandler'?f=>mk(o,f):(...a)=>{window.__goi(k,JSON.stringify(a)).then(r=>o&&o(r))}});window.google={script:{run:mk()}}});
  await p.route('**/*',r=>r.request().url()==='http://x.test/'?r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync('/root/w/hsd-moi.html','utf8')}):r.abort());
  await p.goto('http://x.test/');await p.waitForTimeout(800);await p.click('[data-view=bc]');await p.waitForTimeout(900);
  const bar=(await p.innerText('.muc')).replace(/\s+/g,' ');ok(/Chưa check xong \(7\) ✓ Tem đúng \(1\) Chưa có ảnh \(0\) Tất cả \(8\)/.test(bar),bar);
  const ten=()=>p.evaluate(()=>[...document.querySelectorAll('.the')].map(e=>e.querySelector('[data-ma]').dataset.ma)),L=await ten(),x=L[3],sau=L[4];
  const top=m=>p.evaluate(m=>{const e=[...document.querySelectorAll('.the')].find(e=>e.querySelector('[data-ma]').dataset.ma===m);return e?Math.round(e.getBoundingClientRect().top):null},m);
  await p.evaluate(m=>{const e=[...document.querySelectorAll('.the')].find(e=>e.querySelector('[data-ma]').dataset.ma===m);scrollBy(0,e.getBoundingClientRect().top-60)},x);await p.waitForTimeout(200);const y=await top(x);
  await p.evaluate(m=>{[...document.querySelectorAll('.the')].find(e=>e.querySelector('[data-ma]').dataset.ma===m).querySelector('[data-chot="1"]').click()},x);await p.waitForTimeout(700);
  ok(await top(x)===y&&await p.locator('.dau').count()===1,'bấm Tem đúng: dấu ĐẠT hiện tại chỗ');await p.waitForTimeout(1500);
  ok(!(await ten()).includes(x)&&Math.abs(await top(sau)-y)<=2,'rồi rời đi, tem kế tiếp vào đúng chỗ đó: '+y+' -> '+await top(sau));
  await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:'/tmp/muc-'+vp.width+'.png'});await p.click('[data-anh=loc][data-v=dung]');ok((await ten()).sort().join()===['t1',x].sort().join(),'mục Tem đúng có đủ 2 tem');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/mud-'+vp.width+'.png'});
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'không tràn ngang');ok(!er.length,'không lỗi js '+er);await p.close()}
 await b.close();console.log(sai?'SAI':'ĐẠT')})();
