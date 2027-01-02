package vn.nuitruc.chuong;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ImageDecoder;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import org.json.JSONArray;
import org.json.JSONObject;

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

    /** Ảnh đang sao chép trong máy, tối đa 3: {"anh":[base64 JPEG]}. Chỉ trả ảnh, không bao giờ trả chữ đã chép. */
    static String dan(Context c) throws Exception {
        JSONArray ra = new JSONArray();
        ClipData d = c.getSystemService(ClipboardManager.class).getPrimaryClip();
        boolean hong = false;
        for (int i = 0; d != null && i < d.getItemCount() && ra.length() < 3; i++) {
            Uri u = d.getItemAt(i).getUri();
            if (u == null || !"content".equals(u.getScheme())) continue;
            String k = c.getContentResolver().getType(u);
            if (k == null ? !d.getDescription().hasMimeType("image/*") : !k.startsWith("image/")) continue;
            try { ra.put(nho(c.getContentResolver(), u)); }
            catch (Exception | OutOfMemoryError e) { android.util.Log.w("ChuongNVL", "dan", e); hong = true; }
        }
        if (hong && ra.length() == 0) return new JSONObject().put("loi", "Máy không đọc được ảnh vừa sao chép. Bạn sao chép lại hoặc dùng nút Thêm ảnh.").toString();
        return new JSONObject().put("anh", ra).toString();
    }

    private static String nho(ContentResolver r, Uri u) throws Exception {
        final int canh = 1600;
        Bitmap b;
        if (Build.VERSION.SDK_INT >= 28) b = ImageDecoder.decodeBitmap(ImageDecoder.createSource(r, u), (g, t, s) -> {
            g.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
            int w = t.getSize().getWidth(), h = t.getSize().getHeight(), m = Math.max(w, h);
            if (m > canh) g.setTargetSize(Math.max(1, (int) ((long) w * canh / m)), Math.max(1, (int) ((long) h * canh / m)));
        });
        else {
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            try (InputStream i = r.openInputStream(u)) { BitmapFactory.decodeStream(i, null, o); }
            o.inSampleSize = 1;
            while (Math.max(o.outWidth, o.outHeight) / o.inSampleSize > canh * 2) o.inSampleSize *= 2;
            o.inJustDecodeBounds = false;
            try (InputStream i = r.openInputStream(u)) { b = BitmapFactory.decodeStream(i, null, o); }
        }
        if (b == null) throw new java.io.IOException("ảnh hỏng");
        Bitmap n = Bitmap.createBitmap(b.getWidth(), b.getHeight(), Bitmap.Config.ARGB_8888); // nền trong thành trắng
        Canvas v = new Canvas(n);
        v.drawColor(Color.WHITE);
        v.drawBitmap(b, 0, 0, null);
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        n.compress(Bitmap.CompressFormat.JPEG, 88, o);
        b.recycle();
        n.recycle();
        return Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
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
