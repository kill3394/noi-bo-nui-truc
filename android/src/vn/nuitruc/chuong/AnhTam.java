package vn.nuitruc.chuong;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Một ảnh tạm duy nhất cho máy ảnh ghi vào, lần chụp sau ghi đè lần trước. Chỉ app được cấp quyền từng lần mới mở được. */
public class AnhTam extends ContentProvider {
    static final Uri LINK = Uri.parse("content://vn.nuitruc.chuong.anh/chup.jpg");
    static File tep(Context c) { return new File(c.getCacheDir(), "chup.jpg"); }
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return "image/jpeg"; }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        if (!LINK.equals(u)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(tep(getContext()), ParcelFileDescriptor.parseMode(mode));
    }
    @Override public Cursor query(Uri u, String[] cot, String s, String[] a, String o) {
        if (cot == null) cot = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(cot, 1);
        Object[] v = new Object[cot.length];
        for (int i = 0; i < cot.length; i++) v[i] = OpenableColumns.DISPLAY_NAME.equals(cot[i]) ? "chup.jpg" : OpenableColumns.SIZE.equals(cot[i]) ? (Object) tep(getContext()).length() : null;
        c.addRow(v);
        return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
