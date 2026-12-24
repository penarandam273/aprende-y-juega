package com.luis.aprendejuega;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONArray;
import org.json.JSONObject;
import org.json.JSONException;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.Locale;

/**
 * Aprende y Juega: la app completa vive en assets/ (HTML + JavaScript) y se muestra en un WebView.
 * Esta clase solo agrega lo que el WebView no trae: guardar archivos, leer en voz alta (español e inglés),
 * reconocer la voz del niño para Teacher Owl y pedir el permiso del micrófono.
 */
public class MainActivity extends Activity {

    private static final String HOST = "appassets.androidplatform.net";
    private static final int REQ_MIC = 7;
    private static final int REQ_MIC_VOZ = 8;
    private static final int REQ_ARCHIVO = 9;
    private static final int REQ_GUARDAR_COMO = 10;
    private byte[] guardarComoBytes;
    private String guardarComoNombre;
    private ValueCallback<Uri[]> archivoCb;
    private Uri fotoUri;
    private WebView webImprimir;          // WebView aparte para imprimir o guardar en PDF un documento
    private Uri ultimoArchivo;            // último documento guardado (para compartirlo)

    private WebView web;
    private TextToSpeech tts;
    private boolean ttsListo = false;
    // voz fluida: la voz elegida por idioma se guarda (buscarla cada vez es lento) y no se cambia el idioma si ya está puesto
    private final java.util.HashMap<String, Voice> cacheVoz = new java.util.HashMap<>();
    private String claveVozActual = null;
    /** -100 sin respuesta del motor todavía, 0 iniciado bien, -1 falló al iniciar */
    private int ttsEstado = -100;
    private boolean ttsReintento = false;
    private PermissionRequest pendingMic;
    private SpeechRecognizer reconocedor;
    private String idiomaPendiente;
    // Voz: cada pedido nuevo cancela el anterior (turno). Teacher Owl habla español y dice las palabras en inglés.
    private volatile int turnoCola = 0;
    private volatile String ultimoId = "";   // id de la última frase que se mandó a hablar
    private final Handler mano = new Handler(Looper.getMainLooper());
    private long finEscucha = 0;              // cuándo soltó el micrófono (para no hablar encima)
    private ArrayList<String> parciales = new ArrayList<>();
    private boolean reintentoMic = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        guardarEnlace(getIntent());
        super.onCreate(savedInstanceState);

        web = new WebView(this);
        setContentView(web);

