package vn.nuitruc.chuong;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;

/** Hệ thống báo kết quả cài bản mới về đây. */
public class KetQuaCai extends BroadcastReceiver {
    @SuppressWarnings("deprecation")
    @Override public void onReceive(Context c, Intent i) {
        int kq = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        android.util.Log.i("ChuongNVL", "cai ban moi: " + kq + " " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
        if (kq == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent hoi = i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (hoi != null) CapNhat.canBam(c, hoi);
        }
    }
}
