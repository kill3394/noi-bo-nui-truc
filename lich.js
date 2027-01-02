// thử cập nhật lịch một ngày: node lich.js
const {chromium}=require('playwright'),fs=require('fs');
const NAY=Date.parse('2027-01-02T14:00:00+07:00'),W='2026-12-28',D=5;
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});let sai=0;const ok=(c,m)=>{console.log(c?'  ok':'  SAI',m);if(!c)sai++};
 const ten=['Lê Cấm','Trần Bình','Lê Chi','Phạm Dung','Nguyễn An','Vũ Hoa','Đỗ Giang','Hồ Khánh'],ca=['10:00-18:00','15:00-23:00','6:00-15:00','7:00-15:00','15:00-23:00','12:00-18:00','18:00-23:00','6:00-12:00'];
 const moi=()=>ten.map((n,i)=>({name:n,role:'CL',sh:Array(7).fill(ca[i])}));
 let v=1,cur={start:W,seed:0,staff:moi()},over=null,prog={},lock={},file=moi(),anh=[],T=null,hong=0;
 const sv=(f,a)=>{
  if(f==='apiState')return a[0]===v?{v,same:true}:{v,prog:{[W]:prog},lock:{[W]:lock},cur,over,notes:{},con:[]};
  if(f==='apiPing')return 1;if(f==='apiTabs')return{names:[]};if(f==='apiCheck')return a[0]==='the';if(f==='apiTasks')return{tasks:T,ban:{'lê cấm':['15:00-18:00']}};
  if(f==='apiReadWeek'){if(a[1]!=='the')throw Error('PIN');if(hong)throw Error('Không có tab');return{start:a[0],staff:file}}
  const ghi=(k,o)=>{if(k==='plan/cur')cur=o;else if(k==='plan/over')over=o;else if(k.startsWith('prog/'))prog[k.slice(5)]=o;else lock[k.slice(5)]=o};
  if(f==='apiSetMany'){a[0].forEach(i=>ghi(i.path,JSON.parse(i.json)));v++;return[]}if(f==='apiSet'){ghi(a[0],JSON.parse(a[1]));v++;return true}
  return f==='anhNgay'?{anh}:f==='anhTom'?{}:null};
 const mo=async(vp,hash,chu)=>{const p=await b.newPage({viewport:vp});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.setDefaultTimeout(5000);await p.clock.install({time:NAY});
  await p.exposeFunction('__goi',(f,a)=>{try{const r=sv(f,JSON.parse(a));return{v:r===undefined?null:JSON.parse(JSON.stringify(r))}}catch(e){return{e:e.message}}});
  await p.addInitScript(()=>{const mk=(ok,no)=>new Proxy({},{get:(t,k)=>k==='withSuccessHandler'?f=>mk(f,no):k==='withFailureHandler'?f=>mk(ok,f):(...a)=>{window.__goi(k,JSON.stringify(a)).then(r=>r.e?no&&no(new Error(r.e)):ok&&ok(r.v))}});window.google={script:{run:mk()}}});
  await p.route('**/*',r=>r.request().url().startsWith('http://x.test/')?r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync('/root/w/cl-moi.html','utf8')}):r.abort());
  p.cho=async(n=4)=>{for(let i=0;i<n;i++){await p.clock.runFor(600);await new Promise(r=>setTimeout(r,60))}};
  await p.goto('http://x.test/'+hash);T=T||await p.evaluate(()=>TASKS);await p.evaluate(()=>loadTasks());await p.cho();if(chu){await p.evaluate(()=>chuTrang('the'));await p.cho()}return p};
 const anhChup=p=>p.evaluate(()=>S.res.map((r,d)=>Object.fromEntries(dayItems(d).map(x=>[x.k,x.s.pick.map(q=>q.name).sort()]))));
 const nv=await mo({width:390,height:844},'#dien-thoai',0),o=await mo({width:1280,height:900},'#may-tinh',1);
 ok(await nv.locator('.lich').count()===0,'nhân viên không thấy nút');ok(await o.locator('[data-lich=doc]').count()===1,'Bù nhìn thấy nút');
 const A=await anhChup(o),viec=Object.entries(A[D]);
 const binh=viec.filter(x=>x[1].includes('Trần Bình')),chi=viec.filter(x=>x[1].includes('Lê Chi')),an=viec.filter(x=>x[1].includes('Nguyễn An'));console.log('  việc Bình',binh.length,'Chi',chi.length,'An',an.length);
 // xong 1, ghi lý do 1, có ảnh 1 của Bình; còn lại chưa làm
 prog[binh[0][0]]={w:W,ok:true,why:''};if(binh[1])anh=[{m:binh[1][0],u:'a1',l:'1'}];if(binh[2])prog[binh[2][0]]={w:W,ok:false,why:'đang lau'};v++;
 const dang=new Set(binh.slice(0,3).map(x=>x[0]));
 const bam=async(p,k)=>{await p.click(`[data-lich=${k}]`);await p.cho()};
 await bam(o,'doc');ok(/không có gì thay đổi/.test(await o.innerText('.lich')),'lịch không đổi thì không xếp lại');
 // lịch mới: Bình nghỉ T7, người mới làm T7 15-23; Chi CN cũng đổi
 file=moi();file[1].sh[D]='OFF';file[2].sh[6]='OFF';file.splice(3,0,{name:'Mai Tân',role:'HV',sh:['OFF','OFF','OFF','OFF','OFF','15:00-23:00','OFF']});
 const c0=JSON.stringify(cur);await bam(o,'doc');const t=await o.innerText('.lich');console.log(t);
 ok(JSON.stringify(cur)===c0&&JSON.stringify(await anhChup(o))===JSON.stringify(A),'xem trước chưa đổi gì');
 ok(/Bình: 15:00–23:00 → nghỉ/.test(t)&&/Mai Tân|Tân/.test(t)&&/Chủ Nhật trong file/.test(t)&&/Giữ nguyên 3 việc/.test(t),'bản xem trước đúng');
 await o.screenshot({path:'/tmp/lich1.png'});
 // trong lúc xem, nhân viên tick thêm một việc của Bình
 if(binh[3]){prog[binh[3][0]]={w:W,ok:true,why:''};dang.add(binh[3][0]);v++;await bam(o,'ghi');ok(/tính lại/.test(await o.innerText('.lich'))&&JSON.stringify(cur)===c0,'có người tick thêm lúc đang xem thì tính lại')}
 await bam(o,'ghi');ok(/Đã cập nhật lịch/.test(await o.innerText('.lich')),'áp dụng');
 const B=await anhChup(o);await nv.cho(12);const C=await anhChup(nv);
 const sx=x=>JSON.stringify(x.map(d=>Object.entries(d).sort()));ok(sx(B)===sx(C),'máy nhân viên đang mở thấy giống hệt');
 const khac=[0,1,2,3,4,6].filter(d=>JSON.stringify(A[d])!==JSON.stringify(B[d]));ok(!khac.length,'các ngày khác không đổi '+khac);
 ok([...dang].every(k=>B[D][k].join()===A[D][k].join()),'việc xong, có ảnh, có lý do giữ nguyên người');
 const con=Object.entries(B[D]).filter(x=>x[1].includes('Trần Bình')&&!dang.has(x[0]));ok(!con.length,'việc chưa làm không còn giao cho người nghỉ');
 const tan=Object.values(B[D]).filter(x=>x.includes('Mai Tân')).length;ok(tan>0,'người mới có việc: '+tan);
 const ktra=await o.evaluate(d=>S.res[d].filter(s=>s.pick.some(p=>!s.el.includes(p))).map(s=>s.t[1][0]+':'+s.pick.map(p=>p.name)),D);ok(ktra.length<=dang.size,'ai được giao cũng có ca phù hợp, trừ việc đã làm: '+ktra.length);
 console.log('  thiếu',await o.evaluate(d=>S.res[d].reduce((n,s)=>n+Math.max(0,s.t[2]-s.pick.length),0),D),'đổi',Object.keys(B[D]).filter(k=>B[D][k].join()!==A[D][k].join()).length,'/',viec.length,'cỡ',JSON.stringify(cur).length);
 const C2=await mo({width:390,height:844},'#dien-thoai',1);ok(sx(await anhChup(C2))===sx(B),'mở lại trang vẫn giống');
 await C2.click('[data-mt=mgr]');await C2.evaluate(d=>{S.tab=d;render()},D);await bam(C2,'doc');ok(/không có gì thay đổi/.test(await C2.innerText('.lich')),'đọc lại lần nữa: không đổi');
 // chỉnh tay rồi cập nhật tiếp: Giang nghỉ; việc chỉnh tay giữ
 const tay=await C2.evaluate(d=>{const s=S.res[d].find(s=>s.gi!==999&&s.el.length>s.pick.length&&!s.pick.some(p=>p.name==='Đỗ Giang')&&!dayItems(d).find(x=>x.s===s).ok&&s.el.some(p=>!s.pick.includes(p)&&p.name!=='Đỗ Giang'));const p=s.el.find(p=>!s.pick.includes(p)&&p.name!=='Đỗ Giang');adjust(sid(d,s),p.name,true);return[kid(d,s,0),s.pick.map(p=>p.name).sort().join()]},D);await C2.cho();
 file[7].sh[D]='OFF';file[0].sh[D]='OFF';await bam(C2,'doc');await C2.screenshot({path:'/tmp/lich2.png',fullPage:true});await bam(C2,'ghi');const E2=await anhChup(C2);
 ok(E2[D][tay[0]].join()===tay[1],'việc Bù nhìn chỉnh tay còn hợp ca thì giữ');ok(!Object.entries(E2[D]).some(x=>x[1].includes('Đỗ Giang')&&!dang.has(x[0])),'Giang nghỉ thì hết việc');
 ok(!Object.entries(E2[D]).some(x=>x[1].includes('Lê Cấm')),'người Nấu BTP nghỉ thì bỏ giao tự động');ok(await C2.locator('#btpsel').count()===1,'hiện ô chọn tay Nấu BTP');
 ok([0,1,2,3,4,6].every(d=>JSON.stringify(E2[d])===JSON.stringify(A[d])),'các ngày khác vẫn nguyên');
 ok(await C2.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'điện thoại không tràn ngang');
 hong=1;await bam(C2,'doc');ok(/Chưa cập nhật được: Không có tab/.test(await C2.innerText('.lich')),'lỗi đọc file báo rõ');hong=0;
 // việc bù: khóa T6, người có việc bù sang T7 mà T7 nghỉ
 await C2.evaluate(()=>{S.tab=4;return lockDay(4,true)});await C2.cho();
 const bu=await C2.evaluate(()=>dayItems(5).filter(x=>x.s.cf===4&&x.s.pick[0].name==='Phạm Dung').map(x=>x.k));file[4].sh[D]='OFF';
 await C2.evaluate(d=>{S.tab=d;render()},D);await bam(C2,'doc');await bam(C2,'ghi');
 const sau=await C2.evaluate(()=>[5,6].map(d=>dayItems(d).filter(x=>x.s.cf===4&&x.s.pick[0].name==='Phạm Dung').length));ok(bu.length&&sau[0]===0&&sau[1]===bu.length,'việc bù của người nghỉ dời sang ca sau: '+bu.length+' '+sau);
 await C2.evaluate(()=>{S.tab=4;render()});ok(await C2.locator('.lich').count()===0,'ngày đã khóa không có nút');
 await o.cho(12);await o.evaluate(()=>{S.tab='r';render();S.tab='p';render();S.tab=5;render()});await nv.evaluate(()=>{S.mt='ppl';S.tab=5;render()});
 // xếp lại cả tuần như cũ thì bỏ phần chốt
 await o.evaluate(()=>{$('re').click()});await o.cho(8);ok(!cur.co&&cur.seed===1,'nút Xếp lại cả tuần vẫn chạy như cũ');
 ok(![...o.errs,...nv.errs,...C2.errs].length,'không lỗi js '+[...o.errs,...nv.errs,...C2.errs].join('|'));
 await b.close();console.log(sai?'SAI '+sai:'ĐẠT')})().catch(e=>{console.error(e);process.exit(1)});
