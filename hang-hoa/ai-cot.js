// File đang chạy chưa có cột AI NHẬP: mở vẫn được, chốt thì tự thêm cột, số cũ vẫn giữ tên. node ai-cot.js
const g={t:Date.parse('2027-01-01T20:00:00+07:00')},{T,moi}=require('/mnt/project-files/hang-hoa/gas.js')(g);T.caiDat();let sai=0;const eq=(t,a,b)=>{const ok=JSON.stringify(a)===JSON.stringify(b);if(!ok)sai++;console.log(ok?'đạt':'SAI',t,ok?'':JSON.stringify(a))};
const s=moi.getSheetByName('TỒN HÀNG'),j=s.v[0].indexOf('AI NHẬP'),ma=T.tai('').ton.ds[1].ma,o=x=>({ngay:'2027-01-01',dong:[{ma,ve:'',kho:'',quay:'',can:'',h1:'',h2:'',kho2:'',quay2:'',can2:'',...x}]}),lay=r=>(r.ton||r).ds.find(x=>x.ma===ma).ai,bo=()=>s.v.forEach(r=>r.length>j&&(r.length=j));
T.luuTon({...o({kho:5,quay:2}),nguoi:'An'});bo();eq('đã bỏ cột',s.v[0].includes('AI NHẬP'),false);
const a=lay(T.tai('').ton);eq('chưa có cột vẫn đọc được, lấy người chốt dòng',[a.kho[0][0],a.kho[0][2],a.kho[0][3]],['An',5,1]);
g.t+=6e5;const b=lay(T.luuTon({...o({kho:5,quay:3}),nguoi:'Bình'}));eq('tự thêm cột ở cuối',s.v[0][j],'AI NHẬP');eq('Kho giữ An, Quầy là Bình',[b.kho[0][0],b.quay.map(x=>[x[0],x[2]])],['An',[['Bình',3],['An',2]]]);
eq('tải lại còn nguyên',lay(T.tai('').ton),b);const c=lay(T.luuTon({...o({quay:3}),nguoi:'Chi'}));eq('xóa số cũng có tên',[c.kho[0][0],c.kho[0][2]],['Chi','']);eq('một cột AI NHẬP',s.v[0].filter(x=>x==='AI NHẬP').length,1);console.log(sai?sai+' SAI':'ĐẠT HẾT')
