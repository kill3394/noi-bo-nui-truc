package vn.nuitruc.chuong;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.os.Bundle;
import android.widget.Toast;

/** Bấm widget: mở máy ảnh ngay, không đợi trang web. Chụp xong thì cất ảnh rồi mở phiếu Hủy hàng; bấm lùi thì về lại màn hình chính. */
public class ChupActivity extends Activity {
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (b != null) return; // máy ảnh đang mở, chỉ đợi kết quả
        ViTri.oQuan(getApplicationContext());
        AnhTam.tep(this).delete();
        try { startActivityForResult(MainActivity.mayAnh(), 1); }
        catch (ActivityNotFoundException | SecurityException e) {
            Toast.makeText(this, "Không mở được máy ảnh.", Toast.LENGTH_LONG).show();
            finish();
        }
    }
    @Override protected void onActivityResult(int ma, int kq, Intent d) {
        super.onActivityResult(ma, kq, d);
        if (kq == RESULT_OK && AnhHuy.cat(this))
            startActivity(new Intent(this, MainActivity.class).setAction(MainActivity.HUY).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        finish();
    }
}
