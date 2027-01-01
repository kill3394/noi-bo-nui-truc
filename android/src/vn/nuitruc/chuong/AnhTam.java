package vn.nuitruc.chuong;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.webkit.MimeTypeMap;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * Ảnh tạm trong bộ nhớ đệm của app: một ảnh cho máy ảnh ghi vào (lần sau ghi đè lần trước) và các ảnh vừa chọn từ thư viện.
 * Ảnh chọn được chép sang đây vì WebView đọc thẳng từ trình chọn ảnh lúc được lúc không. Chỉ app được cấp quyền từng lần mới mở được.
 */
public class AnhTam extends ContentProvider {
    static final Uri LINK = Uri.parse("content://vn.nuitruc.chuong.anh/chup.jpg");
    static File tep(Context c) { return new File(c.getCacheDir(), "chup.jpg"); }
    /** Chép các ảnh vừa chọn, bỏ tấm không đọc được. Ảnh cũ hơn một giờ thì xoá, vì trang có thể còn đang đọc loạt trước. */
    static Uri[] chep(Context c, List<Uri> l) {
        File d = new File(c.getCacheDir(), "chon");
        d.mkdirs();
        long gio = System.currentTimeMillis();
        File[] cu = d.listFiles();
        if (cu != null) for (File f : cu) if (gio - f.lastModified() > 3600000) f.delete();
        List<Uri> kq = new ArrayList<>();
        for (int i = 0; i < l.size(); i++) {
            String duoi = MimeTypeMap.getSingleton().getExtensionFromMimeType(c.getContentResolver().getType(l.get(i)));
            File f = new File(d, gio + "-" + i + "." + (duoi == null ? "jpg" : duoi));
            try (InputStream v = c.getContentResolver().openInputStream(l.get(i)); OutputStream r = new FileOutputStream(f)) {
                byte[] b = new byte[65536];
                for (int n; (n = v.read(b)) > 0; ) r.write(b, 0, n);
            } catch (Exception e) { f.delete(); }
            if (f.length() > 0) kq.add(Uri.parse("content://vn.nuitruc.chuong.anh/chon/" + f.getName())); else f.delete();
        }
        return kq.toArray(new Uri[0]);
    }
    /** Ảnh trang vẽ ra để chia sẻ hoặc dán: giữ một ngày, vì app khác có thể mở muộn. */
    static Uri ghiRa(Context c, String ten, byte[] b) throws java.io.IOException {
        File d = new File(c.getCacheDir(), "ra");
        d.mkdirs();
        long gio = System.currentTimeMillis();
        File[] cu = d.listFiles();
        if (cu != null) for (File f : cu) if (gio - f.lastModified() > 86400000) f.delete();
        try (OutputStream o = new FileOutputStream(new File(d, ten))) { o.write(b); }
        return Uri.parse("content://vn.nuitruc.chuong.anh/ra/" + ten);
    }
    private File cua(Uri u) {
        String t = u.getPath() == null ? "" : u.getPath();
        if (LINK.equals(u)) return tep(getContext());
        return t.matches("/chon/[0-9]+-[0-9]+\\.[a-z0-9]+|/ra/[a-z0-9-]{1,80}\\.png") ? new File(getContext().getCacheDir(), t.substring(1)) : null;
    }
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) {
        String m = MimeTypeMap.getSingleton().getMimeTypeFromExtension(MimeTypeMap.getFileExtensionFromUrl(u.toString()));
        return m == null ? "image/jpeg" : m;
    }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        File f = cua(u);
        if (f == null) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(f, ParcelFileDescriptor.parseMode(LINK.equals(u) ? mode : "r"));
    }
    @Override public Cursor query(Uri u, String[] cot, String s, String[] a, String o) {
        if (cot == null) cot = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        File f = cua(u);
        if (f == null) return null;
        MatrixCursor c = new MatrixCursor(cot, 1);
        Object[] v = new Object[cot.length];
        for (int i = 0; i < cot.length; i++) v[i] = OpenableColumns.DISPLAY_NAME.equals(cot[i]) ? f.getName() : OpenableColumns.SIZE.equals(cot[i]) ? (Object) f.length() : null;
        c.addRow(v);
        return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
