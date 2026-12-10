/* =========================================================
   CONFIGURATION DU SALON — c'est le seul fichier à modifier
   pour changer le nom, les prestations, les prix, les horaires
   et l'acompte.
   ========================================================= */

const SALON = {
    nom: "Maison Noire",                       // nom du salon
    slogan: "Coiffure · Couleur · Soin",
    ville: "Fort-de-France",
    adresse: "12 rue de la République, 97200 Fort-de-France",

    // Coordonnées : les demandes de rendez-vous arrivent ici.
    // Laisse "" pour masquer une option.
    whatsapp: "",                             // ex : "596696123456" (indicatif sans le +, sans espaces)
    email: "",                                // ex : "contact@monsalon.fr"
    telephone: "",                            // ex : "0696 12 34 56"
    instagram: "",                            // ex : "https://instagram.com/monsalon"

    /* ---------- ACOMPTE ----------
       type : "pourcentage" (ex : 30 % du prix) ou "fixe" (ex : 20 €)
       paypalMe : ton lien PayPal.me SANS montant, ex : "https://paypal.me/monsalon"
                  -> le montant de l'acompte est ajouté automatiquement.
       lienPaiement : sinon, n'importe quel lien de paiement
                  (Stripe, SumUp, Lydia Pro…). Le client y saisit le montant affiché.
       Si les deux sont vides, le site indique que le lien sera envoyé à la confirmation. */
    acompte: {
        type: "pourcentage",
        valeur: 30,
        minimum: 10,                          // acompte minimum en €
        paypalMe: "",
        lienPaiement: "",
        delaiAnnulation: 48,                  // heures : annulation gratuite avant ce délai
    },

    /* ---------- HORAIRES ----------
       Un créneau par jour : ["09:00", "18:00"]. null = fermé.
       0 = dimanche, 1 = lundi … 6 = samedi */
    horaires: {
        0: null,
        1: null,
        2: ["09:00", "18:00"],
        3: ["09:00", "18:00"],
        4: ["09:00", "19:00"],
        5: ["09:00", "19:00"],
        6: ["08:30", "16:00"],
    },
    pasCreneau: 30,                           // minutes entre deux créneaux proposés
    joursReservables: 30,                     // on peut réserver jusqu'à X jours à l'avance
    delaiMinimumHeures: 12,                   // pas de réservation moins de X heures avant
};

/*  PRESTATIONS
    - categorie : sert à regrouper les prestations
    - duree : en minutes (sert à calculer les créneaux)
    - prix : en euros. Mets "apartir: true" pour afficher « à partir de ». */
const PRESTATIONS = [
    { id: "coupe-femme",   categorie: "Coupe",     nom: "Coupe femme",              detail: "Shampoing, coupe, brushing",         duree: 60,  prix: 45 },
    { id: "coupe-homme",   categorie: "Coupe",     nom: "Coupe homme",              detail: "Shampoing, coupe, coiffage",         duree: 30,  prix: 25 },
    { id: "coupe-enfant",  categorie: "Coupe",     nom: "Coupe enfant (-12 ans)",   detail: "Coupe et coiffage",                  duree: 30,  prix: 18 },
    { id: "brushing",      categorie: "Coiffage",  nom: "Brushing",                 detail: "Cheveux courts à longs",             duree: 45,  prix: 30, apartir: true },
    { id: "chignon",       categorie: "Coiffage",  nom: "Chignon / coiffure événement", detail: "Mariage, soirée, cérémonie",     duree: 90,  prix: 65, apartir: true },
    { id: "tresses",       categorie: "Coiffage",  nom: "Tresses / nattes",         detail: "Selon longueur et modèle",           duree: 180, prix: 80, apartir: true },
    { id: "couleur",       categorie: "Couleur",   nom: "Couleur racines",          detail: "Couleur + brushing",                 duree: 90,  prix: 60 },
    { id: "balayage",      categorie: "Couleur",   nom: "Balayage / ombré",         detail: "Éclaircissement, patine, brushing",  duree: 180, prix: 120, apartir: true },
    { id: "soin",          categorie: "Soin",      nom: "Soin profond",             detail: "Diagnostic, masque, massage crânien",duree: 45,  prix: 35 },
    { id: "lissage",       categorie: "Soin",      nom: "Lissage brésilien",        detail: "Lissage durable, brushing",          duree: 180, prix: 150, apartir: true },
];
