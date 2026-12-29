package vn.nuitruc.chuong;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONObject;

/** Trạng thái lưu trên máy, lấy lịch tem và đặt giờ reo. */
final class Kho {
    static final String LAY = "vn.nuitruc.chuong.LAY", REO = "vn.nuitruc.chuong.REO", THU = "vn.nuitruc.chuong.THU",
        CAPNHAT = "vn.nuitruc.chuong.CAPNHAT", YKIEN = "vn.nuitruc.chuong.YKIEN";

    static final class Tem {
        String id, ten, khu;
        long han, luc;
        String khoa() { return id + "@" + han; }
    }

    private Kho() {}

    static SharedPreferences nho(Context c) { return c.getSharedPreferences("chuong", Context.MODE_PRIVATE); }
    static boolean coCa(Context c) { return nho(c).getBoolean("ca", true); }
    static boolean tuCa(Context c) { return nho(c).getBoolean("tuca", false); }

    static void datCa(Context c, boolean ca) {
        nho(c).edit().putBoolean("ca", ca).apply();
        henReo(c);
        henLay(c, CauHinh.CHU_KY);
    }

    static String gio(long t) {
        SimpleDateFormat f = new SimpleDateFormat("HH:mm", Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        return f.format(new Date(t));
    }

    static synchronized boolean layLich(Context c, int cho) {
        try {
            JSONObject r = new JSONObject(goi(CauHinh.HSD, "{\"type\":\"lich\"}", cho));
            if (!r.getBoolean("ok")) throw new Exception("ok=false");
            nho(c).edit().putString("lich", r.getJSONArray("tem").toString())
                .putLong("lucLay", System.currentTimeMillis()).putBoolean("loi", false).apply();
            return true;
        } catch (Exception e) {
            android.util.Log.w("ChuongNVL", "layLich", e);
            nho(c).edit().putBoolean("loi", true).apply();
            return false;
        }
    }

    // Apps Script trả lời POST bằng chuyển hướng sang một địa chỉ khác, phải đọc tiếp bằng GET
    static String goi(String url, String than, int cho) throws Exception {
        byte[] gui = than.getBytes("UTF-8");
        for (int i = 0; i < 5; i++) {
            HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
            try {
                h.setInstanceFollowRedirects(false);
                h.setConnectTimeout(cho);
                h.setReadTimeout(cho);
                if (gui != null) {
                    h.setDoOutput(true);
                    h.setRequestProperty("Content-Type", "text/plain;charset=utf-8");
                    h.getOutputStream().write(gui);
                }
                int ma = h.getResponseCode();
                if (ma >= 300 && ma < 400) {
                    url = new URL(new URL(url), h.getHeaderField("Location")).toString();
                    gui = null;
                    continue;
                }
                if (ma != 200) throw new Exception("HTTP " + ma);
                InputStream in = h.getInputStream();
                ByteArrayOutputStream o = new ByteArrayOutputStream();
                byte[] b = new byte[8192];
                for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
                return o.toString("UTF-8");
            } finally { h.disconnect(); }
        }
        throw new Exception("chuyển hướng quá nhiều");
    }

    /** Tem chưa hết hạn và chưa reo trên máy này, sớm nhất trước. */
    static List<Tem> choReo(Context c) {
        List<Tem> kq = new ArrayList<>();
        try {
            long now = System.currentTimeMillis();
            JSONObject da = new JSONObject(nho(c).getString("daReo", "{}"));
            JSONArray a = new JSONArray(nho(c).getString("lich", "[]"));
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                Tem t = new Tem();
                t.id = o.getString("id");
                t.ten = o.getString("ten");
                t.khu = o.optString("khu");
                t.han = o.getLong("han");
                t.luc = o.getLong("luc");
                if (t.han > now && !da.has(t.khoa())) kq.add(t);
            }
        } catch (Exception e) { android.util.Log.w("ChuongNVL", "choReo", e); }
        Collections.sort(kq, (x, y) -> Long.compare(x.luc, y.luc));
        return kq;
    }

    static List<Tem> denGio(Context c) {
        List<Tem> kq = new ArrayList<>();
        long now = System.currentTimeMillis();
        for (Tem t : choReo(c)) if (t.luc <= now + 1000) kq.add(t);
        return kq;
    }

    static void danhDau(Context c, List<Tem> tem) {
        try {
            long now = System.currentTimeMillis();
            JSONObject cu = new JSONObject(nho(c).getString("daReo", "{}")), moi = new JSONObject();
            JSONArray k = cu.names();
            for (int i = 0; k != null && i < k.length(); i++)
                if (cu.getLong(k.getString(i)) > now) moi.put(k.getString(i), cu.getLong(k.getString(i)));
            for (Tem t : tem) moi.put(t.khoa(), t.han);
            nho(c).edit().putString("daReo", moi.toString()).commit();
        } catch (Exception e) { android.util.Log.w("ChuongNVL", "danhDau", e); }
    }

    private static PendingIntent pi(Context c, String viec) {
        return PendingIntent.getBroadcast(c, 0, new Intent(c, Hen.class).setAction(viec),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void baoThuc(Context c, long luc, PendingIntent p) {
        PendingIntent mo = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        c.getSystemService(AlarmManager.class).setAlarmClock(new AlarmManager.AlarmClockInfo(luc, mo), p);
    }

    /** Đặt báo thức hệ thống cho tem gần nhất; không có ca thì gỡ. */
    static void henReo(Context c) {
        PendingIntent p = pi(c, REO);
        List<Tem> t = coCa(c) ? choReo(c) : new ArrayList<>();
        if (t.isEmpty()) c.getSystemService(AlarmManager.class).cancel(p);
        else baoThuc(c, Math.max(System.currentTimeMillis() + 1000, t.get(0).luc), p);
    }

    static void henThu(Context c) { baoThuc(c, System.currentTimeMillis() + 10000, pi(c, THU)); }

    /** Hẹn lần lấy lịch kế tiếp; không có ca và không tự chuyển ca thì ngừng hẳn cho đỡ pin. */
    static void henLay(Context c, long sau) {
        AlarmManager a = c.getSystemService(AlarmManager.class);
        PendingIntent p = pi(c, LAY);
        if (!coCa(c) && !tuCa(c)) { a.cancel(p); return; }
        a.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + sau, p);
    }

    /** Hẹn lần kiểm tra bản mới kế tiếp, luôn chạy dù có ca hay không. */
    static void henCapNhat(Context c, long sau) {
        c.getSystemService(AlarmManager.class).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + sau, pi(c, CAPNHAT));
    }

    /** Hẹn lần hỏi ý kiến mới kế tiếp, luôn chạy dù có ca hay không. */
    static void henYKien(Context c, long sau) {
        c.getSystemService(AlarmManager.class).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + sau, pi(c, YKIEN));
    }

    /** Xem vị trí nếu bật tự chuyển, lấy lịch nếu có ca, rồi đặt lại giờ reo. Gọi ngoài luồng chính. */
    static void capNhat(Context c) {
        if (tuCa(c)) ViTri.tuChuyen(c);
        if (coCa(c)) layLich(c, 12000);
        henReo(c);
    }
}
