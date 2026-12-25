/* Planification et optimisation des réseaux (RT5, examen final). Source : cours Dr. M. Afif (2 parties), TD1, TD2, mini-projets. */
(() => {
  const M = (caption, content) => ({ type: "mermaid", caption, content });
  const S = "planification";

  StudyHub.registerSubject({
    id: S,
    term: "exam",
    hue: 200,
    lang: "fr",
    emoji: "📡",
    code: "RT5 · INSAT",
    title: "Planification et optimisation des réseaux",
    description: "Planifier un réseau cellulaire (GSM → 4G) : objectifs couverture/capacité, réutilisation de fréquences (motifs, D = √(3K)·R, C/I), capacité, bilan de liaison UL/DL, saut de fréquence (HSN, MAIO, motifs 1×1 / 1×3), matrices d'interférence, trafic et lois d'Erlang, dimensionnement des canaux GSM, BSC, MSC, liens SS7, outil Atoll.",
    studyPlan: [
      "Chapitre 1 : maîtrise les formules **K = i² + ij + j²**, **D = √(3K)·R**, **q = D/R**, **C/I ≈ q^γ / 6** et la capacité **n / (K·B)**. Refais le TD1.",
      "Chapitre 2 : sache remplir un tableau de **bilan de liaison** UL et DL (PIRE, champ équivalent E, Lp = PIRE − E) et en déduire le rayon. Refais le TD2.",
      "Chapitre 3 : saut de fréquence lent/rapide, bande de base vs synthétisé, **MA / HSN / MAIO**, motifs **1×1 vs 1×3**, matrice d'interférence et de contraintes.",
      "Chapitre 4 : **A = n·T/3600**, **Erlang B / C**, approximation de **Rigault N = A + k√A**, canaux TCH/SDCCH/AGCH/PCH, interfaces Abis/Ater/A, liens SS7.",
    ],
    chapters: [],
  });

  /* ───────────────────────── Chapitre 1 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "reutilisation",
    number: 1,
    title: "Planification cellulaire et réutilisation de fréquences",
    short: "Réutilisation",
    overview: "Objectifs de la planification (couverture, capacité, coût, QoS), processus global (modèles de trafic et de mobilité, itérations), puis le cœur du cours : **motifs de réutilisation**, distance de réutilisation, **C/I**, motifs irréguliers et combinés, **capacité** d'un système cellulaire.",
    bigPicture: "Avec une **bande limitée**, on couvre une grande région en découpant la bande en sous-bandes et en **réutilisant** chaque sous-bande dans des cellules assez **éloignées** (distance D). Plus le motif K est petit, plus on a de **capacité**, mais plus l'**interférence co-canal** (C/I) est forte. Toute la planification est un **compromis capacité / qualité / coût**.",
    bigPictureDiagram: M("Le compromis central de la réutilisation", `flowchart LR
  K["🔢 Taille du motif K"] -->|"K petit"| C1["📈 + de canaux par cellule<br/>(capacité ↑)"]
  K -->|"K petit"| I1["📉 D/R petit<br/>C/I ↓ (interférence ↑)"]
  K -->|"K grand"| C2["📉 capacité ↓"]
  K -->|"K grand"| I2["📈 C/I ↑ (qualité ↑)"]
  C1 & I1 & C2 & I2 --> O["⚖️ Choisir le plus petit K<br/>qui respecte le C/I minimal"]`),
    sections: [
      {
        title: "Objectifs de la planification",
        simple: "Planifier, c'est définir la **couverture** et la **capacité** d'un réseau en **minimisant le coût** de l'infrastructure tout en respectant la **QoS**. Un réseau mal planifié = mauvaise qualité d'appel, coupures, blocages, coûts supplémentaires.",
        diagram: M("Entrées et sorties de la planification", `flowchart LR
  E1["🗺️ Environnement<br/>géographie, propagation"] --> P(("⚙️ Planification"))
  E2["👥 Abonnés<br/>densité, comportement"] --> P
  E3["📶 Bande de fréquences"] --> P
  P --> S1["🗼 Plan des stations de base<br/>position, capacité, puissance"]
  P --> S2["🎚️ Plan de fréquences"]
  P --> S3["🏢 Plan du réseau fixe<br/>BSC, commutateurs"]
  P --> S4["🔗 Réseau de connexions"]`),
        table: {
          headers: ["Zone", "Objectif prioritaire", "Conséquence"],
          rows: [
            ["**Urbaine / suburbaine**", "**Capacité** en trafic", "Petites cellules, beaucoup d'abonnés"],
            ["**Rurale / faible densité**", "**Couverture** la plus complète", "Grandes cellules (rayon ~ dizaines de km)"],
          ],
        },
        points: [
          "Paramètres à ajuster en continu : **paging, handover, contrôle de puissance, gestion des ressources radio, mise à jour de localisation**.",
          "Les opérateurs GSM ajoutent des BS **chaque semaine** et re-planifient **chaque mois** : la planification est un **processus continu**.",
        ],
      },
      {
        title: "Processus global : trafic, mobilité, itérations",
        simple: "On prédit la **demande de trafic** (typologie des usagers, hot spots), on dimensionne les cellules avec un **modèle de trafic**, puis on valide avec un **modèle de mobilité** (transitions entre cellules). Comme la mobilité suppose les sites connus, il faut **plusieurs itérations**.",
        diagram: M("Boucle de planification", `flowchart LR
  T["📊 Prédiction du trafic<br/>groupes d'usagers, hot spots"] --> D["📐 Dimensionnement<br/>des cellules (modèle de trafic)"]
  D --> V["🚶 Validation<br/>modèle de mobilité<br/>(LU, handovers, BSC)"]
  V -->|"itérer jusqu'à l'optimum"| D
  V --> F["✅ Plan final<br/>simulations + mesures"]`),
        points: [
          "**Modèle de mobilité** : probabilité de transition entre cellules ci → cj et temps de transit ; sert à **regrouper les cellules** (BSC) et dimensionner le réseau fixe ; donne le volume de **mises à jour de localisation** et de **handovers**.",
          "Outils : modèles de trafic/mobilité/propagation, chaînes de mesures, logiciels d'ingénierie cellulaire, **simulation et mesures** pour valider.",
        ],
      },
      {
        title: "Motif (cluster) et distance de réutilisation",
        simple: "La bande est partagée en **sous-bandes** ; chacune est allouée à une BS et **réutilisée** dans ses **co-cellules** situées à la distance **D**. Un **motif (cluster)** = le groupe de K cellules qui utilise **toute** la bande.",
        diagram: M("Formules de la géométrie hexagonale", `flowchart TB
  IJ["📍 Se déplacer de i cellules,<br/>tourner de 60°, puis j cellules"] --> K["🔢 K = i² + i·j + j²"]
  K --> D["📏 D = √(3K) · R"]
  D --> Q["⚖️ q = D / R = √(3K)"]
  U["Unité de distance : U = √3 · R<br/>(distance entre centres voisins)"] -.-> D`),
        table: {
          headers: ["(i, j)", "K", "q = D/R"],
          rows: [
            ["(1, 0)", "1", "1,73"],
            ["(1, 1)", "3", "3"],
            ["(2, 0)", "4", "3,46"],
            ["(2, 1)", "**7**", "4,58"],
            ["(3, 0)", "9", "5,2"],
            ["(2, 2)", "12", "6"],
            ["(3, 1)", "13", "6,24"],
            ["(4, 1)", "21", "7,94"],
          ],
        },
        points: [
          "Valeurs possibles de K : 1, 3, 4, 7, 9, 12, 13, 16, 19, 21… En pratique : **3, 4, 7, 12, 21, 27**.",
          "**Sectorisation** : un site avec 3 antennes sectorielles couvre 3 cellules → moins de sites à installer. Notation **sites/cellules** : 3/9 (3 BS × 3 secteurs), 4/12, 7/21.",
          "Allocation **fixe** (canaux d'un site figés) vs **dynamique** (charge et C/I fluctuent → saut de fréquence).",
        ],
        examTip: "TD : organisation **4/12** → 4 sites, 3 cellules/site, 12 cellules/motif. Avec 15 canaux/cellule : **45 canaux/site**, **180 canaux/motif**. Avec R = 500 m : D = √(3·12)·0,5 = **3 km**.",
      },
      {
        title: "Motifs irréguliers et combinés",
        simple: "Le **motif de Stockholm** est irrégulier (antennes directives) : on couvre d'abord le **centre-ville**, puis on ajoute des **couronnes** de cellules. Le **Reuse Partitioning** combine **deux tailles de motif** dans une même cellule, découpée en sous-cellules **concentriques**.",
        diagram: M("Reuse Partitioning : deux motifs superposés", `flowchart TB
  BS(("🗼 BS au centre"))
  BS --> IN["🎯 Sous-cellule intérieure<br/>mobiles proches, signal fort<br/>puissance faible → motif K = 4"]
  BS --> OUT["🌐 Sous-cellule extérieure<br/>mobiles éloignés, outdoor<br/>motif classique K = 7"]
  IN -.->|"passage de zone =<br/>handover intra-cellulaire"| OUT`),
        points: [
          "Les zones **intérieures** demandent moins de puissance pour le même C/I → **distance de réutilisation plus faible** → **meilleure efficacité spectrale**.",
          "Les cellules centrales servent aussi l'**indoor** ; les grandes cellules servent l'**outdoor**. Très utilisé en **urbain dense** GSM.",
        ],
      },
      {
        title: "Interférence co-canal : relation C/I et D/R",
        simple: "Le rayon R dépend des **puissances**. Pour réduire D, on baisse les puissances en gardant C/I constant. Le rapport **q = D/R** (facteur de réduction d'interférence) indique la **qualité** (q grand → peu d'interférence) et la **capacité**.",
        diagram: M("Calcul du C/I (1re couronne, 6 interférents)", `flowchart LR
  C["📶 C ∝ R^-γ"] --> F["C/I = R^-γ / Σ D^-γ<br/>≈ q^γ / K₁"]
  I["📡 I = Σ des K₁ = 6<br/>co-cellules, ∝ D^-γ"] --> F
  F --> EX["Exemple K = 7, γ = 4 :<br/>q = 4,58 → q⁴ = 441<br/>C/I = 441/6 = 73,5 ≈ 18,7 dB"]`),
        table: {
          headers: ["C/I minimal du système", "Motif possible"],
          rows: [
            ["**18 dB** (FDMA analogique, moyenne)", "K = 7 et plus"],
            ["**9 dB** (GSM)", "K = 7 ou 9 (moins avec techniques avancées)"],
            ["**3 dB**", "K = 3 ou 4"],
          ],
        },
        points: [
          "But : fonctionner au **C/I le plus faible possible** pour réduire D et K.",
          "Techniques qui baissent le seuil : **transmission discontinue (DTX)**, **saut de fréquence lent**, **codage**, **contrôle de puissance**.",
          "Lien avec le son : S/N = 0,9·C/I + 10 dB (12 ≤ C/I ≤ 35 dB, sans fading) ; avec fading de Rayleigh (marges 10 à 15 dB) : S/N = C/I − 9 dB.",
          "**ACIPR** (protection canal adjacent, C/A) : en général A doit être **9 dB sous C**.",
        ],
        examTip: "Si on tient compte de la **2e couronne** (TD1 ex. 3, i = 2, j = 1), ajoute 6 interférents à environ **2D** : C/I = 1 / [6·q^-γ + 6·(2q)^-γ].",
      },
      {
        title: "Capacité d'un système cellulaire",
        simple: "La **capacité intrinsèque** compte les canaux par cellule et par MHz : **Cint = n / (K·B)**. Plus précisément, en Erlang par Hz et par km² : **n·η / (K·B·π·R²)**.",
        diagram: M("Capacité intrinsèque GSM", `flowchart LR
  N["n = 8 canaux (IT) / porteuse"] --> C["Cint = n / (K·B)<br/>= 8 / (9 × 0,4)<br/>≈ 2,2 canaux / cellule / MHz"]
  B["B = 2 × 200 kHz = 0,4 MHz duplex"] --> C
  K["K = 9"] --> C`),
        points: [
          "**η** = rendement = canaux de trafic / (trafic + signalisation).",
          "Diviser par **π·R²** ramène la capacité à la **surface** : petites cellules = plus de capacité au km².",
        ],
      },
    ],
    cheatsheet: [
      { term: "Planifier", def: "Définir couverture + capacité au moindre coût, sous contraintes de QoS." },
      { term: "Urbain / rural", def: "Urbain : capacité. Rural : couverture." },
      { term: "Motif K", def: "Nombre de cellules utilisant toute la bande ; K = i² + ij + j²." },
      { term: "D", def: "Distance de réutilisation : D = √(3K)·R." },
      { term: "q = D/R", def: "Facteur de réduction d'interférence = √(3K)." },
      { term: "C/I", def: "≈ q^γ / 6 (1re couronne) ; K = 7, γ = 4 → 18,7 dB." },
      { term: "Seuils", def: "FDMA 18 dB ; GSM 9 dB (K 7 ou 9) ; 3 dB → K 3 ou 4." },
      { term: "Sectorisation", def: "3/9, 4/12, 7/21 = sites / cellules du motif." },
      { term: "Reuse partitioning", def: "Sous-cellules concentriques avec 2 motifs (ex. 4 au centre, 7 en périphérie)." },
      { term: "Cint", def: "n/(K·B) ; GSM : 8/(9×0,4) ≈ 2,2 canaux/cellule/MHz." },
      { term: "ACIPR", def: "Protection canal adjacent : A ≈ 9 dB sous C." },
    ],
    mnemonics: [
      "« **I-J-K** » : K = i² + i·j + j², puis « **D = racine de 3K fois R** ».",
      "Motif **petit** = **capacité** ↑ mais **C/I** ↓ : on cherche le plus petit K qui passe le seuil.",
    ],
    flashcards: [
      { q: "Que doit produire la planification ?", a: "Un plan de **stations de base** (position, capacité, puissance), un **plan de fréquences**, un plan du **réseau fixe** (BSC, commutateurs) et le **réseau de connexions**." },
      { q: "Objectif en zone urbaine vs rurale ?", a: "Urbaine : **capacité** de trafic. Rurale : **couverture** maximale avec le minimum de BS." },
      { q: "Formule de K ?", a: "**K = i² + i·j + j²** (i, j entiers)." },
      { q: "Formule de la distance de réutilisation ?", a: "**D = √(3K) · R**." },
      { q: "Que vaut U, l'unité de distance ?", a: "**U = √3 · R** (distance entre centres de deux hexagones voisins)." },
      { q: "C/I pour K = 7 et γ = 4 ?", a: "q = √21 ≈ 4,58 ; C/I ≈ q⁴/6 = 441/6 ≈ 73,5 → **≈ 18,7 dB**." },
      { q: "Quel motif pour un C/I minimal de 9 dB (GSM) ?", a: "Un motif de **7 ou 9** cellules." },
      { q: "Qu'est-ce que le motif de Stockholm ?", a: "Un motif **irrégulier** (antennes directives) pour une couverture **progressive** : centre-ville puis couronnes." },
      { q: "Principe du Reuse Partitioning ?", a: "Cellule divisée en sous-cellules **concentriques** ; zone intérieure à petit motif (ex. 4), zone extérieure à motif classique (ex. 7) → meilleure efficacité spectrale." },
      { q: "Capacité intrinsèque GSM ?", a: "Cint = n/(K·B) = 8/(9 × 0,4) ≈ **2,2 canaux/cellule/MHz duplex**." },
      { q: "Organisation 4/12 ?", a: "**4 sites**, **3 cellules par site**, **12 cellules par motif**." },
    ],
    quiz: [
      { q: "Pour i = 2, j = 1, K vaut :", options: ["5", "7", "9", "4"], answer: 1, explain: "4 + 2 + 1 = 7." },
      { q: "Avec K = 12 et R = 1 km, D vaut :", options: ["3 km", "6 km", "12 km", "4,6 km"], answer: 1, explain: "√36 × 1 = 6 km." },
      { q: "Si on diminue K, alors :", options: ["Le C/I augmente", "La capacité diminue", "La capacité augmente et le C/I diminue", "Rien ne change"], answer: 2, explain: "Compromis capacité / interférence." },
      { q: "En zone rurale, la contrainte principale est :", options: ["La capacité", "La couverture", "Le C/I", "Le blocage"], answer: 1, explain: "Couvrir le maximum avec le minimum de BS." },
      { q: "Combien d'interférents co-canal dans la 1re couronne ?", options: ["3", "4", "6", "12"], answer: 2, explain: "6 co-cellules." },
      { type: "tf", q: "Un q = D/R élevé indique un faible niveau d'interférence potentiel.", answer: true, explain: "Les co-cellules sont plus loin." },
      { q: "La valeur K = 5 est-elle possible ?", options: ["Oui", "Non : K doit s'écrire i² + ij + j²", "Oui en sectorisé", "Seulement en 4G"], answer: 1, explain: "Aucun couple (i, j) entier ne donne 5." },
      { q: "Le seuil d'ACIPR typique est :", options: ["A 3 dB sous C", "A 9 dB sous C", "A 18 dB sous C", "A = C"], answer: 1, explain: "Mesures subjectives : A doit être ~9 dB sous C." },
      { q: "Dans le Reuse Partitioning, le passage d'une sous-cellule à l'autre provoque :", options: ["Un handover inter-MSC", "Un handover intra-cellulaire", "Une mise à jour de localisation", "Rien"], answer: 1, explain: "Changement de canal dans la même cellule." },
    ],
    written: [
      { q: "Démontrez que D = √(3K)·R avec K = i² + ij + j² (TD1, ex. 1).", answer: "Distance entre centres voisins : **U = √3·R** (deux apothèmes √3R/2). On rejoint la co-cellule en parcourant i cellules, en tournant de 60°, puis j cellules. Par la loi des cosinus (angle de 120° entre les deux vecteurs) : D² = (iU)² + (jU)² − 2(iU)(jU)cos120° = U²(i² + j² + ij). Donc D² = 3R²(i² + ij + j²). La surface d'un cluster est celle d'un hexagone de « rayon » D/√3 : S = (√3/2)·D², et K = S_cluster / S_cellule = D²/(3R²) = **i² + ij + j²**. D'où **D = √(3K)·R**." },
      { q: "Organisation 4/12 : schématisez, donnez BTS, sites, canaux, D (R = 500 m) et discutez la capacité.", answer: "4/12 : **4 sites** tri-sectoriels, **12 cellules** par motif (groupes A1-A3, B1-B3, C1-C3, D1-D3), chaque cellule n'étant adjacente qu'à des groupes différents. **12 BTS** (une par cellule/secteur), **3 cellules par site**. Avec 15 canaux/cellule : **45 canaux par site**, **180 par motif**. D = √(3·12)·0,5 = **3 km**. Capacité intrinsèque : n/(K·B) ; avec η = 73 %, la capacité en Erl/Hz/km² vaut n·η/(K·B·π·R²) : plus R est petit, plus la capacité surfacique est grande." },
      { q: "Calculez le C/I pour K = 7 (i = 2, j = 1), γ = 4, avec 1re puis 1re + 2e couronnes.", answer: "q = √21 ≈ 4,58. **1re couronne** : C/I = q⁴/6 = 441/6 ≈ 73,5 → **18,7 dB**. **2e couronne** (6 interférents supplémentaires à ≈ 2D) : I/C = 6q⁻⁴ + 6(2q)⁻⁴ = 6/441 + 6/7056 ≈ 0,01361 + 0,00085 = 0,01446 → C/I ≈ 69,2 → **18,4 dB**. La 2e couronne ne coûte que ~0,3 dB : la 1re couronne domine." },
    ],
  });

  /* ───────────────────────── Chapitre 2 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "bilan",
    number: 2,
    title: "Bilan de liaison (Link Budget)",
    short: "Bilan de liaison",
    overview: "Pourquoi équilibrer montant (UL) et descendant (DL), les paramètres, les formules de puissance reçue, la **PIRE**, le **champ équivalent**, les marges (fading rapide, shadowing), l'exemple GSM complet et le calcul du rayon de cellule.",
    bigPicture: "La frontière d'une cellule = là où le mobile **le plus faible** communique encore **dans les deux sens**. On ajuste les paramètres pour que la perte de propagation tolérable **Lp** soit à peu près la **même en UL et en DL** (écart < 10 dB, idéalement 3 à 5 dB). Ensuite **Lp max → rayon R** grâce au modèle de propagation.",
    bigPictureDiagram: M("La chaîne d'un bilan de liaison", `flowchart LR
  TX["📤 Émetteur<br/>Pe"] -->|"− pertes câble/couplage<br/>+ gain antenne"| PIRE["📡 PIRE"]
  PIRE -->|"− Lp (propagation)"| RX["📥 Récepteur<br/>+ gains − pertes"]
  RX --> SENS{"Pr ≥ sensibilité<br/>+ marges ?"}
  SENS -->|"Lp max"| R["📏 Rayon de cellule<br/>via L = A + B·log R"]`),
    sections: [
      {
        title: "Pourquoi équilibrer UL et DL",
        simple: "Le mobile émet moins fort que la BTS (2 W en ville, 8 W en rural). Si le DL porte plus loin que l'UL, le mobile **entend** la BTS mais **n'est pas entendu** : appels ratés. Une liaison **équilibrée** fonctionne symétriquement en tout point.",
        diagram: M("Liaison déséquilibrée", `flowchart LR
  BTS["🗼 BTS 20 W"] -->|"DL : portée 3 km"| MS["📱 Mobile à 2,5 km"]
  MS -.->|"UL : portée 2 km ❌"| BTS
  X["⚠️ Le mobile capte la BTS<br/>mais ne peut pas répondre"] -.-> MS`),
        points: [
          "Puissance reçue ≥ **sensibilité** ; puissance émise ≤ min(puissance max autorisée, puissance nominale).",
          "En pratique : écart UL/DL **< 10 dB** ; **3 à 5 dB** = satisfaisant.",
        ],
      },
      {
        title: "Paramètres et formules",
        simple: "Deux équations de puissance reçue, une par sens. En isolant Lp dans chacune et en les égalant, on obtient la formule d'équilibre.",
        diagram: M("Les deux sens", `flowchart TB
  DL["⬇️ DL : PrMS = PeBTS − LcBTS − LfBTS + GaBTS − Lp + GMS − LfMS"]
  UL["⬆️ UL : PrBTS = PeMS − LfMS + GMS − Lp + GdBTS + GaBTS − LfBTS"]
  DL --> EQ["⚖️ Équilibre :<br/>PeBTS = PrMS + PeMS + GdBTS + LcBTS − PrBTS"]
  UL --> EQ`),
        table: {
          headers: ["Symbole", "Signification"],
          rows: [
            ["Pe / Pr", "Puissance émise / reçue (dBm)"],
            ["LfMS, LfBTS", "Pertes de câble d'alimentation (feeder)"],
            ["LcBTS", "Pertes du **combineur** (couplage de plusieurs TRX sur une antenne)"],
            ["GMS, GaBTS", "Gains d'antenne (dBi)"],
            ["GdBTS", "Gain de **diversité** (2e antenne de réception à la BTS, UL seulement)"],
            ["Lp", "Perte de propagation MS ↔ BTS"],
          ],
        },
        examTip: "Le **combineur** (LcBTS) ne pénalise que le **DL** (émission BTS) ; la **diversité** (GdBTS) n'aide que l'**UL** (réception BTS).",
      },
      {
        title: "PIRE, marges et sensibilité",
        simple: "La **PIRE** (EIRP) = puissance qu'il faudrait à une antenne **isotrope** pour produire le même champ : **PIRE = Pe − pertes + gain**. La perte Lp tolérable intègre l'affaiblissement de distance et deux **marges**.",
        diagram: M("Ce que contient Lp", `flowchart LR
  LP(("Lp")) --> A["📏 Aff<br/>affaiblissement<br/>en fonction de la distance"]
  LP --> F["🌀 Mfad<br/>fading rapide<br/>loi de Rayleigh"]
  LP --> SH["🏢 Mshad<br/>masquage (shadowing)<br/>loi log-normale"]
  SH -.-> P["dépend de γ, σ<br/>et de la disponibilité visée<br/>(ex. 95 %)"]`),
        points: [
          "Condition de communication : **PrMS ≥ Sens_seuil + Mfad + Mshad**.",
          "Mfad : différence, à BER = 10⁻³, entre canal gaussien et canal de Rayleigh sur la courbe BER(Eb/N0).",
          "Exemples : GSM **Sens + Mfad = −104 dBm** ; DECT **Sens = −86 dBm**.",
          "**dB** = unité relative (gain) ; **dBm** = unité absolue (réf. 1 mW) ; **P(dBW) = P(dBm) − 30**.",
        ],
      },
      {
        title: "Exemple GSM complet (UL et DL)",
        simple: "BTS 20 W (**43 dBm**), mobile 8 W (**39 dBm**), couplage 4 dB. On calcule **E** (le champ minimal équivalent côté récepteur) puis **Lp = PIRE − E** dans chaque sens.",
        table: {
          headers: ["", "⬆️ UL (MS 8 W → BTS)", "⬇️ DL (BTS → MS 8 W)"],
          rows: [
            ["Puissance émise", "39 dBm", "43 dBm"],
            ["Pertes émetteur", "2 (câbles MS)", "4 (couplage) + 3 (câble)"],
            ["Gain antenne émission", "+2", "+8"],
            ["**PIRE**", "**39 dBm**", "**44 dBm**"],
            ["Sensibilité récepteur", "−104", "−104"],
            ["Pertes câble récepteur", "3", "2"],
            ["Gain antenne réception", "8", "2"],
            ["Gain de diversité", "5", "–"],
            ["Marge de masquage", "7", "7"],
            ["**E** = Sens + marge + pertes − gains", "−104 + 7 + 3 − 8 − 5 = **−107**", "−104 + 7 + 2 − 2 = **−97**"],
            ["**Lp = PIRE − E**", "**146 dB**", "**141 dB**"],
          ],
        },
        diagram: M("Verdict", `flowchart LR
  U["UL : Lp = 146 dB"] --> D{"Écart = 5 dB<br/>≤ 5 dB ?"}
  L["DL : Lp = 141 dB"] --> D
  D -->|"oui"| OK["✅ Équilibre satisfaisant<br/>(le lien limitant est le DL, 141 dB)"]`),
        points: [
          "La marge de 7 dB permet de passer d'un taux de couverture de **70 % à 90 %** pour le portable.",
          "La **diversité** (2e antenne à la BTS) améliore la sensibilité UL de **5 dB**.",
        ],
        examTip: "Le rayon se calcule avec le **plus petit** Lp des deux sens (le lien limitant).",
      },
      {
        title: "Du Lp au rayon de cellule",
        simple: "Un modèle de propagation donne la perte en fonction de la distance, par exemple **L = 137 + 35,2·log₁₀(R)** (R en km). On inverse : **R = 10^((Lp − 137)/35,2)**.",
        diagram: M("Exemple de calcul", `flowchart LR
  A["Lp limitant = 141 dB"] --> B["log R = (141 − 137) / 35,2<br/>= 0,114"] --> C["R = 10^0,114<br/>≈ 1,3 km"]
  A2["Lp = 146 dB"] --> B2["log R = 9 / 35,2 = 0,256"] --> C2["R ≈ 1,8 km"]`),
        points: [
          "Puis : nombre de sites = **surface totale / surface couverte par un site** (selon antenne omni, tri- ou hexa-sectorielle).",
        ],
      },
    ],
    cheatsheet: [
      { term: "Frontière de cellule", def: "Points où le mobile le plus faible communique dans les 2 sens." },
      { term: "Équilibre", def: "Écart Lp UL/DL < 10 dB ; 3–5 dB satisfaisant." },
      { term: "PIRE", def: "Pe − pertes (câble, couplage) + gain d'antenne." },
      { term: "E (champ équivalent)", def: "Sensibilité + marges + pertes réception − gains réception (dont diversité)." },
      { term: "Lp", def: "PIRE − E ; contient Aff + Mfad (Rayleigh) + Mshad (log-normal)." },
      { term: "Condition", def: "Pr ≥ Sens + Mfad + Mshad." },
      { term: "GSM exemple", def: "UL 146 dB, DL 141 dB → écart 5 dB OK." },
      { term: "Rayon", def: "R = 10^((Lp − A)/B) pour L = A + B·log R." },
      { term: "dBm ↔ dBW", def: "P(dBW) = P(dBm) − 30 ; 20 W = 43 dBm, 8 W = 39 dBm, 2 W = 33 dBm." },
    ],
    flashcards: [
      { q: "Pourquoi équilibrer le bilan UL/DL ?", a: "Pour que la communication ait la **même qualité dans les deux sens** jusqu'à la frontière de cellule, et pour **limiter l'interférence** sur les autres cellules." },
      { q: "Écart UL/DL acceptable ?", a: "**< 10 dB** ; **3 à 5 dB** = satisfaisant." },
      { q: "Formule de la PIRE (BTS) ?", a: "**PIRE = PeBTS − LcBTS − LfBTS + GaBTS**." },
      { q: "Les 3 composantes de Lp ?", a: "**Aff** (distance), **Mfad** (fading rapide, Rayleigh), **Mshad** (masquage, log-normal)." },
      { q: "Condition de communication ?", a: "**PrMS ≥ Sens_seuil + Mfad + Mshad**." },
      { q: "Combien valent 20 W, 8 W, 2 W en dBm ?", a: "**43 dBm, 39 dBm, 33 dBm**." },
      { q: "Résultat de l'exemple GSM ?", a: "UL **146 dB**, DL **141 dB**, écart **5 dB** → équilibre satisfaisant." },
      { q: "Rôle de la diversité de réception ?", a: "Une 2e antenne à la BTS améliore la sensibilité **UL** d'environ **5 dB**." },
      { q: "Rayon pour Lp = 141 dB avec L = 137 + 35,2 log R ?", a: "log R = 4/35,2 ≈ 0,114 → **R ≈ 1,3 km**." },
    ],
    quiz: [
      { q: "Le gain de diversité intervient dans le sens :", options: ["DL", "UL", "Les deux", "Aucun"], answer: 1, explain: "C'est un gain de réception à la BTS." },
      { q: "Les pertes de couplage (combineur) pénalisent :", options: ["L'UL", "Le DL", "Les deux", "Aucun"], answer: 1, explain: "Plusieurs TRX combinés à l'émission BTS." },
      { q: "Une BTS de 20 W émet :", options: ["13 dBm", "33 dBm", "43 dBm", "53 dBm"], answer: 2, explain: "10·log(20000 mW) ≈ 43 dBm." },
      { q: "Le shadowing suit une loi :", options: ["De Rayleigh", "Log-normale", "De Poisson", "Exponentielle"], answer: 1, explain: "Mshad : log-normale ; Mfad : Rayleigh." },
      { q: "UL Lp = 150 dB, DL Lp = 138 dB : la liaison est :", options: ["Bien équilibrée", "Déséquilibrée (12 dB)", "Équilibrée car < 15 dB", "Impossible à dire"], answer: 1, explain: "Écart > 10 dB." },
      { type: "tf", q: "On peut convertir directement des dB en dBm.", answer: false, explain: "dB est relatif, dBm absolu (référence 1 mW)." },
      { q: "Pour calculer le rayon, on utilise :", options: ["Le plus grand Lp", "Le plus petit Lp (lien limitant)", "La moyenne", "Le Lp UL toujours"], answer: 1, explain: "Le lien le plus faible limite la cellule." },
    ],
    written: [
      { q: "TD2 ex. 1 : remplissez le bilan UL et DL pour le mobile portatif 2 W (sensibilité MS −102 dBm, câble MS 0 dB, gain MS −3 dB, marge 5 dB). Concluez.", answer: "**UL** : PeMS = 33 dBm ; PIRE = 33 − 0 + (−3) = **30 dBm**. E = −104 + 5 + 3 − 8 − 5 = **−109 dBm**. Lp = 30 − (−109) = **139 dB**. **DL** : PIRE BTS = 43 − 4 − 3 + 8 = **44 dBm**. E = −102 + 5 + 0 − (−3) = **−94 dBm**. Lp = 44 − (−94) = **138 dB**. Écart **1 dB** → liaison très bien équilibrée pour le portatif (alors que le portable 8 W donnait 146/141, écart 5 dB). Le lien limitant est le DL (138 dB)." },
      { q: "TD2 ex. 2 (cas 1) : BTS 39 dBm, feeder 3 dB, antenne 14 dBi, diversité 5 dB, sensibilité BTS −104 dBm ; MS PIRE 33 dBm, sensibilité MS −103 dBm. La liaison est-elle équilibrée ? Quel rayon avec L = 137 + 35,2 log R ?", answer: "**DL** : PIRE BTS = 39 − 3 + 14 = 50 dBm ; Lp_DL = 50 − (−103) = **153 dB** (en supposant gain et pertes MS inclus dans sa sensibilité). **UL** : Lp_UL = PIRE MS − (Sens BTS − GaBTS − GdBTS + Lf) = 33 − (−104 − 14 − 5 + 3) = 33 + 120 = **153 dB**. Écart **0 dB** → liaison **équilibrée**. Rayon : log R = (153 − 137)/35,2 = 0,4545 → **R ≈ 2,85 km**. (Cas 2, PIRE MS 30 dBm : Lp_UL = 150 dB, écart 3 dB, toujours acceptable ; R limité par 150 dB → log R = 0,369 → R ≈ 2,34 km.)" },
    ],
  });

  /* ───────────────────────── Chapitre 3 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "saut",
    number: 3,
    title: "Saut de fréquence et allocation des fréquences",
    short: "Saut & allocation",
    overview: "Le saut de fréquence (lent/rapide, cyclique/aléatoire, bande de base/synthétisé), ses paramètres GSM (**MA, HSN, MAIO**), les motifs **1×1 et 1×3**, la charge fréquentielle, les gains ; puis l'allocation des fréquences avec les **matrices d'interférence, de contraintes et d'affectation** et les algorithmes d'optimisation.",
    bigPicture: "Au lieu de laisser une communication sur une seule fréquence (et subir **son** fading et **ses** brouilleurs), on la fait **sauter** de fréquence à chaque burst : on gagne une **diversité de fréquence** (contre le fading) et une **diversité de brouilleurs** (l'interférence est moyennée). Ensuite il faut **affecter** les fréquences aux cellules en respectant des contraintes de séparation.",
    bigPictureDiagram: M("Deux gains du saut de fréquence", `flowchart LR
  FH["🔀 Saut de fréquence"] --> DF["🌀 Diversité de fréquence<br/>un burst perdu par fading<br/>est reconstruit par le codage"]
  FH --> DB["📡 Diversité de brouilleurs<br/>interférence moyennée<br/>sur toutes les porteuses"]
  DF & DB --> Q["✅ QoS ↑, drop call −20 %,<br/>+1 à 2 dB en indoor"]`),
    sections: [
      {
        title: "Lent ou rapide, cyclique ou aléatoire",
        simple: "**Lent** (SFH) : on saute **une fois par burst** (ms) ; en GSM, **217 sauts/s**. **Rapide** (FFH) : plusieurs sauts **par symbole/burst** (µs), utilisé en étalement de spectre (CDMA). **Cyclique** : liste fixe parcourue en boucle. **Aléatoire** : fréquence pseudo-aléatoire → vraie diversité d'interférence.",
        diagram: M("Classification", `flowchart TB
  FH(("🔀 Saut")) --> V["⏱️ Vitesse"]
  FH --> L["🎲 Loi"]
  FH --> I["🔧 Implémentation"]
  V --> V1["Lent : 1 saut/burst<br/>GSM 217 sauts/s"]
  V --> V2["Rapide : plusieurs/symbole<br/>CDMA"]
  L --> L1["Cyclique (HSN = 0)"]
  L --> L2["Pseudo-aléatoire (HSN 1..63)"]
  I --> I1["Bande de base"]
  I --> I2["Synthétisé"]`),
        points: [
          "Inconvénient : il faut **beaucoup de fréquences** (au moins **4** pour un gain appréciable).",
          "Plus efficace si les séquences sont **pseudo-aléatoires et décorrélées**.",
        ],
      },
      {
        title: "Bande de base vs synthétisé",
        simple: "En **bande de base**, les TRX restent fixes et c'est la **communication** qui passe d'un TRX à l'autre. En **synthétisé**, la communication reste sur le **même TRX/timeslot** et c'est le **TRX** qui change de fréquence grâce à un synthétiseur.",
        table: {
          headers: ["", "Bande de base", "Synthétisé"],
          rows: [
            ["Qui saute ?", "La communication (change de TRX)", "Le TRX (synthétiseur)"],
            ["Nb de fréquences", "= nombre de TRX (max 10, gain faible au-delà de 6–8)", "≥ nombre de TRX (≈ 8 pour bonne diversité)"],
            ["BCCH", "IT0 du TRX 1 ne saute jamais", "Le TRX BCCH ne saute pas (IT0 fixe)"],
          ],
        },
        diagram: M("Le BCCH ne saute jamais", `flowchart LR
  B["📢 TRX 1, IT0 = BCCH"] -->|"fréquence fixe :<br/>les mobiles doivent la trouver<br/>et la mesurer"| X["🚫 pas de saut"]`),
      },
      {
        title: "Paramètres GSM : MA, HSN, MAIO",
        simple: "**MA / MALIST** = liste des fréquences de saut (max 64). **HSN** = la **loi** de saut (0 = cyclique, 1–63 = pseudo-aléatoire, collision 1/N). **MAIO** = **décalage** de départ dans la liste, **un par TRX**, pour que deux TRX de même HSN ne tombent jamais sur la même fréquence.",
        diagram: M("Comment une fréquence est choisie", `flowchart LR
  FN["🕒 N° de trame"] --> G["⚙️ Générateur"]
  HSN["🎲 HSN<br/>loi de saut"] --> G
  G --> IDX["indice"]
  MAIO["↔️ MAIO<br/>décalage par TRX"] --> SUM["(indice + MAIO) mod N"]
  IDX --> SUM --> F["📶 MALIST[...] = fréquence"]`),
        table: {
          headers: ["Exemple du cours", "Séquence"],
          rows: [
            ["MALIST", "838, 841, 844, …, 883 (16 fréquences), HSN = 15"],
            ["TRX 1 (MAIO = 0)", "841, 838, 841, 844, 844, 850, 862, 847…"],
            ["TRX 2 (MAIO = 2)", "847, 844, 847, 850, 850, 856, 868, 853…"],
          ],
        },
        points: [
          "En général **un HSN par site** ; HSN = 0 évité (plus de collisions).",
          "MAIO ∈ [0, N−1] ; il garantit la **séparation des canaux dans une même cellule**.",
        ],
        examTip: "HSN = **quelle** danse ; MAIO = **où** chaque danseur commence. Même HSN + MAIO différents = jamais de collision dans le site.",
      },
      {
        title: "Motifs 1×1 et 1×3",
        simple: "**1×1** : la **même MALIST** partout, même HSN dans le site, **MAIO différents** par secteur (synchronisation du site nécessaire). **1×3** : **3 MALIST** différentes (une par orientation de secteur), répétées sur tous les sites, avec **HSN différents** pour limiter les brouillages adjacents.",
        diagram: M("Choisir entre 1×1 et 1×3", `flowchart TB
  Q{"Grille de sites<br/>régulière ?"} -->|"oui"| T["1×3 recommandé"]
  Q -->|"non"| O["1×1 recommandé"]
  O --> L{"Trafic ↑, 7–8 TRX ?"}
  L -->|"oui : MALIST limitée à 63"| T`),
        points: [
          "**Charge fréquentielle** : oriente le choix 1×1 / 1×3, donne la **probabilité de collision** ; dépend du taux d'occupation à l'heure de pointe (Erlang, blocage).",
          "Gains : QoS ↑, **+50 % de HO sur qualité** (au lieu de HO sur niveau/PBGT), **drop call −20 %**, **+1 à 2 dB** en indoor (fading de Rayleigh pour piétons).",
        ],
      },
      {
        title: "Matrices d'interférence, de contraintes et d'affectation",
        simple: "Un outil de planification calcule, pour chaque couple de cellules (i, j), l'**histogramme de Ci/Iij**. On en déduit la **matrice de recouvrement** (surface où C/I est insuffisant), puis la **matrice de contraintes** αij (séparation minimale en porteuses), puis on cherche une **matrice d'affectation** B (bij = 1 si la cellule i utilise la porteuse j) qui respecte le plus de contraintes.",
        diagram: M("De la carte aux fréquences", `flowchart LR
  IN["🗺️ Cartes, modèles de propagation,<br/>sites"] --> H["📊 Histogrammes Ci/Iij<br/>(taux de couverture 95 %)"]
  H --> R["🟧 Matrice de recouvrement"]
  R --> C["🔢 Matrice de contraintes αij"]
  C --> OPT["🧠 Optimisation combinatoire"]
  OPT --> B["✅ Matrice d'affectation B"]`),
        table: {
          headers: ["αij", "Règle (exemple du cours)"],
          rows: [
            ["**0**", "≥ 95 % de l'histogramme a Ci/Iij > 5 dB : même porteuse possible"],
            ["**1**", "≥ 5 % ont Ci/Iij ≤ 5 dB : séparer d'au moins 1 porteuse"],
            ["**2**", "≥ 5 % ont Ci/Iij ≤ 5 − 18 dB (protection canal adjacent) : séparer de 2"],
          ],
        },
        points: [
          "Séparations usuelles : **co-station 3**, **co-site 2**, sites voisins avec > 10 % des HO : **2**, autres voisins : **1**.",
          "Algorithmes : **constructifs** (gloutons), **recherche locale** (descente, recuit simulé), **évolutifs** (génétiques, colonies de fourmis).",
        ],
      },
    ],
    cheatsheet: [
      { term: "SFH / FFH", def: "Lent : 1 saut/burst (GSM 217/s) ; rapide : plusieurs par symbole (CDMA)." },
      { term: "2 gains", def: "Diversité de fréquence (fading) + diversité de brouilleurs (interférence)." },
      { term: "Bande de base", def: "TRX fixes, la communication change de TRX ; nb fréq = nb TRX." },
      { term: "Synthétisé", def: "Le TRX change de fréquence ; nb fréq ≥ nb TRX." },
      { term: "BCCH", def: "Ne saute jamais (IT0 du TRX 1)." },
      { term: "MA/MALIST", def: "Liste des fréquences de saut (≤ 64)." },
      { term: "HSN", def: "Loi de saut : 0 cyclique, 1–63 pseudo-aléatoire." },
      { term: "MAIO", def: "Décalage par TRX ; orthogonalité dans le site." },
      { term: "1×1 / 1×3", def: "Même liste partout (MAIO ≠) / 3 listes par orientation (HSN ≠)." },
      { term: "Séparations", def: "Co-station 3, co-site 2, voisins forts 2, autres voisins 1." },
    ],
    flashcards: [
      { q: "Combien de sauts par seconde en GSM ?", a: "**217** (saut lent, un par burst)." },
      { q: "Les 2 avantages du saut de fréquence ?", a: "**Diversité de fréquence** (contre le fading) et **diversité de brouilleurs** (interférence moyennée)." },
      { q: "Inconvénient du saut de fréquence ?", a: "Il faut **beaucoup de fréquences** (≥ 4 pour un gain appréciable)." },
      { q: "Différence bande de base / synthétisé ?", a: "Bande de base : la **communication** change de TRX. Synthétisé : le **TRX** change de fréquence." },
      { q: "Rôle du HSN ?", a: "Définir la **loi de saut** : 0 = cyclique ; 1 à 63 = pseudo-aléatoire (collision 1/N)." },
      { q: "Rôle du MAIO ?", a: "**Décalage** du point de départ dans la MALIST, un par TRX, pour l'orthogonalité dans le site." },
      { q: "Quand préférer 1×3 ?", a: "Grille de sites **régulière**, ou quand le réseau atteint **7–8 TRX** (limite des 63 fréquences en 1×1)." },
      { q: "Gains mesurés du saut de fréquence ?", a: "+50 % HO sur qualité, **drop call −20 %**, **+1 à 2 dB** en indoor." },
      { q: "Que contient la matrice de contraintes ?", a: "αij = **séparation minimale en porteuses** entre les cellules i et j." },
      { q: "Familles d'algorithmes d'affectation ?", a: "**Gloutons**, **recherche locale** (descente, recuit simulé), **évolutifs** (génétiques, fourmis)." },
    ],
    quiz: [
      { q: "Le saut rapide est typique de :", options: ["GSM", "CDMA à étalement de spectre", "FM analogique", "DECT"], answer: 1, explain: "FFH : plusieurs sauts par symbole." },
      { q: "HSN = 0 correspond à :", options: ["Pas de saut", "Une loi cyclique", "Une loi aléatoire", "Un saut rapide"], answer: 1, explain: "0 = cyclique." },
      { q: "Deux TRX d'une cellule avec même HSN évitent la collision grâce à :", options: ["Des MALIST différentes", "Des MAIO différents", "Le BCCH", "Le combineur"], answer: 1, explain: "Le MAIO décale le départ." },
      { q: "En bande de base avec 4 TRX, le nombre de fréquences de saut est :", options: ["1", "4", "8", "64"], answer: 1, explain: "= nombre de TRX." },
      { type: "tf", q: "Le BCCH peut sauter en mode synthétisé.", answer: false, explain: "Le timeslot 0 du BCCH reste sur fréquence fixe." },
      { q: "Séparation co-station usuelle :", options: ["1 porteuse", "2 porteuses", "3 porteuses", "0"], answer: 2, explain: "Co-station 3, co-site 2." },
      { q: "Le recuit simulé est un algorithme :", options: ["Glouton", "De recherche locale", "Génétique", "Exact"], answer: 1, explain: "Recherche locale." },
    ],
    written: [
      { q: "Expliquez le rôle de MA, HSN et MAIO et comparez les motifs 1×1 et 1×3.", answer: "**MA/MALIST** : liste (≤ 64) des fréquences de saut, longueur N. **HSN** : loi de saut (0 cyclique, 1–63 pseudo-aléatoires quasi orthogonales, collision 1/N) ; en général un par site. **MAIO** : décalage [0, N−1], un par TRX ; avec le même HSN, des MAIO différents garantissent qu'aucun couple de TRX synchrones n'utilise la même fréquence au même instant. **1×1** : une seule MALIST pour toutes les cellules, même HSN dans le site, MAIO planifiés pour éviter co-canal et adjacent ; pas besoin de modèle de propagation, synchronisation de site nécessaire ; adapté aux grilles irrégulières ; limité par 63 fréquences. **1×3** : 3 MALIST (une par orientation de secteur) répétées sur tous les sites, HSN différents ; recommandé sur grille régulière et dès 7–8 TRX." },
      { q: "Décrivez la démarche d'allocation de fréquences à partir des matrices.", answer: "1) L'outil de planification (cartes numérisées, propagation, sites) calcule pour chaque couple (i, j) l'**histogramme de Ci/Iij** à 95 % de couverture. 2) **Matrice de recouvrement** : surface où C/I est insuffisant (seuils co-canal et adjacent). 3) **Matrice de contraintes** αij : 0 si ≥ 95 % des points > 5 dB ; 1 si ≥ 5 % ≤ 5 dB ; 2 si ≥ 5 % ≤ 5 − 18 dB ; plus les séparations co-station (3), co-site (2), voisins (2 ou 1). 4) **Matrice d'affectation** B (bij = 1 si la cellule i utilise la porteuse j) cherchée pour respecter le maximum de contraintes avec le minimum de fréquences, par algorithmes gloutons, de recherche locale (recuit simulé) ou évolutifs (génétiques, fourmis)." },
    ],
  });

  /* ───────────────────────── Chapitre 4 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "trafic",
    number: 4,
    title: "Trafic, lois d'Erlang et dimensionnement",
    short: "Trafic & Erlang",
    overview: "Estimer la charge de trafic (durée d'appel, taux d'arrivée, pénétration), l'Erlang, la loi d'**Erlang B** (blocage) et **Erlang C** (attente), l'approximation de **Rigault**, le dimensionnement des cellules, des canaux GSM (TCH, SDCCH, AGCH, PCH), des TRX, du BSC, des interfaces Abis/Ater/A, du MSC, HLR/VLR et des liens SS7, et la démarche Atoll.",
    bigPicture: "On transforme une **population d'abonnés** en **trafic** (Erlangs) à l'**heure de pointe**, puis, pour une **QoS** donnée (taux de blocage), la loi d'**Erlang B** donne le **nombre de canaux** ; on en déduit les **TRX** par cellule, puis on remonte la chaîne : BSC, interfaces, MSC, SS7.",
    bigPictureDiagram: M("Du nombre d'abonnés au réseau dimensionné", `flowchart LR
  AB["👥 Abonnés × trafic/abonné<br/>A = n·T/3600"] --> ER["📈 Erlang B<br/>QoS : blocage 2 %"] --> CH["📞 Canaux TCH"]
  CH --> SIG["+ SDCCH, AGCH, PCH, BCCH"] --> TRX["📻 TRX / cellule"]
  TRX --> BSC["🏢 BSC"] --> IF["🔌 Abis / Ater / A"] --> MSC["🏛️ MSC, HLR/VLR, SS7"]`),
    sections: [
      {
        title: "Estimer la charge de trafic",
        simple: "Paramètres : **durée moyenne d'appel**, **taux d'occupation**, **taux d'arrivée** des appels. Taux d'arrivée d'une zone = **taux par abonné × taux de pénétration × densité de population**.",
        diagram: M("D'où vient le trafic d'une zone", `flowchart LR
  A["📞 appels/h par abonné"] --> X(("×"))
  B["📊 taux de pénétration<br/>heure, jour, saison,<br/>prix, concurrence"] --> X
  C["🏙️ densité de population"] --> X
  X --> T["🚦 taux d'arrivée de la zone"]`),
        points: [
          "Données utilisées : démographie, pouvoir d'achat, activité économique, quartiers d'affaires, **trafic routier**, cartes, trafic des anciens réseaux, mobilité (transports, lieux publics).",
          "La distribution du trafic dans le temps et l'espace a souvent une forme de **cloche de Gauss**.",
          "Négligeables pour le dimensionnement : signalisation de maintenance, HO intra-cellulaire, téléchargements logiciels, initialisation des services.",
          "Services multiples : ajouter **symétrie** du service, **facteur de codage**, **débit de transfert**.",
        ],
      },
      {
        title: "L'Erlang et le trafic par abonné",
        simple: "L'**Erlang** = taux d'occupation d'un canal. **A = λ·τ** (taux d'arrivée × durée moyenne). Par abonné : **A = n·T / 3600** (n appels/heure, T en secondes).",
        diagram: M("Lire un Erlang", `flowchart LR
  E1["0,5 Erl"] --> R1["1 canal occupé 50 % du temps<br/>ou 2 canaux 25 %"]
  E2["4 Erl"] --> R2["4 canaux 100 %<br/>ou 8 canaux 50 %"]
  AB["Abonné : 1 appel/h de 90 s"] --> R3["A = 1 × 90 / 3600 = 25 mErl"]`),
        points: [
          "On dimensionne à l'**heure de pointe** d'une journée normale (pas les événements spéciaux).",
          "Plusieurs **groupes d'usagers** décorrélés : la somme des pointes individuelles **surestime** la pointe globale. Charge max : **ρ̂ = Σρi + k·√(Σσi²)** avec **k ≈ 1,5** ; ρi = NSi·ρS,i et σi = σSi·√NSi.",
        ],
      },
      {
        title: "Erlang B, Erlang C et Rigault",
        simple: "**Erlang B** donne la **probabilité de blocage** (appel perdu) avec N canaux et A Erlangs. **Erlang C** donne la probabilité qu'un appel soit **mis en attente**. **Rigault** approxime le nombre de canaux : **N = A + k·√A**, avec **k = −log₁₀(PB)**.",
        diagram: M("Les trois outils", `flowchart TB
  B["📕 Erlang B<br/>P_B = (A^N/N!) / Σ(A^i/i!)<br/>appels bloqués perdus"]
  C["📗 Erlang C<br/>P_D = prob. d'attente<br/>délai moyen = P_D·τ/(c − ρ)"]
  R["📐 Rigault<br/>N ≈ A + k√A<br/>k = −log₁₀(P_B)"]
  H["Hypothèses : arrivées Poisson,<br/>durées exponentielles, sources infinies,<br/>système à l'équilibre"] -.-> B & C`),
        table: {
          headers: ["Environnement", "Blocage admis"],
          rows: [
            ["Urbain", "2 à 5 %"],
            ["Suburbain / rural", "≈ 2 %"],
          ],
        },
        points: [
          "Exemple Rigault : A = 10 Erl, PB = 1 % → k = 2 → N = 10 + 2·√10 ≈ **16,3 → 17 canaux**. Avec PB = 2 % : k ≈ 1,7 → N ≈ 15,4 → **16** (la table Erlang B donne 17 : Rigault est une approximation).",
          "Erlang C, FIFO : P(T_D > t) = e^(−(c − ρ)·t/τ). Le délai moyen ne dépend pas de la discipline de file.",
        ],
        examTip: "Les tables d'Erlang relient **3 grandeurs** : nombre de canaux, trafic (Erl), taux de blocage. En connaissant deux, on trouve la troisième.",
      },
      {
        title: "Dimensionner une cellule",
        simple: "Une cellule a deux paramètres : son **rayon** et son **nombre de canaux**. En **fort trafic**, on part de la densité de trafic pour trouver le **nombre et la taille** des cellules. En **faible trafic**, on fixe la couverture (rayon max) et on en déduit le **nombre de canaux** par cellule.",
        diagram: M("Deux stratégies (mini-projet)", `flowchart TB
  subgraph RU["🌾 Rural : par la couverture"]
    r1["Bilan de liaison → R"] --> r2["Nb sites = aire totale / aire d'un site"] --> r3["Motif, porteuses, fréquences par site"]
  end
  subgraph UR["🏙️ Urbain : par la capacité"]
    u1["Fréquences par cellule"] --> u2["Canaux trafic<br/>(− 2 de signalisation)"] --> u3["Abonnés par cellule<br/>(Erlang B)"] --> u4["Nb cellules = abonnés / abonnés par cellule"] --> u5["Nb sites = cellules / 3"]
  end`),
        points: [
          "Trafic futur avec croissance et marge : **Af = A·(1 + fc)·(1 + M)**.",
        ],
      },
      {
        title: "Canaux GSM : TCH, SDCCH, AGCH, PCH, TRX",
        simple: "Une porteuse GSM = **8 timeslots (IT)**. Un IT porte 1 TCH plein débit, ou 2 demi-débit, ou **8 SDCCH**. Le **CCCH** (FCCH + SCH + BCCH + PCH/AGCH) prend un IT ; en mode **combiné**, il inclut aussi 4 SDCCH.",
        diagram: M("Canaux logiques GSM", `flowchart TB
  L(("📻 Canaux logiques"))
  L --> BCH["📢 BCH (DL)<br/>FCCH fréquence · SCH synchro<br/>BCCH infos système"]
  L --> CCCH["📣 CCCH<br/>PCH paging (DL) · RACH accès (UL)<br/>AGCH allocation (DL) · CBCH"]
  L --> DCCH["🔐 DCCH<br/>SDCCH signalisation<br/>SACCH supervision · FACCH handover"]
  L --> TCH["🗣️ TCH<br/>voix FR/HR, données"]`),
        table: {
          headers: ["Canal", "Comment le dimensionner"],
          rows: [
            ["**TCH**", "trafic/abonné × densité → Erlang B → nb de TCH"],
            ["**SDCCH**", "d = λc·Tc + λloc·Tloc + λSMS·TSMS par usager ; × Nusers par cellule"],
            ["**AGCH**", "Nusers·(τca + τloc + τSMS)·Nbl (Immediate Assignment)"],
            ["**PCH**", "Nusers·(τMT + τSMS-MT)·NC_loc·Mp·Nbl ; 1 bloc pagine 4 mobiles (TMSI) ou 2 (IMSI)"],
            ["**TRX**", "Σ (TCH + signalisation + contrôle commun) / 8 IT"],
          ],
        },
      },
      {
        title: "BSC, interfaces, MSC, HLR/VLR, SS7",
        simple: "On remonte la chaîne : chaque équipement a des **limites** (nombre de BTS/TRX/BSC, tentatives d'appel, ports, liens de signalisation). Sur les interfaces, **4 IT radio (16 kb/s) = 1 IT MIC (64 kb/s)**.",
        diagram: M("Débits sur les interfaces", `flowchart LR
  BTS["🗼 BTS<br/>IT radio 16 kb/s"] -->|"Abis : 4 IT Um = 1 IT MIC"| BSC["🏢 BSC"]
  BSC -->|"Ater : 4 IT Um = 1 IT MIC"| TC["🔁 Transcodeur"]
  TC -->|"A : 4 IT Um = 4 IT MIC (64 kb/s chacun)"| MSC["🏛️ MSC"]`),
        table: {
          headers: ["Équipement", "Capacité exprimée en"],
          rows: [
            ["**BSC**", "Max_BTS, Max_TRX, Max_CA (tentatives d'appel), Max_port, Max_Sig"],
            ["**MSC**", "Max_BSC, Max_CA, Max_port, Max_Sig"],
            ["**VLR**", "Max abonnés, max transactions/s"],
            ["**HLR**", "Abonnés, authentifications, LU, provisioning, SMS"],
            ["**SS7**", "Lien E0 = 64 kb/s, charge entre **0,2 et 0,4** ; N_E0 = Rs / (U·64 kb/s)"],
          ],
        },
        points: [
          "Dimensionnement sur congestion observée : **trafic offert = trafic écoulé / (1 − B/Trp)**, Trp (taux de répétition) entre 1 et 3, ex. 1,5.",
        ],
      },
      {
        title: "Mise en œuvre : Python et Atoll",
        simple: "Le TP combine un **dimensionnement analytique** (Python) et une **planification assistée** avec **Atoll** (Forsk) : bilans de liaison, prédictions de couverture, cartes d'interférence, simulations **Monte-Carlo**, optimisation (**ACP**, **ANR**, **AFP**).",
        diagram: M("Démarche Atoll", `flowchart LR
  a["🗺️ Import terrain<br/>+ modèle de propagation"] --> b["🗼 Sites et antennes<br/>azimut, tilt, PIRE"] --> c["👥 Trafic<br/>classes d'abonnés"] --> d["📶 Prédictions<br/>niveau, C/(I+N), débit"] --> e["🎲 Monte-Carlo<br/>10, 100, 1000 usagers"] --> f["🔧 Optimisation<br/>ACP · ANR · AFP"]`),
        points: [
          "**ACP** (Automatic Cell Planning) : règle azimut, tilt, puissance, fréquences. **ANR** : met à jour les listes de voisinage. **AFP** : planification automatique des fréquences.",
        ],
      },
    ],
    cheatsheet: [
      { term: "Taux d'arrivée zone", def: "Taux/abonné × pénétration × densité." },
      { term: "Erlang", def: "Taux d'occupation d'un canal ; A = λτ." },
      { term: "Trafic abonné", def: "A = n·T/3600." },
      { term: "Erlang B", def: "Blocage : P_B = (A^N/N!)/Σ(A^i/i!)." },
      { term: "Erlang C", def: "Probabilité d'attente ; délai moyen P_D·τ/(c − ρ)." },
      { term: "Rigault", def: "N = A + k√A ; k = −log₁₀(P_B)." },
      { term: "Blocage admis", def: "Urbain 2–5 % ; rural ~2 %." },
      { term: "Croissance", def: "Af = A(1 + fc)(1 + M)." },
      { term: "1 IT GSM", def: "1 TCH FR, 2 TCH HR ou 8 SDCCH." },
      { term: "Interfaces", def: "Abis, Ater : 4 IT Um = 1 IT MIC ; A : 4 IT Um = 4 IT MIC." },
      { term: "SS7", def: "Liens 64 kb/s, charge 0,2–0,4." },
      { term: "Groupes d'usagers", def: "ρ̂ = Σρi + k√(Σσi²), k ≈ 1,5." },
    ],
    flashcards: [
      { q: "Définition de l'Erlang ?", a: "Le **taux d'occupation d'un canal** ; A = λ·τ." },
      { q: "Trafic d'un abonné qui passe 2 appels/h de 3 min ?", a: "A = 2 × 180 / 3600 = **0,1 Erl**." },
      { q: "À quoi sert Erlang B ?", a: "Calculer la **probabilité de blocage** (appel perdu) pour N canaux et A Erlangs." },
      { q: "À quoi sert Erlang C ?", a: "Calculer la **probabilité qu'un appel soit mis en attente** et le délai moyen." },
      { q: "Approximation de Rigault ?", a: "**N = A + k√A**, avec **k = −log₁₀(PB)**." },
      { q: "Hypothèses d'Erlang B ?", a: "Arrivées **Poisson**, durées **exponentielles**, sources **infinies et homogènes**, système **à l'équilibre**, charge connue." },
      { q: "Ce que porte 1 IT GSM ?", a: "1 TCH plein débit, **ou** 2 TCH demi-débit, **ou** 8 SDCCH." },
      { q: "Combien de mobiles un bloc PCH peut-il pager ?", a: "**4** avec le TMSI, **2** avec l'IMSI." },
      { q: "Charge admissible d'un lien SS7 ?", a: "Entre **0,2 et 0,4** Erlang." },
      { q: "Abis : combien d'IT radio par IT MIC ?", a: "**4 IT Um** (16 kb/s) = **1 IT MIC** (64 kb/s)." },
      { q: "Que font ACP et ANR dans Atoll ?", a: "**ACP** : réglage automatique azimut/tilt/puissance/fréquences. **ANR** : mise à jour automatique des listes de voisinage." },
    ],
    quiz: [
      { q: "A = 10 Erl, PB = 1 % : selon Rigault, N ≈", options: ["12", "14", "17", "20"], answer: 2, explain: "k = 2 ; 10 + 2·3,16 = 16,3 → 17." },
      { q: "Un trafic de 4 Erl peut correspondre à :", options: ["4 canaux occupés 50 %", "8 canaux occupés 50 %", "2 canaux occupés 100 %", "1 canal occupé 100 %"], answer: 1, explain: "8 × 0,5 = 4." },
      { q: "Le taux de blocage conseillé en rural est :", options: ["~2 %", "~10 %", "~0,1 %", "~20 %"], answer: 0, explain: "≈ 2 %." },
      { q: "Le canal qui pagine le mobile est :", options: ["RACH", "PCH", "AGCH", "SACCH"], answer: 1, explain: "Paging Channel (DL)." },
      { q: "Le FACCH sert à :", options: ["La synchronisation", "L'exécution du handover", "Le paging", "La voix"], answer: 1, explain: "Fast Associated Control Channel." },
      { type: "tf", q: "La somme des pointes de trafic individuelles donne la pointe globale du système.", answer: false, explain: "Les groupes sont décorrélés : on utilise Σρi + k√(Σσi²)." },
      { q: "Sur l'interface A, 4 IT radio occupent :", options: ["1 IT MIC", "2 IT MIC", "4 IT MIC", "8 IT MIC"], answer: 2, explain: "Après transcodage, chaque voix prend 64 kb/s." },
      { q: "Dimensionner en urbain, c'est partir de :", options: ["La couverture", "La capacité (nombre d'abonnés)", "Le BCCH", "Le HSN"], answer: 1, explain: "Stratégie par la capacité." },
    ],
    written: [
      { q: "Zone urbaine de 30 000 abonnés, 25 mErl/abonné, blocage 2 %. Chaque cellule a 2 TRX (16 IT dont 2 de signalisation). Combien de cellules et de sites tri-sectoriels ?", answer: "Trafic total : 30 000 × 0,025 = **750 Erl**. Par cellule : 16 − 2 = **14 TCH**. Erlang B à 2 % pour 14 canaux ≈ **8,2 Erl** (Rigault inverse : N = A + 1,7√A → A ≈ 8,4). Abonnés/cellule ≈ 8,2/0,025 ≈ **328**. Cellules : 30 000/328 ≈ 91,5 → **92 cellules**. Sites tri-sectoriels : 92/3 ≈ 30,7 → **31 sites**." },
      { q: "Expliquez les lois d'Erlang B et C, leurs hypothèses et l'approximation de Rigault.", answer: "**Erlang B** (normalisée CCITT) : probabilité de **blocage** P_B = (A^N/N!)/Σ_{i=0..N}(A^i/i!), pour A Erlangs offerts et N canaux, appels bloqués **perdus**. **Erlang C** : appels **mis en file** ; P_D = probabilité d'attendre ; délai moyen ⟨T⟩ = P_D·τ/(c − ρ), indépendant de la discipline ; en FIFO P(T_D > t) = e^(−(c−ρ)t/τ). **Hypothèses** : arrivées poissonniennes (inter-arrivées exponentielles), durées exponentielles, sources infinies et homogènes, système à l'équilibre, charge connue. **Rigault** : N ≈ A + k√A avec k = −log₁₀(P_B) ; calcul rapide du nombre de canaux. Blocage admis : 2–5 % en urbain, ~2 % en rural." },
    ],
  });
})();
