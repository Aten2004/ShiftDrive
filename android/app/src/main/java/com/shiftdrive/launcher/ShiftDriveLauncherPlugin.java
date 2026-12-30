package com.shiftdrive.launcher;

import android.Manifest;
import android.annotation.SuppressLint;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothSocket;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.util.Base64;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "ShiftDriveLauncher")
public class ShiftDriveLauncherPlugin extends Plugin {
    private static final UUID SPP_UUID = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
    private static final int REQ_RUNTIME_PERMS = 4021;
    private static final List<String> PRIORITY_PACKAGES = Arrays.asList(
            "com.google.android.apps.maps",
            "com.google.android.youtube",
            "com.spotify.music",
            "com.google.android.apps.youtube.music",
            "com.netflix.mediaclient",
            "cn.manstep.phonemirrorBox",
            "jp.naver.line.android",
            "com.android.chrome",
            "com.android.vending",
            "com.android.settings"
    );
    private static final List<String> OEM_HOME_PACKAGES = Arrays.asList(
            "com.carlinkit.oemhome",
            "com.autokit.carhome",
            "cn.manstep.phonemirrorBox",
            "com.android.launcher3",
            "com.google.android.apps.nexuslauncher"
    );

    private final ExecutorService executor = Executors.newCachedThreadPool();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final Map<String, String> iconCache = new HashMap<>();

    private volatile boolean obdRunning = false;
    private BluetoothSocket obdSocket = null;
    private String obdDeviceName = "";

    @PluginMethod
    public void getInstalledApps(PluginCall call) {
        executor.execute(() -> {
            try {
                PackageManager pm = getContext().getPackageManager();
                String selfPkg = getContext().getPackageName();

                Intent query = new Intent(Intent.ACTION_MAIN, null);
                query.addCategory(Intent.CATEGORY_LAUNCHER);
                List<ResolveInfo> resolved = pm.queryIntentActivities(query, 0);

                List<JSObject> items = new ArrayList<>();
                Map<String, Boolean> seen = new HashMap<>();

                for (ResolveInfo ri : resolved) {
                    if (ri.activityInfo == null) continue;
                    String pkg = ri.activityInfo.packageName;
                    if (pkg == null || pkg.equals(selfPkg) || seen.containsKey(pkg)) continue;
                    seen.put(pkg, Boolean.TRUE);

                    CharSequence rawLabel = ri.loadLabel(pm);
                    String label = rawLabel != null ? rawLabel.toString() : pkg;

                    String iconDataUrl = iconCache.get(pkg);
                    if (iconDataUrl == null) {
                        try {
                            Drawable drawable = ri.loadIcon(pm);
                            iconDataUrl = drawableToDataUrl(drawable, 64);
                            if (iconDataUrl != null) {
                                iconCache.put(pkg, iconDataUrl);
                            }
                        } catch (Exception ignored) {
                            iconDataUrl = null;
                        }
                    }

                    JSObject obj = new JSObject();
                    obj.put("packageName", pkg);
                    obj.put("label", label);
                    if (iconDataUrl != null) {
                        obj.put("iconDataUrl", iconDataUrl);
                    }
                    items.add(obj);
                }

                Collections.sort(items, new Comparator<JSObject>() {
                    @Override
                    public int compare(JSObject a, JSObject b) {
                        String pa = a.getString("packageName", "");
                        String pb = b.getString("packageName", "");
                        int ia = PRIORITY_PACKAGES.indexOf(pa);
                        int ib = PRIORITY_PACKAGES.indexOf(pb);
                        if (ia != -1 && ib != -1) return Integer.compare(ia, ib);
                        if (ia != -1) return -1;
                        if (ib != -1) return 1;
                        String la = a.getString("label", "");
                        String lb = b.getString("label", "");
                        return la.compareToIgnoreCase(lb);
                    }
                });

                JSArray arr = new JSArray();
                for (JSObject item : items) {
                    arr.put(item);
                }
                JSObject result = new JSObject();
                result.put("apps", arr);
                call.resolve(result);
            } catch (Exception e) {
                call.reject("Failed to query installed apps", e);
            }
        });
    }

