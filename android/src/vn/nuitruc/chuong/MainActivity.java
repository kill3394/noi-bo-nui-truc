package vn.nuitruc.chuong;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.provider.MediaStore;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONObject;

/** App tổng: mở trang web nên giao diện và danh sách app con đổi là có ngay. */
public class MainActivity extends Activity {
    static final String TEM = "vn.nuitruc.chuong.TEM", YKIEN = "vn.nuitruc.chuong.MO_YKIEN", TAG = "vn.nuitruc.chuong.MO_TAG", HUY = "vn.nuitruc.chuong.MO_HUY", MUC = "muc";
    private WebView web;
    private LinearLayout mat;
    private boolean loi;
    private ValueCallback<Uri[]> choAnh; // trang web đang chờ ảnh
    private static final int CHUP = 11, CHON = 12;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        FrameLayout f = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(CaiDatActivity.SUA);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
        web.setWebChromeClient(new WebChromeClient() { // để hộp thoại của trang hoạt động
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                traAnh();
                choAnh = cb;
                if (!(p.isCaptureEnabled() && chup()) && !chon(p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE, bangTinh(p))) traAnh();
                return true;
            }
        });
        web.addJavascriptInterface(new Cau(), "NuiTruc");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (!r.isForMainFrame() || r.getUrl().toString().startsWith(CauHinh.APP)) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { /* không có app nào mở được */ }
                return true;
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) { loi = true; mat.setVisibility(View.VISIBLE); }
            }
            @Override public void onPageFinished(WebView v, String u) { if (!loi) mat.setVisibility(View.GONE); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        f.addView(web);
        f.addView(matMang());
        setContentView(f);
        tai(getIntent());
        if (b == null && Build.VERSION.SDK_INT >= 33 && !ViTri.quyen(this, Manifest.permission.POST_NOTIFICATIONS))
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
    }

    /** Mở máy ảnh có sẵn của điện thoại, ảnh ghi vào bộ nhớ tạm của app nên không nằm trong Thư viện. */
    private boolean chup() {
        AnhTam.tep(this).delete();
        return mo(mayAnh(), CHUP);
    }
    static Intent mayAnh() {
        Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, AnhTam.LINK)
            .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        i.setClipData(ClipData.newRawUri("", AnhTam.LINK));
        return i;
    }
    /** Trang cần file .xlsx (báo cáo FABI) chứ không phải ảnh. */
    private static boolean bangTinh(WebChromeClient.FileChooserParams p) {
        for (String s : p.getAcceptTypes()) if (s != null && (s.contains("xlsx") || s.contains("spreadsheetml"))) return true;
        return false;
    }
    private boolean chon(boolean nhieu, boolean bang) {
        // File tải từ trình duyệt hay Zalo nhiều khi không ghi đúng loại, nên cho hiện mọi file; trang tự kiểm nội dung
        return mo(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(bang ? "*/*" : "image/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, nhieu), CHON);
    }
    private boolean mo(Intent i, int ma) {
        try { startActivityForResult(i, ma); return true; } catch (ActivityNotFoundException | SecurityException e) { return false; }
    }
    private void traAnh(Uri... u) {
        if (choAnh != null) choAnh.onReceiveValue(u.length == 0 ? null : u);
        choAnh = null;
    }
    @Override protected void onActivityResult(int ma, int kq, Intent d) {
        super.onActivityResult(ma, kq, d);
        if (ma == CHUP) { if (kq == RESULT_OK && AnhTam.tep(this).length() > 0) traAnh(AnhTam.LINK); else traAnh(); }
        else if (ma == CHON) {
            List<Uri> l = kq == RESULT_OK && d != null ? daChon(d) : new ArrayList<Uri>();
            ValueCallback<Uri[]> cho = choAnh;
            if (l.isEmpty()) { traAnh(); return; }
            new Thread(() -> { // chép ngoài luồng chính để app không đứng khi chọn nhiều ảnh
                Uri[] u = AnhTam.chep(getApplicationContext(), l);
                runOnUiThread(() -> { if (cho == choAnh) traAnh(u); });
            }).start();
        }
    }
    /** Chọn nhiều tấm thì ảnh nằm trong ClipData, chọn một tấm thì có thể chỉ có getData. */
    private static List<Uri> daChon(Intent d) {
        List<Uri> l = new ArrayList<>();
        ClipData c = d.getClipData();
        if (c != null) for (int i = 0; i < c.getItemCount(); i++) if (c.getItemAt(i).getUri() != null) l.add(c.getItemAt(i).getUri());
        if (l.isEmpty() && d.getData() != null) l.add(d.getData());
        return l;
    }

    private void tai(Intent i) {
        loi = false;
        web.loadUrl(CauHinh.APP + (i == null ? "" : TEM.equals(i.getAction()) ? "#thongbao" : YKIEN.equals(i.getAction()) ? "#ykien" : TAG.equals(i.getAction()) ? "#tag" : HUY.equals(i.getAction()) ? "#" + (AnhHuy.laMuc(i.getStringExtra(MUC)) ? i.getStringExtra(MUC) : "huy") : ""));
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (TEM.equals(i.getAction()) || YKIEN.equals(i.getAction()) || TAG.equals(i.getAction()) || HUY.equals(i.getAction())) tai(i);
    }

    private View matMang() {
        mat = new LinearLayout(this);
        mat.setOrientation(LinearLayout.VERTICAL);
        mat.setGravity(Gravity.CENTER);
        mat.setBackgroundColor(CaiDatActivity.SUA);
        int p = CaiDatActivity.dp(this, 24);
        mat.setPadding(p, p, p, p);
        TextView t = new TextView(this);
        t.setText("Chưa kết nối được. Kiểm tra mạng rồi bấm Thử lại.\nChuông NVL vẫn chạy theo lịch đã lưu.");
        t.setTextSize(17);
        t.setTextColor(CaiDatActivity.NAU);
        t.setGravity(Gravity.CENTER);
        mat.addView(t);
        Button lai = CaiDatActivity.nut(this, "Thử lại", CaiDatActivity.NAU, 0xfffff7ea);
        lai.setOnClickListener(v -> tai(null));
        Button cd = CaiDatActivity.nut(this, "Cài đặt", CaiDatActivity.NHAT, CaiDatActivity.NAU);
        cd.setOnClickListener(v -> startActivity(new Intent(this, CaiDatActivity.class)));
        for (Button b : new Button[]{lai, cd}) {
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, CaiDatActivity.dp(this, 56));
            lp.topMargin = CaiDatActivity.dp(this, 14);
            mat.addView(b, lp);
        }
        mat.setVisibility(View.GONE);
        return mat;
    }

    /** Trang web gọi được đúng các việc này. */
    private final class Cau {
        @JavascriptInterface public String trangThai() {
            Context c = getApplicationContext();
            try {
                List<Kho.Tem> t = Kho.choReo(c);
                return new JSONObject().put("ca", Kho.coCa(c)).put("ke", t.isEmpty() ? "" : Kho.gio(t.get(0).luc))
                    .put("thieu", CaiDatActivity.thieu(c).size()).toString();
            } catch (Exception e) { return "{\"ca\":" + Kho.coCa(c) + "}"; }
        }
        @JavascriptInterface public void daXemYKien(String luc) {
            try { YKien.daXem(getApplicationContext(), Long.parseLong(luc)); } catch (NumberFormatException e) { /* trang gửi sai thì bỏ qua */ }
        }
        @JavascriptInterface public void tag(String chu) {
            try { Tag.nhan(getApplicationContext(), chu); } catch (Exception e) { android.util.Log.w("ChuongNVL", "tag", e); }
        }
        /** Ảnh trang vẽ ra: viec là luu, chiase hoặc chep. Trả về "ok" hoặc câu báo lỗi. */
        @JavascriptInterface public String anh(String viec, String ten, String b64) {
            try { return AnhRa.lam(MainActivity.this, viec, ten, b64); }
            catch (Exception e) { android.util.Log.w("ChuongNVL", "anh", e); return "Máy chưa cho làm việc này."; }
        }
        /** Ảnh vừa sao chép trong máy, trang gọi khi người dùng bấm nút Dán ảnh. */
        @JavascriptInterface public String danAnh() {
            try { return AnhRa.dan(MainActivity.this); }
            catch (Exception e) { android.util.Log.w("ChuongNVL", "dan", e); return "{\"loi\":\"Máy chưa cho đọc ảnh đã sao chép.\"}"; }
        }
        /** Ảnh hàng chụp từ widget: danh sách giờ chụp, mục của ảnh (huy, xuat, nhap, rỗng là chưa chọn), đọc một ảnh (base64 JPEG), xoá ảnh đã nhập, đặt widget ra màn hình. */
        @JavascriptInterface public String anhHuy() { return AnhHuy.json(getApplicationContext()); }
        @JavascriptInterface public String docAnhHuy(String ma) {
            try { return AnhHuy.doc(getApplicationContext(), ma); } catch (Exception | OutOfMemoryError e) { android.util.Log.w("ChuongNVL", "anhHuy", e); return ""; }
        }
        @JavascriptInterface public String mucAnhHuy(String ma) { return AnhHuy.muc(getApplicationContext(), ma); }
        @JavascriptInterface public boolean noiAnhHuy(String ma) { return AnhHuy.trong(getApplicationContext(), ma); }
        @JavascriptInterface public String oQuan() { return ViTri.oQuan(getApplicationContext()); }
        @JavascriptInterface public void xoaAnhHuy(String ma) { AnhHuy.xoa(getApplicationContext(), ma); }
        @JavascriptInterface public boolean themWidget(boolean ngang) { return Widget.them(getApplicationContext(), ngang); }
        @JavascriptInterface public void caiDat() { runOnUiThread(() -> startActivity(new Intent(MainActivity.this, CaiDatActivity.class))); }
    }

    @Override protected void onStart() {
        super.onStart();
        CapNhat.dangMo++;
        Kho.henLay(this, CauHinh.CHU_KY);
        Kho.henYKien(this, CauHinh.chuKyTin(this));
        Context c = getApplicationContext();
        new Thread(() -> { Kho.capNhat(c); CapNhat.xemBan(c); }).start();
    }
    // Rời app một phút thì mới cài bản mới, để không bị ngắt giữa chừng
    @Override protected void onStop() { super.onStop(); CapNhat.dangMo--; Kho.henCapNhat(this, 60000); }

    @Override public void onBackPressed() {
        if (mat.getVisibility() != View.VISIBLE && web.canGoBack()) web.goBack();
        else moveTaskToBack(true);
    }

    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
