/* Espace pro L'Instant Réel — devis, contrats, dépenses, recrutement, contenu Instagram.
   Les données restent dans le navigateur (localStorage) ; onglet Sauvegarde pour les exporter. */

const CLE = "instant-reel-pro";
const CATEGORIES = ["Matériel", "Équipe / assistant(e)", "Déplacements", "Logiciels & abonnements", "Publicité Instagram", "Formation", "Cotisations URSSAF", "Autre"];
const STATUTS_DEVIS = { brouillon: "Brouillon", envoye: "Envoyé", accepte: "Accepté", refuse: "Refusé" };
const STATUTS_POST = { idee: "Idée", tourne: "Tourné", monte: "Monté", publie: "Publié" };

const IDEES = [
    ["Reel", "POV : ta créatrice de contenu filme ton mariage en temps réel"],
    ["Reel", "Ce que vous recevez 48 h après votre mariage (montage des 3 réels)"],
    ["Carrousel", "Photographe, vidéaste, créatrice de contenu : quelles différences ?"],
    ["Reel", "Mes 5 lieux de mariage préférés en Martinique"],
    ["Carrousel", "Le planning idéal d'un mariage en Martinique (chaleur, coucher du soleil vers 18 h)"],
    ["Reel", "Coulisses : une journée de mariage avec moi, de 9 h à minuit"],
    ["Reel", "« Tu filmes juste avec ton téléphone ? » — je réponds"],
    ["Carrousel", "Combien coûte une créatrice de contenu mariage ? (mes 3 collections)"],
    ["Reel", "Avant / après le montage"],
    ["Reel", "Trend audio du moment avec des mariés"],
    ["Story", "Sondage : vous préférez la cérémonie ou la soirée ?"],
    ["Reel", "Mon kit du jour J (stabilisateur, micro, batteries…)"],
    ["Carrousel", "3 erreurs qui gâchent les vidéos de votre mariage"],
    ["Reel", "Témoignage : les mariés découvrent leurs réels"],
    ["Story", "Dates encore disponibles en 2027 → lien vers le devis"],
];

/* Plan de publication généré pour chaque mariage accepté (jours par rapport au mariage) */
const PLAN_MARIAGE = [
    [-3, "Story", "J-3 : je prépare le mariage de {c} (coulisses, matériel)"],
    [0, "Story", "Stories en direct du jour J (si accord diffusion)"],
    [1, "Reel", "Teaser 15 s : le meilleur moment de {c}"],
    [3, "Reel", "Trend du mariage de {c}"],
    [5, "Carrousel", "Coulisses / avant-après du mariage de {c}"],
    [8, "Reel", "Le film émotion de {c}"],
    [14, "Reel", "Témoignage de {c} (demander leur avis + avis Google)"],
];

/* ---------- Données ---------- */
let S = charger();

function charger() {
    try {
        return Object.assign({ devis: [], depenses: [], equipe: [], posts: [], simu: {}, derniereSauvegarde: null }, JSON.parse(localStorage.getItem(CLE)) || {});
    } catch (e) {
        return { devis: [], depenses: [], equipe: [], posts: [], simu: {}, derniereSauvegarde: null };
    }
}
function sauver() { localStorage.setItem(CLE, JSON.stringify(S)); tout(); }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const aujourdhui = () => new Date().toISOString().slice(0, 10);
const $ = (id) => document.getElementById(id);
const heures = (f) => parseFloat(f.presence) || 0;
const formule = (id) => FORMULES.find((f) => f.id === id);

function joursEntre(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000); }

function numeroDevis() {
    const an = new Date().getFullYear();
    const n = S.devis.filter((d) => d.numero.startsWith(`D-${an}-`)).length + 1;
    return `D-${an}-${String(n).padStart(3, "0")}`;
}

function telWhatsapp(tel) {
    let t = String(tel || "").replace(/\D/g, "");
    if (t.startsWith("00")) t = t.slice(2);
    if (t.length === 10 && t.startsWith("0")) t = (/^0(696|697|596)/.test(t) ? "596" : "33") + t.slice(1);
    return t;
}

