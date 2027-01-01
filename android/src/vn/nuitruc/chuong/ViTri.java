package vn.nuitruc.chuong;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.Looper;
import android.os.SystemClock;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Tự chuyển ca theo vị trí. Vị trí chỉ so sánh ngay trên máy, không gửi hay lưu lại. */
final class ViTri {
    private ViTri() {}

    static boolean quyen(Context c, String q) { return c.checkSelfPermission(q) == PackageManager.PERMISSION_GRANTED; }

    /** Mỗi lần tới hoặc rời đi chỉ chuyển một lần, nên lựa chọn bấm tay sau đó vẫn được giữ. */
    static void tuChuyen(Context c) {
        Location l = lay(c);
        String chu;
        if (l == null) chu = "Chưa xem được vị trí. Hãy bật định vị và Wi-Fi.";
        else {
            float[] d = new float[1];
            Location.distanceBetween(l.getLatitude(), l.getLongitude(), CauHinh.LAT, CauHinh.LNG, d);
            boolean ngoai = d[0] - l.getAccuracy() > CauHinh.BAN_KINH;
            boolean trong = l.getAccuracy() <= CauHinh.BAN_KINH && d[0] <= CauHinh.BAN_KINH;
            if (!ngoai && !trong) chu = "Vị trí chưa đủ chính xác, sẽ xem lại sau.";
            else {
                chu = (ngoai ? "Máy đang ở ngoài cửa hàng" : "Máy đang ở cửa hàng") + " (lúc " + Kho.gio(System.currentTimeMillis()) + ").";
                String noi = (ngoai ? "ngoai " : "trong ") + new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
                if (!noi.equals(Kho.nho(c).getString("noi", "")))
                    Kho.nho(c).edit().putString("noi", noi).putBoolean("ca", !ngoai).commit();
            }
        }
        Kho.nho(c).edit().putString("vitri", chu).commit();
    }

    private static String oKq = "";
    private static long oLuc;
    private static boolean oDang;
    /** "1" máy ở quán, "0" ở ngoài, "" chưa biết (đang xem, hỏi lại sau một giây). Kết quả chỉ nằm trong bộ nhớ app, dùng để ghi địa chỉ quán lên ảnh. */
    static synchronized String oQuan(Context c) {
        if (!oKq.isEmpty() && SystemClock.elapsedRealtime() - oLuc < 60000) return oKq;
        if (!oDang) {
            oDang = true;
            new Thread(() -> {
                Location l = null;
                try { l = lay(c); } catch (RuntimeException e) { android.util.Log.w("ChuongNVL", "oQuan", e); }
                String k = "";
                if (l != null && SystemClock.elapsedRealtimeNanos() - l.getElapsedRealtimeNanos() < 300000000000L) {
                    float[] d = new float[1];
                    Location.distanceBetween(l.getLatitude(), l.getLongitude(), CauHinh.LAT, CauHinh.LNG, d);
                    k = l.getAccuracy() <= CauHinh.BAN_KINH && d[0] <= CauHinh.BAN_KINH ? "1" : d[0] - l.getAccuracy() > CauHinh.BAN_KINH ? "0" : "";
                }
                synchronized (ViTri.class) { oKq = k; oLuc = SystemClock.elapsedRealtime(); oDang = false; }
                if (k.equals("1")) AnhHuy.danhTrong(c);
            }).start();
        }
        return "";
    }

    private static Location lay(Context c) {
        boolean tinh = quyen(c, Manifest.permission.ACCESS_FINE_LOCATION);
        if (!tinh && !quyen(c, Manifest.permission.ACCESS_COARSE_LOCATION)) return null;
        LocationManager m = c.getSystemService(LocationManager.class);
        final Location[] tot = new Location[1];
        final boolean[] coMoi = new boolean[1];
        final CountDownLatch xong = new CountDownLatch(1);
        LocationListener nghe = new LocationListener() {
            @Override public void onLocationChanged(Location l) {
                // Lúc app đóng, Android có thể trả vị trí cũ trước; vị trí quá 1 phút thì đợi thêm
                boolean moi = SystemClock.elapsedRealtimeNanos() - l.getElapsedRealtimeNanos() < 60000000000L;
                if (tot[0] == null || moi && (!coMoi[0] || l.getAccuracy() < tot[0].getAccuracy())) { tot[0] = l; coMoi[0] = moi; }
                if (moi && l.getAccuracy() <= 150) xong.countDown();
            }
            @Override public void onProviderEnabled(String p) {}
            @Override public void onProviderDisabled(String p) {}
            @Override public void onStatusChanged(String p, int s, Bundle b) {}
        };
        try {
            for (String p : m.getProviders(true)) {
                if (p.equals(LocationManager.PASSIVE_PROVIDER) || (!tinh && p.equals(LocationManager.GPS_PROVIDER))) continue;
                m.requestLocationUpdates(p, 1000, 0, nghe, Looper.getMainLooper());
            }
            xong.await(15, TimeUnit.SECONDS);
        } catch (Exception e) { android.util.Log.w("ChuongNVL", "viTri", e); }
        m.removeUpdates(nghe);
        return tot[0];
    }
}
