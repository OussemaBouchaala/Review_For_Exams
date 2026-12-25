/* Entrepreneuriat : Design Thinking & Innovation (RT5, examen final). Source : cours Dr. N. Abdelmoula + supports d'étapes. */
(() => {
  const M = (caption, content) => ({ type: "mermaid", caption, content });
  const S = "entrepreneuriat";

  StudyHub.registerSubject({
    id: S,
    term: "exam",
    hue: 330,
    lang: "fr",
    emoji: "💡",
    code: "RT5 · INSAT",
    title: "Entrepreneuriat : Design Thinking & Innovation",
    description: "Le Design Thinking de bout en bout : empathie (carte d'empathie, persona, parcours), définir (benchmark, carte de positionnement, USP, POV, HMW), idéation (10 types d'innovation, créativité, roue de faisabilité, BMC, Lean Canvas, VPC), prototype et test (6 chapeaux), pitch, ACV et grille de scoring.",
    studyPlan: [
      "Chapitre 1 : retiens la philosophie (**partir de l'humain**, IDEO), l'opposition **innovation rigide / organique**, **durable / régénératif**, et les **5 étapes** du DT.",
      "Sache **construire** chaque outil d'empathie et de définition : carte d'empathie (dit / pense / fait / ressent), persona, parcours utilisateur, **POV** et **HMW** avec leurs phrases-types.",
      "Chapitre 2 : les **9 blocs du BMC**, les blocs du **Lean Canvas**, les 2 côtés du **VPC**, la **roue de la faisabilité** (unique, scalable, profitable).",
      "Chapitre 3 : types de prototypes, test avec les **6 chapeaux**, structure du **pitch** et la **grille de scoring** (40/20/20/10/10).",
    ],
    chapters: [],
  });

  /* ───────────────────────── Chapitre 1 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "empathie",
    number: 1,
    title: "Design Thinking : empathie et définition du problème",
    short: "Empathie & Définir",
    overview: "Origine du Design Thinking, innovation rigide vs organique, durable vs régénératif, les 5 étapes, puis les outils de l'**empathie** (carte d'empathie, persona, parcours utilisateur) et de la **définition** (persona approfondi, benchmark, carte de positionnement, USP, POV, HMW).",
    bigPicture: "« **Don't start with technology. Start with humans.** » (David Kelley, IDEO). Le Design Thinking marie **rigueur scientifique** (analyse, prototypage, tests) et **créativité radicale** (empathie, idées folles, collaboration). On comprend d'abord l'utilisateur, on formule **son** problème, puis on imagine, prototype et teste, en **itérant**.",
    bigPictureDiagram: M("Les 5 étapes du Design Thinking (itératives)", `flowchart LR
  E["❤️ 1. Empathie<br/>comprendre l'utilisateur"] --> D["🎯 2. Définir<br/>POV · HMW"] --> I["💡 3. Idéation<br/>idées folles"] --> P["🛠️ 4. Prototype<br/>rendre tangible"] --> T["🧪 5. Test<br/>retours"]
  T -.->|"itérer"| E
  T -.-> I`),
    sections: [
      {
        title: "Origine : partir de l'humain",
        simple: "Dans les années 1980, **David Kelley et Tim Brown** (IDEO, Stanford) ont inversé la logique : **ne pas partir de la technologie mais de l'humain**.",
        diagram: M("Deux logiques d'innovation", `flowchart LR
  subgraph AV["❌ Logique techno"]
    t1["🔧 Technologie brillante"] --> t2["📦 Produit"] --> t3["🤷 Cherche des clients"]
  end
  subgraph DT["✅ Design Thinking"]
    h1["🙋 Humain : besoins, désirs"] --> h2["💡 Solution"] --> h3["🔧 Technologie adaptée"]
  end`),
        points: [
          "**Rigueur scientifique** : analyse, prototypage, tests.",
          "**Créativité radicale** : empathie, idées folles, collaboration.",
        ],
      },
      {
        title: "Innovation rigide vs innovation organique",
        simple: "L'innovation **rigide** suit un plan figé (sécurité, contrôle, mais peu d'innovation et risque de livrer une solution inadaptée). L'innovation **organique** crée un **cadre** (fablab, hackathon) d'où les solutions **émergent** (créativité, solutions adaptées, engagement collectif, mais moins de contrôle).",
        table: {
          headers: ["", "📏 Rigide (planification)", "🌿 Organique (émergence)"],
          rows: [
            ["Exemples", "Automobile traditionnelle (plan figé sur des années), projet *waterfall*, urbanisme classique", "Hackathon/fablab, méthode agile (Scrum, DT), urbanisme participatif"],
            ["Avantage", "Sécurité, contrôle", "Créativité, solutions adaptées, engagement collectif"],
            ["Limite", "Peu d'innovation, solution inadaptée", "Moins de contrôle"],
          ],
        },
        diagram: M("Durable vs régénératif", `flowchart LR
  D["🌱 Durable<br/>réduire les impacts négatifs<br/>limiter la consommation<br/>ralentir les dégâts"] --> R["🌍 Régénératif<br/>restaurer · renouveler<br/>renforcer les systèmes sociaux,<br/>économiques, écologiques"]`),
        examTip: "Le régénératif va **au-delà** du durable : ne pas seulement nuire moins, mais **réparer et renforcer**.",
      },
      {
        title: "Étape 1 : l'empathie",
        simple: "Au lieu de partir d'une technologie, on établit une **empathie profonde** avec les utilisateurs pour trouver leurs **besoins et désirs**. Phrase à compléter : « Nos utilisateurs ont besoin d'un meilleur moyen de ___ pour ___. »",
        diagram: M("Les 3 outils de l'empathie", `flowchart LR
  T["🔎 Terrain<br/>interviews · observations"] --> EM["🗺️ Carte d'empathie<br/>dit · pense · fait · ressent"]
  T --> PE["👤 Persona<br/>utilisateur type"]
  T --> UJ["🧭 Parcours utilisateur<br/>étapes · émotions · frictions"]
  EM & PE & UJ --> B["🎯 Besoins, frustrations,<br/>motivations"]`),
        diagrams: [
          M("La carte d'empathie", `flowchart TB
  U(("🙋 Utilisateur"))
  U --- DI["💬 DIT<br/>citations"]
  U --- PE["💭 PENSE<br/>croyances, soucis"]
  U --- FA["🏃 FAIT<br/>actions, comportements"]
  U --- RE["❤️ RESSENT<br/>émotions"]
  U --- PA["😣 Frustrations (pains)"]
  U --- GA["😀 Motivations (gains)"]`),
          M("Parcours utilisateur : repérer les frictions", `flowchart LR
  a["1️⃣ Découvrir"] --> b["2️⃣ Chercher"] --> c["3️⃣ Choisir"] --> d["4️⃣ Utiliser"] --> e["5️⃣ Après"]
  b -.-> f1["😣 friction"]
  d -.-> f2["😣 friction"]
  f1 & f2 -.-> o["💡 opportunités<br/>d'amélioration"]`),
        ],
        table: {
          headers: ["Outil", "Ce qu'il décrit", "Objectif"],
          rows: [
            ["**Carte d'empathie**", "Ce que l'utilisateur dit, pense, fait, ressent", "Besoins, émotions, frustrations, motivations"],
            ["**Persona**", "Profil type : caractéristiques, objectifs, besoins, comportements, difficultés", "Donner un **visage concret** ; éviter l'utilisateur abstrait"],
            ["**User Journey Map**", "Étapes, actions, émotions, difficultés vers un objectif (B2C ou B2B)", "Identifier les **points de friction** et les **opportunités**"],
          ],
        },
      },
      {
        title: "Étape 2 : définir (persona, benchmark, positionnement)",
        simple: "Objectif : formuler un **problème utilisateur précis** à partir des données d'empathie. Démarche : approfondir le persona et analyser les offres existantes → trouver un **besoin mal satisfait** → formuler **POV** puis **HMW**.",
        diagram: M("La démarche de l'étape Définir", `flowchart LR
  P["👤 Persona approfondi<br/>objectifs · décisions ·<br/>défis · besoin prioritaire"] --> B["📊 Benchmark<br/>3 à 5 offres comparées"] --> C["🗺️ Carte de<br/>positionnement<br/>2 axes"] --> U["⭐ USP<br/>hypothèse de<br/>différenciation"] --> POV["🎯 POV"] --> HMW["❓ HMW"]`),
        points: [
          "**Persona approfondi** : objectifs liés au rôle, décisions et critères, défis et conséquences, **besoin prioritaire** étayé par des données. En **B2B**, distinguer l'**utilisateur** de l'**acheteur/décideur**.",
          "**Benchmark** : comparer **3 à 5 offres** selon des critères issus du persona (coût, accessibilité, fiabilité, facilité d'usage, impact environnemental) ; matrice **sourcée** + conclusion sur le besoin mal couvert.",
          "**Carte de positionnement** : 2 axes pertinents pour le persona ; un **espace libre** = piste à confronter au terrain.",
          "**USP** (*Unique Selling Proposition*) : croise besoin mal couvert, limite des offres actuelles, apport distinctif. « Pour [persona], l'apport recherché est [bénéfice], face à [limite observée]. »",
        ],
      },
      {
        title: "POV et HMW",
        simple: "Le **POV** (*Point of View*) formule le problème **du point de vue de l'utilisateur**. Le **HMW** (*How Might We*, « Comment pourrions-nous… ? ») le transforme en **question ouverte** qui lance l'idéation.",
        diagram: M("Du POV à la question HMW", `flowchart LR
  P["🎯 POV<br/>[Persona en situation] a besoin de<br/>[résultat] parce que [insight étayé]"] --> H["❓ HMW<br/>Comment pourrions-nous aider [persona]<br/>à [résultat], en tenant compte<br/>de [contrainte] ?"] --> I["💡 Idéation"]`),
        table: {
          headers: ["", "Exemple du cours (tri au restaurant universitaire)"],
          rows: [
            ["**POV**", "Une étudiante qui débarrasse son plateau **a besoin** d'identifier rapidement le geste de tri adapté, **car** les indications lui semblent ambiguës lorsqu'elle doit libérer le passage."],
            ["**HMW**", "Comment pourrions-nous aider les usagers à trier correctement leur plateau **sans ralentir** le débarrassage ?"],
          ],
        },
        points: [
          "POV = **Utilisateur** (qui ?) + **Besoin** (de quoi ?) + **Insight** (pourquoi ? quelle découverte l'explique ?).",
          "Un bon HMW est **centré sur l'utilisateur**, **assez ouvert** (plusieurs solutions) et **assez précis** (lié au problème).",
        ],
        examTip: "Piège : un HMW qui contient déjà la solution (« Comment pourrions-nous créer une appli… ? ») est **trop fermé**.",
      },
    ],
    cheatsheet: [
      { term: "Design Thinking", def: "Partir de l'humain ; rigueur scientifique + créativité radicale (Kelley & Brown, IDEO, années 80)." },
      { term: "5 étapes", def: "Empathie, Définir, Idéation, Prototype, Test (itératif)." },
      { term: "Innovation rigide", def: "Plan figé : sécurité, contrôle ; peu d'innovation." },
      { term: "Innovation organique", def: "Cadre (hackathon, fablab) d'où émergent les solutions." },
      { term: "Régénératif", def: "Au-delà du durable : restaurer, renouveler, renforcer." },
      { term: "Carte d'empathie", def: "Dit, pense, fait, ressent (+ frustrations, motivations)." },
      { term: "Persona", def: "Utilisateur type construit à partir des données." },
      { term: "User Journey Map", def: "Étapes, actions, émotions, frictions, opportunités." },
      { term: "USP", def: "Proposition de valeur distinctive." },
      { term: "POV", def: "[Persona] a besoin de [résultat] parce que [insight]." },
      { term: "HMW", def: "Comment pourrions-nous aider [persona] à [résultat] en tenant compte de [contrainte] ?" },
    ],
    flashcards: [
      { q: "Citation clé de David Kelley (IDEO) ?", a: "« **Don't start with technology. Start with humans.** »" },
      { q: "Que marie le Design Thinking ?", a: "La **rigueur scientifique** (analyse, prototypage, tests) et la **créativité radicale** (empathie, idées folles, collaboration)." },
      { q: "Les 5 étapes du DT ?", a: "**Empathie, Définir, Idéation, Prototype, Test.**" },
      { q: "Innovation rigide : avantage et limite ?", a: "Avantage : **sécurité, contrôle**. Limite : **peu d'innovation**, risque de livrer une solution inadaptée." },
      { q: "Durable vs régénératif ?", a: "Durable : réduire, limiter, ralentir les dégâts. Régénératif : **restaurer, renouveler, renforcer** les systèmes." },
      { q: "Les 4 quadrants de la carte d'empathie ?", a: "Ce que l'utilisateur **dit, pense, fait, ressent**." },
      { q: "Objectif du persona ?", a: "Donner un **visage concret** au public cible ; éviter de concevoir pour un utilisateur abstrait." },
      { q: "Objectif du parcours utilisateur ?", a: "Identifier les **points de friction** et les **opportunités d'amélioration**." },
      { q: "Structure du POV ?", a: "**[Persona en situation] a besoin de [résultat] parce que [insight étayé par les données].**" },
      { q: "Qualités d'un bon HMW ?", a: "Centré sur l'utilisateur, **assez ouvert** pour plusieurs solutions, **assez précis** pour rester lié au problème." },
      { q: "Combien d'offres compare-t-on dans le benchmark ?", a: "**3 à 5** offres ou pratiques, selon des critères issus du persona." },
      { q: "En B2B, quelle distinction faire dans le persona ?", a: "Distinguer l'**utilisateur** de l'**acheteur / décideur** si leurs attentes diffèrent." },
    ],
    quiz: [
      { q: "Qui a popularisé le Design Thinking ?", options: ["Steve Jobs", "David Kelley et Tim Brown (IDEO)", "Alexander Osterwalder", "Eric Ries"], answer: 1, explain: "Années 1980, IDEO / Stanford." },
      { q: "Un hackathon est un exemple d'innovation :", options: ["Rigide", "Organique", "Waterfall", "Planifiée"], answer: 1, explain: "Cadre qui favorise l'émergence créative." },
      { q: "« Ce que l'utilisateur ressent » appartient à :", options: ["Persona", "Carte d'empathie", "Lean Canvas", "HMW"], answer: 1, explain: "Dit, pense, fait, **ressent**." },
      { q: "Quelle question est un bon HMW ?", options: ["Comment pourrions-nous développer une appli de tri ?", "Comment pourrions-nous aider les usagers à trier sans ralentir le débarrassage ?", "Pourquoi les gens trient-ils mal ?", "Faut-il plus de poubelles ?"], answer: 1, explain: "Centré utilisateur, ouvert, précis, sans imposer la solution." },
      { q: "Le POV relie :", options: ["Coûts et revenus", "Utilisateur, besoin, insight", "Problème et solution technique", "Canaux et segments"], answer: 1, explain: "Utilisateur + besoin + insight." },
      { q: "Un espace libre sur la carte de positionnement est :", options: ["Une preuve de marché", "Une piste à confronter au terrain", "Une erreur d'analyse", "L'USP finale"], answer: 1, explain: "Une **piste**, à vérifier avec des données de terrain." },
      { type: "tf", q: "Le régénératif se limite à réduire les impacts négatifs.", answer: false, explain: "Ça, c'est le durable. Le régénératif restaure et renforce." },
      { q: "Le parcours utilisateur sert surtout à :", options: ["Calculer les coûts", "Trouver les points de friction", "Choisir les axes du positionnement", "Écrire le pitch"], answer: 1, explain: "Frictions et opportunités tout au long de l'expérience." },
    ],
    written: [
      { q: "Vous travaillez sur le gaspillage alimentaire au restaurant universitaire. Décrivez votre démarche des étapes Empathie et Définir, outils à l'appui.", answer: "**Empathie** : enquête de terrain (interviews d'étudiants, observation des plateaux). **Carte d'empathie** : dit (« les portions sont trop grandes »), pense, fait (jette le pain), ressent (culpabilité, pressé). **Persona** : « Amira, 21 ans, déjeune en 20 min entre deux cours… ». **Parcours** : file → choix → repas → débarrassage, frictions au choix des portions et au tri. **Définir** : persona approfondi (besoin prioritaire étayé par les données), **benchmark** de 3 à 5 pratiques (portions fixes, self-service, applis anti-gaspi) selon coût, facilité, impact ; **carte de positionnement** (personnalisation × rapidité) ; **USP** ; **POV** : « Amira, pressée, a besoin d'adapter sa portion à sa faim parce qu'elle jette 30 % de son plateau » ; **HMW** : « Comment pourrions-nous aider les étudiants à adapter leur portion sans allonger la file ? »." },
      { q: "Opposez innovation rigide et organique, puis durable et régénératif. Où se place le Design Thinking ?", answer: "**Rigide** : tout planifié à l'avance (automobile traditionnelle, waterfall, urbanisme classique) ; sécurité et contrôle mais peu d'innovation et risque de solution inadaptée. **Organique** : on crée un cadre (fablab, hackathon) et les solutions émergent (agile, urbanisme participatif) ; créativité, solutions adaptées, engagement, mais moins de contrôle. **Durable** : réduire, limiter, ralentir les dégâts. **Régénératif** : restaurer, renouveler, renforcer les systèmes sociaux, économiques et écologiques. Le DT est une démarche **organique et itérative**, centrée sur l'humain, qui vise des solutions **durables voire régénératives** (cf. ODD dans le pitch)." },
    ],
  });

  /* ───────────────────────── Chapitre 2 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "ideation",
    number: 2,
    title: "Idéation et modèles d'affaires",
    short: "Idéation & BM",
    overview: "La phase où (presque) tout est permis : créativité, **10 types d'innovation**, techniques de créativité, puis le tri par la **roue de la faisabilité** et la modélisation avec le **Business Model Canvas**, le **Lean Canvas** et le **Value Proposition Canvas**.",
    bigPicture: "On **diverge** d'abord (le plus d'idées possible, même folles), puis on **converge** : la roue de la faisabilité garde les idées **uniques, scalables, profitables**, et les canevas (BMC / Lean Canvas / VPC) vérifient qu'il existe un **modèle d'affaires** cohérent.",
    bigPictureDiagram: M("Diverger puis converger", `flowchart LR
  H["❓ HMW"] --> DV["🌈 Diverger<br/>brainstorming, idées folles"] --> CV["🎯 Converger<br/>roue de la faisabilité"] --> BM["📋 Modèle d'affaires<br/>BMC · Lean · VPC"]`),
    sections: [
      {
        title: "Créativité et 10 types d'innovation",
        simple: "L'innovation n'est pas que technologique. Le modèle des **10 types d'innovation** (Doblin) les range en 3 familles : la **configuration** (comment l'entreprise fonctionne), l'**offre** (ce qu'elle vend), l'**expérience** (comment le client la vit).",
        diagram: M("Les 10 types d'innovation (Doblin)", `flowchart TB
  I(("💡 10 types"))
  I --> C["⚙️ Configuration"]
  I --> O["📦 Offre"]
  I --> E["😀 Expérience"]
  C --> c1["Modèle de profit"] & c2["Réseau / partenariats"] & c3["Structure"] & c4["Processus"]
  O --> o1["Performance produit"] & o2["Système de produits"]
  E --> e1["Service"] & e2["Canal"] & e3["Marque"] & e4["Engagement client"]`),
        examTip: "Plus une innovation **combine plusieurs types**, plus elle est difficile à copier.",
      },
      {
        title: "Techniques de créativité",
        simple: "En idéation, on suspend le jugement : **la quantité amène la qualité**. Quelques techniques classiques pour générer des idées à partir du HMW.",
        diagram: M("Boîte à outils de créativité", `flowchart LR
  T(("🧰 Techniques")) --> B["🌪️ Brainstorming<br/>quantité, pas de critique"]
  T --> MM["🕸️ Carte mentale<br/>associations"]
  T --> SC["🔁 SCAMPER<br/>Substituer, Combiner, Adapter,<br/>Modifier, autre usage, Éliminer, Inverser"]
  T --> W["🙃 Inversion<br/>« comment empirer le problème ? »"]
  T --> CR["🃏 Crazy 8<br/>8 idées en 8 min"]`),
        points: [
          "Règles d'or : **pas de critique**, **rebondir** sur les idées des autres, viser la **quantité**, encourager les idées **folles**.",
        ],
      },
      {
        title: "La roue de la faisabilité",
        simple: "Pour trier les idées, on vérifie qu'elles mènent à un business **UNIQUE, SCALABLE, PROFITABLE** : différenciant, capable de grandir, rentable.",
        diagram: M("Les 3 objectifs de la roue de la faisabilité", `flowchart LR
  ID["💡 Idée"] --> U{"⭐ Unique ?<br/>différent, difficile à copier"}
  U -->|oui| S{"📈 Scalable ?<br/>peut grandir sans coût<br/>proportionnel"}
  S -->|oui| P{"💰 Profitable ?<br/>revenus > coûts"}
  P -->|oui| OK["✅ Idée retenue"]
  U -->|non| R["🔄 Retravailler"]
  S -->|non| R
  P -->|non| R`),
      },
      {
        title: "Business Model Canvas (BMC)",
        simple: "Le **BMC** (Osterwalder) décrit en **9 blocs** comment une entreprise **crée, délivre et capte** de la valeur. À droite : le **client** (désirabilité) ; à gauche : l'**infrastructure** (faisabilité) ; en bas : **l'argent** (viabilité).",
        diagram: M("Les 9 blocs du BMC", `flowchart LR
  KP["🤝 Partenaires clés"] --> KA["⚙️ Activités clés"] --> VP["🎁 Proposition<br/>de valeur"]
  KR["🧱 Ressources clés"] --> VP
  VP --> CR["💞 Relation client"] --> CS["👥 Segments<br/>de clients"]
  VP --> CH["🚚 Canaux"] --> CS
  KA -.-> C["💸 Structure de coûts"]
  CS -.-> R["💰 Flux de revenus"]`),
        table: {
          headers: ["Côté", "Blocs"],
          rows: [
            ["Client (désirable)", "Segments, proposition de valeur, canaux, relation client"],
            ["Infrastructure (faisable)", "Activités, ressources, partenaires clés"],
            ["Finances (viable)", "Structure de coûts, flux de revenus"],
          ],
        },
      },
      {
        title: "Lean Canvas",
        simple: "Le **Lean Canvas** adapte le BMC aux **startups** : il part du **problème** et remplace les blocs « infrastructure » par ce qui compte au lancement.",
        diagram: M("Les blocs du Lean Canvas (version du cours)", `flowchart TB
  PB["❗ Problème<br/>3 principaux besoins<br/>+ alternatives existantes"] --> SO["🔧 Solution<br/>3 solutions"]
  SO --> UVP["⭐ Proposition de valeur unique<br/>+ pitch en un slogan"]
  UVP --> SEG["👥 Segments<br/>+ utilisateurs pionniers"]
  UVP --> CA["🚚 Canaux"]
  UVP --> AV["🛡️ Avantage compétitif<br/>ne peut pas être copié ou acheté"]
  SO --> KPI["📏 Indicateurs clés"]
  CO["💸 Coûts<br/>ponctuels et récurrents"] --- RE["💰 Revenus<br/>qui paie ? combien ? fréquence ?"]`),
        table: {
          headers: ["BMC", "Lean Canvas"],
          rows: [
            ["Partenaires clés", "**Problème** (+ alternatives existantes)"],
            ["Activités clés", "**Solution**"],
            ["Ressources clés", "**Indicateurs clés**"],
            ["Relation client", "**Avantage compétitif** (injuste)"],
          ],
        },
        examTip: "Les **utilisateurs pionniers** (early adopters) sont les clients idéaux à viser en premier.",
      },
      {
        title: "Value Proposition Canvas (VPC)",
        simple: "Le **VPC** zoome sur 2 blocs du BMC : le **profil client** (segment) et la **carte de valeur** (proposition de valeur). On cherche l'**adéquation** (fit) entre les deux.",
        diagram: M("VPC : faire correspondre valeur et client", `flowchart LR
  subgraph V["🎁 Carte de valeur"]
    P["📦 Produits et services"]
    PR["💊 Réducteurs de douleurs"]
    GC["🚀 Créateurs de gains"]
  end
  subgraph C["👤 Profil client"]
    J["🧩 Tâches (jobs)"]
    PA["😣 Douleurs (pains)"]
    GA["😀 Gains"]
  end
  PR -->|"soulage"| PA
  GC -->|"crée"| GA
  P -->|"aide à"| J`),
      },
    ],
    cheatsheet: [
      { term: "Idéation", def: "Phase où (presque) tout est permis ; diverger puis converger." },
      { term: "10 types d'innovation", def: "Configuration (profit, réseau, structure, processus), offre (performance, système), expérience (service, canal, marque, engagement)." },
      { term: "Roue de la faisabilité", def: "Unique, scalable, profitable." },
      { term: "BMC", def: "9 blocs : partenaires, activités, ressources, proposition de valeur, relation, canaux, segments, coûts, revenus." },
      { term: "Lean Canvas", def: "Problème, solution, UVP, avantage compétitif, segments, alternatives, KPI, pitch, canaux, pionniers, coûts, revenus." },
      { term: "VPC", def: "Carte de valeur (produits, réducteurs de douleurs, créateurs de gains) ↔ profil client (tâches, douleurs, gains)." },
    ],
    flashcards: [
      { q: "Les 3 objectifs de la roue de la faisabilité ?", a: "**Unique, scalable, profitable.**" },
      { q: "Les 3 familles des 10 types d'innovation ?", a: "**Configuration**, **offre**, **expérience**." },
      { q: "Les 9 blocs du BMC ?", a: "Partenaires clés, activités clés, ressources clés, proposition de valeur, relation client, canaux, segments de clients, structure de coûts, flux de revenus." },
      { q: "Qu'est-ce qu'un avantage compétitif dans le Lean Canvas ?", a: "Quelque chose qui **ne peut pas être facilement copié ou acheté**." },
      { q: "Que sont les utilisateurs pionniers ?", a: "Les clients / utilisateurs **idéaux** à viser en premier (early adopters)." },
      { q: "Les 2 côtés du VPC ?", a: "**Carte de valeur** (produits, réducteurs de douleurs, créateurs de gains) et **profil client** (tâches, douleurs, gains)." },
      { q: "Règles du brainstorming ?", a: "Pas de critique, rebondir, quantité, idées folles bienvenues." },
    ],
    quiz: [
      { q: "Le Lean Canvas commence par :", options: ["Les partenaires", "Le problème", "Les ressources", "La marque"], answer: 1, explain: "Le Lean Canvas part du **problème** (3 principaux besoins)." },
      { q: "Dans le VPC, les « pains » sont du côté :", options: ["Carte de valeur", "Profil client", "Coûts", "Canaux"], answer: 1, explain: "Douleurs du client." },
      { q: "« Scalable » signifie :", options: ["Rentable dès le 1er mois", "Peut grandir sans que les coûts augmentent autant", "Brevetable", "Écologique"], answer: 1, explain: "Croissance sans coût proportionnel." },
      { q: "La marque est un type d'innovation de la famille :", options: ["Configuration", "Offre", "Expérience", "Processus"], answer: 2, explain: "Service, canal, marque, engagement = expérience." },
      { type: "tf", q: "En idéation, on doit critiquer chaque idée dès qu'elle est proposée.", answer: false, explain: "On suspend le jugement pour maximiser la quantité." },
      { q: "Quel bloc n'existe pas dans le BMC ?", options: ["Proposition de valeur", "Canaux", "Avantage compétitif injuste", "Partenaires clés"], answer: 2, explain: "Il est propre au Lean Canvas." },
    ],
    written: [
      { q: "Remplissez un Lean Canvas pour une application de covoiturage entre étudiants.", answer: "**Problème** : transport coûteux, bus bondés, horaires rigides (alternatives : taxis, louages, bus). **Segments** : étudiants sans voiture ; **pionniers** : étudiants d'un même campus éloigné. **UVP** : « Va en cours à moitié prix, avec des étudiants de ta fac. » **Solution** : mise en relation par horaire de cours, paiement intégré, notation. **Canaux** : réseaux sociaux, associations, ambassadeurs. **Revenus** : commission de 10 % par trajet. **Coûts** : développement, serveurs, marketing. **KPI** : trajets/semaine, taux de remplissage, rétention. **Avantage compétitif** : intégration avec les emplois du temps de l'université et communauté vérifiée par email étudiant." },
      { q: "Expliquez le Value Proposition Canvas et son lien avec le BMC.", answer: "Le VPC détaille 2 blocs du BMC : **segment de clients** → **profil client** (tâches à accomplir, douleurs, gains attendus) ; **proposition de valeur** → **carte de valeur** (produits/services, **réducteurs de douleurs**, **créateurs de gains**). On vise le **fit** : chaque réducteur répond à une douleur importante, chaque créateur à un gain attendu. Ensuite, le BMC vérifie que cette valeur peut être délivrée (canaux, relation, activités, ressources, partenaires) et captée (revenus > coûts)." },
    ],
  });

  /* ───────────────────────── Chapitre 3 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "prototype",
    number: 3,
    title: "Prototype, test, pitch et évaluation",
    short: "Prototype & Pitch",
    overview: "Ce qu'est un prototype, ses types et outils (storyboard, quick & dirty, Lego, service blueprint), la phase de test avec les **6 chapeaux**, la structure du **pitch** (impact DDRSE, USP, adoption sociale, POC, ACV, normes) et la **grille de scoring**.",
    bigPicture: "Un **prototype** rend l'idée **tangible** pour apprendre vite et pas cher. On le **teste** auprès des utilisateurs, on regarde les retours sous plusieurs angles (6 chapeaux), on **itère**, puis on **pitche** un projet complet : besoin, impact, solution, modèle économique, prototype, empreinte et conformité.",
    bigPictureDiagram: M("Du prototype au pitch", `flowchart LR
  P["🛠️ Prototype<br/>quick & dirty"] --> T["🧪 Test<br/>utilisateurs, 6 chapeaux"] --> IT["🔄 Itérer"] --> P
  IT --> PI["🎤 Pitch 10 min<br/>impact · USP · BM · POC · ACV · normes"]`),
    sections: [
      {
        title: "Prototyper",
        simple: "Un **prototype** est une version **simplifiée et rapide** d'une solution, faite pour **apprendre** et **tester une hypothèse**, pas pour être parfaite. Principe : *fail fast, fail cheap*.",
        diagram: M("Fidélité des prototypes", `flowchart LR
  LO["✏️ Basse fidélité<br/>croquis, storyboard,<br/>papier, Lego"] --> MI["🧩 Moyenne<br/>maquette cliquable,<br/>quick & dirty"] --> HI["📱 Haute fidélité<br/>POC fonctionnel"]
  LO -.->|"moins cher, plus rapide"| X["💡 apprendre tôt"]`),
        table: {
          headers: ["Outil", "Usage"],
          rows: [
            ["**Storyboard**", "Raconter l'usage en cases, comme une BD"],
            ["**Quick & dirty**", "Assembler vite avec ce qu'on a, pour tester l'idée"],
            ["**Lego**", "Modéliser physiquement un objet ou un espace"],
            ["**Service blueprint**", "Cartographier un service : actions client, front-office, back-office, supports"],
          ],
        },
        points: [
          "Principes : prototyper **tôt**, **à bas coût**, une **hypothèse à la fois**, et rester prêt à **jeter**.",
        ],
      },
      {
        title: "Tester avec les 6 chapeaux",
        simple: "Pendant le test, on analyse les retours sous **6 angles** (Edward de Bono), un à la fois, pour éviter les débats stériles.",
        diagram: M("Les 6 chapeaux de Bono", `flowchart TB
  H(("🎩 6 chapeaux"))
  H --> W["⚪ Blanc<br/>faits, données"]
  H --> R["🔴 Rouge<br/>émotions, intuitions"]
  H --> N["⚫ Noir<br/>risques, critiques"]
  H --> J["🟡 Jaune<br/>bénéfices, optimisme"]
  H --> V["🟢 Vert<br/>créativité, alternatives"]
  H --> B["🔵 Bleu<br/>organisation, synthèse"]`),
        examTip: "Le **bleu** pilote la réflexion (ordre, synthèse) ; le **noir** n'est pas « négatif » mais **prudent**.",
      },
      {
        title: "Structure du pitch",
        simple: "Pitch de **10 minutes maximum** (dépassement interdit), toute l'équipe participe, **ordre des slides imposé**.",
        diagram: M("Le déroulé du pitch (template du cours)", `flowchart TB
  a["🌍 Impact DDRSE<br/>chiffres, ODD, population"] --> b["💡 Innovation<br/>fonctionnement en 3 points,<br/>technologie clé, durabilité"]
  b --> c["🔎 Concurrence & adoption<br/>3 insights terrain,<br/>besoins 1-2-3, courbe douleur/gain"]
  c --> d["💰 Proposition de valeur<br/>revenus, coûts, parties prenantes"]
  d --> e["⭐ USP<br/>« Pour… qui…, notre solution…<br/>contrairement à… » + 3 bénéfices"]
  e --> f["🤝 Adoption sociale<br/>utilisateur, bénéficiaire,<br/>payeur, partenaires"]
  f --> g["🛠️ Prototype / POC<br/>schéma, maquette, features v0"]
  g --> h["♻️ ACV / carbone<br/>matières, usage, fin de vie"]
  h --> i["⚖️ Normes<br/>ISO, data, IA, légal"]`),
        points: [
          "Phrase USP : « **Pour** [cible] **qui** [besoin], **notre solution** [bénéfice] **contrairement à** [alternative]. »",
          "**ACV** (analyse du cycle de vie) : matières → fabrication → transport → usage → fin de vie ; analyse qualitative, risques et solutions.",
        ],
      },
      {
        title: "Grille de scoring",
        simple: "Le projet est noté selon 5 critères. **Le besoin et l'impact pèsent le plus (40 %).**",
        diagram: M("Pondérations de la grille", `flowchart LR
  A["🎯 Besoin, impact DDRS,<br/>benchmark, USP<br/>40 %"]
  B["🛠️ Innovation,<br/>faisabilité, scalabilité<br/>20 %"]
  C["💰 Business plan,<br/>proposition de valeur<br/>20 %"]
  D["♻️ ACV,<br/>empreinte carbone<br/>10 %"]
  E["🧪 Prototype,<br/>tests<br/>10 %"]`),
        table: {
          headers: ["Critère", "Poids", "Ce qui est attendu"],
          rows: [
            ["Impact DDRS, besoin, USP", "**40 %**", "Enquête de terrain ; carte d'empathie, persona, POV, HMW, journey ; benchmark, matrice USP ; impacts et ODD"],
            ["Innovation, faisabilité, scalabilité", "**20 %**", "Originalité ; techniques du cours ; faisabilité technique ; déploiement en Tunisie"],
            ["Business plan", "**20 %**", "BMC/Lean + VPC cohérents ; acteurs ; coûts et revenus ; viabilité"],
            ["ACV, carbone", "**10 %**", "Cycle de vie, impacts, sources, améliorations"],
            ["Prototype", "**10 %**", "Fonction essentielle démontrée, tests, retours, améliorations"],
          ],
        },
      },
    ],
    cheatsheet: [
      { term: "Prototype", def: "Version simple et rapide pour tester une hypothèse." },
      { term: "Outils", def: "Storyboard, quick & dirty, Lego, service blueprint." },
      { term: "6 chapeaux", def: "Blanc faits, rouge émotions, noir risques, jaune bénéfices, vert créativité, bleu organisation." },
      { term: "Pitch", def: "10 min max, toute l'équipe, ordre imposé." },
      { term: "Phrase USP", def: "Pour… qui…, notre solution… contrairement à…" },
      { term: "ACV", def: "Analyse du cycle de vie : matières, fabrication, transport, usage, fin de vie." },
      { term: "Scoring", def: "40 / 20 / 20 / 10 / 10." },
    ],
    flashcards: [
      { q: "À quoi sert un prototype ?", a: "À rendre l'idée **tangible** pour **tester une hypothèse** vite et à bas coût." },
      { q: "Citez 4 outils de prototypage du cours.", a: "**Storyboard, quick & dirty, Lego, service blueprint.**" },
      { q: "Les 6 chapeaux et leur rôle ?", a: "Blanc : faits ; rouge : émotions ; noir : risques ; jaune : bénéfices ; vert : créativité ; bleu : organisation." },
      { q: "Durée maximale du pitch ?", a: "**10 minutes**, dépassement strictement interdit." },
      { q: "Phrase-type de l'USP dans le pitch ?", a: "« Pour… qui…, notre solution… contrairement à… »" },
      { q: "Critère le plus lourd de la grille ?", a: "Compréhension du besoin, impact DDRS, benchmark et USP : **40 %**." },
      { q: "Que contient la slide ACV ?", a: "Cycle de vie (matières, usage, fin de vie), analyse qualitative, risques environnementaux et solutions." },
    ],
    quiz: [
      { q: "Quel chapeau représente les faits et données ?", options: ["Rouge", "Blanc", "Bleu", "Vert"], answer: 1, explain: "Blanc = information neutre." },
      { q: "Quel chapeau organise et synthétise ?", options: ["Bleu", "Jaune", "Noir", "Vert"], answer: 0, explain: "Le bleu pilote." },
      { q: "Combien pèse le prototype dans la grille ?", options: ["40 %", "20 %", "10 %", "30 %"], answer: 2, explain: "10 %." },
      { q: "Un service blueprint sert à :", options: ["Calculer l'ACV", "Cartographier un service et ses coulisses", "Évaluer la concurrence", "Rédiger le POV"], answer: 1, explain: "Actions client, front-office, back-office, supports." },
      { type: "tf", q: "Un prototype doit être parfait avant d'être montré aux utilisateurs.", answer: false, explain: "Il doit être rapide et bon marché pour apprendre tôt." },
    ],
    written: [
      { q: "Préparez le plan de votre pitch de 10 minutes et justifiez l'ordre des slides.", answer: "1) **Impact DDRSE** : chiffres du problème, ODD concernés, population affectée (on accroche par le besoin). 2) **Innovation** : fonctionnement en 3 points, technologie clé, pourquoi plus durable/régénératif. 3) **Concurrence & adoption** : 3 insights terrain, besoins classés, courbe douleur/gain. 4) **Proposition de valeur** : revenus, coûts, parties prenantes. 5) **USP** : « Pour… qui…, notre solution… contrairement à… », 3 bénéfices, 1 différenciant. 6) **Adoption sociale** : utilisateur, bénéficiaire, payeur, partenaires. 7) **Prototype/POC** : schéma, maquette, features v0. 8) **ACV** : cycle de vie, risques, solutions. 9) **Normes** : ISO, données, IA, contraintes légales. 10) Équipe. L'ordre suit la logique **besoin → solution → valeur → preuve → responsabilité**, et reflète la grille (40 % sur le besoin/impact)." },
    ],
  });
})();