/* ---------- Onglets ---------- */
function afficherOnglet() {
    const id = (location.hash || "#bord").slice(1);
    document.querySelectorAll(".onglet").forEach((s) => (s.hidden = s.id !== id));
    document.querySelectorAll(".onglets a").forEach((a) => a.classList.toggle("actif", a.getAttribute("href") === "#" + id));
    window.scrollTo(0, 0);
}
window.addEventListener("hashchange", afficherOnglet);

/* ---------- Tableau de bord ---------- */
let anneeVue = new Date().getFullYear();
function anneeCourante() { return anneeVue; }
function changerAnnee(delta) { anneeVue += delta; tout(); }

function depensesAnnee(an) {
    const lignes = [];
    S.depenses.forEach((d) => {
        const debut = new Date(d.date + "T12:00:00");
        if (!d.recurrente) { if (debut.getFullYear() === an) lignes.push({ ...d, mois: debut.getMonth() }); return; }
        const auj = new Date();
        if (an > auj.getFullYear()) return;
        const fin = an === auj.getFullYear() ? auj.getMonth() : 11;
        for (let m = 0; m <= fin; m++) {
            if (an > debut.getFullYear() || (an === debut.getFullYear() && m >= debut.getMonth())) lignes.push({ ...d, mois: m });
        }
    });
    return lignes;
}

function afficherBord() {
    const an = anneeCourante();
    $("annee").textContent = an;
    const acceptes = S.devis.filter((d) => d.statut === "accepte");
    const acceptesAn = acceptes.filter((d) => d.dateMariage && d.dateMariage.startsWith(String(an)));
    const ca = acceptesAn.reduce((s, d) => s + totalDevis(d), 0);
    const encaisse = acceptes.reduce((s, d) => s + (d.acompteRecu ? acompteDevis(d) : 0) + (d.soldeRecu ? totalDevis(d) - acompteDevis(d) : 0), 0);
    const dep = depensesAnnee(an).reduce((s, d) => s + Number(d.montant), 0);
    const envoyes = S.devis.filter((d) => ["envoye", "accepte", "refuse"].includes(d.statut));
    const taux = envoyes.length ? Math.round((acceptes.length / envoyes.length) * 100) : 0;

    $("kpis").innerHTML = [
        ["Mariages signés " + an, acceptesAn.length],
        ["CA signé " + an, euros(ca)],
        ["Encaissé (total)", euros(encaisse)],
        ["Dépenses " + an, euros(dep)],
        ["Devis acceptés", taux + " %"],
        ["Devis en attente", S.devis.filter((d) => d.statut === "envoye").length],
    ].map(([l, v]) => `<div class="kpi"><strong>${v}</strong><span>${l}</span></div>`).join("");

    const futurs = acceptes.filter((d) => d.dateMariage >= aujourdhui()).sort((a, b) => a.dateMariage.localeCompare(b.dateMariage));
    $("prochains").innerHTML = futurs.length
        ? `<ul class="liste-simple">${futurs.slice(0, 8).map((d) => `<li><strong>${esc(dateFr(d.dateMariage))}</strong> — ${esc(d.clients)} · ${esc(formule(d.formule)?.nom || "")}${d.assistant ? " · 👥 assistant(e)" : ""}</li>`).join("")}</ul>`
        : "<p class='vide'>Aucun mariage à venir pour l'instant.</p>";

    const taches = [];
    S.devis.forEach((d) => {
        if (d.statut === "envoye" && d.dateEnvoi && joursEntre(d.dateEnvoi, aujourdhui()) >= 5)
            taches.push(`Relancer <strong>${esc(d.clients)}</strong> (devis envoyé il y a ${joursEntre(d.dateEnvoi, aujourdhui())} jours)`);
        if (d.statut === "brouillon") taches.push(`Envoyer le devis de <strong>${esc(d.clients)}</strong>`);
        if (d.statut === "accepte") {
            if (!d.contratRecu) taches.push(`Récupérer le contrat signé de <strong>${esc(d.clients)}</strong>`);
            if (!d.acompteRecu) taches.push(`Vérifier l'acompte de <strong>${esc(d.clients)}</strong> (${euros(acompteDevis(d))})`);
            if (d.dateMariage < aujourdhui() && !d.livre) taches.push(`Livrer les réels de <strong>${esc(d.clients)}</strong>`);
            if (d.dateMariage <= aujourdhui() && !d.soldeRecu) taches.push(`Encaisser le solde de <strong>${esc(d.clients)}</strong> (${euros(totalDevis(d) - acompteDevis(d))})`);
        }
    });
    S.posts.filter((p) => p.statut !== "publie" && p.date <= ajouterJours(aujourdhui(), 3))
        .forEach((p) => taches.push(`${p.date < aujourdhui() ? "⚠️ En retard : " : ""}publier « ${esc(p.titre)} » (${esc(p.format)}, ${esc(dateFr(p.date))})`));
    $("a-faire").innerHTML = taches.length ? `<ul class="liste-simple">${taches.map((t) => `<li>${t}</li>`).join("")}</ul>` : "<p class='vide'>Rien d'urgent ✨</p>";

    // Graphique par mois
    const caMois = Array(12).fill(0), depMois = Array(12).fill(0);
    acceptesAn.forEach((d) => (caMois[new Date(d.dateMariage + "T12:00:00").getMonth()] += totalDevis(d)));
    depensesAnnee(an).forEach((d) => (depMois[d.mois] += Number(d.montant)));
    const max = Math.max(1, ...caMois, ...depMois);
    const noms = ["janv", "févr", "mars", "avr", "mai", "juin", "juil", "août", "sept", "oct", "nov", "déc"];
    $("graph-mois").innerHTML = `<div class="barres">${noms.map((n, i) => `
        <div class="mois" title="${n} : CA ${euros(caMois[i])} / dépenses ${euros(depMois[i])}">
            <div class="colonnes"><span class="b-ca" style="height:${(caMois[i] / max) * 100}%"></span><span class="b-dep" style="height:${(depMois[i] / max) * 100}%"></span></div>
            <small>${n}</small></div>`).join("")}</div>
        <p class="legende"><span class="pastille b-ca"></span> CA signé (mois du mariage) <span class="pastille b-dep"></span> Dépenses</p>`;

    const manque = [];
    if (!ENTREPRISE.nomLegal) manque.push("ton nom");
    if (!ENTREPRISE.siret) manque.push("ton SIRET");
    if (!ENTREPRISE.iban) manque.push("ton IBAN (pour l'acompte)");
    $("alerte-config").hidden = !manque.length;
    $("alerte-config").innerHTML = `À compléter dans <code>config.js</code> (bloc ENTREPRISE) avant d'envoyer tes devis : ${manque.join(", ")}.`;
}