    @PluginMethod
    public void launchPackage(PluginCall call) {
        String packageName = call.getString("packageName");
        String uriStr = call.getString("uri");

        if (packageName == null || packageName.trim().isEmpty()) {
            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("error", "Missing packageName");
            call.resolve(out);
            return;
        }

        mainHandler.post(() -> {
            try {
                boolean launched = launchIntentInternal(packageName, uriStr);
                JSObject out = new JSObject();
                out.put("ok", launched);
                if (!launched) {
                    out.put("error", "App not found: " + packageName);
                }
                call.resolve(out);
            } catch (Exception e) {
                JSObject out = new JSObject();
                out.put("ok", false);
                out.put("error", e.getMessage());
                call.resolve(out);
            }
        });
    }

    private boolean launchIntentInternal(String packageName, String uriStr) {
        PackageManager pm = getContext().getPackageManager();
        if (uriStr != null && !uriStr.trim().isEmpty()) {
            try {
                Intent viewIntent = new Intent(Intent.ACTION_VIEW, Uri.parse(uriStr));
                viewIntent.setPackage(packageName);
                viewIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                if (viewIntent.resolveActivity(pm) != null) {
                    getContext().startActivity(viewIntent);
                    return true;
                }
            } catch (Exception ignored) {
                // Fall back to default launcher intent
            }
        }

        Intent launch = pm.getLaunchIntentForPackage(packageName);
        if (launch != null) {
            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
            getContext().startActivity(launch);
            return true;
        }
        return false;
    }

