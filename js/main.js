document.addEventListener('DOMContentLoaded', () => {
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.getElementById('nav-links');

    if (mobileMenu && navLinks) {
        mobileMenu.addEventListener('click', () => {
            // Mostra ou esconde os links
            navLinks.classList.toggle('active');
            // Transforma o botão hambúrguer no ícone "X"
            mobileMenu.classList.toggle('is-active');
        });

        // Garante que o menu fecha ao carregar num link interno
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                mobileMenu.classList.remove('is-active');
            });
        });
    }
});


// Instalação da aplicação (PWA)
let eventoInstalacaoPWA = null;
const installWrap = document.getElementById('pwa-install-wrap');
const installButton = document.getElementById('pwa-install');
const installHelp = document.getElementById('pwa-install-help');

function mostrarAjudaInstalacao(mensagem) {
    if (!installHelp) return;
    installHelp.textContent = mensagem;
    installHelp.classList.add('visible');
}

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js').catch(err => {
            console.error('Não foi possível registar o modo aplicação:', err);
        });
    });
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
    // Em iPhone/iPad o Safari não disponibiliza o aviso automático de instalação.
    const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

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
            mostrarAjudaInstalacao('Para instalar no iPhone: abre esta página no Safari, toca em Partilhar e escolhe “Adicionar ao ecrã principal”.');
        } else {
            mostrarAjudaInstalacao('No Android: abre o menu do Chrome (⋮) e escolhe “Instalar aplicação” ou “Adicionar ao ecrã principal”.');
        }
    });
}
