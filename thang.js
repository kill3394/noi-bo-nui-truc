// thử: bỏ tab Áo đen, xem cả tháng, tem hết hạn trong ca. Đồng hồ giả: 30/12/2026 16:00
const {chromium}=require('playwright'),fs=require('fs'),gia=require('./gia.js'),vm=require('vm');
const T=(d,h,m=0,th=12)=>new Date(2026,th-1,d,h,m).getTime(),NAY=T(30,16);
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});let sai=0;const ok=(c,m)=>{console.log(c?'  ok':'  SAI',m);if(!c)sai++};
 const jpg=fs.readFileSync('/root/w/that/caro.jpg');
 const id=(t,i)=>t.toString(36)+'abcde'+i;
 const R=Date.now;Date.now=()=>NAY;
 const rows=[ // khu, tên, hsd, bắt đầu, hạn, trạng thái, giờ đóng
  ['Kho','Cam vàng','10 ngày',T(21,8),T(30,23,59),'Đang dùng'],
  ['Kho','Chanh xanh','7 ngày',T(24,8),T(30,23,59),'Đã huỷ',T(30,15,30)],
  ['Kho','Đã huỷ từ hôm trước','7 ngày',T(24,9),T(30,23,59),'Đã huỷ',T(28,15,30)],
  ['Quầy đá xay','Cà phê Caro','24 giờ',T(29,14),T(30,14),'Đang dùng'],
  ['Quầy đá xay','Sữa tươi','24 giờ',T(29,9),T(30,9),'Đã dùng hết',T(30,9,40)],
  ['Quầy đá xay','Kem béo','24 giờ',T(29,10),T(30,10),'Đã huỷ',T(30,9,50)],
  ['Quầy đá xay','Trà đêm','8 giờ',T(29,17,30),T(30,1,30),'Đã huỷ',T(30,1,20)],
  ['Quầy đá xay','Trân châu','24 giờ',T(30,11),T(31,11),'Đang dùng'],
  ['Kho','Tháng mười một','60 ngày',T(28,9,0,11),T(26,23,59,12)+31*864e5,'Đang dùng']];
 for(let i=0;i<60;i++)rows.push(['Tủ lạnh SANAKY','Món '+i,'40 ngày',T(5+i%10,9,i%60),T(5+i%10,23,59)+39*864e5,'Đang dùng']);
 const tags=rows.map((r,i)=>({id:id(r[3],'x'+i),key:r[0]+'|'+r[1],start:r[3],exp:r[4],store:'Lạnh',r}));
 const items=rows.map(r=>({key:r[0]+'|'+r[1],area:r[0],name:r[1],hsd:r[2],qty:'1',note:'',store:'Lạnh'}));
 const g=gia('hsd',[['id'],...tags.map(t=>[t.id,t.key,t.r[1],t.r[0],new Date(t.start),new Date(t.exp),'Lạnh','',t.r[5],'',t.r[6]?new Date(t.r[6]):''])]);g.gia.items=items;
 const goi=(f,a)=>{g.ctx.__a=a;Date.now=()=>NAY;try{return JSON.parse(JSON.stringify(vm.runInContext(f+'(...__a)',g.ctx)))}finally{Date.now=R}};
 const them=(i,d,g2)=>{const u='anhthu0000000'+i+d;g.files['f'+u]={bytes:jpg};g.tabs['Ảnh'].rows.push(['2026-12-'+d,g2,tags[i].id,rows[i][1],rows[i][0],'An',u,'','f'+u,'Khớp','{}'])};
 them(0,'21','08:10');them(0,'30','09:00');them(3,'29','14:05');for(let i=9;i<69;i++)them(i,String(5+(i-9)%10).padStart(2,'0'),'09:30');
 const m=goi('anhThang',['2026-12']).ngay,x=goi('anhNgay',['2026-12-30']);
 ok(JSON.stringify(m['2026-12-30'])===JSON.stringify({anh:x.anh,viec:x.viec,het:x.het}),'tháng và ngày trả cùng dữ liệu');
 ok(x.het.map(v=>v.t).sort().join()==='Cam vàng,Chanh xanh,Cà phê Caro,Kem béo,Sữa tươi','tem đến hạn ngày 30: '+x.het.map(v=>v.t));
 ok(m['2026-12-29'].het.map(v=>v.t).join()==='Trà đêm','hạn 1h30 sáng thuộc ca tối hôm trước');
 ok(goi('anhThang',['2026-11']).ngay['2026-11-28'].viec.length===1,'tháng trước');let l=0;try{goi('anhThang',['2026'])}catch(e){l=1}ok(l,'chặn tháng lạ');
 const acts=[];const sv=(f,a)=>{if(f==='ping')return{v:'1',n:1};if(f==='getData'||f==='act'||f==='reset'){if(f!=='getData')acts.push([f,a[0]]);return{v:'1',items,tags:tags.filter(t=>t.r[5]==='Đang dùng'),checks:{},none:{},log:[]}}return goi(f,a)};
 Date.now=R;for(const [ten,vp] of [['dt',{width:390,height:844}],['mt',{width:1280,height:900}]]){
  const p=await b.newPage({viewport:vp});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(6000);
  await p.clock.install({time:NAY});
  await p.exposeFunction('__goi',(f,a)=>{try{return{v:sv(f,JSON.parse(a))??null}}catch(e){return{e:e.message}}});
  await p.addInitScript(()=>{const mk=(ok,no)=>new Proxy({},{get:(t,k)=>k==='withSuccessHandler'?f=>mk(f,no):k==='withFailureHandler'?f=>mk(ok,f):(...a)=>{window.__goi(k,JSON.stringify(a)).then(r=>r.e?no&&no(new Error(r.e)):ok&&ok(r.v))}});window.google={script:{get run(){return mk()}}}});
  await p.route('**/*',r=>r.request().url()==='http://x.test/'?r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync('/root/w/hsd-moi.html','utf8')}):r.request().url().startsWith('blob')?r.continue():r.abort());
  await p.goto('http://x.test/');const cho=async n=>{await p.clock.runFor(n);await new Promise(r=>setTimeout(r,250))};await cho(500);
  console.log(ten);await p.evaluate(()=>{popOpen=false;render()});
  ok(await p.locator('#views button').count()===4&&await p.locator('[data-view=ok]').count()===0,'còn 4 tab');
  ok(await p.locator('[data-a=rsopen]').count()===0,'người thường không thấy Reset');
  await p.evaluate(()=>{BN='the';render()});ok(await p.locator('[data-a=rsopen]').isVisible(),'Bù nhìn thấy Reset ở tab ca');await p.screenshot({path:'/tmp/'+ten+'0.png'});
  await p.click('[data-a=rsopen]');ok(await p.locator('.rs').count()===1&&!await p.locator('#q').isVisible()&&!await p.locator('#areas').isVisible(),'mở bảng Reset');await p.click('[data-a=rsclose]');ok(await p.locator('.rs').count()===0&&await p.locator('#q').isVisible(),'đóng bảng Reset');
  await p.evaluate(()=>{BN='';render()});
  await p.fill('#q','Cam vàng');const n0=acts.length;await p.locator('#list input[data-id]').first().fill('2026-12-22T08:00');await p.locator('#list input[data-id]').first().blur();await p.locator('[data-a=save]').first().click();await cho(100);
  ok(acts.length===n0+1&&acts[n0][1].type==='edit'&&acts[n0][1].exp===T(31,23,59),'tìm kiếm: sửa giờ tem đã dán');await p.fill('#q','');
  await p.click('[data-view=bc]');await cho(400);await cho(400);
  ok(await p.locator('.het li').count()===0,'mặc định thu gọn: '+(await p.innerText('.het')).replace(/\n/g,' / '));await p.click('[data-hetmo]');ok(await p.locator('[data-ca=list].on').count()===1&&await p.locator('.het li').count()===2,'16h mở sẵn ca tối, 2 tem');
  await p.click('[data-ca=am]');console.log('   ',(await p.locator('.het li').allInnerTexts()).map(x=>x.replace(/\n/g,' / ')).join(' ; '));ok(await p.locator('.het li').count()===3&&await p.locator('.het li em.xem').count()===2,'ca sáng 3 tem, 2 báo đỏ');
  await p.screenshot({path:'/tmp/'+ten+'1.png',fullPage:true});
  await p.click('[data-khu="Kho"]');ok(await p.locator('.het li').count()===0,'lọc khu áp dụng cho tem hết hạn');await p.click('[data-khu=""]');
  await p.click('[data-kieu=thang]');await cho(500);await cho(500);await p.click('[data-anh=loc][data-v=dung]');await cho(300);
  const ng=await p.locator('.ngh').allInnerTexts();console.log('   ',ng.join(' | '));
  ok(/^Thứ 4, 30\/12/.test(ng[0])&&await p.locator('.hsdb article').count()<=40&&await p.locator('[data-them]').count()===1,'cả tháng: ngày mới trước, hiện dần');
  await p.click('[data-them]');ok(await p.locator('.hsdb article').count()===63&&await p.locator('[data-them]').count()===0,'xem tiếp ra đủ 63 lượt tem có ảnh');
  await p.click('[data-mohet="2026-12-30"]');await p.waitForTimeout(50);await p.screenshot({path:'/tmp/'+ten+'2.png'});
  await p.click('[data-khu="Kho"]');ok(await p.locator('.hsdb article').count()===2,'lọc khu cả tháng');
  await p.locator('[data-ng="2026-12-21"] .anho').click();await cho(200);ok(/Cam vàng/.test(await p.innerText('#anhxem'))&&/21\/12/.test(await p.innerText('#anhxem')),'mở đúng ảnh ngày 21');await p.click('[data-anh=dong]');
  await p.click('[data-khu=""]');await p.click('[data-thg="-1"]');await cho(400);ok(/Tháng này không có/.test(await p.innerText('#list')),'tháng 11 chưa có ảnh');await p.click('[data-anh=loc][data-v=all]');ok(await p.locator('.hsdb article').count()===1,'tháng 11 có 1 tem');
  await p.click('[data-thg="0"]');await cho(300);await p.click('[data-kieu=ngay]');await cho(300);ok(await p.locator('.anh-ngay').count()===1,'quay lại theo ngày');
  await p.click('[data-view=help]');ok(!/Áo đen|Check đạt/.test(await p.innerText('#list')),'hướng dẫn không còn Áo đen');
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'không tràn ngang');ok(!errs.length,'không lỗi js '+errs);await p.close();
 }
 // đóng tem ghi giờ đóng
 goi('anhXoaTem_',[tags[0].id]);ok(g.tabs.Tem.rows[1][10]&&g.tabs['Ảnh'].rows.some(r=>r[2]===tags[0].id),'đóng tem: có giờ đóng, ảnh còn giữ');
 console.log(sai?sai+' LỖI':'ĐẠT');process.exit()})();
