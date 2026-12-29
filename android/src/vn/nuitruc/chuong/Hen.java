package vn.nuitruc.chuong;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.PowerManager;

/** Nhận giờ hẹn từ hệ thống, kể cả khi app đóng hoặc máy vừa khởi động lại. */
public class Hen extends BroadcastReceiver {
    @Override public void onReceive(Context ctx, Intent i) {
        final Context c = ctx.getApplicationContext();
        String viec = String.valueOf(i.getAction());
        if (viec.equals(Kho.REO) || viec.equals(Kho.THU)) {
            c.startForegroundService(new Intent(c, ReoService.class).setAction(viec));
            return;
        }
        if (!viec.equals(Kho.LAY)) { // khởi động lại máy, cập nhật app, đổi giờ: hẹn lại hết
            Kho.henReo(c);
            Kho.henLay(c, 5000);
            return;
        }
        Kho.henLay(c, CauHinh.CHU_KY);
        final PowerManager.WakeLock thuc = c.getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "ChuongNVL:lay");
        thuc.acquire(55000);
        final PendingResult kq = goAsync();
        new Thread(() -> {
            try { Kho.capNhat(c); }
            finally {
                if (thuc.isHeld()) thuc.release();
                kq.finish();
            }
        }).start();
    }
}
