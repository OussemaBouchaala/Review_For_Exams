/* Conduite du changement (RT5, examen final). Source : 3 cours + fiche projet du Classroom. */
(() => {
  const M = (caption, content) => ({ type: "mermaid", caption, content });
  const S = "conduite";

  StudyHub.registerSubject({
    id: S,
    term: "exam",
    hue: 24,
    lang: "fr",
    emoji: "🔄",
    code: "RT5 · INSAT",
    title: "Conduite du Changement",
    description: "Pourquoi et comment changer une organisation : définitions, facteurs, rôle du manager, modèles Lewin / Kotter / ADKAR, résistances (courbe du deuil), stratégies, outils (QQOQCP, carte des acteurs, plan de communication, quick wins).",
    studyPlan: [
      "Chapitre 1 : retiens **70 % d'échecs**, les **5 facteurs** (technologie, stratégie, culture, pouvoir, configuration) et les **3 sous-objectifs** (adhérer → transformer → évoluer).",
      "Chapitre 2 : sache dérouler **Lewin** (dégel → changement → regel), les **8 étapes de Kotter** dans l'ordre, et **ADKAR** avec l'exemple papier → plateforme numérique.",
      "Chapitre 3 : **courbe du deuil** (choc, remise en question, remobilisation, engagement), **4 formes** de résistance, **3 stratégies**, et les outils (QQOQCP, carte des acteurs, plan de communication).",
      "Entraîne-toi sur les questions rédigées : elles reprennent le format du projet (diagnostic, acteurs, plan d'actions, communication).",
    ],
    chapters: [],
  });

  /* ───────────────────────── Chapitre 1 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "intro",
    number: 1,
    title: "Le changement et sa conduite",
    short: "Introduction",
    overview: "Pourquoi les organisations changent, ce qu'est un changement, ses types, pourquoi il faut le **conduire** (70 % d'échecs), le rôle du manager et les facteurs d'échec.",
    bigPicture: "Changer = **passer d'un état A à un état B**. L'environnement (économie, technologie, politique, société) pousse l'entreprise à changer, mais **les personnes résistent**. La **conduite du changement** est la démarche qui fait **adhérer** les acteurs, pour **transformer** puis **faire évoluer** durablement l'organisation.",
    bigPictureDiagram: M("De la pression externe au changement réussi", `flowchart LR
  E["🌍 Environnement<br/>économie · technologie<br/>politique · société"] --> A["🏢 État A<br/>organisation actuelle"]
  A -->|"🔄 transition<br/>zones d'incertitude"| B["🚀 État B<br/>nouvelle organisation"]
  C["🧭 Conduite du changement<br/>adhérer → transformer → évoluer"] -.->|"réduit les résistances"| B`),
    sections: [
      {
        title: "Pourquoi changer ?",
        simple: "L'entreprise change parce que son **environnement** change : clients, technologies, actionnaires, mondialisation, réglementation, syndicats. Alain Rondeau (1999) classe ces **sources de transformation** en 4 familles.",
        diagram: M("Les 4 sources de transformation (Rondeau, 1999)", `flowchart TB
  C(("🏢 Entreprise"))
  EC["💰 Économiques<br/>mondialisation · concurrence<br/>économie du savoir"] --> C
  T["💻 Technologiques<br/>NTIC · échange de données<br/>SI intégrés, ERP"] --> C
  P["🏛️ Politiques<br/>déréglementation des marchés<br/>précarité des contrôles"] --> C
  SO["👥 Sociales<br/>diversité de la main-d'œuvre<br/>déclin de la hiérarchie · autonomie"] --> C`),
        table: {
          headers: ["Facteur", "Exemple du cours"],
          rows: [
            ["**Technologie**", "Modification d'un système d'information"],
            ["**Stratégie**", "Changement du cœur de métier"],
            ["**Culture**", "Modification des valeurs de l'entreprise"],
            ["**Pouvoir**", "Adaptation à la réglementation en vigueur"],
            ["**Configuration**", "Adaptation à des contraintes structurelles"],
          ],
        },
        examTip: "« Citez les 5 facteurs qui suscitent le changement » : **Technologie, Stratégie, Culture, Pouvoir, Configuration** (moyen mnémo : **T-S-C-P-C**).",
      },
      {
        title: "Qu'est-ce que le changement ? Ses types",
        simple: "Le changement est une **transition** : un processus qui fait passer d'un **état A à un état B** (organisation A → B, procédure A → B, produit A → B). On distingue le changement de **comportement**, de **culture** et le changement **organisationnel**.",
        diagram: M("Types de changement", `flowchart TB
  CH["🔄 Changement"] --> CO["🙋 de comportement"]
  CH --> CU["🎭 de culture"]
  CH --> OR["🏢 organisationnel<br/>modification durable de l'environnement,<br/>de la structure ou du personnel"]
  OR --> G["🌐 Global<br/>toutes les activités et unités"]
  OR --> P["🧩 Partiel<br/>une partie seulement,<br/>moins complexe, moins d'impact"]`),
        points: [
          "**Changement organisationnel** : modification **durable** apportée à l'environnement, la structure ou au personnel, en vue d'une **amélioration significative** du fonctionnement et des résultats.",
          "**Global** : concerne l'ensemble des activités, services et unités. **Partiel** : une partie seulement, moins complexe, mais généralement moins d'impact sur la performance globale.",
        ],
      },
      {
        title: "Pourquoi conduire le changement ?",
        simple: "En moyenne **70 % des programmes de changement échouent**. Changer est un **risque**, et la **résistance au changement** est une cause majeure d'échec. La **conduite du changement** (Change Management) est née dans les années 90 avec les grands projets informatiques (ERP) : au départ, seulement **communication + formation**.",
        diagram: M("Sans ou avec conduite du changement", `flowchart LR
  P["📋 Projet de changement"] --> N["❌ Imposé sans accompagnement"] --> R["😠 Résistances"] --> F["💥 Échec (70 %)"]
  P --> Y["✅ Conduit : expliquer,<br/>communiquer, former"] --> AD["🤝 Adhésion"] --> S["🏆 Réussite"]`),
        points: [
          "La conduite du changement consiste d'abord à **faire accepter** à des collaborateurs qui ne les ont souvent **pas choisies** des prescriptions qu'ils **ne peuvent pas modifier**.",
          "Aujourd'hui c'est un **facteur clé** des stratégies de transformation, et une **compétence managériale très recherchée**.",
          "Chaque acteur se demande : **« qu'ai-je à perdre, qu'ai-je à gagner ? »**. Ces questions créent des **zones d'incertitude** que le management doit **réduire**.",
        ],
        examTip: "Chiffre à retenir : **70 %** des projets de changement échouent, faute d'accompagnement.",
      },
      {
        title: "Le rôle du manager",
        simple: "Le manager **accompagne** : il **explique** et **convainc**. Il est garant de la **formation** et de l'**information** des salariés concernés.",
        diagram: M("Les 5 missions du manager dans le changement", `flowchart LR
  M(("🧑‍💼 Manager"))
  M --> A["🗣️ Argumenter<br/>pourquoi changer"]
  M --> B["🗺️ Cartographier<br/>attentes et compétences"]
  M --> C["📅 Vision moyen / long terme<br/>plannings, production"]
  M --> D["📣 Communiquer la vision<br/>favoriser l'adhésion"]
  M --> E["🧯 Traiter les résistances<br/>une par une"]`),
        table: {
          headers: ["Point de changement", "Ce que le manager modifie"],
          rows: [
            ["**Structure**", "Relations d'autorité, refonte de postes, mécanismes de coordination"],
            ["**Technologie**", "Processus de travail, méthodes de travail, équipement"],
            ["**Personnel**", "Attitudes, attentes, perceptions, comportements"],
          ],
        },
      },
      {
        title: "Objectifs de la conduite du changement",
        simple: "**Objectif principal** : préparer les salariés pour que le **temps d'apprentissage soit le plus court possible** et que les **effets du changement se fassent sentir le plus tôt possible**. Il se décline en **3 sous-objectifs** qui s'enchaînent.",
        diagram: M("Les 3 sous-objectifs s'enchaînent", `flowchart LR
  A["🤝 ADHÉRER<br/>individus<br/>expliquer, communiquer,<br/>former, accompagner"] --> T["🔧 TRANSFORMER<br/>groupe<br/>diagnostic de l'existant,<br/>solutions, pratiques innovantes"] --> E["🌱 ÉVOLUER<br/>entreprise, moyen/long terme<br/>nouvelle manière de<br/>travailler et de penser"]`),
        examTip: "L'ordre compte : la **transformation dépend de l'adhésion**, et l'**évolution est la conséquence** de la transformation.",
      },
      {
        title: "Facteurs d'échec",
        simple: "La plupart des échecs viennent des **personnes** et du **pilotage**, pas de la technique.",
        diagram: M("Les 8 facteurs d'échec", `flowchart TB
  F(("💥 Échec"))
  F --- a["Non-adhésion des acteurs"]
  F --- b["Attentes non comprises"]
  F --- c["Livrables mal formalisés"]
  F --- d["Manque d'information"]
  F --- e["Inertie des structures ignorée"]
  F --- f["Problèmes non vus / non résolus"]
  F --- g["Pas de formation"]
  F --- h["Pas d'outils de pilotage"]`),
        points: [
          "Conclusion du cours : délaisser un existant pour un avenir incertain invite à la **méfiance** selon le **risque perçu**. La clé : une démarche visant **l'adhésion et la participation**, avec cadrage du périmètre, **communication, formation, accompagnement**, et **mesure permanente**.",
        ],
      },
    ],
    cheatsheet: [
      { term: "Changement", def: "Transition d'un état A vers un état B (organisation, procédure, produit)." },
      { term: "4 sources (Rondeau 1999)", def: "Économiques, technologiques, politiques, sociales." },
      { term: "5 facteurs", def: "Technologie, stratégie, culture, pouvoir, configuration." },
      { term: "3 types", def: "Comportement, culture, organisationnel (global ou partiel)." },
      { term: "70 %", def: "Part des programmes de changement qui échouent." },
      { term: "Zones d'incertitude", def: "Nées de « qu'ai-je à perdre / à gagner ? » ; le management doit les réduire." },
      { term: "Objectif principal", def: "Apprentissage le plus court, effets le plus tôt possible." },
      { term: "3 sous-objectifs", def: "Adhérer (individus) → Transformer (groupe) → Évoluer (entreprise)." },
      { term: "3 points du manager", def: "Structure, technologie, personnel." },
    ],
    flashcards: [
      { q: "Définition du changement ?", a: "Une **transition** : un processus qui fait passer d'un **état A à un état B**." },
      { q: "Les 4 familles de sources de transformation (Rondeau) ?", a: "**Économiques, technologiques, politiques, sociales.**" },
      { q: "Les 5 facteurs qui suscitent le changement ?", a: "**Technologie** (SI), **stratégie** (cœur de métier), **culture** (valeurs), **pouvoir** (réglementation), **configuration** (contraintes structurelles)." },
      { q: "Changement global vs partiel ?", a: "**Global** : toute l'organisation. **Partiel** : une partie, moins complexe, moins d'impact sur la performance globale." },
      { q: "Quel pourcentage de projets de changement échouent ?", a: "En moyenne **70 %**." },
      { q: "D'où vient la conduite du changement ?", a: "Des **années 90**, avec les grands projets informatiques ; au départ **communication + formation** uniquement." },
      { q: "Les 3 sous-objectifs de la CC ?", a: "**Adhérer** (individus), **transformer** (groupe), **évoluer** (entreprise, moyen/long terme)." },
      { q: "Les 3 points de changement pour le manager ?", a: "**Structure**, **technologie**, **personnel**." },
      { q: "Citez 4 facteurs d'échec.", a: "Non-adhésion, attentes non comprises, manque d'information, pas de formation (aussi : livrables mal formalisés, inertie, problèmes non résolus, pas d'outils de pilotage)." },
    ],
    quiz: [
      { q: "Combien de programmes de changement échouent en moyenne ?", options: ["10 %", "30 %", "50 %", "70 %"], answer: 3, explain: "Chiffre du cours : **70 %**." },
      { q: "« Modification d'un SI » est un exemple de quel facteur ?", options: ["Culture", "Technologie", "Pouvoir", "Configuration"], answer: 1, explain: "Technologie : ex. modification d'un système d'information." },
      { q: "« Adaptation à la réglementation en vigueur » relève de :", options: ["Stratégie", "Culture", "Pouvoir", "Technologie"], answer: 2, explain: "Le **pouvoir**." },
      { q: "Quel sous-objectif vient en premier ?", options: ["Transformer", "Évoluer", "Adhérer", "Mesurer"], answer: 2, explain: "Sans adhésion, pas de transformation." },
      { type: "tf", q: "À l'origine, la conduite du changement regroupait seulement la communication et la formation.", answer: true, explain: "Oui, avec les grands projets informatiques des années 90." },
      { q: "Les NTIC et les ERP sont des sources de nature :", options: ["Économique", "Technologique", "Politique", "Sociale"], answer: 1, explain: "Sources technologiques (Rondeau)." },
      { q: "Le changement partiel :", options: ["Concerne toute l'organisation", "Est plus complexe que le global", "A généralement moins d'impact sur la performance globale", "N'est pas un changement organisationnel"], answer: 2, explain: "Moins complexe et moins d'impact." },
      { q: "La refonte de postes fait partie du point de changement :", options: ["Structure", "Technologie", "Personnel", "Culture"], answer: 0, explain: "Structure : relations d'autorité, refonte de postes, coordination." },
    ],
    written: [
      { q: "Définissez le changement organisationnel et expliquez pourquoi il faut le « conduire ».", answer: "Le changement organisationnel est une **modification durable** de l'environnement, de la structure ou du personnel d'une organisation, en vue d'une **amélioration significative** de son fonctionnement et de ses résultats (global ou partiel). Il faut le conduire car **70 % des programmes échouent** : le changement est un risque et la **résistance** est une cause majeure d'échec. Chaque acteur se demande ce qu'il a à perdre ou à gagner, ce qui crée des **zones d'incertitude** que le management doit réduire par l'**explication, la communication, la formation et l'accompagnement**." },
      { q: "Présentez les 3 sous-objectifs de la conduite du changement et leur enchaînement.", answer: "**Adhérer** (niveau individu) : ne pas imposer mais expliquer, communiquer, former, accompagner. **Transformer** (groupe) : quand les individus adhèrent, ils se mettent en production : diagnostic de l'existant, solutions, pratiques innovantes. **Évoluer** (entreprise, moyen/long terme) : les transformations construisent une **nouvelle manière de travailler et de penser**. Chaque étape dépend de la précédente." },
    ],
  });

  /* ───────────────────────── Chapitre 2 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "modeles",
    number: 2,
    title: "Les modèles de changement : Lewin, Kotter, ADKAR",
    short: "Modèles",
    overview: "Trois modèles pour structurer un changement : **Lewin** (dégel → changement → regel, par la persuasion), **Kotter** (8 étapes, le manager comme relais), **ADKAR** (le parcours individuel en 5 étapes).",
    bigPicture: "Chaque modèle regarde le changement sous un angle : **Lewin** = la **dynamique** (dégeler, changer, regeler), **Kotter** = le **leadership collectif** (8 étapes portées par les managers), **ADKAR** = le **parcours de chaque individu** (5 étapes). Le succès dépend moins du modèle que de sa **bonne adaptation au contexte**.",
    bigPictureDiagram: M("Trois angles complémentaires", `flowchart LR
  L["🧊 LEWIN<br/>dynamique<br/>dégel → changement → regel"] --> X(("🎯 Changement<br/>réussi"))
  K["📣 KOTTER<br/>leadership collectif<br/>8 étapes"] --> X
  A["🙋 ADKAR<br/>parcours individuel<br/>5 étapes"] --> X`),
    sections: [
      {
        title: "Pourquoi accompagner le changement",
        simple: "Décider un changement et l'implémenter **sans se préoccuper des impacts** mène immanquablement à l'**échec**. Penser la transformation **globalement** permet d'analyser, d'anticiper et de s'adapter.",
        diagram: M("Ce qu'apporte une réflexion globale", `flowchart LR
  R(("🧠 Réflexion<br/>globale"))
  R --> a["📏 Mesurer les impacts<br/>équipe, service, entreprise"]
  R --> b["⚖️ Examiner les forces<br/>en présence"]
  R --> c["🔗 Relations<br/>cause → effet"]
  R --> d["🧱 Identifier<br/>les résistances"]
  R --> e["🌊 S'adapter<br/>sereinement"]`),
      },
      {
        title: "Le modèle de Lewin : dégel, changement, regel",
        simple: "Kurt Lewin voit le changement comme une **dynamique en 3 temps** : **dégeler** (sortir des habitudes), **changer** (adopter le nouveau), **regeler** (stabiliser). C'est un modèle de **changement par la persuasion** : l'état souhaité est la **force motrice** et les acteurs sont les **agents du changement**.",
        analogy: "Comme un **glaçon** qu'on veut remodeler : on le fait fondre (dégel), on verse l'eau dans le nouveau moule (changement), puis on le recongèle (regel) pour qu'il garde sa forme.",
        diagram: M("Les 3 phases de Lewin", `flowchart LR
  D["🧊➡️💧 DÉGEL<br/>remettre en cause<br/>l'existant"] --> C["🔄 CHANGEMENT<br/>arguments · médias · relais<br/>expérimentations"] --> R["💧➡️🧊 REGEL<br/>engagement, ancrage<br/>nouvel équilibre"]`),
        diagrams: [
          M("Les 7 étapes de la persuasion (Lewin)", `flowchart TB
  s1["1️⃣ Définir la cible<br/>et les acteurs"] --> s2["2️⃣ Argumentaire<br/>quoi · comment · pourquoi"] --> s3["3️⃣ Médias<br/>privilégier les médias chauds"] --> s4["4️⃣ Relais légitimes<br/>et attractifs"]
  s4 --> s5["5️⃣ Expérimentations<br/>mises en situation"] --> s6["6️⃣ Focus groupes<br/>échanges"] --> s7["7️⃣ Appropriation<br/>engagement des acteurs"]`),
        ],
        points: [
          "**Médias chauds** = avec **interaction** (réunions, ateliers) : à privilégier pour les **changements de comportement**.",
          "**Relais** : des personnes légitimes qui couvrent la cible et portent le message **au quotidien**.",
        ],
        examTip: "Les 3 mots-clés de Lewin : **dégel, changement, regel** (unfreeze, change, refreeze).",
      },
      {
        title: "Le modèle de Kotter : 8 étapes",
        simple: "John Kotter (*Leading Change*, 1996), après une enquête sur une centaine d'entreprises, explique les échecs par **l'absence de méthodologie**. Pour lui, le changement se fait par **l'attitude des managers au quotidien** : ce sont des **relais et des traducteurs**. Il propose **8 étapes**.",
        diagram: M("Les 8 étapes de Kotter (dans l'ordre)", `flowchart LR
  k1["1️⃣ Créer<br/>l'urgence"] --> k2["2️⃣ Former une<br/>coalition"] --> k3["3️⃣ Créer<br/>une vision"] --> k4["4️⃣ Communiquer<br/>la vision"]
  k4 --> k5["5️⃣ Inciter<br/>à l'action"] --> k6["6️⃣ Victoires<br/>rapides"] --> k7["7️⃣ Consolider<br/>les succès"] --> k8["8️⃣ Ancrer le<br/>changement"]`),
        table: {
          headers: ["Étape", "Ce qu'on fait"],
          rows: [
            ["1. **Urgence**", "Sentiment d'urgence (*burning platform*) par l'argumentation"],
            ["2. **Coalition**", "Le manager établit un leadership pour entraîner ses collaborateurs"],
            ["3. **Vision**", "Une vision du futur pour éviter la peur du changement"],
            ["4. **Communiquer**", "Rappeler très régulièrement la cible et l'urgence"],
            ["5. **Inciter à l'action**", "Expérimenter et traiter les obstacles (résistances, irritants)"],
            ["6. **Victoires rapides**", "Des repères et réalisations visibles pour engager les acteurs"],
            ["7. **Consolider**", "Généraliser les expérimentations réussies"],
            ["8. **Ancrer**", "Le plus difficile : l'ancrage est plus long que l'accompagnement"],
          ],
        },
        examTip: "Moyen mnémo : **U-C-V-C-A-V-C-A** (Urgence, Coalition, Vision, Communiquer, Action, Victoires, Consolider, Ancrer). L'étape la plus difficile = **ancrer**.",
      },
      {
        title: "Le modèle ADKAR : le parcours de l'individu",
        simple: "ADKAR se concentre sur **l'individu** : un projet technique ne réussit pas si les personnes **ne l'adoptent pas**. 5 étapes, chacune est un **point de blocage possible** à diagnostiquer.",
        diagram: M("ADKAR : 5 étapes individuelles", `flowchart LR
  A["💡 Awareness<br/>conscience<br/>du besoin"] --> D["❤️ Desire<br/>désir de<br/>participer"] --> K["📘 Knowledge<br/>savoir<br/>comment"] --> AB["🛠️ Ability<br/>capacité à<br/>le faire"] --> R["🏅 Reinforcement<br/>renforcement<br/>durable"]`),
        diagrams: [
          M("Exemple du cours : papier → plateforme numérique", `flowchart TB
  A["💡 Awareness<br/>expliquer les raisons :<br/>gain de temps, traçabilité"] --> D["❤️ Desire<br/>montrer les bénéfices :<br/>moins d'erreurs, visibilité"]
  D --> K["📘 Knowledge<br/>former les utilisateurs<br/>à l'outil"] --> AB["🛠️ Ability<br/>accompagner la<br/>première utilisation"] --> R["🏅 Reinforcement<br/>valoriser les bonnes pratiques,<br/>féliciter les progrès"]`),
        ],
        points: [
          "Met **l'humain au centre**, pas seulement la technique.",
          "Aide à **diagnostiquer les blocages** : manque de compréhension (A), de motivation (D) ou de compétences (K/A).",
          "Méthode **simple et universelle** ; favorise la communication et l'engagement tout au long du projet.",
        ],
        examTip: "Si on te donne un blocage : « ils ne savent pas pourquoi » → **Awareness** ; « ils ne veulent pas » → **Desire** ; « ils ne savent pas utiliser » → **Knowledge** ; « ils n'y arrivent pas en pratique » → **Ability** ; « ils reviennent aux anciennes habitudes » → **Reinforcement**.",
      },
      {
        title: "Comparer les trois modèles",
        simple: "Chaque modèle met l'accent sur une **dimension différente**. L'ingénieur doit les connaître pour **anticiper les résistances, planifier les étapes et faire adhérer**.",
        table: {
          headers: ["", "Lewin", "Kotter", "ADKAR"],
          rows: [
            ["Angle", "Dynamique du changement", "Leadership, mobilisation collective", "Parcours individuel"],
            ["Étapes", "3 (dégel, changement, regel)", "8", "5"],
            ["Acteur clé", "Agents du changement + relais", "Managers (relais, traducteurs)", "Chaque individu"],
            ["Force", "Simple, persuasion", "Méthodologie pas à pas", "Diagnostic précis des blocages"],
          ],
        },
        diagram: M("Correspondance approximative entre modèles", `flowchart LR
  subgraph L["Lewin"]
    l1["Dégel"] --> l2["Changement"] --> l3["Regel"]
  end
  subgraph K["Kotter"]
    k1["1-4 urgence,<br/>coalition, vision"] --> k2["5-7 action,<br/>victoires, consolider"] --> k3["8 ancrer"]
  end
  subgraph A["ADKAR"]
    a1["Awareness,<br/>Desire"] --> a2["Knowledge,<br/>Ability"] --> a3["Reinforcement"]
  end
  l1 -.- k1 -.- a1
  l3 -.- k3 -.- a3`),
      },
    ],
    cheatsheet: [
      { term: "Lewin", def: "Dégel → changement → regel ; persuasion ; l'état souhaité est la force motrice." },
      { term: "Médias chauds", def: "Avec interaction ; à privilégier pour changer les comportements." },
      { term: "Kotter (1996)", def: "8 étapes ; les managers sont des relais et des traducteurs." },
      { term: "Kotter 1→8", def: "Urgence, coalition, vision, communiquer, inciter à l'action, victoires rapides, consolider, ancrer." },
      { term: "Burning platform", def: "Le sentiment d'urgence de l'étape 1 de Kotter." },
      { term: "ADKAR", def: "Awareness, Desire, Knowledge, Ability, Reinforcement : parcours individuel." },
      { term: "Conclusion", def: "Le succès dépend plus de l'adaptation au contexte que du modèle choisi." },
    ],
    mnemonics: [
      "Kotter en 8 mots : **U**rgence, **C**oalition, **V**ision, **C**ommuniquer, **A**ction, **V**ictoires, **C**onsolider, **A**ncrer.",
      "ADKAR : « **A**vant de **D**ire **K**o, **A**ccompagne et **R**enforce ».",
    ],
    flashcards: [
      { q: "Les 3 phases de Lewin ?", a: "**Dégel** → **changement** → **regel**." },
      { q: "Chez Lewin, qu'est-ce qui est la force motrice ?", a: "**L'état souhaité** ; les acteurs sont les **agents du changement**." },
      { q: "Pourquoi privilégier les médias chauds ?", a: "Ils permettent l'**interaction**, indispensable pour les **changements de comportement**." },
      { q: "Selon Kotter, pourquoi les changements échouent-ils ?", a: "Par **absence de méthodologie** ; le changement passe par **l'attitude des managers au quotidien**." },
      { q: "Les 8 étapes de Kotter ?", a: "Créer l'urgence, former une coalition, créer une vision, communiquer la vision, inciter à l'action, générer des victoires rapides, consolider les succès, ancrer le changement." },
      { q: "Étape la plus difficile chez Kotter ?", a: "**Ancrer** le changement : les délais d'ancrage sont plus longs que les temps d'accompagnement." },
      { q: "ADKAR ?", a: "**Awareness** (conscience), **Desire** (désir), **Knowledge** (connaissance), **Ability** (capacité), **Reinforcement** (renforcement)." },
      { q: "ADKAR pour passer du papier à une plateforme numérique ?", a: "A : expliquer gain de temps / traçabilité ; D : bénéfices individuels ; K : former à l'outil ; A : accompagner la 1re utilisation ; R : valoriser, féliciter." },
      { q: "Quel modèle pour quel angle ?", a: "Lewin = dynamique ; Kotter = leadership collectif ; ADKAR = parcours individuel." },
    ],
    quiz: [
      { q: "Quelle est la 1re étape de Kotter ?", options: ["Former une coalition", "Créer l'urgence", "Créer une vision", "Ancrer"], answer: 1, explain: "Créer un sentiment d'urgence (burning platform)." },
      { q: "Quelle étape de Kotter vient juste après « Communiquer la vision » ?", options: ["Inciter à l'action", "Consolider", "Victoires rapides", "Former une coalition"], answer: 0, explain: "4 Communiquer → 5 Inciter à l'action." },
      { q: "Le « K » d'ADKAR signifie :", options: ["Kaizen", "Knowledge", "Key people", "Kick-off"], answer: 1, explain: "Knowledge : savoir comment changer." },
      { q: "Des employés formés qui reviennent à leurs vieilles habitudes : quelle étape ADKAR manque ?", options: ["Awareness", "Desire", "Ability", "Reinforcement"], answer: 3, explain: "Il faut **renforcer** et valoriser." },
      { q: "Le modèle centré sur l'individu est :", options: ["Lewin", "Kotter", "ADKAR", "Aucun"], answer: 2, explain: "ADKAR." },
      { q: "Chez Kotter, les managers sont :", options: ["Des obstacles", "Des relais et traducteurs", "Des observateurs", "Des consultants externes"], answer: 1, explain: "Ils traduisent le changement dans les actes quotidiens." },
      { type: "tf", q: "Selon le cours, le succès dépend surtout du choix du bon modèle.", answer: false, explain: "Il dépend surtout de la **capacité à l'adapter au contexte**." },
      { q: "Le « regel » de Lewin correspond à :", options: ["La remise en cause de l'existant", "La stabilisation du nouvel état", "La formation", "La création de l'urgence"], answer: 1, explain: "On fige le nouvel équilibre." },
    ],
    written: [
      { q: "Présentez le modèle de Kotter et appliquez-le au déploiement d'un nouvel ERP dans une PME.", answer: "Kotter (1996) : réussite par la **mobilisation des managers**, relais du changement, en **8 étapes**. ERP : **1 Urgence** : montrer les pertes (erreurs de stock, délais de facturation). **2 Coalition** : DG, DSI, responsables de services, utilisateurs clés. **3 Vision** : « une seule donnée partagée, zéro ressaisie ». **4 Communiquer** : réunions, newsletter, rappels réguliers. **5 Action** : pilotes, formation, traitement des irritants. **6 Victoires rapides** : premier module (achats) en service, gain mesuré. **7 Consolider** : étendre aux autres modules. **8 Ancrer** : nouvelles procédures, indicateurs, intégration dans l'onboarding." },
      { q: "Comparez Lewin, Kotter et ADKAR. Lequel choisir pour la migration d'une équipe vers un outil numérique ?", answer: "**Lewin** : dynamique en 3 temps (dégel, changement, regel), persuasion par argumentaire, médias, relais, expérimentation. **Kotter** : 8 étapes managériales, leadership collectif. **ADKAR** : parcours individuel (Awareness, Desire, Knowledge, Ability, Reinforcement), permet de **diagnostiquer** où bloque chaque personne. Pour une équipe et un outil, **ADKAR** est le plus adapté : on explique pourquoi, on montre les bénéfices, on forme, on accompagne la première utilisation, on valorise ; on peut l'encadrer par Kotter au niveau de l'organisation. Le succès dépend surtout de l'**adaptation au contexte**." },
    ],
  });

  /* ───────────────────────── Chapitre 3 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "resistances",
    number: 3,
    title: "Résistances au changement et politique de communication",
    short: "Résistances",
    overview: "Pourquoi on résiste, la **courbe du deuil** (Kübler-Ross), les **formes** de résistance, les **stratégies** pour y répondre, les **outils** (QQOQCP, carte des acteurs, analyse d'impacts, plan de communication, cercles d'écoute, quick wins) et le rôle du leadership.",
    bigPicture: "La résistance est **normale, prévisible et utile**. Le manager aide chacun à **traverser la courbe** (choc → remise en question → remobilisation → engagement) grâce à trois leviers **non négociables** : **communication**, **participation**, **accompagnement**.",
    bigPictureDiagram: M("De la résistance à l'engagement", `flowchart LR
  R["😟 Résistance<br/>peur · perte de contrôle<br/>manque de sens"] --> L{"🧰 Leviers"}
  L --> C["📣 Communication<br/>proactive, transparente"]
  L --> P["🤝 Participation<br/>co-construction"]
  L --> A["🎓 Accompagnement<br/>formation, coaching"]
  C & P & A --> E["💪 Engagement"]`),
    sections: [
      {
        title: "Les causes de la résistance",
        simple: "La réussite dépend du **facteur humain** : 70 % des projets échouent faute d'accompagnement. La résistance est un phénomène **normal, prévisible et utile** (elle signale ce qui inquiète).",
        diagram: M("4 causes de résistance", `flowchart TB
  R(("🧱 Résistance"))
  a["😨 Peur<br/>de l'inconnu"] --> R
  b["🎛️ Perte de contrôle"] --> R
  c["❓ Manque de sens<br/>pourquoi changer ?"] --> R
  d["🕰️ Mauvaises expériences<br/>passées"] --> R`),
        diagrams: [
          M("Le modèle de l'iceberg : on ne voit que la partie émergée", `flowchart TB
  V["👀 Visible : comportements<br/>refus, plaintes, retards"]
  V --> H["🌊 Caché : émotions, peurs,<br/>croyances, valeurs, besoins"]
  H --> N["🎯 C'est là qu'il faut agir :<br/>écouter, donner du sens"]`),
        ],
      },
      {
        title: "La courbe du deuil (Kübler-Ross)",
        simple: "D'après Elisabeth Kübler-Ross (*On Death and Dying*, 1969), face à un changement chacun traverse **4 phases**. Le moral **chute** puis **remonte**.",
        diagram: M("Courbe du changement : 4 phases", `flowchart LR
  A["⚡ 1. Choc<br/>l'annonce surprend"] --> B["🤔 2. Remise en question<br/>effort ? chances de réussite ?"] --> C["🔋 3. Remobilisation<br/>acceptation · découverte de sens<br/>« OK, on y va »"] --> D["🚀 4. Engagement<br/>on intègre et on agit"]`),
        points: [
          "**Choc** : l'annonce crée un choc.",
          "**Remise en question** : interrogation sur l'effort à réaliser et la probabilité de réussite (le point bas).",
          "**Remobilisation** : acceptation (« OK on y va ») et découverte de sens (« profitons des opportunités »).",
          "**Engagement** : les individus intègrent le changement et agissent pour le réaliser.",
        ],
        examTip: "Le rôle du manager = **aider les équipes à traverser la courbe**, en adaptant son action à la phase (écoute au choc, sens à la remise en question, formation à la remobilisation, valorisation à l'engagement).",
      },
      {
        title: "Les formes de résistance",
        simple: "La résistance s'exprime de façons très différentes, de la plus passive à la plus active. Il est **stratégique de l'anticiper en amont**.",
        diagram: M("De passive à active", `flowchart LR
  I["😶 Indifférence /<br/>inertie"] --> A["🗣️ Argumentation"] --> R["✊ Révolte"] --> S["💣 Sabotage"]`),
        points: [
          "Un changement annoncé **brusquement**, sans préparation ni possibilité de donner son avis, suscite naturellement la contestation.",
          "D'où une communication **anticipée, transparente et compréhensible** : dimensions du projet, impact sur les équipes, rôle attendu de chacun.",
        ],
      },
      {
        title: "Stratégies face aux résistances",
        simple: "Trois stratégies, appuyées sur l'**écoute active**, le **sens** et l'**accompagnement par la compétence**.",
        diagram: M("3 stratégies, objectif : transformer la résistance en engagement", `flowchart TB
  S(("🎯 Stratégies"))
  S --> C["📣 Communication proactive<br/>et transparente<br/>sens · impacts réels ·<br/>inquiétudes · calendrier"]
  S --> P["🤝 Participation et implication<br/>consultation · co-construction ·<br/>groupes pilotes · ateliers"]
  S --> A["🎓 Accompagnement, formation<br/>formations ciblées · coaching ·<br/>experts · simulations"]`),
        table: {
          headers: ["Principe de communication", "Sens"],
          rows: [
            ["**Transparence**", "Dire les vrais impacts"],
            ["**Cohérence**", "Les actes suivent le discours"],
            ["**Simplicité**", "Messages clairs"],
            ["**Répétition**", "Rappeler souvent"],
            ["**Feedback**", "Écouter les retours"],
          ],
        },
      },
      {
        title: "Outils : QQOQCP et carte des acteurs",
        simple: "**QQOQCP** clarifie le problème **et** le changement : moins d'ambiguïté = moins de résistance. La **carte des acteurs** (matrice des parties prenantes) classe chacun en **alliés, neutres, opposants**, avec une stratégie pour chaque groupe.",
        diagram: M("QQOQCP", `flowchart LR
  Q1["Quoi ?"] --- Q2["Qui ?"] --- Q3["Où ?"] --- Q4["Quand ?"] --- Q5["Comment ?"] --- Q6["Pourquoi ?"]`),
        diagrams: [
          M("Carte des acteurs et stratégies d'interaction", `flowchart LR
  AL["😀 Alliés"] -->|"extension"| a1["soutenir et valoriser<br/>leur engagement"]
  NE["😐 Neutres"] -->|"engagement"| a2["convaincre en apportant de la<br/>valeur, répondre aux questions"]
  OP["😠 Opposants"] -->|"contention"| a3["comprendre leurs motivations,<br/>écouter, convaincre si possible"]`),
        ],
        examTip: "Associe bien : **Alliés → extension**, **Neutres → engagement**, **Opposants → contention**.",
      },
      {
        title: "Outils : impacts, plan de communication, écoute, quick wins",
        simple: "On **analyse les impacts** (compétences, processus, comportement, risques), on construit un **plan de communication** (cibles, messages clés, supports, calendrier), on ouvre des **cercles d'écoute** et on produit des **victoires rapides**.",
        diagram: M("Le plan de communication", `flowchart LR
  C["🎯 Cibles<br/>qui ?"] --> M["💬 Messages clés<br/>quoi ?"] --> S["📰 Supports<br/>par quel canal ?"] --> K["📅 Calendrier<br/>quand ?"]`),
        diagrams: [
          M("Analyse des impacts", `flowchart TB
  I(("🔍 Impacts")) --> a["🎓 Compétences"]
  I --> b["⚙️ Processus"]
  I --> c["🙋 Comportement"]
  I --> d["⚠️ Risques potentiels"]`),
        ],
        points: [
          "**Cercles d'écoute / ateliers d'échange** : libérer la parole, identifier les craintes réelles, **légitimer les émotions** (colère, inquiétude, incompréhension), co-construire des solutions.",
          "**Quick wins** : petites victoires rapides = boost de motivation et **preuves concrètes** que le projet avance.",
        ],
      },
      {
        title: "Le rôle du leadership et le projet",
        simple: "Le leader du changement joue **4 rôles** : visionnaire, communicant, soutien, coach. Le changement doit être **expliqué, compris, incarné et soutenu**.",
        diagram: M("4 rôles du leader", `flowchart LR
  L(("🧭 Leader")) --> V["🔭 Visionnaire"]
  L --> C["📣 Communicant"]
  L --> S["🤲 Soutien"]
  L --> K["🏋️ Coach"]`),
        diagrams: [
          M("Démarche du projet (ingénieur-conseil)", `flowchart LR
  A["📋 Cadrage<br/>QQOQCP, 3 causes"] --> B["🗺️ Carte des acteurs<br/>alliés · neutres · opposants"] --> C["🧱 Résistances<br/>et leviers"] --> D["🛠️ 3 actions<br/>ex. ADKAR"] --> E["📣 Plan de<br/>communication"] --> F["📏 Indicateurs<br/>et suivi"]`),
        ],
        points: [
          "Le projet : **comprendre un problème, proposer un changement, le faire accepter, le piloter** jusqu'à la réussite (6 semaines, groupes de 6, livrable à chaque séance).",
        ],
      },
    ],
    cheatsheet: [
      { term: "Résistance", def: "Normale, prévisible, utile." },
      { term: "4 causes", def: "Peur, perte de contrôle, manque de sens, mauvaises expériences." },
      { term: "Courbe du deuil", def: "Choc → remise en question → remobilisation → engagement (Kübler-Ross, 1969)." },
      { term: "4 formes", def: "Indifférence/inertie, argumentation, révolte, sabotage." },
      { term: "3 stratégies", def: "Communication proactive, participation, accompagnement/formation." },
      { term: "5 principes de communication", def: "Transparence, cohérence, simplicité, répétition, feedback." },
      { term: "QQOQCP", def: "Quoi, Qui, Où, Quand, Comment, Pourquoi." },
      { term: "Carte des acteurs", def: "Alliés (extension), neutres (engagement), opposants (contention)." },
      { term: "Plan de communication", def: "Cibles, messages clés, supports, calendrier." },
      { term: "Quick wins", def: "Victoires rapides : motivation + preuves d'avancement." },
      { term: "4 rôles du leader", def: "Visionnaire, communicant, soutien, coach." },
    ],
    flashcards: [
      { q: "Comment le cours qualifie-t-il la résistance au changement ?", a: "Un phénomène **normal, prévisible et utile**." },
      { q: "Les 4 phases de la courbe du deuil ?", a: "**Choc**, **remise en question**, **remobilisation**, **engagement**." },
      { q: "Les 4 formes de résistance ?", a: "**Indifférence/inertie**, **argumentation**, **révolte**, **sabotage**." },
      { q: "Les 3 stratégies face aux résistances ?", a: "**Communication** proactive et transparente, **participation** des acteurs, **accompagnement** (formation, coaching)." },
      { q: "Les 5 principes de la communication du changement ?", a: "Transparence, cohérence, simplicité, répétition, feedback." },
      { q: "À quoi sert le QQOQCP ?", a: "À clarifier le problème **et** le changement, réduire l'ambiguïté donc la résistance." },
      { q: "Stratégie envers les neutres ?", a: "**Engagement** : les convaincre en leur apportant de la valeur et en répondant à leurs questions." },
      { q: "Stratégie envers les opposants ?", a: "**Contention** : comprendre leurs motivations, écouter leurs critiques, les convaincre si possible." },
      { q: "Les 4 éléments d'un plan de communication ?", a: "**Cibles**, **messages clés**, **supports**, **calendrier**." },
      { q: "À quoi servent les cercles d'écoute ?", a: "Libérer la parole, identifier les craintes réelles, légitimer les émotions, co-construire des solutions." },
    ],
    quiz: [
      { q: "Quelle est la 2e phase de la courbe du deuil ?", options: ["Engagement", "Choc", "Remise en question", "Remobilisation"], answer: 2, explain: "Choc → **remise en question** → remobilisation → engagement." },
      { q: "La forme de résistance la plus active est :", options: ["L'inertie", "L'argumentation", "La révolte", "Le sabotage"], answer: 3, explain: "Le sabotage." },
      { q: "Envers les alliés, on applique une stratégie :", options: ["De contention", "D'extension", "D'engagement", "D'évitement"], answer: 1, explain: "Extension : soutenir et valoriser leur engagement." },
      { q: "Les groupes pilotes et la co-construction relèvent de :", options: ["La communication", "La participation", "La formation", "La contention"], answer: 1, explain: "Participation et implication des acteurs." },
      { q: "Le « P » de QQOQCP signifie :", options: ["Pour qui", "Pourquoi", "Planning", "Processus"], answer: 1, explain: "Quoi, Qui, Où, Quand, Comment, **Pourquoi**." },
      { type: "tf", q: "Les quick wins servent surtout à réduire les coûts.", answer: false, explain: "Ils boostent la motivation et prouvent que le projet avance." },
      { q: "Qui a proposé la courbe reprise pour le changement ?", options: ["Kotter", "Lewin", "Kübler-Ross", "Rondeau"], answer: 2, explain: "Elisabeth Kübler-Ross, 1969." },
      { q: "Lequel n'est PAS un des 4 rôles du leader ?", options: ["Visionnaire", "Coach", "Contrôleur", "Communicant"], answer: 2, explain: "Visionnaire, communicant, soutien, coach." },
    ],
    written: [
      { q: "Une entreprise impose du jour au lendemain un nouveau logiciel de planning. Les équipes s'y opposent. Analysez la situation et proposez un plan.", answer: "**Analyse** : annonce brusque, sans consultation → **choc** (courbe du deuil) ; causes : peur, perte de contrôle, manque de sens. Formes : inertie, argumentation, voire sabotage. **Plan** : 1) **QQOQCP** pour clarifier le changement ; 2) **carte des acteurs** : alliés (extension, en faire des relais), neutres (engagement), opposants (contention, écoute) ; 3) **analyse d'impacts** (compétences, processus, comportements, risques) ; 4) **communication** transparente, cohérente, simple, répétée, avec feedback ; plan : cibles, messages, supports, calendrier ; 5) **participation** : ateliers, groupe pilote ; 6) **accompagnement** : formations ciblées, coaching, simulations ; 7) **quick wins** visibles ; 8) cercles d'écoute pour légitimer les émotions. Objectif : passer de la remise en question à la remobilisation puis à l'engagement." },
      { q: "Rédigez la structure d'un plan de communication du changement et donnez ses principes.", answer: "Structure : **cibles** (qui : direction, managers, utilisateurs, syndicats), **messages clés** (pourquoi changer, impacts réels, bénéfices, rôle de chacun), **supports** (réunions, ateliers = médias chauds, mails, intranet, affichage), **calendrier** (avant, pendant, après, rappels réguliers). Principes : **transparence, cohérence, simplicité, répétition, feedback**. La communication doit être **anticipée** et accompagnée d'espaces d'écoute (cercles d'écoute) pour remonter les craintes." },
    ],
  });
})();
