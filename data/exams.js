/* MedDeck DZ — examens (sujets fournis + corrigés rédigés à partir des cours) */
window.COURS_DATA.exams = window.COURS_DATA.exams || [];

/* ================================================================
   EXAMEN 1 — CAS CLINIQUE (EMD Laghouat 2025)
   ================================================================ */
window.COURS_DATA.exams.push({
  id: "E-CLIN-2025",
  titre: "Cas clinique — Agression par arme blanche",
  sousTitre: "EMD 2025 · Faculté de médecine de Laghouat",
  type: "open",
  annee: "2024-2025",
  duree: 45,
  points: 20,
  illustration: "wounds",
  description: "Un cas clinique en 5 questions : identification de l'arme, certificats à rédiger, rédaction, décès et inhumation.",
  contexte: "Un homme est victime d'une agression par blessures lors de son travail. Il consulte pour des <b>plaies linéaires avec des limites régulières</b>, une <b>dyspnée</b> et des <b>douleurs thoraciques</b>. La radiographie thoracique faite est en faveur d'un <b>pneumothorax</b>.",
  questions: [
    {
      id: "q1",
      enonce: "Quel type d'objet a été utilisé pour les blessures ? Justifier.",
      points: 3,
      illustration: "wounds",
      refs: ["C04", "C05"],
      corrige: "<p><b>Objet tranchant</b> (arme blanche : couteau, lame, cutter…).</p><p><b>Justification :</b> les plaies sont <b>linéaires</b>, à <b>bords nets</b> et à <b>limites régulières</b>, sans lésion d'écrasement ni pont de tissu. Ce sont les caractères d'une <b>plaie par instrument tranchant</b>. Le <b>pneumothorax</b> traduit un <b>trajet pénétrant</b> dans la cavité thoracique. L'absence de tatouage, de collerette d'essuyage ou de brûlure écarte un projectile d'arme à feu.</p>"
    },
    {
      id: "q2",
      enonce: "Quels sont les certificats que vous allez rédiger ?",
      points: 4,
      illustration: "certificates",
      refs: ["C05"],
      corrige: "<ol><li><b>Certificat médical initial descriptif de coups et blessures</b> : constat des lésions, siège, dimensions, nature, complications (pneumothorax), examen clinique et paraclinique.</li><li><b>Certificat d'ITT</b> (incapacité temporaire de travail) : nombre de jours, sauf complication ; il oriente la qualification pénale (contravention si ITT ≤ 15 jours, délit si ITT &gt; 15 jours).</li><li><b>Certificat de prolongation</b> ou de <b>guérison</b> selon l'évolution.</li><li><b>Certificat de décès</b> en cas de décès, avec mention d'un <b>obstacle médico-légal</b> si la mort est violente ou suspecte.</li><li>Sur le plan administratif : <b>certificat d'accident du travail</b> / déclaration à la CNAS, car l'agression est survenue au travail.</li></ol><p>Chaque certificat est remis à l'intéressé ou à l'autorité requérante, avec examen réel et effectif, signature et cachet.</p>"
    },
    {
      id: "q3",
      enonce: "Rédiger les certificats.",
      points: 5,
      illustration: "certificates",
      refs: ["C05"],
      corrige: "<div class='model-doc'><p><b>CERTIFICAT MÉDICAL INITIAL DESCRIPTIF DE COUPS ET BLESSURES</b></p><p>Je soussigné(e), Dr ……………, docteur en médecine, exerçant à ……………, certifie avoir examiné ce jour, le …/…/…… à …… h ……, M. ……………, né le …/…/……, demeurant à …………….</p><p><b>Motif :</b> agression par arme blanche survenue le …/…/…… lors de son travail.</p><p><b>Examen :</b> plaies linéaires à bords nets et limites régulières, siège ……………, longueur …………… ; dyspnée et douleurs thoraciques ; radiographie thoracique en faveur d'un pneumothorax …………….</p><p><b>Conclusion :</b> lésions compatibles avec des plaies par objet tranchant (arme blanche). <b>ITT : …… jours</b>, sauf complication.</p><p>Certificat établi à la demande de l'intéressé, remis en main propre, pour faire valoir ce que de droit.</p><p>Fait à ……………, le …/…/…… — Signature et cachet.</p></div><div class='model-doc'><p><b>CERTIFICAT D'INCAPACITÉ TEMPORAIRE DE TRAVAIL</b></p><p>Je soussigné(e), Dr ……………, certifie que M. …………… présente, à la suite de l'agression du …/…/……, des lésions nécessitant une <b>incapacité temporaire de travail de …… jours</b>, sauf complication.</p><p>Certificat remis à l'intéressé pour faire valoir ce que de droit. Fait à ……………, le …/…/…… — Signature et cachet.</p></div>"
    },
    {
      id: "q4",
      enonce: "Le patient sort le … ; il reconsulte le … pour aggravation de son état, puis décède des suites des complications. Rédiger le certificat de décès.",
      points: 4,
      illustration: "death",
      refs: ["C05", "C17"],
      corrige: "<div class='model-doc'><p><b>CERTIFICAT DE DÉCÈS</b></p><p>Je soussigné(e), Dr ……………, docteur en médecine, certifie avoir constaté le décès de M. ……………, né le …/…/……, le …/…/…… à …… h ……, à …………….</p><p><b>Cause médicale du décès :</b> pneumothorax compliqué de ……………, survenu dans les suites d'une agression par arme blanche.</p><p><b>Contexte :</b> mort violente / suspecte — <b>obstacle médico-légal</b> ; information des autorités judiciaires et de police.</p><p>Certificat établi sur le document officiel, comportant le <b>volet administratif</b> et le <b>volet anonyme</b> destiné aux statistiques de santé.</p><p>Fait à ……………, le …/…/…… — Signature et cachet.</p></div><p>Le certificat de décès ne doit pas être confondu avec le <b>permis d'inhumer</b>, délivré par l'officier d'état civil.</p>"
    },
    {
      id: "q5",
      enonce: "L'inhumation est-elle possible directement ? Justifier.",
      points: 4,
      illustration: "law",
      refs: ["C05", "C17"],
      corrige: "<p><b>Non.</b></p><ul><li>L'inhumation exige un <b>permis d'inhumer</b> délivré par l'<b>officier d'état civil</b>, sur production du <b>certificat de décès</b> établi par un médecin.</li><li>Le décès est ici <b>violent et suspect</b> (agression, complications) : le médecin doit signaler un <b>obstacle médico-légal</b> à l'inhumation.</li><li>Il faut alors procéder à la <b>levée de corps</b>, à un examen médico-légal et, si nécessaire, à une <b>autopsie judiciaire</b> sur réquisition de l'autorité compétente.</li><li>L'inhumation ne pourra avoir lieu qu'après <b>autorisation de la justice</b> et délivrance du permis d'inhumer.</li></ul>"
    }
  ]
});

