(function(){
function mot(s,cu,moi,ten){var i=s.indexOf(cu);if(i<0||s.indexOf(cu,i+1)>=0)throw new Error('Không khớp: '+ten);return s.slice(0,i)+moi+s.slice(i+cu.length)}
function cat(s,dau,cuoi,ten){var i=s.indexOf(dau),j=s.indexOf(cuoi,i);if(i<0||j<0||s.indexOf(dau,i+1)>=0)throw new Error('Không khớp: '+ten);return s.slice(0,i)+s.slice(j+cuoi.length)}
window.vaAnh=function(s,app,css,js){
  if(s.indexOf('var ANH=')>=0)throw new Error('Đã vá rồi');
  var i=s.lastIndexOf('</style>');s=s.slice(0,i)+css+s.slice(i);
  var k=s.lastIndexOf('<script>');s=s.slice(0,k)+'<input type="file" id="anhf" accept="image/*" capture="environment" hidden>\n<script>\n'+js+'</'+'script>\n'+s.slice(k);
  if(app==='hsd'){
    s=mot(s,"if(f&&(f.className==='gio'||f.className==='mk'))return;","if(f&&(f.className==='gio'||f.className==='mk'||/anh-ngay/.test(f.className)))return;",'chặn vẽ');
    s=mot(s,"+btns(t,it,am)}).join('')","+anhHSD(t,it)+btns(t,it,am)}).join('')",'tem ca');
    s=mot(s,"return head+'<article style=\"border-left:8px solid '+ink(it.name)+'\">'+tem(t,it)+flags(t,it)+","return head+'<article style=\"border-left:8px solid '+ink(it.name)+'\">'+tem(t,it)+flags(t,it)+anhHSD(t,it)+",'tem áo đen');
    s=mot(s,"(view==='help'?help():view==='ok'","(view==='help'?help():view==='bc'?anhBCHSD():view==='ok'",'tab báo cáo');
    s=mot(s,"+num(waiting())+'</button><button title=\"Hướng dẫn\"","+num(waiting())+'</button><button title=\"Báo cáo ảnh\" aria-label=\"Báo cáo ảnh\" data-view=\"bc\" class=\"'+(view==='bc'?'on':'')+'\">'+ic3('bc')+'</button><button title=\"Hướng dẫn\"",'nút tab');
    s=mot(s,"  help:['#5cc8ff'","  bc:['#e0935a','#a4562a','#6b3414','<path d=\"M4 9.5h5.500L11.500 6h9l2 3.500H28a1.500 1.500 0 0 1 1.500 1.500v14A1.500 1.500 0 0 1 28 26.500H4A1.500 1.500 0 0 1 2.500 25V11A1.500 1.500 0 0 1 4 9.500z\"/>','<circle cx=\"16\" cy=\"17.500\" r=\"5\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.200\"/>'],\n  help:['#5cc8ff'",'icon');
    s=mot(s,"['🔄 Reset tem'","['Ảnh đối chiếu','Dưới mỗi tem đã dán có nút Chụp ảnh. Chụp gần, đủ sáng, thấy trọn tem. Ảnh lưu theo ngày, xem lại ở tab Báo cáo ảnh (hình máy ảnh), chia theo khu vực. Tem dùng hết hoặc huỷ bỏ thì ảnh đi kèm bị xoá.'],['Check tem','Chụp xong app tự so tem với ảnh: màu, ngày, giờ, tên. Ở tab Báo cáo ảnh, mỗi tem là một khung: tem trong app nằm sát ảnh thật, vuốt xuống là tem khác. Dòng ! là khác với app, dòng ? là máy không đọc chắc, bạn so bằng mắt rồi bấm Tem đúng hoặc Tem sai.'],['🔄 Reset tem'",'hướng dẫn');
    s=mot(s,"function use(d){D=d;","function use(d){D=d;setTimeout(function(){anhTaiTem(D.tags.map(function(t){return t.id}))},0);",'tải ảnh');
    s=mot(s,"/sanaky/i.test(it.area)","/sanaky|^\\s*kho\\s*$/i.test(it.area)",'chuyển khu kho');
    s=mot(s,"Ở Tủ lạnh SANAKY, bấm nút","Ở Tủ lạnh SANAKY và Kho, bấm nút",'hd chuyển');
    s=mot(s,"Tem rời Sanaky và","Tem rời khu cũ và",'hd chuyển 2');
    s=mot(s,"if(a.type==='close'){D.tags=","if(a.type==='close'){anhBo(a.id);D.tags=",'đóng tem');
    s=mot(s,"+name+'?</b><div>","+name+'?'+(ANH.ds[t.id]?'<span class=\"xa\">Ảnh đi kèm cũng bị xoá.</span>':'')+'</b><div>",'hỏi đóng');
    // Bỏ tab Áo đen (2026-12-30): nút Reset của Bù nhìn sang tab Ca tối, Ca sáng; sửa giờ tem đã dán sang ô tìm kiếm
    s=cat(s,"function checked(){","function waiting(){return D.tags.filter(function(t){return !D.checks[t.id]}).length}\n",'bỏ checked');
    s=cat(s,"var AO='<svg","</svg>';\n",'bỏ áo');
    s=cat(s,"  ok:['#66707a'","',''],\n",'bỏ icon');
    s=cat(s,"    if(a==='check')return send(","result:'Đạt'});\n",'bỏ check');
    s=cat(s,"<button title=\"Áo đen\"","+num(waiting())+'</button>",'bỏ nút tab');
    s=mot(s,"$('sum').hidden=view!=='list';$('q').hidden=view!=='list'&&view!=='am';$('areas').hidden=!((view==='ok'&&!rs)||((view==='list'||view==='am')&&!q));","$('sum').hidden=view!=='list'||!!rs;$('q').hidden=!!rs||view!=='list'&&view!=='am';$('areas').hidden=!!rs||!((view==='list'||view==='am')&&!q);",'ẩn hiện');
    s=mot(s,"$('sum').innerHTML=AO+' <b>'+(D.tags.length-waiting())+'/'+D.tags.length+'</b>'+(vang","$('sum').innerHTML=(vang",'ô tổng');
    s=mot(s,"view==='list'&&!q&&!noOnly?need()","view==='list'&&!q&&!noOnly&&!rs?need()",'ẩn cần viết');
    s=mot(s,"view==='ok'?checked():(function(cards){return (q||only?","rs?resetPanel():(function(cards){return (BN&&!q&&!only?nutReset():'')+((q||only?",'nút reset');
    s=mot(s,"'Không tìm thấy nguyên liệu này.')+'</p>'})(","'Không tìm thấy nguyên liệu này.')+'</p>')})(",'nút reset 2');
    s=mot(s,"return tem(t,it,n)+flags(t,it)+(am?","return tem(t,it,n)+flags(t,it)+(q?suaNgay(t,it):'')+(am?",'sửa giờ');
    s=mot(s,"['Bước 3','Khi kiểm tra ca, vào tab Áo đen và bấm \"Check đạt\" trên từng tem.']","['Bước 3','Khi kiểm tra ca, vào tab Báo cáo ảnh (hình máy ảnh) xem tem hết hạn trong ca và ảnh từng khu vực.']",'hd 1');
    s=cat(s,",[AO+' Áo đen'","đóng tem.']",'hd áo');
    s=mot(s,"['Check đạt','Ở tab Áo đen. Bấm lại để bỏ check.'],","",'hd 2');
    s=mot(s,"['🔄 Reset tem','Ở tab Áo đen, chỉ","['🔄 Reset tem','Nút tròn đỏ ở đầu tab Ca tối và Ca sáng, chỉ",'hd 3');
    s=mot(s,"Gõ tên nguyên liệu thì sửa được giờ bắt đầu, dùng khi đã mở từ trước.","Gõ tên nguyên liệu thì sửa được giờ bắt đầu, dùng khi đã mở từ trước. Tem đã dán cũng sửa được, sửa xong bấm 💾 Lưu ngày.",'hd 4');
    s=mot(s,"thì ảnh đi kèm bị xoá.'],","thì ảnh đi kèm bị xoá.'],['Xem cả tháng','Ở tab Báo cáo ảnh, bấm Cả tháng để xem ảnh mọi ngày trong tháng, lọc theo khu vực như bình thường.'],['Tem hết hạn trong ca','Ở đầu tab Báo cáo ảnh. Ca sáng tính từ 2h đến 15h, ca tối từ 15h đến 2h sáng hôm sau. Có cả tem đã huỷ hoặc dùng hết trong ca.'],",'hd 5');
  }else{
    s=mot(s,"<div class=\"r\">${why}</div>${noteH(x)}</div>`","<div class=\"r\">${why}</div>${noteH(x)}${anhCL(x)}</div>`",'dòng máy tính');
    s=mot(s,"${who?`<div class=\"p\">${who}</div>`:''}${why}</div></div>`","${who?`<div class=\"p\">${who}</div>`:''}${anhCL(x)}${why}</div></div>`",'dòng điện thoại');
    s=mot(s,"if(S.mt==='rank')return rankPage();","if(S.mt==='rank')return rankPage()+anhBCCL();",'báo cáo điện thoại');
    s=mot(s,"S.tab==='r'?rankPage():","S.tab==='r'?rankPage()+anhBCCL():",'báo cáo máy tính');
    s=mot(s,"  onlShow();\n  $('sv').innerHTML","  onlShow();setTimeout(anhTaiCL,0);\n  $('sv').innerHTML",'tải ảnh');
    // Lưu ý đổi thành checklist con (2026-12-30)
    s=cat(s,"function noteState(k,typed){","  paintNote(k);poll(true);renderSoon();\n}\n",'bỏ lưu ý');
    s=mot(s,"<div class=\"r\">${why}</div>${noteH(x)}${anhCL(x)}</div>`","<div class=\"r\">${why}</div>${conH(x)}${anhCL(x)}</div>`",'con máy tính');
    s=mot(s,"</div>${noteH(x)}<div class=\"ms\">","</div>${conH(x)}<div class=\"ms\">",'con điện thoại');
    s=mot(s,"  return out.sort((x,y)=>x.s.a-y.s.a||","  out.forEach(conTinh);\n  return out.sort((x,y)=>x.s.a-y.s.a||",'tính con');
    s=mot(s,"  if(D.ns!==undefined){saveNote(D.ns,b.closest('.nbox').querySelector('input').value);return}\n","  if(conBam(b))return;\n",'bấm con');
    s=cat(s,"$('view').addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.n;","saveNote(k,e.target.value)});\n",'bỏ change');
    s=cat(s,"$('view').addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.n;","paintNote(k,e.target.value)}});\n",'bỏ input');
    s=mot(s,"if(D.k){const x=dayItems(d).find(y=>y.k===D.k);put(","if(D.k){const x=dayItems(d).find(y=>y.k===D.k);if(x&&x.thieu){conBao(x);return}put(",'chặn tick');
    s=mot(s,"all=its.every(x=>x.ok);its.forEach(x=>put(x.k,{ok:!all,why:all?x.why:''},1));render();return}","all=its.every(x=>x.ok),th=its.filter(x=>x.thieu);its.forEach(x=>{if(!x.thieu)put(x.k,{ok:!all,why:all?x.why:''},1)});if(th.length)msg(th.length+' việc còn ý checklist con chưa có ảnh nên chưa hoàn thành được.');render();return}",'chặn tick cả khu');
    s=mot(s,"(ngày đã khóa hoặc mất kết nối)","(ngày đã khóa, còn ý checklist con chưa có ảnh hoặc mất kết nối)",'báo lưu');
    s=mot(s,"{S.notes=nt;renderSoon()}","{S.notes=nt;renderSoon()}\n      const cn={};(st.con||[]).forEach(m=>{cn[m]=1});if(JSON.stringify(cn)!==JSON.stringify(S.con||{})){S.con=cn;renderSoon()}",'nhận ảnh con');
  }
  return s;
};
})();
