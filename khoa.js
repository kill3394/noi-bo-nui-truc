// thử tự khóa 3 giờ sáng: trang thật, hàm máy chủ thật (đã vá), đồng hồ giả. Chạy với TZ=Asia/Ho_Chi_Minh
const {chromium}=require('playwright'),fs=require('fs'),vm=require('vm');
const W='2026-12-28',luc=s=>Date.parse(s+'+07:00');let NAY=luc('2027-01-02T22:00:00');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});let sai=0;const ok=(c,m)=>{console.log(c?'  ok':'  SAI',m);if(!c)sai++};
 let gs=fs.readFileSync(__dirname+'/khoa-goc.gs','utf8');for(const[a,c]of JSON.parse(fs.readFileSync(__dirname+'/nang14.json')).cgs){if(gs.split(a).length!==2)throw Error(a);gs=gs.split(a).join(c)}
 class D2 extends Date{constructor(...a){a.length?super(...a):super(NAY)}static now(){return NAY}}
 const B={prog:[],lock:[],plan:[]},V={v:1},ctx={B,V,Date:D2,Math,JSON,LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},PropertiesService:{getScriptProperties:()=>({getProperty:()=>String(V.v)})}};
 vm.createContext(ctx);vm.runInContext(gs,ctx);const goi=(f,...a)=>{ctx.__a=a;return vm.runInContext(f+'(...__a)',ctx)};
 const staff=['Nguyễn An','Trần Bình','Lê Chi','Phạm Dung'].map((n,i)=>({name:n,role:'CL',sh:Array(7).fill(i%2?'6:00-15:00':'15:00-23:00')}));
 const all=n=>Object.fromEntries(B[n].map(r=>[r[0],JSON.parse(r[2])])),goiLog=[];let chan=false;
 const sv=(f,a)=>{goiLog.push(f);
  if(f==='apiState')return a[0]===V.v?{v:V.v,same:true}:{v:V.v,prog:{[W]:all('prog')},lock:{[W]:all('lock')},cur:{start:W,seed:0,staff},over:null,notes:{},con:[]};
  if(f==='apiPing')return 1;if(f==='apiTabs')return{names:[]};if(f==='apiCheck')return a[0]==='the';if(f==='apiTasks')return{tasks:sv.tasks,alloc:null,ban:{}};
  if(f==='apiSetMany'){const lc={},bad=[];a[0].forEach(i=>{try{goi('write_',i.path,i.json,a[1],lc)}catch(e){bad.push({path:i.path,error:e.message})}});V.v++;return bad}
  if(f==='apiSet'){goi('write_',...a);V.v++;return true}if(f==='apiTuKhoa'){if(chan)throw Error('mất mạng');return goi(f,...a)}
  if(f==='anhNgay')return{anh:[]};if(f==='anhDs')return{};return{}};
 const mo=async(vp,hash)=>{const p=await b.newPage({viewport:vp});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.clock.install({time:NAY});
  await p.exposeFunction('__goi',(f,a)=>{try{const v=sv(f,JSON.parse(a));return{v:v===undefined?null:v}}catch(e){return{e:e.message}}});
  await p.addInitScript(()=>{const mk=(ok,no)=>new Proxy({},{get:(t,k)=>k==='withSuccessHandler'?f=>mk(f,no):k==='withFailureHandler'?f=>mk(ok,f):(...a)=>{window.__goi(k,JSON.stringify(a)).then(r=>r.e?no&&no(new Error(r.e)):ok&&ok(r.v))}});window.google={script:{run:mk()}}});
  await p.route('**/*',r=>r.request().url().startsWith('http://x.test/')?r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync('/root/w/cl-moi.html','utf8')}):r.abort());
  p.cho=async(ms,n=1)=>{for(let i=0;i<n;i++){await p.clock.runFor(ms);await new Promise(r=>setTimeout(r,120))}};
  await p.goto('http://x.test/'+hash);await p.cho(300,3);return p};
 const t0=await b.newPage();await t0.setContent(fs.readFileSync('/root/w/cl-moi.html','utf8').replace(/<script src=[^>]*><\/script>/g,''));sv.tasks=await t0.evaluate(()=>TASKS);await t0.close();
 const den=async(p,s)=>{const t=luc(s);await p.clock.setFixedTime(t).catch(()=>{});NAY=t;await p.clock.pauseAt(t).catch(()=>{})};
 let p=await mo({width:1200,height:900},'#may-tinh');
 const tt=()=>p.evaluate(()=>[0,1,2,3,4,5,6].map(d=>!!lk(d)));
 ok(JSON.stringify(await tt())===JSON.stringify(Array(7).fill(false)),'22h thứ Bảy: chưa ngày nào khóa, ngày cũ trước khi có tính năng giữ nguyên');
 ok(/Tự khóa 3:00 sáng 0?3\/0?1/.test(await p.innerText('.hero')),'hôm nay ghi giờ tự khóa: '+(await p.innerText('.hero .ht')).replace(/\n/g,' '));
 const k=await p.evaluate(()=>dayItems(5).filter(x=>x.has).map(x=>x.k));const m0=await p.evaluate(()=>dayItems(6).filter(x=>x.has).length);
 await p.evaluate(k=>{put(k[0],{ok:true});put(k[1],{ok:false,why:'hết hoá chất'});return saveAll()},k);await p.cho(300,3);
 ok(B.prog.length===2,'trước 3h: lưu được');
 await p.evaluate(k=>put(k[2],{ok:true}),k); // tick quên bấm Lưu
 await p.close();
 // mở lại lúc 2:58, để trang mở qua 3h
 NAY=luc('2027-01-03T02:58:00');p=await mo({width:1200,height:900},'#may-tinh');await p.evaluate(()=>{S.tab=5;render()});
 ok(!(await tt())[5],'2:58: chưa khóa');await p.evaluate(k=>put(k[2],{ok:true}),k);
 const di=async(giay)=>{for(let i=0;i<giay/10;i++){NAY+=1e4;await p.cho(1e4)}};
 await di(100);ok(JSON.parse((B.prog.find(r=>r[0]===k[2])||[,,'{}'])[2]).ok===true,'gần 3h: tự lưu phần đã tick mà chưa bấm Lưu');
 chan=true;await di(60);ok((await tt())[5]&&!B.lock.length,'qua 3h: trang tự khóa dù chưa ghi được lên máy chủ');ok(/Tự khóa lúc 0?3:00/.test(await p.innerText('.hero')),'ghi Tự khóa lúc 03:00');
 await p.screenshot({path:'/tmp/khoa1.png'});
 const ao=await p.evaluate(()=>lk(5));chan=false;await di(60);
 const L=B.lock.length===1&&JSON.parse(B.lock[0][2]);ok(L&&L.locked&&L.tu===1&&L.ts===luc('2027-01-03T03:00:00'),'máy chủ ghi khóa đúng một lần, giờ 3:00');
 ok(JSON.stringify(L.carry)===JSON.stringify(ao.carry)&&L.carry.length>=k.length-2&&Object.values(L.res).filter(Boolean).length===2&&L.why[k[1]]==='hết hoá chất','kết quả, lý do và việc bù đúng: xong 2, bù '+L.carry.length);
 ok(await p.evaluate(()=>dayItems(6).filter(x=>x.s.cf===5).length)===L.carry.length,'việc chưa xong chuyển sang Chủ Nhật');
 const bad=sv('apiSetMany',[[{path:'prog/'+k[3],json:'{"ok":true}'}],'']);ok(bad.length===1&&/khóa/.test(bad[0].error),'máy chủ không nhận tick sau 3h');
 ok(await p.locator('.st[data-k]:not([disabled])').count()===0,'nút hoàn thành bị khóa');
 const bu=L.carry[0].k;ok(!sv('apiSetMany',[[{path:'prog/'+bu,json:JSON.stringify({w:W,ok:true})}],'']).length,'việc bù của hôm nay vẫn tick được');
 // Bù nhìn mở khóa
 await p.evaluate(()=>chuTrang('the'));await p.cho(300,3);await p.evaluate(()=>{S.tab=5;render()});await p.click('[data-lock="0"]');await p.cho(300,3);
 ok(!(await tt())[5]&&!sv('apiSetMany',[[{path:'prog/'+k[3],json:JSON.stringify({w:W,ok:true})}],'']).length,'Bù nhìn mở khóa: sửa được lại');
 await di(60);ok(!(await tt())[5],'không bị khóa lại ngay');
 ok(sv('apiTuKhoa',[W+'_v3_5','[]',V.v])===false,'chưa tới giờ thì máy chủ không nhận khóa');await p.close();
 NAY=luc('2027-01-04T07:00:00');chan=false;p=await mo({width:390,height:844},'#dien-thoai');await di(60);
 const a=await tt();ok(a[5]&&a[6]&&B.lock.length===2&&B.lock.every(r=>JSON.parse(r[2]).locked),'không ai mở app lúc 3h: sáng hôm sau mở ra vẫn khóa cả hai ngày');
 ok(Object.values(JSON.parse(B.lock[0][2]).res).filter(Boolean).length===3,'khóa lại tính cả việc vừa sửa');ok(JSON.parse(B.lock[1][2]).res[bu]===1,'việc bù đã xong được tính vào Chủ Nhật');
 ok(sv('apiSetMany',[[{path:'prog/'+bu,json:'{"ok":false}'}],'']).length===1,'việc bù của ngày đã khóa cũng không sửa được');
 await p.evaluate(()=>{S.mt='all';S.tab=6;render()});await p.screenshot({path:'/tmp/khoa2.png'});ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'điện thoại không tràn ngang');
 await p.evaluate(()=>{S.mt='rank';render()});ok(/2\/7/.test(await p.innerText('.hero')),'báo cáo tuần tính 2 ngày đã khóa');
 const n1=goiLog.filter(x=>x==='apiTuKhoa').length;await di(60);ok(goiLog.filter(x=>x==='apiTuKhoa').length===n1,'đã ghi thì không gọi lại');
 ok(!p.errs.length,'không lỗi js '+p.errs.join('|'));await b.close();console.log(sai?'SAI '+sai:'ĐẠT')})().catch(e=>{console.error(e);process.exit(1)});
