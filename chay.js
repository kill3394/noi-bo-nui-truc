const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),gia=require('./gia.js');
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});
 const src=await b.newPage();await src.setContent('<canvas id=c width=3000 height=2250>');
 const png=await src.evaluate(()=>{const c=document.getElementById('c'),x=c.getContext('2d');for(let i=0;i<4000;i++){x.fillStyle=`hsl(${Math.random()*60+10} 60% ${Math.random()*80}%)`;x.fillRect(Math.random()*3000,Math.random()*2250,200,150)}x.fillStyle='#fff';x.fillRect(900,800,1200,600);x.fillStyle='#000';x.font='160px sans-serif';x.fillText('TEM HSD',1100,1150);return c.toDataURL('image/jpeg',.9).split(',')[1]});
 fs.writeFileSync('/tmp/a.jpg',Buffer.from(png,'base64'));
 const id=(m,i)=>(Date.now()-m*6e4).toString(36)+'abcde'+i;const now=Date.now();
 let loi=0;const ok=(c,m)=>{console.log(c?'  ok':'  SAI',m);if(!c)loi++};
 const mk=async(app,server,vp,hash='')=>{
  const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html; charset=utf-8');r.end(fs.readFileSync('/root/w/'+app+'-moi.html'))}).listen(0);
  const c=await b.newContext({viewport:vp,hasTouch:true,deviceScaleFactor:1});const p=await c.newPage();p.setDefaultTimeout(8000);p.errs=[];
  p.on('pageerror',e=>p.errs.push(e.message));
  await p.route('**/fonts.g*/**',r=>r.abort());await p.route('**/dauanh.js',r=>r.fulfill({contentType:'text/javascript; charset=utf-8',body:fs.readFileSync('/home/user/mainwt/dauanh.js','utf8')}));
  await p.exposeFunction('__goi',(f,a)=>{try{return{v:JSON.parse(JSON.stringify(server(f,JSON.parse(a))??null))}}catch(e){return{e:e.message}}});
  await p.addInitScript(()=>{const mk=(ok,no)=>new Proxy({},{get:(t,k)=>k==='withSuccessHandler'?f=>mk(f,no):k==='withFailureHandler'?f=>mk(ok,f):(...a)=>{window.__goi(k,JSON.stringify(a)).then(r=>r.e?no&&no(new Error(r.e)):ok&&ok(r.v))}});window.google={script:{get run(){return mk()}}}});
  await p.goto('http://localhost:'+srv.address().port+'/'+hash);await p.waitForTimeout(900);return p;
 };
 // HSD
 {const T='/root/w/that/';const D0=new Date(),luc=(h,m,d=0)=>new Date(D0.getFullYear(),D0.getMonth(),D0.getDate()+d,h,m).getTime();
  const d2=t=>('0'+new Date(t).getDate()).slice(-2)+'.'+('0'+(new Date(t).getMonth()+1)).slice(-2),thu=t=>new Date(t).getDay()?'THỨ 0'+(new Date(t).getDay()+1):'CHỦ NHẬT';
  const mon=[['Quầy đá xay','Cà phê Caro','24 giờ','Lạnh',luc(9,35),luc(9,35,1)],['Quầy đá xay','Cà phê đặc sản','24 giờ','Lạnh',luc(9,0),luc(9,0,1)],['Quầy trà sữa','Sữa đặc','48 giờ','Thường',luc(7,30),luc(7,30,2)],['Quầy trà sữa','Đường nước','30 ngày','Thường',luc(8,0),luc(23,59,29)],['Tủ lạnh SANAKY','Cam vàng','10 ngày','Lạnh',luc(8,0),luc(23,59,9)]];
  let tags=mon.map((m,i)=>({id:id(40-i,i),key:m[0]+'|'+m[1],start:m[4],exp:m[5],store:m[3]}));
  const items=mon.map(m=>({key:m[0]+'|'+m[1],area:m[0],name:m[1],hsd:m[2],qty:'1',note:'',store:m[3]})).concat([{key:'Quầy hoa quả|Chanh vàng',area:'Quầy hoa quả',name:'Chanh vàng',hsd:'10 ngày',qty:'1',note:'',store:'Lạnh'}]);
  const tem=[['id'],...tags.map((t,i)=>[t.id,t.key,mon[i][1],mon[i][0],new Date(t.start),new Date(t.exp),t.store,'','Đang dùng','',''])];
  const g=gia('hsd',tem);g.gia.items=items;let hong=1,dong=0;
  const goi=(f,a)=>{g.ctx.__a=a;return require('vm').runInContext(f+'(...__a)',g.ctx)};
  const sv=(f,a)=>{if(f==='getData')return{v:'1',items,tags,checks:{},none:{},log:[]};if(f==='ping')return{v:'1',n:1};if(f==='act'){const x=a[0];if(x.type==='close'){tags=tags.filter(t=>t.id!==x.id);g.tabs.Tem.rows.find(r=>r[0]===x.id)[8]=x.result;dong=goi('anhXoaTem_',[x.id])}return{v:'1',items,tags,checks:{},none:{},log:[]}}if(f==='anhLuu'&&hong){hong=0;throw Error('mất mạng')}if(f==='anhChot'&&sv.hong){sv.hong=0;throw Error('mất mạng')}if(f.startsWith('anh'))return goi(f,a);throw Error(f)};
  console.log('HSD');const p=await mk('hsd',sv,{width:390,height:844});await p.click('[data-view=am]');
  const chup=async(ten,file,cho=1500)=>{const[fc]=await Promise.all([p.waitForEvent('filechooser'),p.locator('[aria-label="Chụp ảnh '+ten+'"]').first().click()]);await fc.setFiles(T+file);await p.waitForTimeout(cho)};
  const khu=async k=>{await p.locator('#areas button',{hasText:k}).click();await p.waitForTimeout(200)};
  const t0=tags[0],t1=tags[1],t2=tags[2];
  await khu('Quầy đá xay');ok(await p.locator('[data-anh=chup]').count()===2,'2 tem ở khu có nút chụp');
  await chup('Cà phê Caro','caro.jpg');ok(await p.locator('[data-anh=lai]').count()===1,'lỗi mạng thì có nút gửi lại');
  g.gia.chu=[thu(t0.exp)+' Bắt đầu sử dụng: Hạn sử dụng đến: Thường Phin 9h30 caro '+d2(t0.start)+' '+d2(t0.exp)+' Lạnh Đông'];
  await p.click('[data-anh=lai]');await p.waitForTimeout(1500);ok(await p.getByText('✓ Tem khớp').count()===1,'tự check: tem khớp');
  g.gia.chu=['THỨ 0'+(new Date(t1.exp).getDay()===1?3:2)+' Phin es gh '+d2(t1.start)+' '+d2(luc(0,0,5))];
  await chup('Cà phê đặc sản','dacsan.jpg');ok(await p.getByText('! Cần xem lại').count()===1,'tự check: sai màu, sai hạn thì báo');
  await p.screenshot({path:'/tmp/hsd1.png',fullPage:true});
  await khu('Quầy trà sữa');g.gia.chu=[];await chup('Sữa đặc','suadac.jpg');ok(await p.getByText(new Date(t2.exp).getDay()===4?'? Chưa đọc đủ':'! Cần xem lại').count()===1,'không đọc được chữ: vẫn so được màu');
  await p.click('[data-view=bc]');await p.waitForTimeout(1200);await p.screenshot({path:'/tmp/hsd3.png',fullPage:true});
  {const n=async v=>+(await p.locator('[data-anh=loc][data-v='+v+']').innerText()).match(/\((\d+)\)/)[1];ok(await p.locator('.the').count()===2&&await p.locator('.dau').count()===0&&await n('xem')===2&&await n('dung')===1,'mặc định chỉ hiện 2 tem chưa check xong');await p.screenshot({path:'/tmp/muc1.png'});
   await p.click('[data-anh=loc][data-v=dung]');ok(await p.locator('.the').count()===1&&await p.locator('.dau').count()===1,'mục Tem đúng: 1 tem đã đạt');await p.waitForTimeout(300);await p.screenshot({path:'/tmp/muc2.png'});await p.click('[data-anh=loc][data-v=all]')}
  console.log('  ',(await p.innerText('.khuc')).replace(/\s+/g,' '),'|',(await p.innerText('.anhk')).replace(/\s+/g,' '));
  await p.waitForTimeout(300);const do1=async(pg,ten)=>{const l=await pg.evaluate(()=>[...document.querySelectorAll('.the')].map(c=>{c.scrollIntoView();const r=c.getBoundingClientRect(),t=getComputedStyle(document.getElementById('top')).position==='sticky'&&document.getElementById('top').offsetWidth>innerWidth*.6?document.getElementById('top').getBoundingClientRect().bottom:0,a=c.querySelector('.tem').getBoundingClientRect(),b=c.querySelector('.thea').getBoundingClientRect();return[Math.round(r.top-t),Math.round(innerHeight-r.bottom),Math.round(r.height),Math.round(b.top-a.bottom),Math.round(b.left-a.right),c.scrollWidth>c.clientWidth]}));console.log('  ',ten,JSON.stringify(l));ok(l.length&&l.every(x=>x[0]>=0&&x[1]>=0&&!x[5]),ten+': mỗi tem trọn một màn hình')};
  await do1(p,'390x844');await p.screenshot({path:'/tmp/the1.png'});await p.setViewportSize({width:360,height:660});await p.waitForTimeout(200);await do1(p,'360x660');await p.screenshot({path:'/tmp/the2.png'});await p.setViewportSize({width:1840,height:870});await p.waitForTimeout(200);await do1(p,'1840x870');await p.screenshot({path:'/tmp/the3.png'});await p.setViewportSize({width:390,height:844});
  await p.locator('[data-khu="Quầy đá xay"]').click();ok(await p.locator('.hsdb .tem').count()===2&&await p.locator('.hsdb .anho').count()===2,'chọn khu chỉ còn tem khu đó');
  await p.locator('[data-loc],[data-anh=loc][data-v=xem]').click();ok(await p.locator('.hsdb .tem').count()===1,'mục chưa check xong');
  const the=p.locator('.the',{hasText:'đặc sản'}),chot=v=>p.locator('[data-chot="'+v+'"]');
  sv.hong=1;await chot(1).click();await p.waitForTimeout(500);ok(/Chưa lưu được/.test(await the.innerText())&&await p.locator('.dau').count()===0&&await chot(1).count()===1,'lưu hỏng: báo ngay ở tem, các nút trở lại');
  await p.evaluate(()=>{const g=window.google.script;window.__cu=anhGoi;anhGoi=function(t,a,o,b){if(t!=='anhChot')return __cu(t,a,o,b);window.__cho=()=>{__cu(t,a,o,b)}}});
  await chot(1).click();await p.waitForTimeout(650);ok(await p.locator('.dau').count()===1&&/Đang lưu/.test(await the.innerText())&&await p.locator('.the .kq li').count()===0&&await chot(1).count()===0,'bấm Tem đúng: hiện ĐẠT ngay, icon và nút mất, ghi Đang lưu');
  await the.scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/dat1.png'});await p.evaluate(()=>__cho());await p.waitForTimeout(400);
  ok(/Đã check xong/.test(await the.innerText())&&await the.count()===1&&/\(0\)/.test(await p.locator('[data-anh=loc][data-v=xem]').innerText()),'lưu xong: tem còn hiện dấu ĐẠT một chút, số chưa xong về 0');
  await p.waitForTimeout(1600);ok(await the.count()===0&&/Đã check xong hết/.test(await p.innerText('.hsdb')),'sau đó tem rời sang mục Tem đúng');await p.click('[data-anh=loc][data-v=dung]');ok(await p.locator('.the').count()===2,'mục Tem đúng nhận thêm tem');await p.evaluate(()=>{const e=[...document.querySelectorAll('.the')];window.__kia=e.length});await p.evaluate(ma=>{[...document.querySelectorAll('.the')].forEach(e=>{if(e.querySelector('[data-ma]').dataset.ma!==ma)e.querySelector('[data-molai]').dataset.boqua=1})},t1.id);
  await p.locator('[data-molai]:not([data-boqua])').click();await p.waitForTimeout(1700);ok(await p.locator('.the').count()===2,'bấm Xem lại: tem vẫn ở tại chỗ');ok(await chot(0).count()===1&&await p.locator('.the .kq li').count()>2,'Xem lại: hiện lại các dòng và nút');
  await chot(0).click();ok(/Đang lưu/.test(await chot(0).innerText())&&await chot(1).isDisabled(),'bấm Tem sai: nút báo đang lưu, khoá bấm lặp');await the.scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/dat2.png'});await p.evaluate(()=>__cho());await p.waitForTimeout(400);
  ok(await the.locator('.dau').count()===0&&await chot(0).getAttribute('aria-pressed')==='true','Tem sai: không có dấu ĐẠT');
  await p.evaluate(()=>{window.__g2=anhGoi;anhGoi=function(t,a,o,b){if(t!=='anhKiem')return __g2(t,a,o,b);window.__k=()=>__cu(t,a,o,b)}});await the.locator('[data-kiem]').click();await p.waitForTimeout(500);ok(await the.locator('.kqn.cho .xoay').count()>0,'bấm Check lại: quay vòng');await p.evaluate(()=>{__k();anhGoi=__cu});await p.waitForTimeout(700);
  await p.waitForTimeout(1600);ok(await the.count()===0,'bấm Tem sai: rời khỏi mục Tem đúng');await p.click('[data-anh=loc][data-v=xem]');
  await p.locator('[data-chot="1"]').click();await p.waitForTimeout(500);ok((g.tabs['Ảnh'].rows.find(r=>r[2]===t1.id)||[])[9]==='Đúng','Sheet ghi Đúng');
  await p.setViewportSize({width:1280,height:800});await p.waitForTimeout(300);await the.scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/dat3.png'});await p.setViewportSize({width:390,height:844});
  await p.locator('[data-anh=loc][data-v=all]').click();await p.locator('[data-anh=loc][data-v=xem]').click();ok(await p.locator('.the').count()===0,'đổi bộ lọc rồi quay lại thì hết cần xem');
  await p.locator('[data-anh=loc][data-v=all]').click();
  // đóng tem thì ảnh vẫn giữ, báo cáo vẫn hiện ở ngày chụp
  const soAnh=()=>g.tabs['Ảnh'].rows.length-1;const truoc=soAnh();
  await p.click('[data-view=am]');await khu('Quầy đá xay');await p.locator('[data-a=used][data-id="'+t0.id+'"]').click();await p.waitForTimeout(450);ok(await p.getByText('Ảnh vẫn xem được').count()===1,'hỏi lại có nhắc ảnh còn');await p.screenshot({path:'/tmp/hsd5.png'});
  await p.click('[data-a=yes]');await p.waitForTimeout(700);
  ok(truoc===3&&soAnh()===3&&!Object.values(g.files).filter(f=>f.rac).length,'dùng hết: ảnh còn nguyên');
  await p.click('[data-view=bc]');await p.waitForTimeout(500);ok(/Đã dùng hết/.test(await p.innerText('.hsdb')),'tem đã dùng hết vẫn ở ngày chụp, có ghi trạng thái');
  let c=0;const thuLoi=x=>{try{sv('anhLuu',[x])}catch(e){c++;return e.message}};console.log('  ',thuLoi({u:'zzzzzzzzzzzzz',ma:t0.id,anh:'/9j/AA'}));thuLoi({u:'zzzzzzzzzzzzz',ma:'=A1',anh:'/9j/AA'});thuLoi({u:'zzzzzzzzzzzzz',ma:'a',anh:'PHNjcmlwdD4'});ok(c===3,'chặn ảnh cho tem đã đóng và dữ liệu lạ');
  // máy khác
  for(const k in g.cache)delete g.cache[k];g.tabs['Ảnh'].rows.find(r=>r[2]===t1.id)[9]='';
  const p2=await mk('hsd',sv,{width:1280,height:900});await p2.click('[data-view=bc]');await p2.waitForTimeout(700);await p2.locator('.the').last().scrollIntoViewIfNeeded();await p2.waitForTimeout(900);ok(await p2.locator('.anho img').count()===2,'máy khác thấy ảnh');
  g.gia.chu=[thu(t1.exp)+' ca phe dac san 9h '+d2(t1.start)+' '+d2(t1.exp)];await p2.click('[data-anh=loc][data-v=all]');await p2.click('[data-kiemhet]');await p2.waitForTimeout(1500);ok(await p2.locator('.the.dat .dau').count()>=1&&await p2.getByText('Tem khớp với app').count()===2,'check các ảnh chưa check');
  await p2.screenshot({path:'/tmp/hsd4.png',fullPage:true});
  await p2.click('[data-anh=lui]');await p2.waitForTimeout(500);ok(/không có tem nào/.test(await p2.innerText('#list')),'ngày trống');
  ok(!p2.errs.length&&!p.errs.length,'không lỗi js '+p.errs+p2.errs);
 }
 // Checklist
 {const g=gia('cl');const d=new Date(),mon=new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7),w=mon.getFullYear()+'-'+('0'+(mon.getMonth()+1)).slice(-2)+'-'+('0'+mon.getDate()).slice(-2);
  const staff=['Nguyễn An','Trần Bình','Lê Chi','Phạm Dung'].map((n,i)=>({name:n,role:'CL',sh:Array(7).fill(i%2?'6:00-15:00':'15:00-23:00')}));
  const sv=(f,a)=>{if(f==='apiState')return{v:1,prog:{[w]:{}},lock:{[w]:{}},cur:{start:w,seed:0,staff},over:null,notes:{}};if(f==='apiPing')return 1;if(f==='apiTasks')throw Error('x');if(f.startsWith('anh')){g.ctx.__a=a;return require('vm').runInContext(f+'(...__a)',g.ctx)}throw Error(f)};
  console.log('Checklist');const p=await mk('cl',sv,{width:390,height:844},'#dien-thoai');
  await p.click('[data-mt=all]');await p.waitForTimeout(300);const n=await p.locator('[data-anh=chup]').count();ok(n>10,n+' việc có nút chụp');
  for(const i of[0,0,0,3]){const[fc]=await Promise.all([p.waitForEvent('filechooser'),p.locator('[data-anh=chup]').nth(i).click()]);await fc.setFiles('/tmp/a.jpg');await p.waitForTimeout(30)}ok(await p.getByText(/Đang lưu/).count()>0,'đang lưu vẫn chụp tiếp được');await p.waitForTimeout(3500);ok(await p.getByText('Xem 3 ảnh').count()===1,'một việc 3 ảnh')
  await p.screenshot({path:'/tmp/cl1.png'});
  await p.evaluate(()=>document.querySelector('[data-mt=rank]').click());await p.waitForTimeout(700);ok(await p.locator('.anho img').count()===4,'báo cáo hiện đủ 4 ảnh');await p.locator('.anhb').scrollIntoViewIfNeeded();await p.evaluate(()=>document.querySelector('.anhb').scrollIntoView());await p.waitForTimeout(1800);await p.screenshot({path:'/tmp/cl2.png'});
  const p2=await mk('cl',sv,{width:1280,height:800},'#may-tinh');ok(await p2.locator('[data-anh=xem]').count()===2,'máy tính thấy ảnh');await p2.screenshot({path:'/tmp/cl3.png'});await p2.click('[data-t=r]');await p2.waitForTimeout(900);await p2.locator('[data-anhu],.anho img').first().scrollIntoViewIfNeeded();await p2.waitForTimeout(400);await p2.locator('[data-anh=loc][data-v=co]').click();await p2.waitForTimeout(900);ok(await p2.locator('.anho img').count()===4,'báo cáo máy tính');await p2.screenshot({path:'/tmp/cl5.png'});await p.locator('[data-anh=loc][data-v=co]').click();await p.waitForTimeout(500);await p.locator('.anhg').first().scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/cl4.png'});
  await p.click('[data-t="0"]');await p.waitForTimeout(500);ok(await p.inputValue('.anh-ngay')===w,'bấm T2 thì báo cáo sang T2');ok(!p.errs.length&&!p2.errs.length,'không lỗi js '+p.errs+p2.errs);
 }
 console.log(loi?loi+' LỖI':'ĐẠT');process.exit();
})();
