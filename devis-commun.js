/* Devis et contrat : calculs, lien client et mise en page.
   Utilisé par l'espace pro (pro/) et par la page client (devis.html). */

function esc(t) {
    return String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function prixNombre(prix) {
    return Number(String(prix).replace(/[^\d,.]/g, "").replace(",", ".")) || 0;
}

function euros(n) {
    return (Math.round(n * 100) / 100).toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " €";
}

function dateFr(iso) {
    if (!iso) return "à définir";
    const d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function ajouterJours(iso, n) {
    const d = new Date(iso + "T12:00:00");
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
}

/* Lignes et totaux d'un devis */
function lignesDevis(d) {
    const f = FORMULES.find((x) => x.id === d.formule);
    const lignes = [];
    if (f) {
        lignes.push({
            libelle: `Collection ${f.nom}`,
            detail: `${f.presence} · ${f.montages} montages Reels / TikTok livrés sous 48 h · ${f.moments.join(", ")}`,
            qte: 1, pu: prixNombre(f.prix),
        });
    }
    if (d.heuresSup > 0) lignes.push({ libelle: "Heures supplémentaires", qte: Number(d.heuresSup), pu: ENTREPRISE.prixHeureSup });
    if (d.deplacement > 0) lignes.push({ libelle: "Frais de déplacement", detail: d.lieu || "", qte: 1, pu: Number(d.deplacement) });
    (d.extras || []).forEach((x) => x.libelle && lignes.push({ libelle: x.libelle, qte: Number(x.qte) || 1, pu: Number(x.pu) || 0 }));
    if (d.remise > 0) lignes.push({ libelle: "Remise", qte: 1, pu: -Number(d.remise) });
    return lignes;
}

function totalDevis(d) {
    return lignesDevis(d).reduce((s, l) => s + l.qte * l.pu, 0);
}

function acompteDevis(d) {
    return Math.round(totalDevis(d) * (d.acompte ?? ENTREPRISE.acomptePourcent)) / 100;
}

/* Lien à envoyer aux mariés : le devis est contenu dans l'adresse */
function encoderDevis(d) {
    const champs = { n: d.numero, e: d.dateEmission, c: d.clients, m: d.email, t: d.tel, da: d.dateMariage, l: d.lieu,
        f: d.formule, h: d.heuresSup, dp: d.deplacement, r: d.remise, x: d.extras, a: d.acompte, no: d.notes };
    const json = JSON.stringify(champs);
    return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decoderDevis(code) {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const c = JSON.parse(decodeURIComponent(escape(atob(b64))));
    return { numero: c.n, dateEmission: c.e, clients: c.c, email: c.m, tel: c.t, dateMariage: c.da, lieu: c.l,
        formule: c.f, heuresSup: c.h, deplacement: c.dp, remise: c.r, extras: c.x || [], acompte: c.a, notes: c.no };
}

function enTeteEntreprise() {
    const E = ENTREPRISE;
    return `
        <div class="doc-emetteur">
            <strong class="doc-marque">${esc(SITE.nom)}</strong>
            <span>${esc(SITE.metier)}</span>
            ${E.nomLegal ? `<span>${esc(E.nomLegal)} — ${esc(E.statut)}</span>` : ""}
            ${E.siret ? `<span>SIRET ${esc(E.siret)}</span>` : ""}
            <span>${esc(E.adresse)}</span>
            ${SITE.email ? `<span>${esc(SITE.email)}</span>` : ""}
            ${E.telephone ? `<span>${esc(E.telephone)}</span>` : ""}
        </div>`;
}

/* Mise en page du devis */
function htmlDevis(d) {
    const lignes = lignesDevis(d);
    const total = totalDevis(d);
    const pct = d.acompte ?? ENTREPRISE.acomptePourcent;
    return `
    <article class="doc">
        <header class="doc-tete">
            ${enTeteEntreprise()}
            <div class="doc-ref">
                <h2>Devis</h2>
                <span>N° ${esc(d.numero)}</span>
                <span>Émis le ${esc(dateFr(d.dateEmission))}</span>
                <span>Valable jusqu'au ${esc(dateFr(ajouterJours(d.dateEmission, ENTREPRISE.validiteJours)))}</span>
            </div>
        </header>
        <section class="doc-client">
            <p><strong>Pour :</strong> ${esc(d.clients)}</p>
            ${d.email ? `<p>${esc(d.email)}</p>` : ""}
            ${d.tel ? `<p>${esc(d.tel)}</p>` : ""}
            <p><strong>Mariage :</strong> ${esc(dateFr(d.dateMariage))}${d.lieu ? " — " + esc(d.lieu) : ""}</p>
        </section>
        <table class="doc-table">
            <thead><tr><th>Désignation</th><th>Qté</th><th>Prix unitaire</th><th>Total</th></tr></thead>
            <tbody>
                ${lignes.map((l) => `<tr>
                    <td>${esc(l.libelle)}${l.detail ? `<small>${esc(l.detail)}</small>` : ""}</td>
                    <td>${l.qte}</td><td>${euros(l.pu)}</td><td>${euros(l.qte * l.pu)}</td></tr>`).join("")}
            </tbody>
            <tfoot>
                <tr><td colspan="3">Total</td><td>${euros(total)}</td></tr>
                <tr class="doc-acompte"><td colspan="3">Acompte à la signature (${pct} %)</td><td>${euros(acompteDevis(d))}</td></tr>
                <tr><td colspan="3">Solde à régler ${esc(ENTREPRISE.soldeAvant)}</td><td>${euros(total - acompteDevis(d))}</td></tr>
            </tfoot>
        </table>
        <p class="doc-mention">${esc(ENTREPRISE.mentionTva)}</p>
        ${d.notes ? `<p class="doc-notes">${esc(d.notes)}</p>` : ""}
    </article>`;
}

/* Mise en page du contrat de prestation */
function htmlContrat(d, signature) {
    const E = ENTREPRISE;
    const f = FORMULES.find((x) => x.id === d.formule) || { nom: "—", presence: "", montages: 0, moments: [] };
    const total = totalDevis(d);
    const pct = d.acompte ?? E.acomptePourcent;
    const s = signature || {};
    return `
    <article class="doc contrat">
        <header class="doc-tete">
            ${enTeteEntreprise()}
            <div class="doc-ref">
                <h2>Contrat de prestation</h2>
                <span>Réf. ${esc(d.numero)}</span>
            </div>
        </header>

        <p><strong>Entre</strong> ${esc(E.nomLegal || SITE.nom)} (${esc(SITE.nom)}), ${esc(E.statut)}${E.siret ? `, SIRET ${esc(E.siret)}` : ""}, ci-après « la Prestataire »,</p>
        <p><strong>et</strong> ${esc(d.clients)}${d.email ? `, ${esc(d.email)}` : ""}${d.tel ? `, ${esc(d.tel)}` : ""}, ci-après « les Clients ».</p>

        <h3>1. Objet</h3>
        <p>La Prestataire réalise la captation et le montage de vidéos courtes (Reels Instagram / TikTok) lors du mariage des Clients le <strong>${esc(dateFr(d.dateMariage))}</strong>${d.lieu ? `, à <strong>${esc(d.lieu)}</strong>` : ""}.</p>

        <h3>2. Prestation</h3>
        <p>Collection <strong>${esc(f.nom)}</strong> : ${esc(f.presence)}${d.heuresSup > 0 ? ` + ${d.heuresSup} h supplémentaire(s)` : ""}, ${f.montages} montages livrés. Moments filmés : ${esc(f.moments.join(", "))}.
        Le contenu est réalisé au smartphone dans un style spontané « temps réel ». Le choix des plans, de la musique et du montage relève de la liberté artistique de la Prestataire, dans le respect des souhaits exprimés par les Clients.</p>

        <h3>3. Prix et paiement</h3>
        <p>Le prix total est de <strong>${euros(total)}</strong> (${esc(E.mentionTva)}).
        Un acompte de ${pct} %, soit <strong>${euros(acompteDevis(d))}</strong>, est versé à la signature${E.iban ? ` par virement (IBAN ${esc(E.iban)})` : ""}.
        Le solde de ${euros(total - acompteDevis(d))} est réglé ${esc(E.soldeAvant)}.
        Toute heure de présence supplémentaire demandée le jour J est facturée ${euros(E.prixHeureSup)}.</p>

        <h3>4. Réservation de la date</h3>
        <p>La date n'est réservée qu'à réception du contrat signé et de l'acompte. Sans acompte sous 7 jours, la Prestataire peut proposer la date à d'autres clients.</p>

        <h3>5. Annulation ou report</h3>
        <p>En cas d'annulation par les Clients, l'acompte reste acquis à la Prestataire. Si l'annulation intervient moins de 30 jours avant le mariage, la totalité du prix est due.
        Un report de date est possible une fois, sans frais, sous réserve de disponibilité.
        En cas d'empêchement de la Prestataire (maladie, accident, force majeure), elle propose un(e) remplaçant(e) de qualité équivalente ; à défaut, toutes les sommes versées sont remboursées, sans autre indemnité.</p>

        <h3>6. Livraison</h3>
        <p>Les montages sont livrés dans un délai de ${esc(E.delaiLivraison || "48 h")} après le mariage, sous forme de fichiers à télécharger. Les Clients conservent une copie : les fichiers bruts ne sont pas fournis et ne sont pas conservés au-delà de 3 mois.</p>

        <h3>7. Déroulement du jour J</h3>
        <p>Les Clients facilitent l'accès aux lieux et informent la Prestataire du programme au moins 7 jours avant. Pour toute présence de plus de 6 heures, un repas est prévu pour la Prestataire${d.assistant ? " et son assistant(e)" : ""}.
        La Prestataire peut être accompagnée d'un(e) assistant(e) placé(e) sous sa responsabilité.</p>

        <h3>8. Droit à l'image et diffusion</h3>
        <p>Les Clients autorisent la Prestataire à publier des extraits des vidéos sur ses réseaux sociaux (Instagram, TikTok) et son site :
        <strong>${s.diffusion === "non" ? "NON — aucune publication" : s.diffusion === "flou" ? "OUI, sans montrer le visage des invités mineurs" : "OUI"}</strong>.
        Les Clients sont responsables d'informer leurs invités de la présence d'une créatrice de contenu.</p>

        <h3>9. Litiges</h3>
        <p>Le présent contrat est soumis au droit français. En cas de désaccord, les parties cherchent une solution amiable ; à défaut, le tribunal compétent est celui de ${esc(E.tribunal)}.</p>

        <div class="doc-signatures">
            <div>
                <p><strong>La Prestataire</strong></p>
                <p>${esc(E.nomLegal || SITE.nom)}</p>
                <p class="sig-mention">Signature électronique au nom de ${esc(SITE.nom)}</p>
            </div>
            <div>
                <p><strong>Les Clients</strong> — « Bon pour accord »</p>
                ${s.nom ? `<p>${esc(s.nom)}</p><p class="sig-mention">Signé électroniquement le ${esc(new Date(s.date).toLocaleString("fr-FR"))}</p>` : "<p class=\"sig-mention\">En attente de signature</p>"}
                ${s.image ? `<img class="sig-img" src="${s.image}" alt="Signature">` : ""}
            </div>
        </div>
    </article>`;
}