    @PluginMethod
    public void openSystemSettings(PluginCall call) {
        String section = call.getString("section", "main");
        mainHandler.post(() -> {
            try {
                Intent intent;
                switch (section) {
                    case "wifi":
                        intent = new Intent(Settings.ACTION_WIFI_SETTINGS);
                        break;
                    case "bluetooth":
                        intent = new Intent(Settings.ACTION_BLUETOOTH_SETTINGS);
                        break;
                    case "install_unknown":
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                            intent = new Intent(
                                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                    Uri.parse("package:" + getContext().getPackageName())
                            );
                        } else {
                            intent = new Intent(Settings.ACTION_SECURITY_SETTINGS);
                        }
                        break;
                    default:
                        intent = new Intent(Settings.ACTION_SETTINGS);
                        break;
                }
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(intent);
                JSObject out = new JSObject();
                out.put("ok", true);
                call.resolve(out);
            } catch (Exception e) {
                JSObject out = new JSObject();
                out.put("ok", false);
                out.put("error", e.getMessage());
                call.resolve(out);
            }
        });
    }

    @PluginMethod
    public void openCarOemHome(PluginCall call) {
        mainHandler.post(() -> {
            PackageManager pm = getContext().getPackageManager();
            String selfPkg = getContext().getPackageName();

            for (String pkg : OEM_HOME_PACKAGES) {
                if (pkg.equals(selfPkg)) continue;
                Intent launch = pm.getLaunchIntentForPackage(pkg);
                if (launch != null) {
                    launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(launch);
                    JSObject out = new JSObject();
                    out.put("ok", true);
                    out.put("message", pkg);
                    call.resolve(out);
                    return;
                }
            }

            // Fallback: pick another HOME launcher activity on the box
            Intent homeIntent = new Intent(Intent.ACTION_MAIN);
            homeIntent.addCategory(Intent.CATEGORY_HOME);
            List<ResolveInfo> homes = pm.queryIntentActivities(homeIntent, 0);
            for (ResolveInfo ri : homes) {
                if (ri.activityInfo == null) continue;
                String pkg = ri.activityInfo.packageName;
                if (pkg != null && !pkg.equals(selfPkg)) {
                    Intent target = new Intent(Intent.ACTION_MAIN);
                    target.addCategory(Intent.CATEGORY_HOME);
                    target.setPackage(pkg);
                    target.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    getContext().startActivity(target);
                    JSObject out = new JSObject();
                    out.put("ok", true);
                    out.put("message", pkg);
                    call.resolve(out);
                    return;
                }
            }

            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("message", "No alternate home launcher found");
            call.resolve(out);
        });
    }

    @PluginMethod
    public void launchSplitScreen(PluginCall call) {
        String primaryPkg = call.getString("primaryPackage", "com.google.android.apps.maps");
        String secondaryPkg = call.getString("secondaryPackage", "com.google.android.youtube");

        mainHandler.post(() -> {
            PackageManager pm = getContext().getPackageManager();
            boolean primaryOk = launchIntentInternal(primaryPkg, null);
            if (!primaryOk) {
                JSObject out = new JSObject();
                out.put("ok", false);
                out.put("fallbackFullscreen", true);
                call.resolve(out);
                return;
            }

            mainHandler.postDelayed(() -> {
                try {
                    Intent secondary = pm.getLaunchIntentForPackage(secondaryPkg);
                    if (secondary == null) {
                        JSObject out = new JSObject();
                        out.put("ok", false);
                        out.put("fallbackFullscreen", true);
                        call.resolve(out);
                        return;
                    }
                    secondary.addFlags(
                            Intent.FLAG_ACTIVITY_LAUNCH_ADJACENT
                                    | Intent.FLAG_ACTIVITY_NEW_TASK
                                    | Intent.FLAG_ACTIVITY_MULTIPLE_TASK
                    );
                    getContext().startActivity(secondary);
                    JSObject out = new JSObject();
                    out.put("ok", true);
                    call.resolve(out);
                } catch (Exception e) {
                    boolean fallbackOk = launchIntentInternal(secondaryPkg, null);
                    JSObject out = new JSObject();
                    out.put("ok", fallbackOk);
                    out.put("fallbackFullscreen", true);
                    call.resolve(out);
                }
            }, 300);
        });
    }

    @PluginMethod
    public void getPermissionsStatus(PluginCall call) {
        call.resolve(buildPermissionsObject());
    }

    @PluginMethod
    public void requestPermissions(PluginCall call) {
        List<String> needed = new ArrayList<>();
        if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.ACCESS_FINE_LOCATION)
                != PackageManager.PERMISSION_GRANTED) {
            needed.add(Manifest.permission.ACCESS_FINE_LOCATION);
            needed.add(Manifest.permission.ACCESS_COARSE_LOCATION);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.BLUETOOTH_CONNECT)
                    != PackageManager.PERMISSION_GRANTED) {
                needed.add(Manifest.permission.BLUETOOTH_CONNECT);
            }
            if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.BLUETOOTH_SCAN)
                    != PackageManager.PERMISSION_GRANTED) {
                needed.add(Manifest.permission.BLUETOOTH_SCAN);
            }
        }

        if (!needed.isEmpty() && getActivity() != null) {
            ActivityCompat.requestPermissions(
                    getActivity(),
                    needed.toArray(new String[0]),
                    REQ_RUNTIME_PERMS
            );
        }

        mainHandler.postDelayed(() -> call.resolve(buildPermissionsObject()), 350);
    }

    private JSObject buildPermissionsObject() {
        boolean location =
                ContextCompat.checkSelfPermission(getContext(), Manifest.permission.ACCESS_FINE_LOCATION)
                        == PackageManager.PERMISSION_GRANTED
                        || ContextCompat.checkSelfPermission(getContext(), Manifest.permission.ACCESS_COARSE_LOCATION)
                        == PackageManager.PERMISSION_GRANTED;

        boolean bluetooth = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            bluetooth = ContextCompat.checkSelfPermission(getContext(), Manifest.permission.BLUETOOTH_CONNECT)
                    == PackageManager.PERMISSION_GRANTED;
        }

        boolean installPackages = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            installPackages = getContext().getPackageManager().canRequestPackageInstalls();
        }

        JSObject out = new JSObject();
        out.put("location", location);
        out.put("bluetooth", bluetooth);
        out.put("installPackages", installPackages);
        return out;
    }

    @SuppressLint("MissingPermission")
    @PluginMethod
    public void getPairedBluetoothDevices(PluginCall call) {
        JSArray arr = new JSArray();
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
                    && ContextCompat.checkSelfPermission(getContext(), Manifest.permission.BLUETOOTH_CONNECT)
                    != PackageManager.PERMISSION_GRANTED) {
                JSObject out = new JSObject();
                out.put("devices", arr);
                call.resolve(out);
                return;
            }

            BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
            if (adapter != null && adapter.isEnabled()) {
                Set<BluetoothDevice> bonded = adapter.getBondedDevices();
                if (bonded != null) {
                    for (BluetoothDevice dev : bonded) {
                        JSObject obj = new JSObject();
                        obj.put("name", dev.getName() != null ? dev.getName() : "Bluetooth Device");
                        obj.put("address", dev.getAddress());
                        arr.put(obj);
                    }
                }
            }
        } catch (Exception ignored) {
            // Return empty list safely
        }
        JSObject out = new JSObject();
        out.put("devices", arr);
        call.resolve(out);
    }

    @SuppressLint("MissingPermission")
    @PluginMethod
    public void connectObd2(PluginCall call) {
        String address = call.getString("address");
        String name = call.getString("name", "ELM327 OBD2");
        if (address == null || address.trim().isEmpty()) {
            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("error", "Missing device address");
            call.resolve(out);
            return;
        }

        disconnectObd2Internal();
        obdDeviceName = name;

        executor.execute(() -> {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
                        && ContextCompat.checkSelfPermission(getContext(), Manifest.permission.BLUETOOTH_CONNECT)
                        != PackageManager.PERMISSION_GRANTED) {
                    emitObdError("Bluetooth permission required");
                    JSObject out = new JSObject();
                    out.put("ok", false);
                    out.put("error", "Bluetooth permission required");
                    call.resolve(out);
                    return;
                }

                BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
                if (adapter == null || !adapter.isEnabled()) {
                    emitObdError("Bluetooth is turned off");
                    JSObject out = new JSObject();
                    out.put("ok", false);
                    out.put("error", "Bluetooth is turned off");
                    call.resolve(out);
                    return;
                }

                BluetoothDevice device = adapter.getRemoteDevice(address);
                BluetoothSocket socket = device.createRfcommSocketToServiceRecord(SPP_UUID);
                try {
                    adapter.cancelDiscovery();
                } catch (Exception ignored) {}
                socket.connect();

                obdSocket = socket;
                obdRunning = true;

                InputStream in = socket.getInputStream();
                OutputStream outStream = socket.getOutputStream();

                // Safe read-only ELM327 initialization
                sendElmCommand(outStream, in, "ATZ");
                sendElmCommand(outStream, in, "ATE0");
                sendElmCommand(outStream, in, "ATL0");
                sendElmCommand(outStream, in, "ATS0");
                sendElmCommand(outStream, in, "ATSP0");

                JSObject okRes = new JSObject();
                okRes.put("ok", true);
                call.resolve(okRes);

                while (obdRunning && obdSocket != null && obdSocket.isConnected()) {
                    try {
                        String coolantResp = sendElmCommand(outStream, in, "0105");
                        String voltResp = sendElmCommand(outStream, in, "ATRV");
                        String speedResp = sendElmCommand(outStream, in, "010D");

                        int coolantC = parseCoolantTemp(coolantResp);
                        double batteryV = parseVoltage(voltResp);
                        int ecuSpeed = parseSpeed(speedResp);

                        JSObject ev = new JSObject();
                        ev.put("connected", true);
                        ev.put("deviceName", obdDeviceName);
                        if (coolantC > -100) ev.put("coolantC", coolantC);
                        if (!Double.isNaN(batteryV)) ev.put("batteryV", batteryV);
                        if (ecuSpeed >= 0) ev.put("ecuSpeed", ecuSpeed);
                        notifyListeners("obd2Data", ev);

                        Thread.sleep(2000);
                    } catch (InterruptedException ie) {
                        break;
                    } catch (Exception loopErr) {
                        emitObdError(loopErr.getMessage());
                        break;
                    }
                }
            } catch (Exception e) {
                emitObdError(e.getMessage());
                JSObject fail = new JSObject();
                fail.put("ok", false);
                fail.put("error", e.getMessage());
                call.resolve(fail);
            } finally {
                disconnectObd2Internal();
            }
        });
    }

    @PluginMethod
    public void disconnectObd2(PluginCall call) {
        disconnectObd2Internal();
        JSObject ev = new JSObject();
        ev.put("connected", false);
        notifyListeners("obd2Data", ev);

        JSObject out = new JSObject();
        out.put("ok", true);
        call.resolve(out);
    }

    private void disconnectObd2Internal() {
        obdRunning = false;
        BluetoothSocket s = obdSocket;
        obdSocket = null;
        if (s != null) {
            try {
                s.close();
            } catch (Exception ignored) {}
        }
    }

    private void emitObdError(String msg) {
        JSObject ev = new JSObject();
        ev.put("connected", false);
        if (msg != null) ev.put("error", msg);
        notifyListeners("obd2Data", ev);
    }

    private String sendElmCommand(OutputStream out, InputStream in, String cmd) throws Exception {
        out.write((cmd + "\r").getBytes(StandardCharsets.US_ASCII));
        out.flush();

        StringBuilder sb = new StringBuilder();
        long start = System.currentTimeMillis();
        while (System.currentTimeMillis() - start < 2200) {
            if (in.available() > 0) {
                int b = in.read();
                if (b < 0 || b == '>') break;
                sb.append((char) b);
            } else {
                Thread.sleep(25);
            }
        }
        return sb.toString().replace("\r", " ").replace("\n", " ").trim();
    }

    private int parseCoolantTemp(String resp) {
        String clean = resp.replaceAll("\\s+", "").toUpperCase();
        int idx = clean.indexOf("4105");
        if (idx >= 0 && clean.length() >= idx + 6) {
            try {
                return Integer.parseInt(clean.substring(idx + 4, idx + 6), 16) - 40;
            } catch (NumberFormatException ignored) {}
        }
        return -999;
    }

    private int parseSpeed(String resp) {
        String clean = resp.replaceAll("\\s+", "").toUpperCase();
        int idx = clean.indexOf("410D");
        if (idx >= 0 && clean.length() >= idx + 6) {
            try {
                return Integer.parseInt(clean.substring(idx + 4, idx + 6), 16);
            } catch (NumberFormatException ignored) {}
        }
        return -1;
    }

    private double parseVoltage(String resp) {
        String clean = resp.replaceAll("[^0-9.]", "");
        if (clean.isEmpty()) return Double.NaN;
        try {
            return Double.parseDouble(clean);
        } catch (NumberFormatException e) {
            return Double.NaN;
        }
    }

    @PluginMethod
    public void downloadAndInstallApk(PluginCall call) {
        String urlStr = call.getString("url");
        String fileName = call.getString("fileName", "ShiftDrive-update.apk");

        if (urlStr == null || urlStr.trim().isEmpty()) {
            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("error", "Missing APK URL");
            call.resolve(out);
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !getContext().getPackageManager().canRequestPackageInstalls()) {
            JSObject out = new JSObject();
            out.put("ok", false);
            out.put("needsInstallPermission", true);
            call.resolve(out);
            return;
        }

        executor.execute(() -> {
            HttpURLConnection conn = null;
            try {
                File dir = new File(getContext().getCacheDir(), "updates");
                if (!dir.exists()) dir.mkdirs();
                File apkFile = new File(dir, fileName.replaceAll("[^a-zA-Z0-9._-]", "_"));

                URL url = new URL(urlStr);
                conn = (HttpURLConnection) url.openConnection();
                conn.setInstanceFollowRedirects(true);
                conn.setConnectTimeout(15000);
                conn.setReadTimeout(30000);
                conn.connect();

                int code = conn.getResponseCode();
                if (code < 200 || code >= 300) {
                    emitUpdateProgress(0, "error", "HTTP " + code);
                    JSObject out = new JSObject();
                    out.put("ok", false);
                    out.put("error", "Download failed (HTTP " + code + ")");
                    call.resolve(out);
                    return;
                }

                long total = conn.getContentLengthLong();
                long downloaded = 0;
                int lastPct = -1;

                try (InputStream in = new BufferedInputStream(conn.getInputStream());
                     FileOutputStream fos = new FileOutputStream(apkFile)) {
                    byte[] buf = new byte[8192];
                    int read;
                    while ((read = in.read(buf)) != -1) {
                        fos.write(buf, 0, read);
                        downloaded += read;
                        if (total > 0) {
                            int pct = (int) Math.min(100, (downloaded * 100L) / total);
                            if (pct != lastPct) {
                                lastPct = pct;
                                emitUpdateProgress(pct, "downloading", null);
                            }
                        }
                    }
                    fos.flush();
                }

                emitUpdateProgress(100, "installing", null);

                mainHandler.post(() -> {
                    try {
                        Uri contentUri = FileProvider.getUriForFile(
                                getContext(),
                                getContext().getPackageName() + ".fileprovider",
                                apkFile
                        );
                        Intent install = new Intent(Intent.ACTION_VIEW);
                        install.setDataAndType(contentUri, "application/vnd.android.package-archive");
                        install.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        getContext().startActivity(install);

                        emitUpdateProgress(100, "done", null);
                        JSObject out = new JSObject();
                        out.put("ok", true);
                        call.resolve(out);
                    } catch (Exception err) {
                        emitUpdateProgress(0, "error", err.getMessage());
                        JSObject out = new JSObject();
                        out.put("ok", false);
                        out.put("error", err.getMessage());
                        call.resolve(out);
                    }
                });
            } catch (Exception e) {
                emitUpdateProgress(0, "error", e.getMessage());
                JSObject out = new JSObject();
                out.put("ok", false);
                out.put("error", e.getMessage());
                call.resolve(out);
            } finally {
                if (conn != null) conn.disconnect();
            }
        });
    }

    private void emitUpdateProgress(int progress, String status, String error) {
        JSObject ev = new JSObject();
        ev.put("progress", progress);
        ev.put("status", status);
        if (error != null) ev.put("error", error);
        notifyListeners("updateProgress", ev);
    }

    private String drawableToDataUrl(Drawable drawable, int sizePx) {
        if (drawable == null) return null;
        Bitmap bmp;
        if (drawable instanceof BitmapDrawable && ((BitmapDrawable) drawable).getBitmap() != null) {
            Bitmap src = ((BitmapDrawable) drawable).getBitmap();
            bmp = Bitmap.createScaledBitmap(src, sizePx, sizePx, true);
        } else {
            bmp = Bitmap.createBitmap(sizePx, sizePx, Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(bmp);
            drawable.setBounds(0, 0, canvas.getWidth(), canvas.getHeight());
            drawable.draw(canvas);
        }
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        bmp.compress(Bitmap.CompressFormat.PNG, 85, baos);
        return "data:image/png;base64," + Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP);
    }

    @Override
    protected void handleOnDestroy() {
        disconnectObd2Internal();
        executor.shutdownNow();
        super.handleOnDestroy();
    }
}
