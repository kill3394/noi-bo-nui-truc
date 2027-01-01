package vn.nuitruc.chuong;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Arrays;
import org.json.JSONArray;

/** Ảnh hủy chụp từ widget, chờ nhập vào phiếu Hủy hàng. Tên file là giờ chụp. Trang nhập xong thì xoá, để quên quá 7 ngày cũng xoá. */
final class AnhHuy {
    private AnhHuy() {}
    private static final int CANH = 1600;
    private static File cho(Context c) { File d = new File(c.getFilesDir(), "huy"); d.mkdirs(); return d; }
    private static File tep(Context c, String ma) { return ma != null && ma.matches("[0-9]{10,16}") ? new File(cho(c), ma + ".jpg") : null; }

    /** Cất ảnh máy ảnh vừa ghi. */
    static boolean cat(Context c) {
        File v = AnhTam.tep(c), r = tep(c, "" + System.currentTimeMillis());
        if (v.length() == 0) return false;
        if (!v.renameTo(r)) {
            try (InputStream i = new FileInputStream(v); OutputStream o = new FileOutputStream(r)) {
                byte[] b = new byte[65536];
                for (int n; (n = i.read(b)) > 0; ) o.write(b, 0, n);
            } catch (IOException e) { r.delete(); return false; }
            v.delete();
        }
        Widget.ve(c);
        if (ViTri.oQuan(c).equals("1")) danhTrong(c);
        return true;
    }
    static String[] ds(Context c) {
        File[] l = cho(c).listFiles();
        if (l == null) return new String[0];
        long han = System.currentTimeMillis() - 7 * 86400000L;
        java.util.List<String> k = new java.util.ArrayList<>();
        for (File f : l) {
            String t = f.getName().replace(".jpg", "");
            if (tep(c, t) == null || f.length() == 0 || Long.parseLong(t) < han) f.delete(); else k.add(t);
        }
        String[] s = k.toArray(new String[0]);
        Arrays.sort(s);
        return s;
    }
    static String json(Context c) { return new JSONArray(Arrays.asList(ds(c))).toString(); }

    /** Ảnh đã xoay đúng chiều và thu còn khoảng 1600 điểm, dạng base64 JPEG. Không đọc được thì trả chuỗi rỗng. */
    static String doc(Context c, String ma) throws IOException {
        File f = tep(c, ma);
        if (f == null || !f.exists()) return "";
        String p = f.getPath();
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inJustDecodeBounds = true;
        BitmapFactory.decodeFile(p, o);
        int lon = Math.max(o.outWidth, o.outHeight), s = 1;
        while (lon / (s * 2) >= CANH) s *= 2;
        o = new BitmapFactory.Options();
        o.inSampleSize = s;
        Bitmap b = BitmapFactory.decodeFile(p, o);
        if (b == null) return "";
        int x = new ExifInterface(p).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1);
        Matrix m = new Matrix();
        float k = Math.min(1f, (float) CANH / Math.max(b.getWidth(), b.getHeight()));
        m.postScale(k, k);
        m.postRotate(x == ExifInterface.ORIENTATION_ROTATE_90 ? 90 : x == ExifInterface.ORIENTATION_ROTATE_180 ? 180 : x == ExifInterface.ORIENTATION_ROTATE_270 ? 270 : 0);
        b = Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), m, true);
        ByteArrayOutputStream r = new ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.JPEG, 85, r);
        return Base64.encodeToString(r.toByteArray(), Base64.NO_WRAP);
    }
    /** Máy đang ở quán: ghi nhớ cho các ảnh chụp trong 2 phút vừa rồi, để trang in địa chỉ quán lên ảnh. */
    static synchronized void danhTrong(Context c) {
        java.util.Set<String> s = new java.util.HashSet<>(Kho.nho(c).getStringSet("huytrong", new java.util.HashSet<>())), con = new java.util.HashSet<>();
        for (String t : ds(c)) if (s.contains(t) || Math.abs(System.currentTimeMillis() - Long.parseLong(t)) < 120000) con.add(t);
        if (!con.equals(s)) Kho.nho(c).edit().putStringSet("huytrong", con).apply();
    }
    static boolean trong(Context c, String ma) { return Kho.nho(c).getStringSet("huytrong", new java.util.HashSet<>()).contains(ma); }
    static void xoa(Context c, String ma) {
        File f = tep(c, ma);
        if (f != null) f.delete();
        Widget.ve(c);
    }
}
