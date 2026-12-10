/* =========================================================
   Salon de coiffure — interactions et prise de rendez-vous
   (rien à modifier ici : tout se règle dans config.js)
   ========================================================= */

(() => {
    const $ = (s, el = document) => el.querySelector(s);
    const $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const euros = n => (Math.round(n * 100) / 100).toLocaleString("fr-FR", { minimumFractionDigits: n % 1 ? 2 : 0 }) + " €";
    const duree = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? String(m % 60).padStart(2, "0") : ""}`;
    const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
    const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
    const versMinutes = h => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
    const versHeure = m => `${String(Math.floor(m / 60)).padStart(2, "0")}h${String(m % 60).padStart(2, "0")}`;
    const dateLongue = d => `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`;

    /* ---------- Textes issus de la configuration ---------- */
    document.title = `${SALON.nom} — Tresses à ${SALON.ville} · Réservation en ligne`;
    $$("[data-nom]").forEach(e => e.textContent = SALON.nom);
    $$("[data-logo]").forEach(e => e.textContent = SALON.logo || SALON.nom);
    $$("[data-prenom]").forEach(e => e.textContent = SALON.prenom || "");
    $$("[data-signature]").forEach(e => e.textContent = SALON.signature || "");
    $$("[data-annonce]").forEach(e => { e.textContent = SALON.annonce || ""; e.hidden = !SALON.annonce; });
    if (SALON.annonce) document.body.classList.add("avec-annonce");
    const ann = $("#anneau-texte");
    if (ann) ann.textContent = `${SALON.nom} · ${SALON.ville} · Martinique · `.toUpperCase();
    const insta = $("#lien-insta");
    if (insta) { if (SALON.instagram) insta.href = SALON.instagram; else insta.hidden = true; }
    $$("[data-slogan]").forEach(e => e.textContent = SALON.slogan);
    $$("[data-ville]").forEach(e => e.textContent = SALON.ville);
    $$("[data-adresse]").forEach(e => e.textContent = SALON.adresse);
    $$("[data-delai]").forEach(e => e.textContent = SALON.acompte.delaiAnnulation);
    $("#annee").textContent = new Date().getFullYear();
    $("#lien-carte").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(SALON.adresseCarte || SALON.adresse);

    const A = SALON.acompte;
    const calculAcompte = prix => prix == null ? (A.minimum || A.valeur) : Math.max(A.minimum || 0, A.type === "fixe" ? A.valeur : Math.ceil(prix * A.valeur / 100));
    $("#politique").textContent =
        `Un acompte de ${A.type === "fixe" ? euros(A.valeur) : A.valeur + " %"} est demandé pour valider chaque rendez-vous. ` +
        `Il est déduit du prix final et remboursé en cas d'annulation plus de ${A.delaiAnnulation} h à l'avance. ${SALON.confirmation || ""}`;

    // Bandeau défilant
    $("#defile").innerHTML = Array(12).fill("<span>Catégories</span>").join("");

    // Horaires
    const ordre = [1, 2, 3, 4, 5, 6, 0];
    $("#horaires").innerHTML = ordre.map(j => {
        const h = SALON.horaires[j];
        const cls = [h ? "" : "ferme", j === new Date().getDay() ? "aujourdhui" : ""].join(" ");
        return `<li class="${cls}"><span>${JOURS[j]}</span><span>${h ? h.join(" – ").replace(/:/g, "h") : "Fermé"}</span></li>`;
    }).join("");

    // Contacts
    const contacts = [];
    if (SALON.telephone) contacts.push(`<a href="tel:${SALON.telephone.replace(/\s/g, "")}">${SALON.telephone}</a>`);
    if (SALON.whatsapp) contacts.push(`<a href="https://wa.me/${SALON.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>`);
    if (SALON.email) contacts.push(`<a href="mailto:${SALON.email}">${SALON.email}</a>`);
    if (SALON.instagram) contacts.push(`<a href="${SALON.instagram}" target="_blank" rel="noopener">Instagram</a>`);
    $("#contacts").innerHTML = contacts.join("") || `<p>Coordonnées bientôt disponibles.</p>`;

    /* ---------- Tarifs : une carte par style ---------- */
    const prixTexte = p => p.prix == null ? "Sur demande" : euros(p.prix);
    const categories = [...new Set(PRESTATIONS.map(p => p.categorie))];
    const styles = typeof STYLES === "object" ? STYLES : {};
    $("#tarifs").innerHTML = categories.map((c, i) => `
        <article class="carte-style revele">
            <figure>
                ${styles[c]?.photo ? `<img src="${styles[c].photo}" alt="${c}" loading="lazy">` : ""}
                <figcaption>${c}<span class="rond-fleche">↘</span></figcaption>
            </figure>
            <div class="carte-prix">
                ${styles[c]?.texte ? `<p>${styles[c].texte}</p>` : ""}
                <ul>${PRESTATIONS.filter(p => p.categorie === c).map(p => `
                    <li class="tarif" data-id="${p.id}" tabindex="0" title="Réserver ${p.nom}">
                        <span class="tarif-taille">${p.taille || p.nom}</span>
                        <span class="tarif-prix${p.prix == null ? " demande" : ""}">${prixTexte(p)}</span>
                    </li>`).join("")}
                </ul>
            </div>
        </article>`).join("") + (SALON.instagram ? `
        <a class="carte-style carte-insta revele" href="${SALON.instagram}" target="_blank" rel="noopener">
            <figure><img src="img/nattes-collees.jpg" alt="Nattes collées" loading="lazy"><figcaption>Toutes mes réalisations<span class="rond-fleche">↗</span></figcaption></figure>
        </a>` : "");

    // Cliquer sur une prestation → réservation directe
    const reserverDepuisTarif = e => {
        const li = e.target.closest(".tarif"); if (!li) return;
        if (e.type === "keydown" && e.key !== "Enter") return;
        choisirPresta(li.dataset.id);
        allerEtape(2);
        $("#reserver").scrollIntoView({ behavior: "smooth" });
    };
    $("#tarifs").addEventListener("click", reserverDepuisTarif);
    $("#tarifs").addEventListener("keydown", reserverDepuisTarif);

    /* ---------- Réservation ---------- */
    const etat = { etape: 1, presta: null, jour: null, heure: null, pageJours: 0 };
    const form = $("#resa");

    // Étape 1 : prestations
    $("#choix-presta").innerHTML = PRESTATIONS.map(p => `
        <button type="button" class="carte" data-id="${p.id}">
            <span class="carte-cat">${p.categorie}</span>
            <strong>${p.taille || p.nom}</strong>
            <span class="carte-bas"><span>${duree(p.duree)}</span><span>${prixTexte(p)}</span></span>
        </button>`).join("");
    $("#choix-presta").addEventListener("click", e => {
        const c = e.target.closest(".carte"); if (!c) return;
        choisirPresta(c.dataset.id);
        setTimeout(() => allerEtape(2), 250);
    });
    function choisirPresta(id) {
        etat.presta = PRESTATIONS.find(p => p.id === id);
        etat.heure = null;
        $$(".carte").forEach(c => c.classList.toggle("choisi", c.dataset.id === id));
        if (etat.jour) afficherCreneaux();
        majPied();
    }

    // Étape 2 : jours et créneaux
    const aujourdHui = new Date(); aujourdHui.setHours(0, 0, 0, 0);
    const tousLesJours = Array.from({ length: SALON.joursReservables }, (_, i) => {
        const d = new Date(aujourdHui); d.setDate(d.getDate() + i); return d;
    });
    const parPage = () => matchMedia("(max-width: 640px)").matches ? 4 : 7;

    function creneauxDuJour(d) {
        const h = SALON.horaires[d.getDay()];
        if (!h || !etat.presta) return [];
        const debut = versMinutes(h[0]), fin = versMinutes(h[1]);
        const limite = Date.now() + SALON.delaiMinimumHeures * 3600e3;
        const res = [];
        for (let m = debut; m + etat.presta.duree <= fin; m += SALON.pasCreneau) {
            const t = new Date(d); t.setMinutes(m);
            if (t.getTime() >= limite) res.push(m);
        }
        return res;
    }

    function afficherJours() {
        const n = parPage();
        const max = Math.ceil(tousLesJours.length / n) - 1;
        etat.pageJours = Math.min(etat.pageJours, max);
        const page = tousLesJours.slice(etat.pageJours * n, etat.pageJours * n + n);
        $("#jours").style.gridTemplateColumns = `repeat(${n}, 1fr)`;
        $("#jours").innerHTML = page.map(d => {
            const libre = creneauxDuJour(d).length > 0;
            const choisi = etat.jour && d.getTime() === etat.jour.getTime();
            return `<button type="button" class="jour${choisi ? " choisi" : ""}" data-t="${d.getTime()}" ${libre ? "" : "disabled"}>
                <small>${JOURS[d.getDay()].slice(0, 3)}</small><strong>${d.getDate()}</strong><small>${MOIS[d.getMonth()]}</small></button>`;
        }).join("");
        $("#jours-prec").disabled = etat.pageJours === 0;
        $("#jours-suiv").disabled = etat.pageJours >= max;
    }
    $("#jours-prec").onclick = () => { etat.pageJours--; afficherJours(); };
    $("#jours-suiv").onclick = () => { etat.pageJours++; afficherJours(); };
    addEventListener("resize", () => etat.etape === 2 && afficherJours());

    $("#jours").addEventListener("click", e => {
        const b = e.target.closest(".jour"); if (!b) return;
        etat.jour = new Date(Number(b.dataset.t));
        etat.heure = null;
        $$(".jour").forEach(j => j.classList.toggle("choisi", j === b));
        afficherCreneaux();
        majPied();
    });

    function afficherCreneaux() {
        const c = creneauxDuJour(etat.jour);
        if (!c.length) { $("#creneaux").innerHTML = `<p class="vide">Aucun créneau ce jour-là.</p>`; return; }
        const bloc = (titre, liste) => liste.length ? `<p class="creneaux-titre">${titre}</p>` +
            liste.map((m, i) => `<button type="button" class="creneau${etat.heure === m ? " choisi" : ""}" data-m="${m}" style="animation-delay:${i * 25}ms">${versHeure(m)}</button>`).join("") : "";
        $("#creneaux").innerHTML = bloc("Matin", c.filter(m => m < 720)) + bloc("Après-midi", c.filter(m => m >= 720));
    }
    $("#creneaux").addEventListener("click", e => {
        const b = e.target.closest(".creneau"); if (!b) return;
        etat.heure = Number(b.dataset.m);
        $$(".creneau").forEach(c => c.classList.toggle("choisi", c === b));
        majPied();
    });

    // Étape 3 : coordonnées
    const champsRequis = () => $$("[required]", $('[data-etape="3"]'));
    const coordonneesOk = () => champsRequis().every(i => i.value.trim()) && /\d{6,}/.test(form.tel.value.replace(/\D/g, ""));
    form.addEventListener("input", e => { e.target.classList.remove("erreur"); majPied(); });

    // Étape 4 : récap + acompte
    let reference = "";
    function afficherRecap() {
        const p = etat.presta;
        const acompte = calculAcompte(p.prix);
        reference = "RDV-" + etat.jour.toISOString().slice(5, 10).replace("-", "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
        const lignes = [
            ["Prestation", p.nom],
            ["Date", dateLongue(etat.jour)],
            ["Heure", `${versHeure(etat.heure)} (≈ ${duree(p.duree)})`],
            ["Nom", `${form.prenom.value.trim()} ${form.nom.value.trim()}`],
            ["Téléphone", form.tel.value.trim()],
            ["Prix", p.prix == null ? "Sur demande (confirmé par message)" : euros(p.prix)],
        ];
        $("#recap").innerHTML = lignes.map(([a, b]) => `<div><dt>${a}</dt><dd>${echappe(b)}</dd></div>`).join("");
        $("#acompte-montant").textContent = euros(acompte);
        $("#acompte-reste").textContent = p.prix == null ? "Déduit du prix final, confirmé par message" : `Reste ${euros(p.prix - acompte)} à régler sur place`;

        const lien = A.paypalMe ? `${A.paypalMe.replace(/\/$/, "")}/${acompte}EUR` : A.lienPaiement;
        const btn = $("#btn-payer");
        if (lien) {
            btn.href = lien; btn.hidden = false;
            $("#acompte-texte").textContent = `Réglez l'acompte en ligne (indiquez la référence ${reference}), puis envoyez votre demande. Votre rendez-vous est confirmé dès réception. ${SALON.confirmation || ""}`;
        } else {
            btn.hidden = true;
            $("#acompte-texte").textContent = `Envoyez votre demande : le salon vérifie la disponibilité et vous transmet le lien de paiement de l'acompte. Votre rendez-vous est confirmé dès réception. ${SALON.confirmation || ""} Référence : ${reference}.`;
        }

        // Boutons d'envoi de la demande
        const msg = [
            `Bonjour, je souhaite réserver :`,
            `• ${p.nom}`,
            `• ${dateLongue(etat.jour)} à ${versHeure(etat.heure)}`,
            `• ${form.prenom.value.trim()} ${form.nom.value.trim()} — ${form.tel.value.trim()}${form.email.value.trim() ? " — " + form.email.value.trim() : ""}`,
            form.note.value.trim() ? `• Note : ${form.note.value.trim()}` : "",
            `Acompte : ${euros(acompte)} — Réf. ${reference}`,
        ].filter(Boolean).join("\n");
        const boutons = [];
        if (SALON.whatsapp) boutons.push(`<a class="btn btn-ligne envoyer" target="_blank" rel="noopener" href="https://wa.me/${SALON.whatsapp}?text=${encodeURIComponent(msg)}">Envoyer par WhatsApp</a>`);
        if (SALON.email) boutons.push(`<a class="btn btn-ligne envoyer" href="mailto:${SALON.email}?subject=${encodeURIComponent("Demande de rendez-vous " + reference)}&body=${encodeURIComponent(msg)}">Envoyer par e-mail</a>`);
        if (!boutons.length) boutons.push(`<button type="button" class="btn btn-ligne envoyer">Envoyer ma demande</button>`);
        $("#envoi").innerHTML = `<p>${lien ? "Puis envoyez votre demande :" : "Envoyez votre demande :"}</p>` + boutons.join("");
        majAcceptation();
    }
    const echappe = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

    function majAcceptation() {
        const ok = $("#accepte").checked;
        $("#btn-payer").classList.toggle("desactive", !ok);
        $$(".envoyer").forEach(b => b.classList.toggle("desactive", !ok));
    }
    $("#accepte").addEventListener("change", majAcceptation);
    $("#envoi").addEventListener("click", e => {
        if (!e.target.closest(".envoyer")) return;
        setTimeout(() => {
            form.hidden = true; $("#etapes").hidden = true;
            $("#merci-ref").textContent = "Référence : " + reference;
            $("#merci").hidden = false;
            $("#reserver").scrollIntoView({ behavior: "smooth" });
        }, 400);
    });
    $("#btn-nouveau").onclick = () => {
        Object.assign(etat, { presta: null, jour: null, heure: null, pageJours: 0 });
        form.reset(); $$(".carte").forEach(c => c.classList.remove("choisi"));
        $("#creneaux").innerHTML = `<p class="vide">Sélectionnez un jour.</p>`;
        form.hidden = false; $("#etapes").hidden = false; $("#merci").hidden = true;
        allerEtape(1);
    };

    // Navigation entre étapes
    const etapeValide = n => n === 1 ? !!etat.presta : n === 2 ? etat.heure !== null : n === 3 ? coordonneesOk() : true;
    function allerEtape(n) {
        etat.etape = n;
        $$(".etape").forEach(f => f.classList.toggle("actif", Number(f.dataset.etape) === n));
        $$("#etapes li").forEach((li, i) => { li.classList.toggle("actif", i + 1 === n); li.classList.toggle("fait", i + 1 < n); });
        if (n === 2) { afficherJours(); if (etat.jour) afficherCreneaux(); }
        if (n === 4) afficherRecap();
        $("#btn-retour").hidden = n === 1;
        $("#btn-suivant").hidden = n === 4;
        majPied();
    }
    function majPied() {
        $("#btn-suivant").disabled = !etapeValide(etat.etape);
        const r = [];
        if (etat.presta) r.push(etat.presta.nom);
        if (etat.jour && etat.heure !== null) r.push(`${dateLongue(etat.jour)} · ${versHeure(etat.heure)}`);
        $("#resa-resume").textContent = r.join(" — ");
    }
    $("#btn-suivant").onclick = () => {
        if (etat.etape === 3 && !coordonneesOk()) { champsRequis().forEach(i => i.classList.toggle("erreur", !i.value.trim())); return; }
        if (etapeValide(etat.etape)) allerEtape(etat.etape + 1);
    };
    $("#btn-retour").onclick = () => allerEtape(etat.etape - 1);
    // La touche Entrée dans un champ passe à l'étape suivante
    form.addEventListener("submit", e => { e.preventDefault(); $("#btn-suivant").click(); });
    form.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); $("#btn-suivant").click(); } });

    /* ---------- Effets dynamiques ---------- */
    // Apparition au scroll
    const obs = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add("vu");
        obs.unobserve(en.target);
        const c = en.target.querySelector("[data-compte]"); if (c) compter(c);
    }), { threshold: .15 });
    $$(".revele").forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 80}ms`; obs.observe(el); });

    function compter(el) {
        const fin = Number(el.dataset.compte), suf = el.dataset.suffixe || "", t0 = performance.now();
        const pas = t => {
            const k = Math.min(1, (t - t0) / 1600), v = Math.round(fin * (1 - Math.pow(1 - k, 3)));
            el.textContent = v.toLocaleString("fr-FR") + suf;
            if (k < 1) requestAnimationFrame(pas);
        };
        requestAnimationFrame(pas);
    }

    // Barre de navigation : fond au scroll, se cache en descendant
    const nav = $("#nav"); let dernierY = 0;
    addEventListener("scroll", () => {
        const y = scrollY;
        nav.classList.toggle("solide", y > 60);
        nav.classList.toggle("cache", y > dernierY && y > 400 && !$("#nav-liens").classList.contains("ouvert"));
        dernierY = y;
        const resa = $("#reserver").getBoundingClientRect();
        $("#flottant").classList.toggle("visible", y > innerHeight * .8 && (resa.top > innerHeight || resa.bottom < 0));
    }, { passive: true });

    // Menu mobile
    const burger = $("#burger");
    burger.onclick = () => {
        const ouvert = $("#nav-liens").classList.toggle("ouvert");
        burger.setAttribute("aria-expanded", ouvert);
        document.body.style.overflow = ouvert ? "hidden" : "";
    };
    $$("#nav-liens a").forEach(a => a.addEventListener("click", () => { if ($("#nav-liens").classList.contains("ouvert")) burger.click(); }));

    // Curseur personnalisé + halo sur la galerie
    const curseur = $("#curseur");
    if (matchMedia("(hover: hover)").matches) {
        addEventListener("mousemove", e => {
            curseur.style.opacity = 1;
            curseur.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
            curseur.classList.toggle("grand", !!e.target.closest("a, button, .tarif, .photo"));
        });
        document.addEventListener("mouseleave", () => curseur.style.opacity = 0);
    }
    $$(".photo").forEach(p => p.addEventListener("mousemove", e => {
        const r = p.getBoundingClientRect();
        p.style.setProperty("--x", `${e.clientX - r.left}px`);
        p.style.setProperty("--y", `${e.clientY - r.top}px`);
    }));
})();
