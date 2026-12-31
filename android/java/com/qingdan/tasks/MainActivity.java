package com.qingdan.tasks;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final String STATE_FILE_NAME = "qingdan_state.json";
    private static final String ENTRY_URL = "file:///android_asset/www/index.html";
    private static final int REQ_EXPORT_BACKUP = 1001;
    private static final int REQ_IMPORT_BACKUP = 1002;

    private final Object fileLock = new Object();
    private WebView webView;
    private String pendingExportJson = null;
    private String pendingImportMode = "merge";

    private static final class OfflineWebViewClient extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri != null && "file".equals(uri.getScheme())) {
                String s = uri.toString();
                if (s.startsWith("file:///android_asset/www/")) {
                    return false;
                }
            }
            return true;
        }
    }

    private static final class BackHandler implements OnBackInvokedCallback {
        private final WeakReference<MainActivity> activityRef;

        BackHandler(MainActivity activity) {
            this.activityRef = new WeakReference<>(activity);
        }

        @Override
        public void onBackInvoked() {
            MainActivity activity = activityRef.get();
            if (activity != null) {
                activity.handleBackNavigation();
            }
        }
    }

    private static final class BackEvalCallback implements ValueCallback<String> {
        private final WeakReference<MainActivity> activityRef;

        BackEvalCallback(MainActivity activity) {
            this.activityRef = new WeakReference<>(activity);
        }

        @Override
        public void onReceiveValue(String value) {
            MainActivity activity = activityRef.get();
            if (activity != null && !"true".equals(value)) {
                activity.finish();
            }
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            View decor = getWindow().getDecorView();
            int flags = decor.getSystemUiVisibility();
            flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            decor.setSystemUiVisibility(flags);
        }

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xFFFFFFFF);
        root.setFitsSystemWindows(true);

        webView = new WebView(this);
        webView.setBackgroundColor(0xFFFFFFFF);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setBlockNetworkLoads(true);
        settings.setAllowFileAccess(true);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setAllowContentAccess(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);

        webView.setWebViewClient(new OfflineWebViewClient());
        webView.addJavascriptInterface(new NativeBridge(), "QingdanNative");
        root.addView(webView);
        setContentView(root);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    new BackHandler(this)
            );
        }

        webView.loadUrl(ENTRY_URL);
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        handleBackNavigation();
    }

    void handleBackNavigation() {
        if (webView == null) {
            finish();
            return;
        }
        webView.evaluateJavascript(
                "(function(){ return window.QingdanApp && window.QingdanApp.handleBack ? !!window.QingdanApp.handleBack() : false; })()",
                new BackEvalCallback(this)
        );
    }

    private String escapeJsString(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\")
                .replace("'", "\\'")
                .replace("\n", "\\n")
                .replace("\r", "");
    }

    private static final class JsRunner implements Runnable {
        private final WeakReference<MainActivity> ref;
        private final String js;

        JsRunner(MainActivity activity, String js) {
            this.ref = new WeakReference<>(activity);
            this.js = js;
        }

        @Override
        public void run() {
            MainActivity activity = ref.get();
            if (activity != null && activity.webView != null) {
                activity.webView.evaluateJavascript(js, null);
            }
        }
    }

    private static final class ExportRunner implements Runnable {
        private final WeakReference<MainActivity> ref;
        private final String filename;

        ExportRunner(MainActivity activity, String filename) {
            this.ref = new WeakReference<>(activity);
            this.filename = filename;
        }

        @Override
        public void run() {
            MainActivity activity = ref.get();
            if (activity != null) {
                activity.launchExportPicker(filename);
            }
        }
    }

    private static final class ImportRunner implements Runnable {
        private final WeakReference<MainActivity> ref;

        ImportRunner(MainActivity activity) {
            this.ref = new WeakReference<>(activity);
        }

        @Override
        public void run() {
            MainActivity activity = ref.get();
            if (activity != null) {
                activity.launchImportPicker();
            }
        }
    }

    private void runJs(String js) {
        runOnUiThread(new JsRunner(this, js));
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_EXPORT_BACKUP) {
            String json = pendingExportJson;
            pendingExportJson = null;
            if (resultCode != RESULT_OK || data == null || data.getData() == null || json == null) {
                notifyExport(false, "已取消导出");
                return;
            }
            Uri uri = data.getData();
            try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new Exception("无法打开目标文件");
                out.write(json.getBytes(StandardCharsets.UTF_8));
                out.flush();
                notifyExport(true, "备份已保存");
            } catch (Exception e) {
                notifyExport(false, "导出失败：" + e.getMessage());
            }
        } else if (requestCode == REQ_IMPORT_BACKUP) {
            String mode = pendingImportMode != null ? pendingImportMode : "merge";
            if (resultCode != RESULT_OK || data == null || data.getData() == null) {
                return;
            }
            Uri uri = data.getData();
            try (InputStream in = getContentResolver().openInputStream(uri)) {
                if (in == null) throw new Exception("无法读取所选文件");
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                byte[] chunk = new byte[8192];
                int n;
                int total = 0;
                while ((n = in.read(chunk)) != -1) {
                    total += n;
                    if (total > 8 * 1024 * 1024) {
                        throw new Exception("备份文件过大");
                    }
                    buf.write(chunk, 0, n);
                }
                String b64 = Base64.encodeToString(buf.toByteArray(), Base64.NO_WRAP);
                String js = "window.QingdanApp && window.QingdanApp.onNativeImportData('"
                        + escapeJsString(mode) + "','" + b64 + "');";
                runJs(js);
            } catch (Exception e) {
                String msg = escapeJsString("读取备份失败：" + e.getMessage());
                runJs("window.QingdanApp && window.QingdanApp.onNativeImportError('" + msg + "');");
            }
        }
    }

    private void notifyExport(boolean ok, String message) {
        String js = "window.QingdanApp && window.QingdanApp.onNativeExportResult("
                + (ok ? "true" : "false") + ",'" + escapeJsString(message) + "');";
        runJs(js);
    }

    void launchExportPicker(String filename) {
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE, filename != null && !filename.isEmpty() ? filename : "qingdan-backup.json");
        startActivityForResult(intent, REQ_EXPORT_BACKUP);
    }

    void launchImportPicker() {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("*/*");
        intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json", "text/plain", "application/octet-stream"});
        startActivityForResult(intent, REQ_IMPORT_BACKUP);
    }

    private final class NativeBridge {
        @JavascriptInterface
        public boolean isAndroidNative() {
            return true;
        }

        @JavascriptInterface
        public String readData() {
            synchronized (fileLock) {
                File file = new File(getFilesDir(), STATE_FILE_NAME);
                if (!file.exists() || !file.isFile()) {
                    return "";
                }
                try (FileInputStream fis = new FileInputStream(file)) {
                    ByteArrayOutputStream bos = new ByteArrayOutputStream();
                    byte[] buf = new byte[8192];
                    int len;
                    while ((len = fis.read(buf)) != -1) {
                        bos.write(buf, 0, len);
                    }
                    return new String(bos.toByteArray(), StandardCharsets.UTF_8);
                } catch (Exception e) {
                    return "";
                }
            }
        }

        @JavascriptInterface
        public boolean writeData(String json) {
            synchronized (fileLock) {
                File dir = getFilesDir();
                File target = new File(dir, STATE_FILE_NAME);
                File tmp = new File(dir, STATE_FILE_NAME + ".tmp");
                try {
                    byte[] data = (json == null ? "" : json).getBytes(StandardCharsets.UTF_8);
                    try (FileOutputStream fos = new FileOutputStream(tmp)) {
                        fos.write(data);
                        fos.flush();
                        fos.getFD().sync();
                    }
                    if (target.exists() && !target.delete()) {
                        try (FileOutputStream fos = new FileOutputStream(target)) {
                            fos.write(data);
                            fos.flush();
                            fos.getFD().sync();
                        }
                        tmp.delete();
                        return true;
                    }
                    if (!tmp.renameTo(target)) {
                        try (FileOutputStream fos = new FileOutputStream(target)) {
                            fos.write(data);
                            fos.flush();
                            fos.getFD().sync();
                        }
                        tmp.delete();
                    }
                    return true;
                } catch (Exception e) {
                    tmp.delete();
                    return false;
                }
            }
        }

        @JavascriptInterface
        public void requestExport(String json, String filename) {
            pendingExportJson = json;
            runOnUiThread(new ExportRunner(MainActivity.this, filename));
        }

        @JavascriptInterface
        public void requestImport(String mode) {
            pendingImportMode = (mode != null && !mode.isEmpty()) ? mode : "merge";
            runOnUiThread(new ImportRunner(MainActivity.this));
        }
    }
}
