package vn.nuitruc.chuong;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import org.json.JSONObject;

/** Tự cập nhật: đọc app/ban.json trên trang app tổng, tải APK, kiểm tra mã băm và chữ ký rồi cài. */
final class CapNhat {
    static volatile int dangMo; // số màn hình của app đang hiện
    private CapNhat() {}

    @SuppressWarnings("deprecation")
    private static PackageInfo toi(Context c) {
        try { return c.getPackageManager().getPackageInfo(c.getPackageName(), kyCo()); }
        catch (PackageManager.NameNotFoundException e) { throw new IllegalStateException(e); }
    }
    @SuppressWarnings("deprecation")
    private static int kyCo() { return Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES; }
    @SuppressWarnings("deprecation")
    private static Signature[] ky(PackageInfo p) {
        if (Build.VERSION.SDK_INT < 28) return p.signatures;
        return p.signingInfo == null ? null : p.signingInfo.getApkContentsSigners();
    }

    static String ten(Context c) { return toi(c).versionName; }
    @SuppressWarnings("deprecation")
    static int ma(Context c) { return toi(c).versionCode; }
    static boolean coBanMoi(Context c) { return Kho.nho(c).getInt("banMoi", 0) > ma(c); }

    private static byte[] tai(String url, int toiDa) throws Exception {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        try {
            h.setUseCaches(false);
            h.setConnectTimeout(12000);
            h.setReadTimeout(20000);
            if (h.getResponseCode() != 200) throw new Exception("HTTP " + h.getResponseCode());
            InputStream in = h.getInputStream();
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) {
                o.write(b, 0, n);
                if (o.size() > toiDa) throw new Exception("file quá lớn");
            }
            return o.toByteArray();
        } finally { h.disconnect(); }
    }

    /** Chỉ xem có bản mới không, chưa tải. Trả về null nếu không có. */
    static JSONObject xemBan(Context c) {
        try {
            JSONObject b = new JSONObject(new String(tai(CauHinh.APP + "app/ban.json?t=" + System.currentTimeMillis() / 60000, 10000), "UTF-8"));
            Kho.nho(c).edit().putInt("banMoi", b.getInt("ma")).apply();
            return b.getInt("ma") > ma(c) ? b : null;
        } catch (Exception e) { android.util.Log.w("ChuongNVL", "xemBan", e); return null; }
    }

    static synchronized void kiemTra(Context c, boolean tay) {
        JSONObject ban = xemBan(c);
        if (ban == null || (!tay && ban(c))) return;
        try {
            // Máy này đòi bấm xác nhận: chỉ nhắc một lần mỗi ngày
            if (!tay && Kho.nho(c).getInt("nhacMa", 0) == ban.getInt("ma")
                && System.currentTimeMillis() - Kho.nho(c).getLong("nhacLuc", 0) < 86400000L) return;
            byte[] apk = tai(CauHinh.APP + "app/NuiTruc.apk?v=" + ban.getInt("ma"), 50 << 20);
            StringBuilder bam = new StringBuilder();
            for (byte x : MessageDigest.getInstance("SHA-256").digest(apk)) bam.append(String.format("%02x", x));
            if (!bam.toString().equals(ban.getString("sha256"))) throw new Exception("sai mã băm");
            File f = new File(c.getCacheDir(), "moi.apk");
            try (OutputStream o = new FileOutputStream(f)) { o.write(apk); }
            kiemChuKy(c, f, ban.getInt("ma"));
            if (!tay && ban(c)) return;
            cai(c, f);
        } catch (Exception e) { android.util.Log.w("ChuongNVL", "capNhat", e); }
    }

    /** Đang dùng app, đang reo hoặc sắp tới giờ reo thì chưa cài. */
    private static boolean ban(Context c) {
        List<Kho.Tem> t = Kho.choReo(c);
        return dangMo > 0 || ReoService.dangReo || (Kho.coCa(c) && !t.isEmpty() && t.get(0).luc - System.currentTimeMillis() < 120000);
    }

    @SuppressWarnings("deprecation")
    private static void kiemChuKy(Context c, File f, int ma) throws Exception {
        PackageInfo p = c.getPackageManager().getPackageArchiveInfo(f.getPath(), kyCo());
        if (p == null || !c.getPackageName().equals(p.packageName) || p.versionCode != ma) throw new Exception("không đúng app");
        Signature[] a = ky(p), b = ky(toi(c));
        if (a == null || b == null || a.length == 0 || !new HashSet<>(Arrays.asList(a)).equals(new HashSet<>(Arrays.asList(b)))) throw new Exception("sai chữ ký");
    }

    private static void cai(Context c, File f) throws Exception {
        PackageInstaller i = c.getPackageManager().getPackageInstaller();
        for (PackageInstaller.SessionInfo s : i.getMySessions()) try { i.abandonSession(s.getSessionId()); } catch (Exception e) { /* phiên cũ đã xong */ }
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(c.getPackageName());
        p.setSize(f.length());
        if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = i.createSession(p);
        try (PackageInstaller.Session s = i.openSession(id)) {
            try (InputStream in = new FileInputStream(f); OutputStream o = s.openWrite("app", 0, f.length())) {
                byte[] b = new byte[16384];
                for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
                s.fsync(o);
            }
            s.commit(PendingIntent.getBroadcast(c, 9, new Intent(c, KetQuaCai.class),
                PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender());
        }
    }

    /** Máy không cho cài ngầm: đang mở app thì hiện hộp xác nhận, không thì để thông báo chờ bấm. */
    static void canBam(Context c, Intent hoi) {
        Kho.nho(c).edit().putInt("nhacMa", Kho.nho(c).getInt("banMoi", 0)).putLong("nhacLuc", System.currentTimeMillis()).apply();
        hoi.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        if (dangMo > 0) { c.startActivity(hoi); return; }
        NotificationManager n = c.getSystemService(NotificationManager.class);
        n.createNotificationChannel(new NotificationChannel("capnhat", "Cập nhật app", NotificationManager.IMPORTANCE_DEFAULT));
        n.notify(4, new Notification.Builder(c, "capnhat").setSmallIcon(R.drawable.ic_chuong).setColor(0xff4a2c1d)
            .setContentTitle("App Núi Trúc có bản mới").setContentText("Bấm vào đây rồi chọn Cập nhật.").setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(c, 8, hoi, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
    }
}
