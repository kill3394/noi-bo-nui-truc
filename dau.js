// thử dấu giờ, địa chỉ trên ảnh: chạy hàm thật trong hai trang
const {chromium}=require('playwright'),fs=require('fs');const DA=fs.readFileSync('/home/user/mainwt/dauanh.js','utf8');
(async()=>{const b=await chromium.launch({args:['--no-sandbox']});let sai=0;const ok=(c,m)=>{console.log(c?'  ok':'  SAI',m);if(!c)sai++};
 for(const app of['hsd','cl']){console.log(app);const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{const mk=()=>new Proxy({},{get:(t,k)=>/Handler$/.test(k)?()=>mk():()=>{}});window.google={script:{run:mk()}}});
  await p.route('**/*',r=>{const u=r.request().url();return u==='http://x.test/'?r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync('/root/w/'+app+'-moi.html','utf8')}):/dauanh\.js$/.test(u)?r.fulfill({contentType:'text/javascript; charset=utf-8',body:DA}):r.abort()});
  await p.goto('http://x.test/');await p.waitForTimeout(500);ok(await p.evaluate(()=>!!window.DauAnh),'nạp được dauanh.js');
  for(const[ten,file,xoay]of[['dung','suadac.jpg',0],['ngang','caro.jpg',1]]){const s=fs.readFileSync('/root/w/that/'+file).toString('base64');
   const r=await p.evaluate(async([s,xoay,app])=>{
    let bm=await createImageBitmap(await(await fetch('data:image/jpeg;base64,'+s)).blob());if((bm.width>bm.height)!==!!xoay){const c=document.createElement('canvas');c.width=bm.height;c.height=bm.width;const x=c.getContext('2d');x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(bm,0,0);bm=c}
    const o=await new Promise(k=>bm.toBlob?bm.toBlob(k,'image/jpeg',.95):(()=>{const c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;c.getContext('2d').drawImage(bm,0,0);c.toBlob(k,'image/jpeg',.95)})());
    window.temThuCua=window.temThuCua||(()=>0);if(app==='hsd')temThuCua=()=>0;
    anhGui=()=>{};ANH.gui={};ANH.viec.t={ten:'x',khu:'y',ngay:''};ANH.dang='t';const luc=Date.parse('2027-01-01T15:08:00+07:00');anhVe=()=>{};
    anhChon(o,'t',luc,Promise.resolve(true));for(let i=0;i<40&&!(ANH.gui.t[0]||{}).r;i++)await new Promise(r=>setTimeout(r,100));
    const g=ANH.gui.t[0],im=await createImageBitmap(await(await fetch('data:image/jpeg;base64,'+g.r.anh)).blob());
    let kiem=null;if(app==='hsd'){let gui;const cu=anhGoi;anhGoi=(t,a)=>{gui=a[0]};ANH.img[g.r.u]={to:'data:image/jpeg;base64,'+g.r.anh};ANH.dangKiem=0;ANH.xepKiem=[];anhXepKiem(g.r.u,'t');for(let i=0;i<40&&!gui;i++)await new Promise(r=>setTimeout(r,100));kiem=gui;anhGoi=cu}
    return{u:g.r.u,anh:g.r.anh,w:im.width,h:im.height,bw:bm.width,bh:bm.height,them:g.them,kiem}},[s,xoay,app]);
   fs.writeFileSync('/tmp/dau-'+app+'-'+ten+'.jpg',Buffer.from(r.anh,'base64'));
   console.log('  ',ten,r.u.slice(-4),r.bw+'x'+r.bh,'->',r.w+'x'+r.h,r.them&&JSON.stringify([r.them.mau,r.them.o,r.kiem.mau,r.kiem.o]));
   ok(/^[a-z0-9]{12,40}$/.test(r.u)&&/1\d{3}$/.test(r.u),'mã ảnh ghi phần sạch');
   if(app==='hsd'){ok(r.them.ca&&r.kiem.ca,'gửi kèm bản sạch cả lần đầu lẫn check lại');ok(r.them.mau===r.kiem.mau&&(!r.them.o||r.them.o.every((v,i)=>Math.abs(v-r.kiem.o[i])<.04)),'check lại tìm ra cùng màu, cùng chỗ tem');ok(!r.them.o||Math.abs(r.them.o[4]-r.w/r.h)<.01,'tỉ lệ ảnh đúng');fs.writeFileSync('/tmp/ca-'+ten+'.jpg',Buffer.from(r.kiem.ca,'base64'))}}
  if(app==='cl'){const l=await p.evaluate(async()=>{const ex=new Blob(['xx2026:12:31 09:07:05xx']),A=new File([ex],'a.jpg',{lastModified:Date.now()}),B=new File(['zz'],'b.jpg',{lastModified:Date.now()}),C=new File(['zz'],'c.jpg',{lastModified:Date.now()-36e5});await Promise.all([A,B,C].map(anhNgayChup));return[A.luc,B.luc,C.luc===C.lastModified]});ok(l[0]===Date.parse('2026-12-31T09:07:05+07:00'),'ảnh bộ sưu tập: giờ chụp trong ảnh');ok(l[1]===0&&l[2],'không rõ giờ chụp thì không đóng dấu')}
  ok(!errs.length,'không lỗi '+errs.join('|'));await p.close()}
 await b.close();console.log(sai?'SAI '+sai:'ĐẠT')})();