/* ---------- Devis ---------- */
let filtreDevis = "tous";

function initFormDevis() {
    $("d-formule").innerHTML = FORMULES.map((f) => `<option value="${f.id}">${esc(f.nom)} — ${esc(f.prix)}</option>`).join("");
    $("d-acompte").value = ENTREPRISE.acomptePourcent;
    const form = $("form-devis");
    const lire = () => {
        const fd = new FormData(form);
        const o = Object.fromEntries(fd.entries());
        return {
            clients: o.clients, email: o.email, tel: o.tel, dateMariage: o.dateMariage, lieu: o.lieu, formule: o.formule,
            heuresSup: Number(o.heuresSup) || 0, deplacement: Number(o.deplacement) || 0, remise: Number(o.remise) || 0,
            acompte: Number(o.acompte) || 0, notes: o.notes, assistant: fd.has("assistant"),
            extras: o.extraLibelle ? [{ libelle: o.extraLibelle, qte: 1, pu: Number(o.extraPu) || 0 }] : [],
        };
    };
    const majTotal = () => {
        const d = lire();
        $("total-live").innerHTML = `Total : <strong>${euros(totalDevis(d))}</strong> · acompte ${euros(acompteDevis(d))}`;
    };
    form.addEventListener("input", majTotal);
    form.addEventListener("reset", () => setTimeout(() => { $("titre-form-devis").textContent = "Nouveau devis"; form.elements.id.value = ""; $("d-acompte").value = ENTREPRISE.acomptePourcent; majTotal(); }));
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const donnees = lire();
        const id = form.elements.id.value;
        if (id) Object.assign(S.devis.find((d) => d.id === id), donnees);
        else S.devis.unshift({ id: uid(), numero: numeroDevis(), dateEmission: aujourdhui(), statut: "brouillon", ...donnees });
        form.reset();
        sauver();
    });
    majTotal();
}