        WebSettings s = web.getSettings();
        // ⚡ fluidez: con memoria suficiente, el WebView prepara la parte de abajo de la pantalla antes de desplazarse
        try {
            android.app.ActivityManager am = (android.app.ActivityManager) getSystemService(ACTIVITY_SERVICE);
            android.app.ActivityManager.MemoryInfo mi = new android.app.ActivityManager.MemoryInfo();
            if (am != null) am.getMemoryInfo(mi);
            boolean pocaMemoria = am == null || am.isLowRamDevice() || mi.totalMem < 3L * 1024 * 1024 * 1024;
            if (Build.VERSION.SDK_INT >= 23 && !pocaMemoria) s.setOffscreenPreRaster(true);
            web.setLayerType(android.view.View.LAYER_TYPE_HARDWARE, null);
        } catch (Exception ignored) { }
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .setDomain(HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (HOST.equals(u.getHost())) return false;
                if (!urlSegura(u.toString())) { avisoPaginaBloqueada(); return true; }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u));
                } catch (Exception ignored) {
                }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> {
                    if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                        request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    } else {
                        pendingMic = request;
                        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC);
                    }
                });
            }

            // <input type="file">: elegir una foto de la galería o tomarla con la cámara (traducir fotos, corrector)
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (archivoCb != null) archivoCb.onReceiveValue(null);
                archivoCb = cb;
                fotoUri = null;
                try {
                    Intent elegir = params.createIntent();
                    elegir.addCategory(Intent.CATEGORY_OPENABLE);
                    String[] tipos = params.getAcceptTypes();
                    boolean esImagen = tipos != null && tipos.length > 0 && tipos[0] != null && tipos[0].startsWith("image");
                    if (!esImagen) elegir.setType("*/*");
                    Intent menu = Intent.createChooser(elegir, "Elegir foto");
                    if (esImagen && Build.VERSION.SDK_INT >= 29) {
                        ContentValues v = new ContentValues();
                        v.put(MediaStore.Images.Media.DISPLAY_NAME, "foto_" + System.currentTimeMillis() + ".jpg");
                        v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                        v.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/AprendeYJuega");
                        fotoUri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                        if (fotoUri != null) {
                            Intent camara = new Intent(MediaStore.ACTION_IMAGE_CAPTURE)
                                    .putExtra(MediaStore.EXTRA_OUTPUT, fotoUri)
                                    .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            menu.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{camara});
                        }
                    }
                    startActivityForResult(menu, REQ_ARCHIVO);
                } catch (Exception e) {
                    archivoCb = null;
                    return false;
                }
                return true;
            }

            // Los enlaces con target="_blank" llegan aquí: abrirlos en el navegador del teléfono
            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, android.os.Message resultMsg) {
                WebView.HitTestResult r = view.getHitTestResult();
                String url = r != null ? r.getExtra() : null;
                if (url != null && !urlSegura(url)) { avisoPaginaBloqueada(); return false; }
                if (url != null) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                    } catch (Exception ignored) {
                    }
                }
                return false;
            }
        });
        s.setSupportMultipleWindows(true);

        iniciarVoz(null);

        web.addJavascriptInterface(new Bridge(), "Android");
        web.loadUrl("https://" + HOST + "/assets/index.html");
    }

    /** Arranca el motor de voz. Si el predeterminado falla, prueba con el primero instalado. */
    private void iniciarVoz(String motor) {
        ttsEstado = -100;
        TextToSpeech.OnInitListener alIniciar = status -> {
            ttsEstado = status;
            if (status != TextToSpeech.SUCCESS) {
                ttsListo = false;
                if (!ttsReintento && tts != null) {
                    ttsReintento = true;
                    try {
                        for (TextToSpeech.EngineInfo e : tts.getEngines()) {
                            if (e.name != null && !e.name.equals(motor)) { final String n = e.name; mano.post(() -> iniciarVoz(n)); return; }
                        }
                    } catch (Exception ignored) { }
                }
                avisarFaltaVoz();
                return;
            }
            {
                ttsListo = true;
                cacheVoz.clear(); claveVozActual = null;
                ponerIdioma("es-CO");
                tts.setSpeechRate(0.95f);
                // Por el canal de medios: así el micrófono no la deja bajita ni cortada
                tts.setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { }
                    @Override public void onError(String id) { }
                    @Override public void onDone(String id) {
                        // Cuando termina la última frase de la cola, avisa a la página (modo conversación de Haci)
                        if (id != null && id.equals(ultimoId)) avisarFinHabla();
                    }
                });
            }
        };
        try {
            if (tts != null) tts.shutdown();
        } catch (Exception ignored) { }
        tts = motor == null ? new TextToSpeech(this, alIniciar) : new TextToSpeech(this, alIniciar, motor);
    }

    /** Le dice a la página que la tablet no puede hablar (para mostrar cómo arreglarlo). */
    private void avisarFaltaVoz() {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.onVozFalta && window.onVozFalta()", null); });
    }

    // ---------- Seguridad: páginas para adultos ----------
    private static final String[] DOMINIOS_ADULTOS = {"pornhub.com", "xvideos.com", "xnxx.com", "xhamster.com", "redtube.com", "youporn.com",
            "onlyfans.com", "brazzers.com", "chaturbate.com", "stripchat.com", "livejasmin.com", "bongacams.com", "cam4.com", "spankbang.com",
            "eporner.com", "motherless.com", "rule34.xxx", "nhentai.net", "e-hentai.org", "fapello.com", "erome.com", "tube8.com", "porn.com",
            "beeg.com", "txxx.com", "hqporner.com", "xxx.com"};
    private static final java.util.regex.Pattern HOST_ADULTO = java.util.regex.Pattern.compile(
            "(^|[.\\-])(porn\\w*|p0rn\\w*|xxx\\w*|sex\\w*|s3x\\w*|adult\\w*|nsfw\\w*|nude\\w*|naked\\w*|hentai\\w*|erotic\\w*|xvideos?|xnxx|xhamster|redtube|youporn|onlyfans|camgirl\\w*|milf\\w*|escort\\w*|strip\\w*)([.\\-]|$)");
    private static final java.util.regex.Pattern PEDIDO_ADULTO = java.util.regex.Pattern.compile(
            "\\bp+o+r+n\\w*|\\bxxx\\b|\\bhentai\\b|\\bnsfw\\b|\\bonly ?fans\\b|\\bnudes\\b|\\bsexy\\b|\\berotic\\w*|\\bmasturb\\w*"
                    + "|\\bsex (video|videos|tape|chat|pics?|movie|movies|cam|cams)\\b|\\bvideos? (de )?sexo\\b|\\bsexo (gratis|en vivo|caliente|explicito)\\b"
                    + "|\\b(desnud\\w*|naked|nude)\\b.*\\b(foto|fotos|video|videos|imagen|imagenes|pic|pics|photo|photos|chica|chicas|mujer|mujeres|girl|girls)\\b"
                    + "|\\b(foto|fotos|video|videos|imagen|imagenes|pic|pics|photo|photos)\\b.*\\b(desnud\\w*|naked|nude)\\b|\\bpaginas? (para|de) adultos\\b|\\bcontenido (para )?adultos\\b");

    /** true si la dirección no es de adultos (dominio conocido, palabras en el dominio o en lo que se busca). */
    static boolean urlSegura(String url) {
        try {
            Uri u = Uri.parse(url);
            String esquema = u.getScheme() == null ? "" : u.getScheme().toLowerCase(Locale.ROOT);
            if (!esquema.equals("http") && !esquema.equals("https")) return true;
            String host = u.getHost() == null ? "" : u.getHost().toLowerCase(Locale.ROOT);
            if (host.startsWith("www.")) host = host.substring(4);
            if (host.endsWith(".xxx") || host.endsWith(".porn") || host.endsWith(".sex") || host.endsWith(".adult")) return false;
            for (String d : DOMINIOS_ADULTOS) if (host.equals(d) || host.endsWith("." + d)) return false;
            String sinFin = host.replaceAll("\\.[a-z]+$", "");
            if (HOST_ADULTO.matcher(sinFin).find()) return false;
            StringBuilder pedido = new StringBuilder(u.getPath() == null ? "" : u.getPath().replaceAll("[/_\\-+]+", " "));
            for (String k : new String[]{"q", "query", "search", "search_query", "srsearch", "p", "text", "k", "keywords"}) {
                String v = u.getQueryParameter(k);
                if (v != null) pedido.append(' ').append(v);
            }
            String t = java.text.Normalizer.normalize(pedido.toString().toLowerCase(Locale.ROOT), java.text.Normalizer.Form.NFD)
                    .replaceAll("\\p{M}", "").replace('0', 'o').replace('3', 'e').replace('@', 'a').replaceAll("[^a-z0-9ñ ]+", " ");
            return !PEDIDO_ADULTO.matcher(t).find();
        } catch (Exception e) {
            return true;
        }
    }

    private void avisoPaginaBloqueada() {
        runOnUiThread(() -> web.evaluateJavascript("window.toast && toast('🛡️ Esa página no es para niñas y niños'); try{SEGURIDAD.alerta('página bloqueada')}catch(e){}", null));
    }

    private void avisarFinHabla() {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.onHablaFin && window.onHablaFin()", null); });
    }

    /** Busca una voz femenina instalada para el idioma (sirve para la voz de Haci). */
    /** Voz de mujer para Aura y Haci. Prefiere voces instaladas en la tablet (las de red se cortan si la señal es floja),
     *  del idioma exacto, de buena calidad y de poca demora. Se busca una sola vez por idioma. */
    private Voice vozMujer(String tag) {
        if (cacheVoz.containsKey(tag)) return cacheVoz.get(tag);
        Voice mejor = null; int puntos = Integer.MIN_VALUE;
        try {
            String lang = Locale.forLanguageTag(tag).getLanguage();
            for (Voice v : tts.getVoices()) {
                if (v.getLocale() == null || !lang.equals(v.getLocale().getLanguage())) continue;
                if (v.getFeatures() != null && v.getFeatures().contains("notInstalled")) continue;
                String n = v.getName().toLowerCase(Locale.ROOT);
                boolean mujer = n.contains("female") || n.contains("-sfb") || n.contains("-esf") || n.contains("-eea") || n.contains("-eee") || n.contains("-sfc") || n.contains("-tpf") || n.contains("-iob") || n.contains("-iog");
                if (!mujer) continue;
                int p = 0;
                if (!v.isNetworkConnectionRequired() && !n.contains("network")) p += 1000;   // local: sin cortes
                if (v.getLocale().toLanguageTag().equalsIgnoreCase(tag)) p += 200;
                p += v.getQuality() / 10;            // 100 (muy baja) … 500 (muy alta)
                p += (500 - v.getLatency()) / 10;    // menos demora, más fluida
                if (p > puntos) { puntos = p; mejor = v; }
            }
        } catch (Exception e) { mejor = null; }
        // si la única voz de mujer necesita internet, mejor la voz local del idioma (no se corta)
        if (mejor != null && (mejor.isNetworkConnectionRequired() || mejor.getName().toLowerCase(Locale.ROOT).contains("network"))) mejor = null;
        cacheVoz.put(tag, mejor);
        return mejor;
    }

    private void ponerIdioma(String tag) {
        if (tts == null || !ttsListo) return;
        Locale l = Locale.forLanguageTag(tag);
        int r = tts.setLanguage(l);
        if (r < 0) tts.setLanguage(new Locale(l.getLanguage()));
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_GUARDAR_COMO) {
            // «Guardar como…»: se escribe el archivo donde la persona eligió (una carpeta o una nube como Claro drive)
            String msg;
            if (resultCode == RESULT_OK && data != null && data.getData() != null && guardarComoBytes != null) {
                try (OutputStream os = getContentResolver().openOutputStream(data.getData())) { os.write(guardarComoBytes); msg = "Guardado: " + guardarComoNombre; }
                catch (Exception e) { msg = "No se pudo guardar: " + e.getMessage(); }
            } else msg = "No se guardó (cancelado)";
            guardarComoBytes = null;
            final String js = "window.onGuardadoComo && window.onGuardadoComo(" + JSONObject.quote(msg) + ")";
            runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
            return;
        }
        if (requestCode != REQ_ARCHIVO || archivoCb == null) return;
        Uri[] res = null;
        if (resultCode == RESULT_OK) {
            if (data != null && data.getData() != null) res = new Uri[]{data.getData()};
            else if (fotoUri != null) res = new Uri[]{fotoUri};
        }
        // Si tomó otra opción o canceló, se borra la foto vacía que se había preparado
        if (fotoUri != null && (res == null || res[0] != fotoUri)) {
            try { getContentResolver().delete(fotoUri, null, null); } catch (Exception ignored) { }
        }
        archivoCb.onReceiveValue(res);
        archivoCb = null;
        fotoUri = null;
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        boolean ok = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
        if (requestCode == REQ_MIC && pendingMic != null) {
            if (ok) pendingMic.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else pendingMic.deny();
            pendingMic = null;
        } else if (requestCode == REQ_MIC_VOZ) {
            if (ok && idiomaPendiente != null) escuchar(idiomaPendiente);
            else enviarError("Necesito permiso del micrófono para escucharte");
            idiomaPendiente = null;
        }
    }

    // ---------- Reconocimiento de voz para Teacher Owl ----------
    private void escuchar(String idioma) {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            idiomaPendiente = idioma;
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_MIC_VOZ);
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            enviarError("Tu teléfono no tiene reconocimiento de voz");
            return;
        }
        // Primero se calla Owl y se espera un momento: si no, el micrófono se oye a sí mismo o arranca cortado
        turnoCola++;
        boolean hablaba = tts != null && tts.isSpeaking();
        if (tts != null) tts.stop();
        reintentoMic = false;
        mano.postDelayed(() -> empezarEscucha(idioma), hablaba ? 400 : 80);
    }

    private void empezarEscucha(final String idioma) {
        soltarMic(false);
        parciales = new ArrayList<>();
        reconocedor = SpeechRecognizer.createSpeechRecognizer(this);
        reconocedor.setRecognitionListener(new RecognitionListener() {
            @Override
            public void onReadyForSpeech(Bundle params) {
                // Ahora sí: el niño ya puede hablar
                web.evaluateJavascript("window.onVozListo && window.onVozListo()", null);
            }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float rmsdB) { }
            @Override public void onBufferReceived(byte[] buffer) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onEvent(int eventType, Bundle params) { }
            @Override
            public void onPartialResults(Bundle b) {
                ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (l != null && !l.isEmpty() && l.get(0) != null && !l.get(0).trim().isEmpty()) parciales = l;
            }
            @Override
            public void onError(int error) {
                soltarMic(true);
                // El micrófono anterior seguía ocupado: se intenta una vez más
                if ((error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY || error == SpeechRecognizer.ERROR_CLIENT) && !reintentoMic) {
                    reintentoMic = true;
                    mano.postDelayed(() -> empezarEscucha(idioma), 500);
                    return;
                }
                // Se cortó pero alcanzó a entender algo: se usa eso
                if ((error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) && !parciales.isEmpty()) {
                    enviarResultados(parciales);
                    return;
                }
                String msg;
                switch (error) {
                    case SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
                        msg = "No te escuché. Habla cuando el botón diga «¡Habla ahora!»";
                        break;
                    case SpeechRecognizer.ERROR_NO_MATCH:
                        msg = "No te entendí bien";
                        break;
                    case SpeechRecognizer.ERROR_NETWORK:
                    case SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
                        msg = "Se necesita internet para escucharte";
                        break;
                    case SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:
                        msg = "Falta el permiso del micrófono";
                        break;
                    case SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
                        msg = "El micrófono está ocupado. Intenta otra vez";
                        break;
                    default:
                        msg = "No te escuché bien";
                }
                enviarError(msg);
            }
            @Override
            public void onResults(Bundle results) {
                ArrayList<String> lista = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if ((lista == null || lista.isEmpty()) && !parciales.isEmpty()) lista = parciales;
                soltarMic(true);
                enviarResultados(lista);
            }
        });
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, idioma);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, idioma);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        i.putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName());
        // Los niños hacen pausas: se les da más tiempo antes de cortar
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 2000L);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 1500L);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 1200L);
        try {
            reconocedor.startListening(i);
        } catch (Exception e) {
            soltarMic(true);
            enviarError("No se pudo usar el micrófono");
        }
    }

    /** Suelta el micrófono (se destruye después, fuera del aviso del reconocedor). */
    private void soltarMic(boolean marcarFin) {
        if (marcarFin) finEscucha = SystemClock.uptimeMillis();
        final SpeechRecognizer r = reconocedor;
        reconocedor = null;
        if (r != null) mano.post(() -> { try { r.cancel(); r.destroy(); } catch (Exception ignored) { } });
    }

    private void enviarResultados(ArrayList<String> lista) {
        JSONArray arr = new JSONArray();
        if (lista != null) for (String x : lista) arr.put(x);
        String js = "window.onVozResultado && window.onVozResultado(" + JSONObject.quote(arr.toString()) + ")";
        web.evaluateJavascript(js, null);
    }

    // ---------- Voz de Owl: todas las frases se encolan de una vez (sin cortes entre español e inglés) ----------
    private void hablarCola(final ArrayList<String[]> segs) {
        if (tts == null) { avisarFaltaVoz(); return; }
        final int turno = ++turnoCola;
        tts.stop();
        Runnable decir = () -> {
            if (turno != turnoCola || tts == null) return;
            if (!ttsListo) { avisarFaltaVoz(); avisarFinHabla(); return; }
            // Une trozos seguidos del mismo idioma y velocidad, y quita los que no tienen letras
            ArrayList<String[]> unidos = new ArrayList<>();
            for (String[] x : segs) {
                String t = x[0] == null ? "" : x[0].replaceAll("[\\p{So}\\p{Cs}\\uFE0F\\u200D]+", " ").replaceAll("[•·|*#_~`]+", ", ").replaceAll("\\s+", " ").trim();
                if (!t.matches("(?s).*[\\p{L}\\d].*")) continue;
                String aura = x.length > 3 ? x[3] : "0";
                String[] u = unidos.isEmpty() ? null : unidos.get(unidos.size() - 1);
                if (u != null && u[1].equals(x[1]) && u[2].equals(x[2]) && u[3].equals(aura)) u[0] = u[0] + " " + t;
                else unidos.add(new String[]{t, x[1], x[2], aura});
            }
            int n = 0;
            for (String[] x : unidos) {
                String claveVoz = x[1] + "|" + x[3];
                if (!claveVoz.equals(claveVozActual)) {   // cambiar idioma o voz cuesta: solo si es otro
                    ponerIdioma(x[1]);
                    if ("1".equals(x[3])) { Voice f = vozMujer(x[1]); if (f != null) tts.setVoice(f); }
                    claveVozActual = claveVoz;
                }
                // Voz de Haci y Aura: femenina, con el tono apenas más alto (más alto suena robótico)
                tts.setPitch("1".equals(x[3]) ? 1.04f : 1f);
                float v = 1f;
                try { v = Float.parseFloat(x[2]); } catch (Exception ignored) { }
                tts.setSpeechRate(v);
                for (String parte : partir(x[0])) {
                    ultimoId = "t" + turno + "_" + n;
                    tts.speak(parte, n == 0 ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, null, "t" + turno + "_" + n);
                    n++;
                }
            }
            if (n == 0) avisarFinHabla();
        };
        // Si el micrófono acaba de soltarse, se espera un poco para que la voz no salga cortada
        long espera = 450 - (SystemClock.uptimeMillis() - finEscucha);
        if (espera > 0) mano.postDelayed(decir, espera);
        else decir.run();
    }

    /** TextToSpeech tiene un límite por frase: los textos largos se dividen por oraciones. */
    private static ArrayList<String> partir(String t) {
        ArrayList<String> out = new ArrayList<>();
        StringBuilder b = new StringBuilder();
        for (String o : t.split("(?<=[.!?])\\s+")) {
            if (b.length() > 0 && b.length() + o.length() > 3000) { out.add(b.toString()); b.setLength(0); }
            if (b.length() > 0) b.append(' ');
            b.append(o);
        }
        if (b.length() > 0) out.add(b.toString());
        return out;
    }

    private void enviarError(String msg) {
        web.evaluateJavascript("window.onVozError && window.onVozError(" + JSONObject.quote(msg) + ")", null);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.onAndroidBack ? window.onAndroidBack() : false", value -> {
            if (!"true".equals(value)) MainActivity.super.onBackPressed();
        });
    }

    @Override
    protected void onDestroy() {
        if (reconocedor != null) reconocedor.destroy();
        if (tts != null) tts.shutdown();
        web.destroy();
        super.onDestroy();
    }

    /** Funciones que la página puede llamar como Android.saveFile(...), Android.speak(...), Android.listen(...). */
    private class Bridge {

        @JavascriptInterface
        public String saveFile(String base64, String name, String mime) {
            try {
                byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                boolean image = mime.startsWith("image/");
                boolean audio = mime.startsWith("audio/");
                boolean doc = !image && !audio;   // Word, PowerPoint, PDF, texto, HTML: van a Descargas
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                    v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                    String carpeta = image ? Environment.DIRECTORY_PICTURES : (audio ? Environment.DIRECTORY_MUSIC : Environment.DIRECTORY_DOWNLOADS);
                    v.put(MediaStore.MediaColumns.RELATIVE_PATH, carpeta + "/AprendeYJuega");
                    Uri collection = image ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI
                            : (audio ? MediaStore.Audio.Media.EXTERNAL_CONTENT_URI : MediaStore.Downloads.EXTERNAL_CONTENT_URI);
                    Uri uri = getContentResolver().insert(collection, v);
                    if (uri == null) return "No se pudo guardar";
                    try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                        os.write(bytes);
                    }
                    if (doc) ultimoArchivo = uri;
                    return (image ? "Guardado en Galería › Pictures/AprendeYJuega" : (audio ? "Guardado en Música › AprendeYJuega" : "Guardado en Descargas › AprendeYJuega")) + ": " + name;
                } else {
                    File dir = getExternalFilesDir(image ? Environment.DIRECTORY_PICTURES : (audio ? Environment.DIRECTORY_MUSIC : Environment.DIRECTORY_DOCUMENTS));
                    File f = new File(dir, name);
                    try (FileOutputStream os = new FileOutputStream(f)) {
                        os.write(bytes);
                    }
                    return "Guardado: " + f.getAbsolutePath();
                }
            } catch (Exception e) {
                return "No se pudo guardar: " + e.getMessage();
            }
        }

        /** Guarda el documento en Descargas y abre «Compartir» (WhatsApp, Drive, correo…). */
        @JavascriptInterface
        public String shareFile(String base64, String name, String mime) {
            String r = saveFile(base64, name, mime);
            Uri u0 = ultimoArchivo;
            if (Build.VERSION.SDK_INT < 29 || u0 == null) {
                // Android 9 o anterior: se comparte una copia con FileProvider (antes no se podía compartir)
                try {
                    File dir = new File(getCacheDir(), "compartir"); dir.mkdirs();
                    File f = new File(dir, name);
                    try (FileOutputStream os = new FileOutputStream(f)) { os.write(Base64.decode(base64, Base64.DEFAULT)); }
                    u0 = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".archivos", f);
                } catch (Exception e) { return r; }
            }
            final Uri uri = u0;
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType(mime);
                    i.putExtra(Intent.EXTRA_STREAM, uri);
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(i, "Compartir " + name));
                } catch (Exception ignored) {
                }
            });
            return r;
        }

        /** «Guardar como…»: abre el selector de Android para elegir carpeta o nube (Claro drive, Drive, la memoria). */
        @JavascriptInterface
        public String guardarComo(String base64, String name, String mime) {
            try {
                guardarComoBytes = Base64.decode(base64, Base64.DEFAULT);
                guardarComoNombre = name;
                final Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(mime);
                i.putExtra(Intent.EXTRA_TITLE, name);
                runOnUiThread(() -> { try { startActivityForResult(i, REQ_GUARDAR_COMO); } catch (Exception e) { guardarComoBytes = null; } });
                return "ok";
            } catch (Exception e) { return "No se pudo: " + e.getMessage(); }
        }

        /** Llamada a Azure (voz, pronunciación y cerebro de Azure OpenAI) hecha desde Android: sin bloqueos CORS del WebView.
         *  Responde en window.onAzure(id, estado, base64). headersJson = {"Nombre":"valor"}. Plazo: 20 s. */
        @JavascriptInterface
        public void azurePedir(final String id, final String url, final String headersJson, final String bodyB64) {
            new Thread(() -> {
                int codigo = 0; String b64 = "";
                java.net.HttpURLConnection c = null;
                try {
                    String host = new java.net.URL(url).getHost().toLowerCase();
                    if (!url.startsWith("https://") || !(host.endsWith(".microsoft.com") || host.endsWith(".openai.azure.com") || host.endsWith(".cognitiveservices.azure.com") || host.endsWith(".services.ai.azure.com") || host.endsWith(".inference.ai.azure.com") || host.endsWith(".models.ai.azure.com"))) throw new Exception("solo Azure");
                    c = (java.net.HttpURLConnection) new java.net.URL(url).openConnection();
                    c.setConnectTimeout(8000); c.setReadTimeout(60000);
                    c.setRequestMethod("POST"); c.setDoOutput(true);
                    JSONObject h = new JSONObject(headersJson);
                    java.util.Iterator<String> it = h.keys();
                    while (it.hasNext()) { String k = it.next(); c.setRequestProperty(k, h.getString(k)); }
                    byte[] cuerpo = Base64.decode(bodyB64, Base64.DEFAULT);
                    try (OutputStream os = c.getOutputStream()) { os.write(cuerpo); }
                    codigo = c.getResponseCode();
                    java.io.InputStream in = codigo < 400 ? c.getInputStream() : c.getErrorStream();
                    if (in != null) {
                        java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream(); byte[] buf = new byte[16384]; int n;
                        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
                        in.close(); b64 = Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP);
                    }
                } catch (Exception e) { codigo = -1; b64 = ""; }
                finally { if (c != null) c.disconnect(); }
                final String js = "window.onAzure && window.onAzure(" + JSONObject.quote(id) + "," + codigo + "," + JSONObject.quote(b64) + ")";
                runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
            }).start();
        }

        /** Enlace aprendejuega://… recibido (Conectar-Drive.cmd desde el PC). Se entrega una sola vez. */
        @JavascriptInterface
        public String tomarEnlace() { String e = enlacePendiente; enlacePendiente = null; return e == null ? "" : e; }

        /** Versión instalada: "versionName|versionCode" (para el agente de actualizaciones). */
        @JavascriptInterface
        public String versionApp() {
            try {
                android.content.pm.PackageInfo p = getPackageManager().getPackageInfo(getPackageName(), 0);
                long codigo = Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode;
                return p.versionName + "|" + codigo;
            } catch (Exception e) { return "?|0"; }
        }

        /** ¿Android ya permite que esta app instale actualizaciones? (Android 8 o superior lo pide una vez) */
        @JavascriptInterface
        public boolean puedeInstalar() {
            return Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls();
        }

        /** Agente de actualizaciones: baja el APK de un release de GitHub (solo del repositorio de la app)
         *  y abre el instalador de Android (la estudiante o papá confirman). Avisa en window.onActualizacion(estado, dato). */
        @JavascriptInterface
        public void actualizarDesde(final String url) {
            new Thread(() -> {
                java.net.HttpURLConnection c = null;
                try {
                    if (!url.startsWith("https://github.com/penarandam273/aprende-y-juega/releases/download/")) throw new Exception("Solo se aceptan versiones del repositorio de la app");
                    avisarActualizacion("bajando", "0");
                    String u = url; int saltos = 0;
                    while (true) {   // GitHub redirige al almacén de archivos (https → https)
                        c = (java.net.HttpURLConnection) new java.net.URL(u).openConnection();
                        c.setInstanceFollowRedirects(false); c.setConnectTimeout(15000); c.setReadTimeout(60000);
                        int cod = c.getResponseCode();
                        if (cod >= 300 && cod < 400 && saltos++ < 5) { u = c.getHeaderField("Location"); c.disconnect(); if (u == null || !u.startsWith("https://")) throw new Exception("Redirección no válida"); continue; }
                        if (cod != 200) throw new Exception("GitHub respondió " + cod);
                        break;
                    }
                    File dir = new File(getCacheDir(), "actualizacion"); dir.mkdirs();
                    File apk = new File(dir, "AprendeJuega.apk");
                    long total = c.getContentLength(), leidos = 0; int ultimo = -1;
                    try (java.io.InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(apk)) {
                        byte[] buf = new byte[32768]; int n;
                        while ((n = in.read(buf)) > 0) {
                            out.write(buf, 0, n); leidos += n;
                            int pct = total > 0 ? (int) (leidos * 100 / total) : 0;
                            if (pct != ultimo && pct % 5 == 0) { ultimo = pct; avisarActualizacion("bajando", String.valueOf(pct)); }
                        }
                    }
                    if (leidos < 100000) throw new Exception("El archivo llegó incompleto");
                    runOnUiThread(() -> instalarApk(apk));
                } catch (Exception e) {
                    avisarActualizacion("error", e.getMessage() == null ? "No se pudo descargar" : e.getMessage());
                } finally { if (c != null) c.disconnect(); }
            }).start();
        }

        /** Comparte un texto (por ejemplo un resumen) con cualquier app. */
        @JavascriptInterface
        public void shareText(String texto, String titulo) {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_SUBJECT, titulo);
                    i.putExtra(Intent.EXTRA_TEXT, texto);
                    startActivity(Intent.createChooser(i, "Compartir"));
                } catch (Exception ignored) {
                }
            });
        }

        /** Abre la ventana de imprimir de Android con un documento HTML (ahí se puede «Guardar como PDF»). */
        @JavascriptInterface
        public void printHtml(String html, String titulo) {
            runOnUiThread(() -> {
                WebView w = new WebView(MainActivity.this);
                webImprimir = w;
                w.setWebViewClient(new WebViewClient() {
                    @Override
                    public void onPageFinished(WebView view, String url) {
                        try {
                            PrintManager pm = (PrintManager) getSystemService(android.content.Context.PRINT_SERVICE);
                            String t = (titulo == null || titulo.isEmpty()) ? "Documento" : titulo;
                            PrintDocumentAdapter ad = view.createPrintDocumentAdapter(t);
                            pm.print(t, ad, new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
                        } catch (Exception e) {
                            web.evaluateJavascript("window.toast && toast('No se pudo abrir imprimir')", null);
                        }
                    }
                });
                w.loadDataWithBaseURL("https://" + HOST + "/assets/", html, "text/html", "utf-8", null);
            });
        }

        @JavascriptInterface
        public void speak(String text) {
            hablar(text, "es-CO", 0.95f);
        }

        /** Lee en otro idioma, por ejemplo "en-US" para Teacher Owl. velocidad: 0.6 lento, 0.9 normal. */
        /** true mientras el teléfono está leyendo en voz alta (lo usa el modo conversación de Haci). */
        @JavascriptInterface
        public boolean hablando() {
            return tts != null && tts.isSpeaking();
        }

        /** Habla con la voz de Haci (femenina, cálida). idioma: "es-CO" o "en-US". */
        @JavascriptInterface
        public void speakAura(String text, String idioma) {
            if (text == null) return;
            ArrayList<String[]> uno = new ArrayList<>();
            uno.add(new String[]{text, idioma == null || idioma.isEmpty() ? "es-CO" : idioma, idioma != null && idioma.startsWith("en") ? "0.9" : "1.0", "1"});
            runOnUiThread(() -> hablarCola(uno));
        }

        @JavascriptInterface
        public void speakLang(String text, String idioma, float velocidad) {
            hablar(text, idioma, velocidad);
        }

        /** Lee varias frases seguidas, cada una en su idioma: [{"t":"texto","l":"es-CO","v":1}, ...] */
        @JavascriptInterface
        public void speakSeq(String json) {
            ArrayList<String[]> nueva = new ArrayList<>();
            try {
                JSONArray arr = new JSONArray(json);
                for (int i = 0; i < arr.length(); i++) {
                    JSONObject o = arr.getJSONObject(i);
                    nueva.add(new String[]{o.optString("t"), o.optString("l", "es-CO"), String.valueOf((float) o.optDouble("v", 1)), o.optBoolean("a", false) ? "1" : "0"});
                }
            } catch (JSONException e) {
                return;
            }
            runOnUiThread(() -> hablarCola(nueva));
        }
        /** Descarga texto de bibliotecas abiertas (Gutenberg, Gutendex, Wikisource, Open Library, Internet Archive)
         *  desde el teléfono, sin el bloqueo CORS del navegador. Responde en window.__traer(id, ok, texto). */
        @JavascriptInterface
        public void traerUrl(final String id, final String url) {
            new Thread(() -> {
                boolean ok = false; String res;
                java.net.HttpURLConnection c = null;
                try {
                    Uri u = Uri.parse(url);
                    String h = u.getHost() == null ? "" : u.getHost().toLowerCase(Locale.ROOT);
                    boolean permitido = "https".equals(u.getScheme()) && (h.equals("gutendex.com") || h.endsWith(".gutendex.com") || h.equals("gutenberg.org") || h.endsWith(".gutenberg.org")
                            || h.endsWith("pglaf.org") || h.endsWith("wikisource.org") || h.endsWith("wikipedia.org") || h.equals("openlibrary.org") || h.endsWith(".openlibrary.org") || h.equals("archive.org") || h.endsWith(".archive.org"));
                    if (!permitido || !urlSegura(url)) throw new Exception("Esa dirección no está permitida");
                    String actual = url;
                    for (int salto = 0; salto < 5; salto++) {
                        c = (java.net.HttpURLConnection) new java.net.URL(actual).openConnection();
                        c.setConnectTimeout(15000); c.setReadTimeout(30000); c.setInstanceFollowRedirects(false);
                        c.setRequestProperty("User-Agent", "AprendeYJuega/2.7 (Android; app educativa)");
                        int cod = c.getResponseCode();
                        if (cod >= 300 && cod < 400 && c.getHeaderField("Location") != null) {
                            actual = new java.net.URL(new java.net.URL(actual), c.getHeaderField("Location")).toString();
                            if (!actual.startsWith("https://")) throw new Exception("Redirección insegura");
                            c.disconnect(); continue;
                        }
                        if (cod != 200) throw new Exception("El servidor respondió " + cod);
                        break;
                    }
                    java.io.InputStream in = c.getInputStream();
                    java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
                    byte[] b = new byte[16384]; int n, total = 0;
                    while ((n = in.read(b)) > 0) { bo.write(b, 0, n); total += n; if (total > 4 * 1024 * 1024) break; }
                    in.close();
                    res = new String(bo.toByteArray(), java.nio.charset.StandardCharsets.UTF_8);
                    ok = true;
                } catch (Exception e) {
                    res = e.getMessage() == null ? "No se pudo descargar" : e.getMessage();
                } finally { if (c != null) c.disconnect(); }
                final String js = "window.__traer && window.__traer(" + JSONObject.quote(id) + "," + ok + "," + JSONObject.quote(res) + ")";
                runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
            }).start();
        }

        /** Estado del motor de voz: {"estado":0,"listo":true,"motores":["com.google.android.tts"],"es":1,"en":1} */
        @JavascriptInterface
        public String estadoVoz() {
            JSONObject o = new JSONObject();
            try {
                o.put("estado", ttsEstado);
                o.put("listo", ttsListo);
                JSONArray m = new JSONArray();
                if (tts != null) for (TextToSpeech.EngineInfo e : tts.getEngines()) m.put(e.name);
                o.put("motores", m);
                if (tts != null && ttsListo) {
                    o.put("motor", tts.getDefaultEngine());
                    o.put("es", tts.isLanguageAvailable(Locale.forLanguageTag("es-CO")));
                    o.put("en", tts.isLanguageAvailable(Locale.US));
                }
            } catch (Exception ignored) { }
            return o.toString();
        }

        /** Abre Play Store en «Servicios de voz de Google» para instalar o actualizar la voz. */
        @JavascriptInterface
        public void instalarVoz() {
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=com.google.android.tts")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                } catch (Exception e) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.tts"))); } catch (Exception ignored) { }
                }
            });
        }

        /** Abre la pantalla del motor para descargar las voces (español e inglés). */
        @JavascriptInterface
        public void datosVoz() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
                catch (Exception e) {
                    try { startActivity(new Intent("com.android.settings.TTS_SETTINGS").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception ignored) { }
                }
            });
        }

        /** Vuelve a arrancar el motor de voz (después de instalarlo). */
        @JavascriptInterface
        public void reiniciarVoz() {
            ttsReintento = false;
            runOnUiThread(() -> iniciarVoz(null));
        }

        /** true en tablets y teléfonos de pocos recursos: la página quita animaciones y sombras. */
        @JavascriptInterface
        public boolean liviano() {
            try {
                android.app.ActivityManager am = (android.app.ActivityManager) getSystemService(ACTIVITY_SERVICE);
                if (am != null && am.isLowRamDevice()) return true;
                android.app.ActivityManager.MemoryInfo mi = new android.app.ActivityManager.MemoryInfo();
                if (am != null) { am.getMemoryInfo(mi); if (mi.totalMem < 3L * 1024 * 1024 * 1024) return true; }
            } catch (Exception ignored) { }
            return Runtime.getRuntime().availableProcessors() <= 4;
        }

        @JavascriptInterface
        public void stopSpeak() {
            turnoCola++;
            runOnUiThread(() -> { if (tts != null) tts.stop(); });
        }
        @JavascriptInterface
        public boolean canListen() {
            return SpeechRecognizer.isRecognitionAvailable(MainActivity.this);
        }

        @JavascriptInterface
        public void listen(String idioma) {
            runOnUiThread(() -> escuchar(idioma));
        }

        private void hablar(String text, String idioma, float velocidad) {
            if (text == null) return;
            ArrayList<String[]> uno = new ArrayList<>();
            uno.add(new String[]{text, idioma, String.valueOf(velocidad)});
            runOnUiThread(() -> hablarCola(uno));
        }
    }

    // ---------- agente de actualizaciones ----------
    void avisarActualizacion(String estado, String dato) {
        final String js = "window.onActualizacion && window.onActualizacion(" + JSONObject.quote(estado) + "," + JSONObject.quote(dato) + ")";
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(js, null); });
    }
    void instalarApk(File apk) {
        try {
            if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
                avisarActualizacion("permiso", "");
                startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
                return;
            }
            Uri u = FileProvider.getUriForFile(this, getPackageName() + ".archivos", apk);
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(u, "application/vnd.android.package-archive");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
            avisarActualizacion("instalando", "");
        } catch (Exception e) { avisarActualizacion("error", "No se pudo abrir el instalador: " + e.getMessage()); }
    }

    // ---------- enlaces aprendejuega://conectar (Google/Drive desde el PC) ----------
    String enlacePendiente = null;
    void guardarEnlace(Intent i) {
        try { if (i != null && i.getData() != null && "aprendejuega".equals(i.getData().getScheme())) enlacePendiente = i.getData().toString(); } catch (Exception e) { }
    }
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        guardarEnlace(intent);
        if (enlacePendiente != null && web != null) web.evaluateJavascript("window.revisarEnlace && window.revisarEnlace()", null);
    }
}
