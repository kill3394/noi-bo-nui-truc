package vn.nuitruc.chuong;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;

/** Widget chụp hàng: nút vuông chụp xong mới hỏi mục; thanh ngang có ba nút Hủy, Xuất, Nhập và nút mở phiếu khi còn ảnh chưa nhập. */
public class Widget extends AppWidgetProvider {
    public static class Ngang extends Widget {}

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { ve(c); }

    static void ve(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            if (m == null) return;
            String[] ds = AnhHuy.ds(c);
            int n = ds.length;
            String cuoi = "huy";
            for (String t : ds) if (AnhHuy.laMuc(AnhHuy.muc(c, t))) cuoi = AnhHuy.muc(c, t);
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_vuong);
            v.setOnClickPendingIntent(R.id.w_chup, chup(c, 1, ""));
            so(v, n);
            m.updateAppWidget(new ComponentName(c, Widget.class), v);
            v = new RemoteViews(c.getPackageName(), R.layout.widget_ngang);
            v.setOnClickPendingIntent(R.id.w_huy, chup(c, 3, "huy"));
            v.setOnClickPendingIntent(R.id.w_xuat, chup(c, 4, "xuat"));
            v.setOnClickPendingIntent(R.id.w_nhapdc, chup(c, 5, "nhap"));
            v.setOnClickPendingIntent(R.id.w_nhap, PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class).setAction(MainActivity.HUY).putExtra(MainActivity.MUC, cuoi)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            v.setViewVisibility(R.id.w_nhap, n > 0 ? View.VISIBLE : View.GONE);
            so(v, n);
            m.updateAppWidget(new ComponentName(c, Ngang.class), v);
        } catch (RuntimeException e) { android.util.Log.w("ChuongNVL", "widget", e); }
    }
    private static void so(RemoteViews v, int n) {
        v.setViewVisibility(R.id.w_so, n > 0 ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.w_so, String.valueOf(n));
    }
    private static PendingIntent chup(Context c, int so, String muc) {
        return PendingIntent.getActivity(c, so, new Intent(c, ChupActivity.class).putExtra(MainActivity.MUC, muc).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK),
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    /** Hỏi điện thoại đặt widget ra màn hình chính. Trả về false nếu máy không cho đặt từ app. */
    static boolean them(Context c, boolean ngang) {
        AppWidgetManager m = c.getSystemService(AppWidgetManager.class);
        return m != null && m.isRequestPinAppWidgetSupported() && m.requestPinAppWidget(new ComponentName(c, ngang ? Ngang.class : Widget.class), null, null);
    }
}
