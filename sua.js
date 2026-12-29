// Các chỗ thay trong giao diện đang chạy khi chuyển sang mật khẩu Bù nhìn chung: [cũ, mới], cũ phải có đúng một chỗ
({
hsdHtml:[
["var rs=null,demoPass='';","var rs=null,BN='';\n// Bù nhìn (chủ trang): app tổng đưa thẻ, máy chủ kiểm tra lại khi reset\naddEventListener('message',function(e){if(e.source!==top||['https://so2nuitruc.github.io','https://kill3394.github.io'].indexOf(e.origin)<0||!e.data||e.data.nt!=='ai')return;var b=String(e.data.bn||'');if(b!==BN){BN=b;if(!BN)rs=null;if(D)render()}});\ntop.postMessage({nt:'ai'},'*');"],
[/  function pw\(id,label\)\{.*\n/,""],
[/    \(D\.mk\?pw\('p1'.*\n/,""],
[/    \(D\.mk\?'':'<div class="row acts"><button data-a="rspw".*\n/,""],
["function doReset(only){\n  var p=rs.p1||'',box=rs;","function doReset(){\n  var box=rs;"],
[/  if\(!p\)return stop\('Hãy nhập mật khẩu'\);\n.*\n.*\n/,""],
["var ids=only?[]:rs.ids.slice(),n=ids.length;","var ids=rs.ids.slice(),n=ids.length;"],
["$('msg').textContent=only?'✓ Đã lưu mật khẩu':'✓ Đã reset '+n+' tem';","$('msg').textContent='✓ Đã reset '+n+' tem';"],
[/    if\(D\.mk&&p!==demoPass\).*\n.*\n/,""],
[".reset({pass:p,ids:ids})",".reset({the:BN,ids:ids})"],
["  var btn='<button class=\"rsopen\"","  var btn=!BN?'':'<button class=\"rsopen\""],
["Ở tab Áo đen, cần mật khẩu.","Ở tab Áo đen, chỉ Bù nhìn mới thấy nút này."],
["    if(a==='rspw')return doReset(true);\n",""],
["if(el.className==='mk'){if(rs)rs[el.dataset.mk]=el.value;return}\n  ",""]
],
hsdGs:[
[/    const props = PropertiesService[\s\S]*?cache\.remove\('sai'\);\n/,""],
["function reset(r) {\n","function reset(r) {\n  if (!buNhin_(r.the)) throw new Error('Chỉ Bù nhìn mới reset được tem. Chọn lại Bù nhìn ở trang chủ.');\n"]
],
ckHtml:[
[/<button id="ownb"[\s\S]*?<\/button>/,""],
[/<div id="ownf"[\s\S]*?<\/div>\n/,""],
[/\$\('ownb'\)\.onclick=[\s\S]*?\n(?=\$\('rf'\)\.onclick)/,"async function chuTrang(the){try{if(await rpc('apiCheck',the)){PIN=the;S.own=true;$('cfg').hidden=false;if(!S.me)S.mt='all';render();loadTabs()}}catch(e){msg('Không kết nối được máy chủ.')}}\n"],
["||!e.data||e.data.nt!=='ai'||!e.data.ten||e.data.ten===S.me)return;","||!e.data||e.data.nt!=='ai')return;if(e.data.bn){if(e.data.bn!==PIN)chuTrang(e.data.bn);return}if(!e.data.ten||e.data.ten===S.me)return;"],
["Cập nhật lịch tuần (chỉ chủ trang)","Cập nhật lịch tuần (chỉ Bù nhìn)"],
["Điều chỉnh thủ công (chỉ chủ trang)","Điều chỉnh thủ công (chỉ Bù nhìn)"],
["Chỉ chủ trang mới khóa hoặc mở khóa","Chỉ Bù nhìn mới khóa hoặc mở khóa"],
["Chỉ chủ trang mới điều chỉnh","Chỉ Bù nhìn mới điều chỉnh"],
["Chỉ chủ trang mới cập nhật","Chỉ Bù nhìn mới cập nhật"],
["các ngày chủ trang đã khóa","các ngày Bù nhìn đã khóa"]
],
ckGs:[
[/  PIN: '[^']*',.*\n/,""],
["function pin_(p) { return String(p) === String(CFG.PIN); }","const pin_ = the => buNhin_(the);"]
]
})
