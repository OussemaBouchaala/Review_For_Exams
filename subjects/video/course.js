/* Analyse de séquences vidéo (RT5, examen final). Source : cours 1 à 5 (R. Youssef) + TP1 segmentation, TP2 tracking. */
(() => {
  const M = (caption, content) => ({ type: "mermaid", caption, content });
  const S = "video";

  StudyHub.registerSubject({
    id: S,
    term: "exam",
    hue: 280,
    lang: "fr",
    emoji: "🎥",
    code: "RT5 · INSAT",
    title: "Analyse Vidéo et Suivi d'Objets",
    description: "Objectifs et défis de l'analyse vidéo, segmentation spatiale (seuillage, Otsu) et temporelle (soustraction de fond, différence de 3 images, fond adaptatif), post-traitement morphologique, flot optique (contrainte, problème d'ouverture, Lucas-Kanade, pyramide, Horn-Schunck), suivi de points (Harris, Shi-Tomasi, SIFT, RANSAC, KLT, ICP), suivi de noyau (Mean-Shift, CamShift), filtre de Kalman, association de données (IoU, glouton vs hongrois), SORT/DeepSORT et métriques MOTA, MOTP, IDSW, IDF1.",
    studyPlan: [
      "Chapitre 1 : les **objectifs** de l'analyse vidéo, les **défis d'acquisition** et de suivi, et le schéma **détection + association**.",
      "Chapitre 2 : refais à la main le **seuillage heuristique**, l'idée d'**Otsu**, puis compare **soustraction de fond / image t-1 / 3 images / fond adaptatif (α)** ; ouverture vs fermeture.",
      "Chapitre 3 : redémontre **Ix·u + Iy·v + It = 0**, explique le **problème d'ouverture**, écris le système **Lucas-Kanade** (AᵀA) et ses cas (lisse, bord, coin), puis la **pyramide** et **Horn-Schunck**.",
      "Chapitre 4 : les familles de suivi, **Harris / Shi-Tomasi**, **ratio test**, la formule **RANSAC** 1 − (1 − (1 − e)ˢ)ᴺ = p, **KLT**, **Mean-Shift / CamShift**.",
      "Chapitre 5 : déroule le **train de Kalman** (prédiction → mesure → mise à jour), les matrices **F, H, Q, R, P, K**, l'exemple **glouton vs hongrois** et les métriques **MOTA, MOTP, IDSW, IDF1**.",
    ],
    chapters: [],
  });

  /* ───────────────────────── Chapitre 1 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "intro",
    number: 1,
    title: "Introduction : analyse vidéo et suivi d'objets",
    short: "Introduction",
    overview: "Ce que l'on cherche dans une vidéo (détecter, estimer le mouvement, segmenter, étiqueter, analyser), les applications, les problèmes d'acquisition, les défis du suivi, et le **suivi par détection** : détection + association.",
    bigPicture: "Une vidéo est un volume **x, y, t** où le temps n'est pas une dimension comme les autres : il est **causal**. L'analyse vidéo interprète ce volume dans l'**espace** et dans le **temps** : on **détecte** des objets, on **estime leur mouvement**, on les **segmente**, on les **étiquette**, puis on **analyse** leur comportement.",
    bigPictureDiagram: M("La chaîne de l'analyse vidéo", `flowchart LR
  A["🎥 Acquisition<br/>caméra fixe, PTZ, mobile"] --> D["🔎 Détection"]
  D --> MV["➡️ Estimation<br/>du mouvement"]
  MV --> SG["✂️ Segmentation<br/>objet / fond"]
  SG --> ET["🏷️ Étiquetage<br/>classification"]
  ET --> AN["🧠 Analyse<br/>comportement, activité"]`),
    sections: [
      {
        title: "Objectifs et applications",
        simple: "But : **interprétation spatiale et temporelle** des séquences d'images. Cinq tâches : **détection**, **estimation de mouvement**, **segmentation** (objets d'intérêt ou arrière-plan), **étiquetage** (classification) et **analyse** (comportement des individus).",
        analogy: "Comme un agent de sécurité devant ses écrans : il repère quelqu'un, le suit de caméra en caméra, reconnaît ce qu'il fait et décide si c'est suspect.",
        diagram: M("Applications vues en cours", `flowchart TB
  V(("🎥 Analyse vidéo"))
  V --> S1["🛡️ Vidéosurveillance<br/>bagage abandonné, vol, foule"]
  V --> S2["⚽ Sport<br/>foot, tennis, rugby"]
  V --> S3["✋ Reconnaissance de gestes<br/>interaction homme-machine"]
  V --> S4["🧓 Détection de chutes<br/>assistance aux personnes"]
  V --> S5["🤖 Robotique, réalité virtuelle"]
  V --> S6["📺 Indexation TV, vidéoconférence"]`),
        points: [
          "**Reconnaissance d'activités humaines** : apprendre à partir de vidéos étiquetées ce qui se passe (individu, groupe, foule, geste).",
          "Défis typiques des gestes : objet **déformable** et **occlusions**.",
          "Scènes complexes : scénarios **multi-caméra / multi-vue**, activités de **longue durée** (bagage abandonné, personne qui « glande »).",
        ],
      },
      {
        title: "Acquisition et ses problèmes",
        simple: "On filme avec des webcams, téléphones, **caméras fixes**, **caméras PTZ** (*Pan / Tilt / Zoom*) ou **caméras libres** (robots). Chaque acquisition apporte ses difficultés.",
        diagram: M("Problèmes d'acquisition", `flowchart LR
  P(("⚠️ Acquisition"))
  P --> A1["🔄 Changement de point de vue, d'échelle"]
  P --> A2["🌙 Faible luminosité<br/>→ infrarouge, contrôle de gain"]
  P --> A3["☀️ Jour / nuit, changements de couleur"]
  P --> A4["👤 Ombres"]
  P --> A5["🏃 Caméra en mouvement"]
  P --> A6["🌳 Arrière-plan complexe"]
  P --> A7["⏱️ Échantillonnage trop lent<br/>hélice courbée, rotation inversée"]`),
        examTip: "Deux problèmes d'**échantillonnage** : lecture **ligne par ligne** trop lente (hélice qui paraît courbée, effet *rolling shutter*) et fréquence **temporelle** trop faible (on se trompe sur le sens ou la vitesse de rotation).",
      },
      {
        title: "Le suivi d'objets : problème et défis",
        simple: "**Suivre un objet** = le **localiser** dans chaque image, à partir d'une définition initiale (comment ?), en calculant le **support spatial** qui le contient (lequel : boîte, contour, masque ?). Le contexte varie : caméra **fixe / mobile / multi-caméras**, objet **rigide / déformable**.",
        diagram: M("Défis du suivi (dataset VOT14)", `flowchart TB
  T(("🎯 Suivi"))
  T --> D1["🔁 Rotations, changements d'échelle"]
  T --> D2["🙈 Occlusions"]
  T --> D3["🧍 Objets 3D et déformables"]
  T --> D4["💡 Changements d'illumination"]
  T --> D5["👯 Objets similaires"]
  T --> D6["🌫️ Faible contraste, flou de bougé"]
  T --> D7["🌆 Fond complexe et variable"]
  T --> D8["⚡ Mouvements brusques"]`),
      },
      {
        title: "Suivi par détection : détection + association",
        simple: "Deux briques : la **détection** localise les objets dans chaque image (segmentation, points d'intérêt, réseau de neurones) ; l'**association** (*data association*) relie les objets d'une image à la suivante (flot optique, *block matching*, distance, IoU).",
        diagram: M("Les deux briques du suivi par détection", `flowchart LR
  F1["🖼️ Image t"] --> DET1["🔎 Détection"]
  F2["🖼️ Image t+1"] --> DET2["🔎 Détection"]
  DET1 --> AS["🔗 Association<br/>même objet ?"]
  DET2 --> AS
  AS --> TR["🧵 Trajectoires<br/>avec identité"]`),
        table: {
          headers: ["Défi", "Ce qui se passe"],
          rows: [
            ["**Détections manquées**", "Occlusion longue : le tracker doit **ré-identifier** le piéton"],
            ["**Fausses alarmes**", "Le détecteur se déclenche sur une région sans objet (faux positif)"],
            ["**Apparence similaire**", "Vêtements semblables : modèles d'apparence presque identiques"],
            ["**Groupes**", "Comportements sociaux : les personnes se regroupent et se cachent"],
          ],
        },
      },
      {
        title: "Les familles de techniques",
        simple: "Avant le deep learning : suivi par **distribution** (Mean-Shift) et par **segmentation**. Avec le deep learning, la détection se fait par réseau, en **deux étapes** ou en **une étape**.",
        diagram: M("Techniques de détection pour le suivi", `flowchart TB
  A["Avant le deep learning"] --> A1["📊 Distribution : Mean-Shift"]
  A --> A2["✂️ Segmentation"]
  B["Deep learning"] --> B1["2️⃣ Deux étapes<br/>R-CNN, Fast R-CNN, Faster R-CNN"]
  B --> B2["1️⃣ Une étape<br/>YOLO, SSD, RetinaNet"]`),
        examTip: "Deux étapes = on propose des régions **puis** on les classe (plus précis, plus lent). Une étape = boîtes et classes prédites **d'un coup** (temps réel).",
      },
    ],
    cheatsheet: [
      { term: "Analyse vidéo", def: "Interprétation spatiale et temporelle : détecter, estimer le mouvement, segmenter, étiqueter, analyser." },
      { term: "Causalité", def: "Le temps est une dimension orientée : on ne voit pas le futur." },
      { term: "PTZ", def: "Caméra Pan / Tilt / Zoom." },
      { term: "Suivi d'objet", def: "Localiser à chaque image un objet défini au départ, par son support spatial." },
      { term: "Suivi par détection", def: "Détection dans chaque image + association entre images." },
      { term: "Défis", def: "Occlusion, échelle, rotation, illumination, objets similaires, flou, fond complexe." },
      { term: "Deux étapes", def: "R-CNN, Fast R-CNN, Faster R-CNN." },
      { term: "Une étape", def: "YOLO, SSD, RetinaNet." },
    ],
    flashcards: [
      { q: "Les 5 objectifs de l'analyse vidéo ?", a: "**Détection**, **estimation de mouvement**, **segmentation**, **étiquetage** (classification), **analyse** du comportement." },
      { q: "Pourquoi les dimensions d'une vidéo ne se comportent-elles pas pareil ?", a: "La dimension **temporelle est causale** : elle est orientée et n'a pas la même nature que x et y." },
      { q: "Les deux éléments du suivi par détection ?", a: "La **détection** (localiser les objets) et l'**association** (relier les objets entre deux images)." },
      { q: "Quatre défis du suivi par détection ?", a: "**Détections manquées** (occlusions), **fausses alarmes**, **apparence similaire**, **groupes**." },
      { q: "Solution à la faible luminosité ?", a: "Caméra **infrarouge** et **contrôle de gain**." },
      { q: "Détecteurs à une étape ?", a: "**YOLO, SSD, RetinaNet**." },
    ],
    quiz: [
      { q: "Faster R-CNN est un détecteur :", options: ["À une étape", "À deux étapes", "Par Mean-Shift", "Par segmentation temporelle"], answer: 1, explain: "Propositions de régions puis classification." },
      { q: "Une caméra PTZ peut :", options: ["Seulement zoomer", "Pivoter, s'incliner et zoomer", "Voir en 3D", "Filmer en infrarouge"], answer: 1, explain: "Pan / Tilt / Zoom." },
      { type: "tf", q: "Dans le suivi par détection, une occlusion longue peut obliger le tracker à ré-identifier l'objet.", answer: true, explain: "C'est le défi des détections manquées." },
      { q: "L'hélice qui paraît courbée vient :", options: ["Du bruit", "D'un échantillonnage ligne par ligne trop lent", "Des ombres", "Du zoom"], answer: 1, explain: "Lecture séquentielle des lignes du capteur." },
      { q: "Lequel n'est PAS un défi du suivi listé en cours ?", options: ["Occlusion", "Flou de bougé", "Compression du fichier", "Objets similaires"], answer: 2, explain: "Les autres viennent du dataset VOT14." },
    ],
    written: [
      { q: "Présentez les composantes du suivi d'objets par détection et ses principaux défis.", answer: "Deux briques : **détection** (localiser les objets à chaque image : segmentation, points d'intérêt, CNN à une étape comme YOLO/SSD/RetinaNet ou à deux étapes comme Faster R-CNN) et **association de données** (relier chaque détection à une trajectoire existante : flot optique, block matching, distance, IoU + Kalman). Défis : **détections manquées** (occlusions longues → ré-identification), **fausses alarmes** (faux positifs du détecteur), **apparence similaire** (vêtements identiques), **groupes** (personnes qui se regroupent). S'ajoutent les défis génériques : échelle, rotation, illumination, flou, fond complexe, mouvements brusques." },
    ],
  });

  /* ───────────────────────── Chapitre 2 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "segmentation",
    number: 2,
    title: "Segmentation de la vidéo",
    short: "Segmentation",
    overview: "Segmentation **spatiale** (image par image : mélange de gaussiennes, seuillage heuristique, Otsu), segmentation **temporelle** (soustraction de fond, image t-1, différence de 3 images, fond adaptatif α) et **post-traitement** (médian, érosion, dilatation, ouverture, fermeture). Inclut le TP1.",
    bigPicture: "Segmenter = **partitionner** la vidéo en régions Rᵢ disjointes dont l'union donne tout le domaine. On peut le faire **dans l'image** (intensité : segmentation spatiale) ou **dans le temps** (ce qui bouge = objet, ce qui ne bouge pas = fond : segmentation temporelle). Le **post-traitement** nettoie le masque obtenu.",
    bigPictureDiagram: M("Du frame brut au masque propre", `flowchart LR
  I["🖼️ Frame I(t)"] --> SP["✂️ Spatiale<br/>seuil T, Otsu"]
  I --> TE["⏱️ Temporelle<br/>I(t) comparé au fond B"]
  SP --> MK["⬛⬜ Masque binaire"]
  TE --> MK
  MK --> PT["🧹 Post-traitement<br/>médian, ouverture, fermeture"]
  PT --> OBJ["🎯 Objets segmentés"]`),
    sections: [
      {
        title: "Les familles de segmentation vidéo",
        simple: "La qualité dépend de la **fiabilité de la caractéristique** utilisée. Le mouvement estimé par segmentation souffre du **problème d'ouverture**, des **changements d'illumination**, des **occlusions** et des **grands mouvements**.",
        table: {
          headers: ["Famille", "Principe"],
          rows: [
            ["**Spatiale**", "Algorithmes d'image appliqués **frame par frame**, sans lien entre frames"],
            ["**Sémantique**", "Segmenter **et comprendre** : personne sur un trottoir, voiture à l'arrêt"],
            ["**Scénique**", "Découper la vidéo en **scènes / contextes** pour la classification"],
            ["**Temporelle**", "La variation dans le temps sépare **fond** (immobile) et **objets** (mobiles)"],
          ],
        },
      },
      {
        title: "Segmentation spatiale : mélange de gaussiennes",
        simple: "On veut associer une **classe k** à chaque pixel. L'histogramme P(Iₜ) est vu comme la **somme** des probabilités jointes de chaque classe : P(Iₜ) = Σₖ P(k)·P(Iₜ | k). Si chaque P(Iₜ | k) est une **gaussienne** G(Iₜ ; μₖ, σₖ), segmenter revient à trouver ces gaussiennes et un **seuil T**.",
        analogy: "L'histogramme d'une image « objet sombre sur fond clair » a deux bosses. Chaque bosse est une gaussienne ; le seuil se place dans la vallée entre les deux.",
        diagram: M("Les probabilités en jeu", `flowchart TB
  H["📊 P(Iₜ = a)<br/>histogramme"] --> J["P(Iₜ, k) jointe<br/>= P(k) · P(Iₜ | k)"]
  J --> C1["Classe 1 : P(k₁) · G(μ₁, σ₁)"]
  J --> C2["Classe 2 : P(k₂) · G(μ₂, σ₂)"]
  C1 --> T["🎚️ Seuil T qui minimise<br/>l'erreur de classification"]
  C2 --> T`),
        points: [
          "**P(k)** : probabilité qu'un pixel appartienne à la classe k (*a priori*).",
          "**P(Iₜ | k)** : probabilité d'observer l'intensité a sachant la classe k (la gaussienne).",
          "Le seuil optimal minimise E(T) = aire de la classe 2 sous T + aire de la classe 1 au-dessus de T. Problème : on ne connaît pas les deux densités.",
        ],
      },
      {
        title: "Seuillage global heuristique (itératif)",
        simple: "Algorithme simple qui converge vers un **T intermédiaire** entre les deux régions. C'est la question II.2 du TP1.",
        diagram: M("Algorithme du seuillage heuristique", `flowchart TB
  A["1️⃣ Choisir un T initial"] --> B["2️⃣ Séparer : G1 = pixels plus clairs que T<br/>G2 = les autres"]
  B --> C["3️⃣ Moyennes m1 de G1 et m2 de G2"]
  C --> D["4️⃣ Nouveau T = (m1 + m2) / 2"]
  D --> E{"T a changé ?"}
  E -->|"oui"| B
  E -->|"non"| F["✅ T final"]`),
        examTip: "Dans le TP1 on teste plusieurs T initiaux : pour un histogramme bimodal, l'algorithme retombe en général sur le **même T final**. Les moyennes peuvent se calculer directement sur l'histogramme.",
      },
      {
        title: "Méthode d'Otsu",
        simple: "Otsu (1979) choisit le T qui **minimise la variance intra-classe** σ²w = P₁σ₁² + P₂σ₂², ce qui revient à **maximiser la variance inter-classe** σ²B = P₁(m₁ − m_G)² + P₂(m₂ − m_G)², car la variance totale σ² = σ²w + σ²B est constante.",
        analogy: "Faire deux groupes de pixels **qui se ressemblent** (serrés) revient à faire deux groupes **très différents** l'un de l'autre.",
        diagram: M("Otsu en une boucle", `flowchart LR
  H["📊 Histogramme normalisé pᵢ"] --> L["Pour chaque T de 0 à L-1"]
  L --> P["P₁, P₂ et moyennes m₁, m₂"]
  P --> V["σ²B(T) = P₁(m₁ − m_G)² + P₂(m₂ − m_G)²"]
  V --> MAX["🏆 T* = argmax σ²B"]`),
        points: [
          "P₁ = Σ pᵢ pour i ≤ T, P₂ = 1 − P₁ ; m_G = moyenne globale.",
          "Avec OpenCV : `cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)`.",
        ],
      },
      {
        title: "Segmentation temporelle : soustraction de fond",
        simple: "Avec une **caméra fixe**, on suppose I(x, y, t) = B(x, y) + objets en mouvement. Un pixel est **objet** si |I − B| dépasse un seuil T : D = 255, sinon 0.",
        diagram: M("Soustraction de fond de base", `flowchart LR
  I["🖼️ Frame courant I(t)"] --> DIFF["➖ |I(t) − B|"]
  B["🏞️ Fond de référence B<br/>scène sans objet"] --> DIFF
  DIFF --> TH{"supérieur à T ?"}
  TH -->|"oui"| O["⬜ 255 : objet"]
  TH -->|"non"| F["⬛ 0 : fond"]`),
        table: {
          headers: ["Fonctionne bien si…", "Sinon…"],
          rows: [
            ["B est **connu**", "L'estimer sur un ensemble d'entraînement (toutes les frames, les précédentes ou une seule)"],
            ["B est **constant**", "Mettre B(t) à jour à chaque instant (illumination, objet qui s'installe)"],
            ["Séquence peu bruitée, fond immobile", "Arbres au vent, reflets : faux positifs"],
            ["Caméra **parfaitement fixe**", "La caméra qui bouge casse la méthode"],
            ["Objets de **couleur différente** du fond", "Camouflage : trous dans le masque"],
          ],
        },
        examTip: "Un objet qui entre et **s'arrête** reste détecté ; si une partie du fond démarre, on détecte l'objet **et son fantôme** (le fond révélé).",
      },
      {
        title: "Image t-1 et différence de 3 images",
        simple: "Variante : prendre le **frame précédent** comme fond : D = 255 si |I(t) − I(t−1)| > T. S'adapte très vite (lumière, caméra), mais ne voit que les **bords** d'un objet uniforme et pas les objets arrêtés. En éloignant les images, D(N) = |I(t) − I(t+N)| donne une silhouette plus complète, mais **en double**. La **différence de 3 images** garde seulement l'endroit où est l'objet **maintenant**.",
        diagram: M("Différence de 3 images", `flowchart LR
  A["I(t − N)"] --> D1["D(−N) : ancienne place<br/>+ place actuelle"]
  B["I(t)"] --> D1
  B --> D2["D(+N) : place actuelle<br/>+ place future"]
  C["I(t + N)"] --> D2
  D1 --> AND["∧ ET logique"]
  D2 --> AND
  AND --> R["🎯 Seulement la place actuelle"]`),
        points: [
          "Le choix de **N** dépend de la **taille** et de la **vitesse** de l'objet et du **frame rate** (TP1, III.2 : justifier N avec des frames).",
          "L'image t-1 est très sensible au **bruit** et ne détecte rien dans les régions uniformes.",
        ],
      },
      {
        title: "Fond adaptatif (Adaptive Background Subtraction)",
        simple: "Le fond est un **mélange** de l'image courante et de l'ancien fond : B(t) = α·I(t) + (1 − α)·B(t−1). On compare chaque nouvelle image à B(t−1).",
        diagram: M("Boucle du fond adaptatif", `flowchart TB
  S["B(0) = I(0)"] --> N["Lire I(t)"]
  N --> D["diff = |B(t−1) − I(t)|"]
  D --> M["M(t) = seuil(diff, T)"]
  M --> U["B(t) = α·I(t) + (1 − α)·B(t−1)"]
  U --> N`),
        table: {
          headers: ["α", "Comportement"],
          rows: [
            ["**α = 0**", "Fond jamais mis à jour : **soustraction de fond simple**"],
            ["**α = 1**", "Fond = image précédente : **différence d'images (t-1)**"],
            ["α intermédiaire", "Objets arrêtés et fantômes **s'estompent** peu à peu ; petits objets rapides laissent de courtes **traînées**"],
            ["α plus petit", "Moins de disparition des grands objets lents, mais fantômes plus longs à effacer"],
          ],
        },
        examTip: "Attention : le pseudo-code du cours écrit aussi B ← (1 − α)·I + α·B ; dans cette convention, plus α est **grand**, plus la **traînée** est longue. Dites toujours quelle convention vous utilisez.",
      },
      {
        title: "Post-traitement : médian et morphologie",
        simple: "Le post-traitement **réduit le bruit**, **élimine les faux positifs** et **remplit les trous** (camouflage).",
        diagram: M("Opérations morphologiques", `flowchart LR
  E["🔻 Érosion<br/>min sur la fenêtre B"] --> O["Ouverture = D(E(x))<br/>retire les faux positifs"]
  D["🔺 Dilatation<br/>max sur la fenêtre B"] --> O
  D --> F["Fermeture = E(D(x))<br/>bouche les faux négatifs"]
  E --> F`),
        points: [
          "**Filtre médian** : contre le bruit **poivre et sel** et le *speckle* ; il ne crée **aucune nouvelle valeur**, donc une image binaire reste binaire.",
          "On peut faire un **médian 3D pondéré** (x, y, t) si le déplacement entre frames est petit.",
          "OpenCV propose d'autres soustracteurs de fond, par exemple **MOG2** (mélange de gaussiennes par pixel) et **KNN** (TP1, III.4).",
        ],
      },
    ],
    cheatsheet: [
      { term: "Segmentation", def: "Partition de la vidéo en régions Rᵢ disjointes couvrant tout le domaine." },
      { term: "Spatiale / temporelle", def: "Frame par frame sur l'intensité / sur la variation dans le temps." },
      { term: "Seuillage heuristique", def: "T = (m1 + m2) / 2 itéré jusqu'à stabilité." },
      { term: "Otsu", def: "Min variance intra-classe ⇔ max variance inter-classe σ²B." },
      { term: "Soustraction de fond", def: "D = 255 si |I(t) − B| > T." },
      { term: "Image t-1", def: "B = I(t−1) : rapide, ne voit que les bords, oublie les objets arrêtés." },
      { term: "3 images", def: "D(−N) ∧ D(+N) : seulement la position actuelle." },
      { term: "Fond adaptatif", def: "B(t) = α·I(t) + (1 − α)·B(t−1) ; α = 0 fond fixe, α = 1 image t-1." },
      { term: "Ouverture", def: "Dilatation(Érosion) : retire les faux positifs." },
      { term: "Fermeture", def: "Érosion(Dilatation) : bouche les faux négatifs." },
      { term: "Médian", def: "Bruit poivre et sel ; ne crée pas de nouveau niveau de gris." },
    ],
    compare: [{
      title: "Les méthodes temporelles côte à côte",
      headers: ["Méthode", "Objet arrêté", "Illumination / caméra", "Silhouette"],
      rows: [
        ["Fond fixe B", "Reste détecté", "Très sensible", "Complète"],
        ["Image t-1", "Disparaît", "S'adapte vite", "Bords seulement"],
        ["3 images", "Disparaît", "S'adapte vite", "Position actuelle, plus pleine"],
        ["Fond adaptatif", "S'estompe peu à peu", "Compromis via α", "Bonne, avec traînées"],
      ],
    }],
    mnemonics: [
      "**O**uverture **O**te les points blancs isolés (faux positifs) ; **F**ermeture **F**ait disparaître les trous (faux négatifs).",
      "Otsu : « des groupes **serrés** à l'intérieur, **éloignés** entre eux ».",
      "α = **0** → fond **figé** ; α = **1** → fond = image d'**hier**.",
    ],
    flashcards: [
      { q: "Les 4 familles de segmentation vidéo ?", a: "**Spatiale**, **sémantique**, **scénique**, **temporelle**." },
      { q: "Algorithme du seuillage heuristique ?", a: "T initial → séparer en G1 / G2 → moyennes m1, m2 → **T = (m1 + m2) / 2** → répéter jusqu'à ce que T ne change plus." },
      { q: "Que maximise Otsu ?", a: "La **variance inter-classe** σ²B = P₁(m₁ − m_G)² + P₂(m₂ − m_G)², ce qui minimise la variance intra-classe." },
      { q: "6 conditions pour que la soustraction de fond marche ?", a: "B **connu**, B **constant**, séquence **peu bruitée**, fond **immobile**, caméra **fixe**, objets de **couleur différente** du fond." },
      { q: "Défaut de l'image t-1 ?", a: "Ne détecte que les **bords** des objets uniformes, oublie les objets **arrêtés**, sensible au **bruit**." },
      { q: "Principe de la différence de 3 images ?", a: "**ET logique** entre |I(t) − I(t−N)| et |I(t) − I(t+N)| : il ne reste que la position **actuelle**." },
      { q: "Fond adaptatif avec α = 0 et α = 1 ?", a: "α = 0 : **soustraction de fond simple** ; α = 1 : **différence d'images**." },
      { q: "Ouverture vs fermeture ?", a: "Ouverture = **dilatation ∘ érosion**, réduit les **faux positifs** ; fermeture = **érosion ∘ dilatation**, réduit les **faux négatifs**." },
      { q: "Pourquoi le médian convient aux images binaires ?", a: "Il ne crée **aucune nouvelle valeur** : le résultat reste binaire." },
    ],
    quiz: [
      { q: "Otsu choisit le seuil qui :", options: ["Maximise la variance intra-classe", "Minimise la variance inter-classe", "Maximise la variance inter-classe", "Égalise les deux classes"], answer: 2, explain: "Équivaut à minimiser la variance intra-classe." },
      { q: "Avec la différence t-1, un objet qui s'arrête :", options: ["Reste détecté", "N'est plus détecté", "Laisse un fantôme", "Devient le fond après N frames"], answer: 1, explain: "Plus de différence entre deux images successives." },
      { q: "Pour retirer des pixels blancs isolés dans un fond noir, on applique :", options: ["Une fermeture", "Une ouverture", "Une dilatation seule", "Un seuil d'Otsu"], answer: 1, explain: "L'érosion les supprime, la dilatation restaure l'objet." },
      { type: "tf", q: "La soustraction de fond de base gère bien une caméra qui bouge.", answer: false, explain: "Elle suppose une caméra parfaitement fixe." },
      { q: "B(t) = α·I(t) + (1 − α)·B(t−1) avec α = 1 donne :", options: ["Un fond figé", "La différence d'images", "Otsu", "Un filtre médian"], answer: 1, explain: "Le fond devient l'image précédente." },
      { q: "Le seuillage heuristique met à jour T par :", options: ["max(m1, m2)", "(m1 + m2) / 2", "Le médian", "σ²B"], answer: 1, explain: "Valeur intermédiaire entre les deux régions." },
      { q: "Si une partie du fond se met à bouger, la soustraction de fond détecte :", options: ["Rien", "L'objet seul", "L'objet et son fantôme", "Seulement les bords"], answer: 2, explain: "Le fond révélé diffère de B." },
    ],
    written: [
      { q: "Comparez la soustraction de fond, la différence t-1, la différence de 3 images et le fond adaptatif.", answer: "**Fond fixe** : D = 255 si |I(t) − B| > T ; silhouette complète, mais il faut B connu et constant, une caméra fixe, un fond immobile ; les objets arrêtés restent et les fantômes apparaissent. **Image t-1** : B = I(t−1) ; s'adapte vite à la lumière et à la caméra, objets arrêtés oubliés, mais seulement les **bords** des objets uniformes et sensible au bruit. **D(N)** sur un écart de N frames : silhouette plus pleine mais **double**. **3 images** : D(−N) ∧ D(+N) ne garde que la position actuelle ; N dépend de la taille/vitesse de l'objet et du frame rate. **Fond adaptatif** : B(t) = α·I(t) + (1 − α)·B(t−1), α = 0 → fond fixe, α = 1 → t-1 ; objets arrêtés et fantômes s'estompent, traînées derrière les objets rapides ; le choix de α est un compromis. Post-traitement : médian, ouverture (faux positifs), fermeture (trous)." },
      { q: "Expliquez la méthode d'Otsu et pourquoi minimiser la variance intra-classe revient à maximiser la variance inter-classe.", answer: "On cherche T qui sépare l'histogramme en deux classes. Variance intra-classe : σ²w(T) = P₁σ₁² + P₂σ₂² (classes « serrées »). La variance totale se décompose σ² = σ²w + σ²B, avec σ²B = P₁(m₁ − m_G)² + P₂(m₂ − m_G)² ; σ² ne dépend pas de T, donc minimiser σ²w ⇔ maximiser σ²B. Algorithme : pour chaque T, calculer P₁ = Σ pᵢ (i ≤ T), P₂ = 1 − P₁, m₁, m₂ puis σ²B ; garder T* = argmax. Contrairement au seuillage heuristique, il n'y a pas d'initialisation." },
    ],
  });

  /* ───────────────────────── Chapitre 3 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "flot",
    number: 3,
    title: "Flot optique et estimation du mouvement",
    short: "Flot optique",
    overview: "Champ de mouvement vs **flot optique**, l'**équation de contrainte** Ix·u + Iy·v + It = 0, le **problème d'ouverture**, la solution de **Lucas-Kanade** (moindres carrés, AᵀA, lien avec Harris), l'approche **pyramidale** coarse-to-fine et la méthode globale de **Horn-Schunck**.",
    bigPicture: "Un point 3D qui bouge se projette en un **champ de mouvement** 2D. On ne peut pas le mesurer directement : on ne voit que des **motifs de luminosité**. Leur déplacement est le **flot optique** (u, v). Une seule équation pour deux inconnues : il faut une **hypothèse en plus**, locale (Lucas-Kanade : flot constant dans une fenêtre) ou globale (Horn-Schunck : flot lisse).",
    bigPictureDiagram: M("Du mouvement 3D au flot optique", `flowchart LR
  P3["🌍 Point 3D en mouvement"] -->|"projection"| MF["📐 Champ de mouvement 2D<br/>non mesurable"]
  IMG["🖼️ Deux images rapprochées"] --> OF["🌊 Flot optique (u, v)<br/>mouvement des luminosités"]
  OF -->|"estimation de"| MF
  OF --> LK["🔲 Lucas-Kanade<br/>local, éparse"]
  OF --> HS["🌐 Horn-Schunck<br/>global, dense"]`),
    sections: [
      {
        title: "Pourquoi estimer le mouvement ?",
        simple: "Suivre le **comportement** d'objets, **stabiliser** une caméra qui tremble, **aligner** des images (mosaïques, panoramas sur smartphone), **reconstruire la forme 3D**, faire des **effets spéciaux**.",
        diagram: M("Usages de l'estimation du mouvement", `flowchart TB
  E(("➡️ Mouvement"))
  E --> U1["🎯 Suivi d'objets"]
  E --> U2["📷 Stabilisation"]
  E --> U3["🧩 Mosaïques, panoramas"]
  E --> U4["🧊 Forme 3D"]
  E --> U5["✨ Effets spéciaux"]`),
        examTip: "Pour un **panorama**, c'est la **caméra** qui bouge, pas la scène : on compare de petites zones de recouvrement pour être efficace.",
      },
      {
        title: "Champ de mouvement ≠ flot optique",
        simple: "Idéalement les deux sont égaux. Mais pas toujours : une **sphère uniforme qui tourne** sous une lumière fixe n'a **pas de flot** (l'ombrage ne bouge pas) alors qu'il y a un champ de mouvement ; une sphère **immobile** avec une **lumière qui bouge** a du flot **sans mouvement**.",
        analogy: "L'**enseigne de barbier** : le cylindre tourne horizontalement, mais les rayures semblent monter. Le champ de mouvement est horizontal, le flot optique est **vertical**.",
        diagram: M("Quand flot et mouvement divergent", `flowchart TB
  A["🔴 Sphère uniforme qui tourne<br/>lumière fixe"] --> A1["Mouvement : oui<br/>Flot : non"]
  B["💡 Sphère fixe<br/>lumière qui bouge"] --> B1["Mouvement : non<br/>Flot : oui"]
  C["💈 Enseigne de barbier"] --> C1["Mouvement horizontal<br/>Flot vertical"]
  D["🌀 Illusion d'optique"] --> D1["Image fixe<br/>mais flot perçu"]`),
        points: [
          "Le flot dû à la caméra a des motifs typiques : **zoom** (rayons), **rotation** (tourbillon), **translation** (vecteurs parallèles, plus longs pour les objets proches).",
          "Chaque vecteur donne la **direction** et la **vitesse** du motif dans le plan image.",
        ],
      },
      {
        title: "L'équation de contrainte du flot optique",
        simple: "Deux hypothèses : **1)** la **luminosité est constante** : I(x + δx, y + δy, t + δt) = I(x, y, t) ; **2)** le **déplacement est petit**, ce qui permet un développement de **Taylor** au premier ordre. On soustrait, on divise par δt : **Ix·u + Iy·v + It = 0**.",
        diagram: M("Dérivation pas à pas", `flowchart TB
  H1["Hypothèse 1 : luminosité constante<br/>I(x+δx, y+δy, t+δt) = I(x, y, t)"] --> T["Taylor ordre 1 (hypothèse 2 : petit δ)<br/>≈ I + Ix·δx + Iy·δy + It·δt"]
  T --> S["Soustraction : Ix·δx + Iy·δy + It·δt = 0"]
  S --> D["÷ δt, δt → 0"]
  D --> E["✅ Ix·u + Iy·v + It = 0<br/>u = dx/dt, v = dy/dt"]`),
        points: [
          "Ix, Iy, It se calculent par **différences finies** sur deux images (moyennes de 4 valeurs).",
          "Dans le plan (u, v), le flot est **sur une droite** : la **ligne de contrainte**. On sait qu'il y est, pas où.",
          "Décomposition u = uₙ + uₚ : on peut estimer la **composante normale** uₙ = −It·(Ix, Iy) / (Ix² + Iy²), jamais la composante **parallèle**.",
        ],
      },
      {
        title: "Le problème d'ouverture",
        simple: "À travers une **petite ouverture**, un bord qui bouge en diagonale semble bouger **perpendiculairement à lui-même**. On ne connaît que la composante du mouvement dans la direction du **gradient**.",
        diagram: M("Ce qu'on voit par une petite fenêtre", `flowchart LR
  W["🔲 Petite fenêtre sur un bord"] --> K["✅ Connue : composante<br/>le long du gradient"]
  W --> U["❓ Inconnue : composante<br/>le long du bord"]
  U --> FIX["💡 Solution : regarder plus large<br/>ou un coin (2 directions)"]`),
        examTip: "Formule à savoir : **2 inconnues (u, v), 1 équation** : le problème est **sous-contraint**. C'est pour ça qu'on ajoute une hypothèse de voisinage.",
      },
      {
        title: "Lucas-Kanade",
        simple: "Hypothèse : le flot (u, v) est **le même pour tous les pixels** d'une petite fenêtre W de n × n. On obtient **n² équations** pour **2 inconnues** : A·u = B, résolu par **moindres carrés** : (AᵀA)·u = AᵀB, donc u = (AᵀA)⁻¹AᵀB.",
        diagram: M("Le système de Lucas-Kanade", `flowchart LR
  A["A : n² × 2<br/>lignes [Ix  Iy]"] --> N["AᵀA (2 × 2)<br/>[ΣIx²  ΣIxIy ; ΣIxIy  ΣIy²]"]
  B["B : n² × 1<br/>valeurs −It"] --> R["AᵀB (2 × 1)<br/>[−ΣIxIt ; −ΣIyIt]"]
  N --> SOL["u = (AᵀA)⁻¹ AᵀB"]
  R --> SOL`),
        table: {
          headers: ["Région", "Valeurs propres λ₁, λ₂ de AᵀA", "Flot fiable ?"],
          rows: [
            ["**Lisse** (pas de texture)", "λ₁ et λ₂ **petites**", "❌ Non"],
            ["**Bord**", "λ₁ ≫ λ₂ (mal conditionnée)", "❌ Non : problème d'ouverture"],
            ["**Texturée / coin**", "λ₁ et λ₂ **grandes**, comparables", "✅ Oui"],
          ],
        },
        examTip: "AᵀA est exactement la matrice **M du détecteur de Harris** : les **coins** sont les meilleurs endroits pour calculer le flot. Conditions : AᵀA **inversible** et **bien conditionnée** (λ₁ > ε, λ₂ > ε, λ₁ pas ≫ λ₂).",
      },
      {
        title: "Grands mouvements : approche pyramidale (coarse-to-fine)",
        simple: "Si l'objet bouge de beaucoup de pixels, l'hypothèse « petit déplacement » est fausse. On construit une **pyramide gaussienne** (N×N, N/2×N/2, N/4×N/4…). En basse résolution, le mouvement devient **≤ 1 pixel** : Lucas-Kanade y marche. On **propage** l'estimation vers les résolutions plus fines et on l'affine.",
        diagram: M("Pyramide coarse-to-fine", `flowchart TB
  L2["🔹 Niveau N/4 : mouvement ≤ 1 px<br/>LK initial"] -->|"agrandir ×2 et propager"| L1["🔷 Niveau N/2 : affiner"]
  L1 -->|"agrandir ×2 et propager"| L0["🟦 Niveau N : flot final"]`),
        points: [
          "Hypothèses de LK : luminosité **constante**, **petit** déplacement, **cohérence spatiale**.",
          "Avantage : estimation **plus stable** des grands mouvements ; inconvénient : **plus complexe**.",
          "OpenCV : `cv2.calcOpticalFlowPyrLK` (flot éparse sur des coins Shi-Tomasi, TP2).",
        ],
      },
      {
        title: "Horn-Schunck : flot global et lisse",
        simple: "Au lieu d'un flot constant par fenêtre, on veut un flot qui **varie doucement** d'un pixel à l'autre (les objets sont rigides ou se déforment de façon cohérente). On minimise une énergie globale E = **E_lissage + λ·E_luminosité**, puis on met à jour u et v itérativement avec la **moyenne locale** des voisins.",
        diagram: M("Algorithme de Horn-Schunck", `flowchart TB
  A["1️⃣ Gradients spatiaux Ix, Iy"] --> B["2️⃣ Gradient temporel It"]
  B --> C["3️⃣ Initialiser u, v"]
  C --> D["4️⃣ Pour chaque pixel :<br/>u = ū − Ix·(Ix·ū + Iy·v̄ + It) / (λ⁻¹ + Ix² + Iy²)<br/>v = v̄ − Iy·(…) / (…)"]
  D --> E{"Convergé ?"}
  E -->|"non"| D
  E -->|"oui"| F["✅ Flot dense"]`),
        table: {
          headers: ["", "Lucas-Kanade (1981)", "Horn-Schunck (1981)"],
          rows: [
            ["Hypothèse", "Flot **constant** dans une fenêtre", "Flot **lisse** (varie de pixel en pixel)"],
            ["Portée", "**Locale**", "**Globale**"],
            ["Résultat", "**Éparse** (points choisis)", "**Dense** (tous les pixels)"],
            ["Commun", "Luminosité constante, petit mouvement", "Luminosité constante, petit mouvement"],
          ],
        },
        examTip: "Quand **λ est petit** (λ⁻¹ grand), le terme de correction tend vers 0 : u ≈ ū, on ne s'occupe plus que du **lissage**.",
      },
    ],
    cheatsheet: [
      { term: "Champ de mouvement", def: "Projection 2D des vitesses 3D ; non mesurable directement." },
      { term: "Flot optique", def: "Mouvement apparent des motifs de luminosité (u, v)." },
      { term: "Contrainte", def: "Ix·u + Iy·v + It = 0 (luminosité constante + petit déplacement + Taylor)." },
      { term: "Problème d'ouverture", def: "Seule la composante normale (le long du gradient) est mesurable localement." },
      { term: "Composante normale", def: "uₙ = −It·∇I / |∇I|²." },
      { term: "Lucas-Kanade", def: "Flot constant sur W : u = (AᵀA)⁻¹AᵀB, moindres carrés." },
      { term: "AᵀA", def: "[ΣIx² ΣIxIy ; ΣIxIy ΣIy²] = matrice de Harris." },
      { term: "Bons points", def: "λ₁, λ₂ grandes et comparables : coins." },
      { term: "Pyramide", def: "Coarse-to-fine : en basse résolution le mouvement ≤ 1 px." },
      { term: "Horn-Schunck", def: "Énergie lissage + λ·luminosité, mise à jour itérative, flot dense." },
      { term: "Barber pole", def: "Mouvement horizontal, flot vertical." },
    ],
    compare: [{
      title: "Flot éparse vs flot dense",
      headers: ["", "Éparse", "Dense"],
      rows: [
        ["Pixels", "Points d'intérêt (coins)", "Tous les pixels"],
        ["Méthode type", "Lucas-Kanade pyramidal", "Horn-Schunck, Farnebäck"],
        ["Coût", "Faible, temps réel", "Élevé, plus lent"],
        ["Usage", "Suivi de caractéristiques (KLT)", "Segmentation par mouvement"],
      ],
    }],
    mnemonics: [
      "**1 équation, 2 inconnues** : le flot est « sous-contraint », il faut un voisin pour l'aider.",
      "**L**ucas-**K**anade = **L**ocal, **K**onstant ; **H**orn-**S**chunck = **H**armonieux (lisse), **S**ur toute l'image.",
      "Lisse = λ **petites petites** ; bord = **une grande, une petite** ; coin = **deux grandes**.",
    ],
    flashcards: [
      { q: "Différence entre champ de mouvement et flot optique ?", a: "Le **champ de mouvement** est la projection 2D du mouvement 3D réel ; le **flot optique** est le mouvement apparent des **motifs de luminosité**, seul mesurable." },
      { q: "Exemple où flot ≠ mouvement ?", a: "Sphère uniforme qui tourne (mouvement sans flot), lumière qui bouge sur une sphère fixe (flot sans mouvement), **enseigne de barbier** (flot vertical, mouvement horizontal)." },
      { q: "Les 2 hypothèses de l'équation de contrainte ?", a: "**Luminosité constante** et **petit déplacement** (Taylor au 1er ordre)." },
      { q: "Équation de contrainte du flot optique ?", a: "**Ix·u + Iy·v + It = 0**." },
      { q: "Qu'est-ce que le problème d'ouverture ?", a: "Localement on ne mesure que la composante du mouvement **le long du gradient** ; la composante **parallèle au bord** est inconnue." },
      { q: "Hypothèse de Lucas-Kanade ?", a: "Le flot est **le même** pour tous les pixels d'une petite fenêtre W : n² équations, 2 inconnues, **moindres carrés**." },
      { q: "Quand LK échoue-t-il ?", a: "AᵀA **non inversible** ou **mal conditionnée** : régions **lisses** (λ petites) et **bords** (λ₁ ≫ λ₂)." },
      { q: "Lien entre LK et Harris ?", a: "AᵀA est la **matrice M de Harris** : les coins sont les meilleurs points pour le flot." },
      { q: "Pourquoi une pyramide ?", a: "Pour les **grands mouvements** : en basse résolution le déplacement devient ≤ 1 pixel, puis on propage et affine." },
      { q: "Énergie de Horn-Schunck ?", a: "**Lissage** du flot + **λ × constance de luminosité**, minimisée par mise à jour itérative avec la moyenne locale." },
    ],
    quiz: [
      { q: "L'équation du flot optique est :", options: ["Ix·u + Iy·v = It", "Ix·u + Iy·v + It = 0", "Ix + Iy + It = 0", "u·v = It"], answer: 1, explain: "Constance de luminosité + Taylor." },
      { q: "Combien d'équations par pixel donne la contrainte ?", options: ["0", "1", "2", "n²"], answer: 1, explain: "Une équation pour deux inconnues u et v." },
      { q: "Sur un bord, les valeurs propres de AᵀA sont :", options: ["Toutes deux petites", "Toutes deux grandes", "λ₁ ≫ λ₂", "Négatives"], answer: 2, explain: "Gradient fort dans une seule direction." },
      { type: "tf", q: "Horn-Schunck donne un flot dense.", answer: true, explain: "Méthode globale, un vecteur par pixel." },
      { q: "La pyramide gaussienne sert à :", options: ["Réduire le bruit", "Gérer les grands déplacements", "Trouver les coins", "Calculer It"], answer: 1, explain: "Coarse-to-fine." },
      { q: "Dans l'enseigne de barbier, le flot optique est :", options: ["Horizontal", "Vertical", "Nul", "Radial"], answer: 1, explain: "Alors que le mouvement réel est horizontal." },
      { q: "La solution de Lucas-Kanade est :", options: ["u = A⁻¹B", "u = (AᵀA)⁻¹AᵀB", "u = AᵀB", "u = B / A"], answer: 1, explain: "Pseudo-inverse, moindres carrés." },
    ],
    written: [
      { q: "Établissez l'équation du flot optique et expliquez pourquoi elle ne suffit pas.", answer: "Hypothèse 1 : la **luminosité** d'un point est **constante** : I(x + δx, y + δy, t + δt) = I(x, y, t). Hypothèse 2 : **petit déplacement**, donc Taylor au 1er ordre : I(x + δx, y + δy, t + δt) ≈ I + Ix·δx + Iy·δy + It·δt. En soustrayant : Ix·δx + Iy·δy + It·δt = 0 ; en divisant par δt → 0 : **Ix·u + Iy·v + It = 0**. Ix, Iy, It se calculent par différences finies. Mais c'est **1 équation pour 2 inconnues** : dans le plan (u, v) le flot est sur une **ligne de contrainte**. On ne peut estimer que la **composante normale** uₙ = −It·∇I / |∇I|² : c'est le **problème d'ouverture**. Il faut une contrainte supplémentaire : flot constant dans un voisinage (Lucas-Kanade) ou flot lisse (Horn-Schunck)." },
      { q: "Présentez la méthode de Lucas-Kanade, ses limites et l'amélioration pyramidale.", answer: "On suppose le flot (u, v) **identique** pour tous les pixels d'une fenêtre W n × n : n² équations Ix(k,l)·u + Iy(k,l)·v = −It(k,l), soit A·u = B avec A (n² × 2), B (n² × 1). Moindres carrés : AᵀA·u = AᵀB, u = (AᵀA)⁻¹AᵀB avec AᵀA = [ΣIx² ΣIxIy ; ΣIxIy ΣIy²]. Conditions : AᵀA inversible et bien conditionnée (λ₁, λ₂ > ε, λ₁ pas ≫ λ₂). Régions **lisses** (λ petites) et **bords** (λ₁ ≫ λ₂) échouent ; les **coins** (λ grandes) marchent : c'est la matrice de **Harris**. Limite : hypothèse de **petit déplacement**. **Pyramide gaussienne** : on calcule LK au niveau le plus grossier (mouvement ≤ 1 px), on propage (×2) et on affine à chaque niveau jusqu'à la pleine résolution ; plus stable, mais plus complexe." },
    ],
  });

  /* ───────────────────────── Chapitre 4 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "suivi",
    number: 4,
    title: "Suivi d'objets : points, RANSAC, noyaux",
    short: "Suivi d'objets",
    overview: "Initialisation et modèle d'apparence, les catégories de suivi (points, noyau, silhouette), les points d'intérêt (**Harris, Shi-Tomasi, SIFT**), descripteurs et **appariement** (SSD, ratio test), **RANSAC**, **KLT**, **ICP**, recherche par **topologie**, suivi de noyau **Mean-Shift** (Bhattacharyya) et **CamShift**. Inclut le TP2.",
    bigPicture: "Suivre, c'est faire **correspondre des blobs** d'une image à l'autre pour garder leur **identité** et tracer leur **trajectoire**. On définit l'objet au départ (boîte englobante), on choisit un **modèle d'apparence** (points, noyau, contour) et une **mesure de similarité**, puis on cherche à chaque image la meilleure correspondance.",
    bigPictureDiagram: M("Catégories de méthodes de suivi", `flowchart TB
  T(("🎯 Suivi"))
  T --> P["📍 Points<br/>Harris, SIFT, KLT, RANSAC, ICP"]
  T --> K["🔲 Noyau<br/>rectangle ou ellipse + histogramme<br/>Mean-Shift, CamShift"]
  T --> S["👤 Silhouette<br/>appariement de formes<br/>ou évolution de contour"]
  T --> TO["🌳 Topologie<br/>arbre d'adjacence"]
  T --> PR["🔮 Prédiction<br/>Kalman (chapitre 5)"]`),
    sections: [
      {
        title: "Initialisation, détection et modèle d'apparence",
        simple: "On dessine une **boîte englobante** autour de l'objet dans la première image (avec ou sans détecteur) ; le tracker estime ensuite sa position dans les images suivantes. Détection et correspondance peuvent se faire **séparément** (détecteur puis tracker) ou **conjointement** (position et descripteur mis à jour ensemble).",
        diagram: M("Les choix à faire", `flowchart LR
  I["📦 Initialisation<br/>boîte dans la 1re image"] --> A["🎨 Modèle d'apparence<br/>points ? contour ? noyau ?"]
  A --> S["📏 Mesure de similarité<br/>SSD, NCC, Bhattacharyya"]
  S --> R["🔍 Recherche du meilleur match<br/>dans l'image suivante"]
  R --> U["♻️ Mise à jour du modèle"]
  U --> R`),
        examTip: "Question classique : **faut-il un détecteur en suivi d'un seul objet ?** Pas forcément : on initialise à la main et on suit le modèle ; la ré-identification n'est nécessaire qu'en **multi-objets**.",
      },
      {
        title: "Points d'intérêt : Harris et Shi-Tomasi",
        simple: "On évite les régions **lisses** (aucun changement) et les **bords** (changement dans une seule direction). Un **coin** change fortement **dans toutes les directions**. La matrice M = Σ [Ix² IxIy ; IxIy Iy²] (la même que AᵀA de Lucas-Kanade) le mesure.",
        diagram: M("Classer une région avec M", `flowchart LR
  M["M = Σ fenêtre [Ix²  IxIy ; IxIy  Iy²]<br/>valeurs propres λ₁, λ₂"] --> H["Harris : R = det M − k·(trace M)²"]
  M --> ST["Shi-Tomasi : R = min(λ₁, λ₂)"]
  H --> C1["R grand : coin<br/>R négatif : bord<br/>|R| petit : plat"]
  ST --> C2["R supérieur au seuil : coin"]`),
        points: [
          "Harris est invariant à la **translation** et à la **rotation**, mais **pas à l'échelle**.",
          "Correctif : détecter à plusieurs échelles (pyramide gaussienne, **MOPS** : MultiScale Oriented PatcheS) ou trouver **la meilleure échelle** (SIFT).",
          "OpenCV : `cv2.goodFeaturesToTrack` (Shi-Tomasi), utilisé dans le TP2.",
        ],
      },
      {
        title: "SIFT et les descripteurs",
        simple: "**SIFT** trouve des points invariants à l'**échelle** et à la **rotation**, puis leur donne une **empreinte** (descripteur). Autres : **SURF**, **FAST**, **ORB** (FAST orienté + BRIEF tourné), **BRISK**, **BRIEF**.",
        diagram: M("Les 4 étapes de SIFT", `flowchart LR
  A["1️⃣ Espace d'échelle<br/>flou gaussien + DoG"] --> B["2️⃣ Localisation<br/>extrema locaux"]
  B --> C["3️⃣ Orientation<br/>histogramme des gradients"]
  C --> D["4️⃣ Descripteur<br/>empreinte du voisinage"]`),
        points: [
          "Algorithme général : 1) points clés distincts ; 2) région autour ; 3) **normaliser** (invariance) ; 4) descripteur local ; 5) **apparier** les descripteurs entre deux images.",
        ],
      },
      {
        title: "Appariement : seuil SSD et ratio test",
        simple: "On compare deux descripteurs par une distance, par exemple la **SSD** (somme des carrés des différences). Règle 1 : accepter si SSD < T. Un T **grand** accepte de faux matchs (faux positifs) ; un T **petit** en rejette de bons. Meilleure règle : le **ratio test** = SSD(f1, f2) / SSD(f1, f2'), avec f2 le meilleur et f2' le deuxième meilleur.",
        diagram: M("Ratio test (Lowe)", `flowchart LR
  F1["f1 dans I1"] --> B1["f2 : meilleur match<br/>SSD = 50"]
  F1 --> B2["f2' : 2e meilleur<br/>SSD = 200"]
  B1 --> R["ratio = 50 / 200 = 0,25"]
  B2 --> R
  R --> OK["✅ petit ratio : match unique<br/>ratio proche de 1 : ambigu, rejeté"]`),
        table: {
          headers: ["SSD des candidats a, b, c = 50, 75, 200", "Résultat"],
          rows: [
            ["T = 250", "a, b, c acceptés : c est un **faux positif**"],
            ["T = 100", "a, b acceptés, c rejeté : **vrai négatif**"],
          ],
        },
      },
      {
        title: "RANSAC : estimation robuste aux outliers",
        simple: "Les correspondances contiennent des **outliers** (faux matchs) qui faussent les moindres carrés. **RANSAC** (*RANdom SAmple Consensus*, Fischler et Bolles 1981) tire au hasard un **petit échantillon** s, ajuste le modèle, compte les **inliers** (distance < seuil), répète N fois et garde le modèle qui a le **plus d'inliers**.",
        diagram: M("Itération RANSAC", `flowchart TB
  A["1️⃣ Tirer s correspondances au hasard<br/>s = minimum pour le modèle"] --> B["2️⃣ Ajuster la transformation T"]
  B --> C["3️⃣ Compter les inliers M<br/>distance inférieure au seuil"]
  C --> D{"N itérations faites<br/>ou assez d'inliers ?"}
  D -->|"non"| A
  D -->|"oui"| E["4️⃣ Garder le modèle au plus grand M"]
  E --> F["5️⃣ Réajuster par moindres carrés<br/>sur tous ses inliers"]`),
        points: [
          "Nombre de tirages : **1 − (1 − (1 − e)ˢ)ᴺ = p**, soit N = log(1 − p) / log(1 − (1 − e)ˢ).",
          "e = proportion d'outliers, s = taille d'échantillon, p = probabilité voulue (ex. 0,99).",
          "(1 − e)ˢ = proba qu'un échantillon soit **pur** ; (1 − (1 − e)ˢ)ᴺ = proba que les N soient **contaminés**.",
          "Exemple de droite : 12 points, s = 2, e ≈ 20 % → **N = 5** (au lieu de 66 paires possibles).",
          "**Arrêt anticipé** : dès que le nombre d'inliers atteint (1 − e) × nombre total de points.",
        ],
        examTip: "Table à retenir pour p = 0,99 : s = 2, e = 50 % → N = 17 ; s = 4, e = 30 % → N = 17 ; s = 8, e = 50 % → N = 1177. N explose avec s et e.",
      },
      {
        title: "Application : stabilisation d'une vidéo aérienne",
        simple: "Un cas complet qui enchaîne tout le chapitre.",
        diagram: M("Stabiliser avec Harris + NCC + RANSAC", `flowchart LR
  A["1️⃣ Coins de Harris<br/>seuil bas : beaucoup de coins"] --> B["2️⃣ Correspondances par NCC<br/>meilleur match dans les DEUX sens"]
  B --> C["3️⃣ RANSAC<br/>inliers verts, outliers rouges"]
  C --> D["4️⃣ Transformation globale<br/>→ image recalée"]`),
        examTip: "La **NCC** (*Normalized Cross-Correlation*) est un score de corrélation (template matching), pas une distance euclidienne : plus elle est haute, meilleur est le match.",
      },
      {
        title: "KLT et ICP",
        simple: "**KLT** (Kanade-Lucas-Tomasi) suit des coins avec le flot optique. **ICP** (*Iterative Closest Point*) aligne deux **nuages de points** en itérant plus proche voisin → estimation → transformation.",
        diagram: M("Algorithme KLT simple", `flowchart TB
  A["1️⃣ Trouver des coins de Harris"] --> B["2️⃣ Mouvement de chaque coin<br/>entre frames : Lucas-Kanade"]
  B --> C["3️⃣ Relier les vecteurs<br/>→ une trajectoire par coin"]
  C --> D["4️⃣ Tous les m frames (10–15)<br/>redétecter de nouveaux coins"]
  D --> B`),
        points: [
          "**ICP** : 1) associer chaque point à son **plus proche voisin** ; 2) estimer la transformation (**MSE**) ; 3) transformer ; 4) itérer.",
          "ICP converge si les nuages sont **presque alignés** et s'il y a **peu d'outliers**. Optimisations : mieux choisir les points, ajouter une contrainte de similarité, filtrer les zones sans mouvement, aligner les **centroïdes**.",
          "Défis du suivi de points : apparence qui change, **dérive** (erreurs qui s'accumulent), points qui apparaissent / disparaissent, un point ne suffit pas pour un objet.",
          "Flot **éparse** (points choisis, rapide) vs flot **dense** (tous les pixels, lent).",
        ],
      },
      {
        title: "Recherche par topologie",
        simple: "Si on dispose d'une **segmentation binaire**, la relation **contenant / contenu** entre régions forme un **arbre d'adjacence**. Trouver un marqueur = chercher un **sous-arbre** qui correspond à celui d'un marqueur de la bibliothèque.",
        diagram: M("Arbre d'adjacence", `flowchart TB
  F["⬛ Fond"] --> R1["⬜ Région 1"]
  F --> R2["⬜ Région 2"]
  R1 --> R11["⬛ Trou 1a"]
  R1 --> R12["⬛ Trou 1b"]
  R12 --> R121["⬜ Point"]`),
      },
      {
        title: "Suivi de noyau : Mean-Shift",
        simple: "Le **noyau** = un rectangle ou une ellipse avec son **histogramme de couleur**. Recherche brute : comparer le modèle à toutes les positions d'une zone. **Mean-Shift** fait mieux : il déplace itérativement la fenêtre vers le **centre de masse** des pixels pondérés, c'est-à-dire vers la **région la plus dense**, comme une montée de gradient sur la densité.",
        analogy: "Une bille posée sur une colline de probabilités : à chaque pas elle glisse vers le sommet (le mode), sans calculer la colline entière.",
        diagram: M("Une itération Mean-Shift", `flowchart TB
  A["🎨 Histogramme du modèle<br/>pondéré par un noyau Epanechnikov"] --> B["🪟 Fenêtre candidate en y"]
  B --> C["⚖️ Poids de chaque pixel<br/>back-projection de l'histogramme"]
  C --> D["🎯 Centre de masse pondéré"]
  D --> E["➡️ Vecteur mean-shift<br/>déplacer la fenêtre"]
  E --> F{"Déplacement minime ?"}
  F -->|"non"| B
  F -->|"oui"| G["✅ Nouvelle position"]`),
        points: [
          "Le noyau donne **plus de poids au centre** de l'objet et moins aux bords : la similarité devient **lisse** et on peut en tirer une direction.",
          "**Fenêtre de Parzen** : estimer la densité en posant un noyau sur chaque point et en sommant.",
          "Similarité : **coefficient de Bhattacharyya** ρ = Σᵤ √(pᵤ·qᵤ), entre 0 et 1 (distance de Hellinger associée).",
          "Pourquoi pas la **divergence KL** ? Un seul bin **vide** dans le candidat la rend **infinie** : le tracker casse au moindre changement d'ombre.",
          "OpenCV : `cv2.calcBackProject` puis `cv2.meanShift(dst, track_window, term_crit)` (10 itérations ou déplacement d'au moins 1 pt).",
        ],
        examTip: "Limite de Mean-Shift : **fenêtre de taille fixe**, donc inadapté au **changement d'échelle** de la cible.",
      },
      {
        title: "CamShift : Mean-Shift à échelle adaptative",
        simple: "**CamShift** (*Continuously Adaptive Mean Shift*) ajoute un paramètre **h** de taille. Après convergence de Mean-Shift, on relance avec une fenêtre centrée sur la position trouvée, de taille fonction du **moment d'ordre zéro**. On teste h = hprev et deux variantes (± 10 %) et on garde h_opt qui maximise Bhattacharyya.",
        diagram: M("Mean-Shift vs CamShift", `flowchart LR
  MS["🔲 Mean-Shift<br/>taille fixe"] --> L["❌ Cible qui grossit<br/>ou rapetisse : perdue"]
  CS["🔶 CamShift<br/>taille h adaptée, rotation"] --> OK["✅ Boîte orientée<br/>cv2.CamShift → boxPoints"]`),
      },
      {
        title: "TP2 : suivi par segmentation et suivi par caractéristiques",
        simple: "Deux approches pratiques avec OpenCV.",
        diagram: M("Pipeline du TP2 (segmentation)", `flowchart LR
  A["⬛⬜ Masque de mouvement<br/>meilleure méthode du TP1"] --> B["✏️ findContours"]
  B --> C["📏 contourArea > 100<br/>filtrer le bruit"]
  C --> D["📦 boundingRect<br/>detections.append"]
  D --> E["🆔 tracker.update(detections)<br/>EuclideanDistTracker"]
  E --> F["🖍️ rectangle + putText(id)"]`),
        points: [
          "**Détection** = trouver les objets dans **chaque** image ; **suivi** = garder l'**historique** de chaque objet à travers les images.",
          "Un seul objet : pas de ré-identification, solution triviale. Plusieurs objets : association par **distance euclidienne** entre centres.",
          "Suivi par caractéristiques : pas de segmentation préalable ; on extrait des coins (Harris, Shi-Tomasi) et on calcule le **flot optique éparse** (LK pyramidal) pour chaque point.",
        ],
      },
    ],
    cheatsheet: [
      { term: "Catégories", def: "Points, noyau, silhouette (forme ou contour), topologie, prédiction." },
      { term: "Harris", def: "R = det M − k·trace² ; grand = coin, négatif = bord. Pas invariant à l'échelle." },
      { term: "Shi-Tomasi", def: "R = min(λ₁, λ₂) > seuil." },
      { term: "SIFT", def: "Espace d'échelle (DoG), extrema, orientation, descripteur." },
      { term: "ORB", def: "FAST orienté + BRIEF tourné (binaire, rapide)." },
      { term: "Ratio test", def: "SSD(meilleur) / SSD(2e meilleur) petit = match unique." },
      { term: "RANSAC", def: "Tirer s points, ajuster, compter les inliers, répéter N fois, garder le max." },
      { term: "N RANSAC", def: "1 − (1 − (1 − e)ˢ)ᴺ = p." },
      { term: "KLT", def: "Coins de Harris + Lucas-Kanade, redétection tous les 10–15 frames." },
      { term: "ICP", def: "Plus proche voisin → transformation (MSE) → itérer ; nuages presque alignés." },
      { term: "Mean-Shift", def: "Fenêtre vers le centre de masse pondéré ; Bhattacharyya ; taille fixe." },
      { term: "Bhattacharyya", def: "ρ = Σ √(pᵤ·qᵤ), entre 0 et 1." },
      { term: "CamShift", def: "Mean-Shift + taille h adaptée (moment d'ordre 0)." },
    ],
    compare: [{
      title: "Méthodes de suivi",
      headers: ["Méthode", "Modèle", "Atout", "Limite"],
      rows: [
        ["KLT", "Coins + flot optique", "Rapide, précis", "Dérive, petits mouvements"],
        ["Points + RANSAC", "Descripteurs appariés", "Robuste aux outliers", "Coût si e et s grands"],
        ["Mean-Shift", "Histogramme couleur", "Simple, temps réel", "Taille fixe, couleurs proches du fond"],
        ["CamShift", "Histogramme + taille h", "S'adapte à l'échelle", "Fond de même couleur"],
        ["ICP", "Nuages de points", "Alignement fin", "Besoin d'un bon départ"],
      ],
    }],
    mnemonics: [
      "**RANSAC** = « **R**andom **S**ample, **C**onsensus » : tire, ajuste, **vote**, garde le plus populaire.",
      "Mean-Shift « monte la colline » ; **Cam**Shift « change d'appareil photo » en zoomant (taille adaptée).",
      "Ratio test : « si le **2e** est presque aussi bon que le **1er**, je ne fais confiance à **aucun** ».",
    ],
    flashcards: [
      { q: "Trois catégories classiques de suivi ?", a: "**Points**, **noyau** (kernel : forme + histogramme) et **silhouette** (appariement de forme ou évolution de contour)." },
      { q: "Pourquoi les coins sont-ils de bons points ?", a: "L'intensité change **dans toutes les directions** : localisation précise, pas de problème d'ouverture." },
      { q: "Différence Harris / Shi-Tomasi ?", a: "Harris : R = det M − k·(trace M)² ; Shi-Tomasi : R = **min(λ₁, λ₂)**." },
      { q: "Les 4 étapes de SIFT ?", a: "**Espace d'échelle** (DoG), **localisation** des extrema, **orientation**, **descripteur**." },
      { q: "Principe du ratio test ?", a: "SSD(f1, f2) / SSD(f1, f2') : un ratio **proche de 1** = match **ambigu** à rejeter." },
      { q: "Formule du nombre de tirages RANSAC ?", a: "**1 − (1 − (1 − e)ˢ)ᴺ = p** ⇒ N = log(1 − p) / log(1 − (1 − e)ˢ)." },
      { q: "Les 5 étapes de KLT ?", a: "Coins de Harris → mouvement par **Lucas-Kanade** → relier en trajectoires → **redétecter** tous les m frames → suivre anciens et nouveaux points." },
      { q: "Quand ICP converge-t-il ?", a: "Nuages **presque alignés** et **peu d'outliers**." },
      { q: "Pourquoi Bhattacharyya plutôt que KL dans Mean-Shift ?", a: "La KL devient **infinie** si un bin du candidat est **vide** ; Bhattacharyya reste borné et varie doucement." },
      { q: "Limite de Mean-Shift et solution ?", a: "Fenêtre de **taille fixe** → **CamShift** adapte la taille h (et l'orientation)." },
    ],
    quiz: [
      { q: "Avec e = 20 %, s = 2, p = 0,99, RANSAC demande environ :", options: ["2 tirages", "5 tirages", "66 tirages", "1177 tirages"], answer: 1, explain: "Exemple de la droite du cours." },
      { q: "Harris n'est pas invariant :", options: ["À la translation", "À la rotation", "À l'échelle", "À l'illumination additive"], answer: 2, explain: "D'où SIFT ou MOPS." },
      { q: "Un ratio test proche de 1 signifie :", options: ["Match parfait", "Match ambigu", "Outlier certain", "Coin"], answer: 1, explain: "Deux candidats aussi bons l'un que l'autre." },
      { type: "tf", q: "Mean-Shift gère naturellement les changements d'échelle.", answer: false, explain: "Taille fixe : c'est le rôle de CamShift." },
      { q: "Le coefficient de Bhattacharyya vaut 1 quand :", options: ["Les histogrammes sont identiques", "Ils sont disjoints", "Un bin est vide", "La fenêtre est vide"], answer: 0, explain: "Similarité maximale." },
      { q: "Dans KLT, le mouvement de chaque coin est calculé par :", options: ["RANSAC", "Lucas-Kanade", "Mean-Shift", "Otsu"], answer: 1, explain: "Kanade-Lucas-Tomasi." },
      { q: "Dans le TP2, la fonction qui donne la boîte d'un contour est :", options: ["contourArea", "boundingRect", "findContours", "putText"], answer: 1, explain: "boundingRect(contour) → x, y, w, h." },
    ],
    written: [
      { q: "Décrivez RANSAC et calculez le nombre d'itérations nécessaires.", answer: "But : estimer une transformation (translation, affine, homographie) à partir de correspondances contenant des **outliers**, auxquels les moindres carrés sont sensibles. Itération : 1) tirer **s** correspondances au hasard (le minimum pour le modèle) ; 2) ajuster la transformation ; 3) compter les **inliers** (erreur < seuil) ; 4) répéter **N** fois ; 5) garder le modèle avec le plus d'inliers et le réajuster par moindres carrés sur tous ses inliers. N : (1 − e)ˢ est la probabilité qu'un échantillon soit pur ; (1 − (1 − e)ˢ)ᴺ que les N soient contaminés ; on veut 1 − (1 − (1 − e)ˢ)ᴺ = p, d'où **N = log(1 − p) / log(1 − (1 − e)ˢ)**. Ex. : s = 2, e = 20 %, p = 0,99 → N = log 0,01 / log 0,36 ≈ 4,5 → **5**. Arrêt anticipé si le nombre d'inliers atteint (1 − e)·n. Application : stabilisation (Harris + NCC bidirectionnelle + RANSAC)." },
      { q: "Expliquez le suivi par Mean-Shift et l'amélioration CamShift.", answer: "Modèle = région (rectangle/ellipse) avec **histogramme de couleur** pondéré par un **noyau** (Epanechnikov) qui donne plus de poids au centre. À chaque image : on calcule l'histogramme du candidat en y, la similarité **Bhattacharyya** ρ = Σ √(pᵤ·qᵤ), les poids des pixels (back-projection), puis le **centre de masse pondéré** ; la fenêtre se déplace selon le vecteur mean-shift jusqu'à convergence (montée vers le mode de densité, estimation non paramétrique type Parzen). Avantages : simple, temps réel. KL rejetée car infinie avec un bin vide. Limite : **taille fixe**. **CamShift** : après convergence, relance avec une fenêtre dont la taille dépend du moment d'ordre 0 ; on teste h_prev et ± 10 % et garde h_opt maximisant ρ ; donne une boîte **orientée** (cv2.CamShift + boxPoints)." },
    ],
  });

  /* ───────────────────────── Chapitre 5 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "kalman",
    number: 5,
    title: "Filtre de Kalman et suivi multi-objets (MOT)",
    short: "Kalman et MOT",
    overview: "Le **filtre de Kalman** (prédiction, mise à jour, gain K comme curseur de confiance), l'exemple du **train**, le cas du **tunnel**, les matrices **F, P, Q, R, H, K**, le modèle 2D à vitesse constante, puis l'**association de données** (IoU, glouton vs **hongrois**), **SORT / DeepSORT / BoT-SORT** et les métriques **MOTA, MOTP, IDSW, IDF1**.",
    bigPicture: "Le détecteur dit **où sont** les objets maintenant, mais avec du bruit et des trous. Le **filtre de Kalman** prédit où **devrait être** chaque objet et fusionne prédiction et mesure. Avec **plusieurs objets**, il faut en plus **associer** chaque détection à la bonne prédiction : c'est le rôle de l'IoU et de l'**algorithme hongrois**.",
    bigPictureDiagram: M("Pipeline d'un tracker moderne (SORT et suivants)", `flowchart LR
  V["🎥 Frames"] --> D["🔎 Détecteur<br/>YOLO"]
  D --> AS["🔗 Association<br/>IoU / Mahalanobis / apparence"]
  K["🔮 Kalman<br/>prédiction de chaque track"] --> AS
  AS --> H["🇭🇺 Algorithme hongrois"]
  H --> ID["🆔 IDs attribués"]
  ID -->|"mise à jour"| K`),
    sections: [
      {
        title: "Kalman : deux étapes et un curseur",
        simple: "**1) Prédiction** : estimer l'état à t à partir de l'estimation à t−1 (le modèle physique). **2) Mise à jour** : comparer la prédiction à la **mesure** du capteur (le détecteur) et corriger selon l'écart. Le **gain de Kalman K** est un **curseur** entre deux extrêmes, réglé automatiquement selon les incertitudes.",
        analogy: "Un pilote de drone qui hésite entre son **calcul** de trajectoire et son **GPS** : si le GPS saute partout mais que l'air est calme, il écoute surtout son calcul.",
        diagram: M("Le gain K, curseur de confiance", `flowchart LR
  K0["K ≈ 0<br/>🧮 confiance au MODÈLE<br/>mesure ignorée"] --- MID["⚖️ K s'ajuste<br/>bruit capteur vs incertitude prédiction"] --- K1["K ≈ 1<br/>📡 confiance au CAPTEUR<br/>prédiction ignorée"]`),
        table: {
          headers: ["Scénario", "Gain K"],
          rows: [
            ["A : beaucoup de **vent** (mouvement imprévisible), **GPS précis**", "K → **1** : on suit le capteur"],
            ["B : intérieur **sans vent** (mouvement fluide), **capteur mauvais**", "K → **0** : on suit le modèle, qui lisse les sauts"],
          ],
        },
        examTip: "L'estimation finale est **plus précise** (gaussienne plus pointue) que la prédiction et la mesure prises séparément.",
      },
      {
        title: "Exemple du train (1D) et cas du tunnel",
        simple: "État initial : position 0 m, vitesse 10 m/s. On prend **K = 0,5** pour l'exemple (confiance égale).",
        diagram: M("Deux cycles prédiction → mesure → mise à jour", `flowchart TB
  T0["t = 0 : position 0 m, vitesse 10 m/s"] --> P1["t = 1 prédiction : 0 + 10 = 10 m"]
  P1 --> M1["mesure GPS : 12 m"]
  M1 --> U1["mise à jour : 10 + 0,5·(12 − 10) = 11 m"]
  U1 --> P2["t = 2 prédiction : 11 + 10 = 21 m"]
  P2 --> M2["mesure GPS : 19 m"]
  M2 --> U2["mise à jour : 21 + 0,5·(19 − 21) = 20 m"]
  U2 --> TU["🚇 t = 3, 4 tunnel : pas de GPS<br/>prédiction seule : 30 m, 40 m<br/>incertitude qui grandit"]`),
        points: [
          "La prédiction suivante part de l'**estimation corrigée** (11 m), pas de la mesure brute (12 m).",
          "Les estimations (11, 20) sont **plus lisses** que les mesures (12, 19).",
          "Sans mesure, Kalman **saute** la mise à jour et ne fait que prédire ; son **incertitude P grandit** jusqu'au retour du signal.",
        ],
      },
      {
        title: "Les équations du filtre",
        simple: "Le filtre transporte deux « boîtes » : le **vecteur d'état x** (position et vitesse) et la **covariance P** (niveau de confiance).",
        diagram: M("Cycle de Kalman", `flowchart TB
  subgraph PR["🔮 Prédiction (time update)"]
    A["x⁻ = F·x"] --> B["P⁻ = F·P·Fᵀ + Q"]
  end
  subgraph MU["📡 Mise à jour (measurement update)"]
    C["K = P⁻Hᵀ·(H·P⁻·Hᵀ + R)⁻¹"] --> D["x = x⁻ + K·(z − H·x⁻)"]
    D --> E["P = (I − K·H)·P⁻"]
  end
  B --> C
  E -->|"t + 1"| A`),
        table: {
          headers: ["Matrice", "Question à laquelle elle répond"],
          rows: [
            ["**F**", "Transition (physique) : comment l'objet bouge ? pos = pos + vel·Δt"],
            ["**Q**", "Bruit de **processus** : à quel point le mouvement est erratique ? Q grand = changements brusques possibles"],
            ["**R**", "Bruit de **mesure** : à quel point le capteur est mauvais ?"],
            ["**H**", "Passe de l'état à la mesure prédite (garde la position, écrase la vitesse)"],
            ["**P**", "Covariance de l'erreur d'estimation (confiance)"],
            ["**K**", "Gain : équilibre P⁻ (prédiction) et R (mesure)"],
          ],
        },
        examTip: "Sans le terme **F·P·Fᵀ**, l'incertitude sur la **vitesse** ne se propagerait pas à la **position**. **(I − K·H)** = ce qui reste d'incertitude après correction ; **z − H·x⁻** = l'**innovation**.",
      },
      {
        title: "Kalman 2D pour la vidéo",
        simple: "On suit x et y et leurs vitesses : l'état passe à **4 dimensions** [x, y, vx, vy]. Modèle à **vitesse constante** (d'une image à l'autre, la vitesse change peu), avec Δt = 1 frame. Le détecteur (YOLO) donne seulement le centre (zx, zy) : **H** est une matrice **2 × 4**.",
        diagram: M("Modèle à vitesse constante", `flowchart LR
  S["État x = [x, y, vx, vy]"] --> F["F (4 × 4)<br/>x' = x + vx·Δt<br/>y' = y + vy·Δt<br/>vx' = vx, vy' = vy"]
  F --> H["H (2 × 4)<br/>[1 0 0 0 ; 0 1 0 0]"]
  H --> Z["Mesure prédite (zx, zy)"]`),
        points: [
          "L'état peut aussi contenir l'**accélération**, l'**orientation**, la taille de la boîte (SORT : x, y, aire s, ratio r et leurs vitesses), voire la température, l'altitude…",
          "Un seul objet : Kalman suffit. Plusieurs objets : **qui est qui ?** → association de données.",
        ],
      },
      {
        title: "Association de données : IoU et matrice de coût",
        simple: "Pour noter la ressemblance entre une **prédiction** (track) et une **détection**, on utilise l'**IoU** (*Intersection over Union*) = aire de l'intersection / aire de l'union : 1 = superposition parfaite, 0 = aucun recouvrement. On remplit une **matrice** tracks × détections et on cherche les paires qui **maximisent l'IoU total**.",
        diagram: M("Cas possibles à l'instant t (3 tracks à t−1)", `flowchart LR
  A["Cas 1 : 3 détections<br/>même nombre"] --> X["Associer 1 à 1"]
  B["Cas 2 : 2 détections<br/>une cible a disparu"] --> Y["Un track sans détection"]
  C["Cas 3 : 4 détections<br/>nouvelle cible"] --> Z["Créer un nouveau track"]`),
        table: {
          headers: ["IoU", "D1", "D2"],
          rows: [
            ["**T1**", "0,9", "0,8"],
            ["**T2**", "0,6", "0,1"],
          ],
        },
      },
      {
        title: "Glouton vs algorithme hongrois",
        simple: "L'approche **gloutonne** prend le maximum de la matrice, valide la paire, supprime ligne et colonne, recommence. L'algorithme **hongrois** (Munkres) optimise le **score total** du groupe.",
        diagram: M("Sur l'exemple T1, T2 × D1, D2", `flowchart TB
  G["🍰 Glouton"] --> G1["max = 0,9 : T1–D1"]
  G1 --> G2["reste T2–D2 = 0,1"]
  G2 --> G3["Total = 1,0 ❌<br/>T2 mal associé ou rejeté"]
  HU["🇭🇺 Hongrois"] --> H1["Option A : 0,9 + 0,1 = 1,0"]
  HU --> H2["Option B : T1–D2 0,8 + T2–D1 0,6"]
  H2 --> H3["Total = 1,4 ✅<br/>tout le monde bien associé"]`),
        examTip: "Le hongrois accepte de perdre un peu sur une paire **facile** (T1 prend son 2e choix) pour **sauver** une paire difficile (T2).",
      },
      {
        title: "SORT et les trackers modernes",
        simple: "**SORT** (*Simple Online Realtime Tracking*) = détecteur + **Kalman** + **IoU** + **hongrois**. Ça marche bien si la **caméra est fixe** (ou bouge peu) et le **frame rate élevé** (les boîtes se chevauchent d'une image à l'autre). Sinon on ajoute l'**apparence** (DeepSORT : descripteur profond, distance de **Mahalanobis**, *matching cascade*) et la **compensation du mouvement de caméra** (BoT-SORT).",
        diagram: M("DeepSORT : mouvement + apparence", `flowchart TB
  P["🔮 Prédictions Kalman<br/>tracklets"] --> MH["📐 Distance de Mahalanobis<br/>modèle de mouvement"]
  D["🔎 Détections frame i+1"] --> MH
  D --> AP["🧬 Descripteur d'apparence profond<br/>vecteurs f1, f2"]
  MH --> C["🔗 Matching cascade<br/>coût combiné"]
  AP --> C
  C --> HG["🇭🇺 Hongrois"]
  HG --> IOU["📦 IoU pour les restes"]
  IOU --> OUT["Match / créer / supprimer tracklets"]`),
      },
      {
        title: "Métriques d'évaluation MOT",
        simple: "Quatre métriques à connaître et ce qu'elles mesurent.",
        diagram: M("Que mesure chaque métrique ?", `flowchart LR
  A["MOTA<br/>Je vois tout le monde,<br/>peu d'erreurs ?"] --> A1["Détection + erreurs ponctuelles"]
  B["MOTP<br/>Mes boîtes sont-elles<br/>précises au pixel ?"] --> B1["Géométrie (IoU moyen)"]
  C["IDSW<br/>Combien de fois<br/>ai-je perdu le fil ?"] --> C1["Stabilité"]
  D["IDF1<br/>Qui est qui<br/>du début à la fin ?"] --> D1["Cohérence temporelle"]`),
        table: {
          headers: ["Métrique", "Formule"],
          rows: [
            ["**MOTA**", "1 − Σₜ(FNₜ + FPₜ + IDSₜ) / Σₜ GTₜ ; peut être **négatif**"],
            ["**MOTP**", "Σ IoU des paires appariées / Σₜ cₜ (cₜ = nombre de matchs)"],
            ["**IDSW**", "Nombre de changements d'identité (entier)"],
            ["**IDF1**", "2·IDTP / (2·IDTP + IDFP + IDFN)"],
          ],
        },
        examTip: "Scénario piège : une personne suivie 100 frames, l'ID change à la frame 10 et reste faux. **MOTA excellent** (1 seul IDSW) mais **IDF1 horrible** (90 frames avec le mauvais ID).",
      },
    ],
    cheatsheet: [
      { term: "Kalman", def: "Prédiction (modèle) puis mise à jour (mesure), pondérées par K." },
      { term: "K ≈ 0 / K ≈ 1", def: "Confiance au modèle / confiance au capteur." },
      { term: "Prédiction", def: "x⁻ = F·x ; P⁻ = F·P·Fᵀ + Q." },
      { term: "Gain", def: "K = P⁻Hᵀ(H·P⁻·Hᵀ + R)⁻¹." },
      { term: "Mise à jour", def: "x = x⁻ + K(z − H·x⁻) ; P = (I − K·H)·P⁻." },
      { term: "Q / R", def: "Bruit du processus (mouvement erratique) / bruit du capteur." },
      { term: "État 2D", def: "[x, y, vx, vy], F à vitesse constante, H 2 × 4." },
      { term: "Tunnel", def: "Pas de mesure : prédiction seule, P grandit." },
      { term: "IoU", def: "Intersection / Union, entre 0 et 1." },
      { term: "Hongrois", def: "Affectation qui optimise le score total (vs glouton)." },
      { term: "SORT", def: "Détecteur + Kalman + IoU + hongrois." },
      { term: "DeepSORT", def: "+ apparence profonde + Mahalanobis + matching cascade." },
      { term: "MOTA", def: "1 − (FN + FP + IDS) / GT." },
      { term: "MOTP", def: "IoU moyen des paires appariées." },
      { term: "IDF1", def: "F1 sur les identités : 2·IDTP / (2·IDTP + IDFP + IDFN)." },
    ],
    compare: [{
      title: "Glouton vs hongrois",
      headers: ["", "Glouton", "Hongrois"],
      rows: [
        ["Principe", "Meilleure paire d'abord", "Optimum global"],
        ["Exemple du cours", "Total 1,0", "Total 1,4"],
        ["Coût", "Très faible", "O(n³)"],
        ["Risque", "Sacrifie une paire difficile", "Aucun pour un coût fixé"],
      ],
    }],
    mnemonics: [
      "Kalman = « **Je prédis, je mesure, je corrige** » ; K est le **curseur** modèle ↔ capteur.",
      "**Q** = **Q**uelle folie dans le mouvement ; **R** = **R**adar pourri (bruit du capteur).",
      "MOTA **A**ccuracy = erreurs comptées ; MOTP **P**recision = boîtes bien **P**osées ; ID**F1** = qui est qui **F**idèlement.",
    ],
    flashcards: [
      { q: "Les 2 étapes du filtre de Kalman ?", a: "**Prédiction** de l'état à t depuis l'estimation à t−1, puis **mise à jour** en comparant à la mesure." },
      { q: "Que signifie K proche de 0 ?", a: "Confiance au **modèle** : on ignore presque la mesure (capteur bruité, mouvement fluide)." },
      { q: "Train : prédiction 10 m, mesure 12 m, K = 0,5 → ?", a: "10 + 0,5·(12 − 10) = **11 m**." },
      { q: "Que fait Kalman dans un tunnel ?", a: "Il **ne fait que prédire** (pas de mise à jour) et son **incertitude grandit**." },
      { q: "Rôle de F, Q, R, H ?", a: "**F** physique du mouvement ; **Q** bruit de processus ; **R** bruit du capteur ; **H** état → mesure." },
      { q: "Pourquoi le terme F·P·Fᵀ ?", a: "Pour **propager** l'incertitude de la vitesse dans celle de la position." },
      { q: "État et H d'un Kalman 2D en vidéo ?", a: "x = [x, y, vx, vy] ; H = [1 0 0 0 ; 0 1 0 0] (2 × 4)." },
      { q: "Exemple glouton vs hongrois ?", a: "Matrice [0,9 0,8 ; 0,6 0,1] : glouton T1–D1 + T2–D2 = **1,0** ; hongrois T1–D2 + T2–D1 = **1,4**." },
      { q: "Quand SORT suffit-il ?", a: "Caméra **fixe** ou peu mobile et **frame rate élevé** (les boîtes se chevauchent)." },
      { q: "MOTA vs IDF1 ?", a: "**MOTA** compte les erreurs ponctuelles (FN, FP, IDS) ; **IDF1** mesure **combien de temps** l'ID est correct." },
    ],
    quiz: [
      { q: "Capteur très bruité, mouvement très régulier : K tend vers :", options: ["0", "0,5", "1", "L'infini"], answer: 0, explain: "On fait confiance au modèle." },
      { q: "Prédiction 21 m, mesure 19 m, K = 0,5. Estimation :", options: ["19 m", "20 m", "21 m", "22 m"], answer: 1, explain: "21 + 0,5·(−2) = 20." },
      { q: "La matrice R représente :", options: ["La physique", "Le bruit du processus", "Le bruit de mesure", "Le gain"], answer: 2, explain: "Qualité du capteur." },
      { q: "Sur [0,9 0,8 ; 0,6 0,1], le hongrois obtient :", options: ["1,0", "1,4", "1,7", "0,9"], answer: 1, explain: "T1–D2 (0,8) + T2–D1 (0,6)." },
      { type: "tf", q: "Le MOTA peut être négatif.", answer: true, explain: "Si les erreurs dépassent le nombre d'objets réels." },
      { q: "MOTP mesure :", options: ["Les changements d'ID", "La précision des boîtes", "Les faux positifs", "La durée d'ID correcte"], answer: 1, explain: "IoU moyen des paires appariées." },
      { q: "DeepSORT ajoute à SORT :", options: ["Un filtre médian", "Un descripteur d'apparence", "RANSAC", "Otsu"], answer: 1, explain: "Plus la distance de Mahalanobis et la cascade." },
      { q: "Dans un tunnel, l'incertitude P :", options: ["Diminue", "Reste constante", "Augmente", "Devient nulle"], answer: 2, explain: "Prédictions sans correction." },
    ],
    written: [
      { q: "Expliquez le filtre de Kalman en l'illustrant par l'exemple du train.", answer: "Le filtre estime l'état (position, vitesse) d'un objet malgré des mesures bruitées, en deux étapes. **Prédiction** : x⁻ = F·x (physique : pos = pos + vel·Δt), P⁻ = F·P·Fᵀ + Q (l'incertitude grandit, Q = bruit de processus). **Mise à jour** : K = P⁻Hᵀ(H·P⁻·Hᵀ + R)⁻¹, x = x⁻ + K·(z − H·x⁻), P = (I − K·H)·P⁻ (R = bruit du capteur, H état → mesure). K est un **curseur** : ≈ 0 confiance au modèle, ≈ 1 confiance au capteur. **Train** (x₀ = 0 m, v = 10 m/s, K = 0,5) : t = 1 prédit 10, mesure 12 → 11 m ; t = 2 prédit 21, mesure 19 → 20 m ; estimations plus lisses que les mesures. **Tunnel** : plus de GPS, on prédit seulement (30, 40 m) et P grandit. En 2D vidéo : état [x, y, vx, vy], vitesse constante, H 2 × 4." },
      { q: "Présentez l'association de données en MOT et comparez glouton et hongrois ; citez les métriques d'évaluation.", answer: "Avec plusieurs objets, il faut relier chaque **détection** à la **prédiction Kalman** du bon track. Score : **IoU** (intersection / union) → matrice tracks × détections. Cas : même nombre, cible disparue (track sans détection), nouvelle cible (nouveau track). **Glouton** : prendre le max, valider, supprimer ligne/colonne, recommencer ; sur [0,9 0,8 ; 0,6 0,1] → T1–D1 + T2–D2 = 1,0 (T2 sacrifié). **Hongrois** (Munkres) : optimum global → T1–D2 + T2–D1 = 1,4. SORT = détecteur + Kalman + IoU + hongrois (caméra fixe, frame rate élevé) ; DeepSORT ajoute apparence + Mahalanobis + cascade ; BoT-SORT compense le mouvement caméra. Métriques : **MOTA** = 1 − Σ(FN + FP + IDS) / ΣGT (peut être négatif) ; **MOTP** = IoU moyen des matchs ; **IDSW** = nombre de changements d'ID ; **IDF1** = 2·IDTP / (2·IDTP + IDFP + IDFN), fidélité des identités dans le temps." },
    ],
  });
})();
