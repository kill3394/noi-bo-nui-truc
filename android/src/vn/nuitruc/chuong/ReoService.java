package vn.nuitruc.chuong;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import java.util.ArrayList;
import java.util.List;

/** Kêu bằng kênh âm báo thức của máy, lặp tới khi bấm tắt. */
public class ReoService extends Service {
    static final String TAT = "vn.nuitruc.chuong.TAT";
    private static final AudioAttributes KENH = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
    static volatile boolean dangReo;
    static volatile String tieuDe = "", noiDung = "";

    private final Handler chinh = new Handler(Looper.getMainLooper());
    private final List<Kho.Tem> tem = new ArrayList<>();
    private final Runnable het = () -> tat(true);
    private MediaPlayer may;
    private PowerManager.WakeLock thuc;
    private int dangXem;

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public void onCreate() {
        NotificationManager n = getSystemService(NotificationManager.class);
        NotificationChannel reo = new NotificationChannel("reo", "Chuông NVL sắp hết hạn", NotificationManager.IMPORTANCE_HIGH);
        reo.setSound(null, null); // âm thanh do app tự phát bằng kênh báo thức
        reo.setBypassDnd(true);
        reo.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        n.createNotificationChannel(reo);
        n.createNotificationChannel(new NotificationChannel("xem", "Kiểm tra tem trước khi reo", NotificationManager.IMPORTANCE_LOW));
        thuc = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "ChuongNVL:reo");
        thuc.acquire(CauHinh.REO_TOI_DA + 60000);
    }

    @Override public int onStartCommand(Intent i, int co, int id) {
        String viec = i == null ? "" : String.valueOf(i.getAction());
        if (viec.equals(TAT)) { tat(false); return START_NOT_STICKY; }
        hien(dangReo ? tinReo() : new Notification.Builder(this, "xem").setSmallIcon(R.drawable.ic_chuong)
            .setContentTitle("Đang kiểm tra tem…").build());
        if (viec.equals(Kho.THU)) {
            if (!dangReo) { tieuDe = "🔔 Chuông thử"; noiDung = "Khi NVL sắp hết hạn, máy sẽ kêu như thế này."; }
            reo();
            return START_NOT_STICKY;
        }
        // Hỏi lại lịch ngay trước khi reo, để tem vừa dùng hết hoặc huỷ thì không kêu nhầm. Mất mạng thì reo theo lịch đã lưu.
        dangXem++;
        new Thread(() -> {
            Kho.layLich(this, 5000);
            chinh.post(() -> {
                dangXem--;
                List<Kho.Tem> den = Kho.coCa(this) ? Kho.denGio(this) : new ArrayList<>();
                Kho.danhDau(this, den);
                Kho.henReo(this);
                if (!den.isEmpty()) { tem.addAll(den); soanTin(); reo(); }
                else if (!dangReo) xongViec();
            });
        }).start();
        return START_NOT_STICKY;
    }

    private void soanTin() {
        if (tem.size() == 1) {
            Kho.Tem t = tem.get(0);
            tieuDe = "⏰ " + t.ten + " sắp hết hạn";
            noiDung = "Hết hạn lúc " + Kho.gio(t.han) + (t.khu.isEmpty() ? "" : " · " + t.khu);
            return;
        }
        tieuDe = "⏰ " + tem.size() + " NVL sắp hết hạn";
        StringBuilder s = new StringBuilder();
        for (Kho.Tem t : tem) s.append(s.length() > 0 ? "\n" : "").append(Kho.gio(t.han)).append(' ').append(t.ten)
            .append(t.khu.isEmpty() ? "" : " · " + t.khu);
        noiDung = s.toString();
    }

    private void reo() {
        dangReo = true;
        hien(tinReo());
        sendBroadcast(new Intent(ReoActivity.DOI).setPackage(getPackageName()));
        chinh.removeCallbacks(het);
        chinh.postDelayed(het, CauHinh.REO_TOI_DA);
        if (may != null) return;
        Uri chuong = RingtoneManager.getActualDefaultRingtoneUri(this, RingtoneManager.TYPE_ALARM);
        if (chuong == null || !phat(chuong)) phat(Uri.parse("android.resource://" + getPackageName() + "/" + R.raw.chuong));
        Vibrator v = getSystemService(Vibrator.class);
        if (v != null && v.hasVibrator()) // rung mạnh nhất máy cho phép, nhịp dài, lặp tới khi tắt
            v.vibrate(VibrationEffect.createWaveform(new long[]{0, 1000, 200, 1000, 500}, new int[]{0, 255, 0, 255, 0}, 0), KENH);
    }

    private boolean phat(Uri u) {
        MediaPlayer m = new MediaPlayer();
        try {
            m.setAudioAttributes(KENH);
            m.setDataSource(this, u);
            m.setLooping(true);
            m.prepare();
            m.start();
            may = m;
            return true;
        } catch (Exception e) {
            android.util.Log.w("ChuongNVL", "phat " + u, e);
            m.release();
            return false;
        }
    }

    private Notification tinReo() {
        PendingIntent mo = PendingIntent.getActivity(this, 1, new Intent(this, ReoActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_IMMUTABLE);
        PendingIntent tat = PendingIntent.getService(this, 2, new Intent(this, ReoService.class).setAction(TAT), PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this, "reo").setSmallIcon(R.drawable.ic_chuong)
            .setContentTitle(tieuDe).setContentText(noiDung).setStyle(new Notification.BigTextStyle().bigText(noiDung))
            .setCategory(Notification.CATEGORY_ALARM).setVisibility(Notification.VISIBILITY_PUBLIC).setColor(0xff4a2c1d)
            .setOngoing(true).setContentIntent(mo).setFullScreenIntent(mo, true).setDeleteIntent(tat)
            .addAction(new Notification.Action.Builder(null, "Tắt chuông", tat).build()).build();
    }

    private void hien(Notification n) {
        // Đổi số hiệu khi chuyển từ "đang kiểm tra" sang "reo" để hệ thống bật màn hình chuông
        int so = "reo".equals(n.getChannelId()) ? 2 : 1;
        if (Build.VERSION.SDK_INT >= 29) startForeground(so, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(so, n);
        if (so == 2) getSystemService(NotificationManager.class).cancel(1);
    }

    private void tat(boolean boLo) {
        boolean thu = tem.isEmpty();
        if (may != null) { may.release(); may = null; }
        Vibrator v = getSystemService(Vibrator.class);
        if (v != null) v.cancel();
        chinh.removeCallbacks(het);
        if (boLo && !thu) getSystemService(NotificationManager.class).notify(3, new Notification.Builder(this, "reo")
            .setSmallIcon(R.drawable.ic_chuong).setContentTitle(tieuDe).setContentText(noiDung)
            .setStyle(new Notification.BigTextStyle().bigText(noiDung)).setColor(0xff4a2c1d).setAutoCancel(true)
            .setContentIntent(PendingIntent.getActivity(this, 3, new Intent(this, MainActivity.class).setAction(MainActivity.TEM), PendingIntent.FLAG_IMMUTABLE)).build());
        dangReo = false;
        tem.clear();
        sendBroadcast(new Intent(ReoActivity.DOI).setPackage(getPackageName()));
        if (dangXem == 0) xongViec();
    }

    private void xongViec() { stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); }

    @Override public void onDestroy() {
        dangReo = false;
        if (may != null) may.release();
        if (thuc.isHeld()) thuc.release();
    }
}
