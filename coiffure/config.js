/* =========================================================
   CONFIGURATION DU SALON — c'est le seul fichier à modifier
   pour changer le nom, les prestations, les prix, les horaires
   et l'acompte.
   ========================================================= */

const SALON = {
    nom: "Avenue des Braids",                 // nom du salon
    logo: "AVENUE",                           // mot affiché en grand (logo)
    signature: "chloe_avenue_braider",        // petite ligne sous le logo
    slogan: "Braids · Twists · Nattes collées",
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
    - categorie : sert à regrouper les prestations
    - duree : en minutes (sert à calculer les créneaux)
    - prix : en euros. Mets "apartir: true" pour afficher « à partir de ». */
const PRESTATIONS = [
    { id: "knotless-medium",  categorie: "Braids",         nom: "Knotless braids — Medium", detail: "Tresses sans nœud, taille moyenne",        duree: 300, prix: 120, apartir: true },
    { id: "knotless-small",   categorie: "Braids",         nom: "Knotless braids — Small",  detail: "Tresses sans nœud, fines",                 duree: 420, prix: 160, apartir: true },
    { id: "boho-medium",      categorie: "Braids",         nom: "Boho braid — Medium",      detail: "Tresses avec boucles libres",              duree: 360, prix: 140, apartir: true },
    { id: "fulani",           categorie: "Braids",         nom: "Fulani / tresses ponytail",detail: "Nattes collées sur le devant + tresses",   duree: 300, prix: 120, apartir: true },
    { id: "marley-medium",    categorie: "Twists",         nom: "Marley braid — Medium",    detail: "Twists volumineuses, finition bouclée",    duree: 300, prix: 120, apartir: true },
    { id: "twists-passion",   categorie: "Twists",         nom: "Passion twists",           detail: "Twists légères et ondulées",               duree: 300, prix: 120, apartir: true },
    { id: "nattes-collees",   categorie: "Nattes collées", nom: "Nattes collées",           detail: "Cornrows, motif au choix",                 duree: 150, prix: 60,  apartir: true },
    { id: "stitch",           categorie: "Nattes collées", nom: "Stitch braids",            detail: "Nattes collées à effet « points »",        duree: 180, prix: 75,  apartir: true },
    { id: "depose",           categorie: "Extras",         nom: "Défaire des tresses",      detail: "Retrait + démêlage",                       duree: 60,  prix: 25,  apartir: true },
];
