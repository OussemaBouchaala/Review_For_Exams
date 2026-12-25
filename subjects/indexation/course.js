/* Indexation et tatouage d'images (RT5, examen final). Source : Chap0 à Chap3 indexation, Deep CBIR, article CBIR-CNN, TP moteur de recherche, Chap1 cryptographie, Chap2 tatouage. */
(() => {
  const M = (caption, content) => ({ type: "mermaid", caption, content });
  const S = "indexation";

  StudyHub.registerSubject({
    id: S,
    term: "exam",
    hue: 45,
    lang: "fr",
    emoji: "🖼️",
    code: "RT5 · INSAT",
    title: "Indexation et Tatouage d'Images",
    description: "Bases de données multimédia, indexation textuelle vs visuelle, fossé sémantique, système CBIR (indexation hors ligne, recherche en ligne), descripteurs globaux (couleur : histogramme, moments, color layout, corrélogramme ; texture : cooccurrence, Fourier, Gabor ; forme : Freeman, EOH) et locaux (Harris, SIFT), CBIR par deep learning (CNN pré-entraînés, autoencodeurs), mesures de similarité et précision ; cryptographie (César, symétrique, RSA, hybride, hachage, signature) et tatouage (propriétés, classification, PSNR, BER, LSB, Patchwork, DCT).",
    studyPlan: [
      "Chapitre 1 : les **2 phases** (indexation hors ligne, recherche en ligne), les **2 défis** (fossé sémantique, passage à l'échelle), textuel vs visuel.",
      "Chapitre 2 : architecture **CBIR**, les **4 indices visuels**, les **3 paramètres** (espace, fonction f, distance), **global vs local**, précision et TP SIFT (couples réciproques).",
      "Chapitre 3 : sache calculer un **histogramme quantifié**, une **matrice de cooccurrence**, expliquer **HSV**, **Gabor**, **Freeman** et **EOH**.",
      "Chapitre 4 : CNN pré-entraîné comme extracteur, les **3 schémas** de réutilisation, l'**autoencodeur**, les bases (Corel/Wang, ImageNet…).",
      "Chapitre 5 : **César**, **symétrique vs asymétrique**, refais un **RSA** à la main, hybride, **hachage** et **signature**.",
      "Chapitre 6 : propriétés et **classification** du tatouage, **MSE / PSNR / BER**, **LSB**, **Patchwork**, **DCT** (c1 vs c2).",
    ],
    chapters: [],
  });

  /* ───────────────────────── Chapitre 1 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "intro",
    number: 1,
    title: "Systèmes de recherche d'images",
    short: "Recherche d'images",
    overview: "Multimédia et bases de données multimédia (BDMM), explosion des contenus, les **deux phases** d'un système de recherche, les **défis** (fossé sémantique, passage à l'échelle), **indexation textuelle vs visuelle**, types de requêtes, types de bases, applications et systèmes connus.",
    bigPicture: "Des milliards d'images sont produites chaque jour : les stocker n'est plus le problème (compression), les **retrouver** l'est. Un système de recherche **indexe** d'abord chaque image en un petit vecteur de **descripteurs** (hors ligne), puis, à chaque requête, compare la signature de la requête aux signatures de la base (en ligne).",
    bigPictureDiagram: M("Les deux phases d'un système de recherche d'images", `flowchart LR
  subgraph OFF["🌙 Indexation (hors ligne)"]
    B["🗄️ Base d'images"] --> F1["⚙️ Extraction f()"] --> IDX["🔢 Signatures Xᵢ"]
  end
  subgraph ON["⚡ Recherche (en ligne)"]
    Q["🔍 Image requête"] --> F2["⚙️ Extraction f()"] --> X0["X₀"]
  end
  IDX --> SIM["📏 Similarité d(Xᵢ, X₀)"]
  X0 --> SIM
  SIM --> R["🏆 Images les plus proches"]`),
    sections: [
      {
        title: "Multimédia et bases de données multimédia",
        simple: "**Multimédia** = intégrer sur un même support des données de **types différents** : texte, images fixes, graphes (**indépendants du temps**) et son, voix, musique, animations, vidéo (**dépendants du temps**). Une **BDMM** assure le **stockage**, l'**organisation**, l'**interrogation efficace** et la **sécurisation** de ces données.",
        diagram: M("Ce que doit gérer une BDMM", `flowchart TB
  B(("🗄️ BDMM"))
  B --> S1["💾 Stockage<br/>compression : réglé"]
  B --> S2["📡 Transmission"]
  B --> S3["🔍 Recherche d'information<br/>le vrai problème"]
  B --> S4["🔐 Sécurisation<br/>cryptographie, tatouage"]`),
        points: [
          "Chiffres du cours : **1,42 million** de photos/jour sur Flickr, **350 millions**/jour sur Facebook, **2 milliards** de vidéos/jour sur YouTube.",
          "On passe en moyenne **35 %** de son temps à chercher de l'information ; les grandes entreprises US perdent jusqu'à **2,5 milliards $** par an faute de retrouver leurs données.",
        ],
      },
      {
        title: "Pourquoi indexer ? L'exemple des 10 000 images",
        simple: "Comparer la requête pixel par pixel à toute la base est **lent**, **gourmand en mémoire** et **peu robuste** (rotation, éclairage). On représente plutôt chaque image par un **vecteur descripteur** compact.",
        diagram: M("Réduction de l'espace de recherche", `flowchart LR
  P["🧱 Pixels<br/>10 000 × 256 × 256 × 3<br/>= 196 608 000 valeurs"] -->|"indexation"| D["🔢 Descripteurs<br/>10 000 × 200"]
  QP["Requête : 256 × 256 × 3"] -->|"indexation"| QD["Requête : 1 × 200"]`),
        examTip: "Un système doit être **rapide** (réponse quasi instantanée) et **précis** (pertinence maximale, peu de faux positifs). L'indexation **structure** la base pour y arriver.",
      },
      {
        title: "Les deux défis majeurs",
        simple: "**1. Le fossé sémantique** : une image est une matrice de pixels (bas niveau) mais elle a un **sens** (haut niveau). **2. Le passage à l'échelle** : énormément de données, de grande dimension ; comment répondre **sans comparer** la requête à toute la base ?",
        analogy: "Une pomme rouge et une Ferrari ont presque le même histogramme de couleurs, mais aucun utilisateur ne les confondrait.",
        diagram: M("Défis et pistes", `flowchart LR
  FS["🧠 Fossé sémantique<br/>pixels ≠ sens"] --> P1["Descripteurs plus riches<br/>deep learning, retour de pertinence"]
  PE["📈 Passage à l'échelle<br/>volume × dimension"] --> P2["Réduction de dimension (ACP)<br/>index multidimensionnels<br/>pré-clustering"]`),
        points: [
          "Définition de Smeulders (2000) : le fossé sémantique est **l'absence de coïncidence** entre l'information extraite des données visuelles et l'interprétation qu'en fait un utilisateur dans une situation donnée.",
        ],
      },
      {
        title: "Indexation textuelle vs indexation visuelle",
        simple: "L'**indexation** construit des éléments **clés** (index) qui caractérisent le contenu. **Textuelle** : mots-clés, métadonnées, annotations, texte environnant. **Visuelle** : descripteurs extraits **automatiquement** des pixels (couleur, texture, forme, régions, mouvement).",
        table: {
          headers: ["", "Textuelle", "Visuelle (par le contenu)"],
          rows: [
            ["Source", "Mots-clés, métadonnées (date, auteur, titre), annotations, texte autour", "Couleur, texture, forme, régions, mouvement"],
            ["✅ Atouts", "Sémantique facile, outils texte existants", "Automatique, prend le contenu visuel directement"],
            ["❌ Limites", "**Subjectivité**, **ambiguïté**, dépendance au **contexte** et à la **langue**, **coût** manuel, vocabulaire limité", "**Fossé sémantique**"],
          ],
        },
        diagram: M("Niveaux de contenu d'une image", `flowchart TB
  SE["🧠 Sémantique : objets, scène"] --> FO["🔷 Forme"]
  FO --> TX["🧶 Texture"]
  TX --> CO["🎨 Couleur, brillance (pixel)"]`),
        examTip: "Exemple de **subjectivité** du cours : la même photo annotée « Charlotte et Médor pendant les vacances de Pâques », « footing femme chien pré » ou « mon programme minceur pour l'été ».",
      },
      {
        title: "Types de requêtes, de bases et applications",
        simple: "Requête **conceptuelle** (mots-clés : « images de tournesol »), **symbolique** (croquis, *sketch*), **par l'exemple** (une image requête : c'est le **CBIR**). Bases **génériques** (contenu hétérogène : Internet) ou **spécifiques** (contenu homogène : visages, empreintes).",
        diagram: M("Applications de la recherche d'images", `flowchart TB
  A(("🔍 Recherche d'images"))
  A --> SC["🔬 Scientifiques<br/>satellite, Street View, médical"]
  A --> GP["🛒 Grand public<br/>e-commerce : produit similaire"]
  A --> AR["🎨 Art, design, publicité<br/>textures textiles, archives"]
  A --> AV["📺 Audiovisuel<br/>détection de copies, annotation"]`),
        points: [
          "Systèmes pionniers : **QBIC** (IBM, 1995, premier système commercial : couleur, texture, forme, mots-clés), **IMEDIA** (INRIA), **KIWI** (INSA Lyon).",
          "Systèmes actuels : **TinEye**, **Google**, **Yandex**.",
        ],
      },
      {
        title: "Pourquoi le tatouage ?",
        simple: "La numérisation facilite la **duplication**, la **falsification** et la **redistribution illégale**. La **cryptologie** protège les données par **cryptographie** (rendre illisible) et **stéganographie** (cacher). Le **tatouage** insère une **marque** avec une **clé secrète** pour protéger les **droits d'auteur** et **authentifier l'intégrité**.",
        diagram: M("Plan du cours", `flowchart LR
  C(("📚 Cours"))
  C --> P1["Partie 1 : Indexation<br/>recherche, descripteurs, deep CBIR"]
  C --> P2["Partie 2 : Protection<br/>cryptographie, tatouage"]`),
      },
    ],
    cheatsheet: [
      { term: "BDMM", def: "Stockage, organisation, interrogation efficace et sécurisation de données multimédia." },
      { term: "Indexation", def: "Phase hors ligne : extraire des descripteurs compacts de chaque image." },
      { term: "Recherche", def: "Phase en ligne : signature de la requête, similarité, tri." },
      { term: "Fossé sémantique", def: "Écart entre pixels (bas niveau) et sens perçu (haut niveau)." },
      { term: "Passage à l'échelle", def: "Répondre sans comparer à toute la base : ACP, index, clustering." },
      { term: "Indexation textuelle", def: "Mots-clés, métadonnées : subjective, ambiguë, coûteuse." },
      { term: "Indexation visuelle", def: "Couleur, texture, forme, régions, mouvement : automatique." },
      { term: "Requêtes", def: "Conceptuelle, symbolique (croquis), par l'exemple (CBIR)." },
      { term: "QBIC", def: "IBM 1995, premier CBIR commercial." },
    ],
    flashcards: [
      { q: "Les deux phases d'un système de recherche d'images ?", a: "**Indexation hors ligne** (extraire les signatures de la base) et **recherche en ligne** (signature de la requête + similarité)." },
      { q: "Les deux défis de l'accès aux documents multimédia ?", a: "Le **fossé sémantique** et le **passage à l'échelle**." },
      { q: "Inconvénients de l'indexation textuelle ?", a: "**Subjectivité**, **ambiguïté**, dépendance au **contexte** et à la **langue**, **coût** de l'annotation manuelle, **vocabulaire limité**." },
      { q: "Les trois types de requêtes ?", a: "**Conceptuelle** (mots-clés), **symbolique** (croquis), **par l'exemple** (image requête, CBIR)." },
      { q: "Base générique vs spécifique ?", a: "Générique : contenu **hétérogène** (Internet). Spécifique : contenu **homogène** d'un domaine (visages, empreintes)." },
      { q: "Premier système CBIR commercial ?", a: "**QBIC** d'IBM (1995)." },
    ],
    quiz: [
      { q: "La phase d'indexation se fait :", options: ["En ligne", "Hors ligne", "À chaque requête", "Après le retour de pertinence"], answer: 1, explain: "On calcule une fois les signatures de toute la base." },
      { q: "Une pomme rouge et une Ferrari confondues illustrent :", options: ["Le passage à l'échelle", "Le fossé sémantique", "La compression", "Le tatouage"], answer: 1, explain: "Même couleur, sens différent." },
      { q: "Une recherche à partir d'un croquis est une requête :", options: ["Conceptuelle", "Symbolique", "Par l'exemple", "Textuelle"], answer: 1, explain: "Dessin à main levée ou modèle abstrait." },
      { type: "tf", q: "L'indexation textuelle dépend de la langue.", answer: true, explain: "Les mots-clés changent d'une langue à l'autre." },
      { q: "Pour réduire la dimension des descripteurs on peut utiliser :", options: ["L'ACP", "Le LSB", "Le RSA", "Le Patchwork"], answer: 0, explain: "Analyse en composantes principales." },
    ],
    written: [
      { q: "Décrivez le fonctionnement d'un système de recherche d'images et ses défis.", answer: "Problème : volumes énormes (Flickr, Facebook, YouTube), comparer pixel à pixel est lent, gourmand et peu robuste. Solution : **indexer**. **Phase hors ligne** : pour chaque image de la base, extraire une signature compacte Xᵢ = f(Iᵢ) (descripteurs de couleur, texture, forme… ou CNN). **Phase en ligne** : calculer X₀ = f(I₀) de la requête, mesurer d(Xᵢ, X₀), renvoyer les images les plus proches (d < ε ou top-k). Deux approches : **textuelle** (mots-clés, métadonnées : sémantique mais subjective, ambiguë, coûteuse, dépendante de la langue) et **visuelle** (automatique). Défis : **fossé sémantique** (pixels vs sens) et **passage à l'échelle** (réduire la dimension : ACP ; index multidimensionnels : Kd-tree, R-tree, hachage ; pré-clustering)." },
    ],
  });

  /* ───────────────────────── Chapitre 2 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "cbir",
    number: 2,
    title: "CBIR et descripteurs visuels",
    short: "CBIR",
    overview: "Le **CBIR**, les **indices visuels** (couleur, texture, forme, région), l'architecture, la recherche par similarité, les **paramètres** à choisir, les **contraintes** (invariance, dimension, index), **global vs local**, descripteurs spécifiques, **distances** et **précision**, et le TP moteur de recherche à base de **SIFT**.",
    bigPicture: "Le **CBIR** (*Content-Based Image Retrieval*) retrouve des images à partir de leurs **caractéristiques visuelles**, sans mots-clés. Chaque image devient une **signature** (vecteur numérique compact). Trois choix définissent un système : l'**espace** de représentation, la **fonction d'extraction f** et la **mesure de similarité**.",
    bigPictureDiagram: M("Recherche par similarité", `flowchart LR
  BASE["🗄️ Base (Iᵢ)"] --> SIG["B = { Xᵢ = f(Iᵢ) }"]
  REQ["🔍 Requête I₀"] --> X0["X₀ = f(I₀)"]
  SIG --> D["📏 d(Xᵢ, X₀)"]
  X0 --> D
  D --> R["R = { Iⱼ : d(Xⱼ, X₀) inférieure à ε }"]`),
    sections: [
      {
        title: "Les indices visuels",
        simple: "Un **descripteur visuel** est un vecteur numérique compact qui résume le contenu visuel essentiel. Principaux indices : **couleur**, **forme**, **texture**, **régions**, **mouvement** (vidéo).",
        table: {
          headers: ["Indice", "✅ Atout", "❌ Limite"],
          rows: [
            ["**Couleur**", "Invariante à la position et à l'orientation ; utile pour catégoriser", "Peu discriminante seule (pomme rouge vs Ferrari)"],
            ["**Texture**", "Décrit herbe, nuages, zèbre, tissu", "Difficile à définir (micro/macro, irrégulière)"],
            ["**Forme**", "Contours, polygones, graphes", "Extraction des contours instable, segmentation difficile, peu invariante"],
            ["**Région**", "Répartition spatiale (ciel en haut, mer en bas)", "Sensible au bruit et aux occultations"],
          ],
        },
        diagram: M("Deux familles de méthodes de texture", `flowchart LR
  T(("🧶 Texture"))
  T --> ST["📊 Statistiques<br/>textures aléatoires<br/>cooccurrences, auto-corrélation"]
  T --> FR["🌊 Fréquentielles<br/>textures régulières<br/>Fourier, Gabor, ondelettes"]`),
      },
      {
        title: "Architecture d'un système CBIR",
        simple: "**Hors ligne** : calcul des signatures de toute la base. **En ligne** : signature de la requête, similarité avec les signatures pré-calculées, tri, résultats (les meilleures images au sens de la mesure).",
        diagram: M("Architecture CBIR", `flowchart TB
  subgraph HL["Hors ligne"]
    A["Base d'images"] --> B["Extraction des descripteurs"] --> C["🗂️ Base de signatures<br/>+ index (Kd-tree, R-tree, hachage)"]
  end
  subgraph EL["En ligne"]
    Q["Requête"] --> E["Extraction"] --> F["Comparaison"]
    F --> G["Tri par distance"] --> H["Affichage"]
    H -.->|"retour de pertinence"| F
  end
  C --> F`),
        points: [
          "**Paramètres à définir** : 1) l'**espace** de représentation (couleur, texture, forme) ; 2) la **fonction f** (ex. histogramme couleur) ; 3) la **distance** (euclidienne, intersection d'histogrammes, corrélation).",
          "**Contraintes** : **invariance** (rotation, translation, échelle, point de vue, illumination, contraste, occultation, fond) et **dimension** (signature compacte, index multidimensionnels : **B-tree, Kd-tree, R-tree**, **tables de hachage**).",
        ],
      },
      {
        title: "Description globale vs locale",
        simple: "**Globale** : un **vecteur de taille fixe** pour toute l'image (statistiques sur l'image entière). **Locale** : un **ensemble** de descripteurs calculés autour de **points d'intérêt** ou de **régions**.",
        table: {
          headers: ["", "Globale", "Locale"],
          rows: [
            ["Représentation", "1 vecteur de taille fixe", "Plusieurs vecteurs par image"],
            ["✅ Atouts", "Invariances faciles, calcul **rapide**, comparaison **simple** (pas de mise en correspondance géométrique)", "**Robuste** aux transformations et occultations, description **plus précise**"],
            ["❌ Limites", "Approximative", "Chaque descripteur seul peu discriminant, plus coûteux"],
            ["Exemples", "Couleur moyenne, histogramme, GLCM", "Harris + SIFT, régions segmentées"],
          ],
        },
        diagram: M("Descripteurs spécifiques (biométrie)", `flowchart LR
  E["🖐️ Empreintes digitales"] --> E1["Binarisation, squelettisation"] --> E2["Extraction des minuties"]
  V["🙂 Visages"] --> V1["Yeux, sourcils, nez, bouche"]
  V --> V2["EigenFaces (ACP)"]`),
      },
      {
        title: "Mesures de similarité et évaluation",
        simple: "Plus la **distance** est petite, plus les images sont **similaires**. Les mesures sont **géométriques** (distances) ou **probabilistes**. On évalue par la **précision** sur une **portée** (*scope*) de k résultats.",
        table: {
          headers: ["Mesure", "Formule"],
          rows: [
            ["**Manhattan (L1)**", "D(I, Q) = Σᵢ |xᵢ,I − xᵢ,Q|"],
            ["**Euclidienne (L2)**", "D(I, Q) = √(Σᵢ (xᵢ,I − xᵢ,Q)²)"],
            ["**Intersection d'histogrammes**", "Σᵢ min(H₁(i), H₂(i)) (similarité)"],
            ["**Précision**", "images pertinentes retrouvées / images retrouvées (ex. 13/20 = 0,65)"],
            ["**Rappel**", "images pertinentes retrouvées / images pertinentes de la base"],
          ],
        },
        examTip: "Plus la **portée** (nombre de résultats renvoyés) est grande, plus on retrouve de pertinents, mais la **précision baisse** en général.",
      },
      {
        title: "TP : moteur de recherche avec descripteurs locaux (SIFT)",
        simple: "Pour chaque image : points d'intérêt (**Harris** ou SIFT), descripteur **SIFT** (128 valeurs) par point. Similarité entre deux images = **nombre de couples réciproques** de SIFT.",
        diagram: M("Similarité par couples réciproques", `flowchart TB
  A["Distances L2 entre SIFT de A (4) et de B (5)<br/>matrice 4 × 5"] --> B1["A → B : plus proche pour chaque Aᵢ<br/>A1→B2, A2→B3, A3→B2, A4→B5"]
  A --> B2["B → A : plus proche pour chaque Bⱼ<br/>B1→A2, B2→A1, B3→A3, B4→A3, B5→A4"]
  B1 --> C["Garder les couples réciproques<br/>A1↔B2, A4↔B5"]
  B2 --> C
  C --> S["Similarité S(A, B) = 2"]`),
        points: [
          "Matrice **S** de taille N × N **symétrique**, normalisée : **Pᵢⱼ = Sᵢⱼ / min(Sᵢᵢ, Sⱼⱼ)** pour avoir Pᵢᵢ = 1.",
          "Travailler avec des SIFT **normalisés**.",
          "Étude de robustesse : augmenter la base (rotation, translation, zoom, contraste) et comparer **invariants différentiels** et **SIFT**.",
        ],
      },
    ],
    cheatsheet: [
      { term: "CBIR", def: "Recherche d'images par leurs caractéristiques visuelles, sans mots-clés." },
      { term: "Descripteur", def: "Vecteur numérique compact du contenu visuel (signature)." },
      { term: "Indices", def: "Couleur, texture, forme, région, mouvement." },
      { term: "3 paramètres", def: "Espace de représentation, fonction f, distance." },
      { term: "Index", def: "B-tree, Kd-tree, R-tree, tables de hachage." },
      { term: "Global", def: "1 vecteur fixe, rapide, simple à comparer." },
      { term: "Local", def: "Plusieurs vecteurs autour de points d'intérêt, robuste." },
      { term: "L1 / L2", def: "Σ|x − y| / √Σ(x − y)²." },
      { term: "Précision", def: "Pertinents retrouvés / retrouvés." },
      { term: "TP SIFT", def: "Similarité = nombre de couples réciproques ; Pᵢⱼ = Sᵢⱼ / min(Sᵢᵢ, Sⱼⱼ)." },
    ],
    mnemonics: [
      "CBIR en 3 choix : « **Où** (espace), **Comment** (f), **Combien** (distance) ».",
      "**G**lobal = **G**ros résumé unique ; **L**ocal = **L**ots de petits détails.",
    ],
    flashcards: [
      { q: "Définition du CBIR ?", a: "Retrouver automatiquement des images dans une base à partir de leurs **caractéristiques visuelles**, sans mots-clés." },
      { q: "Les 3 paramètres d'un système CBIR ?", a: "L'**espace de représentation**, la **fonction d'extraction f** et la **mesure de similarité**." },
      { q: "Pourquoi la couleur seule ne suffit pas ?", a: "Elle est **peu discriminante** : une pomme rouge et une Ferrari ont des couleurs proches." },
      { q: "Avantages de la description globale ?", a: "Invariances faciles, **calcul rapide**, **comparaison simple** (un vecteur, pas de mise en correspondance géométrique)." },
      { q: "Avantages de la description locale ?", a: "Plus **robuste** aux transformations et occultations, description **plus précise**." },
      { q: "Index multidimensionnels cités ?", a: "**B-tree, Kd-tree, R-tree**, **tables de hachage**." },
      { q: "Comment le TP mesure-t-il la similarité de deux images ?", a: "Le **nombre de couples de SIFT réciproques** (plus proche voisin dans les deux sens)." },
      { q: "Normalisation de la matrice S ?", a: "**Pᵢⱼ = Sᵢⱼ / min(Sᵢᵢ, Sⱼⱼ)** pour que Pᵢᵢ = 1." },
    ],
    quiz: [
      { q: "Un descripteur SIFT est un vecteur de taille :", options: ["64", "128", "256", "200"], answer: 1, explain: "128 = 4 × 4 cellules × 8 orientations." },
      { q: "La description globale représente l'image par :", options: ["Un ensemble de vecteurs", "Un vecteur de taille fixe", "Une liste de points", "Un graphe"], answer: 1, explain: "Statistiques sur l'image entière." },
      { q: "20 images retrouvées dont 13 pertinentes : précision =", options: ["0,13", "0,65", "1,53", "0,35"], answer: 1, explain: "13 / 20." },
      { type: "tf", q: "La forme est un indice facile à extraire de façon stable.", answer: false, explain: "L'extraction des contours est souvent instable." },
      { q: "Lequel est un index multidimensionnel ?", options: ["R-tree", "LSB", "RSA", "DCT"], answer: 0, explain: "Avec B-tree, Kd-tree et hachage." },
      { q: "Les textures régulières se décrivent plutôt par :", options: ["Cooccurrences", "Méthodes fréquentielles", "Moments de couleur", "Minuties"], answer: 1, explain: "Fourier, Gabor, ondelettes." },
    ],
    written: [
      { q: "Comparez les descriptions globale et locale d'une image et donnez un exemple de chacune.", answer: "**Globale** : un vecteur de taille fixe calculé sur toute l'image (histogramme couleur, moments, GLCM, Gabor). Avantages : invariances faciles, calcul rapide, comparaison simple sans mise en correspondance géométrique. Limite : description approximative, sensible aux occultations et au fond. **Locale** : ensemble de descripteurs calculés autour de points d'intérêt ou de régions (Harris + SIFT 128-D). Avantages : robustesse aux transformations (rotation, échelle, point de vue), aux occultations, description plus précise ; limite : chaque descripteur est peu discriminant seul et l'appariement coûte plus (ex. TP : couples réciproques entre SIFT, similarité = nombre de couples, matrice normalisée Pᵢⱼ = Sᵢⱼ / min(Sᵢᵢ, Sⱼⱼ))." },
    ],
  });

  /* ───────────────────────── Chapitre 3 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "globaux",
    number: 3,
    title: "Descripteurs globaux : couleur, texture, forme",
    short: "Descripteurs globaux",
    overview: "**Couleur** : espaces RGB, HSV, CIE Lab, moments, histogramme et quantification, histogrammes pondérés, *color layout* (DCT), corrélogramme. **Texture** : matrice de cooccurrence (contraste, homogénéité, énergie, entropie), Fourier, Gabor. **Forme** : attributs de région, codage de Freeman, EOH.",
    bigPicture: "Un descripteur global résume l'image entière en un vecteur de taille fixe. On le construit à partir de **trois familles d'indices** : la **couleur** (la plus utilisée), la **texture** (répétition d'un motif) et la **forme** (régions et contours), chacune avec ses descripteurs typiques.",
    bigPictureDiagram: M("Les descripteurs globaux du cours", `flowchart TB
  G(("🌍 Descripteurs globaux"))
  G --> C["🎨 Couleur"]
  G --> T["🧶 Texture"]
  G --> F["🔷 Forme"]
  C --> C1["Moments · Histogramme<br/>Color layout · Corrélogramme"]
  T --> T1["Cooccurrence (GLCM)<br/>Fourier · Gabor"]
  F --> F1["Surface, compacité<br/>Freeman · EOH"]`),
    sections: [
      {
        title: "Choisir un espace de couleur",
        simple: "Hypothèse : deux images aux couleurs proches ont souvent un contenu proche (coucher de soleil : orange, jaune). Il faut un espace où deux couleurs **proches en distance** le sont aussi **pour l'œil**.",
        table: {
          headers: ["Espace", "Caractéristiques"],
          rows: [
            ["**RGB**", "Additif, simple, très utilisé ; composantes **dépendantes** ; **sensible à l'illumination**"],
            ["**HSV**", "Teinte (couleur du T-shirt), Saturation (neuf ou délavé), Valeur (soleil ou ombre) ; sépare **intensité** et **couleur** ; le plus **intuitif et efficace** pour le CBIR"],
            ["**CIE Lab**", "L luminance 0–100 %, a (vert → rouge), b (bleu → jaune) de −120 à +120 ; **perceptuellement uniforme** : la distance euclidienne suit la perception"],
          ],
        },
        diagram: M("HSV en image", `flowchart LR
  H["🎨 H : teinte<br/>mauve ou orange ?"] --- S["💧 S : saturation<br/>neuf ou délavé ?"] --- V["☀️ V : valeur<br/>au soleil ou à l'ombre ?"]`),
      },
      {
        title: "Moments de couleur",
        simple: "Pour chaque canal : **moyenne** (ordre 1), **variance / écart-type** (ordre 2), **asymétrie** (*skewness*, ordre 3). Compact : quelques nombres par canal.",
        diagram: M("Usage des moments de couleur", `flowchart LR
  A["Moyenne RGB<br/>3 valeurs"] --> B["✅ Rapide, compact"]
  A --> C["❌ Imprécis : image violette<br/>= image rouge-bleu"]
  B --> D["🧹 Filtre : exclure vite les images<br/>de moyenne trop différente"]`),
        examTip: "Exemple : pour chercher des images **surtout jaunes**, on exclut d'abord toutes celles dont la moyenne est rouge, bleue ou verte, puis on applique un descripteur plus fin.",
      },
      {
        title: "Histogramme couleur et quantification",
        simple: "h(c) = **nombre de pixels** de valeur c. En couleur, il y a **256³** cases possibles : trop. On **quantifie** : chaque canal en n intervalles, par exemple n = 8 → **8³ = 512** cases (ou 6 × 6 × 6 = 216 couleurs).",
        diagram: M("Construire un histogramme quantifié", `flowchart LR
  I["🖼️ Image 24 bits"] --> E["Choisir l'espace<br/>RGB, HSV…"]
  E --> Q["Quantifier en n classes<br/>c1 … cn"]
  Q --> H["Compter : H = (h_c1, …, h_cn)<br/>normaliser par le nombre de pixels"]`),
        table: {
          headers: ["✅ Avantages", "❌ Limites"],
          rows: [
            ["Calcul **facile et rapide**", "Contenus différents → histogrammes **similaires**"],
            ["Invariant à translation, rotation, échelle, point de vue", "**Pas d'information spatiale**"],
            ["Représente bien le contenu en général", "Pas invariant à l'**illumination** (en RGB)"],
            ["Nombreuses mesures de similarité possibles", "**Grande dimension** sans quantification"],
          ],
        },
      },
      {
        title: "Ajouter de l'information spatiale",
        simple: "Trois améliorations pour corriger l'absence d'information spatiale de l'histogramme.",
        diagram: M("Trois améliorations", `flowchart TB
  P["⚖️ Histogramme pondéré<br/>poids w(i, j) selon les contours<br/>régions uniformes ou contours"]
  L["🧱 Color layout<br/>YCrCb en 8 × 8 = 64 blocs<br/>couleur moyenne → DCT → zigzag"]
  C["🔗 Corrélogramme<br/>probabilité de trouver la couleur cj<br/>à distance k d'un pixel ci"]`),
        points: [
          "**Color Layout** (MPEG-7) : 1) partitionner chaque composante YCrCb en 64 blocs ; 2) couleur dominante ou moyenne par bloc ; 3) **DCT** ; 4) parcours **zigzag** depuis les basses fréquences → descripteur (DY, DCr, DCb).",
          "**Corrélogramme** : compare les couleurs **et la distance** entre elles ; plus robuste aux changements de **contraste** et de **brillance**.",
        ],
      },
      {
        title: "Texture : matrice de cooccurrence (GLCM)",
        simple: "La **texture** est la répétition spatiale d'un motif. **Macro-textures** (régulières : mur, tissu, grille) ; **micro-textures** (irrégulières : sable, herbe, nuages). La **GLCM** P(i, j) compte combien de fois un pixel de niveau **i** a un voisin de niveau **j** à une **distance d** dans une **direction θ** (0°, 45°, 90°, 135°).",
        diagram: M("Construire une GLCM (d = 1, θ = 0°)", `flowchart LR
  I["Image en Ng niveaux"] --> R["Réduire à 8, 16 ou 32 niveaux<br/>256 × 256 = 65 536 cases sinon"]
  R --> P["Parcourir chaque couple<br/>(pixel, voisin à droite)"]
  P --> M["P(i, j) += 1"]
  M --> F["Caractéristiques d'Haralick"]`),
        table: {
          headers: ["Caractéristique", "Ce qu'elle mesure"],
          rows: [
            ["**Contraste**", "Variation locale : texture **rugueuse** vs lisse"],
            ["**Homogénéité**", "Élevée pour les textures **uniformes**"],
            ["**Énergie**", "**Régularité** de la texture"],
            ["**Entropie**", "**Désordre**"],
          ],
        },
        examTip: "Lecture d'une GLCM : « P(1, 4) = 2 » signifie qu'on trouve **deux fois** un pixel de valeur 1 dont le voisin à distance 1 dans la direction 0° vaut 4.",
      },
      {
        title: "Texture : approche spectrale (Fourier, Gabor)",
        simple: "**Fourier** : une texture **grossière** concentre son énergie aux **basses** fréquences, une texture **fine** aux **hautes** fréquences ; les textures régulières donnent des **pics**. Limite : mal adaptée aux signaux à fortes **discontinuités**. **Gabor** = **sinusoïde orientée × gaussienne** : analyse fréquentielle **et** localisation spatiale.",
        diagram: M("Descripteur de Gabor", `flowchart LR
  I["🖼️ Image"] --> B["🎛️ Banque de filtres<br/>ex. 5 fréquences × 8 orientations"]
  B --> R["40 réponses filtrées"]
  R --> E["Énergie moyenne + variance<br/>de chaque réponse"]
  E --> V["Vecteur = concaténation"]`),
        points: [
          "Paramètres de Gabor : **θ** (orientation), **f** (fréquence), **σx, σy** (écarts-types de la gaussienne).",
          "Pertinent car les cellules du **cortex visuel** se modélisent par des fonctions de Gabor.",
        ],
      },
      {
        title: "Descripteurs de forme",
        simple: "Il faut d'abord **segmenter** l'image ou **détecter les contours**. Méthodes **région** (intérieur de l'objet) ou **contour** (frontière).",
        diagram: M("Familles de descripteurs de forme", `flowchart TB
  F(("🔷 Forme"))
  F --> R["Région"]
  F --> C["Contour"]
  R --> R1["Globales : surface, compacité,<br/>moments géométriques"]
  R --> R2["Structurelles : enveloppe convexe,<br/>axe médian"]
  C --> C1["Codage de Freeman (chaîne)"]
  C --> C2["Polygones, B-splines"]
  C --> C3["Descripteurs de Fourier"]`),
        points: [
          "Caractéristiques **internes** (surface…) et **externes** (périmètre, circularité, rectangularité).",
          "**EOH** (*Edge Orientation Histogram*) : 1) diviser l'image en **16 blocs** ; 2) gradients Gx, Gy par bloc ; 3) orientation parmi **0°, 45°, 90°, 135°** ; 4) histogramme des orientations. Introduit pour les **piétons**, **robuste à l'illumination**.",
        ],
      },
    ],
    cheatsheet: [
      { term: "RGB", def: "Additif, simple, sensible à l'illumination." },
      { term: "HSV", def: "Teinte, saturation, valeur : le plus efficace pour le CBIR." },
      { term: "CIE Lab", def: "Perceptuellement uniforme : L luminance, a vert→rouge, b bleu→jaune." },
      { term: "Moments", def: "Moyenne, variance, asymétrie par canal ; filtre rapide." },
      { term: "Histogramme", def: "h(c) = nombre de pixels de couleur c ; quantifier 256³ → n³." },
      { term: "Color layout", def: "YCrCb, 8 × 8 blocs, moyenne, DCT, zigzag." },
      { term: "Corrélogramme", def: "Couleurs + distance entre elles ; robuste au contraste." },
      { term: "GLCM", def: "P(i, j) pour une distance d et un angle θ ; réduire les niveaux." },
      { term: "Haralick", def: "Contraste, homogénéité, énergie, entropie." },
      { term: "Gabor", def: "Sinusoïde orientée × gaussienne ; banque multi-échelles." },
      { term: "Freeman", def: "Codage du contour en chaîne de directions." },
      { term: "EOH", def: "16 blocs, gradient, 4 orientations, histogramme." },
    ],
    compare: [{
      title: "Choisir un descripteur couleur",
      headers: ["Descripteur", "Taille", "Info spatiale", "Usage"],
      rows: [
        ["Moments", "Très petite", "Non", "Filtre rapide"],
        ["Histogramme quantifié", "n³", "Non", "Base du CBIR couleur"],
        ["Histogramme pondéré", "n³", "Partielle (contours)", "Distinguer uniforme / contours"],
        ["Color layout", "Petite (coefficients DCT)", "Oui (blocs)", "Disposition des couleurs"],
        ["Corrélogramme", "Plus grande", "Oui (distances)", "Robuste au contraste"],
      ],
    }],
    mnemonics: [
      "HSV = « **H**abit (couleur), **S**ale ou neuf (saturation), **V**u au soleil (valeur) ».",
      "Haralick « **CHEE** » : **C**ontraste, **H**omogénéité, **É**nergie, **E**ntropie.",
      "Gabor = **G**aussienne × onde : **G**arde la position **et** la fréquence.",
    ],
    flashcards: [
      { q: "Pourquoi HSV plutôt que RGB pour le CBIR ?", a: "Il **sépare l'intensité** (V) de la **couleur** (H, S), plus **perceptuel** et moins sensible à l'illumination." },
      { q: "Qu'a de particulier l'espace CIE Lab ?", a: "Il est **perceptuellement uniforme** : la distance euclidienne correspond à la différence perçue." },
      { q: "Limite de la couleur moyenne ?", a: "Imprécise : une image violette et une image rouge-bleu ont la même moyenne ; sert surtout de **filtre**." },
      { q: "Taille d'un histogramme RGB quantifié en 8 niveaux par canal ?", a: "**8³ = 512** cases (au lieu de 256³)." },
      { q: "4 limites de l'histogramme couleur ?", a: "Contenus différents → histogrammes similaires, **pas d'info spatiale**, pas invariant à l'**illumination** en RGB, **grande dimension**." },
      { q: "Étapes du Color Layout ?", a: "YCrCb en **64 blocs**, couleur moyenne/dominante par bloc, **DCT**, parcours **zigzag**." },
      { q: "Paramètres de la GLCM ?", a: "La **distance d** (1 ou 2 px) et l'**angle θ** (0°, 45°, 90°, 135°)." },
      { q: "Pourquoi réduire les niveaux de gris avant la GLCM ?", a: "256 × 256 = **65 536** cases par direction : trop lourd et **sensible au bruit** ; on passe à 8, 16 ou 32 niveaux." },
      { q: "Qu'est-ce qu'un filtre de Gabor ?", a: "Le produit d'une **sinusoïde orientée** et d'une **gaussienne** : analyse fréquentielle + localisation spatiale." },
      { q: "Étapes de l'EOH ?", a: "**16 blocs**, gradients Gx/Gy, orientation parmi **4 angles**, **histogramme** des orientations." },
    ],
    quiz: [
      { q: "L'espace où la distance euclidienne suit la perception humaine :", options: ["RGB", "HSV", "CIE Lab", "YCrCb"], answer: 2, explain: "Perceptuellement uniforme." },
      { q: "Une texture fine concentre son énergie spectrale :", options: ["Aux basses fréquences", "Aux hautes fréquences", "À la fréquence nulle", "Nulle part"], answer: 1, explain: "Les grossières vont aux basses." },
      { q: "L'entropie de la GLCM mesure :", options: ["La régularité", "Le désordre", "Le contraste", "L'uniformité"], answer: 1, explain: "Plus c'est désordonné, plus elle est grande." },
      { type: "tf", q: "L'histogramme couleur code la répartition spatiale des couleurs.", answer: false, explain: "C'est sa grande limite." },
      { q: "Le codage de Freeman décrit :", options: ["Une texture", "Un contour", "Une couleur", "Un histogramme"], answer: 1, explain: "Chaîne de directions le long du contour." },
      { q: "Le Color Layout utilise :", options: ["La DCT sur 64 blocs", "Gabor", "La GLCM", "SIFT"], answer: 0, explain: "Puis un parcours zigzag." },
      { q: "L'EOH a d'abord servi à reconnaître :", options: ["Des visages", "Des piétons", "Des empreintes", "Des textures"], answer: 1, explain: "Robuste à l'illumination." },
    ],
    written: [
      { q: "Présentez les descripteurs de couleur et leurs limites.", answer: "**Espace** : RGB (simple, dépendant, sensible à l'illumination), HSV (teinte, saturation, valeur : sépare intensité et couleur, le plus efficace en CBIR), Lab (perceptuellement uniforme). **Moments** : moyenne, variance, asymétrie par canal : compacts et rapides, imprécis (violet = rouge + bleu), servent de filtre. **Histogramme** h(c) : rapide, invariant aux transformations géométriques, mais 256³ cases → **quantification** (8³ = 512, 6³ = 216) ; limites : pas d'information spatiale, contenus différents → histogrammes proches, non invariant à l'illumination en RGB. Améliorations : **histogramme pondéré** (poids selon les contours), **Color Layout** (64 blocs YCrCb, moyenne, DCT, zigzag), **corrélogramme** (corrélation couleur/distance, robuste au contraste)." },
      { q: "Expliquez la matrice de cooccurrence et le filtre de Gabor pour décrire la texture.", answer: "**GLCM** (méthode statistique, textures aléatoires) : P(i, j) = nombre de couples de pixels de niveaux i et j séparés par la distance d dans la direction θ ∈ {0°, 45°, 90°, 135°}. Taille Ng × Ng → réduire à 8/16/32 niveaux (65 536 cases pour 8 bits, sensible au bruit). On en tire les caractéristiques d'Haralick : contraste (rugosité), homogénéité (uniformité), énergie (régularité), entropie (désordre). **Gabor** (méthode fréquentielle, textures régulières) : sinusoïde orientée × gaussienne (θ, f, σx, σy) ; banque de filtres (ex. 5 fréquences × 8 orientations) convoluée avec l'image ; pour chaque réponse, énergie moyenne et variance ; vecteur = concaténation. Proche du système visuel humain ; Fourier seul est limité aux signaux (quasi) périodiques." },
    ],
  });

  /* ───────────────────────── Chapitre 4 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "deep",
    number: 4,
    title: "CBIR par apprentissage profond",
    short: "Deep CBIR",
    overview: "Pourquoi le deep learning réduit le fossé sémantique, les **CNN pré-entraînés** (VGG, ResNet, Inception…) comme extracteurs de caractéristiques, l'**apprentissage par transfert**, les **3 schémas** de réutilisation, les **autoencodeurs** (vecteur latent), les **bases** (ImageNet, Caltech256, Oxford, Paris 6K, Corel/Wang) et les résultats de l'article CBIR-CNN (InceptionResNetV2, pré-clustering).",
    bigPicture: "Les descripteurs classiques sont **bas niveau** (couleur, texture). Un **CNN** apprend **de bout en bout** une hiérarchie : bords → textures → parties d'objets → concepts. En prenant les **activations** d'un CNN entraîné sur ImageNet comme signature, on obtient des descripteurs **haut niveau** qui réduisent le **fossé sémantique**.",
    bigPictureDiagram: M("CBIR avec un CNN pré-entraîné", `flowchart LR
  I["🖼️ Image"] --> C["🧱 Convolution + pooling<br/>bords → textures → parties"]
  C --> FC["🔗 Couches fully connected<br/>FC1, FC2, FC3"]
  FC --> V["🔢 Vecteur de caractéristiques"]
  V --> D["📏 Distance L1 / L2"]
  D --> R["🏆 Images similaires"]`),
    sections: [
      {
        title: "Ce qu'apporte le deep learning",
        simple: "Apprentissage **automatique** de caractéristiques **discriminantes**, extraction **hiérarchique** (bas → haut niveau), **invariance** aux translations et aux changements géométriques et photométriques, et **généralisation** à de nouvelles bases par **transfert**.",
        diagram: M("Hiérarchie des activations d'un CNN", `flowchart LR
  L1["🔹 Premières couches<br/>détecteurs de bords<br/>gardent presque tout"] --> L2["🔷 Couches moyennes<br/>textures, motifs"]
  L2 --> L3["🟦 Couches profondes<br/>« nageoire », « œil »<br/>abstraites, creuses"]
  L3 --> CL["🏷️ Information de classe"]`),
        points: [
          "Plus on monte, plus les activations sont **abstraites**, **creuses** (*sparse*) et liées à la **classe**.",
          "Les trois questions du cours : le DL apprend-il de bonnes représentations ? que gagne-t-on par rapport au classique ? comment **adapter** un modèle pré-entraîné ?",
        ],
      },
      {
        title: "Deux types de réseaux pour le CBIR",
        simple: "**CNN pré-entraînés** (sur ImageNet : VGG, ResNet, Inception, EfficientNet) : on extrait les activations comme descripteurs. **Autoencodeurs** : apprennent sans supervision à **encoder** l'image en un **vecteur latent** compact puis à la **reconstruire** ; l'encodage sert de signature.",
        diagram: M("Autoencodeur pour le CBIR", `flowchart LR
  X["🖼️ Image"] --> E["🔽 Encodeur"]
  E --> Z["🔢 Vecteur latent z<br/>compact"]
  Z --> DEC["🔼 Décodeur"]
  DEC --> XR["🖼️ Reconstruction"]
  Z -.->|"signature"| S["📏 Comparer à la base<br/>trier, afficher"]`),
        examTip: "**Variables latentes** : non observées directement, déduites par un modèle à partir des variables observées. L'autoencodeur fait de la **réduction de dimension non supervisée**.",
      },
      {
        title: "Les 3 schémas de réutilisation d'un modèle pré-entraîné",
        simple: "Architecture en 2 étapes : **pré-entraîner** sur une grande collection, puis **réutiliser** le modèle pour extraire des caractéristiques sur un **nouveau domaine**. Trois façons de le réutiliser.",
        diagram: M("Schémas I, II, III", `flowchart TB
  P["🧠 CNN pré-entraîné (ImageNet)"]
  P --> S1["Schéma I : représentation directe<br/>activations FC1, FC2, FC3<br/>si la base ressemble à ImageNet"]
  P --> S2["Schéma II : apprentissage de similarité<br/>apprendre une métrique sur les paires<br/>ex. OASIS"]
  P --> S3["Schéma III : réentraînement<br/>fine-tuning sur la nouvelle base<br/>initialisé avec les poids ImageNet"]`),
      },
      {
        title: "Bases d'images de référence",
        simple: "Les bases utilisées pour entraîner ou évaluer un CBIR.",
        table: {
          headers: ["Base", "Contenu"],
          rows: [
            ["**ImageNet**", "Plus de **15 millions** d'images, ~**22 000** catégories, étiquetées via Mechanical Turk"],
            ["**Caltech256**", "**30 607** images, **257** catégories (Google, PicSearch)"],
            ["**Oxford**", "**5 063** images Flickr (monuments d'Oxford)"],
            ["**Paris 6K**", "**6 412** images Flickr de monuments de Paris"],
            ["**Corel-1000 (Wang)**", "**1 000** images, **10 classes** × 100 : Africa, Beach, Buildings, Buses, Dinosaurs, Elephants, Flowers, Horses, Mountains, Food"],
          ],
        },
      },
      {
        title: "Article « CBIR using features derived by deep learning »",
        simple: "Les auteurs comparent plusieurs CNN pré-entraînés (InceptionResNetV2, InceptionV3, MobileNetV2, NasNet Large, ResNet50, VGG19, Xception) comme extracteurs, avec les distances **L1** et **L2**, évalués par la **précision moyenne** sur une portée de **20**.",
        diagram: M("Méthode et résultats", `flowchart TB
  A["CNN pré-entraînés sur ImageNet"] --> B["🏆 InceptionResNetV2<br/>96,1 % de précision moyenne sur Corel"]
  B --> C["DB2000 : 97 % en moyenne<br/>avion 99,98 %, feuille 91,1 %"]
  B --> D["⏱️ Pré-clustering de la base<br/>k-means sur les caractéristiques<br/>chercher dans le cluster le plus proche"]
  D --> E["Résultats comparables,<br/>temps de recherche bien plus court"]`),
        points: [
          "Exemple de précision : une requête « African People » qui ramène **13 pertinentes sur 20** → **0,65**.",
          "Atout : extraire des caractéristiques **haut niveau** sans réentraîner sur la base cible.",
          "Historique cité : **QBIC** (IBM 1995), matrices de cooccurrence couleur (CCM), MPEG-7, sac de mots visuels (**BoVW**), SIFT, BRISK…",
        ],
      },
    ],
    cheatsheet: [
      { term: "Deep CBIR", def: "Activations d'un CNN comme signature haut niveau." },
      { term: "Transfert", def: "Réutiliser les poids d'un modèle entraîné sur une grande base (ImageNet)." },
      { term: "Schéma I", def: "Activations FC directes (base proche d'ImageNet)." },
      { term: "Schéma II", def: "Apprentissage d'une métrique de similarité (OASIS)." },
      { term: "Schéma III", def: "Réentraîner (fine-tuning) sur la nouvelle base." },
      { term: "Autoencodeur", def: "Encodeur → vecteur latent → décodeur ; non supervisé." },
      { term: "Corel / Wang", def: "1 000 images, 10 classes de 100." },
      { term: "Meilleur modèle (article)", def: "InceptionResNetV2, 96,1 % sur Corel." },
      { term: "Pré-clustering", def: "Grouper la base pour chercher dans un seul cluster." },
    ],
    mnemonics: [
      "Les 3 schémas : « **Prendre** (direct), **Pondérer** (métrique), **Perfectionner** (réentraîner) ».",
    ],
    flashcards: [
      { q: "Pourquoi un CNN réduit-il le fossé sémantique ?", a: "Il apprend une **hiérarchie** de caractéristiques jusqu'à des concepts **haut niveau** liés à la classe." },
      { q: "Que contiennent les premières couches d'un CNN ?", a: "Des **détecteurs de bords** ; elles gardent presque toute l'information de l'image." },
      { q: "Les 3 schémas de réutilisation ?", a: "**I** représentation directe (FC1–FC3), **II** apprentissage de similarité (OASIS), **III** réentraînement (fine-tuning)." },
      { q: "Rôle de l'autoencodeur en CBIR ?", a: "L'**encodeur** produit un **vecteur latent** compact qui sert de signature ; apprentissage **non supervisé**." },
      { q: "Composition de Corel-1000 (Wang) ?", a: "**1 000** images en **10 classes** de 100." },
      { q: "Meilleur réseau dans l'article CBIR-CNN ?", a: "**InceptionResNetV2** (≈ 96,1 % de précision moyenne sur Corel, portée 20)." },
      { q: "À quoi sert le pré-clustering ?", a: "Réduire le **temps de recherche** en ne comparant la requête qu'aux images du **cluster le plus proche**." },
    ],
    quiz: [
      { q: "Le schéma III consiste à :", options: ["Utiliser FC1 directement", "Apprendre une métrique", "Réentraîner le réseau sur la nouvelle base", "Utiliser un autoencodeur"], answer: 2, explain: "Fine-tuning initialisé avec ImageNet." },
      { q: "OASIS est :", options: ["Un CNN", "Un algorithme d'apprentissage de similarité", "Une base d'images", "Un tatouage"], answer: 1, explain: "Online Algorithm for Scalable Image Similarity." },
      { type: "tf", q: "L'autoencodeur nécessite des images étiquetées.", answer: false, explain: "Il est non supervisé : il apprend à reconstruire." },
      { q: "Caltech256 contient environ :", options: ["1 000 images", "30 600 images", "15 millions d'images", "5 000 images"], answer: 1, explain: "30 607 images, 257 catégories." },
      { q: "Plus on monte dans un CNN, les activations deviennent :", options: ["Plus visuelles", "Plus abstraites et creuses", "Plus denses", "Identiques à l'image"], answer: 1, explain: "Liées à la classe." },
    ],
    written: [
      { q: "Comment utiliser un CNN pré-entraîné pour un système CBIR ? Présentez les trois schémas.", answer: "On prend un CNN (VGG, ResNet, Inception…) entraîné sur ImageNet ; ses couches convolution/pooling apprennent une hiérarchie (bords → textures → parties), ses couches FC des représentations proches de la classe. **Étape 1** : pré-entraînement sur une grande base. **Étape 2** : réutilisation pour extraire des signatures dans un nouveau domaine, comparées par L1/L2, évaluées par la précision. **Schéma I** : représentation directe (activations FC1/FC2/FC3) quand la base ressemble à ImageNet. **Schéma II** : apprendre une métrique de similarité sur des paires (OASIS) au-dessus des caractéristiques. **Schéma III** : réentraîner le réseau sur la nouvelle base en partant des poids ImageNet. Alternative non supervisée : **autoencodeur** (vecteur latent comme signature). Exemple : InceptionResNetV2 ≈ 96 % de précision sur Corel ; pré-clustering pour accélérer." },
    ],
  });

  /* ───────────────────────── Chapitre 5 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "crypto",
    number: 5,
    title: "Protection des données : cryptographie",
    short: "Cryptographie",
    overview: "Services de sécurité (confidentialité, authentification, intégrité, droits d'auteur, non-répudiation), cryptographie vs stéganographie vs tatouage, substitution et transposition, **principe de Kerckhoffs**, **César** et sa cryptanalyse, chiffrement **symétrique**, **asymétrique (RSA)**, **hybride**, **fonctions de hachage** et **signature numérique**.",
    bigPicture: "Alice veut écrire à Bob, mais Oscar **écoute** ou **modifie** les messages. La **cryptographie** rend le message **illisible** (confidentialité) et, avec le hachage et la signature, garantit **intégrité**, **authentification** et **non-répudiation**. Pour **cacher l'existence** même du message, on utilise la **stéganographie** ; pour **marquer** un média, le **tatouage**.",
    bigPictureDiagram: M("Chiffrer et déchiffrer", `flowchart LR
  A["👩 Alice<br/>message clair M"] -->|"C = E_ke(M)"| CH["🔒 Message chiffré C"]
  CH -->|"canal non sûr"| B["👨 Bob<br/>M = D_kd(C)"]
  O["🕵️ Oscar"] -.->|"écoute / modifie"| CH`),
    sections: [
      {
        title: "Services de sécurité et familles de protection",
        simple: "**Confidentialité** (seuls les autorisés lisent), **authentification** (vérifier l'expéditeur), **intégrité** (contenu non modifié), **protection des droits d'auteur**, **non-répudiation** (on ne peut pas nier avoir envoyé un message).",
        diagram: M("Cryptologie et dissimulation", `flowchart TB
  CL(("🔐 Cryptologie"))
  CL --> CG["Cryptographie<br/>rendre illisible"]
  CL --> CA["Cryptanalyse<br/>casser les codes"]
  D(("🫥 Dissimulation"))
  D --> ST["Stéganographie<br/>cacher un message sans rapport<br/>dans un support anodin"]
  D --> TA["Tatouage<br/>marque liée au média,<br/>souvent imperceptible"]`),
        points: [
          "Applications : militaire, banque (cartes), Internet, téléphonie mobile, TV payante, signature électronique, vote électronique.",
          "Stéganographie antique : message **tatoué sur le crâne rasé** d'un esclave, attendre que les cheveux repoussent ; **encres sympathiques**.",
        ],
      },
      {
        title: "Substitution, transposition et Kerckhoffs",
        simple: "**Substitution** : remplacer les éléments par d'autres (A → B…). **Transposition** : changer leur **ordre** (caractères, pixels). Le chiffrement moderne **combine** les deux avec une **clé secrète**.",
        examTip: "**Principe de Kerckhoffs** : la sécurité repose **uniquement sur la clé secrète**, pas sur le secret de l'algorithme.",
        diagram: M("Chiffre de César (décalage de 3)", `flowchart LR
  P["CRYPTOGRAPHIE"] -->|"+3 lettres"| C["FUBSWRJUDSKLH"]
  C --> W["❌ Seulement 26 clés :<br/>force brute en quelques minutes"]
  W --> R["Alphabet aléatoire : 26! ≈ 4 × 10²⁶ clés<br/>mais cassable par analyse<br/>des fréquences des lettres"]`),
      },
      {
        title: "Chiffrement symétrique",
        simple: "**Même clé** pour chiffrer et déchiffrer (ke = kd = k). **Très rapide**. Problème majeur : **distribuer la clé** sans qu'elle soit interceptée, surtout avec beaucoup de correspondants.",
        analogy: "L'exemple du facteur curieux : Alice met un cadenas, Bob ajoute le sien, Alice retire le sien, Bob retire le sien. Ça marche, mais l'**ordre** des opérations compte, il faut **plusieurs allers-retours** et les deux doivent être présents.",
        diagram: M("Symétrique : une seule clé partagée", `flowchart LR
  A["👩 Alice"] -->|"chiffre avec k"| C["🔒 C"]
  C -->|"déchiffre avec k"| B["👨 Bob"]
  K["🔑 clé k"] -.->|"comment la transmettre ?"| A
  K -.-> B`),
      },
      {
        title: "Chiffrement asymétrique et RSA",
        simple: "Chaque utilisateur a une **clé publique** (pour **chiffrer**, connue de tous) et une **clé privée** (pour **déchiffrer**, gardée secrète). Un message chiffré avec la clé publique ne se déchiffre qu'avec la clé privée correspondante.",
        analogy: "Bob distribue des **cadenas ouverts** : n'importe qui peut fermer une boîte avec, mais seul Bob a la clé pour l'ouvrir.",
        diagram: M("Algorithme RSA (Rivest, Shamir, Adleman, 1978)", `flowchart TB
  A["1️⃣ Deux grands premiers p, q"] --> B["2️⃣ n = p·q et z = (p − 1)(q − 1)"]
  B --> C["3️⃣ e premier avec z"]
  C --> D["4️⃣ d tel que e·d − 1 divisible par z"]
  D --> E["🔓 Publique (n, e)<br/>🔐 Privée (n, d)"]
  E --> F["Chiffrer : c = mᵉ mod n<br/>Déchiffrer : m = cᵈ mod n"]`),
        table: {
          headers: ["Exemple pas à pas", "Valeur"],
          rows: [
            ["p = 3, q = 11", "n = 33, z = 2 × 10 = 20"],
            ["e premier avec 20", "e = 3"],
            ["3·d − 1 divisible par 20", "d = 7 (21 − 1 = 20)"],
            ["Chiffrer m = 4", "c = 4³ mod 33 = 64 mod 33 = **31**"],
            ["Déchiffrer", "31⁷ mod 33 = **4** ✅"],
          ],
        },
        points: [
          "Repose sur des fonctions **faciles dans un sens**, **très difficiles à inverser** (factoriser n).",
          "Environ **1000 fois plus lent** que le symétrique.",
        ],
      },
      {
        title: "Chiffrement hybride",
        simple: "On combine les deux : le **symétrique** (rapide) chiffre le **message**, l'**asymétrique** chiffre la **clé de session**.",
        diagram: M("Hybride", `flowchart LR
  M["📄 Message"] -->|"symétrique, clé k"| C["🔒 Message chiffré"]
  K["🔑 clé k"] -->|"RSA avec la clé publique de Bob"| CK["🔐 Clé chiffrée"]
  C --> B["👨 Bob"]
  CK --> B
  B --> R["Déchiffre k avec sa clé privée,<br/>puis le message avec k"]`),
      },
      {
        title: "Hachage, intégrité et signature numérique",
        simple: "Une **fonction de hachage** H transforme un message de taille variable en un **résumé h de taille fixe**. Contraintes : **un seul** résumé par message, **résistance aux collisions**, **sens unique** (impossible de retrouver m depuis h).",
        diagram: M("Signer et vérifier", `flowchart TB
  subgraph SG["✍️ Signature (Alice)"]
    M1["Message"] --> H1["H(m)"] --> S["Chiffrer h avec la clé PRIVÉE d'Alice<br/>= signature"]
  end
  subgraph VR["✅ Vérification (Bob)"]
    S --> D["Déchiffrer avec la clé PUBLIQUE d'Alice"] --> CMP{"= H(message reçu) ?"}
    CMP -->|"oui"| OK["Authentique et intègre"]
    CMP -->|"non"| KO["Modifié ou faux"]
  end`),
        points: [
          "**Intégrité** seule : stocker H(document) en lieu sûr, recalculer après transmission, comparer.",
          "La signature = cryptographie asymétrique **inversée** ; on signe l'**empreinte** et non tout le message car RSA est lent.",
          "Elle assure **authentification**, **intégrité** et **non-répudiation**.",
        ],
      },
    ],
    cheatsheet: [
      { term: "Confidentialité", def: "Seuls les autorisés comprennent le message." },
      { term: "Non-répudiation", def: "Impossible de nier avoir envoyé un message." },
      { term: "Kerckhoffs", def: "La sécurité repose uniquement sur la clé." },
      { term: "César", def: "Décalage de 3 ; 26 clés ; cassé par force brute ou fréquences." },
      { term: "Symétrique", def: "ke = kd ; rapide ; problème de distribution des clés." },
      { term: "Asymétrique", def: "Publique pour chiffrer, privée pour déchiffrer ; ~1000× plus lent." },
      { term: "RSA", def: "n = pq, z = (p−1)(q−1), e·d ≡ 1 mod z ; c = mᵉ mod n ; m = cᵈ mod n." },
      { term: "Hybride", def: "Symétrique pour le message, asymétrique pour la clé." },
      { term: "Hachage", def: "Résumé fixe, sans collision, à sens unique." },
      { term: "Signature", def: "Chiffrer H(m) avec la clé privée ; vérifier avec la publique." },
      { term: "Stéganographie", def: "Cacher l'existence du message dans un support anodin." },
    ],
    compare: [{
      title: "Symétrique, asymétrique, hybride",
      headers: ["", "Symétrique", "Asymétrique", "Hybride"],
      rows: [
        ["Clés", "Une clé partagée", "Paire publique / privée", "Les deux"],
        ["Vitesse", "Très rapide", "~1000× plus lent", "Rapide"],
        ["Problème", "Distribuer la clé", "Coût de calcul", "—"],
        ["Usage", "Chiffrer les données", "Échanger des clés, signer", "TLS, messageries"],
      ],
    }],
    mnemonics: [
      "« On **chiffre** avec la clé **publique** du **destinataire** ; on **signe** avec sa **propre** clé **privée**. »",
      "Hachage « **1-C-U** » : **1** seul résumé, pas de **C**ollision, sens **U**nique.",
    ],
    flashcards: [
      { q: "Les 5 services de sécurité ?", a: "**Confidentialité**, **authentification**, **intégrité**, **protection des droits d'auteur**, **non-répudiation**." },
      { q: "Cryptographie vs stéganographie ?", a: "La cryptographie rend le message **illisible** ; la stéganographie **cache son existence** dans un support anodin." },
      { q: "Principe de Kerckhoffs ?", a: "La sécurité repose **uniquement sur la clé secrète**." },
      { q: "Faiblesse de César et de l'alphabet aléatoire ?", a: "César : **26 clés** (force brute). Alphabet aléatoire : cassé par **analyse des fréquences** des lettres." },
      { q: "Problème du chiffrement symétrique ?", a: "La **distribution des clés**, surtout avec beaucoup de correspondants." },
      { q: "Étapes de RSA ?", a: "p, q premiers ; **n = pq**, **z = (p−1)(q−1)** ; **e** premier avec z ; **d** tel que e·d − 1 divisible par z ; publique (n, e), privée (n, d)." },
      { q: "RSA avec p = 3, q = 11, e = 3 : d ?", a: "z = 20, 3d − 1 divisible par 20 → **d = 7**." },
      { q: "Principe du chiffrement hybride ?", a: "**Symétrique** pour le message, **asymétrique** pour chiffrer la clé symétrique." },
      { q: "3 contraintes d'une fonction de hachage ?", a: "**Un seul** résumé par message, **résistance aux collisions**, **sens unique**." },
      { q: "Comment signer numériquement ?", a: "Calculer **H(m)** et le **chiffrer avec sa clé privée** ; le destinataire déchiffre avec la **clé publique** et compare à H(m)." },
    ],
    quiz: [
      { q: "César chiffre « ABC » en :", options: ["BCD", "DEF", "XYZ", "CBA"], answer: 1, explain: "Décalage de 3." },
      { q: "En asymétrique, Alice chiffre un message pour Bob avec :", options: ["Sa clé privée", "La clé publique de Bob", "La clé privée de Bob", "Une clé symétrique partagée"], answer: 1, explain: "Seul Bob pourra déchiffrer." },
      { q: "Avec n = 33, e = 3, le chiffré de m = 2 est :", options: ["6", "8", "9", "2"], answer: 1, explain: "2³ = 8 mod 33." },
      { type: "tf", q: "La signature numérique assure la non-répudiation.", answer: true, explain: "Seule la clé privée de l'auteur a pu la produire." },
      { q: "La transposition consiste à :", options: ["Remplacer des lettres", "Changer l'ordre des éléments", "Cacher le message", "Hacher le message"], answer: 1, explain: "Ex. décaler les pixels." },
      { q: "On signe l'empreinte plutôt que le message car :", options: ["C'est plus sûr", "RSA est lent sur de gros messages", "Le message est public", "Le hachage chiffre"], answer: 1, explain: "Le résumé est court et de taille fixe." },
    ],
    written: [
      { q: "Comparez cryptographie symétrique, asymétrique et hybride, avec un exemple RSA.", answer: "**Symétrique** : même clé k pour chiffrer et déchiffrer ; très rapide ; problème : distribuer la clé à chaque correspondant sans interception. **Asymétrique** : paire (publique pour chiffrer, privée pour déchiffrer) ; résout la distribution mais ~1000× plus lent. **RSA** : p, q premiers, n = pq, z = (p−1)(q−1), e premier avec z, d avec e·d − 1 divisible par z ; c = mᵉ mod n, m = cᵈ mod n. Ex. p = 3, q = 11 → n = 33, z = 20, e = 3, d = 7 ; m = 4 → c = 64 mod 33 = 31 → 31⁷ mod 33 = 4. **Hybride** : symétrique pour le message, asymétrique pour transmettre la clé de session. Kerckhoffs : la sécurité ne repose que sur la clé." },
      { q: "Expliquez le rôle du hachage et de la signature numérique.", answer: "Le hachage H donne un résumé de taille fixe : un seul par message, résistant aux collisions, à sens unique. **Intégrité** : stocker H(doc) en lieu sûr, recalculer après transmission, comparer. **Signature** : l'émetteur calcule H(m) et le chiffre avec **sa clé privée** ; le récepteur déchiffre la signature avec la **clé publique** de l'émetteur et compare au H(m) recalculé. Égalité → message **intègre**, émetteur **authentifié**, **non-répudiation**. On signe l'empreinte car l'asymétrique est trop lent sur un message entier." },
    ],
  });

  /* ───────────────────────── Chapitre 6 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "tatouage",
    number: 6,
    title: "Tatouage d'images (watermarking)",
    short: "Tatouage",
    overview: "Définition et applications, propriétés (**imperceptibilité, robustesse, capacité, sécurité, complexité**), **classification** (robustesse, visibilité, extraction, clés, domaine), mesures **MSE, PSNR**, robustesse (**Hamming, BER, BCR**), méthodes spatiales (**LSB**, pixels aléatoires, **Patchwork**) et fréquentielles (**DCT**).",
    bigPicture: "Le **tatouage** insère de façon **robuste** et le plus souvent **imperceptible** un **message** (la marque, *watermark*, filigrane) dans un contenu hôte, à l'aide d'une **clé secrète**. Le défi : un **compromis** entre **imperceptibilité**, **robustesse** et **capacité**.",
    bigPictureDiagram: M("Schéma général du tatouage", `flowchart LR
  I["🖼️ Image hôte"] --> INS["✍️ Insertion"]
  W["💧 Marque"] --> INS
  K["🔑 Clé secrète"] --> INS
  INS --> IT["🖼️ Image tatouée"]
  IT --> ATT["⚡ Attaques<br/>compression, bruit, rotation…"]
  ATT --> EXT["🔎 Détection / extraction"]
  K --> EXT
  EXT --> W2["💧 Marque retrouvée ?"]`),
    sections: [
      {
        title: "Applications du tatouage",
        simple: "Le premier filigrane : une **croix grecque** sur du papier de Fabriano (Italie), en **1282**.",
        diagram: M("À quoi sert la marque ?", `flowchart TB
  T(("💧 Tatouage"))
  T --> A1["📡 Contrôle de diffusion<br/>identifier le support diffusé"]
  T --> A2["🚫 Protection de copie<br/>droit de copier ou non"]
  T --> A3["©️ Droits et intégrité<br/>ayant droit, falsification"]
  T --> A4["✅ Authentification<br/>support non altéré"]`),
      },
      {
        title: "Les 5 propriétés d'un tatouage",
        simple: "Un bon tatouage se juge sur cinq critères, qui s'opposent souvent.",
        table: {
          headers: ["Propriété", "Définition"],
          rows: [
            ["**Imperceptibilité**", "L'image tatouée ressemble visuellement à l'originale"],
            ["**Robustesse**", "Retrouver la marque malgré les modifications de l'image"],
            ["**Capacité**", "Quantité d'information insérée par rapport au média"],
            ["**Sécurité**", "Interdire l'accès à la marque aux non-autorisés (Kerckhoffs : tout repose sur la clé)"],
            ["**Complexité**", "Coût de calcul, important en temps réel"],
          ],
        },
        diagram: M("Le triangle des compromis", `flowchart LR
  IM["👁️ Imperceptibilité"] <--> RO["🛡️ Robustesse"]
  RO <--> CA["📦 Capacité"]
  CA <--> IM`),
        examTip: "Insérer **plus** (capacité) ou **plus fort** (robustesse) rend la marque **plus visible** : on ne peut pas tout maximiser.",
      },
      {
        title: "Classification des tatouages",
        simple: "Cinq critères de classification.",
        diagram: M("Classification", `flowchart TB
  T(("💧 Tatouage"))
  T --> R["Robustesse"]
  R --> R1["Fragile : toute modification détruit la marque → intégrité"]
  R --> R2["Semi-fragile : tolère un peu (JPEG)"]
  R --> R3["Robuste : survit aux attaques → droits d'auteur"]
  T --> P["Perception : visible / invisible"]
  T --> E["Extraction : informée (non aveugle, besoin de l'original) / aveugle"]
  T --> K["Clés : symétrique (même clé) / asymétrique (clés différentes)"]
  T --> D["Domaine : spatial / fréquentiel"]`),
        table: {
          headers: ["", "Spatial", "Fréquentiel"],
          rows: [
            ["Principe", "Modifier la **luminance** des pixels", "Modifier des **coefficients** (DCT, DWT, DFT)"],
            ["Complexité", "**Faible**", "**Élevée**"],
            ["Robustesse", "Aux transformations géométriques (selon le cours)", "À la **compression**"],
            ["Exemple", "LSB, Patchwork", "DCT sur blocs 8 × 8"],
          ],
        },
      },
      {
        title: "Mesurer la qualité : imperceptibilité",
        simple: "On compare l'image originale I et l'image tatouée I'. **MSE** = moyenne des carrés des différences : plus il est **faible**, moins la distorsion est visible. **PSNR** = 10·log₁₀(255² / MSE) en dB : plus il est **grand**, meilleure est la qualité ; **30 à 40 dB** pour de bonnes images.",
        diagram: M("MSE et PSNR", `flowchart LR
  I["Original I"] --> MSE["MSE = (1 / MN) Σ (I − I')²"]
  IT["Tatouée I'"] --> MSE
  MSE --> PSNR["PSNR = 10·log₁₀(255² / MSE)<br/>bon : 30–40 dB"]`),
      },
      {
        title: "Mesurer la qualité : robustesse",
        simple: "On **attaque** l'image tatouée puis on compare la marque extraite W' à la marque insérée W (images binaires).",
        diagram: M("Attaques testées", `flowchart TB
  A(("⚡ Attaques"))
  A --> A1["🗜️ Compression"]
  A --> A2["🌫️ Bruit, flou"]
  A --> A3["✂️ Recadrage, rotation"]
  A --> A4["🎚️ Correction gamma,<br/>égalisation d'histogramme"]
  A --> A5["🔀 Permutation de pixels,<br/>filtre médian"]`),
        points: [
          "**Distance de Hamming** : nombre de bits différents entre W et W'.",
          "**BER** (*Bit Error Rate*) = bits erronés / nombre total de bits ; **BCR** (*Bit Correction Rate*) = 1 − BER.",
        ],
      },
      {
        title: "Spatial : LSB et pixels aléatoires",
        simple: "Un pixel en niveaux de gris tient sur **8 bits** : les **plans de bits** forts portent l'information globale (contours), les **plans faibles** les détails fins. Le **LSB** remplace le **bit de poids faible** des pixels par les bits de la marque : changement **invisible**.",
        diagram: M("Insérer le bit 1 par LSB", `flowchart LR
  P["Pixel 180 = 10110100"] -->|"LSB ← 1"| Q["Pixel 181 = 10110101"]
  Q --> V["👁️ Différence de 1 niveau : invisible"]
  Q --> F["❌ Détruit par rotation, compression…"]`),
        points: [
          "Insérer « A » (01000001) = modifier les LSB de **8 pixels**.",
          "**Incorporation aléatoire** : une **clé** initialise un générateur aléatoire qui choisit **quels pixels** reçoivent les bits.",
          "Autres méthodes spatiales : différence de valeurs de pixels, insertion sur les **bords**, sur la **texture**, **décalage d'histogramme**.",
        ],
      },
      {
        title: "Spatial : algorithme du Patchwork",
        simple: "La clé choisit au hasard deux ensembles de n pixels, **A** et **B**, répartis uniformément. On fait **aᵢ' = aᵢ + 1** et **bᵢ' = bᵢ − 1**. À la détection, la somme Σ(aᵢ − bᵢ) vaut environ **2n** si l'image est tatouée, environ **0** sinon.",
        diagram: M("Patchwork", `flowchart LR
  K["🔑 Clé"] --> A["Patch A : aᵢ + 1"]
  K --> B["Patch B : bᵢ − 1"]
  A --> D["Détection : Σ(aᵢ − bᵢ)"]
  B --> D
  D --> R1["≈ 2n : marque présente"]
  D --> R2["≈ 0 : pas de marque"]`),
        table: {
          headers: ["✅ Avantages", "❌ Inconvénients"],
          rows: [
            ["Robuste aux changements d'**intensité** (contraste, luminance, gamma)", "**Faible capacité** (peu d'information, souvent 1 bit)"],
            ["**Invisible** statistiquement", "Sensible aux **transformations géométriques** (rotation, découpage)"],
            ["**Simple** (opérations arithmétiques)", "Moins efficace si les paires sont mal choisies"],
          ],
        },
      },
      {
        title: "Fréquentiel : tatouage par DCT",
        simple: "La **DCT** (réelle, en cosinus) concentre mieux l'énergie que la DFT. Sur des blocs **8 × 8** : **basses fréquences** en haut à gauche (zones homogènes : robuste mais **visible**), **hautes fréquences** en bas à droite (contours : invisible mais **fragile**). On tatoue les **moyennes fréquences** : le bon compromis.",
        diagram: M("Insertion et extraction d'un bit par DCT", `flowchart TB
  A["Découper en blocs 8 × 8"] --> B["DCT de chaque bloc"]
  B --> C["Choisir 2 coefficients<br/>moyennes fréquences c1, c2"]
  C --> D{"Bit à insérer"}
  D -->|"1"| E["Ajuster pour c1 supérieur à c2"]
  D -->|"0"| F["Ajuster pour c1 inférieur à c2"]
  E --> G["DCT inverse → image tatouée"]
  F --> G
  G --> X["Extraction : DCT des blocs<br/>c1 supérieur à c2 → 1, sinon 0"]`),
        examTip: "La DCT est utilisée par **JPEG** : un tatouage DCT est donc **robuste à la compression**. L'extraction est **aveugle** (pas besoin de l'original).",
      },
    ],
    cheatsheet: [
      { term: "Tatouage", def: "Insertion robuste et souvent imperceptible d'une marque avec une clé." },
      { term: "5 propriétés", def: "Imperceptibilité, robustesse, capacité, sécurité, complexité." },
      { term: "Fragile", def: "Détecte toute modification → intégrité." },
      { term: "Semi-fragile", def: "Tolère par ex. la compression JPEG." },
      { term: "Robuste", def: "Survit aux attaques → droits d'auteur." },
      { term: "Aveugle / informée", def: "Sans / avec l'image originale à l'extraction." },
      { term: "MSE", def: "Moyenne des (I − I')² ; faible = bon." },
      { term: "PSNR", def: "10·log₁₀(255²/MSE) ; 30–40 dB = bonne qualité." },
      { term: "BER", def: "Bits erronés / total ; BCR = 1 − BER." },
      { term: "LSB", def: "Bits de la marque dans le bit de poids faible ; invisible, fragile." },
      { term: "Patchwork", def: "A + 1, B − 1 ; détection par Σ(a − b) ≈ 2n." },
      { term: "DCT", def: "Blocs 8 × 8, moyennes fréquences, bit = signe de c1 − c2." },
    ],
    compare: [{
      title: "Méthodes de tatouage du cours",
      headers: ["Méthode", "Domaine", "Capacité", "Robustesse"],
      rows: [
        ["LSB", "Spatial", "Élevée (1 bit/pixel)", "Faible : rotation, compression"],
        ["Pixels aléatoires", "Spatial", "Moyenne", "Faible, mais plus sûre (clé)"],
        ["Patchwork", "Spatial", "Très faible", "Bonne en intensité, faible en géométrie"],
        ["DCT (c1 vs c2)", "Fréquentiel", "1 bit/bloc", "Bonne à la compression"],
      ],
    }],
    mnemonics: [
      "Les 5 propriétés « **I**l **R**este **C**achée, **S**ûre, **C**alculable » : Imperceptibilité, Robustesse, Capacité, Sécurité, Complexité.",
      "DCT : « **basses** = **bien vues**, **hautes** = **happées** par la compression, **moyennes** = **mariage** des deux ».",
      "PSNR **haut** = image **heureuse** ; MSE **bas** = **bon**.",
    ],
    flashcards: [
      { q: "Définition du tatouage numérique ?", a: "Insertion **robuste**, le plus souvent **imperceptible**, d'un **message** dans un contenu hôte à l'aide d'une **clé secrète**." },
      { q: "Les 5 propriétés d'un tatouage ?", a: "**Imperceptibilité**, **robustesse**, **capacité**, **sécurité**, **complexité**." },
      { q: "Fragile vs robuste ?", a: "**Fragile** : détruit par toute modification → vérifier l'**intégrité**. **Robuste** : survit aux attaques → **droits d'auteur**." },
      { q: "Détection aveugle vs informée ?", a: "**Aveugle** : sans l'image originale. **Informée** (non aveugle) : l'original est nécessaire." },
      { q: "Formule du PSNR et valeurs typiques ?", a: "**PSNR = 10·log₁₀(255² / MSE)** ; **30 à 40 dB** pour de bonnes images." },
      { q: "Principe du LSB ?", a: "Remplacer le **bit de poids faible** des pixels par les bits de la marque : invisible mais **fragile**." },
      { q: "Principe du Patchwork ?", a: "Deux ensembles aléatoires A, B : **aᵢ + 1**, **bᵢ − 1** ; détection par Σ(aᵢ − bᵢ)." },
      { q: "Pourquoi les moyennes fréquences en DCT ?", a: "Basses = robustes mais **visibles** ; hautes = invisibles mais **fragiles** ; moyennes = **compromis**." },
      { q: "Comment coder un bit par DCT ?", a: "Bit 1 → **c1 > c2** ; bit 0 → **c1 < c2** ; on relit la relation à l'extraction." },
      { q: "BER et BCR ?", a: "**BER** = bits erronés / total ; **BCR** = 1 − BER." },
    ],
    quiz: [
      { q: "Un tatouage pour vérifier qu'une image n'a pas été retouchée doit être :", options: ["Robuste", "Fragile", "Visible", "Asymétrique"], answer: 1, explain: "Toute modification doit casser la marque." },
      { q: "Un PSNR de 38 dB indique :", options: ["Une forte distorsion", "Une bonne qualité", "Une image vide", "Une marque perdue"], answer: 1, explain: "30–40 dB = bonne qualité." },
      { q: "Le LSB est surtout sensible :", options: ["Au changement de luminosité de 1", "À la compression et à la rotation", "Au visionnage", "À la clé"], answer: 1, explain: "Les bits faibles sont détruits." },
      { type: "tf", q: "En DCT, on tatoue de préférence les basses fréquences pour rester invisible.", answer: false, explain: "Les basses fréquences sont robustes mais visibles ; on prend les moyennes." },
      { q: "Le Patchwork a pour principal inconvénient :", options: ["Sa visibilité", "Sa faible capacité", "Sa complexité", "Son besoin de l'original"], answer: 1, explain: "Peu d'information insérée." },
      { q: "Un tatouage qui a besoin de l'image originale pour l'extraction est :", options: ["Aveugle", "Informé", "Fragile", "Visible"], answer: 1, explain: "Non aveugle." },
      { q: "100 bits extraits dont 5 erronés : BER =", options: ["0,95", "0,05", "5", "95"], answer: 1, explain: "5 / 100." },
    ],
    written: [
      { q: "Présentez les propriétés et la classification des techniques de tatouage.", answer: "**Propriétés** : imperceptibilité (image tatouée visuellement identique : MSE faible, PSNR 30–40 dB), robustesse (retrouver la marque après compression, bruit, recadrage, flou, gamma, rotation… : Hamming, BER, BCR), capacité (quantité insérée), sécurité (Kerckhoffs : tout repose sur la clé), complexité (temps réel). Compromis imperceptibilité / robustesse / capacité. **Classification** : selon la robustesse (fragile → intégrité, semi-fragile → tolère JPEG, robuste → droits d'auteur) ; la perception (visible, invisible) ; l'extraction (informée/non aveugle, aveugle) ; les clés (symétrique, asymétrique) ; le domaine (spatial : luminance, faible complexité, ex. LSB, Patchwork ; fréquentiel : DCT, DWT, DFT, plus complexe, robuste à la compression)." },
      { q: "Décrivez les tatouages LSB, Patchwork et DCT.", answer: "**LSB** : chaque pixel 8 bits ; on remplace le bit de poids faible par un bit de la marque (« A » = 01000001 → 8 pixels) ; invisible (écart de 1 niveau), grande capacité, mais fragile (rotation, compression). Variante : positions choisies par un générateur aléatoire initialisé par la clé. **Patchwork** : la clé choisit deux ensembles A, B de n pixels ; aᵢ' = aᵢ + 1, bᵢ' = bᵢ − 1 ; détection Σ(aᵢ − bᵢ) ≈ 2n si tatoué ; robuste aux changements d'intensité, invisible, simple ; faible capacité, sensible à la géométrie. **DCT** : blocs 8 × 8, DCT, choisir c1, c2 en **moyennes fréquences** (basses visibles, hautes fragiles), bit 1 → c1 > c2, bit 0 → c1 < c2, DCT inverse ; extraction aveugle en relisant la relation ; robuste à la compression JPEG." },
    ],
  });
})();
