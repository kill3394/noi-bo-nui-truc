package vn.nuitruc.chuong;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.util.ArrayList;

/** Bấm widget: mở máy ảnh ngay, không đợi trang web. Chụp xong thì cất ảnh rồi mở đúng mục; widget chưa nói mục nào thì hỏi Hủy, Xuất hay Nhập. Bấm lùi thì về lại màn hình chính. */
public class ChupActivity extends Activity {
    private ArrayList<String> anh = new ArrayList<>(); // ảnh đã chụp, chưa chọn mục

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (b != null) { // máy ảnh đang mở thì chỉ đợi kết quả
            if (b.getStringArrayList("anh") != null) anh = b.getStringArrayList("anh");
            if (!anh.isEmpty()) hoi();
            return;
        }
        ViTri.oQuan(getApplicationContext());
        chup();
    }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putStringArrayList("anh", anh); }

    private void chup() {
        AnhTam.tep(this).delete();
        try { startActivityForResult(MainActivity.mayAnh(), 1); }
        catch (ActivityNotFoundException | SecurityException e) {
            Toast.makeText(this, "Không mở được máy ảnh.", Toast.LENGTH_LONG).show();
            if (anh.isEmpty()) finish();
        }
    }
    @Override protected void onActivityResult(int ma, int kq, Intent d) {
        super.onActivityResult(ma, kq, d);
        String muc = getIntent().getStringExtra(MainActivity.MUC), a = kq == RESULT_OK ? AnhHuy.cat(this, muc) : null;
        if (AnhHuy.laMuc(muc)) { if (a != null) mo(muc); finish(); return; }
        if (a != null) anh.add(a);
        if (anh.isEmpty()) finish(); else hoi();
    }
    private void mo(String muc) {
        startActivity(new Intent(this, MainActivity.class).setAction(MainActivity.HUY).putExtra(MainActivity.MUC, muc).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
    }

    /** Hỏi ảnh vừa chụp dùng cho mục nào. Đóng mà không chọn thì ảnh vẫn giữ, mở mục nào trong app cũng dùng được. */
    private void hoi() {
        LinearLayout o = new LinearLayout(this);
        o.setOrientation(LinearLayout.VERTICAL);
        int p = dp(20);
        o.setPadding(p, p, p, p);
        o.setBackground(nen(0xfffdf6ea, 26));
        o.setClickable(true);
        TextView t = new TextView(this);
        t.setText(anh.size() > 1 ? anh.size() + " ảnh này dùng cho mục nào?" : "Ảnh này dùng cho mục nào?");
        t.setTextColor(0xff3d2316); t.setTextSize(20); t.setTypeface(Typeface.DEFAULT_BOLD);
        o.addView(t);
        nut(o, "Hủy hàng", 0xffb3261e, 0xffffffff, v -> chon("huy"));
        nut(o, "Xuất điều chuyển", 0xffb4541a, 0xffffffff, v -> chon("xuat"));
        nut(o, "Nhập điều chuyển", 0xff0d776f, 0xffffffff, v -> chon("nhap"));
        nut(o, "Chụp thêm ảnh", 0xfff3e0c4, 0xff3d2316, v -> chup());
        FrameLayout n = new FrameLayout(this);
        n.setBackgroundColor(0xb3140a05);
        n.setFitsSystemWindows(true);
        n.setOnClickListener(v -> onBackPressed());
        FrameLayout.LayoutParams l = new FrameLayout.LayoutParams(Math.min(getResources().getDisplayMetrics().widthPixels - dp(32), dp(420)), ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER);
        n.addView(o, l);
        setContentView(n);
    }
    @Override public void onBackPressed() {
        if (!anh.isEmpty()) Toast.makeText(this, "Ảnh vẫn giữ trong máy, mở Hàng hóa để nhập.", Toast.LENGTH_LONG).show();
        finish();
    }
    private void chon(String muc) {
        for (String a : anh) AnhHuy.datMuc(this, a, muc);
        Widget.ve(this);
        mo(muc);
        finish();
    }
    private void nut(LinearLayout o, String chu, int mau, int mauChu, View.OnClickListener lam) {
        Button b = new Button(this);
        b.setText(chu); b.setAllCaps(false); b.setTextSize(17); b.setTypeface(Typeface.DEFAULT_BOLD); b.setTextColor(mauChu);
        b.setBackground(nen(mau, 16)); b.setStateListAnimator(null);
        b.setOnClickListener(lam);
        LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(60));
        l.topMargin = dp(12);
        o.addView(b, l);
    }
    private GradientDrawable nen(int mau, int bo) { GradientDrawable g = new GradientDrawable(); g.setColor(mau); g.setCornerRadius(dp(bo)); return g; }
    private int dp(int n) { return CaiDatActivity.dp(this, n); }
}
