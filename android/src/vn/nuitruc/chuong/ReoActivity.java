package vn.nuitruc.chuong;

import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/** Màn hình chuông, hiện cả khi máy đang khoá. */
public class ReoActivity extends Activity {
    static final String DOI = "vn.nuitruc.chuong.DOI";
    private TextView ten, tin;
    private final BroadcastReceiver nghe = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) { ve(); }
    };

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        LinearLayout o = new LinearLayout(this);
        o.setOrientation(LinearLayout.VERTICAL);
        o.setGravity(Gravity.CENTER);
        o.setBackgroundColor(0xff4a2c1d);
        int p = CaiDatActivity.dp(this, 24);
        o.setPadding(p, p, p, p);
        ten = chu(28); tin = chu(18);
        ScrollView cuon = new ScrollView(this);
        cuon.addView(tin);
        o.addView(ten);
        o.addView(cuon, new LinearLayout.LayoutParams(-1, -2, 0));
        Button tat = CaiDatActivity.nut(this, "Tắt chuông", 0xfff8f0e3, 0xff4a2c1d);
        tat.setTextSize(22);
        tat.setOnClickListener(v -> startService(new Intent(this, ReoService.class).setAction(ReoService.TAT)));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, CaiDatActivity.dp(this, 72));
        lp.topMargin = p * 2;
        o.addView(tat, lp);
        Button xem = CaiDatActivity.nut(this, "Xem tem", 0xff6b4634, 0xfffff7ea);
        xem.setOnClickListener(v -> {
            startService(new Intent(this, ReoService.class).setAction(ReoService.TAT));
            startActivity(new Intent(this, MainActivity.class).setAction(MainActivity.TEM).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        });
        LinearLayout.LayoutParams lx = new LinearLayout.LayoutParams(-1, CaiDatActivity.dp(this, 56));
        lx.topMargin = CaiDatActivity.dp(this, 12);
        o.addView(xem, lx);
        setContentView(o);
        IntentFilter f = new IntentFilter(DOI);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(nghe, f, Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(nghe, f);
        ve();
    }

    private TextView chu(int co) {
        TextView t = new TextView(this);
        t.setTextSize(co);
        t.setTextColor(0xfffff7ea);
        t.setGravity(Gravity.CENTER);
        t.setPadding(0, CaiDatActivity.dp(this, 8), 0, CaiDatActivity.dp(this, 8));
        return t;
    }

    private void ve() {
        if (!ReoService.dangReo) { finish(); return; }
        ten.setText(ReoService.tieuDe);
        tin.setText(ReoService.noiDung);
    }

    @Override protected void onDestroy() { unregisterReceiver(nghe); super.onDestroy(); }
}
