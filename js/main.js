
document.addEventListener('DOMContentLoaded', () => {
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.getElementById('nav-links');

    if (mobileMenu && navLinks) {
        mobileMenu.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            mobileMenu.classList.toggle('is-active');
        });

        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                mobileMenu.classList.remove('is-active');
            });
        });
    }
});

// ======================================
// ATUALIZAÇÃO AUTOMÁTICA DA APLICAÇÃO PWA
// ======================================

if ('serviceWorker' in navigator &&
    (location.protocol === 'https:' || location.hostname === 'localhost')) {

    window.addEventListener('load', async () => {
        try {
            const registration = await navigator.serviceWorker.register(
                './service-worker.js',
                { updateViaCache: 'none' }
            );

            // Verifica se existe uma versão mais recente
            await registration.update();

            // Verifica novamente quando a aplicação
            // volta a ficar visível
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible') {
                    registration.update().catch(console.error);
                }
            });

        } catch (err) {
            console.error('Erro ao atualizar a aplicação PWA:', err);
        }
    });
}

// ======================================
// INSTALAÇÃO DA APLICAÇÃO
// ======================================

let eventoInstalacaoPWA = null;

const installWrap = document.getElementById('pwa-install-wrap');
const installButton = document.getElementById('pwa-install');
const installHelp = document.getElementById('pwa-install-help');

function mostrarAjudaInstalacao(mensagem) {
    if (!installHelp) return;

    installHelp.textContent = mensagem;
    installHelp.classList.add('visible');
}

window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();

    eventoInstalacaoPWA = event;

    if (installWrap) installWrap.hidden = false;
});

window.addEventListener('appinstalled', () => {
    eventoInstalacaoPWA = null;

    if (installWrap) installWrap.hidden = true;
});

if (installButton) {
    const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent);

    const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;

    if (isAppleMobile && !isStandalone && installWrap) {
        installWrap.hidden = false;
    }

    installButton.addEventListener('click', async () => {
        if (eventoInstalacaoPWA) {
            eventoInstalacaoPWA.prompt();

            await eventoInstalacaoPWA.userChoice;

            eventoInstalacaoPWA = null;

            if (installWrap) installWrap.hidden = true;

        } else if (isAppleMobile) {
            mostrarAjudaInstalacao(
                'Para instalar no iPhone: abre esta página no Safari, toca em Partilhar e escolhe "Adicionar ao ecrã principal".'
            );

        } else {
            mostrarAjudaInstalacao(
                'No Android: abre o menu do Chrome (⋮) e escolhe "Instalar aplicação" ou "Adicionar ao ecrã principal".'
            );
        }
    });
}
