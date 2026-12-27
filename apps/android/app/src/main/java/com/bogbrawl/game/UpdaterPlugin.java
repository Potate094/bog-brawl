package com.bogbrawl.game;

import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/** Downloads a new APK from the game's own GitHub page, checks it and hands it to Android, which asks the player to confirm. */
@CapacitorPlugin(name = "Updater")
public class UpdaterPlugin extends Plugin {

    private static final String HOME = "https://raw.githubusercontent.com/Potate094/bog-brawl/";
    private static final long LIMIT = 300L * 1024 * 1024;
    private volatile boolean busy;

    @PluginMethod
    public void version(PluginCall call) {
        try {
            JSObject o = new JSObject();
            o.put("version", getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0).versionName);
            call.resolve(o);
        } catch (Exception e) { call.reject("version"); }
    }

    @PluginMethod
    public void install(PluginCall call) {
        String url = call.getString("url", ""), sum = call.getString("sha256", "");
        if (!url.startsWith(HOME) || url.contains("..") || !url.endsWith(".apk") || !sum.matches("[0-9a-f]{64}")) { call.reject("address"); return; }
        if (!getContext().getPackageManager().canRequestPackageInstalls()) {
            try { getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()))); } catch (Exception e) { /* some phones have no such page */ }
            call.reject("permission"); return;
        }
        if (busy) { call.reject("busy"); return; }
        busy = true;
        new Thread(() -> {
            try {
                File f = new File(getContext().getCacheDir(), "update.apk");
                if (!f.exists() || !sum.equals(hash(f))) { download(url, f); if (!sum.equals(hash(f))) { f.delete(); throw new Exception("checksum"); } }
                Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
                Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getActivity().startActivity(i); call.resolve();
            } catch (Exception e) { call.reject("download"); } finally { busy = false; }
        }).start();
    }

    private void download(String url, File f) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(30000); c.setUseCaches(false);
        if (c.getResponseCode() != 200) throw new Exception("status");
        long all = c.getContentLengthLong(), got = 0; int last = -1;
        try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(f)) {
            byte[] b = new byte[65536]; int n;
            while ((n = in.read(b)) > 0) {
                out.write(b, 0, n); got += n; if (got > LIMIT) throw new Exception("size");
                int p = all > 0 ? (int) (got * 100 / all) : 0;
                if (p != last) { last = p; JSObject o = new JSObject(); o.put("percent", p); notifyListeners("progress", o); }
            }
        } finally { c.disconnect(); }
    }

    private static String hash(File f) throws Exception {
        MessageDigest d = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new java.io.FileInputStream(f)) { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) d.update(b, 0, n); }
        StringBuilder s = new StringBuilder(); for (byte x : d.digest()) s.append(String.format("%02x", x)); return s.toString();
    }
}
