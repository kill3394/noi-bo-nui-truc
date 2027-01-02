// báo cáo một ngày: tem chụp ngày đó, kể cả tem đã dùng hết, quá hạn; tem ngày khác không lẫn vào
const gia=require('./gia.js'),vm=require('vm');let sai=0;const ok=(c,m)=>{console.log(c?'  ok':'  SAI',m);if(!c)sai++};
const N=Date.now(),H=36e5,D=24*H,id=(t,i)=>t.toString(36)+'abcde'+i,iso=t=>{const d=new Date(t);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
const qua=new Date(new Date().setHours(10,0,0,0)).getTime()-D,T=[['con hạn',qua,qua+9*D,'Đang dùng'],['hết',qua,qua+6*H,'Đã dùng hết'],['huỷ',qua,qua+6*H,'Đã huỷ'],['quá hạn',qua,qua+6*H,'Đang dùng'],['huỷ không ảnh',qua,qua+6*H,'Đã huỷ'],['cũ, hết hạn hôm qua',qua-3*D,qua+H,'Đang dùng']];
const g=gia('hsd',[['id'],...T.map((t,i)=>[id(t[1],i),'K|'+t[0],t[0],'K',new Date(t[1]),new Date(t[2]),'Lạnh','',t[3],'',t[3]==='Đang dùng'?'':new Date(N)])]);
T.forEach((t,i)=>{if(i!==4)g.tabs['Ảnh'].rows.push([iso(t[1]),'10:00',id(t[1],i),t[0],'K','','a'+i+'00000000000','u','f'+i,'',''])});
const goi=(f,...a)=>{g.ctx.__a=a;return JSON.parse(JSON.stringify(vm.runInContext(f+'(...__a)',g.ctx)))};
const r=goi('anhNgay',iso(qua)),ten=r.viec.map(v=>v.t).sort().join('; ');
ok(r.viec.length===4&&r.anh.length===4&&!/cũ|không ảnh/.test(ten),'ngày hôm qua: '+ten);
ok(goi('anhNgay',iso(N)).viec.length===0,'hôm nay chưa chụp gì thì trống');ok(goi('anhNgay',iso(qua-3*D)).viec.map(v=>v.t).join()==='cũ, hết hạn hôm qua','tem cũ nằm ở ngày chụp, không phải ngày hết hạn');
const th=goi('anhThang',iso(qua).slice(0,7)).ngay[iso(qua)];ok(th.viec.length===4&&th.anh.length===4,'xem cả tháng khớp xem ngày');
goi('anhXoaTem_',id(qua,0));ok(goi('anhNgay',iso(qua)).anh.length===4,'đóng tem không mất ảnh');console.log(sai?'SAI':'ĐẠT');