/* ================================================================
   EXAMEN 2 — QCM 2025 (sélection d'items lisibles du sujet)
   ================================================================ */
window.COURS_DATA.exams.push({
  id: "E-QCM-2025",
  titre: "EMD 2025 — QCM",
  sousTitre: "Sélection de 30 items · Faculté de médecine de Laghouat",
  type: "qcm",
  annee: "2024-2025",
  duree: 60,
  points: 60,
  bareme: 2,
  illustration: "law",
  description: "30 QCM/QCS corrigés à partir du sujet 2025 et des cours. Les items illisibles ou ambigus du scan ont été écartés.",
  questions: [
    {
      enonce: "Concernant l'interruption thérapeutique de grossesse (ITG), quelles propositions sont exactes ?",
      propositions: [
        { texte: "Elle est obligatoire dès que la vie de la mère est en danger", juste: false },
        { texte: "Elle doit être effectuée dans un établissement public hospitalier", juste: true },
        { texte: "Elle est pratiquée après avis préalable des autorités administratives compétentes", juste: true },
        { texte: "Elle est effectuée par un autre médecin que celui qui a posé l'indication", juste: true },
        { texte: "Toutes les réponses sont justes", juste: false }
      ],
      explication: "L'ITG n'est pas une obligation : elle est une mesure indispensable, dans les conditions légales. Elle est réalisée à l'hôpital public, après avis des autorités administratives, par un médecin autre que celui qui a posé l'indication.",
      refs: ["C11"],
      illustration: "abortion"
    },
    {
      enonce: "Les substances dites abortives :",
      propositions: [
        { texte: "Leurs effets abortifs relèvent d'une intoxication locale", juste: false },
        { texte: "Elles atteignent gravement l'organisme maternel", juste: true },
        { texte: "Leur action est identique chez tous les individus", juste: false },
        { texte: "Elles sont uniquement d'origine végétale", juste: false },
        { texte: "Le facteur individuel ne joue aucun rôle dans la sensibilité à ces poisons", juste: false }
      ],
      explication: "Il n'existe pas de substance abortive spécifique : l'avortement résulte le plus souvent d'une intoxication généralisée, avec une sensibilité individuelle variable. Les toxiques sont végétaux, minéraux et hormonaux.",
      refs: ["C11"],
      illustration: "abortion"
    },
    {
      enonce: "L'avortement thérapeutique est pratiqué dans tous les cas suivants, sauf un. Lequel ?",
      propositions: [
        { texte: "Lorsqu'il est une mesure indispensable pour sauver la vie de la mère en péril", juste: false },
        { texte: "Lorsqu'il est indispensable pour préserver l'équilibre physiologique et mental de la mère", juste: false },
        { texte: "Lorsqu'il constitue une mesure qui fait cesser le danger", juste: false },
        { texte: "Lorsque le danger est sous la dépendance certaine de la grossesse", juste: false },
        { texte: "Lorsqu'il existe un autre moyen pour sauver la mère", juste: true }
      ],
      explication: "L'ITG suppose l'absence d'autre moyen thérapeutique. La proposition « lorsqu'il existe un autre moyen » est donc fausse.",
      refs: ["C11"],
      illustration: "abortion"
    },
    {
      enonce: "L'étude histologique du placenta :",
      propositions: [
        { texte: "A une valeur diagnostique formelle en matière d'avortement ou d'accouchement", juste: true },
        { texte: "N'a aucune valeur diagnostique en cas d'avortement tardif", juste: false },
        { texte: "Permet de distinguer une grossesse de moins de 3 mois", juste: false },
        { texte: "N'a aucune valeur diagnostique si la femme est vivante", juste: false },
        { texte: "Toutes les réponses sont fausses", juste: false }
      ],
      explication: "La mise en évidence de villosités placentaires à l'histologie a une valeur diagnostique formelle, quel que soit le terme.",
      refs: ["C11"],
      illustration: "abortion"
    },
    {
      enonce: "La Cour suprême est une juridiction. Toutes les propositions sont exactes, sauf une. Laquelle ?",
      propositions: [
        { texte: "Elle siège au niveau du chef-lieu de chaque wilaya", juste: true },
        { texte: "Elle juge les affaires déjà jugées par les cours et tribunaux", juste: false },
        { texte: "Elle est composée de magistrats appelés conseillers", juste: false },
        { texte: "Elle prononce des décisions appelées arrêts", juste: false },
        { texte: "Elle est constituée de plusieurs chambres", juste: false }
      ],
      explication: "La Cour suprême siège à Alger, pas dans chaque wilaya ; elle est la plus haute juridiction de l'ordre judiciaire et statue sur les pourvois en cassation.",
      refs: ["A01"],
      illustration: "law"
    },
    {
      enonce: "L'information donnée au malade par son médecin est :",
      propositions: [
        { texte: "Un droit fondamental du malade", juste: true },
        { texte: "Une étape importante avant le geste médical", juste: true },
        { texte: "L'élément fondateur du consentement", juste: true },
        { texte: "Une possible source de responsabilité médicale", juste: true },
        { texte: "Toutes les réponses sont justes", juste: true }
      ],
      explication: "L'information est un droit, la base du consentement éclairé et une source potentielle de responsabilité lorsqu'elle est absente ou fautive.",
      refs: ["C12"],
      illustration: "certificates"
    },
    {
      enonce: "Un patient a le droit d'accéder à son dossier médical. Ce droit peut être restreint :",
      propositions: [
        { texte: "Lors d'une hospitalisation de longue durée, le dossier n'étant consultable que par l'hôpital", juste: false },
        { texte: "Lorsqu'une décision judiciaire l'interdit ou lorsque l'accès nuit à la santé du patient", juste: true },
        { texte: "Lorsque l'information est jugée trop technique pour le patient", juste: false },
        { texte: "Lorsqu'un membre de la famille le demande sans accord du patient", juste: false },
        { texte: "Toutes les réponses sont justes", juste: false }
      ],
      explication: "L'accès peut être limité par une décision judiciaire ou un risque pour la santé du patient. La technicité ou la demande d'un tiers ne suffisent pas.",
      refs: ["C12", "C17"],
      illustration: "certificates"
    },
    {
      enonce: "Parmi les devoirs du médecin, quelle proposition est exacte ?",
      propositions: [
        { texte: "Mettre en œuvre un traitement sans consentement si le médecin le juge nécessaire", juste: false },
        { texte: "Traiter tous les patients sans assurer de suivi", juste: false },
        { texte: "Assurer une prise en charge complète et informer le patient sur les options thérapeutiques", juste: true },
        { texte: "Fournir des médicaments gratuits à tout patient pauvre", juste: false },
        { texte: "Toutes les réponses sont fausses", juste: false }
      ],
      explication: "Le médecin doit une prise en charge complète et une information loyale sur les options. Le consentement reste requis et la gratuité des médicaments n'est pas un devoir médical.",
      refs: ["C12"],
      illustration: "certificates"
    },
    {
      enonce: "Le certificat de constat de décès :",
      propositions: [
        { texte: "Doit être établi après un examen du cadavre", juste: true },
        { texte: "Est établi sur un document officiel comportant deux volets", juste: true },
        { texte: "Est remis aux parents du défunt", juste: false },
        { texte: "Est remis à l'autorité requérante", juste: true },
        { texte: "Est remis au directeur de l'établissement où le décès a eu lieu", juste: false }
      ],
      explication: "Le certificat de décès est établi après examen du corps, sur un imprimé à deux volets (administratif et anonyme), et remis à l'autorité requérante.",
      refs: ["C05"],
      illustration: "death"
    },
    {
      enonce: "La levée de corps :",
      propositions: [
        { texte: "Peut être faite sur réquisition écrite ou verbale de l'officier de police judiciaire", juste: false },
        { texte: "Consiste en un examen du cadavre sur les lieux de la découverte du corps", juste: true },
        { texte: "Est faite seulement par un médecin légiste", juste: false },
        { texte: "Peut être différée car le caractère urgent n'existe pas", juste: false },
        { texte: "Toutes les réponses sont justes", juste: false }
      ],
      explication: "La levée de corps est l'examen du cadavre sur les lieux, sur réquisition écrite de l'autorité judiciaire ; elle est urgente et peut être réalisée par tout médecin requis.",
      refs: ["C17", "C08"],
      illustration: "death"
    },
    {
      enonce: "Le refus de déférer aux réquisitions de l'autorité publique :",
      propositions: [
        { texte: "Est un acte puni par un blâme et/ou un avertissement", juste: false },
        { texte: "Constitue une contravention punie d'un emprisonnement et/ou d'une amende", juste: false },
        { texte: "Constitue un délit puni d'un emprisonnement et/ou d'une amende", juste: true },
        { texte: "Constitue un crime puni d'un emprisonnement et/ou d'une amende", juste: false },
        { texte: "N'est pas un acte punissable", juste: false }
      ],
      explication: "Le refus de déférer aux réquisitions est un délit (art. 187 bis du code pénal), puni d'emprisonnement et/ou d'amende.",
      refs: ["C17"],
      illustration: "law"
    },
    {
      enonce: "Peut constituer un motif légitime de récusation d'une réquisition adressée au médecin :",
      propositions: [
        { texte: "La grève", juste: false },
        { texte: "Les antécédents judiciaires du malade", juste: false },
        { texte: "Le sexe du malade", juste: false },
        { texte: "La religion du malade", juste: false },
        { texte: "Le fait que la mission dépasse les compétences du médecin requis", juste: true }
      ],
      explication: "Le médecin peut refuser une mission qui dépasse ses compétences ; les autres motifs ne sont pas légitimes.",
      refs: ["C08"],
      illustration: "law"
    },
    {
      enonce: "L'autorité requérante peut être :",
      propositions: [
        { texte: "Un médecin légiste", juste: false },
        { texte: "Un wali", juste: true },
        { texte: "Obligatoirement le procureur de la République", juste: false },
        { texte: "Obligatoirement le juge d'instruction", juste: false },
        { texte: "Obligatoirement le directeur de l'établissement sanitaire", juste: false }
      ],
      explication: "La réquisition peut émaner de l'autorité judiciaire, de l'officier de police judiciaire ou d'une autorité administrative (wali, directeur).",
      refs: ["C08"],
      illustration: "law"
    },
    {
      enonce: "Le colloque singulier entre le médecin et le patient est avant tout :",
      propositions: [
        { texte: "Une relation purement technique", juste: false },
        { texte: "Un échange standardisé d'informations", juste: false },
        { texte: "Une rencontre fondée sur la confiance et l'éthique", juste: true },
        { texte: "Une relation unilatérale et protégée", juste: false },
        { texte: "Une rencontre fondée sur les similitudes entre situations", juste: false }
      ],
      explication: "Le colloque singulier est une relation humaine fondée sur la confiance, l'écoute et l'éthique.",
      refs: ["C09", "C12"],
      illustration: "default"
    },
    {
      enonce: "À propos de l'acte médical, quelle affirmation est correcte ?",
      propositions: [
        { texte: "Tous les actes médicaux sont des actes de soins", juste: false },
        { texte: "Tous les actes de soins sont des actes médicaux", juste: false },
        { texte: "L'administration d'un vaccin est un acte médical curatif", juste: false },
        { texte: "L'acte médical technique repose sur l'aspect affectif de la relation", juste: false },
        { texte: "L'administration d'un vaccin est un acte médical préventif", juste: true }
      ],
      explication: "La vaccination est un acte médical préventif. Tous les actes médicaux ne sont pas des soins (expertise, certificat) et inversement.",
      refs: ["C09"],
      illustration: "certificates"
    },
    {
      enonce: "Parmi ces propositions, laquelle ne correspond pas à une caractéristique juridique du contrat de soins ?",
      propositions: [
        { texte: "C'est un contrat personnel", juste: false },
        { texte: "C'est un contrat continu", juste: false },
        { texte: "C'est un contrat figé", juste: true },
        { texte: "C'est un contrat synallagmatique", juste: false },
        { texte: "C'est un contrat tacite", juste: false }
      ],
      explication: "Le contrat de soins n'est pas figé : il évolue avec l'état du patient et les soins nécessaires.",
      refs: ["C09"],
      illustration: "law"
    },
    {
      enonce: "Concernant le consentement dans le contrat de soins, toutes les affirmations sont correctes sauf une. Laquelle ?",
      propositions: [
        { texte: "Le contrat se forme dès l'échange de volontés concordantes", juste: false },
        { texte: "Le médecin peut refuser tous les soins pour des raisons personnelles, à condition d'assurer la continuité", juste: true },
        { texte: "Le consentement du patient doit être obtenu au préalable", juste: false },
        { texte: "Le consentement doit être libre, éclairé et conscient", juste: false },
        { texte: "Consentir, c'est être d'accord sur l'opération que le contrat doit permettre", juste: false }
      ],
      explication: "Le médecin ne peut pas refuser tous les soins, surtout en urgence ; il doit assurer la continuité des soins.",
      refs: ["C09", "C12"],
      illustration: "certificates"
    },
    {
      enonce: "L'objet d'un contrat médical est :",
      propositions: [
        { texte: "Un acte médical", juste: false },
        { texte: "La prestation que l'une des parties s'engage à exécuter", juste: true },
        { texte: "Le but que les parties souhaitent atteindre", juste: false },
        { texte: "La raison pour laquelle les parties contractent", juste: false },
        { texte: "Toujours licite dès que la cause est licite", juste: false }
      ],
      explication: "L'objet du contrat est la prestation promise ; le but relève de la cause.",
      refs: ["C09"],
      illustration: "law"
    },
    {
      enonce: "Lors de la rédaction d'un document médical, quelle est la condition de fond à respecter ?",
      propositions: [
        { texte: "Être rédigé clairement et lisiblement", juste: false },
        { texte: "Comporter les identités du médecin et du patient", juste: false },
        { texte: "Être rédigé après un examen réel et effectif du malade", juste: true },
        { texte: "Suivre un plan type", juste: false },
        { texte: "Comporter les dates d'examen et de rédaction avec signature", juste: false }
      ],
      explication: "La condition de fond essentielle est l'examen réel et effectif : on ne certifie que ce que l'on a constaté.",
      refs: ["C05"],
      illustration: "certificates"
    },
    {
      enonce: "Le certificat d'aptitude à une activité sportive est :",
      propositions: [
        { texte: "Une formalité sans responsabilité médicale", juste: false },
        { texte: "Un document médical opposable", juste: true },
        { texte: "Facultatif pour tous les sports", juste: false },
        { texte: "Délivré sans examen clinique", juste: false },
        { texte: "Émis uniquement par un médecin du sport", juste: false }
      ],
      explication: "Le certificat d'aptitude est un document opposable, établi après un examen clinique réel ; il engage la responsabilité du médecin.",
      refs: ["C05"],
      illustration: "certificates"
    },
    {
      enonce: "L'accès au dossier médical d'un patient majeur décédé peut être accordé :",
      propositions: [
        { texte: "À toute personne qui en fait la demande", juste: false },
        { texte: "Aux ayants droit justifiant d'un intérêt légitime", juste: true },
        { texte: "À l'administration fiscale", juste: false },
        { texte: "À l'assureur santé sans restriction", juste: false },
        { texte: "À un collègue médecin par simple courtoisie", juste: false }
      ],
      explication: "Après le décès, l'accès est réservé aux ayants droit justifiant d'un intérêt légitime, dans le respect du secret.",
      refs: ["C12", "C05"],
      illustration: "certificates"
    },
    {
      enonce: "Lorsqu'un médecin est requis pour examiner une personne en garde à vue, il doit :",
      propositions: [
        { texte: "Remplir uniquement une fiche d'observation pour la police", juste: false },
        { texte: "Évaluer l'aptitude physique et mentale à la garde et constater les éventuelles lésions", juste: true },
        { texte: "Se prononcer uniquement sur la responsabilité pénale", juste: false },
        { texte: "Évaluer l'aptitude physique à la garde seulement", juste: false },
        { texte: "Refuser s'il n'est pas médecin légiste", juste: false }
      ],
      explication: "Le médecin requis évalue l'aptitude à la garde à vue (physique et mentale) et constate les lésions, sans se prononcer sur la culpabilité.",
      refs: ["C08"],
      illustration: "law"
    },
    {
      enonce: "Les contusions :",
      propositions: [
        { texte: "Sont des traumatismes fermés", juste: true },
        { texte: "Représentent les lésions traumatiques les plus fréquentes", juste: true },
        { texte: "Résultent de l'impact d'un objet contondant", juste: true },
        { texte: "Sont classées en différents degrés", juste: true },
        { texte: "La plaie représente la lésion la plus fréquente", juste: false }
      ],
      explication: "Les contusions sont des traumatismes fermés par objet contondant, les lésions les plus fréquentes, classées en degrés ; la plaie n'est pas une contusion.",
      refs: ["C04"],
      illustration: "wounds"
    },
    {
      enonce: "La plaie contuse :",
      propositions: [
        { texte: "Présente une effraction des téguments", juste: true },
        { texte: "Associe les caractères d'une plaie et d'une contusion", juste: true },
        { texte: "Présente des bords nets et réguliers", juste: false },
        { texte: "Présente une infiltration hémorragique et un fond anfractueux", juste: true },
        { texte: "Peut avoir des formes irrégulières", juste: true }
      ],
      explication: "La plaie contuse associe effraction, contusion, bords irréguliers, infiltration hémorragique et fond anfractueux. Les bords nets caractérisent la plaie tranchante.",
      refs: ["C04"],
      illustration: "wounds"
    },
    {
      enonce: "La plaie d'entrée d'une blessure par projectile d'arme à feu présente :",
      propositions: [
        { texte: "Un orifice de pénétration", juste: true },
        { texte: "Une collerette d'essuyage", juste: true },
        { texte: "Une zone de tatouage", juste: false },
        { texte: "Une zone hémorragique", juste: true },
        { texte: "Un aspect étoilé", juste: false }
      ],
      explication: "L'orifice d'entrée comporte un orifice de pénétration, une collerette d'essuyage et une zone hémorragique. Le tatouage signe un tir à distance et l'aspect étoilé un tir à bout portant.",
      refs: ["C04"],
      illustration: "wounds"
    },
    {
      enonce: "Le diagnostic médico-légal des sévices envers les enfants évoque :",
      propositions: [
        { texte: "Un enfant sale, négligé, présentant une attitude craintive", juste: true },
        { texte: "Un retard staturo-pondéral ou psychomoteur", juste: true },
        { texte: "Un trouble du comportement de l'enfant", juste: true },
        { texte: "Des traces de violences multiples, variées et d'âges différents", juste: true },
        { texte: "Une concordance entre les constatations cliniques et les déclarations des parents", juste: false }
      ],
      explication: "L'abus se traduit souvent par une discordance entre les lésions et les explications des parents, des lésions d'âges différents, un retard et des troubles du comportement.",
      refs: ["C10"],
      illustration: "wounds"
    },
    {
      enonce: "Un cadavre présente des abrasions semi-lunaires sur le cou, une fracture de la grande corne hyoïdienne droite, des hémorragies et des lésions de défense aux avant-bras. Le diagnostic le plus probable est :",
      propositions: [
        { texte: "Pendaison suicidaire", juste: false },
        { texte: "Strangulation manuelle criminelle", juste: true },
        { texte: "Noyade accidentelle", juste: false },
        { texte: "Mort par crise d'épilepsie", juste: false },
        { texte: "Strangulation au lien", juste: false }
      ],
      explication: "Les abrasions semi-lunaires (ongles), la fracture hyoïdienne et les lésions de défense évoquent une strangulation manuelle criminelle.",
      refs: ["C06"],
      illustration: "asphyxia"
    },
    {
      enonce: "Le « champignon de mousse » observé dans la noyade :",
      propositions: [
        { texte: "Est spécifique de la noyade en eau douce", juste: false },
        { texte: "Apparaît immédiatement après la mort", juste: false },
        { texte: "Résulte d'un mélange d'air, d'eau et de protéines alvéolaires", juste: true },
        { texte: "Persiste durant la putréfaction avancée", juste: false },
        { texte: "Toutes les réponses sont justes", juste: false }
      ],
      explication: "Le champignon de mousse est un mélange d'air, d'eau et de protéines alvéolaires ; il n'est pas spécifique de l'eau douce et disparaît avec la putréfaction.",
      refs: ["C06"],
      illustration: "asphyxia"
    },
    {
      enonce: "Le certificat médical de constat de décès :",
      propositions: [
        { texte: "Comporte deux volets : un nominatif pour l'état civil et un anonyme pour la santé", juste: true },
        { texte: "Peut être établi par l'officier d'état civil en cas de mort naturelle", juste: false },
        { texte: "Doit comporter la cause médicale du décès dans son volet anonyme", juste: true },
        { texte: "Impose au médecin le respect du secret médical", juste: true },
        { texte: "Peut constituer un obstacle médico-légal à l'inhumation", juste: true }
      ],
      explication: "Le certificat est médical, à deux volets ; la cause figure dans le volet anonyme, le secret s'impose et un obstacle médico-légal peut être soulevé.",
      refs: ["C05", "C17"],
      illustration: "death"
    },
    {
      enonce: "Lors d'une faute médicale, la victime souhaite obtenir une réparation :",
      propositions: [
        { texte: "Les éléments constitutifs du délit sont au nombre de deux", juste: false },
        { texte: "La preuve doit être apportée par le malade et présentée au tribunal civil", juste: true },
        { texte: "La réparation efface la responsabilité pénale du médecin", juste: false },
        { texte: "Le conseil de l'ordre se substitue à l'indemnisation du malade", juste: false },
        { texte: "Toutes ces réponses sont fausses", juste: false }
      ],
      explication: "La réparation civile suppose la preuve par le demandeur (faute, dommage, lien) devant le tribunal civil ; elle n'efface pas la responsabilité pénale.",
      refs: ["C13"],
      illustration: "responsibility"
    },
    {
      enonce: "Lors de l'examen d'une victime d'agression sexuelle :",
      propositions: [
        { texte: "Il ne peut être effectué que sur réquisition des autorités judiciaires", juste: false },
        { texte: "Il ne peut être effectué que dans les 72 heures après l'agression", juste: false },
        { texte: "Réalisé sur réquisition, il peut se faire sans le consentement de la victime", juste: false },
        { texte: "L'examen génital chez la petite fille se fait en position de grenouille", juste: true },
        { texte: "Il comporte deux temps principaux : examen génital et examen anal", juste: true }
      ],
      explication: "L'examen peut être réalisé avec le consentement de la victime, au-delà de 72 heures ; chez la fillette, la position de grenouille est utilisée ; l'examen génital et anal sont les deux temps.",
      refs: ["C07"],
      illustration: "sexual"
    },
    {
      enonce: "S'agissant des prélèvements réalisés chez une victime d'agression sexuelle, lesquels sont à visée génétique ?",
      propositions: [
        { texte: "L'écouvillonnage buccal", juste: true },
        { texte: "Le prélèvement sanguin", juste: true },
        { texte: "Le prélèvement urinaire", juste: false },
        { texte: "L'écouvillonnage anal", juste: true },
        { texte: "L'écouvillonnage vaginal", juste: true }
      ],
      explication: "Les prélèvements buccal, sanguin, anal et vaginal peuvent servir à l'identification génétique ; l'urine n'est pas un prélèvement génétique.",
      refs: ["C07"],
      illustration: "sexual"
    }
  ]
});
