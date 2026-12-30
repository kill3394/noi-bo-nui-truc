package vn.nuitruc.chuong;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.service.notification.StatusBarNotification;
import java.util.LinkedHashSet;
import org.json.JSONArray;
import org.json.JSONObject;

/** Thông báo khi người dùng máy này được tag trong một app con, kể cả lúc app đóng, không phụ thuộc ca làm. */
final class Tag {
    private static final int SO = 7, NHO = 200;
    private Tag() {}

    /** Trang web cho biết ai đang dùng máy ({ten} hoặc {bn}) và mã các tag đã hiện trong trang hoặc do chính máy này gửi (xem). */
    static void nhan(Context c, String chu) throws Exception {
        JSONObject o = new JSONObject(chu), ai = new JSONObject();
        if (!o.optString("bn").isEmpty()) ai.put("bn", o.getString("bn"));
        else if (!o.optString("ten").isEmpty()) ai.put("ten", o.getString("ten"));
        NotificationManager n = c.getSystemService(NotificationManager.class);
        synchronized (Tag.class) {
            if (!ai.toString().equals(Kho.nho(c).getString("tagAi", "{}"))) { // đổi người dùng thì gỡ thông báo của người trước
                for (StatusBarNotification s : n.getActiveNotifications()) if (s.getId() == SO) n.cancel(s.getTag(), SO);
                Kho.nho(c).edit().putString("tagAi", ai.toString()).commit();
            }
            JSONArray xem = o.optJSONArray("xem");
            if (xem == null || xem.length() == 0) return;
            LinkedHashSet<String> da = da(c);
            for (int i = 0; i < xem.length(); i++) { da.add(xem.getString(i)); n.cancel(xem.getString(i), SO); }
            ghi(c, da);
        }
    }

    /** Hỏi máy chủ các tag chưa xem, tag nào chưa báo trên máy này thì báo một lần. Gọi ngoài luồng chính. */
    static void kiemTra(Context c) {
        try {
            String ai = Kho.nho(c).getString("tagAi", "{}");
            if (ai.equals("{}")) return;
            JSONObject r = new JSONObject(Kho.goi(CauHinh.YKIEN, new JSONObject(ai).put("type", "tagxem").toString(), 15000));
            if (!r.getBoolean("ok")) throw new Exception("ok=false");
            JSONArray t = r.getJSONArray("tag");
            synchronized (Tag.class) {
                if (!ai.equals(Kho.nho(c).getString("tagAi", "{}"))) return; // vừa đổi người dùng trong lúc hỏi
                LinkedHashSet<String> da = da(c);
                boolean moi = false;
                for (int i = t.length() - 1; i >= 0; i--) if (da.add(t.getJSONObject(i).getString("ma"))) { bao(c, t.getJSONObject(i)); moi = true; }
                if (moi) ghi(c, da);
            }
        } catch (Exception e) { android.util.Log.w("ChuongNVL", "tag", e); }
    }

    private static void bao(Context c, JSONObject t) throws Exception {
        NotificationManager n = c.getSystemService(NotificationManager.class);
        NotificationChannel k = new NotificationChannel("tag", "Có người tag bạn", NotificationManager.IMPORTANCE_HIGH);
        k.enableVibration(true);
        n.createNotificationChannel(k);
        Intent mo = new Intent(c, MainActivity.class).setAction(MainActivity.TAG).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        String nhan = t.optString("chu"), chu = t.getString("app") + (nhan.isEmpty() ? "" : ": " + nhan);
        n.notify(t.getString("ma"), SO, new Notification.Builder(c, "tag").setSmallIcon(R.drawable.ic_chuong).setColor(0xff4a2c1d)
            .setContentTitle(t.getString("tu") + (t.optBoolean("tat") ? " đã tag tất cả mọi người" : " đã tag bạn"))
            .setContentText(chu).setStyle(new Notification.BigTextStyle().bigText(chu)).setWhen(t.getLong("luc")).setShowWhen(true)
            .setAutoCancel(true).setContentIntent(PendingIntent.getActivity(c, SO, mo, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
    }

    private static LinkedHashSet<String> da(Context c) throws Exception {
        LinkedHashSet<String> s = new LinkedHashSet<>();
        JSONArray a = new JSONArray(Kho.nho(c).getString("tagDa", "[]"));
        for (int i = 0; i < a.length(); i++) s.add(a.getString(i));
        return s;
    }
    private static void ghi(Context c, LinkedHashSet<String> s) {
        JSONArray a = new JSONArray();
        int bo = s.size() - NHO;
        for (String m : s) if (bo-- <= 0) a.put(m); // chỉ giữ các mã mới nhất
        Kho.nho(c).edit().putString("tagDa", a.toString()).commit();
    }
}
