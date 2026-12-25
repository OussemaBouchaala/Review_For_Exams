/* Futurs réseaux mobiles : 4G → 5G et Beyond (RT5, examen final). Source : cours Dr. M. Afif (3 parties) + projets. */
(() => {
  const M = (caption, content) => ({ type: "mermaid", caption, content });
  const S = "mobiles";

  StudyHub.registerSubject({
    id: S,
    term: "exam",
    hue: 170,
    lang: "fr",
    emoji: "📶",
    code: "RT5 · INSAT",
    title: "Futurs Réseaux Mobiles (4G → 5G et Beyond)",
    description: "LTE/EPC et piles protocolaires, attachement 4G, ordonnancement (RR, Max-CQI, Proportional Fair), ICIC, LTE-Advanced ; 5G : objectifs, eMBB/URLLC/mMTC, bandes FR1/FR2, Releases 15 à 19, NSA vs SA, cœur 5G orienté services (AMF, SMF, UPF…), network slicing, edge, C-RAN, CU/DU, CPRI/eCPRI, O-RAN et RIC.",
    studyPlan: [
      "Chapitre 1 : dessine de mémoire l'**EPC** (MME, S-GW, P-GW, HSS, PCRF) et les **4 étapes d'attachement** (RRC → attach → authentification → bearer).",
      "Chapitre 2 : les **4 décisions** de l'ordonnanceur, **RR / Max-CQI / PF**, les entrées (CQI, PMI, RI, BSR, PHR…), **ICIC** (statique, semi-statique, dynamique ; FFR vs soft reuse).",
      "Chapitre 3 : chiffres-clés de la 5G, les **3 familles d'usage**, **FR1 / FR2**, nouveautés **Rel-15 / 16 / 17-18**, **NSA (option 3) vs SA**.",
      "Chapitre 4 : correspondances **EPC → 5GC** (MME → AMF+SMF, HSS → UDM, PCRF → PCF…), **SBA**, **slicing**, **edge**, **C-RAN** et le découpage **CU / DU / RRH**.",
    ],
    chapters: [],
  });

  /* ───────────────────────── Chapitre 1 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "lte",
    number: 1,
    title: "LTE et l'architecture 4G (EPS)",
    short: "LTE / EPC",
    overview: "L'E-UTRAN (eNodeB), le cœur **EPC** (MME, S-GW, P-GW, HSS, PCRF), un réseau **tout-IP** avec signalisation séparée du trafic, les couches **NAS / AS** (EMM, ESM, ECM, RRC, PDCP, RLC, MAC, PHY) et la mise en service des données (attachement).",
    bigPicture: "La 4G est **native IP** et fonctionne en **commutation de paquets** : plus de domaine circuit. Le réseau se réduit à deux blocs : l'**E-UTRAN** (des eNodeB reliés entre eux par **X2**) et l'**EPC** (relié par **S1**). Le **plan de contrôle** (signalisation) et le **plan usager** (données) sont **séparés**.",
    bigPictureDiagram: M("Architecture EPS (LTE)", `flowchart LR
  UE["📱 UE"] -->|"Uu (radio)"| ENB["🗼 eNodeB"]
  ENB <-->|"X2"| ENB2["🗼 eNodeB voisin"]
  ENB -->|"S1-MME (contrôle)"| MME["🧭 MME"]
  ENB -->|"S1-U (données)"| SGW["🚪 Serving GW"]
  MME --- HSS["🗄️ HSS"]
  MME -->|"S11"| SGW
  SGW --> PGW["🌐 PDN GW"] --> NET["☁️ Internet / PDN"]
  PCRF["📜 PCRF"] --- PGW`),
    sections: [
      {
        title: "E-UTRAN et EPC",
        simple: "L'**E-UTRAN** = les **eNodeB**, reliés entre eux et au cœur **EPC** par **S1**. L'**EPC** (*Evolved Packet Core*, ou cœur **SAE**) joue le rôle qu'avait le NSS du GPRS.",
        table: {
          headers: ["Entité", "Rôle"],
          rows: [
            ["**eNodeB**", "Station de base : radio, ordonnancement (MAC), chiffrement AS"],
            ["**MME**", "Plan de contrôle : attachement, authentification, mobilité, paging, choix des GW"],
            ["**Serving GW**", "Plan usager : ancre de mobilité entre eNodeB, route les paquets"],
            ["**PDN GW**", "Sortie vers les réseaux externes (Internet), allocation IP, application de la politique"],
            ["**HSS**", "Base des abonnés (profils, clés d'authentification)"],
            ["**PCRF**", "Règles de politique et de taxation (QoS, facturation)"],
          ],
        },
        diagram: M("Deux plans séparés", `flowchart TB
  subgraph CP["🧠 Plan de contrôle"]
    UE1["UE"] -.-> E1["eNodeB"] -.->|"S1-MME"| MME["MME"] -.-> HSS["HSS"]
  end
  subgraph UP["📦 Plan usager"]
    UE2["UE"] --> E2["eNodeB"] -->|"S1-U"| SG["S-GW"] --> PG["P-GW"] --> IN["Internet"]
  end`),
        examTip: "**SAE** (System Architecture Evolution) est le nom du projet du cœur ; **EPC** le cœur lui-même ; **EPS** = E-UTRAN + EPC.",
      },
      {
        title: "Piles protocolaires : NAS et AS",
        simple: "Le **NAS** (*Non Access Stratum*) dialogue directement entre l'**UE et le cœur**, quel que soit l'accès radio : gestion des **sessions** (**ESM**) et de la **mobilité** (**EMM** : authentification, mise à jour de localisation, attachement). L'**AS** (*Access Stratum*) gère l'interface radio : **RRC, PDCP, RLC, MAC, PHY**.",
        diagram: M("Pile du plan de contrôle radio (UE ↔ eNodeB ↔ MME)", `flowchart TB
  NAS["🧭 NAS : EMM + ESM<br/>(UE ↔ MME, transparent pour l'eNodeB)"]
  RRC["📻 RRC : contrôle radio"]
  PDCP["🔐 PDCP : chiffrement, intégrité,<br/>compression d'en-tête"]
  RLC["🧩 RLC : segmentation, ARQ"]
  MAC["⏱️ MAC : ordonnancement, HARQ"]
  PHY["📶 PHY : OFDMA / SC-FDMA"]
  NAS --> RRC --> PDCP --> RLC --> MAC --> PHY`),
        points: [
          "**ECM** (EPS Connection Management) = connexion **RRC** sur la radio + connexion de signalisation **S1** sur S1-MME.",
          "Plan usager et plan contrôle partagent un **tronc commun** (PDCP, RLC, MAC, PHY) ; RLC, MAC, PHY ne distinguent pas contrôle et données ; **PDCP** si.",
          "Différence UMTS/LTE : en UMTS, PDCP ne fait que de la compression (peu utilisé) ; en **LTE**, PDCP est **systématique** car il assure la **sécurité de l'AS** (chiffrement + intégrité).",
        ],
      },
      {
        title: "Mise en service des données en 4G",
        simple: "Pour avoir des données, l'UE passe par **4 étapes** de contrôle, puis les données circulent dans le plan usager.",
        diagram: M("Attachement et activation du bearer", `sequenceDiagram
  participant UE as 📱 UE
  participant BS as 🗼 eNodeB
  participant MME as 🧭 MME
  participant HSS as 🗄️ HSS / GW
  UE->>BS: 1. RRC Connection Request
  BS-->>UE: RRC Connection Setup
  UE->>BS: RRC Connection Complete
  UE->>MME: 2. Attach Request (NAS)
  MME->>HSS: 3. Authentification
  MME-->>UE: Authentication Request / Response
  MME-->>UE: Attach Accept → Attach Complete
  UE->>MME: 4. PDN Connectivity Request
  MME-->>UE: Activate Bearer Context Request (IP 192.168.0.199)
  UE->>MME: Activate Bearer Context Accept
  Note over UE,HSS: 5. Données dans le plan usager (via S-GW / P-GW)`),
        points: [
          "Les 4 étapes : **(1)** connexion radio (RRC), **(2)** enregistrement (*attach*), **(3)** authentification (HSS), **(4)** contexte de connectivité (IP, chemin, QoS) = **bearer**.",
        ],
      },
      {
        title: "LTE-Advanced (Release 10)",
        simple: "LTE-A (issu du processus **IMT-Advanced** de l'UIT-R) augmente la **capacité** et les **débits**, tout en restant **compatible** avec LTE Rel-8 dans les deux sens.",
        diagram: M("Les 6 apports de LTE-Advanced", `flowchart TB
  A(("🚀 LTE-A"))
  A --> CA["🧩 Agrégation de porteuses"]
  A --> SU["⬆️ SU-MIMO en voie montante"]
  A --> M8["📡 MIMO 8×8 et plus en DL"]
  A --> MU["👥 MU-MIMO amélioré en DL"]
  A --> RE["🔁 Relais"]
  A --> EI["🎯 eICIC<br/>coordination d'interférence"]`),
        points: [
          "Nouvelles bandes IMT : **800 MHz** (dividende numérique, libéré par la TNT) et **3,5 GHz**.",
        ],
      },
    ],
    cheatsheet: [
      { term: "EPS", def: "E-UTRAN (eNodeB) + EPC ; tout-IP, paquets." },
      { term: "Interfaces", def: "Uu (radio), X2 (eNB–eNB), S1-MME (contrôle), S1-U (données), S11 (MME–SGW)." },
      { term: "MME", def: "Contrôle : attach, authentification, mobilité, paging." },
      { term: "S-GW / P-GW", def: "Ancre de mobilité / sortie vers PDN, IP." },
      { term: "HSS / PCRF", def: "Abonnés / politique et taxation." },
      { term: "NAS", def: "UE ↔ cœur : EMM (mobilité) + ESM (sessions)." },
      { term: "ECM", def: "Connexion RRC + connexion S1." },
      { term: "PDCP LTE", def: "Chiffrement + intégrité (sécurité AS) + compression." },
      { term: "Attachement", def: "RRC → attach → authentification → bearer." },
      { term: "LTE-A", def: "CA, SU-MIMO UL, MIMO 8×8, MU-MIMO, relais, eICIC." },
    ],
    flashcards: [
      { q: "Les entités de l'EPC ?", a: "**MME, Serving GW, PDN GW, HSS, PCRF** (et l'eNodeB côté accès)." },
      { q: "Rôle du MME ?", a: "Gérer le **plan de contrôle** : attachement, authentification, mobilité, paging, sélection des passerelles." },
      { q: "Interface entre eNodeB et EPC ?", a: "**S1** (S1-MME pour le contrôle, S1-U pour les données)." },
      { q: "Les 2 rôles du NAS ?", a: "**Gestion des sessions** (ESM) et **gestion de la mobilité** (EMM)." },
      { q: "Qu'est-ce qu'une connexion ECM ?", a: "Une connexion **RRC** sur la radio + une connexion de signalisation **S1** sur S1-MME." },
      { q: "Pourquoi PDCP est-il systématique en LTE ?", a: "Il assure la **sécurité de l'Access Stratum** : chiffrement et intégrité." },
      { q: "Les 4 étapes de mise en service des données 4G ?", a: "**RRC**, **attach**, **authentification**, **activation du bearer** (IP, QoS)." },
      { q: "Apports de LTE-Advanced ?", a: "Agrégation de porteuses, SU-MIMO UL, MIMO 8×8 DL, MU-MIMO amélioré, relais, eICIC." },
    ],
    quiz: [
      { q: "La sortie vers Internet en 4G est assurée par :", options: ["MME", "S-GW", "PDN GW", "HSS"], answer: 2, explain: "Le P-GW alloue l'IP et sort vers le PDN." },
      { q: "Le PCRF a pour équivalent 5G :", options: ["UDM", "PCF", "AMF", "NRF"], answer: 1, explain: "Policy Control Function." },
      { q: "L'interface entre deux eNodeB est :", options: ["S1", "X2", "Uu", "S11"], answer: 1, explain: "X2." },
      { q: "EMM gère :", options: ["Les sessions", "La mobilité et l'authentification", "La compression", "L'ordonnancement"], answer: 1, explain: "EPS Mobility Management." },
      { type: "tf", q: "Le LTE possède encore un domaine circuit pour la voix.", answer: false, explain: "Il est natif IP, tout paquet." },
      { q: "Quelle couche réalise le chiffrement en LTE ?", options: ["RLC", "MAC", "PDCP", "PHY"], answer: 2, explain: "PDCP." },
      { q: "La bande 800 MHz est appelée :", options: ["Bande C", "Dividende numérique", "mmWave", "FR2"], answer: 1, explain: "Libérée par le passage à la TV numérique." },
    ],
    written: [
      { q: "Décrivez l'architecture EPS et le déroulement de l'attachement d'un UE.", answer: "**E-UTRAN** : eNodeB interconnectés (X2), reliés à l'**EPC** par S1. EPC : **MME** (contrôle), **S-GW** (ancre usager), **P-GW** (sortie PDN, IP), **HSS** (abonnés), **PCRF** (politique). Réseau tout-IP, contrôle et données séparés. **Attachement** : 1) RRC Connection Request / Setup / Complete ; 2) Attach Request (NAS) au MME ; 3) authentification avec le HSS (Authentication Request/Response), Attach Accept/Complete ; 4) PDN Connectivity Request → Activate Bearer Context Request (adresse IP, chemin, QoS) → Accept ; 5) les données passent par eNodeB → S-GW → P-GW." },
    ],
  });

  /* ───────────────────────── Chapitre 2 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "scheduling",
    number: 2,
    title: "Ordonnancement et coordination d'interférence (ICIC)",
    short: "Scheduling & ICIC",
    overview: "Ce que décide l'ordonnanceur de l'eNodeB à chaque TTI (1 ms), les dimensions temps / fréquence / espace, les algorithmes de référence (**Round Robin, Max-CQI, Proportional Fair**), les entrées/sorties (CQI, PMI, RI, BSR, PHR, OI, HII, RNTP), puis l'**ICIC** : réutilisation unité, ressources protégées, coordination statique/semi-statique/dynamique, **FFR** et **soft reuse**.",
    bigPicture: "En LTE tout passe par des **canaux partagés** : à chaque **TTI = 1 ms**, l'ordonnanceur (couche **MAC** de l'eNodeB) choisit **qui** servir, sur **quels PRB**, avec **quel traitement MIMO** et **quelle puissance**. Comme toutes les cellules réutilisent **toute la bande**, l'interférence en **bordure** est le problème : l'**ICIC** protège des ressources pour ces UE.",
    bigPictureDiagram: M("L'ordonnanceur au centre", `flowchart LR
  IN["📥 Entrées<br/>CQI · PMI · RI · BSR · PHR<br/>OI · HII · RNTP (voisins)"] --> SCH(("⚙️ Ordonnanceur<br/>MAC eNodeB<br/>chaque TTI = 1 ms"))
  SCH --> OUT["📤 Décisions<br/>UE · flux · HARQ<br/>PRB · couches/précodage · puissance"]
  ICIC["🎯 ICIC<br/>ressources protégées"] -.-> SCH`),
    sections: [
      {
        title: "Les 4 décisions et 3 dimensions",
        simple: "À chaque TTI, l'ordonnanceur répond à **4 questions**. Il exploite **3 dimensions** : temps (fading rapide), **fréquence** (PRB favorables : ordonnancement sélectif en fréquence) et **espace** (MIMO, faisceaux, couches spatiales).",
        diagram: M("4 décisions", `flowchart TB
  Q(("⏱️ chaque TTI"))
  Q --> A["1️⃣ Quels UE servir ?"]
  Q --> B["2️⃣ Quels PRB (nombre, position) ?"]
  Q --> C["3️⃣ Quel traitement spatial (MIMO) ?"]
  Q --> D["4️⃣ Quelle puissance (surtout UL) ?"]`),
        points: [
          "Optimisation **inter-couches** : le MAC utilise les mesures de la couche PHY (CQI).",
          "**CQI** (Channel Quality Indicator) : permet d'estimer le débit atteignable ; **un CQI par sous-bande** pour l'ordonnancement sélectif en fréquence.",
          "La dimension fréquentielle permet aussi de **coordonner l'interférence** entre cellules (ICIC).",
        ],
      },
      {
        title: "Round Robin, Max-CQI, Proportional Fair",
        simple: "L'algorithme **n'est pas normalisé**. Trois références : **RR** (équitable, peu efficace), **Max-CQI** (débit max, pas équitable), **PF** (compromis : débit instantané / débit moyen).",
        diagram: M("Débit vs équité", `flowchart LR
  RR["🔄 Round Robin<br/>à tour de rôle<br/>✅ équitable<br/>❌ ignore la radio"] --- PF["⚖️ Proportional Fair<br/>max (r_inst / r_moyen)<br/>✅ compromis"] --- MX["🏎️ Max-CQI<br/>meilleur canal d'abord<br/>✅ débit total max<br/>❌ bord de cellule jamais servi"]`),
        points: [
          "PF : à débits moyens égaux → le meilleur canal instantané passe ; à canaux égaux → celui qui a **reçu le moins** passe.",
          "Priorités à gérer aussi : services **garantis** (voix, streaming) vs **best effort** (FTP, HTTP), **retransmissions HARQ**, **urgences**, coordination avec les voisins.",
        ],
        examTip: "Formule PF : on sert l'UE qui maximise **r_i(t) / R̄_i(t)**.",
      },
      {
        title: "Entrées et sorties de l'ordonnanceur",
        simple: "L'UE remonte des mesures, les eNodeB voisins envoient des indicateurs d'interférence, et l'ordonnanceur produit ses décisions.",
        table: {
          headers: ["", "Voie descendante (DL)", "Voie montante (UL)"],
          rows: [
            ["Remonté par l'UE", "**CQI** (qualité), **PMI** (précodage préféré), **RI** (nb de couches)", "**PHR** (réserve de puissance), **BSR** (état des buffers)"],
            ["Reçu des voisins", "**RNTP** (puissance relative par PRB)", "**OI** (surcharge), **HII** (interférence élevée)"],
            ["Décisions", "UE, flux, HARQ, PRB, couches + précodage, puissance", "UE, flux, HARQ, PRB, puissance"],
          ],
        },
      },
      {
        title: "ICIC : pourquoi et comment",
        simple: "GSM utilisait des **motifs** de réutilisation. UMTS et **LTE** utilisent une **réutilisation unité** (toute la bande partout). En OFDMA, l'interférence = **collision de blocs de ressources** entre cellules voisines. L'**ICIC** protège certaines ressources temps-fréquence par des **restrictions de puissance coordonnées** ; elles sont données aux UE **en bordure**.",
        diagram: M("Ressources protégées", `flowchart LR
  E["📍 UE en bordure<br/>forte interférence"] --> P["🛡️ ressources protégées<br/>(voisins réduisent leur puissance)"]
  C["🎯 UE au centre<br/>faible interférence"] --> N["📶 ressources non protégées"]`),
        diagrams: [
          M("Trois niveaux de coordination", `flowchart LR
  ST["🧊 Statique<br/>fixe ou ~1 jour"] --> SS["🌤️ Semi-statique<br/>10 à 100 ms<br/>suit le trafic"] --> DY["⚡ Dynamique<br/>~1 ms<br/>suit le canal radio"]`),
          M("Deux familles de techniques", `flowchart TB
  I(("🎯 ICIC")) --> F["✂️ FFR — réutilisation fractionnaire<br/>une sous-bande interdite aux voisins"]
  I --> SR["🎚️ Soft reuse<br/>ressources protégées = puissance plus élevée"]`),
        ],
        points: [
          "L'ICIC est **étroitement lié au scheduling** : c'est l'ordonnanceur qui alloue les ressources protégées.",
        ],
      },
    ],
    cheatsheet: [
      { term: "TTI", def: "1 ms (une sous-frame)." },
      { term: "4 décisions", def: "UE, PRB, traitement spatial, puissance." },
      { term: "RR", def: "À tour de rôle ; équitable, peu efficace." },
      { term: "Max-CQI", def: "Meilleur canal ; débit max, inéquitable." },
      { term: "PF", def: "max r_inst/r_moyen ; compromis." },
      { term: "CQI / PMI / RI", def: "Qualité / précodage / rang (DL, remontés par l'UE)." },
      { term: "BSR / PHR", def: "Buffers / réserve de puissance (UL)." },
      { term: "OI / HII / RNTP", def: "Indicateurs échangés entre eNodeB voisins." },
      { term: "ICIC", def: "Protéger des ressources pour les UE en bordure." },
      { term: "Coordination", def: "Statique (jour), semi-statique (10–100 ms), dynamique (1 ms)." },
      { term: "FFR / soft reuse", def: "Sous-bande interdite aux voisins / puissance plus élevée sur les ressources protégées." },
    ],
    flashcards: [
      { q: "Granularité temporelle de l'ordonnancement LTE ?", a: "**1 TTI = 1 ms** (une sous-trame)." },
      { q: "Où est hébergé l'ordonnanceur ?", a: "Dans la **couche MAC de l'eNodeB**." },
      { q: "Les 4 décisions de l'ordonnanceur ?", a: "Quels **UE**, quels **PRB**, quel **traitement spatial**, quelle **puissance**." },
      { q: "Avantage et défaut du Max-CQI ?", a: "Maximise le **débit total** ; **inéquitable** : les UE en bordure ne sont jamais servis." },
      { q: "Principe du Proportional Fair ?", a: "Servir l'UE qui maximise **débit instantané / débit moyen**." },
      { q: "Que remonte l'UE pour le DL ?", a: "**CQI, PMI, RI**." },
      { q: "Que signifient BSR et PHR ?", a: "**Buffer Status Report** et **Power Headroom Report** (UL)." },
      { q: "Réutilisation en GSM, UMTS, LTE ?", a: "GSM : **motif** ; UMTS et LTE : **réutilisation unité** (toute la bande)." },
      { q: "Les 3 niveaux de coordination ICIC ?", a: "**Statique** (jour), **semi-statique** (10–100 ms), **dynamique** (~1 ms)." },
      { q: "FFR vs soft reuse ?", a: "FFR : sous-bande **interdite** aux voisins. Soft reuse : ressources protégées avec **puissance plus élevée**." },
    ],
    quiz: [
      { q: "L'algorithme d'ordonnancement LTE est :", options: ["Normalisé par le 3GPP", "Libre (non normalisé)", "Toujours Round Robin", "Imposé par l'UIT"], answer: 1, explain: "Pas d'interfonctionnement requis : chaque constructeur choisit." },
      { q: "Quel ordonnanceur ne sert jamais les UE en bordure ?", options: ["RR", "PF", "Max-CQI", "Aucun"], answer: 2, explain: "Max-CQI." },
      { q: "Le RI indique :", options: ["La puissance disponible", "Le nombre de couches spatiales préféré", "L'état du buffer", "La surcharge"], answer: 1, explain: "Rank Indicator." },
      { q: "Une coordination dynamique échange des messages avec une latence de :", options: ["~1 jour", "~100 ms", "~1 ms", "~1 s"], answer: 2, explain: "Elle suit le canal radio." },
      { q: "Les ressources protégées sont destinées :", options: ["Aux UE au centre", "Aux UE en bordure de cellule", "Au BCCH", "À la signalisation"], answer: 1, explain: "Les plus touchés par l'interférence intercellulaire." },
      { type: "tf", q: "L'OI et le HII sont reçus des eNodeB voisins pour la voie montante.", answer: true, explain: "Overload Indication et High Interference Indicator." },
    ],
    written: [
      { q: "Comparez Round Robin, Max-CQI et Proportional Fair. Lequel choisir pour un réseau commercial et pourquoi ?", answer: "**RR** : sert les UE à tour de rôle sans regarder la radio : **équitable** mais **débit total faible**. **Max-CQI** : sert les UE au meilleur CQI : **débit total maximal**, mais les UE en bordure ne sont jamais servis (**inéquitable**). **PF** : sert l'UE qui maximise débit instantané / débit moyen ; à débits moyens égaux le meilleur canal passe, à canaux égaux le moins servi passe : **compromis débit / équité**, exploite le fading. Pour un réseau commercial, **PF** (enrichi de priorités : services garantis, retransmissions HARQ, urgences, ICIC)." },
      { q: "Expliquez le principe de l'ICIC en LTE et ses variantes.", answer: "LTE déploie une **réutilisation unité** ; en OFDMA, l'interférence est une **collision de blocs de ressources** entre cellules voisines, surtout pour les UE **en bordure**. L'ICIC **protège** certaines ressources temps-fréquence en imposant des **restrictions de puissance coordonnées** avec les voisins ; ces ressources sont allouées aux UE en bordure, les autres aux UE centraux. Coordination **statique** (fixe ou journalière), **semi-statique** (10–100 ms, suit le trafic), **dynamique** (~1 ms, suit le canal). Techniques : **FFR** (sous-bande interdite aux voisins) et **soft reuse** (puissance plus élevée sur les ressources protégées). L'ordonnanceur alloue ces ressources : ICIC et scheduling sont liés." },
    ],
  });

  /* ───────────────────────── Chapitre 3 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "5g",
    number: 3,
    title: "La 5G : objectifs, usages, spectre et déploiements",
    short: "5G : vue d'ensemble",
    overview: "Ce qu'est la 5G (IMT-2020), une **technologie de rupture** ; ses chiffres-clés, ses technologies (mmWave, massive MIMO, SDN, IA), les 3 familles d'usage **eMBB / URLLC / mMTC**, les **Releases 15 à 19** (5G-Advanced, RedCap, prémices 6G), les bandes **FR1 / FR2**, et les déploiements **NSA vs SA** (option 3).",
    bigPicture: "La 5G n'est pas une simple 4G plus rapide : c'est une **rupture** conçue pour **trois mondes** à la fois : le **très haut débit** (eMBB), la **faible latence ultra-fiable** (URLLC) et les **objets massifs** (mMTC). Elle démarre **adossée à la 4G** (NSA) puis devient **autonome** avec son propre cœur (SA).",
    bigPictureDiagram: M("Le triangle des usages 5G", `flowchart TB
  E["📺 eMBB<br/>très haut débit<br/>jusqu'à 10–20 Gb/s<br/>mobilité 500 km/h"]
  U["🚑 URLLC<br/>latence 0,5–1 ms<br/>99,999 % fiable"]
  MT["🌡️ mMTC<br/>connexions massives<br/>10 ans de batterie"]
  E --- U --- MT --- E`),
    sections: [
      {
        title: "Chiffres-clés et technologies",
        simple: "La 5G (IMT-2020, WRC-15) vise **3 défis** : **très haut débit**, **connexions massives**, **très faible latence**. Au-delà de la vitesse, ce sont l'**IoT** et les **communications critiques** qui en profitent.",
        table: {
          headers: ["Objectif", "Valeur"],
          rows: [
            ["Débit", "jusqu'à **10 Gb/s** (10 à 100× la 4G) ; moyenne ≥ 50 Mb/s"],
            ["Latence", "**1 ms** (contre ~50 ms)"],
            ["Bande passante par surface", "×**1 000**"],
            ["Appareils par surface", "×**100**"],
            ["Disponibilité / couverture", "**99,999 %** / **100 %**"],
            ["Énergie réseau", "**−90 %**"],
            ["Batterie IoT", "jusqu'à **10 ans**"],
          ],
        },
        diagram: M("Technologies clés", `flowchart LR
  T(("🧰 5G")) --> A["📡 mmWave<br/>hautes fréquences"]
  T --> B["♻️ Réutilisation du spectre"]
  T --> C["🧠 Antennes intelligentes<br/>massive MIMO, beamforming"]
  T --> D["🖧 SDN / réseau virtuel"]
  T --> E["🤖 Intelligence artificielle"]
  T --> F["🧱 Architecture modulaire,<br/>open source"]`),
      },
      {
        title: "Release 15 et 16",
        simple: "**Rel-15** (phase 1) pose la 5G-NR ; **Rel-16** (phase 2) complète URLLC, V2X, satellites, spectre libre.",
        table: {
          headers: ["Release 15", "Release 16"],
          rows: [
            ["NR **SA** et **NSA**, < et > 6 GHz", "**URLLC** complet"],
            ["**eMBB** (4 ms, 500 km/h), **URLLC** (0,5 ms), **mMTC** (10 s)", "Spectre **sans licence** < 7 GHz (type LAA)"],
            ["**OFDMA** DL et UL (SC-FDMA optionnel)", "**IAB** : accès et backhaul intégrés"],
            ["Numérologie **2ⁿ × 15 kHz** (jusqu'à 120/240 kHz), porteuse jusqu'à **400 MHz**, CA jusqu'à 16 porteuses (~1 GHz)", "**C-V2X** basé sur NR"],
            ["**LDPC** (données), **codes polaires** (contrôle)", "Réseaux **non terrestres** (satellites)"],
            ["**Massive MIMO**, tout en faisceaux", "Bandes > 52,6 GHz"],
            ["Slots **auto-contenus**, TTI évolutifs, coexistence LTE, **slicing**, cloud RAN (split PDCP/RLC)", "**NOMA**, économie d'énergie UE"],
          ],
        },
        diagram: M("Numérologie : l'espacement double à chaque pas", `flowchart LR
  m0["μ=0<br/>15 kHz"] --> m1["μ=1<br/>30 kHz"] --> m2["μ=2<br/>60 kHz"] --> m3["μ=3<br/>120 kHz"] --> m4["μ=4<br/>240 kHz"]
  m0 -.-> L["symboles plus longs<br/>grande couverture"]
  m4 -.-> H["symboles courts<br/>faible latence, mmWave"]`),
        examTip: "**LDPC** pour les **données** (plus efficaces que les turbo-codes à haut débit), **polaires** pour le **contrôle**.",
      },
      {
        title: "5G-Advanced et Beyond (Rel-17 à 19)",
        simple: "La **5G-Advanced** (Rel-17 et 18) prépare la suite ; la **Rel-19** pose les bases de la **6G**.",
        diagram: M("Évolution des Releases", `flowchart LR
  R15["Rel-15<br/>5G NR phase 1"] --> R16["Rel-16<br/>URLLC, V2X, NTN"] --> R17["Rel-17<br/>RedCap · NR jusqu'à 71 GHz"] --> R18["Rel-18<br/>IA native dans le RAN"] --> R19["Rel-19/20<br/>prémices 6G : RIS,<br/>THz, ISAC"]`),
        points: [
          "**RedCap** (*Reduced Capability*) : IoT de milieu de gamme (wearables, capteurs industriels), remplace le mMTC initial trop lourd.",
          "**IA native dans le RAN** (Rel-18) : beamforming et efficacité énergétique optimisés dynamiquement.",
          "**FR2-2** : NR étendu jusqu'à **71 GHz** (inclut le 60 GHz sans licence).",
          "6G : **RIS** (surfaces intelligentes réfléchissantes), **térahertz**, **détection et communication intégrées**.",
        ],
      },
      {
        title: "Les bandes de fréquences",
        simple: "**FR1** = sous 6 GHz (couverture) ; **FR2** = ondes **millimétriques** (capacité). La **bande C 3,5 GHz** est la bande de base de la 5G.",
        diagram: M("Le concept des 3 couches", `flowchart TB
  H["🔝 Haute : mmWave FR2<br/>24–52 GHz (26/28 GHz)<br/>très haut débit, faible portée"]
  MI["⚖️ Moyenne : bande C 3,4–3,8 GHz<br/>compromis capacité / couverture"]
  LO["🔽 Basse : 600–900 MHz<br/>couverture large, indoor, IoT"]
  H --- MI --- LO`),
        points: [
          "FR2 : 24,25–27,5 ; 37–40,5 ; 42,5–43,5 ; 45,5–47 ; 47,2–50,2 ; 50,4–52,6 ; 66–76 ; 81–86 GHz. 28 GHz utilisé en industrie.",
          "Bande C : risque d'interférence DL/UL → **découplage** avec l'UL en **1,8 GHz**.",
          "Essais : 3,5 GHz (16 %), 26/28 GHz (19 %). Europe 3,4–3,8 GHz ; Chine 3,3–3,6 / 4,4–4,5 / 4,8–4,99 ; Japon 3,6–4,2 / 4,4–4,9 ; Corée 3,4–3,7 ; USA 3,1–3,55 (+3,7–4,2).",
        ],
      },
      {
        title: "NSA vs SA",
        simple: "**NSA** (*Non-Standalone*) : le **gNodeB** 5G s'appuie sur le **cœur 4G (EPC)** et l'eNodeB 4G sert d'**ancre** pour le contrôle. **SA** (*Standalone*) : le gNodeB se raccorde à un **nouveau cœur 5G (5GC / NGC)**. Le 3GPP a d'abord finalisé l'**option 3** (NSA, déc. 2017), la plus simple pour les opérateurs LTE.",
        diagram: M("Option 3 (NSA) et option 2 (SA)", `flowchart LR
  subgraph NSA["NSA — option 3"]
    U1["📱 UE"] --> EN["🗼 eNB (ancre contrôle)"] --> EPC["🏢 EPC 4G"]
    U1 --> GN1["🗼 gNB (données)"] --> EPC
  end
  subgraph SA["SA — option 2"]
    U2["📱 UE"] --> GN2["🗼 gNB"] --> C5["🏢 5GC (NGC)"]
  end`),
        points: [
          "Options NSA « assistées LTE » **3a, 4a, 7a, 8a** : le plan **usager** va directement du NR à l'EPC, le **contrôle** passe toujours par le RAN LTE.",
          "Spécifications SA : juin 2018 puis déc. 2018 (options 4 et 7) ; 12 options de migration au total (TDoc RP-161266).",
          "**MSA** (Multiple Stream Aggregation) : le terminal utilise plusieurs stations de base (même standard ou non).",
          "Les anciens réseaux **ne disparaissent pas** : LTE et NR coexisteront (LTE en bandes basses, NR en hautes), l'EPC évoluera vers le NGC.",
        ],
      },
    ],
    cheatsheet: [
      { term: "IMT-2020", def: "Nom UIT de la 5G (WRC-15)." },
      { term: "3 défis", def: "Très haut débit, connexions massives, très faible latence." },
      { term: "Chiffres", def: "10 Gb/s, 1 ms, ×1000 bande/surface, ×100 appareils, 99,999 %, −90 % énergie, 10 ans batterie." },
      { term: "eMBB / URLLC / mMTC", def: "Débit (4 ms, 500 km/h) / fiabilité-latence (0,5 ms) / massif (10 s)." },
      { term: "Codage", def: "LDPC données ; polaires contrôle." },
      { term: "Numérologie", def: "2ⁿ × 15 kHz ; porteuse jusqu'à 400 MHz." },
      { term: "FR1 / FR2", def: "< 6 GHz / mmWave 24–52 GHz (puis 71 GHz)." },
      { term: "Bande C", def: "3,4–3,8 GHz : bande de base 5G." },
      { term: "NSA", def: "gNB + EPC, ancre LTE ; option 3 d'abord." },
      { term: "SA", def: "gNB + 5GC (NGC)." },
      { term: "RedCap", def: "IoT milieu de gamme (Rel-17)." },
      { term: "6G (Rel-19)", def: "RIS, THz, ISAC." },
    ],
    flashcards: [
      { q: "Les 3 défis de la 5G ?", a: "**Très haut débit**, **connexions massives**, **très faible latence**." },
      { q: "Latence visée en 5G ?", a: "**1 ms** (URLLC : 0,5 ms sur le plan usager), contre ~50 ms avant." },
      { q: "eMBB, URLLC, mMTC : latences du plan usager en Rel-15 ?", a: "eMBB **4 ms**, URLLC **0,5 ms**, mMTC **10 s**." },
      { q: "Codes correcteurs de la 5G NR ?", a: "**LDPC** pour les données, **codes polaires** pour le contrôle." },
      { q: "Numérologie 5G ?", a: "Espacement **2ⁿ × 15 kHz** (15, 30, 60, 120, 240 kHz)." },
      { q: "FR1 et FR2 ?", a: "FR1 : **sous 6 GHz** ; FR2 : **ondes millimétriques** (24,25–52,6 GHz, étendu à 71 GHz)." },
      { q: "Bande de base de la 5G ?", a: "La **bande C, 3,5 GHz** (3,4–3,8 GHz en Europe)." },
      { q: "NSA vs SA ?", a: "**NSA** : gNB adossé à l'**EPC** 4G avec ancre LTE. **SA** : gNB relié au **cœur 5G**." },
      { q: "Quelle option NSA a été finalisée en premier ?", a: "L'**option 3** (déc. 2017)." },
      { q: "Qu'est-ce que RedCap ?", a: "**Reduced Capability** (Rel-17) : 5G pour IoT de milieu de gamme (wearables, capteurs industriels)." },
      { q: "Apports de la Rel-16 ?", a: "URLLC, spectre sans licence < 7 GHz, IAB, C-V2X, satellites, > 52,6 GHz, NOMA, économie d'énergie." },
    ],
    quiz: [
      { q: "Le débit crête visé par la 5G est d'environ :", options: ["100 Mb/s", "1 Gb/s", "10 Gb/s", "1 Tb/s"], answer: 2, explain: "Jusqu'à 10 Gb/s (10 à 100× la 4G)." },
      { q: "Un robot chirurgical à distance relève de :", options: ["eMBB", "URLLC", "mMTC", "NB-IoT"], answer: 1, explain: "Latence ultra-faible et fiabilité." },
      { q: "En NSA, la 5G utilise :", options: ["Le cœur 5GC", "Le cœur EPC 4G", "Aucun cœur", "Le NSS GSM"], answer: 1, explain: "Le gNB s'appuie sur l'EPC." },
      { q: "Les codes polaires servent :", options: ["Aux données", "Aux canaux de contrôle", "Au chiffrement", "À la compression"], answer: 1, explain: "Données = LDPC." },
      { q: "Pourquoi coupler l'UL de la bande C avec 1,8 GHz ?", options: ["Pour plus de débit DL", "Pour éviter l'interférence DL/UL et améliorer la couverture UL", "Pour le Wi-Fi", "Obligation légale"], answer: 1, explain: "Découplage des deux liens." },
      { type: "tf", q: "La 5G va faire disparaître rapidement les réseaux 4G.", answer: false, explain: "Coexistence pendant au moins une décennie." },
      { q: "La Rel-17 a étendu la NR jusqu'à :", options: ["52,6 GHz", "71 GHz", "100 GHz", "6 GHz"], answer: 1, explain: "Bande FR2-2." },
    ],
    written: [
      { q: "Pourquoi dit-on que la 5G est une technologie de rupture ? Présentez ses usages et ses chiffres-clés.", answer: "Elle n'améliore pas seulement le débit : elle est conçue **dès le départ** pour une multitude de cas d'usage, grand public et **B2B** (industrie, santé, transport), avec de nouveaux modèles économiques (slicing). Trois familles : **eMBB** (très haut débit, jusqu'à 10 Gb/s, mobilité 500 km/h), **URLLC** (latence 0,5–1 ms, 99,999 % de fiabilité : véhicules autonomes, chirurgie à distance), **mMTC** (connexions massives ×100, 10 ans de batterie). Chiffres : ×1000 de bande par surface, 100 % de couverture, −90 % d'énergie. Technologies : mmWave, massive MIMO/beamforming, SDN/NFV, IA, architecture modulaire orientée services." },
      { q: "Comparez les déploiements NSA et SA et justifiez le choix initial de l'option 3.", answer: "**NSA** : le gNB s'attache à l'**EPC** 4G ; l'eNB LTE sert d'**ancre** pour le plan de contrôle ; double connectivité LTE + NR ; options 3/3a/4/7… **SA** : gNB raccordé au **5GC** (AMF, SMF, UPF…), toutes les fonctions 5G (slicing de bout en bout, URLLC, SBA). L'**option 3** a été priorisée (spéc. déc. 2017) car c'est la plus facile pour un opérateur LTE : il réutilise son EPC et son RAN, ajoute des gNB pour le débit, et lance vite des services eMBB. Le SA vient ensuite (2018) pour les usages avancés." },
    ],
  });

  /* ───────────────────────── Chapitre 4 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "5gc",
    number: 4,
    title: "Cœur 5G, network slicing, edge et C-RAN",
    short: "5GC, slicing, C-RAN",
    overview: "Les fonctions réseau du **5GC** et leur architecture **orientée services (SBA)**, le déroulé d'une connexion, les différences 4G/5G, le **network slicing**, l'**edge computing**, puis l'accès radio : fonctions du **gNB**, découpage **CU / DU / RRH**, **C-RAN** (pool de BBU, fronthaul, CPRI/eCPRI), virtualisation, **O-RAN** et **RIC**.",
    bigPicture: "La 5G **casse le cœur monolithique** de la 4G en **petites fonctions logicielles** (AMF, SMF, UPF…) qui se découvrent et se parlent par **API** (SBA) et tournent sur des **serveurs standard**. Cela permet de les placer **près des usagers** (edge), de créer des **tranches** de réseau sur mesure (slicing), et de **centraliser/virtualiser** la station de base (C-RAN).",
    bigPictureDiagram: M("Cœur 5G orienté services (simplifié)", `flowchart LR
  UE["📱 UE"] -->|"Uu"| GNB["🗼 gNB"]
  GNB -->|"N2 (contrôle)"| AMF["🚪 AMF"]
  GNB -->|"N3 (données)"| UPF["📦 UPF"] -->|"N6"| DN["☁️ DN / Internet"]
  AMF --- SMF["🧩 SMF"]
  SMF -->|"N4"| UPF
  subgraph SBA["🔗 Bus de services (API)"]
    AUSF["🔐 AUSF"] --- UDM["🗄️ UDM"] --- PCF["📜 PCF"] --- NRF["📇 NRF"] --- NSSF["🍰 NSSF"] --- NEF["🔌 NEF"] --- AF["🧪 AF"]
  end
  AMF -.- SBA
  SMF -.- SBA`),
    sections: [
      {
        title: "Les fonctions du cœur 5G",
        simple: "Les fonctions du NGC héritent de l'EPC, mais sont **découpées par service**.",
        table: {
          headers: ["Fonction 5G", "Rôle", "Équivalent 4G"],
          rows: [
            ["**AMF**", "Accès et mobilité ; **point d'entrée unique** de l'UE ; sélection de tranche", "MME (partie mobilité)"],
            ["**SMF**", "Gestion des **sessions** selon la politique", "MME (sessions) + contrôle des GW"],
            ["**UPF**", "Transport du **trafic IP** UE ↔ réseaux externes", "S-GW + P-GW (plan usager)"],
            ["**AUSF**", "Serveur d'**authentification**", "HSS (partie auth)"],
            ["**UDM**", "Données et profils d'abonnés (fixe et mobile)", "**HSS**"],
            ["**PCF**", "Politiques (slicing, itinérance, mobilité)", "**PCRF**"],
            ["**NRF**", "**Registre** : enregistrement et découverte des NF par API", "nouveau"],
            ["**NSSF**", "Sélection de **tranche** de réseau", "nouveau"],
            ["**NEF**", "**Exposition** des capacités réseau aux tiers", "nouveau"],
            ["**AF**", "Fonction d'application", "–"],
          ],
        },
        diagram: M("Une connexion 5G pas à pas", `flowchart LR
  A["1️⃣ UE se connecte<br/>via le RAN 5G"] --> B["2️⃣ AMF : point<br/>d'entrée unique"] --> C["3️⃣ AUSF authentifie<br/>(avec UDM)"] --> D["4️⃣ AMF choisit<br/>la SMF selon le service"] --> E["5️⃣ SMF configure l'UPF<br/>(politique PCF)"] --> F["6️⃣ UPF transporte<br/>les données vers le DN"]`),
        examTip: "Moyen mnémo : **AMF = « A »ccès**, **SMF = « S »ession**, **UPF = « U »sager**, **UDM ≈ HSS**, **PCF ≈ PCRF**.",
      },
      {
        title: "4G vs 5G : du monolithe aux services",
        simple: "En 4G, l'**EPC monolithique** est centralisé, loin des eNodeB, sur du matériel spécialisé : difficile d'avoir haut débit et faible latence de bout en bout. En 5G, chaque fonction est **indépendante**, sur **serveurs standard**, et peut être **colocalisée** avec les applications dans un **data center de périphérie**.",
        diagram: M("Centralisé vs décentralisé", `flowchart TB
  subgraph G4["4G"]
    e4["🗼 eNB"] -->|"long chemin"| epc["🏢 EPC monolithique<br/>centralisé, matériel dédié"]
  end
  subgraph G5["5G"]
    g5["🗼 gNB"] --> edge["🏠 Edge : UPF + appli<br/>serveurs standard"]
    edge -.-> core["☁️ Fonctions de contrôle<br/>dans le cloud"]
  end`),
        points: [
          "L'architecture 5G est **plus complexe en coulisses**, mais s'adapte à beaucoup plus d'usages.",
        ],
      },
      {
        title: "Network slicing",
        simple: "Le **slicing** découpe **virtuellement** un réseau physique en plusieurs **tranches** logiques, chacune optimisée pour un usage. Certaines fonctions peuvent même **manquer** dans une tranche (pas de voix pour une tranche IoT).",
        diagram: M("Un réseau physique, plusieurs tranches", `flowchart LR
  PHY["🏗️ Infrastructure physique unique"] --> S1["📺 Tranche eMBB<br/>haut débit (vidéo)"]
  PHY --> S2["🚗 Tranche URLLC<br/>faible latence (voiture, santé)"]
  PHY --> S3["🌡️ Tranche mMTC<br/>millions de capteurs"]`),
        points: [
          "Avantage : un usage massif **ne dégrade pas** les autres (l'hôpital n'est pas ralenti par la vidéo YouTube d'un particulier).",
          "Expérience **Orange / Ericsson** sur piste automobile : une tranche **faible latence** pour le transport intelligent et une tranche **haut débit** pour le divertissement des passagers, **simultanément**, sans interférence.",
          "Nouvelles **sources de revenus** pour les opérateurs.",
        ],
      },
      {
        title: "Edge computing",
        simple: "De petits **data centers à la périphérie**, près des antennes : on apporte le contenu **une seule fois** à la tour puis on le distribue à 100 abonnés, au lieu de le transporter 100 fois depuis le cloud central. Pour les applis interactives, le **délai** chute.",
        diagram: M("Cloud central vs edge", `flowchart LR
  subgraph AV["❌ Sans edge"]
    c1["☁️ Cloud central"] -->|"100 flux identiques"| t1["🗼 Tour"] --> u1["👥 100 abonnés"]
  end
  subgraph AP["✅ Avec edge"]
    c2["☁️ Cloud"] -->|"1 seule copie"| t2["🗼 Tour + cache edge"] --> u2["👥 100 abonnés"]
  end`),
      },
      {
        title: "La station de base 5G : gNB, CU et DU",
        simple: "Le gNB peut se découper en **gNB-CU** (unité centralisée) et **gNB-DU** (unité distribuée), plus la tête radio **RRH**. Selon la Rel-15 : **CU = RRC/SDAP + PDCP**, **DU = RLC + MAC + PHY**.",
        diagram: M("Pile du gNB et découpage CU / DU", `flowchart TB
  subgraph CU["🏢 gNB-CU (centralisé, virtualisable)"]
    RRC["RRC (contrôle)"]
    SDAP["SDAP : flux QoS → support radio"]
    PDCP["PDCP : n° de séquence, compression,<br/>chiffrement/intégrité, dédoublonnage,<br/>double connectivité, duplication"]
  end
  subgraph DU["🗼 gNB-DU (distribué)"]
    RLC["RLC : segmentation, modes UM/AM, ARQ"]
    MAC["MAC : canaux logiques ↔ transport,<br/>multiplexage, HARQ, priorités"]
    PHY["PHY : modulation / démodulation"]
  end
  RRH["📡 RRH : chaîne RF"]
  CU --> DU --> RRH`),
        points: [
          "Fonctions du gNB : **RRM** (contrôle du support radio, admission, mobilité, ordonnancement), compression IP, chiffrement, sélection de l'AMF, routage vers l'UPF et l'AMF, mesures, diffusion des **SIB**, marquage **DSCP**, slicing, QoS, partage RAN, double connectivité, interfonctionnement NR/LTE.",
          "En pratique, le gNB reste **mono-constructeur** même découpé.",
        ],
      },
      {
        title: "C-RAN : centraliser la bande de base",
        simple: "RAN traditionnel : **RRH + BBU** sur chaque site. **C-RAN** : on **découple** les BBU des antennes et on les **mutualise** dans des **pools** centralisés ; les RRH y sont reliées par le **fronthaul**.",
        diagram: M("Architecture C-RAN", `flowchart LR
  R1["📡 RRH site 1"] -->|"fronthaul<br/>CPRI / eCPRI"| POOL["🏭 Pool de BBU<br/>(10 à 1000 RRH par pool)"]
  R2["📡 RRH site 2"] --> POOL
  R3["📡 RRH site N"] --> POOL
  POOL -->|"backhaul"| CORE["🏢 Cœur 5G"]`),
        table: {
          headers: ["Composant", "Rôle"],
          rows: [
            ["**RRH**", "Fonctions radio : conversion RF, amplification, filtrage, CAN/CNA"],
            ["**Pool de BBU**", "Traitement bande de base centralisé, partagé entre sites ; gains d'utilisation et de coût"],
            ["**Fronthaul**", "Liens RRH ↔ BBU : fibre, sans fil, mmWave ; protocole **CPRI**"],
          ],
        },
        points: [
          "**CPRI** (Common Public Radio Interface ; Nokia, Huawei, Ericsson, NEC) : sépare bande de base et RF ; spécifications publiques et gratuites. Son débit (symboles I/Q) explose avec la **bande** et le **nombre d'antennes** (massive MIMO).",
          "**eCPRI** : fronthaul 5G sur **Ethernet**, moins de bande passante, plus de flexibilité.",
        ],
        examTip: "Le problème du CPRI en 5G : larges bandes + massive MIMO → débit fronthaul énorme → d'où **eCPRI** et les découpages fonctionnels CU/DU.",
      },
      {
        title: "Virtualisation, O-RAN et RIC",
        simple: "Sauf la RRH, **CU et DU sont virtualisables** (NFV de l'ETSI). L'OSS/BSS utilise le gabarit **NST** de la tranche pour demander à l'**orchestrateur (MANO / ONAP)** de gérer l'instance. L'**alliance O-RAN** normalise la gestion du slice RAN avec deux contrôleurs **RIC**.",
        diagram: M("Orchestration du RAN virtualisé", `flowchart TB
  OSS["📋 OSS/BSS<br/>gabarit NST du slice"] --> MANO["🎼 Orchestrateur<br/>MANO / ONAP"]
  MANO --> NRT["🐢 RIC non-RT<br/>SLA, supervision,<br/>déployer / mettre à l'échelle / libérer"]
  NRT --> NEAR["⚡ RIC near-RT<br/>RRM : découpage CU / DU"]
  NEAR --> RAN["🗼 gNB-CU / gNB-DU virtualisés"]`),
        points: [
          "Partage : louer la station de base à des **opérateurs virtuels** ou des entreprises (**DAS** dédié) ; **Shared RAN** relié aux cœurs de plusieurs opérateurs (**MOCN**).",
          "Défis RRM du C-RAN : gestion du **spectre**, **ICIC**, **ordonnancement** des paquets (RB par bearer), contrôle de bearer, admission, mobilité.",
        ],
      },
    ],
    cheatsheet: [
      { term: "SBA", def: "Architecture orientée services : NF qui se découvrent (NRF) et dialoguent par API." },
      { term: "AMF", def: "Accès, mobilité, point d'entrée unique, sélection de tranche." },
      { term: "SMF / UPF", def: "Sessions / transport du trafic IP." },
      { term: "AUSF / UDM", def: "Authentification / données abonnés (≈ HSS)." },
      { term: "PCF", def: "Politiques (≈ PCRF)." },
      { term: "NRF / NSSF / NEF", def: "Registre / sélection de tranche / exposition aux tiers." },
      { term: "Slicing", def: "Tranches logiques sur une infrastructure physique." },
      { term: "Edge", def: "Data centers près des antennes : latence ↓, trafic backhaul ↓." },
      { term: "CU / DU", def: "CU : RRC, SDAP, PDCP. DU : RLC, MAC, PHY." },
      { term: "C-RAN", def: "BBU mutualisées en pool, RRH reliées par fronthaul." },
      { term: "CPRI / eCPRI", def: "Fronthaul I/Q / version Ethernet allégée." },
      { term: "RIC", def: "Non-RT (SLA, cycle de vie) ; near-RT (RRM)." },
    ],
    flashcards: [
      { q: "Point d'entrée unique de l'UE dans le cœur 5G ?", a: "L'**AMF** (Access and Mobility Management Function)." },
      { q: "Quelle fonction transporte les données de l'utilisateur ?", a: "L'**UPF** (User Plane Function)." },
      { q: "Équivalent 5G du HSS ?", a: "L'**UDM** (Unified Data Management), avec l'**AUSF** pour l'authentification." },
      { q: "Rôle de la NRF ?", a: "**Registre** des fonctions réseau : enregistrement et **découverte** pour communiquer par API." },
      { q: "Qu'est-ce que le network slicing ?", a: "Le découpage **virtuel** d'un réseau physique en **tranches logiques** optimisées par usage (eMBB, URLLC, mMTC)." },
      { q: "Pourquoi l'edge computing réduit-il la charge ?", a: "Le contenu est apporté **une fois** à la périphérie puis servi localement aux abonnés, au lieu de N transferts depuis le cloud central." },
      { q: "Découpage CU / DU en Rel-15 ?", a: "**CU** : RRC/SDAP + PDCP. **DU** : RLC + MAC + PHY." },
      { q: "Rôle de SDAP ?", a: "Associer la **QoS d'un flux IP** au **support radio** et marquer l'identité QoS en UL." },
      { q: "Principe du C-RAN ?", a: "**Découpler** les BBU des antennes et les **mutualiser** dans des **pools** centralisés reliés aux RRH par le **fronthaul**." },
      { q: "Pourquoi eCPRI ?", a: "Le CPRI (I/Q) devient énorme avec les larges bandes et le massive MIMO ; **eCPRI** passe sur **Ethernet** avec moins de bande passante." },
      { q: "RIC non-RT vs near-RT ?", a: "**Non-RT** : respect du SLA, déploiement/mise à l'échelle/libération. **Near-RT** : gestion RRM et découpage CU/DU." },
    ],
    quiz: [
      { q: "La sélection de la SMF est faite par :", options: ["L'UPF", "L'AMF", "La NRF", "Le gNB"], answer: 1, explain: "L'AMF choisit la SMF selon le service demandé." },
      { q: "L'équivalent 5G du PCRF est :", options: ["PCF", "UDM", "NEF", "AUSF"], answer: 0, explain: "Policy Control Function." },
      { q: "Dans le gNB, PDCP appartient à :", options: ["La DU", "La CU", "La RRH", "L'UPF"], answer: 1, explain: "CU : RRC/SDAP + PDCP." },
      { q: "Un pool de BBU peut servir :", options: ["1 RRH", "2 à 5 RRH", "10 à 1000 RRH", "Uniquement des eNB"], answer: 2, explain: "Chiffre du cours." },
      { q: "Le fronthaul relie :", options: ["gNB et cœur", "RRH et pool de BBU", "AMF et SMF", "UE et gNB"], answer: 1, explain: "Backhaul = vers le cœur." },
      { type: "tf", q: "Dans une tranche dédiée à l'IoT, la fonction voix peut ne pas exister.", answer: true, explain: "Chaque tranche n'embarque que ce dont elle a besoin." },
      { q: "Quelle fonction expose les capacités du réseau aux applications tierces ?", options: ["NRF", "NEF", "NSSF", "AF"], answer: 1, explain: "Network Exposure Function." },
      { q: "Ce qui n'est PAS virtualisable dans le gNB :", options: ["gNB-CU", "gNB-DU", "La tête radio (RRH)", "PDCP"], answer: 2, explain: "La chaîne RF reste physique." },
    ],
    written: [
      { q: "Comparez l'architecture du cœur 4G (EPC) et du cœur 5G (5GC) et donnez les correspondances.", answer: "**EPC** : monolithique, centralisé, matériel spécialisé, loin des eNB → latence et débit de bout en bout limités. **5GC** : **SBA**, fonctions indépendantes sur serveurs standard, découvertes via **NRF** et reliées par API, déployables à l'**edge**. Correspondances : **MME → AMF** (accès/mobilité) **+ SMF** (sessions) ; **S-GW/P-GW (plan usager) → UPF** ; **HSS → UDM + AUSF** ; **PCRF → PCF** ; nouvelles fonctions : **NRF, NSSF** (slicing), **NEF** (exposition), **AF**. Cette décomposition permet le **network slicing** et l'edge computing." },
      { q: "Expliquez le C-RAN, ses composants, ses avantages et ses défis (fronthaul, CPRI).", answer: "**RAN classique** : RRH + BBU colocalisés sur chaque site ; ne suffit plus pour les débits, la latence et la QoS de la 5G. **C-RAN** : on découple les BBU des antennes et on les mutualise dans des **pools** (10 à 1000 RRH par pool). Composants : **RRH** (RF, amplification, filtrage, CAN/CNA), **pool de BBU** (traitement bande de base centralisé), **fronthaul** (fibre, sans fil, mmWave) avec **CPRI**. Avantages : gains d'utilisation des ressources, économies, coordination facilitée (ICIC), virtualisation (CU/DU), partage (MOCN, DAS). Défis : le débit CPRI (I/Q) explose avec la bande et le massive MIMO → **eCPRI** sur Ethernet et découpages fonctionnels CU/DU ; RRM centralisé (spectre, ICIC, ordonnancement, admission, mobilité) ; orchestration (MANO/ONAP, RIC non-RT/near-RT de l'O-RAN)." },
    ],
  });
})();
