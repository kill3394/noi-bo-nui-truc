package vn.nuitruc.chuong;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.widget.Button;
import android.widget.CheckBox;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.List;

/** Cài đặt chuông: chọn ca, vị trí, quyền, thử chuông, cập nhật. */
public class CaiDatActivity extends Activity {
    static final int NAU = 0xff4a2c1d, SUA = 0xfff8f0e3, NHAT = 0xfff3e3cc, TRANG = 0xffffffff;
    private final Handler chinh = new Handler(Looper.getMainLooper());
    private LinearLayout khung;
    private boolean dangTai;
    private String baoThu = "";

    static int dp(Context c, int v) { return Math.round(v * c.getResources().getDisplayMetrics().density); }

    static GradientDrawable nen(Context c, int mau) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(mau);
        g.setCornerRadius(dp(c, 14));
        return g;
    }

    static Button nut(Context c, String chu, int mau, int mauChu) {
        Button b = new Button(c);
        b.setText(chu);
        b.setAllCaps(false);
        b.setTextSize(16);
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setTextColor(mauChu);
        b.setBackground(nen(c, mau));
        b.setStateListAnimator(null);
        return b;
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        ScrollView s = new ScrollView(this);
        khung = new LinearLayout(this);
        khung.setOrientation(LinearLayout.VERTICAL);
        int p = dp(this, 16);
        khung.setPadding(p, p, p, p * 2);
        s.addView(khung);
        setContentView(s);
    }

    @Override protected void onStart() { super.onStart(); CapNhat.dangMo++; }
    @Override protected void onStop() { super.onStop(); CapNhat.dangMo--; Kho.henCapNhat(this, 60000); }
    @Override protected void onResume() { super.onResume(); Kho.henLay(this, CauHinh.CHU_KY); tai(); }

    private void tai() {
        if (dangTai) return;
        dangTai = true;
        ve();
        Context c = getApplicationContext();
        new Thread(() -> {
            Kho.capNhat(c);
            CapNhat.xemBan(c);
            chinh.post(() -> { dangTai = false; ve(); });
        }).start();
    }

    private void ve() {
        khung.removeAllViews();
        boolean ca = Kho.coCa(this), tu = Kho.tuCa(this);
        chu("Cài đặt", 24, true);
        chu("Chuông NVL: kêu và rung như báo thức trước khi NVL hết hạn, kể cả khi máy im lặng.", 15, false);

        LinearLayout h = new LinearLayout(this);
        for (boolean co : new boolean[]{true, false}) {
            Button b = nut(this, co ? "Có ca" : "Không có ca", co == ca ? NAU : NHAT, co == ca ? 0xfffff7ea : NAU);
            b.setOnClickListener(v -> { Kho.datCa(this, co); if (co) tai(); else ve(); });
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, dp(this, 56), 1);
            lp.setMargins(co ? 0 : dp(this, 5), 0, co ? dp(this, 5) : 0, 0);
            h.addView(b, lp);
        }
        them(h, 14);

        CheckBox v = new CheckBox(this);
        v.setText("Tự chuyển ca khi tới hoặc rời 2 Núi Trúc (500 m)");
        v.setTextSize(16);
        v.setTextColor(NAU);
        v.setChecked(tu);
        v.setOnCheckedChangeListener((x, bat) -> {
            Kho.nho(this).edit().putBoolean("tuca", bat).remove("noi").remove("vitri").commit();
            if (bat && !coViTri()) requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, 2);
            Kho.henLay(this, CauHinh.CHU_KY);
            tai();
        });
        them(v, 10);
        if (tu) chu(Kho.nho(this).getString("vitri", "Đang xem vị trí…"), 14, false);

        LinearLayout o = the();
        dong(o, "Lịch chuông", 17, true);
        long lay = Kho.nho(this).getLong("lucLay", 0);
        if (!ca) dong(o, "Đang tắt vì bạn chọn Không có ca.", 15, false);
        else {
            List<Kho.Tem> t = Kho.choReo(this);
            if (lay == 0) dong(o, dangTai ? "Đang lấy lịch tem…" : "Chưa lấy được lịch tem. Kiểm tra mạng rồi mở lại app.", 15, false);
            else if (t.isEmpty()) dong(o, "Chưa có NVL nào cần báo trong 2 ngày tới.", 15, false);
            for (int i = 0; i < Math.min(5, t.size()); i++) {
                Kho.Tem x = t.get(i);
                dong(o, "🔔 " + Kho.gio(x.luc) + "  " + x.ten + ", hết hạn " + ngay(x.han) + Kho.gio(x.han), 15, false);
            }
            if (t.size() > 5) dong(o, "và " + (t.size() - 5) + " NVL khác", 15, false);
            if (lay > 0) dong(o, "Cập nhật lúc " + Kho.gio(lay) + (Kho.nho(this).getBoolean("loi", false) && !dangTai ? ". Lần vừa rồi chưa kết nối được, app sẽ tự thử lại." : "."), 13, false);
        }

        LinearLayout k = the();
        dong(k, "Việc cần làm một lần", 17, true);
        List<String> thieu = thieu(this);
        for (String t : thieu) viec(k, t, () -> sua(t));
        if (thieu.isEmpty()) dong(k, "✅ Đã đủ, không cần làm gì thêm.", 15, false);

        Button thu = nut(this, "Thử chuông sau 10 giây", NHAT, NAU);
        thu.setOnClickListener(x -> {
            Kho.henThu(this);
            baoThu = "Hãy để máy im lặng rồi khoá màn hình, chuông sẽ kêu sau 10 giây.";
            ve();
            chinh.postDelayed(() -> { baoThu = ""; ve(); }, 12000);
        });
        them(thu, 16);
        if (!baoThu.isEmpty()) chu(baoThu, 15, true);
        Button ve = nut(this, "Về trang chính", NAU, 0xfffff7ea);
        ve.setOnClickListener(x -> finish());
        them(ve, 10);

        boolean moi = CapNhat.coBanMoi(this);
        chu("Phiên bản " + CapNhat.ten(this) + (moi ? ". Đã có bản mới." : ". App tự cập nhật khi có bản mới."), 13, false);
        if (moi) {
            Button cn = nut(this, "Cập nhật ngay", NHAT, NAU);
            cn.setOnClickListener(x -> { cn.setEnabled(false); cn.setText("Đang cập nhật…"); new Thread(() -> CapNhat.kiemTra(getApplicationContext(), true)).start(); });
            them(cn, 6);
        }
    }

    static final String TB = "Cho phép thông báo", NEN = "Cho phép chạy nền, không để máy tự ngủ app",
        MH = "Cho phép hiện màn hình chuông khi khoá máy", TO = "Tăng âm lượng báo thức, đang ở mức thấp nhất",
        KLP = "Không làm phiền đang chặn cả báo thức", VT = "Cho phép xem vị trí chính xác",
        CN = "Cho phép app tự cập nhật (cài ứng dụng từ nguồn này)",
        VTN = "Vị trí: chọn \"Luôn cho phép\" để tự chuyển ca khi app đóng";

    /** Những việc còn thiếu để chuông chắc chắn kêu. */
    static List<String> thieu(Context c) {
        List<String> k = new ArrayList<>();
        NotificationManager n = c.getSystemService(NotificationManager.class);
        AudioManager a = c.getSystemService(AudioManager.class);
        if (!n.areNotificationsEnabled()) k.add(TB);
        if (!c.getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(c.getPackageName())) k.add(NEN);
        if (Build.VERSION.SDK_INT >= 34 && !n.canUseFullScreenIntent()) k.add(MH);
        if (a.getStreamVolume(AudioManager.STREAM_ALARM) <= (Build.VERSION.SDK_INT >= 28 ? a.getStreamMinVolume(AudioManager.STREAM_ALARM) : 0)) k.add(TO);
        if (n.getCurrentInterruptionFilter() == NotificationManager.INTERRUPTION_FILTER_NONE) k.add(KLP);
        if (!c.getPackageManager().canRequestPackageInstalls()) k.add(CN);
        if (Kho.tuCa(c)) {
            if (!ViTri.quyen(c, Manifest.permission.ACCESS_FINE_LOCATION)) k.add(VT);
            else if (Build.VERSION.SDK_INT >= 29 && !ViTri.quyen(c, Manifest.permission.ACCESS_BACKGROUND_LOCATION)) k.add(VTN);
        }
        return k;
    }

    private void sua(String t) {
        if (t.equals(TB)) mo(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
        else if (t.equals(NEN)) mo(goi(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS));
        else if (t.equals(MH)) mo(goi(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT));
        else if (t.equals(CN)) mo(goi(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES));
        else if (t.equals(VT)) mo(goi(Settings.ACTION_APPLICATION_DETAILS_SETTINGS));
        else if (t.equals(VTN)) requestPermissions(new String[]{Manifest.permission.ACCESS_BACKGROUND_LOCATION}, 3);
        else mo(new Intent(Settings.ACTION_SOUND_SETTINGS));
    }

    private static String ngay(long t) {
        long n = 86400000L, vn = 7 * 3600000L;
        long d = (t + vn) / n - (System.currentTimeMillis() + vn) / n;
        return d == 0 ? "" : d == 1 ? "ngày mai " : "ngày kia ";
    }

    private boolean coViTri() { return ViTri.quyen(this, Manifest.permission.ACCESS_FINE_LOCATION); }
    private Intent goi(String viec) { return new Intent(viec, Uri.parse("package:" + getPackageName())); }
    private void mo(Intent i) {
        try { startActivity(i); }
        catch (ActivityNotFoundException e) { startActivity(goi(Settings.ACTION_APPLICATION_DETAILS_SETTINGS)); }
    }

    private void them(android.view.View v, int tren) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, v instanceof Button && !(v instanceof CheckBox) ? dp(this, 56) : -2);
        lp.topMargin = dp(this, tren);
        khung.addView(v, lp);
    }
    private void chu(String s, int co, boolean dam) { dong(khung, s, co, dam); }
    private void dong(LinearLayout o, String s, int co, boolean dam) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(co);
        t.setTextColor(NAU);
        if (dam) t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(0, dp(this, 4), 0, dp(this, 4));
        o.addView(t);
    }
    private LinearLayout the() {
        LinearLayout o = new LinearLayout(this);
        o.setOrientation(LinearLayout.VERTICAL);
        o.setBackground(nen(this, TRANG));
        int p = dp(this, 14);
        o.setPadding(p, dp(this, 10), p, dp(this, 10));
        them(o, 14);
        return o;
    }
    private void viec(LinearLayout o, String s, Runnable lam) {
        dong(o, "⚠️ " + s, 15, false);
        Button b = nut(this, "Mở cài đặt", NHAT, NAU);
        b.setOnClickListener(v -> lam.run());
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, dp(this, 48));
        lp.bottomMargin = dp(this, 8);
        o.addView(b, lp);
    }

    @Override public void onRequestPermissionsResult(int ma, String[] q, int[] kq) {
        super.onRequestPermissionsResult(ma, q, kq);
        dangTai = false;
        tai();
    }
}