function lienClient(d) {
    return new URL("../devis.html?d=" + encoderDevis(d), location.href).href;
}

function messageClient(d) {
    return `Bonjour ${d.clients},\n\nMerci pour votre demande ! Voici votre devis pour votre mariage du ${dateFr(d.dateMariage)} :\n${lienClient(d)}\n\n` +
        `Si tout vous convient, cliquez sur « J'accepte le devis » : le contrat s'affiche directement pour être signé en ligne, et votre date est réservée à réception de l'acompte.\n\n` +
        `Je reste disponible pour toute question.\nÀ très vite,\n${SITE.nom}`;
}

function marquerEnvoye(d) {
    if (d.statut === "brouillon") { d.statut = "envoye"; d.dateEnvoi = aujourdhui(); sauver(); }
}

function accepter(d) {
    d.statut = "accepte";
    d.dateAcceptation = aujourdhui();
    // Plan de contenu Instagram automatique
    if (!S.posts.some((p) => p.devisId === d.id) && d.dateMariage) {
        PLAN_MARIAGE.forEach(([j, format, titre]) => S.posts.push({
            id: uid(), devisId: d.id, date: ajouterJours(d.dateMariage, j), format, titre: titre.replace("{c}", d.clients), statut: "idee",
        }));
    }
    // Coût de l'assistant(e) prévu dans les dépenses
    const f = formule(d.formule);
    if (d.assistant && f && !S.depenses.some((x) => x.devisId === d.id && x.categorie === CATEGORIES[1])) {
        const sim = S.simu.tarif ? S.simu : { tarif: 20 };
        S.depenses.push({ id: uid(), date: d.dateMariage, montant: (heures(f) + (d.heuresSup || 0)) * Number(sim.tarif), categorie: CATEGORIES[1],
            libelle: `Assistant(e) — mariage ${d.clients} (prévu)`, devisId: d.id });
    }
}

