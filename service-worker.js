
const CACHE_NAME = "egeo-logistica-pwa-v2";

const APP_SHELL = [
    "./",
    "./index.html",
    "./dashboard.html",
    "./ferias.html",
    "./css/style.css",
    "./js/main.js",
    "./manifest.webmanifest",
    "./assets/icon-192.png",
    "./assets/icon-512.png",
    "./assets/icon-512-maskable.png",
    "./assets/apple-touch-icon.png"
];

// ======================================
// INSTALAÇÃO
// ======================================

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_SHELL))
            .then(() => self.skipWaiting())
    );
});

// ======================================
// ATIVAÇÃO E LIMPEZA DA CACHE ANTIGA
// ======================================

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys.filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

// ======================================
// ATUALIZAÇÃO AUTOMÁTICA DOS FICHEIROS
// ======================================

self.addEventListener("fetch", event => {

    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    // Não interferir em serviços externos
    if (url.origin !== self.location.origin) return;

    // PÁGINAS HTML:
    // Primeiro tenta obter a versão mais recente online.
    // Se estiver offline, utiliza a versão guardada.

    if (request.mode === "navigate") {

        event.respondWith(
            fetch(request)
                .then(response => {

                    if (response && response.ok) {
                        const copy = response.clone();

                        caches.open(CACHE_NAME)
                            .then(cache => cache.put(request, copy));

                        return response;
                    }

                    throw new Error("Falha na ligação");
                })
                .catch(() => {
                    return caches.match(request)
                        .then(cached => {
                            if (cached) return cached;

                            return caches.match("./index.html");
                        });
                })
        );

        return;
    }

    // CSS, JAVASCRIPT E IMAGENS:
    // Primeiro tenta obter o ficheiro atualizado.
    // Se estiver offline, utiliza a cache.

    if (
        request.destination === "style" ||
        request.destination === "script" ||
        request.destination === "image" ||
        request.destination === "manifest"
    ) {

        event.respondWith(
            fetch(request)
                .then(response => {

                    if (response && response.ok) {
                        const copy = response.clone();

                        caches.open(CACHE_NAME)
                            .then(cache => cache.put(request, copy));
                    }

                    return response;
                })
                .catch(() => {
                    return caches.match(request)
                        .then(cached => {
                            if (cached) return cached;

                            return new Response("", {
                                status: 503,
                                statusText: "Offline"
                            });
                        });
                })
        );
    }
});
