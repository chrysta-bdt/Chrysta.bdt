/* =========================================================
   CONFIGURATION DU SALON — c'est le seul fichier à modifier
   pour changer le nom, les prestations, les prix, les horaires
   et l'acompte.
   ========================================================= */

const SALON = {
    nom: "Avenue des Braids",                 // nom du salon
    prenom: "Chloé",                          // prénom affiché dans « Je m'appelle … »
    logo: "AVENUE",                           // mot affiché en grand (logo)
    signature: "chloe_avenue_braider",        // petite ligne sous le logo
    slogan: "Knotless braid · Boho braid",
    ville: "Schœlcher",
    adresse: "Schœlcher, Martinique (adresse exacte envoyée à la confirmation)",
    adresseCarte: "Schœlcher, Martinique",   // ce que Google Maps cherche
    annonce: "Planning 2026-2027 ouvert",     // bandeau d'info en haut du site

    // Coordonnées : les demandes de rendez-vous arrivent ici.
    // Laisse "" pour masquer une option.
    whatsapp: "",                             // ex : "596696123456" (indicatif sans le +, sans espaces)
    email: "chloeavenue@gmail.com",
    telephone: "",                            // ex : "0696 12 34 56"
    instagram: "https://instagram.com/chloe_avenue_braided",

    // Règle affichée partout (infos, récap)
    confirmation: "Confirmation la veille obligatoire.",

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
        minimum: 30,                          // acompte minimum en € (aussi pour les prix « sur demande »)
        paypalMe: "",
        lienPaiement: "",
        delaiAnnulation: 48,                  // heures : annulation gratuite avant ce délai
    },

    /* ---------- HORAIRES ----------
       Un créneau par jour : ["09:00", "18:00"]. null = fermé.
       0 = dimanche, 1 = lundi … 6 = samedi */
    horaires: {
        0: null,
        1: ["08:00", "18:00"],
        2: ["08:00", "18:00"],
        3: ["08:00", "18:00"],
        4: ["08:00", "18:00"],
        5: ["08:00", "18:00"],
        6: ["08:00", "16:00"],
    },
    pasCreneau: 60,                           // minutes entre deux créneaux proposés
    joursReservables: 60,                     // on peut réserver jusqu'à X jours à l'avance
    delaiMinimumHeures: 24,                   // pas de réservation moins de X heures avant
};

/*  PRESTATIONS
    - categorie : regroupe les tailles d'un même style (une carte par style)
    - taille : Large, Medium, Small…
    - duree : en minutes (sert à calculer les créneaux) — durées à ajuster
    - prix : en euros, ou null pour « Sur demande » */
const PRESTATIONS = [
    { id: "knotless-large",  categorie: "Knotless braid", taille: "Large",  duree: 240, prix: 105 },
    { id: "knotless-medium", categorie: "Knotless braid", taille: "Medium", duree: 360, prix: 130 },
    { id: "knotless-small",  categorie: "Knotless braid", taille: "Small",  duree: 480, prix: null },
    { id: "boho-large",      categorie: "Boho braid",     taille: "Large",  duree: 270, prix: 115 },
    { id: "boho-medium",     categorie: "Boho braid",     taille: "Medium", duree: 390, prix: 150 },
    { id: "boho-small",      categorie: "Boho braid",     taille: "Small",  duree: 480, prix: null },
];
/*  STYLES : une carte photo par style (même nom que « categorie » ci-dessus) */
const STYLES = {
    "Knotless braid": { photo: "img/tresses-ponytail.jpg", texte: "Tresses sans nœud, légères et naturelles à la racine." },
    "Boho braid":     { photo: "img/boho-braid.jpg",       texte: "Tresses avec mèches bouclées libres, effet bohème." },
};

// le nom complet affiché partout : « Knotless braid — Medium »
PRESTATIONS.forEach(p => p.nom = p.taille ? `${p.categorie} — ${p.taille}` : p.categorie);
