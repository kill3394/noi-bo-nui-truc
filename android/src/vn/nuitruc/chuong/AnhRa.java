package vn.nuitruc.chuong;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/** Ảnh PNG do trang vẽ ra: lưu vào Thư viện, chia sẻ hoặc sao chép. WebView không tự làm được ba việc này. */
final class AnhRa {
    private AnhRa() {}
    private static final int TOI_DA = 12 << 20;

    /** viec: luu, chiase, chep. Trả về "ok" hoặc lý do chưa làm được. */
    static String lam(Context c, String viec, String ten, String b64) throws Exception {
        if (ten == null || !ten.matches("[a-z0-9-]{1,80}\\.png") || b64 == null || b64.length() > TOI_DA / 3 * 4) return "Ảnh không hợp lệ.";
        byte[] b = Base64.decode(b64, Base64.DEFAULT);
        if (b.length < 8 || (b[0] & 255) != 0x89 || b[1] != 'P' || b[2] != 'N' || b[3] != 'G') return "Ảnh không hợp lệ.";
        if ("luu".equals(viec)) return luu(c, ten, b);
        Uri u = AnhTam.ghiRa(c, ten, b);
        ClipData d = ClipData.newUri(c.getContentResolver(), ten, u);
        if ("chep".equals(viec)) { c.getSystemService(ClipboardManager.class).setPrimaryClip(d); return "ok"; }
        if (!"chiase".equals(viec)) return "Không có việc này.";
        Intent g = new Intent(Intent.ACTION_SEND).setType("image/png").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        g.setClipData(d);
        c.startActivity(Intent.createChooser(g, "Gửi ảnh").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        return "ok";
    }

    private static String luu(Context c, String ten, byte[] b) throws Exception {
        if (Build.VERSION.SDK_INT < 29) return "Máy đời cũ chưa lưu thẳng được, bạn bấm Chia sẻ.";
        ContentResolver r = c.getContentResolver();
        ContentValues v = new ContentValues();
        v.put(MediaStore.Images.Media.DISPLAY_NAME, ten);
        v.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
        v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Nui Truc");
        v.put(MediaStore.Images.Media.IS_PENDING, 1);
        Uri u = r.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
        if (u == null) return "Máy chưa cho lưu ảnh.";
        try (OutputStream o = r.openOutputStream(u)) { o.write(b); }
        catch (Exception e) { r.delete(u, null, null); throw e; }
        v.clear();
        v.put(MediaStore.Images.Media.IS_PENDING, 0);
        r.update(u, v, null, null);
        return "ok";
    }
}
