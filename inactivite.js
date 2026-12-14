(function () {
    "use strict";

    const LIMITE = 15 * 60 * 1000;   // 15 minutes
    const ALERTE = 60 * 1000;        // avertissement 1 min avant
    const CLE = 'visiopro-activite';

    const utilisateur = sessionStorage.getItem('utilisateur') || localStorage.getItem('utilisateur');
    if (!utilisateur) return;        // personne n'est connecté
    const session = sessionStorage.getItem('apiToken') || utilisateur;

    let dernier = Date.now();
    let banniere = null;
    let termine = false;

    function lire() {
        try {
            const d = JSON.parse(localStorage.getItem(CLE));
            if (d && d.session === session) return d.temps;
        } catch (e) {}
        return dernier;
    }

    function ecrire() {
        dernier = Date.now();
        localStorage.setItem(CLE, JSON.stringify({ session, temps: dernier }));
    }

    function deconnecter() {
        if (termine) return;
        termine = true;
        sessionStorage.clear();
        ['utilisateur', 'token', 'apiToken', 'selectedClient', CLE]
            .forEach(k => localStorage.removeItem(k));
        window.location.replace('code.html');
    }

    function cacherAlerte() {
        if (banniere) { banniere.remove(); banniere = null; }
    }

    function verifier() {
        if (termine) return;
        const reste = LIMITE - (Date.now() - lire());
        if (reste <= 0) return deconnecter();
        if (reste > ALERTE) return cacherAlerte();

        if (!banniere) {
            banniere = document.createElement('div');
            banniere.setAttribute('role', 'alert');
            banniere.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);' +
                'z-index:20000;background:#b45309;color:#fff;padding:12px 20px;border-radius:12px;' +
                'font-weight:600;width:max-content;max-width:90vw;box-shadow:0 8px 24px rgba(0,0,0,.3)';
            document.body.appendChild(banniere);
        }
        banniere.textContent = 'Déconnexion dans ' + Math.ceil(reste / 1000) +
            ' s. Touchez l’écran ou une touche pour rester connecté.';
    }

    function activite() {
        if (termine) return;
        const ecoule = Date.now() - lire();
        // Au retour d'une mise en veille, on ne prolonge pas une session expirée
        if (ecoule >= LIMITE) return deconnecter();
        if (ecoule > 5000) { ecrire(); cacherAlerte(); }
    }

    // Délai déjà dépassé (page rouverte ou rechargée) ?
    if (Date.now() - lire() >= LIMITE) return deconnecter();
    ecrire();

    ['pointerdown', 'pointermove', 'keydown', 'scroll', 'wheel', 'touchstart']
        .forEach(ev => document.addEventListener(ev, activite, { capture: true, passive: true }));

    document.addEventListener('visibilitychange', () => { if (!document.hidden) verifier(); });

    // Déconnexion manuelle : on efface le compteur
    document.addEventListener('click', e => {
        if (e.target.closest('#logout-btn')) localStorage.removeItem(CLE);
    }, true);

    // Synchronisation entre onglets
    window.addEventListener('storage', e => {
        if (e.key === CLE && e.newValue === null) deconnecter();
    });

    setInterval(verifier, 1000);
})();