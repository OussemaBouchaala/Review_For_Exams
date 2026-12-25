/* Video summaries: for each subject, its main principle and the hardest concepts.
   The player also builds one scene per chapter from the chapter's bigPicture and bigPictureDiagram. */
(() => {
  const M = (caption, content) => ({ type: "mermaid", caption, content });
  const V = (id, v) => StudyHub.addVideo(id, v);

  /* ───────────── DS ───────────── */
  V("iot", {
    principle: "IoT links **things** (sensors and actuators) to networks so their data can be used. Because devices are tiny and battery-powered, everything is designed to be **light**: low-power radios, light protocols like **MQTT** and **CoAP**, and processing moved **close to the devices** (fog / edge) when the cloud is too far.",
    hard: [
      { title: "MQTT vs CoAP", text: "**MQTT** is publish/subscribe: devices publish to **topics** on a **broker**, and subscribers receive them. **CoAP** is REST for tiny devices: a client sends **GET/PUT/POST/DELETE** to a resource URI, over UDP, with multicast.",
        diagram: M("Two models", `flowchart LR
  subgraph MQ["MQTT"]
    P["Publisher"] --> B["Broker"] --> SU["Subscribers"]
  end
  subgraph CO["CoAP"]
    C["Client"] -->|"GET /temp"| SV["Device server"]
    SV -->|"2.05 Content"| C
  end`), tip: "Broker = MQTT. Request/response on URIs = CoAP." },
      { title: "Fog vs edge vs cloud", text: "The **cloud** is far and powerful; the **edge** runs right next to the devices; the **fog** is the layer of local nodes between them. Moving work closer cuts **latency**, saves **bandwidth** and keeps working **offline**." },
      { title: "The IoT World Forum communication models", text: "**Device-to-device** (direct, Bluetooth/Zigbee), **device-to-cloud** (Wi-Fi/Ethernet to a cloud service), **device-to-gateway** (an app or box translates protocols and adds security), **device-to-gateway-to-cloud** (data combined with other sources)." },
      { title: "LPWAN trade-off", text: "**LoRaWAN, Sigfox, NB-IoT** reach **5 to 40 km** with years of battery, by sending **very little data, very slowly**. You gain range and battery, you lose bit rate." },
    ],
  });

  V("devops", {
    principle: "DevOps removes the wall between **developers** (who want change) and **operations** (who want stability). Everything that can be automated is: **CI/CD**, **containers**, **Infrastructure as Code**, **orchestration**, so that small changes reach production fast and safely.",
    hard: [
      { title: "Continuous Integration vs Delivery vs Deployment", text: "**CI**: every push is built and tested. **Continuous Delivery**: the build is always **ready** to release, a human presses the button. **Continuous Deployment**: it goes to production **automatically**.",
        diagram: M("Where the human stops", `flowchart LR
  A["Push"] --> B["Build + test (CI)"] --> C["Release candidate"]
  C -->|"human approves"| D["Production (Delivery)"]
  C -.->|"automatic"| E["Production (Deployment)"]`) },
      { title: "VM vs container", text: "A **VM** virtualizes hardware and carries a **full guest OS**. A **container** shares the **host kernel** and only packages the app and its libraries: lighter, starts in seconds, same image everywhere." },
      { title: "Imperative vs declarative IaC", text: "Imperative says **how** (step by step), so the starting point matters. Declarative says **what** you want; the tool computes the steps, which makes it **idempotent**, repeatable and easy to check for **drift**." },
      { title: "Deployment strategies", text: "**Recreate** (downtime), **Rolling** (default, pod by pod), **Canary** (a few % of users first), **Blue-Green** (two environments, instant switch, double cost)." },
    ],
  });

  V("arch", {
    principle: "Une bonne conception rend le code **facile à changer**. Les **patrons de conception** donnent des solutions éprouvées, les principes **SOLID** organisent les classes, les règles de **cohésion et couplage** organisent les packages, et l'**architecture** arbitre entre des **qualités** (performance, sécurité, évolutivité…).",
    hard: [
      { title: "Strategy vs Observer vs Command", text: "**Strategy** : choisir un **algorithme** interchangeable. **Observer** : **notifier** automatiquement plusieurs abonnés d'un changement. **Command** : transformer une **action** en objet (annuler, mettre en file).", tip: "Question à se poser : je change un comportement (Strategy), je préviens des abonnés (Observer) ou je stocke une action (Command) ?" },
      { title: "LSP : la substitution", text: "Un sous-type doit pouvoir **remplacer** son type sans casser le client. Une méthode qui lève **UnsupportedOperationException** ou renforce les préconditions viole **LSP**." },
      { title: "DIP et inversion de dépendance", text: "Le module de haut niveau **possède l'interface** ; le détail technique (base, SMTP) **l'implémente**. La flèche de dépendance du code pointe alors **vers le métier**.",
        diagram: M("Inversion", `flowchart LR
  UC["Service métier"] --> I["«interface» Repository"]
  SQL["RepositorySQL"] -.->|"implémente"| I`) },
      { title: "Les métriques I, A, D", text: "**I = Ce / (Ca + Ce)**, **A = Na / Nc**, **D = |A + I − 1|**. Un package **stable et concret** (I ≈ 0, A ≈ 0) est dans la **zone de douleur**." },
    ],
  });

  /* ───────────── Exams ───────────── */
  V("indexation", {
    principle: "Chercher une image **par son contenu** et non par des mots-clés : on résume chaque image en un **descripteur** (couleur, texture, forme, ou vecteur d'un réseau profond) puis on compare des **distances**. La deuxième moitié **protège** les images : **cryptographie** pour les cacher, **tatouage** pour les marquer.",
    hard: [
      { title: "Le fossé sémantique", text: "Les descripteurs bas niveau (couleur, texture) ne capturent pas le **sens** que l'humain voit. Deux images de même couleur peuvent montrer des choses différentes : c'est pour cela que le **deep learning** et le **retour de pertinence** aident." },
      { title: "Hors ligne vs en ligne dans un CBIR", text: "**Hors ligne** : extraire les descripteurs de toute la base et les **indexer**. **En ligne** : extraire le descripteur de la requête, calculer les **distances**, **classer** les résultats.",
        diagram: M("CBIR", `flowchart LR
  subgraph OFF["Hors ligne"]
    BD["Base d'images"] --> EX["Extraction"] --> IX[("Index")]
  end
  subgraph ON["En ligne"]
    Q["Image requête"] --> EQ["Extraction"] --> DI["Distances"] --> RK["Classement"]
  end
  IX --> DI`) },
      { title: "RSA pas à pas", text: "Choisir **p, q**, calculer **n = p·q** et **φ = (p−1)(q−1)**, choisir **e** premier avec φ, trouver **d** tel que **e·d ≡ 1 mod φ**. Chiffrer **c = mᵉ mod n**, déchiffrer **m = cᵈ mod n**.", tip: "Exemple du cours : p = 3, q = 11, n = 33, φ = 20, e = 3, d = 7, m = 4 → c = 31." },
      { title: "Tatouage : robustesse vs imperceptibilité", text: "**LSB** est invisible mais **fragile** ; les méthodes en **DCT** et **Patchwork** résistent mieux à la compression. On mesure la qualité avec le **PSNR** et la récupération de la marque avec le **BER**." },
    ],
  });

  V("conduite", {
    principle: "Un changement réussit quand les **personnes** l'acceptent, pas seulement quand le projet est livré. On comprend les **facteurs** du changement, on suit un **modèle** (Lewin, Kotter, ADKAR), on anticipe les **résistances** et on **communique** avec un plan adapté à chaque acteur.",
    hard: [
      { title: "Lewin, Kotter, ADKAR", text: "**Lewin** : décristalliser, changer, recristalliser. **Kotter** : 8 étapes, de l'**urgence** à l'**ancrage** dans la culture. **ADKAR** : le parcours **individuel** : Conscience, Désir, Connaissance, Capacité, Renforcement.",
        diagram: M("Trois niveaux de lecture", `flowchart LR
  L["Lewin<br/>3 phases"] --> K["Kotter<br/>8 étapes, organisation"] --> A["ADKAR<br/>5 étapes, individu"]`) },
      { title: "La courbe du deuil", text: "Face au changement, on passe par **choc, déni, colère, marchandage, dépression, acceptation**. Le manager adapte son action à chaque phase au lieu de forcer." },
      { title: "La carte des acteurs", text: "Classer les acteurs selon leur **influence** et leur **adhésion** : alliés, opposants, indécis… On s'appuie sur les alliés influents et on traite les opposants influents en priorité." },
    ],
  });

  V("entrepreneuriat", {
    principle: "Le **Design Thinking** part de l'**utilisateur** : comprendre ses besoins par l'**empathie**, **définir** le vrai problème, **imaginer** beaucoup d'idées, **prototyper** vite et **tester**. Le **Business Model Canvas** transforme ensuite l'idée en entreprise viable.",
    hard: [
      { title: "Définir le bon problème (POV et HMW)", text: "Le **Point of View** résume : utilisateur + besoin + insight. La question **« How Might We… »** le transforme en défi ouvert qui lance l'idéation." },
      { title: "Divergence puis convergence", text: "On **diverge** (beaucoup d'idées sans juger) puis on **converge** (choisir avec des critères : désirable, faisable, viable).",
        diagram: M("Double diamant", `flowchart LR
  A["Empathie"] --> B["Définir"] --> C["Idéation"] --> D["Prototype"] --> E["Test"]
  E -.->|"itérer"| A`) },
      { title: "BMC vs Lean Canvas vs Value Proposition Canvas", text: "Le **BMC** décrit l'entreprise en 9 blocs. Le **Lean Canvas** l'adapte aux startups (problème, solution, métriques, avantage injuste). Le **VPC** zoome sur l'adéquation **profil client / proposition de valeur**." },
    ],
  });

  V("planification", {
    principle: "Planifier un réseau cellulaire, c'est trouver l'équilibre entre **couverture** (le signal arrive partout) et **capacité** (assez de canaux pour le trafic) avec un spectre limité : on **réutilise** les fréquences, on vérifie le **bilan de liaison**, on gère les **interférences** et on dimensionne avec les lois d'**Erlang**.",
    hard: [
      { title: "Distance de réutilisation", text: "Avec des motifs de **K** cellules, la distance entre cellules de même fréquence est **D = R·√(3K)**. Plus K est grand, moins d'interférence mais moins de canaux par cellule.", tip: "C/I augmente avec D/R : choisir K pour atteindre le C/I requis." },
      { title: "Bilan de liaison", text: "**PIRE − pertes de propagation + gains − marges ≥ sensibilité** du récepteur. On le fait en **montée et en descente** ; le lien le plus faible fixe la taille de la cellule." },
      { title: "Erlang B", text: "Le trafic **A = λ · durée moyenne** (en Erlang). Avec **N** canaux, la formule d'Erlang B donne la **probabilité de blocage** ; on choisit N pour rester sous le seuil (par exemple 2 %).",
        diagram: M("Dimensionnement", `flowchart LR
  U["Abonnés × trafic par abonné"] --> A["Trafic A (Erl)"]
  A --> T["Table Erlang B<br/>blocage cible"] --> N["Nombre de canaux N"]`) },
      { title: "Saut de fréquence", text: "Avec le **frequency hopping** (HSN, MAIO), chaque burst change de fréquence : les interférences et évanouissements sont **moyennés**, ce qui permet des motifs serrés comme **1×1** ou **1×3**." },
    ],
  });

  V("mobiles", {
    principle: "La 4G a séparé la **radio** (eNodeB) d'un **cœur tout-IP** (EPC). La 5G pousse plus loin : un **cœur orienté services** (5GC), du **slicing** pour créer des réseaux virtuels par usage, et une radio **flexible** (numérologies, C-RAN) pour trois familles d'usages : **eMBB, URLLC, mMTC**.",
    hard: [
      { title: "Rôles de l'EPC", text: "**MME** : signalisation, mobilité, authentification. **S-GW** : ancre de mobilité pour les données. **P-GW** : sortie vers Internet, adresse IP. **HSS** : base des abonnés. **PCRF** : règles de QoS et de facturation.",
        diagram: M("EPC", `flowchart LR
  UE["UE"] --> EN["eNodeB"]
  EN -->|"S1-MME"| MME["MME"]
  EN -->|"S1-U"| SG["S-GW"] --> PG["P-GW"] --> NET["Internet"]
  MME --- HSS["HSS"]`) },
      { title: "Scheduling et ICIC", text: "Le **scheduler** répartit les blocs de ressources (Round Robin = équité, Max C/I = débit, Proportional Fair = compromis). L'**ICIC** coordonne les cellules voisines pour protéger les utilisateurs en **bord de cellule**." },
      { title: "Network slicing", text: "Plusieurs **réseaux logiques** sur une même infrastructure, chacun avec ses garanties : une tranche eMBB pour le débit, une URLLC pour la latence, une mMTC pour des millions d'objets." },
    ],
  });

  V("video", {
    principle: "Analyser une vidéo, c'est d'abord **séparer** ce qui bouge du fond, puis **mesurer le mouvement** (flot optique), puis **suivre** les objets d'une image à l'autre, et enfin **prédire** leur position avec un filtre de **Kalman** pour suivre plusieurs objets à la fois.",
    hard: [
      { title: "L'équation du flot optique", text: "Hypothèse de **luminosité constante** : **Iₓ·u + I_y·v + I_t = 0**. Une équation, deux inconnues : c'est le **problème d'ouverture**. **Lucas-Kanade** ajoute une fenêtre locale, **Horn-Schunck** une contrainte de lissage globale." },
      { title: "Prédiction / correction de Kalman", text: "**Prédire** l'état avec le modèle de mouvement, puis **corriger** avec la mesure. Le **gain K** décide qui croire : le modèle si la mesure est bruitée, la mesure si le modèle est incertain.",
        diagram: M("Boucle de Kalman", `flowchart LR
  P["Prédiction<br/>x = F·x, P = F·P·Fᵀ + Q"] --> C["Correction<br/>K, x = x + K·(z − H·x)"] --> P`) },
      { title: "Association dans le MOT", text: "À chaque image, associer détections et pistes : coût **1 − IoU**, puis **algorithme hongrois**. **SORT** = Kalman + IoU + hongrois ; **DeepSORT** ajoute l'**apparence** pour réduire les **ID switches**." },
      { title: "MOTA, MOTP, IDF1", text: "**MOTA** compte les erreurs (faux positifs, manqués, ID switches). **MOTP** mesure la **précision** de localisation. **IDF1** mesure si on garde la **bonne identité** longtemps." },
    ],
  });

  V("realite", {
    principle: "La réalité mixte va de la **capture** à l'**interaction** : compresser images et vidéos (classique puis par **deep learning**), représenter la **3D** (profondeur, multi-vues), **calibrer** la caméra pour relier pixels et monde réel, **estimer la pose**, puis construire des expériences de **réalité virtuelle et augmentée**.",
    hard: [
      { title: "Profondeur à partir de la disparité", text: "En stéréo, **z = f · b / d** : la profondeur est inversement proportionnelle à la **disparité**. Un objet proche se décale beaucoup entre les deux vues.", tip: "Le DIBR utilise la carte de profondeur pour synthétiser des vues intermédiaires." },
      { title: "Calibrage de la caméra", text: "Les **paramètres intrinsèques** (focale fₓ, f_y, centre optique) et **extrinsèques** (rotation, translation) projettent un point 3D en pixel : **p = K · [R | t] · P**.",
        diagram: M("Projection", `flowchart LR
  W["Point 3D monde"] -->|"[R | t] extrinsèques"| C["Repère caméra"] -->|"K intrinsèques"| P["Pixel"]`) },
      { title: "VAE et divergence KL", text: "Un **auto-encodeur variationnel** encode une distribution (μ, σ). La perte = **reconstruction + KL** ; la KL force l'espace latent à rester proche d'une gaussienne, ce qui permet de générer et de compresser." },
      { title: "RV vs RA vs RM", text: "**RV** : immersion totale dans un monde virtuel. **RA** : objets virtuels **superposés** au réel. **RM** : virtuel et réel **interagissent** (continuum de Milgram)." },
    ],
  });

  V("iot-exam", {
    principle: "IoT devices are tiny, so the work moves **closer** to them. Light protocols (**MQTT, CoAP**) carry the data; **edge computing** and **ETSI MEC** cut latency from about **250 ms** to **under 20 ms**; **Kubernetes** variants (**K3s, KubeEdge**) orchestrate containers on edge nodes; and **reinforcement learning** decides which tasks to **offload**.",
    hard: [
      { title: "MEC architecture levels", text: "**System level**: the **multi-access edge orchestrator** picks MEC hosts and keeps a global view, with the **OSS**. **Host level**: the **MEC platform manager** (app life cycle, traffic rules, DNS) and the **VIM** (virtual compute, storage, network)." },
      { title: "K3s vs KubeEdge", text: "**K3s** runs a **whole cluster** on small machines (512 MB RAM, single binary, SQLite). **KubeEdge** keeps the control plane in the **cloud** (CloudCore) and runs a tiny **EdgeCore** (~70 MB) on each node, linked by **websocket**, working offline.",
        diagram: M("KubeEdge split", `flowchart LR
  CC["CloudCore<br/>CloudHub, EdgeController, DeviceController"] <-->|"websocket"| EC["EdgeCore<br/>EdgeHub, Edged, MetaManager,<br/>EventBus, DeviceTwin, Mappers"]`) },
      { title: "Offloading cost", text: "Local time **t = c / f** (1000 cycles at 1 MHz = 1 ms). Edge time = **transmission d / λ** + execution on the server, with **λ = n·w·log₂(1 + p·δ / σ²)**. Offload only when sending plus remote compute beats local compute." },
      { title: "Q-learning, DQN, Double DQN", text: "Q-learning updates **Q(s, a) ← Q + α[r + γ·max Q(s′, a′) − Q]** with **ε-greedy** exploration. **DQN** replaces the table with a network; **Double DQN** uses two estimators to stop **overestimation**." },
      { title: "LSTM in the ECG lab", text: "Send **200 instead of 1000** points per second (−80 % traffic) and let an **LSTM(64) + Dense(1)** predict the missing values. **hₜ** is short-term memory, **cₜ** long-term memory." },
    ],
  });

  V("devops-exam", {
    principle: "DevOps is **CAMS**: Culture, Automation, Measurement, Sharing. In practice: package apps as **Docker images**, run them on **Kubernetes** with a safe **deployment strategy**, create servers with **Terraform** and configure them with **Ansible**, and let **ArgoCD** keep the cluster equal to **Git** while **Prometheus and Grafana** watch it.",
    hard: [
      { title: "Sync status vs Health status", text: "**Sync** compares the cluster to **Git** (Synced / OutOfSync). **Health** checks whether pods actually **work** (Healthy / Degraded). A non-existent image tag gives **Synced but Degraded**.",
        diagram: M("Bad image tag", `flowchart LR
  G["Git: image does not exist"] --> A["ArgoCD applies it"]
  A --> S["Synced ✅"]
  A --> H["Degraded ❌ ErrImagePull"]`) },
      { title: "Pull-based GitOps and self-healing", text: "ArgoCD runs **inside** the cluster and **pulls** from Git; CI never holds cluster credentials. With **selfHeal: true**, a manual `kubectl delete` is detected as **drift** and reverted." },
      { title: "Terraform state", text: "The **state file** records what exists. **plan** compares desired config with the state; **apply** makes the changes and updates the state. Keep it **remote** (e.g. S3) for teams." },
      { title: "Canary vs Blue-Green", text: "**Canary** sends a small share of traffic to v2 and grows it. **Blue-Green** runs two full environments and switches all traffic at once: **instant rollback**, **double cost**." },
    ],
  });

  V("arch-exam", {
    principle: "Aucune architecture n'est universelle : tout est **compromis**. On structure d'abord le code (**monolithe modulaire**, domaine isolé en **hexagonale / Clean**), on ne distribue que ce qui le justifie, on **découple** par événements, et on conçoit dès le départ l'**IA agentique**, la **souveraineté**, les **coûts** et la sécurité **Zero-Trust**.",
    hard: [
      { title: "La règle de dépendance (Clean)", text: "Le code source ne pointe que **vers l'intérieur** : frameworks → adaptateurs → cas d'usage → entités. Le cas d'usage **possède** l'interface du dépôt ; l'adaptateur SQL l'**implémente**.",
        diagram: M("Clean", `flowchart LR
  F["Frameworks & drivers"] --> AD["Adaptateurs"] --> UC["Cas d'usage"] --> E["Entités"]`) },
      { title: "Métriques de ShopFlow", text: "orders : Ca 3, Ce 2, **I = 0,40** ; billing **I ≈ 0,67** ; persistence **I = 0, A = 0, D = 1** (zone de douleur). Cycle **orders ↔ billing** ; **orders → billing** viole le SDP.", tip: "Vérifier : somme des Ca = somme des Ce = nombre de flèches (7)." },
      { title: "Couplage temporel et cohérence à terme", text: "En **REST synchrone**, si le paiement tombe, toutes les commandes échouent. En **EDA**, l'événement attend dans le broker. Le prix : la **cohérence à terme**, comme avec **CQRS**." },
      { title: "MCP et Zero-Trust", text: "**MCP** standardise la connexion entre une **application IA** (client) et des **serveurs** d'outils et de données. **Zero-Trust** : vérifier **identité, appareil et contexte à chaque requête**, avec moindre privilège." },
    ],
  });
})();