function afficherDevis() {
    const compte = (s) => S.devis.filter((d) => s === "tous" || d.statut === s).length;
    $("filtres-devis").innerHTML = ["tous", ...Object.keys(STATUTS_DEVIS)].map((s) =>
        `<button class="filtre${filtreDevis === s ? " actif" : ""}" data-f="${s}">${s === "tous" ? "Tous" : STATUTS_DEVIS[s]} (${compte(s)})</button>`).join("");
    const liste = S.devis.filter((d) => filtreDevis === "tous" || d.statut === filtreDevis);
    $("liste-devis").innerHTML = liste.length ? liste.map((d) => {
        const f = formule(d.formule);
        const wa = telWhatsapp(d.tel);
        return `<div class="card ligne-devis" data-id="${d.id}">
            <div class="ld-tete">
                <div><strong>${esc(d.clients)}</strong> <span class="statut s-${d.statut}">${STATUTS_DEVIS[d.statut]}</span><br>
                <small>${esc(d.numero)} · mariage ${esc(dateFr(d.dateMariage))}${d.lieu ? " · " + esc(d.lieu) : ""} · ${esc(f ? f.nom : "")}</small></div>
                <div class="ld-total">${euros(totalDevis(d))}</div>
            </div>
            <div class="ld-actions">
                <button data-a="voir">Voir le devis</button>
                <button data-a="contrat">Voir le contrat</button>
                <button data-a="copier">Copier le message + lien</button>
                ${d.email ? `<a data-a="envoi" href="mailto:${esc(d.email)}?subject=${encodeURIComponent("Votre devis " + SITE.nom + " — " + d.numero)}&body=${encodeURIComponent(messageClient(d))}">Envoyer par e-mail</a>` : ""}
                ${wa ? `<a data-a="envoi" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent(messageClient(d))}">Envoyer par WhatsApp</a>` : ""}
                <button data-a="modifier">Modifier</button>
                <button data-a="supprimer" class="danger">Supprimer</button>
            </div>
            <div class="ld-suivi">
                <label>Statut <select data-a="statut">${Object.entries(STATUTS_DEVIS).map(([k, v]) => `<option value="${k}"${d.statut === k ? " selected" : ""}>${v}</option>`).join("")}</select></label>
                ${d.statut === "accepte" ? ["contratRecu:Contrat signé reçu", "acompteRecu:Acompte reçu", "livre:Réels livrés", "soldeRecu:Solde reçu"].map((x) => {
                    const [k, l] = x.split(":");
                    return `<label class="case"><input type="checkbox" data-a="coche" data-k="${k}"${d[k] ? " checked" : ""}> ${l}</label>`;
                }).join("") : ""}
            </div>
        </div>`;
    }).join("") : "<p class='vide'>Aucun devis. Remplis le formulaire ci-dessus pour créer le premier.</p>";
}

function actionsDevis() {
    $("filtres-devis").addEventListener("click", (e) => { if (e.target.dataset.f) { filtreDevis = e.target.dataset.f; afficherDevis(); } });
    const liste = $("liste-devis");
    liste.addEventListener("click", (e) => {
        const a = e.target.dataset.a;
        const carte = e.target.closest(".ligne-devis");
        if (!a || !carte) return;
        const d = S.devis.find((x) => x.id === carte.dataset.id);
        if (a === "voir") apercu(htmlDevis(d));
        if (a === "contrat") apercu(htmlContrat(d));
        if (a === "copier") {
            navigator.clipboard.writeText(messageClient(d)).then(() => { e.target.textContent = "Copié ✓"; marquerEnvoye(d); });
        }
        if (a === "envoi") marquerEnvoye(d);
        if (a === "modifier") {
            const form = $("form-devis");
            $("titre-form-devis").textContent = `Modifier le devis ${d.numero}`;
            ["id", "clients", "email", "tel", "dateMariage", "lieu", "formule", "heuresSup", "deplacement", "remise", "acompte", "notes"]
                .forEach((k) => (form.elements[k].value = d[k] ?? ""));
            form.elements.assistant.checked = !!d.assistant;
            form.elements.extraLibelle.value = d.extras?.[0]?.libelle || "";
            form.elements.extraPu.value = d.extras?.[0]?.pu || 0;
            form.dispatchEvent(new Event("input"));
            form.scrollIntoView({ behavior: "smooth" });
        }
        if (a === "supprimer" && confirm(`Supprimer le devis de ${d.clients} ?`)) {
            S.devis = S.devis.filter((x) => x !== d);
            S.posts = S.posts.filter((p) => p.devisId !== d.id);
            sauver();
        }
    });
    liste.addEventListener("change", (e) => {
        const carte = e.target.closest(".ligne-devis");
        if (!carte) return;
        const d = S.devis.find((x) => x.id === carte.dataset.id);
        if (e.target.dataset.a === "statut") {
            if (e.target.value === "accepte") accepter(d);
            else d.statut = e.target.value;
            if (d.statut === "envoye" && !d.dateEnvoi) d.dateEnvoi = aujourdhui();
        }
        if (e.target.dataset.a === "coche") d[e.target.dataset.k] = e.target.checked;
        sauver();
    });
}

function apercu(html) {
    $("apercu-contenu").innerHTML = html;
    $("apercu").hidden = false;
    document.body.classList.add("avec-apercu");
}
$("btn-fermer-apercu").onclick = () => { $("apercu").hidden = true; document.body.classList.remove("avec-apercu"); };

/* ---------- Dépenses ---------- */
function afficherDepenses() {
    const an = anneeCourante();
    $("dep-mariage").innerHTML = `<option value="">—</option>` +
        S.devis.filter((d) => d.statut === "accepte").map((d) => `<option value="${d.id}">${esc(d.clients)} (${esc(d.dateMariage)})</option>`).join("");
    const lignes = depensesAnnee(an);
    const total = lignes.reduce((s, d) => s + Number(d.montant), 0);
    const parCat = CATEGORIES.map((c) => [c, lignes.filter((d) => d.categorie === c).reduce((s, d) => s + Number(d.montant), 0)]).filter(([, v]) => v > 0);
    const max = Math.max(1, ...parCat.map(([, v]) => v));
    $("dep-categories").innerHTML = parCat.length
        ? parCat.sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="cat"><span>${esc(c)}</span><div class="jauge"><i style="width:${(v / max) * 100}%"></i></div><strong>${euros(v)}</strong></div>`).join("")
        : "<p class='vide'>Aucune dépense en " + an + ".</p>";

    const ca = S.devis.filter((d) => d.statut === "accepte" && d.dateMariage?.startsWith(String(an))).reduce((s, d) => s + totalDevis(d), 0);
    const taux = Number(S.simu.urssaf ?? 24.6);
    const urssafDejaSaisie = lignes.some((d) => d.categorie === "Cotisations URSSAF");
    const urssaf = urssafDejaSaisie ? 0 : (ca * taux) / 100;
    $("dep-resultat").innerHTML = `<table class="mini">
        <tr><td>CA signé ${an}</td><td>${euros(ca)}</td></tr>
        <tr><td>Dépenses</td><td>− ${euros(total)}</td></tr>
        ${urssafDejaSaisie ? "" : `<tr><td>URSSAF estimée (${taux} %)</td><td>− ${euros(urssaf)}</td></tr>`}
        <tr class="fort"><td>Il te reste</td><td>${euros(ca - total - urssaf)}</td></tr></table>
        <p class="form-note">Le taux URSSAF se règle dans l'onglet Recrutement. Vérifie-le sur ton espace autoentrepreneur.urssaf.fr.</p>`;

    const tri = [...S.depenses].sort((a, b) => b.date.localeCompare(a.date));
    $("liste-depenses").innerHTML = tri.length ? `<table class="mini tableau">
        <tr><th>Date</th><th>Libellé</th><th>Catégorie</th><th>Montant</th><th></th></tr>
        ${tri.map((d) => `<tr><td>${esc(d.date)}</td><td>${esc(d.libelle)}${d.recurrente ? " <em>(mensuel)</em>" : ""}</td><td>${esc(d.categorie)}</td><td>${euros(Number(d.montant))}</td>
            <td><button class="lien danger" data-suppr="${d.id}">Supprimer</button></td></tr>`).join("")}</table>` : "<p class='vide'>Aucune dépense.</p>";
}

