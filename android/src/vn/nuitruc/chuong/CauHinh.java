package vn.nuitruc.chuong;

/** Những thứ có thể cần đổi sau này. */
final class CauHinh {
    static final String HSD = "https://script.google.com/macros/s/AKfycbzGTxJW3kd-Y_nOGbSeKUs8-e4NmhNjui-AxvyWupctEVTe4g3jQum8uSRzf-2ihQujTw/exec";
    static final String YKIEN = "https://script.google.com/macros/s/AKfycbwLy-RHh1fgL9zuMBqnB00N5aoeWn-lZrNVUY5MGu0v-axQOoFJlcTAAsq_f-cqk4Z63Q/exec"; // Chưng cầu dân ý
    static final String APP = "https://so2nuitruc.github.io/noi-bo-nui-truc/";
    static final double LAT = 21.0315238, LNG = 105.8212364; // 2 Núi Trúc
    static final float BAN_KINH = 500;       // mét
    static final long CHU_KY = 15 * 60000L;  // bao lâu lấy lịch tem một lần
    static final long CHU_KY_CA = 5 * 60000L; // trong ca thì hỏi tag, ý kiến mới dày hơn
    static long chuKyTin(android.content.Context c) { return Kho.coCa(c) ? CHU_KY_CA : CHU_KY; }
    static final long CAP_NHAT = 3 * 3600000L; // bao lâu kiểm tra bản mới một lần
    static final long REO_TOI_DA = 5 * 60000L;
    private CauHinh() {}
}
