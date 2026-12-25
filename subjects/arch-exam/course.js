/* Architectures Réactives et Microservices : examen final (RT5). Sources : Chapitres 1 à 3 (rappels), Chapitre 4 « Architecture moderne : des fondations aux tendances » (Dr. A. Ben Hassouna), TP2 SOLID / cohésion / couplage (ShopFlow), Projet SmartHealth 2026. */
(() => {
  const M = (caption, content) => ({ type: "mermaid", caption, content });
  const S = "arch-exam";

  StudyHub.registerSubject({
    id: S,
    term: "exam",
    lang: "fr",
    hue: 210,
    emoji: "🏛️",
    code: "RT5 · INSAT",
    title: "Architectures Réactives et Microservices (examen final)",
    description: "Tout le programme de l'examen final : rappels des chapitres 1 à 3 (patrons GoF, SOLID, cohésion et couplage, attributs de qualité), le TP2 ShopFlow corrigé (refactoring SOLID et métriques de packages), puis le chapitre 4 : structure du code (couches, monolithe modulaire, hexagonale, Onion, Clean), distribution (microservices ciblés, Serverless, Edge-first), flux de données (REST synchrone, Event-Driven, CQRS, Data Mesh), IA agentique et MCP, cloud souverain, FinOps et Zero-Trust, et le projet SmartHealth 2026.",
    studyPlan: [
      "Chapitre 1 : revoir en 15 min les **8 patrons**, **SOLID**, les **métriques I, A, D** et le **scénario de qualité à 6 éléments**.",
      "Chapitre 2 : refaire le **TP2** seul : diagnostic, refactoring, puis le **tableau Ca/Ce/I/A/D** et les principes violés.",
      "Chapitres 3 à 6 : pour chacun des **5 paradigmes**, savoir dire **classique vs tendance** et **dessiner** le schéma clé.",
      "Chapitre 7 : s'entraîner à **justifier** les choix du projet **SmartHealth** (monolithe modulaire, EDA, CQRS, RAG + MCP, Zero-Trust, FinOps).",
    ],
    chapters: [],
  });

  /* ───────────────────────── Chapitre 1 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "rappels",
    number: 1,
    title: "Rappels des chapitres 1 à 3",
    short: "Rappels",
    overview: "Le minimum à savoir des chapitres déjà vus au DS : les **8 patrons GoF** du cours, les principes **SOLID**, la **cohésion** (REP, CCP, CRP) et le **couplage** (ADP, SDP, SAP) des packages avec les **métriques**, et les fondations de l'architecture (BF/BNF, **attributs de qualité**, **scénario de qualité**, grille des **4 critères**). Le détail complet est dans la matière DS « Architectures Réactives ».",
    bigPicture: "Les patrons et SOLID organisent les **classes** ; cohésion et couplage organisent les **packages** ; l'architecture organise le **système** selon ses **qualités** (performance, disponibilité, sécurité…). Le chapitre 4 réutilise tout cela à l'échelle des **paradigmes modernes**.",
    bigPictureDiagram: M("Du code au système", `flowchart LR
  P["🧩 Patrons GoF<br/>classes et objets"] --> SO["📐 SOLID<br/>règles de classes"]
  SO --> PK["📦 Cohésion / couplage<br/>règles de packages"]
  PK --> AR["🏛️ Architecture<br/>qualités, compromis"]
  AR --> MO["🚀 Chapitre 4<br/>paradigmes modernes"]`),
    sections: [
      {
        title: "Les 8 patrons et SOLID",
        simple: "**Création** : Singleton, Factory. **Structure** : Adapter, Composite. **Comportement** : Command, Iterator, Observer, Strategy.",
        table: {
          headers: ["Principe", "Idée en une ligne"],
          rows: [
            ["**SRP**", "Une classe = une seule raison de changer"],
            ["**OCP**", "Ouverte à l'extension, fermée à la modification"],
            ["**LSP**", "Un sous-type doit pouvoir remplacer son type sans surprise"],
            ["**ISP**", "Pas de méthodes imposées que le client n'utilise pas"],
            ["**DIP**", "Dépendre d'abstractions, pas d'implémentations"],
          ],
        },
        points: ["Les 7 symptômes du code qui pourrit : **rigidité, fragilité, immobilité, viscosité, répétition, opacité, complexité inutile**."],
      },
      {
        title: "Packages : cohésion, couplage, métriques",
        simple: "**Cohésion** : REP (réutilisation = version), CCP (ce qui change ensemble reste ensemble), CRP (ne pas imposer ce qu'on n'utilise pas). **Couplage** : ADP (pas de cycle), SDP (dépendre vers plus stable), SAP (stable ⇒ abstrait).",
        table: {
          headers: ["Métrique", "Formule"],
          rows: [
            ["**Ca** (afférent)", "Nombre de packages qui dépendent de moi"],
            ["**Ce** (efférent)", "Nombre de packages dont je dépends"],
            ["**Instabilité I**", "Ce / (Ca + Ce) : 0 = stable, 1 = instable"],
            ["**Abstraction A**", "Na / Nc"],
            ["**Distance D**", "|A + I − 1| : 0 = sur la séquence principale"],
          ],
        },
        examTip: "**Zone de douleur** : I ≈ 0 et A ≈ 0 (stable et concret). **Zone d'inutilité** : I ≈ 1 et A ≈ 1 (abstrait que personne n'utilise).",
      },
      {
        title: "Fondations de l'architecture",
        simple: "**BF** = ce que fait le système, **BNF** = comment il le fait (qualités). Prioriser avec **MoSCoW**. Le **scénario de qualité** rend un BNF mesurable.",
        diagram: M("Scénario de qualité à 6 éléments", `flowchart LR
  SRC["1. Source<br/>1 000 utilisateurs"] --> STI["2. Stimulus<br/>requêtes simultanées"]
  STI --> ENV["3. Environnement<br/>pic de charge"]
  ENV --> ART["4. Artefact<br/>service de commande"]
  ART --> REP["5. Réponse<br/>traite toutes les requêtes"]
  REP --> MES["6. Mesure<br/>p95 inférieur à 300 ms"]`),
        points: ["Décision d'**architecture** vs **design** : grille des 4 critères **portée, coût de changement, impact sur les BNF, parties prenantes**."],
      },
    ],
    cheatsheet: [
      { term: "SOLID", def: "SRP, OCP, LSP, ISP, DIP." },
      { term: "REP / CCP / CRP", def: "Cohésion des packages." },
      { term: "ADP / SDP / SAP", def: "Couplage des packages." },
      { term: "I", def: "Ce / (Ca + Ce)." },
      { term: "A", def: "Na / Nc." },
      { term: "D", def: "|A + I − 1|." },
      { term: "Scénario de qualité", def: "Source, stimulus, environnement, artefact, réponse, mesure." },
      { term: "4 critères", def: "Portée, coût de changement, impact BNF, parties prenantes." },
    ],
    flashcards: [
      { q: "Formule de la distance à la séquence principale ?", a: "**D = |A + I − 1|**." },
      { q: "Qu'est-ce que la zone de douleur ?", a: "Un package **stable (I ≈ 0) et concret (A ≈ 0)** : très utilisé, difficile à modifier." },
      { q: "Les 6 éléments d'un scénario de qualité ?", a: "**Source, stimulus, environnement, artefact, réponse, mesure**." },
    ],
    quiz: [
      { q: "Un package avec Ca = 3 et Ce = 1 a une instabilité de :", options: ["0,25", "0,33", "0,75", "3"], answer: 0, explain: "1 / (3 + 1)." },
      { type: "tf", q: "Le SDP demande de dépendre de packages plus stables que soi.", answer: true, explain: "Les flèches vont vers la stabilité." },
    ],
    written: [
      { q: "Rappeler les principes de couplage des packages et les métriques associées.", answer: "**ADP** : le graphe de dépendances entre packages ne doit pas contenir de cycle. **SDP** : dépendre dans le sens de la stabilité (I de la cible inférieur à I de l'appelant). **SAP** : un package stable doit être abstrait, pour pouvoir être étendu sans être modifié. Métriques : **Ca** (dépendants entrants), **Ce** (dépendances sortantes), **I = Ce/(Ca+Ce)**, **A = Na/Nc**, **D = |A + I − 1|** ; D proche de 0 = bon équilibre ; I et A proches de 0 = zone de douleur." },
    ],
  });

  /* ───────────────────────── Chapitre 2 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "tp2",
    number: 2,
    title: "TP2 ShopFlow : refactoring SOLID et analyse de packages",
    short: "TP2 ShopFlow",
    overview: "Le TP corrigé pas à pas. Partie 1 : diagnostic de **OrderProcessor** et **PaymentMethod**, refactoring **SRP / OCP / DIP**, **LSP** et **ISP** avec CashPayment, validation avec **CryptoPayment** et **PushNotifier**. Partie 2 : métriques **Ca, Ce, I, A, D** des 5 packages, diagnostic **ADP, SDP, SAP**, graphe corrigé, puis les 3 scénarios de **cohésion** (REP, CCP, CRP) et la question MVP vs maturité. Fil conducteur : **YAGNI**, pas de sur-ingénierie.",
    bigPicture: "Une seule méthode `process` calcule, paie, sauvegarde et notifie : **4 raisons de changer**. On sépare chaque responsabilité derrière une **interface** injectée par le constructeur ; ajouter un moyen de paiement devient **ajouter une classe**, sans toucher au reste.",
    bigPictureDiagram: M("OrderProcessor après refactoring", `flowchart LR
  OP["OrderProcessor<br/>orchestre seulement"] --> DP["«interface»<br/>DiscountPolicy"]
  OP --> PM["«interface»<br/>PaymentMethod"]
  OP --> OR["«interface»<br/>OrderRepository"]
  OP --> NO["«interface»<br/>Notifier"]
  DP -.-> VIP["VipDiscount"]
  PM -.-> CB["CreditCardPayment"]
  PM -.-> PP["PayPalPayment"]
  PM -.-> CR["CryptoPayment (ajout)"]
  OR -.-> MY["MySqlOrderRepository"]
  NO -.-> EM["EmailNotifier"]
  NO -.-> SM["SmsNotifier"]
  NO -.-> PU["PushNotifier (ajout)"]`),
    sections: [
      {
        title: "1.1 Diagnostic",
        simple: "Chaque zone du code d'origine montre un symptôme et viole un principe.",
        table: {
          headers: ["Zone", "Symptôme", "Principe violé"],
          rows: [
            ["Boucle de calcul + remise VIP codée en dur", "Rigidité, répétition", "**SRP** (et OCP pour les remises)"],
            ["`switch (paymentType)`", "Rigidité, fragilité (chaque ajout modifie la méthode)", "**OCP**"],
            ["`new MySqlDatabase(\"jdbc:…\")`", "Immobilité (impossible à réutiliser/tester sans MySQL)", "**DIP**"],
            ["`if (notifType…) new SmtpClient()/SmsGateway()`", "Fragilité, viscosité", "**OCP + DIP**"],
            ["Méthode qui fait tout, chaînes magiques", "Opacité, complexité", "**SRP**"],
            ["`CashPayment.recurringCharge` lève une exception", "Fragilité à l'exécution", "**LSP**"],
            ["`PaymentMethod` impose `recurringCharge` à tous", "Interface trop grosse", "**ISP**"],
          ],
        },
      },
      {
        title: "1.2 Refactoring SRP, OCP, DIP",
        simple: "Une classe par responsabilité ; OrderProcessor ne connaît que des **abstractions** reçues par **constructeur**.",
        points: [
          "`OrderProcessor(DiscountPolicy d, OrderRepository r, Notifier n)` puis `process(Order o, PaymentMethod p)` : `total = d.apply(o, o.subtotal())` ; `p.pay(total)` ; `r.save(o, total)` ; `n.notify(o, \"Commande validée\")`.",
          "Le calcul du sous-total va dans `Order` (expert en information) ; la remise VIP dans `VipDiscountPolicy`.",
          "Le choix de la classe concrète (CB, PayPal, Cash, Crypto) se fait à l'extérieur, dans la **racine de composition** ou une petite **Factory**.",
        ],
        examTip: "OCP vérifié : **CRYPTO** = une nouvelle classe `CryptoPayment implements PaymentMethod`, **zéro** ligne modifiée dans OrderProcessor.",
      },
      {
        title: "1.3 LSP et ISP",
        simple: "**LSP** : CashPayment **ne respecte pas** le contrat, car `recurringCharge` lève `UnsupportedOperationException`. Un service d'**abonnements** qui parcourt des `PaymentMethod` et appelle `recurringCharge` plante à l'exécution.",
        diagram: M("Découpage ISP (par client)", `flowchart TB
  PA["«interface» Payable<br/>pay()"]
  RE["«interface» Refundable<br/>refund()"]
  RC["«interface» RecurringBillable<br/>recurringCharge()"]
  CASH["CashPayment"] -.-> PA
  CASH -.-> RE
  CARD["CreditCardPayment"] -.-> PA
  CARD -.-> RE
  CARD -.-> RC`),
        points: [
          "Découper **par client** : le checkout utilise Payable, le SAV Refundable, le module abonnements RecurringBillable.",
          "Risque inverse : **une interface par méthode** = explosion d'interfaces, cohésion faible, code dur à lire. Justification : on regroupe les méthodes **utilisées ensemble par le même client**.",
        ],
      },
      {
        title: "1.4 Validation",
        simple: "Ajout de **CryptoPayment** et **PushNotifier** sans toucher OrderProcessor.",
        table: {
          headers: ["Fichiers", "Nombre"],
          rows: [
            ["Ajoutés", "**2** (CryptoPayment, PushNotifier)"],
            ["Modifiés dans le métier", "**0**"],
            ["Modifiés au câblage", "au plus **1** (racine de composition / factory qui choisit l'implémentation)"],
          ],
        },
      },
      {
        title: "2.1 Métriques des packages",
        simple: "Dépendances : ui → orders, notifications ; orders → billing, persistence ; billing → orders, persistence ; notifications → orders ; persistence → rien.",
        diagram: M("Graphe actuel de ShopFlow", `flowchart TB
  UI["ui"] --> OR["orders"]
  UI --> NO["notifications"]
  OR --> BI["billing"]
  BI --> OR
  OR --> PE["persistence (JDBC)"]
  BI --> PE
  NO --> OR`),
        table: {
          headers: ["Package", "Ca", "Ce", "I", "A", "D"],
          rows: [
            ["ui", "0", "2", "**1**", "0/12 = 0", "**0**"],
            ["orders", "3", "2", "2/5 = **0,40**", "2/10 = 0,20", "**0,40**"],
            ["billing", "1", "2", "2/3 ≈ **0,67**", "1/8 = 0,125", "≈ **0,21**"],
            ["notifications", "1", "1", "**0,50**", "0", "**0,50**"],
            ["persistence", "2", "0", "**0**", "0", "**1**"],
          ],
        },
        examTip: "Vérifier : la somme des Ca = la somme des Ce = le nombre de flèches (**7**).",
      },
      {
        title: "2.2 Diagnostic ADP, SDP, SAP et graphe corrigé",
        simple: "**ADP** : cycle **orders ↔ billing**. Conséquence : « syndrome du lendemain matin », une équipe casse l'autre, impossible de livrer ou tester l'un sans l'autre. **SDP** : **orders (0,40) → billing (0,67)** pointe vers un package **moins stable**. **SAP** : **persistence** est en **zone de douleur** (I = 0, A = 0, D = 1) : tout le monde dépend de JDBC concret, changer de base coûte très cher.",
        diagram: M("Graphe corrigé : flèches vers la stabilité, sans cycle", `flowchart TB
  UI["ui"] --> OR["orders<br/>domaine + interfaces<br/>OrderRepository, PaymentPort"]
  UI --> NO["notifications"]
  NO --> OR
  BI["billing"] --> OR
  PE["persistence<br/>implémente OrderRepository"] --> OR`),
        points: [
          "Deux corrections du cycle : **(1) DIP** : orders définit une interface (ex. `BillingPort`) que billing implémente ; **(2)** extraire les éléments communs dans un **nouveau package** dont les deux dépendent. On choisit le **DIP** : il ne crée pas de package de plus et rend orders abstrait.",
          "Persistence : les interfaces de dépôt passent dans orders (abstraites), persistence les **implémente** et dépend de orders → orders devient stable **et** abstrait.",
        ],
      },
      {
        title: "2.3 Cohésion : les 3 scénarios",
        simple: "Chaque scénario illustre un principe.",
        table: {
          headers: ["Scénario", "Principe", "Coût actuel", "Réorganisation"],
          rows: [
            ["A. Loi fiscale → TaxCalculator, InvoicePrinter, AccountingExport", "**CCP**", "3 packages modifiés et relivrés pour une seule raison", "Regrouper la logique fiscale dans un package **fiscalité**"],
            ["B. Calculatrice Mobile importe core pour MoneyUtils (et les drivers SQL)", "**CRP**", "Dépendance lourde et inutile, relivraison à chaque changement SQL", "Séparer **core-money** et **core-sql**"],
            ["C. orders utilisé par l'équipe mobile sans version", "**REP**", "Changement de remise = mobile cassé sans prévenir", "**Versionner** les releases (semver), changelog"],
          ],
        },
        examTip: "Au stade **MVP** : favoriser **CCP** (facilité de changement). À **maturité** : aller vers **REP / CRP** (réutilisation). Tension : CCP pousse à **regrouper**, CRP et REP à **découper** ; on ne peut satisfaire les trois à la fois.",
      },
    ],
    cheatsheet: [
      { term: "switch sur le type", def: "Violation OCP → polymorphisme." },
      { term: "new MySqlDatabase", def: "Violation DIP → interface injectée." },
      { term: "UnsupportedOperationException", def: "Violation LSP." },
      { term: "ISP ShopFlow", def: "Payable, Refundable, RecurringBillable." },
      { term: "Cycle", def: "orders ↔ billing (ADP)." },
      { term: "SDP violé", def: "orders (0,40) → billing (0,67)." },
      { term: "Zone de douleur", def: "persistence : I = 0, A = 0, D = 1." },
      { term: "Scénarios", def: "A = CCP, B = CRP, C = REP." },
      { term: "MVP", def: "CCP d'abord, REP/CRP à maturité." },
    ],
    flashcards: [
      { q: "Quels principes viole le switch sur paymentType ?", a: "**OCP** (et SRP) : ajouter un moyen de paiement oblige à modifier la méthode." },
      { q: "Quel code client échoue avec CashPayment ?", a: "Un module d'**abonnements** qui appelle `recurringCharge` sur tout PaymentMethod : **UnsupportedOperationException** (violation LSP)." },
      { q: "Instabilité de orders dans ShopFlow ?", a: "Ca = 3 (ui, billing, notifications), Ce = 2 (billing, persistence) → **I = 0,40**." },
      { q: "Pourquoi persistence est-il un problème ?", a: "**Stable et concret** (D = 1) : tous en dépendent, et changer de SGBD ou tester sans MySQL est très coûteux." },
      { q: "Deux façons de casser le cycle orders ↔ billing ?", a: "**DIP** (interface dans orders implémentée par billing) ou **extraire un package commun**." },
      { q: "Scénario « loi fiscale » : quel principe ?", a: "**CCP** : ce qui change pour la même raison doit être dans le même package." },
    ],
    quiz: [
      { q: "La distance D de persistence vaut :", options: ["0", "0,5", "1", "2"], answer: 2, explain: "|0 + 0 − 1| = 1." },
      { q: "Quel scénario illustre le CRP ?", options: ["Loi fiscale", "Calculatrice Mobile qui importe core", "orders sans version", "Ajout de CryptoPayment"], answer: 1, explain: "On impose des dépendances inutiles." },
      { type: "tf", q: "Après refactoring, ajouter CryptoPayment modifie OrderProcessor.", answer: false, explain: "OCP : seulement une nouvelle classe." },
      { q: "Quelle dépendance viole le SDP ?", options: ["ui → orders", "orders → billing", "billing → persistence", "notifications → orders"], answer: 1, explain: "0,40 vers 0,67 : vers moins stable." },
    ],
    written: [
      { q: "Calculer les métriques des packages de ShopFlow et proposer un graphe corrigé.", answer: "Flèches : ui→orders, ui→notifications, orders→billing, orders→persistence, billing→orders, billing→persistence, notifications→orders (7). **ui** : Ca 0, Ce 2, I 1, A 0, D 0. **orders** : Ca 3, Ce 2, I 0,40, A 0,20, D 0,40. **billing** : Ca 1, Ce 2, I 0,67, A 0,125, D ≈ 0,21. **notifications** : Ca 1, Ce 1, I 0,5, A 0, D 0,5. **persistence** : Ca 2, Ce 0, I 0, A 0, D 1. Problèmes : **cycle** orders↔billing (ADP), **orders→billing** vers moins stable (SDP), **persistence** en zone de douleur (SAP). Correction : mettre dans orders les interfaces (OrderRepository, BillingPort) ; billing et persistence les **implémentent** et dépendent de orders ; ui et notifications dépendent de orders. Toutes les flèches vont vers orders, stable **et** abstrait, sans cycle." },
    ],
  });

  /* ───────────────────────── Chapitre 3 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "structure",
    number: 3,
    title: "Structure du code : du monolithe en couches à Clean",
    short: "Structure du code",
    overview: "Le chapitre 4 compare **5 paradigmes** (classique vs tendance 2026-2027). Premier paradigme : la **structure du code**. Classique : **monolithe en couches (Layered / MVC)**. Tendance : **monolithe modulaire** et architectures centrées domaine : **hexagonale** (Cockburn, 2005), **Onion** (Palermo, 2008), **Clean** (Martin, 2012), avec l'exemple « passer une commande ».",
    bigPicture: "Question d'ouverture : 200 000 lignes, 15 développeurs, chaque modification casse autre chose. Faut-il des microservices ? Non, d'abord **structurer** : des **modules** aux frontières nettes, et un **domaine** qui ne dépend d'aucun outil technique. Les trois architectures centrées domaine disent la même chose : **les dépendances pointent vers le centre**.",
    bigPictureDiagram: M("Les 5 paradigmes du chapitre 4", `flowchart LR
  A["🧱 Structure du code<br/>couches → modulaire, hexagonale, Clean"]
  B["🌐 Distribution<br/>microservices partout → ciblés, Serverless, Edge"]
  C["🔀 Flux de données<br/>REST synchrone → EDA, CQRS, Data Mesh"]
  D["🤖 Intégration IA<br/>chatbot API → agents, MCP"]
  E["🔐 Infra et sécurité<br/>cloud générique, périmètre → souverain, FinOps, Zero-Trust"]
  A --> B --> C --> D --> E`),
    sections: [
      {
        title: "Monolithe en couches (classique)",
        simple: "Présentation (vue + contrôleur) → logique métier (services) → accès aux données (repository) → base. **Un processus, un déploiement.**",
        table: {
          headers: ["Forces", "Limites"],
          rows: [
            ["Simple à démarrer et à déployer", "**Couplage croissant** entre couches"],
            ["Un seul artefact à déboguer", "Builds et tests de plus en plus **longs**"],
            ["Transactions **ACID** faciles", "**Tout se déploie ensemble**"],
          ],
        },
      },
      {
        title: "Monolithe modulaire",
        simple: "Toujours **un seul déploiement**, mais découpé en **modules** (Commandes, Catalogue, Paiement) avec des **frontières explicites**.",
        diagram: M("Monolithe modulaire", `flowchart TB
  subgraph DEP["📦 Un seul déploiement"]
    C["Commandes<br/>API publique"] --- SA[("Schéma A")]
    K["Catalogue<br/>API publique"] --- SB[("Schéma B")]
    P["Paiement<br/>API publique"] --- SC[("Schéma C")]
    C -->|"interface publique"| K
    C -->|"interface publique"| P
  end`),
        points: [
          "Communication **par interfaces publiques** seulement.",
          "**Un schéma de données par module**.",
          "**Prêt à extraire** un module plus tard ; chaque module peut suivre Clean ou Onion en interne.",
        ],
      },
      {
        title: "Architecture hexagonale (ports et adaptateurs)",
        simple: "Le **domaine** (entités, règles) est au centre. **Port entrant** = ce que l'application sait faire pour l'extérieur. **Port sortant** = ce dont elle a besoin de l'infrastructure. Les **adaptateurs** branchent les outils concrets.",
        diagram: M("Hexagone", `flowchart LR
  subgraph IN["Adaptateurs entrants"]
    R["API REST"]
    W["Interface web"]
    T["Tests"]
  end
  subgraph CORE["Hexagone"]
    PI["Ports entrants"] --> DOM["🎯 Domaine métier<br/>entités, règles"]
    DOM --> PO["Ports sortants"]
  end
  subgraph OUT["Adaptateurs sortants"]
    DB["Base SQL"]
    BR["Broker"]
    EX["API externe"]
  end
  R --> PI
  W --> PI
  T --> PI
  DB -.->|"implémente"| PO
  BR -.->|"implémente"| PO
  EX -.->|"implémente"| PO`),
        points: [
          "Domaine **testable sans infrastructure**.",
          "Adaptateurs **interchangeables** (changer de base ou de service d'e-mail facilement).",
          "Les dépendances pointent vers le domaine.",
        ],
      },
      {
        title: "Onion et Clean",
        simple: "**Onion** : 1 modèle du domaine (entités, objets-valeurs) → 2 services du domaine (règles multi-entités, interfaces des dépôts) → 3 services applicatifs (cas d'usage, transactions) → 4 infrastructure, UI, tests. **Clean** : 1 entités → 2 cas d'usage → 3 adaptateurs d'interface (contrôleurs, présentateurs, passerelles) → 4 frameworks et drivers.",
        diagram: M("Clean : passer une commande", `flowchart LR
  H["Requête HTTP<br/>POST /commandes"] --> CT["CommandeController<br/>(adaptateur)"]
  CT -->|"appelle"| UC["PasserCommande<br/>(cas d'usage)"]
  UC -->|"utilise"| E["Commande<br/>(entité, règles)"]
  UC -->|"utilise"| I["«interface»<br/>CommandeRepository"]
  SQL["Implémentation SQL<br/>(adaptateur)"] -.->|"implémente"| I
  SQL --> BD[("Base de données")]`),
        examTip: "**Règle de dépendance** : le code source ne pointe que **vers l'intérieur** ; le flux de contrôle peut aller vers l'extérieur (le cas d'usage appelle un présentateur) grâce aux **interfaces** : c'est l'**inversion de dépendance**.",
        table: {
          headers: ["", "Hexagonale", "Onion", "Clean"],
          rows: [
            ["Origine", "A. Cockburn, **2005**", "J. Palermo, **2008**", "R. C. Martin, **2012**"],
            ["Image", "Hexagone : ports et adaptateurs", "Anneaux concentriques", "Cercles concentriques"],
            ["Noyau", "Domaine métier", "Modèle du domaine + services du domaine", "Entités"],
            ["Logique applicative", "Derrière les ports entrants", "Services applicatifs", "Cas d'usage"],
            ["Isolation", "Ports et adaptateurs", "Interfaces au centre, implémentées à l'extérieur", "Règle de dépendance, inversion aux frontières"],
          ],
        },
      },
    ],
    cheatsheet: [
      { term: "Layered / MVC", def: "Couches, un déploiement, ACID facile, couplage croissant." },
      { term: "Monolithe modulaire", def: "Un déploiement, modules à API publique, un schéma par module." },
      { term: "Port entrant", def: "Ce que l'application offre." },
      { term: "Port sortant", def: "Ce dont elle a besoin (base, broker…)." },
      { term: "Hexagonale", def: "Cockburn 2005." },
      { term: "Onion", def: "Palermo 2008, 4 anneaux." },
      { term: "Clean", def: "Martin 2012, règle de dépendance." },
      { term: "Point commun", def: "Le domaine ne dépend de rien." },
    ],
    compare: [{
      title: "Structure du code : classique vs tendance",
      headers: ["", "Monolithe en couches", "Monolithe modulaire + Clean/hexagonale"],
      rows: [
        ["Déploiement", "Un seul", "Un seul"],
        ["Frontières", "Couches techniques", "Modules métier + domaine isolé"],
        ["Tests", "Lents, besoin de la base", "Domaine testable seul"],
        ["Évolution", "Couplage croissant", "Module extractible en service"],
      ],
    }],
    mnemonics: ["Années : « **H**exagone **5**, **O**ignon **8**, **C**lean **12** » (2005, 2008, 2012)."],
    flashcards: [
      { q: "Trois limites du monolithe en couches ?", a: "**Couplage croissant**, **builds/tests longs**, **tout se déploie ensemble**." },
      { q: "Quatre principes du monolithe modulaire ?", a: "**Frontières explicites**, **interfaces publiques**, **un schéma par module**, **prêt à extraire**." },
      { q: "Port entrant vs port sortant ?", a: "Entrant : ce que l'application **sait faire** pour l'extérieur. Sortant : ce dont elle **a besoin** de l'infrastructure." },
      { q: "Les 4 cercles de Clean Architecture ?", a: "**Entités**, **cas d'usage**, **adaptateurs d'interface**, **frameworks et drivers**." },
      { q: "Dans Clean, qui possède l'interface CommandeRepository ?", a: "Le **cas d'usage** (intérieur) ; l'adaptateur SQL l'**implémente** : inversion de dépendance." },
    ],
    quiz: [
      { q: "Onion Architecture a été proposée par :", options: ["Cockburn", "Palermo", "Martin", "Fowler"], answer: 1, explain: "2008." },
      { q: "Dans ces trois architectures, les dépendances pointent :", options: ["Vers la base de données", "Vers l'extérieur", "Vers le centre (domaine)", "Vers l'UI"], answer: 2, explain: "Le domaine ne dépend de rien." },
      { type: "tf", q: "Un monolithe modulaire implique plusieurs déploiements.", answer: false, explain: "Un seul déploiement, des modules isolés." },
    ],
    written: [
      { q: "Quand un monolithe bien structuré est-il préférable à des microservices ?", answer: "Quand le **domaine est encore flou**, l'**équipe réduite**, et qu'aucun composant n'a de charge ou de contrainte très différente. Le monolithe modulaire garde un **seul déploiement**, des **transactions ACID**, **pas de coût réseau** ni d'observabilité distribuée, tout en imposant des **frontières** (API publiques, un schéma par module) qui permettront d'**extraire** un module plus tard. À l'intérieur, chaque module peut suivre hexagonale / Onion / Clean pour garder le domaine testable. C'est le conseil « MonolithFirst » de Fowler : modulaire d'abord, distribuer quand le besoin le justifie." },
    ],
  });

  /* ───────────────────────── Chapitre 4 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "distribution",
    number: 4,
    title: "Distribution : microservices ciblés, Serverless, Edge-first",
    short: "Distribution",
    overview: "Classique : **microservices généralisés** (tout découpé derrière une API Gateway). Tendance : **microservices ciblés** autour d'un noyau modulaire, **Serverless** (calcul à la demande) et **Edge-first** (calcul près de l'utilisateur), avec l'arbre de décision du cours.",
    bigPicture: "Question d'ouverture : Netflix utilise des microservices ; votre PFE doit-il faire pareil ? Non : chaque microservice transforme un appel de fonction en **appel réseau** (latence, pannes, observabilité, cohérence distribuée). On n'extrait que ce qui **justifie ce coût**.",
    bigPictureDiagram: M("Microservices ciblés", `flowchart LR
  subgraph CORE["🧱 Monolithe modulaire (noyau)"]
    C["Commandes"]
    K["Catalogue"]
    A["Comptes"]
  end
  CORE --> R["🔍 Service Recherche<br/>charge très différente"]
  CORE --> P["💳 Service Paiement<br/>contrainte réglementaire"]`),
    sections: [
      {
        title: "Microservices généralisés (classique)",
        simple: "Auth, Panier, Paiement, Stock, Notifications, Avis… chacun un service derrière une **API Gateway**. **Chaque trait = un appel réseau.**",
        diagram: M("Tout en microservices", `flowchart LR
  GW["API Gateway"] --> AU["Auth"]
  GW --> PA["Panier"]
  GW --> PY["Paiement"]
  PA --> ST["Stock"]
  PY --> NO["Notifications"]
  GW --> AV["Avis"]`),
        table: {
          headers: ["Promesses", "Coûts"],
          rows: [
            ["**Équipes autonomes**", "**Latence** réseau"],
            ["**Scalabilité isolée**", "**Observabilité** complexe"],
            ["Déploiements indépendants", "**Cohérence distribuée**"],
          ],
        },
      },
      {
        title: "Microservices ciblés",
        simple: "On garde un **noyau modulaire** et on extrait **uniquement** les composants qui le justifient.",
        points: [
          "**Charge très différente** (ex. recherche).",
          "**Équipe dédiée**.",
          "**Contrainte réglementaire** (ex. paiement, PCI-DSS).",
        ],
      },
      {
        title: "Serverless",
        simple: "Le fournisseur gère toute l'infrastructure et exécute votre code **seulement quand un événement le déclenche**.",
        diagram: M("Chaîne Serverless", `flowchart LR
  T["⚡ Déclencheur<br/>HTTP, upload, cron"] --> F["λ Fonction éphémère<br/>scale de 0 à N"]
  F --> S["🗄️ Service managé<br/>BDD, stockage, file"]
  S --> R["📤 Réponse / événement"]`),
        table: {
          headers: ["Avantages", "Limites"],
          rows: [
            ["Aucun serveur à gérer (pas d'OS…)", "**Cold start** (latence de démarrage à froid)"],
            ["**Paiement à l'exécution** (0 au repos)", "**Durée limitée** (ex. AWS Lambda : 15 min max)"],
            ["**Mise à l'échelle automatique**", "**Vendor lock-in** (AWS, Azure, GCP)"],
          ],
        },
      },
      {
        title: "Edge-first et choix du modèle",
        simple: "Des **nœuds proches** de l'utilisateur font le cache, l'authentification, la personnalisation ; la **région cloud** garde les données et traitements lourds.",
        diagram: M("Arbre de décision du cours", `flowchart TB
  Q{"Quel est votre<br/>besoin principal ?"}
  Q -->|"Domaine flou, équipe réduite"| MM["🧱 Monolithe modulaire"]
  Q -->|"Composant à forte charge ou réglementé"| MS["🎯 Microservice ciblé"]
  Q -->|"Charges sporadiques, événementielles"| SL["λ Serverless"]
  Q -->|"Utilisateurs dispersés, latence critique"| ED["📍 Edge-first"]`),
        points: ["Edge : **latence réduite**, **moins de trafic** vers le cœur, **données traitées localement**."],
      },
    ],
    cheatsheet: [
      { term: "Microservices généralisés", def: "Autonomie, mais latence, observabilité, cohérence." },
      { term: "Microservices ciblés", def: "Noyau modulaire + extraction justifiée." },
      { term: "3 raisons d'extraire", def: "Charge différente, équipe dédiée, contrainte réglementaire." },
      { term: "Serverless", def: "Fonctions éphémères déclenchées, 0 à N." },
      { term: "Limites Serverless", def: "Cold start, durée max (15 min AWS), vendor lock-in." },
      { term: "Edge-first", def: "Cache, auth, perso près de l'utilisateur." },
    ],
    flashcards: [
      { q: "Trois coûts des microservices ?", a: "**Latence** réseau, **observabilité**, **cohérence distribuée**." },
      { q: "Quand extraire un microservice ciblé ?", a: "**Charge très différente**, **équipe dédiée**, **contrainte réglementaire**." },
      { q: "Trois limites du Serverless ?", a: "**Cold start**, **durée d'exécution limitée** (15 min sur AWS), **vendor lock-in**." },
      { q: "Quel modèle pour des utilisateurs dispersés avec latence critique ?", a: "**Edge-first**." },
    ],
    quiz: [
      { q: "Des charges sporadiques et événementielles orientent vers :", options: ["Monolithe modulaire", "Microservice ciblé", "Serverless", "Edge-first"], answer: 2, explain: "Paiement à l'exécution, 0 au repos." },
      { type: "tf", q: "En Serverless, on paie même quand aucune requête n'arrive.", answer: false, explain: "0 au repos." },
      { q: "Le « cold start » est :", options: ["Un coût de stockage", "La latence du premier démarrage d'une fonction", "Une panne réseau", "Un mode de sécurité"], answer: 1, explain: "Limite du Serverless." },
    ],
    written: [
      { q: "Votre PFE devrait-il reposer sur des microservices comme Netflix ? Justifier.", answer: "Probablement non. Netflix a des centaines d'équipes, des charges énormes et très inégales : l'autonomie et la scalabilité isolée valent le coût. Un PFE a une **petite équipe** et un **domaine encore mouvant** : les microservices ajouteraient **latence**, **observabilité** distribuée, **cohérence à terme**, déploiements multiples, sans bénéfice. Mieux : un **monolithe modulaire** aux frontières propres, puis extraire **un microservice ciblé** seulement si un composant a une charge très différente, une équipe dédiée ou une contrainte réglementaire ; **Serverless** pour des traitements sporadiques ; **Edge** si les utilisateurs sont dispersés et la latence critique." },
    ],
  });

  /* ───────────────────────── Chapitre 5 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "flux",
    number: 5,
    title: "Flux de données : REST synchrone, Event-Driven, CQRS, Data Mesh",
    short: "Flux de données",
    overview: "Classique : **requête / réponse synchrone (REST)** et son **couplage temporel**. Tendance : **Event-Driven Architecture** (bus d'événements, découplage, rejouabilité, cohérence à terme), **CQRS** (séparer lecture et écriture) et **Data Mesh** (les données comme produit, 4 principes).",
    bigPicture: "Question d'ouverture : le service de paiement tombe 30 secondes ; que deviennent les commandes ? En **synchrone**, elles **échouent** toutes, car chaque appel bloque l'appelant. En **événementiel**, l'événement attend dans le **broker** et sera traité au retour du service : le système **encaisse** la panne.",
    bigPictureDiagram: M("Synchrone : couplage temporel", `sequenceDiagram
  participant C as Client
  participant O as Commande
  participant S as Stock
  participant P as Paiement
  C->>O: POST /commandes
  O->>S: GET /stock
  S-->>O: 200 OK
  O->>P: POST /paiement
  P-->>O: 201 Created
  O-->>C: réponse (tout le monde a attendu)`),
    sections: [
      {
        title: "Event-Driven Architecture (EDA)",
        simple: "Les **producteurs** publient des **événements** (CommandeCréée, PaiementValidé) dans un **broker** ; les **consommateurs** s'y abonnent sans connaître les producteurs.",
        diagram: M("Bus d'événements", `flowchart LR
  SC["Service Commandes"] -->|"CommandeCréée"| BUS["📮 Bus d'événements (broker)"]
  SP["Service Paiement"] -->|"PaiementValidé"| BUS
  BUS --> ST["Stock"]
  BUS --> NO["Notifications"]
  BUS --> AN["Analytique / IA"]`),
        table: {
          headers: ["Atout", "Contrepartie"],
          rows: [
            ["**Découplage temporel** (le consommateur peut être absent)", "**Cohérence à terme** (pas immédiate)"],
            ["**Événements rejouables**", "Débogage et traçabilité plus difficiles"],
            ["Ajout de consommateurs sans toucher les producteurs", "Gestion des doublons, de l'ordre"],
          ],
        },
      },
      {
        title: "CQRS",
        simple: "**Command Query Responsibility Segregation** : lire et écrire n'ont pas les mêmes besoins, on les **optimise séparément**.",
        diagram: M("CQRS", `flowchart LR
  CL["Client"] -->|"commandes (écriture)"| WM["Modèle d'écriture<br/>règles métier"]
  WM --> WDB[("Base d'écriture")]
  WDB -->|"événements / projection"| RDB[("Base de lecture")]
  CL -->|"requêtes (lecture)"| RM["Modèle de lecture<br/>vues dénormalisées, rapides"]
  RM --> RDB`),
        examTip: "Conséquence de CQRS : la base de lecture est mise à jour **après** l'écriture : **cohérence à terme**.",
      },
      {
        title: "Data Mesh",
        simple: "Architecture **décentralisée** : chaque **domaine métier** gère ses données comme un **produit fini** prêt à être consommé par d'autres équipes.",
        diagram: M("Data Mesh", `flowchart TB
  GOV["🏛️ Gouvernance fédérée<br/>sécurité, qualité, interopérabilité, documentation"]
  V["Domaine Ventes<br/>produit de données"]
  L["Domaine Logistique<br/>produit de données"]
  CU["Domaine Clients<br/>produit de données"]
  PL["🛠️ Plateforme en libre-service<br/>stockage, catalogue, pipelines"]
  GOV --- V
  GOV --- L
  GOV --- CU
  V --- PL
  L --- PL
  CU --- PL`),
        points: ["**4 principes** : **domaine propriétaire**, **données = produit**, **libre-service**, **gouvernance fédérée** (Z. Dehghani)."],
      },
    ],
    cheatsheet: [
      { term: "Couplage temporel", def: "L'appelant bloque tant que l'appelé ne répond pas." },
      { term: "EDA", def: "Producteurs → broker → consommateurs." },
      { term: "Atouts EDA", def: "Découplage temporel, rejouabilité." },
      { term: "Prix EDA / CQRS", def: "Cohérence à terme." },
      { term: "CQRS", def: "Modèle d'écriture ≠ modèle de lecture." },
      { term: "Data Mesh", def: "Domaine propriétaire, produit, libre-service, gouvernance fédérée." },
    ],
    compare: [{
      title: "Synchrone vs événementiel",
      headers: ["", "REST synchrone", "Event-Driven"],
      rows: [
        ["Couplage", "Temporel : tous doivent être disponibles", "Découplé dans le temps"],
        ["Panne d'un service", "L'appelant échoue", "Les événements attendent dans le broker"],
        ["Cohérence", "Immédiate", "À terme"],
        ["Ajout d'un consommateur", "Modifier l'appelant", "S'abonner au bus"],
      ],
    }],
    mnemonics: ["Data Mesh « **D-P-L-G** » : Domaine, Produit, Libre-service, Gouvernance."],
    flashcards: [
      { q: "Quel risque crée le couplage temporel des appels REST synchrones ?", a: "Si un service est lent ou en panne, **tous les appelants bloquent ou échouent** (pannes en cascade)." },
      { q: "Que sépare CQRS et quelle conséquence ?", a: "Le **modèle d'écriture** et le **modèle de lecture** ; la lecture est mise à jour après coup : **cohérence à terme**." },
      { q: "Trois atouts de l'EDA cités au cours ?", a: "**Découplage temporel**, **événements rejouables**, **cohérence à terme** (assumée)." },
      { q: "Les 4 principes du Data Mesh ?", a: "**Domaine propriétaire**, **données comme produit**, **plateforme en libre-service**, **gouvernance fédérée**." },
    ],
    quiz: [
      { q: "Le paiement tombe 30 s dans une architecture EDA :", options: ["Toutes les commandes échouent", "Les événements attendent et sont traités au retour", "Le broker supprime les événements", "Le client doit réessayer"], answer: 1, explain: "Découplage temporel." },
      { q: "Dans CQRS, la base de lecture contient :", options: ["Les règles métier", "Des vues dénormalisées rapides", "Les logs", "Les événements bruts uniquement"], answer: 1, explain: "Optimisée pour les requêtes." },
      { type: "tf", q: "Le Data Mesh centralise toutes les données dans une équipe data unique.", answer: false, explain: "Il décentralise par domaine." },
    ],
    written: [
      { q: "Comparer REST synchrone et Event-Driven pour la validation d'une commande.", answer: "**REST** : Commande appelle Stock puis Paiement et attend chaque réponse ; simple et **cohérent immédiatement**, mais **couplage temporel** : si Paiement tombe 30 s, toutes les commandes en cours échouent ou bloquent, et les pannes se propagent. **EDA** : Commande publie **CommandeCréée** dans un broker ; Stock, Paiement, Notifications, Analytique consomment à leur rythme ; Paiement publie **PaiementValidé**. Avantages : **découplage temporel**, **résilience** (les événements attendent), **rejouabilité**, ajout de consommateurs sans modifier le producteur. Coût : **cohérence à terme**, gestion des doublons et de l'ordre, débogage distribué. On peut combiner avec **CQRS** pour des lectures rapides." },
    ],
  });

  /* ───────────────────────── Chapitre 6 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "ia-infra",
    number: 6,
    title: "IA agentique, MCP, cloud souverain, FinOps, Zero-Trust",
    short: "IA et sécurité",
    overview: "Intégration de l'IA : du **chatbot via API** à l'**architecture agentique**, la **boucle agentique** et le **context engineering**, le protocole **MCP**. Infrastructure et sécurité : **cloud souverain** et **FinOps**, **Zero-Trust** vs sécurité **périmétrique**. Puis le tableau de synthèse des 5 paradigmes et le quiz de révision.",
    bigPicture: "L'IA passe de « **répondre** » à « **agir** » : elle devient un composant d'**orchestration** qui a besoin de **contexte**, d'**outils standards** (MCP) et de **garde-fous**. En parallèle, l'infrastructure doit répondre à trois questions : **où** sont les données (souveraineté), **combien** ça coûte (FinOps), **qui** a le droit (Zero-Trust).",
    bigPictureDiagram: M("Du chatbot à l'agent", `flowchart TB
  subgraph CL["Classique : chatbot via API"]
    U1["Utilisateur"] --> A1["Appel API simple (prompt)"] --> R1["Réponse en texte"]
  end
  subgraph TE["Tendance : agent autonome"]
    U2["Objectif de l'utilisateur"] --> AG["🤖 Agent : planifie et décide"]
    AG --> TO["🧰 Outils et données (MCP)"]
    TO --> AC["✅ Action exécutée"]
  end`),
    sections: [
      {
        title: "La boucle agentique et le context engineering",
        simple: "L'agent **perçoit**, **raisonne**, **agit** avec un outil, **observe** le résultat, puis recommence. Le **context engineering** décide **quoi** mettre dans la fenêtre de contexte **et quand**.",
        diagram: M("Boucle agentique", `flowchart LR
  P["1. Percevoir"] --> R["2. Raisonner"] --> A["3. Agir (outil)"] --> O["4. Observer"] --> P
  CE["🧠 Contexte : instructions et rôle,<br/>mémoire court et long terme,<br/>outils disponibles, documents RAG"] -.-> R`),
        points: ["Question d'ouverture : qui est **responsable** quand un système **agit** à votre place ? D'où le besoin de **garde-fous** et de **permissions**."],
      },
      {
        title: "MCP (Model Context Protocol)",
        simple: "Standardise la connexion entre **applications IA** (clients MCP) et **outils / sources de données** (serveurs MCP). Un protocole commun évite de **refaire chaque intégration**.",
        diagram: M("MCP", `flowchart LR
  APP["🤖 Application IA<br/>(client MCP)"] -->|"protocole MCP"| S1["Serveur Fichiers<br/>documents"]
  APP -->|"protocole MCP"| S2["Serveur Base de données<br/>données"]
  APP -->|"protocole MCP"| S3["Serveur API métier<br/>services SaaS"]`),
        points: ["Atouts : **accès standardisé**, **réutilisable** d'une app IA à l'autre. Point d'attention : **permissions et sécurité** à gérer."],
      },
      {
        title: "Cloud souverain et FinOps",
        simple: "**Cloud souverain** : contrôle **juridique** et sécurité des données. **FinOps** (Cloud Financial Management) : maîtrise et optimisation des **coûts**.",
        table: {
          headers: ["Cloud souverain", "FinOps"],
          rows: [
            ["Localisation **maîtrisée** des données", "1. **Mesurer** : coûts par équipe et par service"],
            ["Exploitation sous une **juridiction choisie**", "2. **Optimiser** : dimensionnement, réservations, extinction auto"],
            ["**Réversibilité** et portabilité", "3. **Piloter** : budgets, alertes, revue continue"],
            ["Moteur : conformité (**RGPD, NIS2**)", "Moteur : maîtrise du coût **variable** du cloud"],
          ],
        },
      },
      {
        title: "Zero-Trust vs périmétrique",
        simple: "**Périmétrique** : le réseau interne est une **zone de confiance** derrière un pare-feu, donc un attaquant entré se déplace **librement** (mouvement latéral). **Zero-Trust** : « **ne jamais faire confiance, toujours vérifier** » ; un **moteur de politiques** vérifie **identité, appareil, contexte** à **chaque requête**.",
        diagram: M("Deux modèles de sécurité", `flowchart TB
  subgraph PER["🏰 Périmétrique"]
    FW["Pare-feu"] --> Z["Zone interne de confiance<br/>App ↔ BDD ↔ API<br/>mouvement latéral libre"]
  end
  subgraph ZT["🛡️ Zero-Trust"]
    PE["Moteur de politiques<br/>identité, appareil, contexte"]
    A1["App"] -->|"vérifié"| PE
    PE -->|"autorisé"| B1["BDD"]
    PE -->|"autorisé"| C1["API"]
  end`),
        points: ["Principes : **moindre privilège**, **segmentation fine**, vérification **à chaque requête** (NIST SP 800-207)."],
      },
      {
        title: "Synthèse des 5 paradigmes",
        simple: "Le tableau à savoir reproduire.",
        table: {
          headers: ["Paradigme", "Classique", "Tendance 2026-2027", "Cas d'usage"],
          rows: [
            ["**Structure du code**", "Monolithe en couches (MVC)", "Monolithe modulaire, hexagonale, Onion, Clean", "Applications métier évolutives sans coût réseau"],
            ["**Distribution**", "Microservices généralisés", "Microservices ciblés, Serverless, Edge-first", "Scalabilité isolée, faible latence"],
            ["**Flux de données**", "REST synchrone", "EDA, CQRS, Data Mesh", "Temps réel, asynchrone, IA"],
            ["**Intégration IA**", "Chatbots via API simple", "Agentique, context engineering, MCP", "Automatisation autonome"],
            ["**Infra et sécurité**", "Cloud générique, périmètre", "Cloud souverain, FinOps, Zero-Trust", "Conformité et maîtrise des coûts"],
          ],
        },
        examTip: "À retenir : **aucune architecture universelle** ; **modulaire d'abord** ; l'**asynchrone découple mais impose la cohérence à terme** ; l'IA agentique exige **contexte, outils standards et garde-fous** ; **souveraineté, coûts et sécurité** se conçoivent **dès le départ**.",
      },
    ],
    cheatsheet: [
      { term: "Agentique", def: "L'IA planifie, décide, agit via des outils." },
      { term: "Boucle", def: "Percevoir, raisonner, agir, observer." },
      { term: "Context engineering", def: "Quoi mettre dans le contexte, et quand." },
      { term: "MCP", def: "Standard client IA ↔ serveurs d'outils/données." },
      { term: "Cloud souverain", def: "Localisation, juridiction, réversibilité ; RGPD, NIS2." },
      { term: "FinOps", def: "Mesurer, optimiser, piloter." },
      { term: "Zero-Trust", def: "Never trust, always verify ; moindre privilège, segmentation." },
    ],
    mnemonics: ["FinOps « **M-O-P** » : Mesurer, Optimiser, Piloter.", "Agent « **P-R-A-O** » : Percevoir, Raisonner, Agir, Observer."],
    flashcards: [
      { q: "Différence chatbot vs agent ?", a: "Le chatbot **répond** par du texte ; l'agent **planifie, décide et agit** via des outils." },
      { q: "Quel problème MCP résout-il ?", a: "Il **standardise** la connexion entre applications IA et outils/données : plus besoin de **refaire chaque intégration**." },
      { q: "Que contient le contexte d'un agent ?", a: "**Instructions et rôle**, **mémoire** court/long terme, **outils** disponibles, **documents récupérés (RAG)**." },
      { q: "Les 3 étapes FinOps ?", a: "**Mesurer**, **optimiser**, **piloter**." },
      { q: "Que signifie « ne jamais faire confiance, toujours vérifier » ?", a: "Aucune requête n'est fiable parce qu'elle vient du réseau interne : **identité, appareil et contexte** sont vérifiés **à chaque requête**, avec **moindre privilège**." },
    ],
    quiz: [
      { q: "Le moteur de la souveraineté cloud est surtout :", options: ["Le coût", "La conformité réglementaire (RGPD, NIS2)", "La latence", "Le cold start"], answer: 1, explain: "FinOps vise le coût." },
      { q: "Dans le modèle périmétrique, un attaquant entré peut :", options: ["Rien faire", "Se déplacer latéralement librement", "Seulement lire les logs", "Être bloqué à chaque requête"], answer: 1, explain: "Zone interne de confiance." },
      { type: "tf", q: "MCP rend une intégration réutilisable d'une application IA à une autre.", answer: true, explain: "Protocole commun." },
    ],
    written: [
      { q: "Expliquer l'architecture agentique et le rôle de MCP, puis les risques.", answer: "Classique : l'application envoie un **prompt** à une API et reçoit du **texte**. Agentique : l'utilisateur donne un **objectif**, l'agent **planifie et décide**, appelle des **outils et données**, exécute une **action**, en boucle **percevoir → raisonner → agir → observer**. Le **context engineering** choisit ce qui entre dans la fenêtre : instructions et rôle, mémoire, outils, documents RAG. **MCP** standardise l'accès : l'app IA est **client MCP**, chaque source (fichiers, base, API métier) expose un **serveur MCP** ; intégrations réutilisables. Risques : l'agent **agit**, donc question de **responsabilité**, besoin de **permissions** fines, **garde-fous**, journalisation, et sécurité Zero-Trust sur chaque appel d'outil." },
    ],
  });

  /* ───────────────────────── Chapitre 7 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "smarthealth",
    number: 7,
    title: "Projet SmartHealth 2026 : tout le cours appliqué",
    short: "Projet SmartHealth",
    overview: "Le projet intégrateur : une plateforme de **télé-médecine** reliant patients, praticiens et **capteurs IoT médicaux** (cardiaques, glycémiques), avec un **assistant IA** de pré-diagnostic, de **1 000 à plus de 1 000 000** d'utilisateurs, sous **RGPD, NIS2, HDS**. Phase 1 : exigences, arbitrage, conception **hexagonale**. Phase 2 : **monolithe modulaire**, **EDA**, **CQRS**. Phase 3 : **RAG + MCP**, **Zero-Trust**, **observabilité (OpenTelemetry)** et **FinOps / Green IT**.",
    bigPicture: "Chaque choix se justifie par un **compromis** : démarrer en **monolithe modulaire** (équipe et domaine encore jeunes), extraire l'**analyse d'images** lourde (charge très différente) ; découpler par **événements** pour encaisser les pics IoT ; **CQRS** pour les historiques ; **MCP** pour brancher l'IA aux dossiers sans couplage ; **Zero-Trust** et **cloud souverain** parce que ce sont des données de **santé**.",
    bigPictureDiagram: M("Architecture cible SmartHealth", `flowchart LR
  IOT["📟 Capteurs IoT<br/>cardiaques, glycémiques"] --> GW["🛡️ Passerelle Zero-Trust<br/>IAM, politiques dynamiques"]
  APPS["📱 Patients, praticiens"] --> GW
  GW --> MM["🧱 Monolithe modulaire<br/>Consultations, Patients, Facturation"]
  MM -->|"événements"| BUS["📮 Bus d'événements"]
  BUS --> IMG["λ Analyse d'images<br/>microservice ou Serverless"]
  BUS --> READ[("Base de lecture CQRS<br/>historiques")]
  BUS --> NOTIF["Notifications SMTP / SMS"]
  AI["🤖 Assistant IA (RAG)"] -->|"MCP"| MM
  OBS["📈 OpenTelemetry<br/>traces, métriques, logs + FinOps"] -.-> MM`),
    sections: [
      {
        title: "Phase 1 : exigences et arbitrage",
        simple: "**3 BF** prioritaires et **5 BNF**, un **scénario de qualité** pour la performance, puis **3 décisions** évaluées avec la **grille des 4 critères**.",
        table: {
          headers: ["Élément", "Exemple de réponse"],
          rows: [
            ["**BF**", "Planifier / mener une téléconsultation ; collecter et afficher les mesures IoT ; pré-diagnostic IA sur le dossier"],
            ["**BNF**", "**Performance**, **disponibilité**, **sécurité / confidentialité**, **scalabilité** (1 k → 1 M), **interopérabilité** (normes santé)"],
            ["**Scénario perf.**", "Source : 100 000 patients ; stimulus : envoi de mesures simultanées ; environnement : pic du soir ; artefact : service d'ingestion ; réponse : toutes les mesures traitées ; mesure : **p95 inférieur à 500 ms, 0 perte**"],
            ["**Décisions d'architecture**", "Monolithe modulaire + extraction ciblée ; bus d'événements ; Zero-Trust + cloud souverain (portée globale, coût de changement élevé, impact fort sur les BNF, nombreuses parties prenantes)"],
          ],
        },
      },
      {
        title: "Phase 1 : hexagone de la Gestion des Consultations",
        simple: "Domaine au centre, ports et adaptateurs autour.",
        diagram: M("Gestion des Consultations", `flowchart LR
  REST["API REST"] --> PIN["Port entrant<br/>PlanifierConsultation, ValiderConsultation"]
  PIN --> DOM["🎯 Domaine<br/>Consultation, Praticien, Patient (entités)<br/>Créneau, Motif (objets-valeurs)<br/>règles : pas de chevauchement, consentement"]
  DOM --> POUT["Ports sortants<br/>ConsultationRepository, Notifier, EventPublisher"]
  SQL["Adaptateur base SQL"] -.->|"implémente"| POUT
  SMS["Adaptateur SMTP / SMS"] -.->|"implémente"| POUT
  BRK["Adaptateur broker"] -.->|"implémente"| POUT`),
      },
      {
        title: "Phase 2 : distribution, EDA, CQRS",
        simple: "Démarrer en **monolithe modulaire** : domaine encore mouvant, une seule équipe, transactions simples, pas de coût réseau ; frontières étanches pour extraire plus tard. Isoler **l'analyse d'images médicales** (calcul lourd, sporadique) en **microservice** ou **Serverless**.",
        diagram: M("Validation de consultation par événements", `sequenceDiagram
  participant P as Praticien
  participant C as Module Consultations
  participant B as Bus
  participant F as Facturation
  participant N as Notifications
  participant R as Projection lecture
  P->>C: ValiderConsultation
  C->>B: ConsultationValidée
  B->>F: facturer
  B->>N: SMS / e-mail au patient
  B->>R: mettre à jour l'historique`),
        points: [
          "vs **REST/gRPC** : plus de **couplage temporel**, une panne de Notifications ne bloque pas la validation ; prix : **cohérence à terme**.",
          "**CQRS** : écriture transactionnelle (intégrité métier) ; lecture **dénormalisée** pour rechercher vite les **historiques** patients.",
        ],
      },
      {
        title: "Phase 3 : IA, Zero-Trust, observabilité, FinOps",
        simple: "Pipeline **RAG** : indexer dossiers et règles médicales → récupérer les passages pertinents → les placer dans le contexte du modèle → réponse **sourcée** validée par un praticien. **MCP** connecte l'agent aux **API de dossiers** sans couplage rigide.",
        diagram: M("RAG + MCP", `flowchart LR
  Q["Question du praticien"] --> AG["🤖 Agent de pré-diagnostic"]
  AG -->|"MCP"| DOS["Serveur MCP<br/>dossiers médicaux"]
  AG -->|"recherche"| VDB[("Index vectoriel<br/>règles, protocoles")]
  VDB --> CTX["Contexte augmenté"]
  DOS --> CTX
  CTX --> LLM["Modèle"] --> REP["Proposition sourcée<br/>validée par un humain"]`),
        points: [
          "**Zero-Trust** : IAM (identité forte, MFA), **politiques dynamiques** (rôle, appareil, contexte), **chiffrement de bout en bout**, moindre privilège, segmentation ; hébergement **HDS** / cloud **souverain**.",
          "**Observabilité** OpenTelemetry : **traces, métriques, logs**.",
          "**FinOps / Green IT** : coûts par module, dimensionnement, extinction auto, Serverless pour les tâches sporadiques, suivi de l'empreinte carbone.",
        ],
      },
    ],
    cheatsheet: [
      { term: "SmartHealth", def: "Télé-médecine + IoT + IA, 1 k → 1 M, RGPD, NIS2, HDS." },
      { term: "Phase 1", def: "BF/BNF, scénario de qualité, grille 4 critères, hexagone." },
      { term: "Phase 2", def: "Monolithe modulaire, extraction images, EDA, CQRS." },
      { term: "Phase 3", def: "RAG + MCP, Zero-Trust, OpenTelemetry, FinOps / Green IT." },
      { term: "OpenTelemetry", def: "Traces, métriques, logs." },
    ],
    flashcards: [
      { q: "Pourquoi démarrer SmartHealth en monolithe modulaire ?", a: "Domaine encore **mouvant**, équipe réduite, **transactions** simples, **pas de coût réseau** ; frontières étanches pour **extraire** plus tard." },
      { q: "Quel composant extraire en premier, et pourquoi ?", a: "L'**analyse d'images médicales** : calcul **lourd et sporadique**, charge très différente → microservice ou **Serverless**." },
      { q: "Rôle de MCP dans SmartHealth ?", a: "Connecter l'agent de pré-diagnostic aux **API de dossiers médicaux** de façon **standard**, sans couplage rigide." },
      { q: "Les 3 piliers d'observabilité OpenTelemetry ?", a: "**Traces**, **métriques**, **logs**." },
      { q: "Réglementations du projet ?", a: "**RGPD**, **NIS2**, **HDS** (hébergement de données de santé)." },
    ],
    quiz: [
      { q: "Pour rechercher vite l'historique d'un patient, on utilise :", options: ["Le modèle d'écriture", "Une base de lecture dénormalisée (CQRS)", "Un appel REST synchrone en chaîne", "Le broker directement"], answer: 1, explain: "Modèle de lecture." },
      { q: "Un scénario de qualité contient combien d'éléments ?", options: ["4", "5", "6", "8"], answer: 2, explain: "Source, stimulus, environnement, artefact, réponse, mesure." },
      { type: "tf", q: "Dans le projet, l'assistant IA doit pouvoir valider seul un diagnostic.", answer: false, explain: "Pré-diagnostic, validé par un praticien (garde-fou)." },
    ],
    written: [
      { q: "Proposer et justifier l'architecture de SmartHealth 2026.", answer: "**Exigences** : BF (téléconsultation, mesures IoT, pré-diagnostic IA) ; BNF (performance, disponibilité, sécurité, scalabilité 1 k → 1 M, interopérabilité) ; scénario de qualité à 6 éléments pour la charge IoT. **Structure** : monolithe **modulaire** (Consultations, Patients, Facturation), chaque module en **hexagonale** (domaine Consultation, ports PlanifierConsultation / ConsultationRepository / Notifier, adaptateurs REST, SQL, SMTP/SMS). **Distribution** : extraire **l'analyse d'images** en microservice ou Serverless. **Flux** : **EDA** (ConsultationValidée → facturation, notifications, projections) pour supprimer le couplage temporel et encaisser les pics ; **CQRS** pour les historiques. **IA** : pipeline **RAG** et **MCP** vers les dossiers, avec validation humaine. **Infra/sécurité** : cloud **souverain** HDS (RGPD, NIS2), **Zero-Trust** (IAM, politiques dynamiques, chiffrement bout en bout, moindre privilège), **OpenTelemetry** (traces, métriques, logs), **FinOps / Green IT** (mesurer, optimiser, piloter)." },
    ],
  });
})();
