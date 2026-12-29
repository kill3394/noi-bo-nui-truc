package vn.nuitruc.chuong;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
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
import java.util.List;
import org.json.JSONObject;

/** App tổng: mở trang web nên giao diện và danh sách app con đổi là có ngay. */
public class MainActivity extends Activity {
    static final String TEM = "vn.nuitruc.chuong.TEM", YKIEN = "vn.nuitruc.chuong.MO_YKIEN";
    private WebView web;
    private LinearLayout mat;
    private boolean loi;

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
        web.setWebChromeClient(new WebChromeClient()); // để hộp thoại của trang hoạt động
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

    private void tai(Intent i) {
        loi = false;
        web.loadUrl(CauHinh.APP + (i == null ? "" : TEM.equals(i.getAction()) ? "#thongbao" : YKIEN.equals(i.getAction()) ? "#ykien" : ""));
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (TEM.equals(i.getAction()) || YKIEN.equals(i.getAction())) tai(i);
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

    /** Trang web gọi được đúng ba việc này. */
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
        @JavascriptInterface public void caiDat() { runOnUiThread(() -> startActivity(new Intent(MainActivity.this, CaiDatActivity.class))); }
    }

    @Override protected void onStart() {
        super.onStart();
        CapNhat.dangMo++;
        Kho.henLay(this, CauHinh.CHU_KY);
        Kho.henYKien(this, CauHinh.CHU_KY);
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
