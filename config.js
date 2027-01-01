// DANH SÁCH APP CON — thêm app mới: sao chép 1 khối { ... } rồi sửa tên và link /exec
// App con có dữ liệu chưa lưu: gửi top.postMessage({nt:'chualuu',co:true},'*'), app tổng sẽ hỏi app con ({nt:'thoat'}) trước khi rời; xem hàm roi() trong index.html
// App con mới: thêm dòng <script src="https://so2nuitruc.github.io/noi-bo-nui-truc/lui.js"></script> trước </body> và một mục cho app đó trong lui.js, để vuốt quay lại đúng chỗ
// icon: "hsd", "vesinh", "ykien", "huongdan", "ketca", "hanghoa" (icon vẽ sẵn trong index.html) hoặc một emoji
window.APPS = [
  {
    ten: "Kiểm soát HSD",
    mota: "Tem hạn sử dụng nguyên liệu",
    icon: "hsd",
    link: "https://script.google.com/macros/s/AKfycbzGTxJW3kd-Y_nOGbSeKUs8-e4NmhNjui-AxvyWupctEVTe4g3jQum8uSRzf-2ihQujTw/exec",
    giu: true,
    thongbao: true // app này gửi thông báo điện thoại
  },
  {
    ten: "Checklist vệ sinh",
    mota: "Phân công và đánh dấu vệ sinh",
    icon: "vesinh",
    link: "https://script.google.com/macros/s/AKfycbxMfvA0T0uz8sX5jOHMZHSxOoIuwE8xkQtp6bjHkzv8QPkEazUjEZJxMJ7PQvULLdl0/exec",
    giu: true,
    nhansu: true // app này đọc file Lịch làm, trả danh sách tên cho màn hình "Bạn là ai"
  },
  {
    ten: "Ném đá giấu tay",
    mota: "Góp ý ẩn danh và bình luận",
    icon: "ykien",
    link: "https://script.google.com/macros/s/AKfycbwLy-RHh1fgL9zuMBqnB00N5aoeWn-lZrNVUY5MGu0v-axQOoFJlcTAAsq_f-cqk4Z63Q/exec",
    gopy: true, // app này báo khi có ý kiến hoặc bình luận mới
    giu: true
  },
  {
    ten: "Tài liệu hướng dẫn",
    mota: "Quy trình từng bước, có hình",
    icon: "huongdan",
    link: "https://script.google.com/macros/s/AKfycbw1XEqb2VdW9hAg6AwH9jAlTpMj0g7Zd0avF41b3LKVoYIAZCLcqUPDjZ8hfcv6pOMk8Q/exec"
  },
  {
    ten: "Báo cáo kết ca",
    mota: "Chụp POS, tính tiền dư trong ca",
    icon: "ketca",
    link: "https://script.google.com/macros/s/AKfycbwRlRJRHVU_CECwhMJ00Cs-XD72wamGhstQYVDdpJmSfitNNGRYNXul-fhLe24wDvYzSw/exec"
  },
  {
    ten: "Hàng hóa",
    mota: "Xuất, nhập điều chuyển và tồn kho",
    icon: "hanghoa",
    link: "https://script.google.com/macros/s/AKfycbyXgaAbTPdaLpI57cI8FTExGdS4JA7JXaNUfM506GCnXG1irTiOgYkBuA3vXum0NtCfgA/exec",
    giu: true // cất sẵn phía sau khi rời, mở lại là hiện ngay; trang phải hiểu {nt:"ve0"}, xem catSan() trong index.html
  }
];
// VỊ TRÍ CỬA HÀNG — máy ở trong bán kính này (mét) thì app tự chọn "Có ca", ra ngoài thì "Không có ca"
window.CUA_HANG = { ten: "2 Núi Trúc", lat: 21.0315238, lng: 105.8212364, banKinh: 500 };