function initDepenses() {
    $("dep-categorie").innerHTML = CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join("");
    const form = $("form-depense");
    form.elements.date.value = aujourdhui();
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        S.depenses.push({ id: uid(), date: fd.get("date"), montant: Number(fd.get("montant")), categorie: fd.get("categorie"),
            libelle: fd.get("libelle"), devisId: fd.get("devisId") || null, recurrente: fd.has("recurrente") });
        form.reset();
        form.elements.date.value = aujourdhui();
        sauver();
    });
    $("liste-depenses").addEventListener("click", (e) => {
        const id = e.target.dataset.suppr;
        if (id && confirm("Supprimer cette dépense ?")) { S.depenses = S.depenses.filter((d) => d.id !== id); sauver(); }
    });
}

/* ---------- Recrutement ---------- */
function afficherSimu() {
    const form = $("form-simu");
    const p = { tarif: 20, route: 15, urssaf: 24.6, frais: 10, ...S.simu };
    Object.keys(p).forEach((k) => form.elements[k] && document.activeElement !== form.elements[k] && (form.elements[k].value = p[k]));
    const montage = 1; // heure de montage estimée par réel
    const lignes = FORMULES.map((f) => {
        const prix = prixNombre(f.prix), h = heures(f);
        const base = prix - (prix * p.urssaf) / 100 - Number(p.frais) - Number(p.route);
        const assistant = h * Number(p.tarif) + Number(p.route);
        const tempsTotal = h + f.montages * montage;
        return { f, prix, h, base, assistant, avec: base - assistant, tempsTotal };
    });
    const fixesAn = depensesAnnee(anneeCourante()).filter((d) => !d.devisId && d.categorie !== "Cotisations URSSAF").reduce((s, d) => s + Number(d.montant), 0);
    const moy = lignes.reduce((s, l) => s + l.base, 0) / lignes.length;
    $("simu").innerHTML = `<div class="card"><table class="mini tableau">
        <tr><th>Collection</th><th>Prix</th><th>Il te reste seule</th><th>Coût assistant(e)</th><th>Il te reste avec assistant(e)</th><th>Ton taux horaire net*</th></tr>
        ${lignes.map((l) => `<tr><td>${esc(l.f.nom)} (${l.h} h)</td><td>${euros(l.prix)}</td><td>${euros(l.base)}</td><td>${euros(l.assistant)}</td>
            <td class="${l.avec < l.base * 0.6 ? "rouge" : ""}">${euros(l.avec)}</td><td>${euros(l.base / l.tempsTotal)} → ${euros(l.avec / l.tempsTotal)}</td></tr>`).join("")}
    </table>
    <p class="form-note">* présence + 1 h de montage par réel. En rouge : l'assistant(e) mange plus de 40 % de ta marge sur cette collection — à réserver aux gros mariages ou à facturer en option.</p>
    ${fixesAn ? `<p>Tes frais fixes ${anneeCourante()} (${euros(fixesAn)}) sont couverts à partir d'environ <strong>${Math.ceil(fixesAn / Math.max(1, moy))} mariage(s)</strong>.</p>` : ""}
    </div>`;
}

function afficherEquipe() {
    $("liste-equipe").innerHTML = S.equipe.length ? `<table class="mini tableau">
        <tr><th>Nom</th><th>Rôle</th><th>Tarif</th><th>Contact</th><th>Statut</th><th>Mariages</th><th></th></tr>
        ${S.equipe.map((m) => `<tr><td>${esc(m.nom)}</td><td>${esc(m.role)}</td><td>${m.tarif ? euros(Number(m.tarif)) + "/h" : ""}</td><td>${esc(m.contact)}</td>
            <td><select data-statut="${m.id}">${["À contacter", "Essai", "Dans l'équipe", "Pas retenu(e)"].map((s) => `<option${m.statut === s ? " selected" : ""}>${s}</option>`).join("")}</select></td>
            <td>${S.depenses.filter((d) => d.libelle.toLowerCase().includes(m.nom.toLowerCase())).length}</td>
            <td><button class="lien danger" data-suppr-m="${m.id}">Retirer</button></td></tr>`).join("")}</table>`
        : "<p class='vide'>Ajoute ici les personnes que tu repères (étudiant·es en audiovisuel, créatrices de contenu débutantes…).</p>";
}

function initEquipe() {
    $("form-simu").addEventListener("input", (e) => { S.simu[e.target.name] = Number(e.target.value); sauver(); });
    const form = $("form-membre");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        S.equipe.push({ id: uid(), ...Object.fromEntries(new FormData(form).entries()) });
        form.reset();
        sauver();
    });
    $("liste-equipe").addEventListener("click", (e) => {
        const id = e.target.dataset.supprM;
        if (id && confirm("Retirer cette personne ?")) { S.equipe = S.equipe.filter((m) => m.id !== id); sauver(); }
    });
    $("liste-equipe").addEventListener("change", (e) => {
        const m = S.equipe.find((x) => x.id === e.target.dataset.statut);
        if (m) { m.statut = e.target.value; sauver(); }
    });
}

/* ---------- Contenu Instagram ---------- */
let filtrePosts = "avenir";

function afficherContenu() {
    const lundi = new Date(); lundi.setDate(lundi.getDate() - ((lundi.getDay() + 6) % 7));
    const debutSemaine = lundi.toISOString().slice(0, 10);
    const semaine = S.posts.filter((p) => p.date >= debutSemaine && p.date < ajouterJours(debutSemaine, 7));
    const mois = aujourdhui().slice(0, 7);
    $("kpis-contenu").innerHTML = [
        ["Prévus cette semaine", semaine.length],
        ["Publiés cette semaine", semaine.filter((p) => p.statut === "publie").length],
        ["Publiés ce mois-ci", S.posts.filter((p) => p.statut === "publie" && p.date.startsWith(mois)).length],
        ["En retard", S.posts.filter((p) => p.statut !== "publie" && p.date < aujourdhui()).length],
    ].map(([l, v]) => `<div class="kpi"><strong>${v}</strong><span>${l}</span></div>`).join("");

    const filtres = { avenir: "À venir", retard: "En retard", publie: "Publiés", tous: "Tous" };
    $("filtres-posts").innerHTML = Object.entries(filtres).map(([k, v]) => `<button class="filtre${filtrePosts === k ? " actif" : ""}" data-f="${k}">${v}</button>`).join("");
    const liste = S.posts.filter((p) =>
        filtrePosts === "tous" ||
        (filtrePosts === "publie" && p.statut === "publie") ||
        (filtrePosts === "retard" && p.statut !== "publie" && p.date < aujourdhui()) ||
        (filtrePosts === "avenir" && p.statut !== "publie" && p.date >= aujourdhui())
    ).sort((a, b) => a.date.localeCompare(b.date));
    $("liste-posts").innerHTML = liste.length ? `<div class="card"><table class="mini tableau">
        <tr><th>Date</th><th>Format</th><th>Idée</th><th>Étape</th><th></th></tr>
        ${liste.map((p) => `<tr><td>${esc(dateFr(p.date))}</td><td><span class="format f-${esc(p.format)}">${esc(p.format)}</span></td><td>${esc(p.titre)}</td>
            <td><select data-post="${p.id}">${Object.entries(STATUTS_POST).map(([k, v]) => `<option value="${k}"${p.statut === k ? " selected" : ""}>${v}</option>`).join("")}</select></td>
            <td><button class="lien danger" data-suppr-p="${p.id}">×</button></td></tr>`).join("")}</table></div>`
        : "<p class='vide'>Rien ici. Accepte un devis ou pioche dans la banque d'idées.</p>";
}

function initContenu() {
    $("idees").innerHTML = IDEES.map(([f, t], i) => `<button class="idee" data-i="${i}"><span class="format f-${f}">${f}</span> ${esc(t)}</button>`).join("");
    $("idees").addEventListener("click", (e) => {
        const b = e.target.closest(".idee");
        if (!b) return;
        const [format, titre] = IDEES[b.dataset.i];
        const form = $("form-post");
        form.elements.format.value = format;
        form.elements.titre.value = titre;
        form.elements.date.value ||= ajouterJours(aujourdhui(), 1);
        form.scrollIntoView({ behavior: "smooth" });
    });
    const form = $("form-post");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        S.posts.push({ id: uid(), statut: "idee", ...Object.fromEntries(new FormData(form).entries()) });
        form.reset();
        sauver();
    });
    $("filtres-posts").addEventListener("click", (e) => { if (e.target.dataset.f) { filtrePosts = e.target.dataset.f; afficherContenu(); } });
    $("liste-posts").addEventListener("change", (e) => {
        const p = S.posts.find((x) => x.id === e.target.dataset.post);
        if (p) { p.statut = e.target.value; sauver(); }
    });
    $("liste-posts").addEventListener("click", (e) => {
        const id = e.target.dataset.supprP;
        if (id) { S.posts = S.posts.filter((p) => p.id !== id); sauver(); }
    });
}

/* ---------- Sauvegarde ---------- */
function initSauvegarde() {
    $("btn-export").onclick = () => {
        S.derniereSauvegarde = new Date().toISOString();
        sauver();
        const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `instant-reel-pro-${aujourdhui()}.json`;
        a.click();
    };
    $("fichier-import").onchange = async (e) => {
        const fichier = e.target.files[0];
        if (!fichier) return;
        try {
            const data = JSON.parse(await fichier.text());
            if (!Array.isArray(data.devis)) throw new Error();
            if (confirm("Remplacer les données de ce navigateur par cette sauvegarde ?")) { S = Object.assign(charger(), data); sauver(); }
        } catch (err) { alert("Ce fichier n'est pas une sauvegarde valide."); }
        e.target.value = "";
    };
}

function afficherSauvegarde() {
    const d = S.derniereSauvegarde;
    const vieux = !d || (Date.now() - new Date(d)) / 86400000 > 14;
    $("derniere-sauvegarde").innerHTML = d ? `Dernière sauvegarde : ${new Date(d).toLocaleDateString("fr-FR")}${vieux ? " — pense à en refaire une !" : ""}` : "Aucune sauvegarde pour l'instant.";
}

/* ---------- Lancement ---------- */
function tout() {
    afficherBord();
    afficherDevis();
    afficherDepenses();
    afficherSimu();
    afficherEquipe();
    afficherContenu();
    afficherSauvegarde();
}

initCommun();
initFormDevis();
actionsDevis();
initDepenses();
initEquipe();
initContenu();
initSauvegarde();
tout();
afficherOnglet();
