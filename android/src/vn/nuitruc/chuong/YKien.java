package vn.nuitruc.chuong;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import org.json.JSONObject;

/** Thông báo thường khi app con Chưng cầu dân ý có ý kiến hoặc bình luận mới, không phụ thuộc ca làm. */
final class YKien {
    private static final int SO = 6;
    private YKien() {}

    /** Hỏi máy chủ có gì mới từ lần trước. Lần đầu chỉ ghi mốc, không báo chuyện cũ. Gọi ngoài luồng chính. */
    static synchronized void kiemTra(Context c) {
        try {
            long tu = Kho.nho(c).getLong("ykLuc", -1);
            JSONObject r = new JSONObject(Kho.goi(CauHinh.YKIEN, "{\"type\":\"moi\",\"tu\":" + Math.max(tu, 0) + "}", 15000));
            if (!r.getBoolean("ok")) throw new Exception("ok=false");
            // Trong lúc hỏi, người dùng có thể vừa xem xong trong app
            if (!ghi(c, r.getLong("luc")) || tu < 0 || r.getInt("yKien") + r.getInt("binhLuan") == 0) return;
            NotificationManager n = c.getSystemService(NotificationManager.class);
            // Chỉ rung, không chuông. Android không cho đổi âm của kênh đã tạo nên bỏ kênh cũ "ykien", dùng kênh mới
            n.deleteNotificationChannel("ykien");
            NotificationChannel k = new NotificationChannel("ykien2", "Ý kiến và bình luận mới (chỉ rung)", NotificationManager.IMPORTANCE_DEFAULT);
            k.setSound(null, null);
            k.enableVibration(true);
            k.setVibrationPattern(new long[]{0, 350, 200, 350});
            n.createNotificationChannel(k);
            Intent mo = new Intent(c, MainActivity.class).setAction(MainActivity.YKIEN).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            String chu = r.getString("noiDung");
            n.notify(SO, new Notification.Builder(c, "ykien2").setSmallIcon(R.drawable.ic_chuong).setColor(0xff4a2c1d)
                .setContentTitle(r.getString("tieuDe")).setContentText(chu).setStyle(new Notification.BigTextStyle().bigText(chu))
                .setAutoCancel(true).setContentIntent(PendingIntent.getActivity(c, SO, mo, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
        } catch (Exception e) { android.util.Log.w("ChuongNVL", "yKien", e); }
    }

    /** Trang web báo người dùng đã xem tới mốc này. */
    static void daXem(Context c, long luc) {
        ghi(c, luc);
        c.getSystemService(NotificationManager.class).cancel(SO);
    }

    private static boolean ghi(Context c, long luc) {
        synchronized (Kho.class) {
            if (luc <= Kho.nho(c).getLong("ykLuc", -1)) return false;
            Kho.nho(c).edit().putLong("ykLuc", luc).commit();
            return true;
        }
    }
}
