/* Réalité mixte et vision 3D (RT5, examen final). Source : cours D. Sebai (compression, deep compression, vidéo 3D, vision artificielle, estimation de pose, IHM, RV, interaction 3D, dispositifs, RA), exercice corrigé, fiches KL et loi normale, mental maps. */
(() => {
  const M = (caption, content) => ({ type: "mermaid", caption, content });
  const S = "realite";

  StudyHub.registerSubject({
    id: S,
    term: "exam",
    hue: 300,
    lang: "fr",
    emoji: "🥽",
    code: "RT5 · INSAT",
    title: "Réalité Mixte et Vision 3D",
    description: "Compression d'images et de vidéos (RLE, DPCM, JPEG, JPEG 2000, H.264, HEVC, VVC, PSNR/SSIM), compression par deep learning (autoencodeurs, CAE, VAE, KL), vidéo 3D (CSV, MVV, V+D, MVD, cartes de profondeur, DIBR, 3D-HEVC), vision artificielle (sténopé, paramètres intrinsèques/extrinsèques, calibrage), estimation de pose (YOLOv8-pose, OKS), IHM, réalité virtuelle, interaction 3D, dispositifs, réalité augmentée et réalité mixte.",
    studyPlan: [
      "Chapitre 1 : avec/sans perte, **RLE** et **DPCM** à la main, les **5 étapes de JPEG**, JPEG 2000, la lignée **H.264 → HEVC → VVC**.",
      "Chapitre 2 : **batch / epoch** (exercice 200 / 5 / 1000), l'**autoencodeur** (encodeur, code, décodeur), CAE, **VAE** et divergence **KL**.",
      "Chapitre 3 : **CSV / MVV / V+D / MVD**, la **carte de profondeur** (formule v ↔ z), **z = f·b / d**, la chaîne de transmission avec **DIBR**, les **4 DMM** de 3D-HEVC.",
      "Chapitre 4 : le **sténopé**, les **3 transformations**, **5 intrinsèques + 6 extrinsèques + 7 distorsions**, refais l'**exercice corrigé** (kx, fx, 2np vs 12 + 6n).",
      "Chapitre 5 : estimation de pose **top-down vs bottom-up**, 2D vs 3D, les **3 modèles** du corps, **OKS**, YOLOv8-pose (backbone, neck, head).",
      "Chapitres 6 à 8 : définitions de la **RV** (3I de Burdea), historique, **navigation / sélection / manipulation / contrôle**, dispositifs (HMD, haptique, tracking), **RA**, virtualité augmentée, réalité diminuée, **réalité mixte**.",
    ],
    chapters: [],
  });

  /* ───────────────────────── Chapitre 1 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "compression",
    number: 1,
    title: "Compression d'images et de vidéos",
    short: "Compression",
    overview: "Pourquoi compresser, les **redondances**, compression **sans perte** (RLE, DPCM, codage entropique) et **avec perte**, avec ou sans **transformation**, la chaîne **JPEG** (DCT, quantification, zigzag, RLE, entropie), **JPEG 2000** (ondelettes), les normes vidéo **H.264, HEVC, VVC** et les **métriques** (taux, courbes débit-distorsion, PSNR, SSIM).",
    bigPicture: "Compresser = **réduire la taille** à la sauvegarde ou à la transmission **sans perdre** l'information utile : c'est un compromis **débit-distorsion** (R-D). On exploite les **redondances** : spatiale (intra), temporelle (inter), entre vues et entre composantes (texture + profondeur).",
    bigPictureDiagram: M("Chaîne de compression avec perte et transformation", `flowchart LR
  I["🖼️ Image"] --> P["Prétraitement"] --> T["Transformation<br/>DCT, ondelettes"] --> Q["Quantification<br/>(perte ici)"] --> C["Codage<br/>RLE + entropie"] --> B["📦 Flux compressé"]
  B --> D["Décodage"] --> QI["Quantification inverse"] --> TI["Transformation inverse"] --> R["🖼️ Image reconstruite"]`),
    sections: [
      {
        title: "Motivation et redondances",
        simple: "Une image **400 × 500** non compressée pèse **20 Ko** en niveaux de gris (1 couche), **60 Ko** en RVB (3 couches), **80 Ko** en CMJN (4 couches). Multiplié par des millions d'images et 25 images/s en vidéo, il faut compresser.",
        diagram: M("Les 4 redondances exploitées", `flowchart TB
  R(("♻️ Redondances"))
  R --> A["🧩 Spatiale (intra)<br/>pixels voisins semblables"]
  R --> B["⏱️ Temporelle (inter)<br/>images successives semblables"]
  R --> C["👀 Inter-vues<br/>caméras voisines"]
  R --> D["🎨 Inter-composantes<br/>texture + profondeur"]`),
      },
      {
        title: "Sans perte vs avec perte",
        simple: "**Sans perte** (*lossless*) : reconstruction **exacte**. **Avec perte** (*lossy*) : les données diffèrent de l'original, mais les **taux de compression** sont bien plus forts.",
        table: {
          headers: ["", "Sans perte", "Avec perte"],
          rows: [
            ["Résultat", "Identique à l'original", "Approché"],
            ["Taux", "Faible", "**Fort**"],
            ["Exemples", "Huffman, Shannon-Fano, arithmétique (**CABAC**), **RLE**, FLIF, JBIG", "**JPEG**, **JPEG 2000**, **HEVC**"],
          ],
        },
        diagram: M("RLE et DPCM sur des exemples", `flowchart TB
  R1["RLE : 0 0 0 0 7 7 9"] --> R2["(4, 0) (2, 7) (1, 9)<br/>(nombre d'occurrences, niveau de gris)"]
  D1["DPCM : 17 19 24 25 25 27"] --> D2["17 2 5 1 0 2<br/>on code la différence avec le pixel prédit"]`),
        points: [
          "**RLE** : très efficace pour les images avec de **grandes régions homogènes**.",
          "**DPCM** : **décorrèle** les pixels voisins ; les petites différences se codent avec peu de bits.",
          "**Sans transformation** : on agit directement dans le domaine spatial. **Avec transformation** : on projette dans un domaine où **peu de coefficients** suffisent → forts taux.",
        ],
      },
      {
        title: "JPEG",
        simple: "**Joint Photographic Expert Group** (1992). Exemple du cours : image 300 × 225 de **200 Ko** → **6 Ko** en JPEG (60 s → 2 s à 28 kb/s).",
        diagram: M("Les 5 étapes de JPEG", `flowchart LR
  A["1️⃣ Blocs 8 × 8"] --> B["2️⃣ DCT 2D<br/>espace → fréquences<br/>(conservative)"]
  B --> C["3️⃣ Quantification<br/>÷ table 8 × 8, arrondi<br/>(perte)"]
  C --> D["4️⃣ Zigzag<br/>64 coefficients,<br/>longues suites de 0"]
  D --> E["5️⃣ RLE + codage entropique"]`),
        points: [
          "La DCT envoie les valeurs {0…255} vers l'intervalle **[−1024, +1024]** ; le coefficient **(0, 0)** (DC, ex. 1210) résume le bloc, les autres sont des **écarts**.",
          "**Quantification** : valeur quantifiée = arrondi(DCT(i, j) / quantum(i, j)) ; la table a des valeurs constantes selon les **diagonales**.",
          "✅ Fort taux, fidélité acceptable, rapide. ❌ **Effet de mosaïque** (blocs) à fort taux.",
        ],
      },
      {
        title: "JPEG 2000",
        simple: "Remplace la DCT par une **transformée en ondelettes (DWT)** : plusieurs sous-images par divisions successives. **Quantificateur scalaire uniforme à zone morte** (les coefficients proches de 0 deviennent 0), puis **codeur arithmétique adaptatif**.",
        diagram: M("JPEG vs JPEG 2000", `flowchart LR
  J["JPEG : DCT sur blocs"] --> J1["❌ effet de bloc"]
  J2["JPEG 2000 : ondelettes sur toute l'image"] --> K1["✅ meilleure compression"]
  J2 --> K2["✅ transmission progressive<br/>qualité et résolution (scalabilité)"]
  J2 --> K3["✅ pas d'effet mosaïque"]`),
      },
      {
        title: "Normes vidéo : H.264, HEVC, VVC",
        simple: "Les normes **MPEG** (*Moving Picture Experts Group*) codent la vidéo en combinant **prédiction intra** (dans l'image) et **inter** (entre images, par **compensation de mouvement**).",
        diagram: M("Évolution des codecs vidéo", `flowchart LR
  A["H.264 / AVC<br/>intra + inter (MCP)"] --> B["H.264 / MVC<br/>multi-vues"]
  B --> C["H.265 / HEVC (2013)<br/>−50 % de débit vs H.264<br/>SHVC, MV-HEVC, 3D-HEVC"]
  C --> D["H.266 / VVC (2020)<br/>2× mieux que HEVC<br/>HDR, vidéos 360°"]`),
      },
      {
        title: "Métriques d'évaluation",
        simple: "**Taux de compression** = bits avant / bits après : plus il est élevé, plus le fichier est léger mais plus l'image est dégradée. On trace des **courbes débit-distorsion** : débit en **bpp** ou **bps**, distorsion mesurée par des métriques.",
        table: {
          headers: ["Famille", "Exemples"],
          rows: [
            ["Purement mathématiques", "**MSE**, **PSNR** (dB)"],
            ["Modèle complet du système visuel humain (SVH)", "VDP, NQM, Pdiff"],
            ["Pondérées par le SVH", "PSNR-HVS, WSNR, **SSIM**, MS-SSIM, ESSIM, 3-SSIM"],
          ],
        },
      },
    ],
    cheatsheet: [
      { term: "Débit-distorsion", def: "Compromis R-D entre taille et qualité." },
      { term: "Redondances", def: "Spatiale, temporelle, inter-vues, inter-composantes." },
      { term: "Sans perte", def: "Huffman, arithmétique (CABAC), RLE, FLIF, JBIG." },
      { term: "RLE", def: "(nombre d'occurrences, valeur) ; bon pour zones homogènes." },
      { term: "DPCM", def: "Coder la différence avec la valeur prédite." },
      { term: "JPEG", def: "Blocs 8 × 8, DCT, quantification, zigzag, RLE + entropie." },
      { term: "JPEG 2000", def: "Ondelettes, zone morte, arithmétique ; scalable, sans blocs." },
      { term: "HEVC", def: "−50 % vs H.264 ; SHVC, MV-HEVC, 3D-HEVC." },
      { term: "VVC", def: "2× mieux que HEVC ; HDR, 360°." },
      { term: "Taux", def: "Bits avant / bits après." },
    ],
    mnemonics: [
      "JPEG en 5 : « **B**ien **D**écouper, **Q**uantifier, **Z**igzaguer, **E**ncoder » (Blocs, DCT, Quantif, Zigzag, Entropie).",
      "**H**264 → **H**EVC (moitié du débit) → **V**VC (encore moitié) : chaque génération ≈ **÷ 2**.",
    ],
    flashcards: [
      { q: "Poids d'une image 400 × 500 en RVB non compressée ?", a: "400 × 500 × 3 = **60 000 octets = 60 Ko**." },
      { q: "Les 4 redondances ?", a: "**Spatiale** (intra), **temporelle** (inter), **inter-vues**, **inter-composantes** (texture + profondeur)." },
      { q: "DPCM de 17 19 24 25 25 27 ?", a: "**17 2 5 1 0 2**." },
      { q: "Les étapes de JPEG ?", a: "Blocs **8 × 8** → **DCT** → **quantification** → **zigzag** → **RLE + entropie**." },
      { q: "Où se produit la perte dans JPEG ?", a: "À la **quantification** (la DCT est conservative)." },
      { q: "Pourquoi le zigzag ?", a: "Il range les coefficients des basses aux hautes fréquences et crée de **longues suites de 0**, idéales pour le RLE." },
      { q: "3 avantages de JPEG 2000 ?", a: "Meilleure **compression**, **transmission progressive** (scalabilité), **pas d'effet mosaïque**." },
      { q: "Gain de HEVC sur H.264 ?", a: "Jusqu'à **50 %** de débit en moins pour la même qualité." },
    ],
    quiz: [
      { q: "RLE de « 5 5 5 2 2 » donne :", options: ["(5, 3) (2, 2)", "(3, 5) (2, 2)", "5 0 0 −3 0", "(5, 2) (3, 2)"], answer: 1, explain: "(nombre d'occurrences, niveau de gris)." },
      { q: "L'effet de bloc est typique de :", options: ["JPEG 2000", "JPEG", "RLE", "PNG"], answer: 1, explain: "Découpage en blocs 8 × 8." },
      { q: "JPEG 2000 utilise :", options: ["La DCT", "Les ondelettes", "La DFT", "Le DPCM seul"], answer: 1, explain: "DWT." },
      { type: "tf", q: "VVC est adapté aux vidéos 360° et HDR.", answer: true, explain: "H.266, 2020." },
      { q: "SSIM est une métrique :", options: ["Purement mathématique", "Pondérée par le système visuel humain", "De taux de compression", "De débit"], answer: 1, explain: "Structure, luminance, contraste." },
      { q: "CABAC est un codage :", options: ["Par transformation", "Arithmétique (entropique)", "Par répétition", "Avec perte"], answer: 1, explain: "Context-Adaptive Binary Arithmetic Coding." },
    ],
    written: [
      { q: "Décrivez la chaîne de compression JPEG et comparez-la à JPEG 2000.", answer: "**JPEG** : 1) découpage en blocs 8 × 8 ; 2) **DCT 2D** de chaque bloc (spatial → fréquentiel, conservative, coefficient DC en (0, 0)) ; 3) **quantification** (division par une table 8 × 8 et arrondi : c'est là qu'est la perte) ; 4) parcours **zigzag** (64 coefficients, longues suites de 0) ; 5) **RLE** puis **codage entropique** (Huffman). Avantages : fort taux, rapide. Limite : **effet de mosaïque** à fort taux. **JPEG 2000** : transformée en **ondelettes** sur l'image (sous-bandes successives), quantificateur **à zone morte**, codeur **arithmétique adaptatif** ; meilleures performances, **scalabilité** en qualité et en résolution, pas d'effet de bloc." },
    ],
  });

  /* ───────────────────────── Chapitre 2 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "deepcomp",
    number: 2,
    title: "Compression par apprentissage profond",
    short: "Deep compression",
    overview: "IA vs ML vs DL, neurone (poids, biais), propagation avant et **rétropropagation**, **batch size** et **epoch**, les **autoencodeurs** (encodeur, couche code, décodeur, perte de reconstruction), applications (extraction de caractéristiques, réduction de dimension vs ACP), types (CAE, VAE…), **divergence KL** et **loi normale**, et les travaux SIVP 2022 / MMSP 2022.",
    bigPicture: "Au lieu d'une transformation fixe (DCT, ondelettes), on **apprend** la transformation : un **autoencodeur** compresse l'image en un **code** court (encodeur) et la reconstruit (décodeur). Le code joue le rôle du fichier compressé ; la **perte de reconstruction** mesure la distorsion.",
    bigPictureDiagram: M("Autoencodeur = compression apprise", `flowchart LR
  X["🖼️ Entrée X (784)"] --> E1["HL1 (392)"] --> E2["🔢 Code HL2 (196)<br/>image compressée"]
  E2 --> D1["HL3 (392)"] --> Y["🖼️ Sortie Y (784)<br/>reconstruction"]
  Y -.->|"perte = écart X / Y"| L["📉 Rétropropagation"]`),
    sections: [
      {
        title: "Réseaux de neurones : rappels",
        simple: "Un neurone calcule une somme **pondérée** (poids) plus un **biais**, puis une **activation**. La **propagation avant** calcule la sortie ; la **rétropropagation** ajuste poids et biais pour **réduire la perte** via un **optimiseur**.",
        diagram: M("Boucle d'apprentissage", `flowchart LR
  F["➡️ Feedforward<br/>prédiction"] --> L["📉 Perte"]
  L --> B["⬅️ Backpropagation<br/>gradients"]
  B --> O["⚙️ Optimiseur<br/>met à jour poids et biais"]
  O --> F`),
        table: {
          headers: ["Terme", "Définition"],
          rows: [
            ["**Sample**", "Une ligne de la base (instance, observation, vecteur)"],
            ["**Batch size**", "Nombre d'observations avant chaque mise à jour (32, 64, 128)"],
            ["**Epoch**", "Un passage complet sur la base (10, 100, 500, 1000)"],
          ],
        },
        examTip: "Exercice type : **200** samples, batch **5**, **1000** epochs → **40** batches par epoch et **40 000** batches (mises à jour) au total.",
      },
      {
        title: "Modèles supervisés et non supervisés",
        simple: "Le cours classe les réseaux en **non supervisés** (RBM, **autoencodeur**, DBN) et **supervisés** (**CNN**, RNTN, **RNN**).",
        diagram: M("Familles de réseaux", `flowchart TB
  N(("🧠 Réseaux"))
  N --> U["Non supervisé"]
  N --> S["Supervisé"]
  U --> U1["RBM"]
  U --> U2["Autoencodeur"]
  U --> U3["DBN"]
  S --> S1["CNN"]
  S --> S2["RNTN"]
  S --> S3["RNN"]`),
      },
      {
        title: "L'autoencodeur",
        simple: "Réseau **non supervisé** : il trouve les **caractéristiques clés** des données et produit une sortie **aussi proche que possible** de l'entrée en passant par une **couche code**. Deux parties : l'**encodeur** (version compressée) et le **décodeur** (reflet de l'encodeur, reconstruction).",
        diagram: M("Entraînement puis test", `flowchart TB
  T["🏋️ Entraînement<br/>HL1 = w1·X + b1<br/>HL2 = w2·HL1 + b2<br/>HL3 = w3·HL2 + b3<br/>Y = w4·HL3 + b4"] --> TE["🧪 Test"]
  TE --> EN["Encodage : HL2 = w2·w1·X + B1"]
  TE --> DE["Décodage : Y = w4·w3·HL2 + B2"]`),
        points: [
          "Applications : **extraction de caractéristiques** (puis clustering, classification, visualisation, émotions), **réduction de dimension** et **compression**.",
          "Comparé à l'**ACP**, l'autoencodeur (non linéaire) donne une **meilleure séparabilité** des classes.",
          "Types : simple (vanilla), **sparse**, profond, **convolutif (CAE)**, **débruiteur**, séquence-à-séquence, **variationnel (VAE)**, RBM.",
        ],
      },
      {
        title: "VAE, divergence KL et loi normale",
        simple: "Le **VAE** encode l'image non pas en un point mais en une **distribution** (moyenne μ et écart-type σ). On force cette distribution à rester proche d'une **loi normale** grâce à la **divergence de Kullback-Leibler**.",
        diagram: M("Principe du VAE", `flowchart LR
  X["🖼️ X"] --> E["Encodeur"]
  E --> MU["μ"]
  E --> SG["σ"]
  MU --> Z["z = μ + σ·ε<br/>ε suit N(0, 1)"]
  SG --> Z
  Z --> D["Décodeur"] --> Y["🖼️ X̂"]
  Z -.-> KL["Perte = reconstruction<br/>+ KL(q(z|x) ∥ N(0, 1))"]`),
        points: [
          "**KL(P ∥ Q) = Σ P(x)·log(P(x) / Q(x))** : quantité d'information en trop pour représenter P avec Q. **Pas symétrique** ; vaut **0** seulement si P = Q.",
          "**Loi normale** N(μ, σ²) : courbe en cloche symétrique autour de μ ; densité (1 / (σ√(2π)))·exp(−(x − μ)² / (2σ²)). N(0, 1) = loi **centrée réduite**.",
        ],
      },
      {
        title: "Travaux de recherche (mental maps)",
        simple: "Deux articles résumés en cartes mentales dans le cours.",
        diagram: M("SIVP 2022 et MMSP 2022", `flowchart TB
  A["SIVP 2022 : compression par CAE<br/>+ cartes sémantiques (VGG-16)"] --> A1["Problème : N compromis R/D<br/>= N entraînements, N modèles"]
  A1 --> A2["Solution : YOTO + perte multi-termes<br/>1 modèle à débit variable"]
  A2 --> A3["Comparé à JPEG, JPEG 2000, BPG,<br/>HEVC Intra, VVC Intra ; PSNR et SI-SSIM"]
  B["MMSP 2022 : WeLDCFNet"] --> B1["Couche convolutive prédéfinie : wedgelets, Fourier<br/>+ VGG-19 pré-entraîné"]
  B1 --> B2["Learnt Deep Correlation Features"]
  B2 --> B3["Cas d'usage : compression<br/>des cartes de profondeur (CAE)"]`),
      },
    ],
    cheatsheet: [
      { term: "Backpropagation", def: "Réduire la perte en ajustant poids et biais via un optimiseur." },
      { term: "Batch size", def: "Observations par mise à jour (32, 64, 128)." },
      { term: "Epoch", def: "Un passage complet sur la base." },
      { term: "Batches", def: "N / batch par epoch ; × epochs au total." },
      { term: "Autoencodeur", def: "Encodeur → code → décodeur ; non supervisé." },
      { term: "CAE", def: "Autoencodeur convolutif." },
      { term: "VAE", def: "Encode une distribution (μ, σ) ; perte + KL." },
      { term: "KL", def: "Σ P·log(P/Q) ; non symétrique ; 0 si P = Q." },
      { term: "N(0, 1)", def: "Loi normale centrée réduite." },
    ],
    mnemonics: [
      "« **Batch** = bouchée, **Epoch** = repas entier. » 200 plats en bouchées de 5 = 40 bouchées par repas.",
      "KL n'est **pas une distance** : KL(P∥Q) ≠ KL(Q∥P).",
    ],
    flashcards: [
      { q: "200 samples, batch 5, 1000 epochs : batches par epoch et total ?", a: "**40** par epoch, **40 000** au total." },
      { q: "Les deux parties d'un autoencodeur ?", a: "L'**encodeur** (produit le code compressé) et le **décodeur** (reconstruit, reflet de l'encodeur)." },
      { q: "Que minimise l'autoencodeur ?", a: "La **perte de reconstruction** : l'information perdue entre l'entrée et la sortie." },
      { q: "Autoencodeur vs ACP ?", a: "L'autoencodeur, non linéaire, donne une **meilleure séparabilité**." },
      { q: "Définition de la divergence KL ?", a: "KL(P ∥ Q) = Σ P·log(P/Q) : l'excès d'information pour représenter P avec Q ; **non symétrique**, nulle ssi P = Q." },
      { q: "Rôle de la KL dans un VAE ?", a: "Rapprocher la distribution latente apprise d'une **loi normale N(0, 1)**." },
      { q: "Problème résolu par SIVP 2022 ?", a: "Éviter **N modèles** pour N compromis débit-distorsion : **1 seul modèle à débit variable** (YOTO + perte multi-termes)." },
    ],
    quiz: [
      { q: "Base de 1 000 samples, batch 50 : batches par epoch =", options: ["50", "20", "1 000", "5"], answer: 1, explain: "1000 / 50." },
      { q: "L'autoencodeur est :", options: ["Supervisé", "Non supervisé", "Par renforcement", "Un CNN de classification"], answer: 1, explain: "Il reconstruit ses propres entrées." },
      { type: "tf", q: "KL(P ∥ Q) = KL(Q ∥ P) toujours.", answer: false, explain: "Elle n'est pas symétrique." },
      { q: "Le VAE encode une image en :", options: ["Un point fixe", "Une distribution (μ, σ)", "Un histogramme", "Un bloc DCT"], answer: 1, explain: "Puis tire z = μ + σ·ε." },
      { q: "Lequel est supervisé selon le cours ?", options: ["RBM", "DBN", "CNN", "Autoencodeur"], answer: 2, explain: "Avec RNTN et RNN." },
    ],
    written: [
      { q: "Expliquez le principe de la compression par autoencodeur et le rôle du VAE.", answer: "L'autoencodeur est un réseau **non supervisé** en deux parties : l'**encodeur** réduit l'image (ex. 784 → 392 → 196) en une **couche code** compacte, le **décodeur** (miroir) la reconstruit (196 → 392 → 784). On entraîne par propagation avant + **rétropropagation** en minimisant la **perte de reconstruction**. En test : encodage HL2 = w2·w1·X + B1 (le code = fichier compressé), décodage Y = w4·w3·HL2 + B2. Variante **convolutive (CAE)** pour les images. Le **VAE** encode une **distribution** (μ, σ) ; z = μ + σ·ε avec ε ~ N(0, 1) ; perte = reconstruction + **KL**(q(z|x) ∥ N(0, 1)), qui régularise l'espace latent. KL(P∥Q) = Σ P log(P/Q), non symétrique, nulle ssi P = Q. Limite des méthodes à débit fixe : un modèle par compromis R-D (d'où les méthodes à débit variable comme YOTO)." },
    ],
  });

  /* ───────────────────────── Chapitre 3 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "video3d",
    number: 3,
    title: "Vidéos 3D et cartes de profondeur",
    short: "Vidéo 3D",
    overview: "Vision 3D (3DTV, FTV, RV/RA), stéréoscopie, **représentations** CSV, MVV, V+D, MVD, **cartes de profondeur** (définition, propriétés, acquisition, stéréo-matching, z = f·b/d), **chaîne de transmission** avec synthèse de vue **DIBR**, compression des cartes de profondeur, **3D-HEVC** et ses **DMM**.",
    bigPicture: "La vidéo 3D donne la **profondeur** (3DTV) ou la **liberté de point de vue** (FTV). On transmet des **textures** (images couleur) et des **cartes de profondeur** (distance à la caméra). Le récepteur **synthétise** des vues virtuelles par **DIBR** (*Depth Image Based Rendering*).",
    bigPictureDiagram: M("Système de transmission de la vidéo 3D", `flowchart LR
  A["1️⃣ Acquisition<br/>textures + profondeur"] --> B["2️⃣ Compression<br/>encodeur texture + encodeur profondeur"]
  B --> C["3️⃣ Transmission"]
  C --> D["4️⃣ Décompression"]
  D --> E["5️⃣ Synthèse de vue<br/>algorithme DIBR"]
  E --> F["6️⃣ Affichage<br/>(la profondeur n'est pas affichée)"]`),
    sections: [
      {
        title: "Vision 3D et applications",
        simple: "**Vision 3D = stéréoscopie** : filmer avec une **double caméra** sous deux angles, puis **reconstruire** la 3D. Applications : **3DTV** (perception de la profondeur, immersion), **FTV** (*Free viewpoint TV* : naviguer en choisissant son point de vue, caméra virtuelle), **RV et RA**.",
        diagram: M("Deux usages de la vidéo 3D", `flowchart LR
  V(("🎬 Vidéo 3D"))
  V --> T["📺 3DTV<br/>sensation de profondeur"]
  V --> F["🎥 FTV<br/>point de vue libre,<br/>caméra virtuelle"]
  V --> R["🥽 RV / RA"]`),
      },
      {
        title: "Les 4 représentations de la vidéo 3D",
        simple: "On combine des **textures** et éventuellement des **profondeurs**.",
        table: {
          headers: ["Représentation", "Contenu", "Usage"],
          rows: [
            ["**CSV** (stéréoscopique)", "2 textures", "3DTV"],
            ["**MVV** (multi-vues)", "N textures", "3DTV, FTV"],
            ["**V+D** (vidéo + profondeur)", "1 texture + 1 profondeur", "3DTV, FTV"],
            ["**MVD** (multi-vues + profondeur)", "N textures + N profondeurs", "FTV, **moins d'occultations**"],
          ],
        },
        diagram: M("Du plus simple au plus riche", `flowchart LR
  A["CSV<br/>2 T"] --> B["MVV<br/>N T"] --> C["V+D<br/>1 T + 1 D"] --> D["MVD<br/>N T + N D"]
  D --> E["✅ moins de zones d'occultation"]`),
      },
      {
        title: "Cartes de profondeur",
        simple: "Image en **256 niveaux de gris**, de **même taille** que la texture. Chaque pixel donne la **distance à la caméra** du pixel de texture correspondant : clair = proche, sombre = loin.",
        diagram: M("Niveau de gris ↔ profondeur", `flowchart LR
  V["v ∈ 0…255"] --> F["1/z = (v / 255)·(1/z_near − 1/z_far) + 1/z_far"]
  F --> Z["z entre z_near (v = 255)<br/>et z_far (v = 0)"]`),
        points: [
          "Représentation **planaire par morceaux** : plans adjacents séparés par des **contours** de forme quelconque ; intensité **lisse** à l'intérieur ; discontinuités **nettes**.",
          "Erreurs dans les **régions lisses** : peu gênantes ; près des **contours** : dégradation **visible** des vues synthétisées → **préserver les discontinuités**.",
          "Acquisition : **temps de vol**, **scanner 3D**, ou estimation par **stéréo-matching** (logiciel **DERS**).",
        ],
      },
      {
        title: "Profondeur par stéréo-matching",
        simple: "On apparie chaque pixel de l'image gauche avec son correspondant dans l'image droite. Le décalage horizontal est la **disparité d**. Plus un objet est **proche**, plus sa disparité est **grande**.",
        diagram: M("Triangulation stéréo", `flowchart LR
  L["📷 Caméra gauche"] --- BASE["b : distance entre<br/>les centres optiques"] --- R["📷 Caméra droite"]
  L --> D["d : disparité<br/>(décalage du pixel)"]
  R --> D
  D --> Z["z = f · b / d<br/>f : focale"]`),
        examTip: "**z = f·b / d** : profondeur inversement proportionnelle à la disparité. d = 0 → objet à l'infini.",
      },
      {
        title: "Compression des cartes de profondeur et 3D-HEVC",
        simple: "Méthodes **avec transformation** (couches, sparsification, transformées adaptées aux contours, ondelettes à forme adaptative) et **sans transformation** (maillages, codage sans perte des contours + diffusion, quadtree optimisé R-D). **3D-HEVC** ajoute des **DMM** (*Depth Modelling Modes*) qui découpent un bloc de profondeur en deux régions pour **garder les contours nets**.",
        diagram: M("Les 4 modes DMM de 3D-HEVC", `flowchart TB
  D(("3D-HEVC : DMM"))
  D --> M1["Mode 1 : wedgelet explicite<br/>droite transmise"]
  D --> M2["Mode 2 : wedgelet prédit intra"]
  D --> M3["Mode 3 : wedgelet prédit<br/>depuis la texture (inter-composantes)"]
  D --> M4["Mode 4 : contour prédit<br/>depuis la texture (inter-composantes)"]`),
        points: [
          "**Wedgelet** = séparation d'un bloc par une **droite** ; **contour** = séparation de **forme quelconque**.",
        ],
      },
    ],
    cheatsheet: [
      { term: "3DTV / FTV", def: "Profondeur perçue / point de vue libre." },
      { term: "CSV", def: "2 textures (stéréo)." },
      { term: "MVV", def: "N textures." },
      { term: "V+D", def: "1 texture + 1 profondeur." },
      { term: "MVD", def: "N textures + N profondeurs ; moins d'occultations." },
      { term: "Carte de profondeur", def: "256 niveaux, même taille que la texture, distance à la caméra." },
      { term: "z", def: "1/z = (v/255)(1/z_near − 1/z_far) + 1/z_far." },
      { term: "Stéréo", def: "z = f·b / d." },
      { term: "DIBR", def: "Synthèse de vue à partir de texture + profondeur." },
      { term: "DMM", def: "Wedgelet (droite) ou contour ; explicite, intra, ou prédit depuis la texture." },
    ],
    mnemonics: [
      "« **Proche = clair = grande disparité** ».",
      "CSV → MVV → V+D → MVD : on ajoute d'abord des **vues**, puis de la **profondeur**, puis **les deux**.",
    ],
    flashcards: [
      { q: "Les 4 représentations de la vidéo 3D ?", a: "**CSV** (2 T), **MVV** (N T), **V+D** (1 T + 1 D), **MVD** (N T + N D)." },
      { q: "Quelle représentation a le moins d'occultations ?", a: "**MVD**." },
      { q: "Qu'est-ce qu'une carte de profondeur ?", a: "Image en **256 niveaux de gris**, de même taille que la texture, où chaque pixel donne la **distance à la caméra**." },
      { q: "Pourquoi préserver les contours des cartes de profondeur ?", a: "Les erreurs près des **discontinuités** dégradent **visiblement** les vues synthétisées." },
      { q: "Relation profondeur / disparité ?", a: "**z = f·b / d** (f focale, b base entre caméras, d disparité)." },
      { q: "Les 6 étapes de la chaîne 3D ?", a: "Acquisition, compression, transmission, décompression, **synthèse de vue (DIBR)**, affichage." },
      { q: "Wedgelet vs contour dans les DMM ?", a: "Wedgelet : bloc coupé par une **droite** ; contour : partition de **forme quelconque**." },
    ],
    quiz: [
      { q: "V+D contient :", options: ["2 textures", "1 texture et 1 profondeur", "N textures", "N textures et N profondeurs"], answer: 1, explain: "Vidéo plus profondeur." },
      { q: "Si la disparité double, la profondeur :", options: ["Double", "Est divisée par 2", "Ne change pas", "Est au carré"], answer: 1, explain: "z = f·b / d." },
      { type: "tf", q: "Les cartes de profondeur sont affichées au spectateur.", answer: false, explain: "Elles servent seulement à synthétiser les vues." },
      { q: "DERS sert à :", options: ["Compresser la texture", "Estimer la profondeur par stéréo-matching", "Afficher en 3D", "Coder en HEVC"], answer: 1, explain: "Depth Estimation Reference Software." },
      { q: "Le DMM mode 4 est :", options: ["Wedgelet explicite", "Wedgelet intra", "Contour prédit depuis la texture", "Wedgelet depuis la texture"], answer: 2, explain: "Inter-component-predicted contour." },
    ],
    written: [
      { q: "Présentez les représentations de la vidéo 3D et le rôle des cartes de profondeur dans la chaîne de transmission.", answer: "Représentations : **CSV** (2 textures, 3DTV), **MVV** (N textures), **V+D** (1 texture + 1 profondeur), **MVD** (N textures + N profondeurs, adapté à la FTV avec moins d'occultations). Une **carte de profondeur** est une image 256 niveaux de même taille que la texture, chaque pixel donnant la distance à la caméra (1/z = (v/255)(1/z_near − 1/z_far) + 1/z_far) ; elle est planaire par morceaux avec des contours nets qu'il faut préserver. Acquisition : temps de vol, scanner 3D, stéréo-matching (z = f·b/d, DERS). Chaîne : acquisition → compression (encodeurs texture et profondeur, 3D-HEVC avec DMM) → transmission → décompression → **synthèse de vues virtuelles par DIBR** → affichage (la profondeur n'est jamais affichée)." },
    ],
  });

  /* ───────────────────────── Chapitre 4 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "camera",
    number: 4,
    title: "Vision artificielle : modèle de caméra et calibrage",
    short: "Calibrage",
    overview: "**Projection perspective** (centre optique, axe optique, point principal), projection parallèle, irréversibilité avec une caméra et **triangulation** avec deux, **coordonnées homogènes**, caméra **sténopé**, les **3 transformations** (monde → caméra → capteur → pixels), paramètres **intrinsèques** et **extrinsèques**, **distorsions** (modèle R3D1P1) et **calibrage** (mire, 2np équations, Levenberg-Marquardt). Inclut l'exercice corrigé.",
    bigPicture: "Une caméra transforme chaque **point 3D visible** en un **point 2D** de l'image. Le **modèle sténopé** décrit cette projection par une matrice : des paramètres **extrinsèques** (où est la caméra) et **intrinsèques** (comment elle est faite). Le **calibrage** estime ces paramètres à partir d'une **mire** connue.",
    bigPictureDiagram: M("Les 3 transformations du modèle sténopé", `flowchart LR
  W["🌍 Point 3D<br/>repère monde Rw"] -->|"1️⃣ T (4 × 4) = R + t<br/>6 extrinsèques"| C["📷 Repère caméra Rc"]
  C -->|"2️⃣ P (3 × 4)<br/>focale f"| R["🎞️ Repère capteur (x, y)<br/>en mm"]
  R -->|"3️⃣ A (3 × 3)<br/>kx, ky, cx, cy, θ"| P["🔲 Pixels (u, v)"]`),
    sections: [
      {
        title: "Projection perspective",
        simple: "La caméra est au **centre de projection** (centre optique). Un point 3D **Q** et le centre définissent un **projecteur** (droite projective) ; son intersection avec le **plan image** donne **q**. L'**axe optique** passe par le centre, perpendiculaire au plan ; il coupe le plan au **point principal**.",
        diagram: M("Une ou deux caméras", `flowchart TB
  A["📷 Une caméra : 3D → 2D irréversible<br/>Q et R sur le même projecteur → même point p<br/>infinité de points 3D possibles"]
  B["📷📷 Deux caméras : réversible<br/>intersection des deux projecteurs<br/>= triangulation"]
  A --> B`),
        points: [
          "**Perspective** : tous les projecteurs passent par **un point** (centre de projection). **Parallèle** : projecteurs **parallèles**, le centre devient une **direction**.",
          "**Coordonnées homogènes** : (x, y) → (x, y, 1) en 2D, (X, Y, Z) → (X, Y, Z, 1) en 3D : rendent la projection **linéaire** (calcul matriciel).",
          "**Sténopé** (*pinhole*) : chambre noire, surface photosensible, trou de très faible diamètre.",
        ],
      },
      {
        title: "Paramètres intrinsèques et extrinsèques",
        simple: "Matrice de projection = **K·T**. **T** (extrinsèques) place la caméra dans le monde : rotation (3 angles d'**Euler** α, β, γ) + translation (tx, ty, tz) → **6 paramètres**. **K** (intrinsèques) décrit la caméra : **cx, cy, fx, fy, θ** → **5 paramètres**.",
        table: {
          headers: ["Paramètre", "Signification"],
          rows: [
            ["**f**", "Focale (quelques mm à quelques centaines)"],
            ["**kx, ky**", "Pixels par unité de longueur du capteur (kx = ky si pixels carrés)"],
            ["**fx = f·kx, fy = f·ky**", "Focale exprimée en **pixels**"],
            ["**cx, cy**", "Point principal en pixels (≈ centre de l'image)"],
            ["**θ**", "Non-orthogonalité lignes/colonnes (skew), en pratique π/2"],
          ],
        },
        diagram: M("Matrice de projection simplifiée (θ = π/2)", `flowchart LR
  K["K = [fx 0 cx 0 ; 0 fy cy 0 ; 0 0 1 0]<br/>(3 × 4)"] --> X["× T (4 × 4) = [R t ; 0 1]"]
  X --> U["(u, v, 1) ∝ K·T·(X, Y, Z, 1)"]`),
        examTip: "Les intrinsèques **ne changent pas** quand on déplace la caméra : seuls les extrinsèques changent.",
      },
      {
        title: "Distorsions et modèle R3D1P1",
        simple: "Le sténopé est une caméra **idéale**. Une vraie optique ajoute des distorsions **radiales** (ex. barillet), de **décentrage** et **prismatiques**. Le modèle **R3D1P1** ajoute **7 paramètres** de distorsion (3 radiaux, décentrage, prismatique), comptés avec les intrinsèques.",
        diagram: M("Inconnues du calibrage R3D1P1", `flowchart LR
  I["5 intrinsèques"] --> TOT["12 + 6n inconnues"]
  D["7 distorsions"] --> TOT
  E["6 extrinsèques × n vues"] --> TOT
  EQ["Mire : p points × n vues<br/>= 2np équations"] --> COND{"2np ≥ 12 + 6n ?"}
  TOT --> COND`),
      },
      {
        title: "Calibrage",
        simple: "Estimer la relation entre les **coordonnées 3D** des points et leurs **projections 2D**. Méthode standard : acquérir **n images** d'une **mire** de **p points** connus, déplacée librement. On minimise la somme des distances entre points **projetés** par le modèle et points **extraits** de l'image : **ajustement de faisceaux**, résolu par **Levenberg-Marquardt**.",
        diagram: M("Procédure de calibrage", `flowchart TB
  A["🧩 Mire connue : p points 3D<br/>ex. n = 6 vues, p = 64"] --> B["📷 n images, mire déplacée"]
  B --> C["Extraire les p points image par vue"]
  C --> D["Minimiser Σ distance(projeté, extrait)<br/>θ = (k, d, R₁…ₙ, t₁…ₙ)"]
  D --> E["Levenberg-Marquardt → K, distorsions, poses"]`),
      },
      {
        title: "Exercice corrigé",
        simple: "Les quatre questions types à savoir refaire.",
        table: {
          headers: ["Question", "Réponse"],
          rows: [
            ["Faut-il ré-estimer les intrinsèques si on déplace la caméra ?", "**Non** : ils ne dépendent ni de la position ni de l'orientation"],
            ["Capteur 6,4 × 4,8 mm, 800 × 600 px, focale 25 mm : kx ?", "kx = ky = 800 / 6,4 = 600 / 4,8 = **125 mm⁻¹**"],
            ["fx ?", "fx = fy = 125 × 25 = **3125 pixels**"],
            ["R3D1P1 avec 4 vues d'une mire de 4 points ?", "**Non** : 2np = 32 équations pour 12 + 6×4 = **36** inconnues"],
            ["800 × 800, capteur carré : cx = 225, cy = 280, fx = 3250, fy = 4510. Suspect ?", "On attend **cx = cy = 400** (centre) et **fx = fy** (pixels carrés)"],
          ],
        },
      },
    ],
    cheatsheet: [
      { term: "Axe optique", def: "Passe par le centre optique, perpendiculaire au plan image." },
      { term: "Point principal", def: "Intersection de l'axe optique et du plan image (cx, cy)." },
      { term: "Une caméra", def: "3D → 2D irréversible." },
      { term: "Deux caméras", def: "Réversible par triangulation." },
      { term: "Homogènes", def: "Ajouter une coordonnée 1 pour linéariser la projection." },
      { term: "Extrinsèques", def: "6 : α, β, γ (Euler) + tx, ty, tz." },
      { term: "Intrinsèques", def: "5 : cx, cy, fx, fy, θ." },
      { term: "fx", def: "f × kx (focale en pixels)." },
      { term: "R3D1P1", def: "+ 7 paramètres de distorsion." },
      { term: "Calibrage", def: "2np équations, 12 + 6n inconnues ; Levenberg-Marquardt." },
    ],
    mnemonics: [
      "« **Ex**trinsèque = **ex**térieur (où est la caméra) ; **In**trinsèque = **in**térieur (comment elle est faite) ».",
      "Compte du calibrage : « **5 + 7 = 12**, plus **6 par vue** ».",
    ],
    flashcards: [
      { q: "Pourquoi une seule caméra ne permet pas de retrouver la 3D ?", a: "Tous les points d'un même **projecteur** donnent le même pixel : **infinité** de points 3D possibles." },
      { q: "Les 3 transformations du modèle sténopé ?", a: "**Monde → caméra** (R, t), **caméra → capteur** (focale), **capteur → pixels** (kx, ky, cx, cy, θ)." },
      { q: "Les 5 paramètres intrinsèques ?", a: "**cx, cy, fx, fy, θ**." },
      { q: "Les 6 paramètres extrinsèques ?", a: "Les angles d'Euler **α, β, γ** et la translation **tx, ty, tz**." },
      { q: "Capteur 6,4 mm pour 800 px, focale 25 mm : fx ?", a: "kx = 125 mm⁻¹ → **fx = 3125 px**." },
      { q: "Équations et inconnues pour calibrer R3D1P1 avec n vues de p points ?", a: "**2np** équations, **12 + 6n** inconnues." },
      { q: "Algorithme d'optimisation du calibrage ?", a: "**Levenberg-Marquardt** (ajustement de faisceaux)." },
    ],
    quiz: [
      { q: "Avec 6 vues d'une mire de 64 points, le nombre d'équations est :", options: ["384", "768", "48", "128"], answer: 1, explain: "2 × 6 × 64." },
      { q: "Déplacer la caméra change :", options: ["Les intrinsèques", "Les extrinsèques", "Les distorsions", "La focale"], answer: 1, explain: "Position et orientation." },
      { q: "Capteur 5,12 mm pour 512 px : kx =", options: ["10 mm⁻¹", "100 mm⁻¹", "1000 mm⁻¹", "51,2 mm⁻¹"], answer: 1, explain: "512 / 5,12." },
      { type: "tf", q: "En projection parallèle, tous les projecteurs passent par un même point.", answer: false, explain: "Ils sont parallèles ; c'est la projection perspective qui a un centre." },
      { q: "Pour une caméra 1000 × 800 bien réglée, on attend cx ≈", options: ["400", "500", "800", "1000"], answer: 1, explain: "Centre de l'image horizontalement." },
    ],
    written: [
      { q: "Décrivez le modèle sténopé et la procédure de calibrage d'une caméra.", answer: "Le **sténopé** modélise la caméra par une projection perspective : tout point 3D M est projeté en m via trois transformations : 1) **monde → caméra** : T (4 × 4) = rotation R (angles d'Euler α, β, γ) + translation t : **6 extrinsèques** ; 2) **caméra → capteur** : P (3 × 4) avec la focale f ; 3) **capteur → pixels** : A (3 × 3) avec kx, ky (pixels/mm), cx, cy (point principal), θ (skew, π/2 en pratique). Matrice de projection K·T, **5 intrinsèques** (cx, cy, fx = f·kx, fy = f·ky, θ). Distorsions radiales, de décentrage, prismatiques : modèle **R3D1P1** (+7 paramètres). **Calibrage** : n images d'une mire de p points connus déplacée librement ; 2np équations pour 12 + 6n inconnues ; minimiser la somme des distances entre projections du modèle et points extraits (ajustement de faisceaux, **Levenberg-Marquardt**). Vérifications : cx, cy ≈ centre, fx = fy pour pixels carrés." },
    ],
  });

  /* ───────────────────────── Chapitre 5 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "pose",
    number: 5,
    title: "Estimation de pose et transfert de mouvement",
    short: "Estimation de pose",
    overview: "Définition et étapes de l'**estimation de pose**, différence avec la détection, suivi multi-frame, multi-pose, approches **bottom-up / top-down**, défis, pose des **objets** (voitures), pose **humaine** (2D vs 3D, modèles cinématique / planaire / volumétrique, applications RA/RV), pose des **animaux** (défis, datasets), métrique **OKS** et **YOLOv8-pose**.",
    bigPicture: "L'estimation de pose **localise la position et l'orientation** d'une entité en détectant et suivant ses **points clés** (articulations, coins d'une voiture…). En RA/RV, elle sert à **transférer** les mouvements réels à des avatars et à **contrôler** des entités virtuelles.",
    bigPictureDiagram: M("Estimation de pose en deux étapes", `flowchart LR
  I["🖼️ Image / vidéo"] --> B["📦 Boîte englobante<br/>autour de l'entité"]
  B --> K["📍 Points clés<br/>articulations, repères"]
  K --> S["🦴 Squelette / pose"]
  S --> A["🥽 Usage : avatar RV,<br/>objet RA, analyse du mouvement"]`),
    sections: [
      {
        title: "Approches et défis",
        simple: "**Bottom-up** : détecter **d'abord toutes les articulations**, puis les **regrouper** en poses. **Top-down** : **détecter d'abord** les personnes (boîtes), puis estimer les articulations **dans chaque boîte**.",
        diagram: M("Bottom-up vs top-down", `flowchart TB
  subgraph BU["⬆️ Bottom-up"]
    B1["Toutes les articulations"] --> B2["Regroupement en squelettes"]
  end
  subgraph TD["⬇️ Top-down"]
    T1["Détection des personnes"] --> T2["Articulations dans chaque boîte"]
  end`),
        points: [
          "En **vidéo** (*multi-frame*) : suivi + **ID** par entité. **Multi-instance** et pose de **foules** (*crowd pose*).",
          "Défis : **occlusions** des points clés, mouvements **rapides**, articulations **petites**, **vêtements**, **éclairage**, **fond**, **bruit**, besoin de **temps réel**.",
          "Différence avec la détection d'objets : la détection donne une **boîte** ; la pose donne en plus les **points clés** et leur orientation.",
        ],
      },
      {
        title: "Pose des objets et pose humaine",
        simple: "**Objets** (ex. voiture) : conduite autonome, **stationnement automatique**, surveillance du trafic, **ADAS**, surveillance de parkings, remorquage automatisé. **Humains (HPE)** : 2D (positions des points clés dans l'image) ou **3D** (articulations en 3D, **maillage** du corps, avec cartes de profondeur…).",
        table: {
          headers: ["Modèle du corps", "Basé sur", "Usage"],
          rows: [
            ["**Cinématique**", "Squelette (articulations + orientations des membres)", "2D et 3D ; peu de texture/forme"],
            ["**Planaire**", "Contours (rectangles approximant le corps)", "2D"],
            ["**Volumétrique**", "Maillage 3D (ex. **GHUM**, 60 000 scans)", "3D"],
          ],
        },
        diagram: M("Pose humaine en RA / RV", `flowchart LR
  H["🧍 Pose de l'utilisateur"] --> T["🔁 Transfert et reproduction<br/>du mouvement par l'avatar"]
  H --> C["🎮 Contrôle des entités virtuelles<br/>bien placées en RV et en RA"]`),
      },
      {
        title: "Pose des animaux",
        simple: "Usages : comportement et **bien-être** animal, conservation de la faune, surveillance, phénotypage ; en RV/RA : éducation, jeux, **thérapie** virtuelle, formation des vétérinaires, zoos virtuels.",
        points: [
          "Défi : chez l'humain, apparence et points clés se ressemblent d'une personne à l'autre ; chez l'animal ils **varient fortement d'une espèce à l'autre**.",
          "**Peu de datasets**, et **petits**. Mono-catégorie (cheval, zèbre, macaque, mouche, tigre, Stanford Dogs) : faible **généralisation**. Multi-catégories : **Animal-Pose, Animal Kingdom, AP-10K, APT-36K, APTv2** (souvent sans annotation temporelle).",
        ],
        diagram: M("Pourquoi c'est plus dur que l'humain", `flowchart LR
  A["🐾 Espèces très différentes"] --> R["❌ Généralisation limitée"]
  B["📉 Datasets rares et petits"] --> R
  C["⏱️ Peu d'annotations temporelles"] --> R2["❌ Suivi de pose difficile"]`),
      },
      {
        title: "Évaluation (OKS) et YOLOv8-pose",
        simple: "**OKS** (*Object Keypoint Similarity*) : sorte de **moyenne pondérée** des distances entre points prédits et vérité terrain, normalisée par la **taille de l'objet**, en ignorant les points non labellisés. 1 = parfait.",
        diagram: M("Architecture de YOLOv8-pose", `flowchart LR
  I["🖼️ Image"] --> B["🦴 Backbone (Darknet)<br/>extraction des caractéristiques"]
  B --> N["🔀 Neck<br/>fusion multi-échelles"]
  N --> H["🎯 Head<br/>boîtes, classes, points clés"]`),
        points: [
          "OKS = Σᵢ exp(−dᵢ² / (2·s²·kᵢ²))·[vᵢ > 0] / Σᵢ [vᵢ > 0] ; dᵢ distance, s échelle de l'objet, kᵢ constante par point clé, vᵢ visibilité.",
          "**YOLOv8** : dernière version (Ultralytics) des détecteurs temps réel *You Only Look Once*.",
          "Autres méthodes : **OpenPose**, **HRNet**, DeepCut, **AlphaPose**, DeepPose, PoseNet, DensePose, ViTPose.",
        ],
      },
    ],
    cheatsheet: [
      { term: "Estimation de pose", def: "Localiser position + orientation via des points clés." },
      { term: "Étapes", def: "Boîte englobante puis points clés." },
      { term: "Bottom-up", def: "Articulations d'abord, regroupement ensuite." },
      { term: "Top-down", def: "Détection d'abord, articulations par boîte." },
      { term: "HPE 2D / 3D", def: "Points dans l'image / articulations et maillage 3D." },
      { term: "Modèles", def: "Cinématique (squelette), planaire (contours), volumétrique (maillage)." },
      { term: "OKS", def: "Similarité des points clés pondérée par l'échelle." },
      { term: "YOLOv8-pose", def: "Backbone (Darknet), neck (multi-échelles), head (boîtes, points)." },
    ],
    mnemonics: [
      "**Bottom-up** = « des **briques** (articulations) vers la **maison** (personne) » ; **top-down** = « de la maison vers les briques ».",
      "Modèles du corps « **C-P-V** » : **C**inématique = **C**harpente, **P**lanaire = **P**apier découpé, **V**olumétrique = **V**olume.",
    ],
    flashcards: [
      { q: "Les deux étapes de l'estimation de pose ?", a: "Dessiner une **boîte englobante**, puis détecter les **points clés**." },
      { q: "Bottom-up vs top-down ?", a: "Bottom-up : toutes les **articulations** puis regroupement. Top-down : **détection** des entités puis articulations dans chaque boîte." },
      { q: "Les 3 modèles du corps humain ?", a: "**Cinématique** (squelette), **planaire** (contours, 2D), **volumétrique** (maillage 3D)." },
      { q: "Usages de la pose humaine en RA/RV ?", a: "**Transfert** du mouvement à des entités virtuelles et **contrôle** de ces entités." },
      { q: "Pourquoi la pose animale est-elle difficile ?", a: "Grande variabilité **entre espèces**, datasets **rares et petits**, peu d'annotations **temporelles**." },
      { q: "Que mesure l'OKS ?", a: "L'**exactitude** des points clés : moyenne pondérée des distances prédits/vérité, normalisée par la **taille** de l'objet." },
      { q: "Les 3 blocs de YOLOv8-pose ?", a: "**Backbone** (extraction), **neck** (fusion multi-échelles), **head** (boîtes, classes, points clés)." },
    ],
    quiz: [
      { q: "OpenPose détecte d'abord toutes les articulations puis les regroupe : c'est une approche :", options: ["Top-down", "Bottom-up", "Volumétrique", "Planaire"], answer: 1, explain: "Des parties vers les personnes." },
      { q: "Le modèle planaire sert surtout à :", options: ["La 3D", "La 2D", "Les animaux", "Le maillage"], answer: 1, explain: "Rectangles approximant les contours." },
      { q: "Dans YOLOv8, le neck sert à :", options: ["Prédire les boîtes", "Fusionner les échelles", "Charger l'image", "Calculer l'OKS"], answer: 1, explain: "Entre backbone et head." },
      { type: "tf", q: "AP-10K est un dataset multi-espèces d'animaux.", answer: true, explain: "Avec Animal-Pose, Animal Kingdom, APT-36K." },
      { q: "Lequel n'est PAS un défi de la pose humaine ?", options: ["Occlusions", "Vêtements", "Éclairage", "Compression JPEG du code"], answer: 3, explain: "Les autres sont listés en cours." },
    ],
    written: [
      { q: "Présentez l'estimation de pose humaine : approches, modèles, défis et évaluation.", answer: "Objectif : localiser position et orientation d'une personne via ses **points clés** (boîte englobante puis points clés), en image ou en vidéo (suivi + IDs), pour une ou plusieurs personnes. Approches : **bottom-up** (articulations puis regroupement) et **top-down** (détection puis articulations par boîte). 2D (points dans l'image) ou 3D (articulations 3D, maillage). Modèles : **cinématique** (squelette, 2D/3D), **planaire** (rectangles/contours, 2D), **volumétrique** (maillage, ex. GHUM). Défis : occlusions, mouvements rapides, petites articulations, vêtements, éclairage, fond, bruit, temps réel. Évaluation : **OKS** (distances pondérées par l'échelle). Modèle : **YOLOv8-pose** (backbone Darknet, neck multi-échelles, head boîtes + points clés) ; autres : OpenPose, HRNet, AlphaPose. Usage en RA/RV : transfert et contrôle du mouvement d'avatars." },
    ],
  });

  /* ───────────────────────── Chapitre 6 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "rv",
    number: 6,
    title: "IHM et fondements de la réalité virtuelle",
    short: "IHM et RV",
    overview: "L'**IHM** (définitions, ergonomie, avantages, limites), l'**évolution des interactions** (graphique, hypertexte, WYSIWYG, manipulation directe, multimodale, RV, RA), les **définitions de la RV** (Burdea : 3I, Gigante, Slater, Arnaldi), ses **caractéristiques** (environnement virtuel, immersion, interaction, temps réel), **bénéfices**, pluridisciplinarité, applications et **historique**.",
    bigPicture: "L'IHM a évolué de la **ligne de commande** vers des interfaces de plus en plus **naturelles** : menus, liens, WYSIWYG, glisser-déposer, voix + geste… jusqu'à la **réalité virtuelle**, où l'ordinateur **entoure** complètement l'utilisateur, et la **réalité augmentée**, où il **enrichit** le monde réel.",
    bigPictureDiagram: M("Évolution des types d'interaction", `flowchart LR
  A["🖥️ Interfaces graphiques<br/>menus, formulaires"] --> B["🔗 Hypertexte<br/>liens, nœuds"]
  B --> C["📝 WYSIWYG"]
  C --> D["🖱️ Manipulation directe<br/>métaphores, icônes"]
  D --> E["🗣️ Multimodale<br/>voix + geste, tactile"]
  E --> F["🥽 Réalité virtuelle"]
  E --> G["📱 Réalité augmentée"]`),
    sections: [
      {
        title: "L'IHM : définitions, avantages, limites",
        simple: "**IHM** = Interface (ou Interaction) Homme-Machine : l'ensemble des **dispositifs matériels et logiciels** qui permettent à un utilisateur de communiquer avec une application. Objectif : des systèmes **ergonomiques** (confort et sécurité pour le plus grand nombre), **conviviaux** (faciles), **interactifs** et **efficaces**.",
        table: {
          headers: ["Adapter l'application à…", "Exemples"],
          rows: [
            ["L'utilisateur", "Âge, handicap ; novice ou expert ; culture (sens d'écriture, dates, couleurs)"],
            ["Le contexte", "Loisirs : attrayant ; industrie : productivité ; systèmes critiques : **risque zéro**"],
            ["La tâche", "Répétitive, régulière, occasionnelle"],
            ["Les contraintes techniques", "Mémoire, dispositifs d'entrée-sortie"],
          ],
        },
        points: [
          "Limites : l'interaction représente **plus de 50 %** du coût de développement et jusqu'à **80 %** du code.",
          "Ce n'est **pas** une affaire d'esthétique ou d'intuition : c'est **difficile, long, coûteux**, il faut une approche **précoce, méthodique, itérative, expérimentale**.",
        ],
      },
      {
        title: "Les styles d'interaction",
        simple: "Chaque style a rapproché l'informatique du monde réel.",
        table: {
          headers: ["Style", "Idée"],
          rows: [
            ["**Graphique**", "Sélectionner une commande dans un **menu** et remplir un **formulaire**"],
            ["**Hypertexte**", "Liens entre **nœuds** (pages) ; avant/arrière, accès par adresse"],
            ["**WYSIWYG**", "Affichage **conforme à l'impression** (« tel affichage, tel résultat »)"],
            ["**Manipulation directe**", "**Métaphores** du réel : icône = fichier, glisser = déplacer ; représentation permanente"],
            ["**Multimodale**", "Combiner voix (« mets ça ici ») + geste, deux mains, écriture"],
            ["**RV**", "Immersion dans un monde **entièrement synthétique**, avatar"],
            ["**RA**", "Virtuel **superposé** au réel en temps réel"],
          ],
        },
        diagram: M("Place de l'ordinateur selon l'interface", `flowchart TB
  G["🖥️ Interface classique<br/>interaction machine séparée du monde réel"]
  V["🥽 RV<br/>l'ordinateur entoure l'utilisateur,<br/>le monde réel disparaît"]
  A["📱 RA<br/>le monde réel est augmenté<br/>par l'ordinateur"]`),
      },
      {
        title: "Définitions de la réalité virtuelle",
        simple: "Pas de définition unique. À retenir : **Burdea (1993)** : une interface de **simulation en temps réel** avec **interactions multisensorielles** (vision, odorat, toucher, goût, audition), autour du triptyque **Immersion, Interaction, Imagination**.",
        diagram: M("Le triptyque 3I de Burdea", `flowchart TB
  RV(("🥽 RV"))
  RV --> I1["🌊 Immersion"]
  RV --> I2["🤝 Interaction"]
  RV --> I3["💭 Imagination"]`),
        points: [
          "**Gigante (1993)** : l'illusion de **participer** à un environnement synthétique plutôt que de l'observer ; casque stéréo, suivi du corps, son.",
          "**Slater (1994)** : le Moi perçoit l'information sensorielle comme corrélée à une réaction **proprioceptivement valide** de son corps.",
          "**Von Schweber (1995)** : un **clone** de la réalité physique.",
          "**Arnaldi (2003)** : simuler le comportement d'**entités 3D** en interaction **temps réel** entre elles et avec des utilisateurs en **immersion pseudo-naturelle** via des canaux **sensori-moteurs**.",
          "L'utilisateur est un **acteur**, pas un spectateur.",
        ],
      },
      {
        title: "Caractéristiques et bénéfices",
        simple: "Un système de RV vise l'**immersion** et l'**interaction** en **temps réel** dans un **environnement virtuel (EV)** 3D.",
        table: {
          headers: ["Caractéristique", "Sens"],
          rows: [
            ["**EV**", "Environnement 3D produit par synthèse d'images"],
            ["**Immersion**", "Sensation de **présence** : réagir physiquement, physiologiquement, émotionnellement"],
            ["**Interaction**", "Manipuler, naviguer dans l'EV"],
            ["**Temps réel**", "Pas de **latence** entre l'action et la réponse"],
          ],
        },
        diagram: M("Bénéfices de la RV", `flowchart TB
  B(("✅ Bénéfices"))
  B --> C["🏗️ Aide à la conception<br/>voitures, architecture : coût, temps"]
  B --> V["🔬 Visualisation scientifique<br/>artère, molécule"]
  B --> S["🎯 Simulation de situations<br/>militaire, pilotage, chirurgie, phobies"]`),
        points: [
          "Domaine **pluridisciplinaire** : informatique, électronique, algorithmique, sciences cognitives, IHM, arts, robotique.",
          "Applications : santé, sport, militaire, construction, formation, jeux.",
        ],
      },
      {
        title: "Historique de la RV",
        simple: "Les dates clés.",
        diagram: M("Frise de la RV", `flowchart TB
  A["1962 · Morton Heilig : Sensorama<br/>balade simulée : stéréo, son, siège vibrant, odeurs"] --> B["1966 · Ivan Sutherland : 1er visiocasque<br/>« épée de Damoclès » accrochée au plafond"]
  B --> C["1970 · Daniel Vickers : stéréoscopie<br/>+ capteur d'orientation de la tête"]
  C --> D["1973 · Evans and Sutherland<br/>1er simulateur de vol (armée US)"]
  D --> E["1980 · Jaron Lanier : terme « Virtual Reality »<br/>1981 · DataGlove (Zimmerman et Lanier)"]
  E --> F["1981 · casque LCD NASA VIVED<br/>1989 · PowerGlove (Nintendo)"]
  F --> G["1991 · CAVE<br/>cube de 6 écrans rétroprojetés"]`),
      },
    ],
    cheatsheet: [
      { term: "IHM", def: "Dispositifs matériels et logiciels pour interagir avec une application." },
      { term: "Ergonomique", def: "Confort et sécurité pour le plus grand nombre." },
      { term: "Coût IHM", def: "Plus de 50 % du coût, jusqu'à 80 % du code." },
      { term: "WYSIWYG", def: "Ce que vous voyez est ce que vous obtenez." },
      { term: "Manipulation directe", def: "Métaphores du réel, actions physiques directes." },
      { term: "Burdea 3I", def: "Immersion, Interaction, Imagination." },
      { term: "Caractéristiques RV", def: "EV, immersion, interaction, temps réel." },
      { term: "Sensorama", def: "1962, Morton Heilig, premier système de RV." },
      { term: "Sutherland", def: "1966, premier visiocasque." },
      { term: "CAVE", def: "1991, cube de 6 écrans." },
    ],
    mnemonics: [
      "Burdea : « les **3 I** » = **I**mmersion, **I**nteraction, **I**magination.",
      "Historique : « **S**ensorama (62), **S**utherland (66), **V**ickers (70), **L**anier (80), **C**AVE (91) ».",
    ],
    flashcards: [
      { q: "Définition de l'IHM ?", a: "L'ensemble des **dispositifs matériels et logiciels** permettant à un utilisateur d'interagir avec une application informatique." },
      { q: "Part de l'IHM dans un développement ?", a: "Plus de **50 %** du coût et jusqu'à **80 %** du code." },
      { q: "Caractéristiques des interfaces à manipulation directe ?", a: "**Représentation permanente** des objets et **actions physiques directes** au lieu d'une syntaxe." },
      { q: "Le triptyque de Burdea ?", a: "**Immersion, Interaction, Imagination**." },
      { q: "Les 4 caractéristiques d'un système de RV ?", a: "**Environnement virtuel**, **immersion**, **interaction**, **temps réel**." },
      { q: "Les 3 bénéfices de la RV ?", a: "**Aide à la conception**, **visualisation scientifique**, **simulation de situations**." },
      { q: "Qui a inventé le premier visiocasque ?", a: "**Ivan Sutherland** (1966), surnommé l'« épée de Damoclès »." },
      { q: "Qui a introduit le terme « Virtual Reality » ?", a: "**Jaron Lanier** (1980)." },
    ],
    quiz: [
      { q: "Le premier système de RV (1962) est :", options: ["Le CAVE", "Sensorama", "DataGlove", "VIVED"], answer: 1, explain: "Morton Heilig." },
      { q: "Le CAVE est :", options: ["Un gant", "Un casque", "Un cube d'écrans rétroprojetés", "Un simulateur de vol"], answer: 2, explain: "1991." },
      { q: "« Mets ça ici » avec un geste est une interaction :", options: ["WYSIWYG", "Hypertexte", "Multimodale", "Graphique"], answer: 2, explain: "Voix + geste." },
      { type: "tf", q: "En RV, l'utilisateur garde l'interaction avec le monde réel.", answer: false, explain: "C'est la RA ; en RV le monde réel disparaît." },
      { q: "Les 3I de Burdea sont :", options: ["Image, Infographie, Interface", "Immersion, Interaction, Imagination", "Intégration, Innovation, Information", "Illusion, Immersion, Interface"], answer: 1, explain: "Triptyque de la RV." },
    ],
    written: [
      { q: "Définissez la réalité virtuelle et présentez ses caractéristiques et bénéfices.", answer: "Pas de définition unique. **Burdea** : interface de simulation temps réel avec interactions via plusieurs canaux sensoriels (vision, ouïe, toucher, odorat, goût), triptyque **Immersion – Interaction – Imagination**. **Arnaldi** : simuler dans un monde virtuel le comportement d'entités 3D en interaction temps réel entre elles et avec des utilisateurs en immersion pseudo-naturelle via des canaux sensori-moteurs. **Caractéristiques** : environnement virtuel 3D (synthèse d'images), **immersion** (présence, réactions réelles à des stimuli virtuels), **interaction** (navigation, manipulation), **temps réel** (pas de latence). L'utilisateur est acteur. **Bénéfices** : aide à la conception (voitures, architecture : économie, gain de temps), visualisation scientifique (médecine, chimie), simulation de situations (militaire, pilotage, chirurgie, thérapie des phobies). Domaine pluridisciplinaire. Historique : Sensorama 1962, Sutherland 1966, Lanier 1980, CAVE 1991." },
    ],
  });

  /* ───────────────────────── Chapitre 7 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "interaction",
    number: 7,
    title: "Interaction 3D et dispositifs de RV",
    short: "Interaction et dispositifs",
    overview: "Les 4 tâches d'interaction en RV (**navigation, sélection, manipulation, contrôle du système**) et leurs techniques (marche, tapis, WIM, regard, torse, chemin dessiné ; préhension, ray casting, spotlight, ouverture, **GoGo**, regard, voix, menus), puis les **dispositifs** : sens humains, **HMD**, haptique, **tracking** (chaperone, room-scale), audio 3D, odeurs, goût, interfaces sensori-motrices et outils de développement.",
    bigPicture: "Sur un PC, on interagit en **WIMP** (fenêtres, icônes, menus, pointeur). En RV, l'utilisateur doit **se déplacer** (navigation), **désigner** (sélection), **déplacer/orienter** (manipulation) et **régler** le système (contrôle), avec des **dispositifs** qui captent ses mouvements et stimulent le plus de **sens** possible.",
    bigPictureDiagram: M("WIMP vs RV", `flowchart LR
  W["🖥️ WIMP<br/>saisie, sélection, déclenchement,<br/>défilement, arguments, transformation"] -->|"en 3D"| R["🥽 RV"]
  R --> N["🚶 Navigation"]
  R --> S["👆 Sélection"]
  R --> M["✋ Manipulation"]
  R --> C["⚙️ Contrôle du système"]`),
    sections: [
      {
        title: "Navigation",
        simple: "Se **déplacer** dans l'environnement virtuel. Quatre familles.",
        diagram: M("Techniques de navigation", `flowchart TB
  N(("🚶 Navigation"))
  N --> P["Mouvements physiques<br/>marche réelle, marche sur place,<br/>tapis, mouvements de tête, vélo,<br/>carrelages robotiques"]
  N --> V["Contrôle du point de vue<br/>caméra dans la main, WIM (monde miniature)"]
  N --> D["Indication de la direction<br/>regard, doigt pointé, torse"]
  N --> PL["Planifiée<br/>chemin dessiné, points de passage"]`),
        table: {
          headers: ["Technique", "✅", "❌"],
          rows: [
            ["**Marche réelle**", "Simple, naturelle, bonne présence", "Limitée à la pièce, aux câbles ; pas de vol ni téléportation"],
            ["**Marche sur place**", "Petits espaces", "Moins de présence, reconnaissance des pieds"],
            ["**Tapis de marche**", "Marche réelle en espace limité", "Changements de direction brutaux, risque de chute"],
            ["**Regard**", "Simple (bouton + joystick)", "Impossible de regarder ailleurs en avançant"],
            ["**Doigt pointé**", "Regard et déplacement séparés", "Mains occupées"],
            ["**Torse**", "Regarder ailleurs + mains libres", "Difficile de monter/descendre"],
            ["**WIM**", "Vue d'ensemble, on déplace son avatar miniature", "Précision limitée"],
          ],
        },
      },
      {
        title: "Sélection",
        simple: "**Désigner et valider** un objet avant de le manipuler. Locale (à portée de main), **distante**, **dirigée**, par **commande vocale**, dans une **liste**.",
        diagram: M("Techniques de sélection", `flowchart TB
  S(("👆 Sélection"))
  S --> L["Locale<br/>préhension (main), monde miniature"]
  S --> D["Distante<br/>curseur 3D, ray casting, pointeur flexible,<br/>spotlight (cône), ouverture, GoGo"]
  S --> DI["Dirigée<br/>doigt, regard, torse,<br/>coordonnées, relative (« à gauche de la voiture »)"]
  S --> V["Vocale<br/>nommer l'objet"]
  S --> LI["Liste<br/>menus"]`),
        points: [
          "**Ray casting** : un rayon part de la main ; l'objet touché s'attache au bout. **Spotlight** : rayon **conique** pour les petits objets lointains (risque d'en prendre plusieurs). **Ouverture** : l'utilisateur règle l'angle du cône.",
          "**GoGo** : le bras virtuel s'allonge : **Rv = Rr** si Rr < D, sinon **Rv = Rr + k·(Rr − D)²** (D distance seuil, k coefficient).",
          "**Regard** : intuitif, précis, rapide ; on confirme en fixant, on désélectionne en regardant ailleurs ; mais la vue est mobilisée.",
          "**Vocale** : ambiguë si plusieurs objets ont le même nom ; il faut connaître les noms.",
        ],
      },
      {
        title: "Manipulation et contrôle du système",
        simple: "**Manipulation** : **positionner et orienter** l'objet sélectionné ; elle utilise les **mêmes techniques** que la sélection, souvent enchaînées sans transition. **Contrôle du système** : paramétrer l'application.",
        diagram: M("Contrôle du système", `flowchart LR
  C(("⚙️ Contrôle"))
  C --> G["Outils graphiques<br/>2D : WIMP ; 3D : widgets 3D"]
  C --> P["Outils physiques<br/>dispositifs portables"]
  C --> V["Reconnaissance vocale<br/>et gestuelle"]`),
      },
      {
        title: "Les sens et les interfaces visuelles",
        simple: "Plus on stimule de **sens**, meilleure est l'immersion. Part des sens : **vision 70 %**, ouïe 20 %, odorat 5 %, toucher 4 %, goût 1 %.",
        diagram: M("Casques (HMD)", `flowchart TB
  H(("🥽 HMD"))
  H --> M["📱 Mobile VR : le smartphone est l'écran<br/>Google Cardboard (carton, très bon marché)"]
  H --> D["🎧 Casques dédiés<br/>Oculus Rift, Gear VR (Samsung),<br/>HTC Vive (Valve), PlayStation VR"]
  M --> P["✅ Simple, peu cher, mobile, immersion totale<br/>❌ faible résolution"]`),
      },
      {
        title: "Haptique, suivi de mouvement, son, odeur, goût",
        simple: "Les autres canaux sensoriels et le **tracking**.",
        table: {
          headers: ["Interface", "Exemples"],
          rows: [
            ["**Haptique** (toucher, retour de force)", "Combinaison **Teslasuit** (électrostimulation : froid, chaleur, pluie, pression) ; exosquelette de main **Dexmo** ; manettes Oculus Touch, gants Manus VR"],
            ["**Suivi de mouvement**", "Objets suivis (LED IR, lasers, accéléromètres) + au moins **2 caméras** + **hôte** qui calcule la 3D ; précision **millimétrique**"],
            ["**Audio 3D**", "Sons localisés en direction **et** en distance ; écouteurs ou casques"],
            ["**Odeurs**", "**Vaqso** : cartouches sous le casque, déclenchées par le code"],
            ["**Goût**", "Électrodes thermiques sur la langue (épicé à 35 °C, menthe à 18 °C), stimulation du masséter (dur / mou)"],
          ],
        },
        diagram: M("Système de tracking et sécurité", `flowchart LR
  O["💡 Objets suivis<br/>casque, manettes, gants"] --> C["📷 ≥ 2 caméras<br/>coordonnées 2D"]
  C --> H["🖥️ Hôte<br/>positions 3D, contrôle"]
  H --> CH["🧱 Chaperone : grille près des murs,<br/>silhouettes des obstacles"]
  H --> RS["🏠 Room-scale : se déplacer dans la pièce<br/>(vs seated, standing)"]`),
        points: [
          "Exemples de tracking : **Lighthouse** (HTC Vive / SteamVR), **Constellation** (Oculus), **PlayStation Camera**.",
          "**Interfaces sensorielles** : informent l'utilisateur (restituer des sensations). **Motrices** : informent l'ordinateur des actions de l'utilisateur. Ensemble : **sensori-motrices**, sans **latence** perçue.",
          "Développement : **Unity**, **Unreal Engine**, CryEngine, Lumberyard ; modélisation 3D : **Blender**, SketchUp… ; **WebVR**.",
        ],
      },
    ],
    cheatsheet: [
      { term: "4 tâches", def: "Navigation, sélection, manipulation, contrôle du système." },
      { term: "WIM", def: "World In Miniature : déplacer son avatar dans une maquette." },
      { term: "Ray casting", def: "Rayon depuis la main ; l'objet touché est sélectionné." },
      { term: "Spotlight", def: "Rayon conique pour petits objets lointains." },
      { term: "GoGo", def: "Bras virtuel : Rv = Rr si Rr < D, sinon Rr + k(Rr − D)²." },
      { term: "Sens", def: "Vision 70 %, ouïe 20 %, odorat 5 %, toucher 4 %, goût 1 %." },
      { term: "HMD", def: "Cardboard, Oculus Rift, HTC Vive, PSVR." },
      { term: "Tracking", def: "Objets suivis + ≥ 2 caméras + hôte ; précision mm." },
      { term: "Chaperone", def: "Avertit des limites de la pièce." },
      { term: "Sensori-motrices", def: "Sensorielles (vers l'utilisateur) + motrices (vers la machine)." },
    ],
    mnemonics: [
      "Tâches RV « **N-S-M-C** » : **N**aviguer, **S**électionner, **M**anipuler, **C**ontrôler.",
      "Sens « **70-20-5-4-1** » : **V**ue, **O**uïe, **O**dorat, **T**oucher, **G**oût.",
    ],
    flashcards: [
      { q: "Les 4 tâches d'interaction en RV ?", a: "**Navigation**, **sélection**, **manipulation**, **contrôle du système**." },
      { q: "Les 4 familles de navigation ?", a: "**Mouvements physiques**, **contrôle du point de vue**, **indication de la direction**, **navigation planifiée**." },
      { q: "Avantage de la navigation par le torse ?", a: "On peut **regarder ailleurs** et faire une **tâche manuelle** en même temps." },
      { q: "Principe du GoGo ?", a: "Le bras virtuel suit le bras réel jusqu'à une distance D, puis s'**allonge de façon non linéaire** : Rv = Rr + k(Rr − D)²." },
      { q: "Ray casting vs spotlight ?", a: "Ray casting : **rayon fin** ; spotlight : **cône**, pour les petits objets lointains mais risque d'en sélectionner plusieurs." },
      { q: "Répartition des sens dans l'immersion ?", a: "Vision **70 %**, ouïe **20 %**, odorat **5 %**, toucher **4 %**, goût **1 %**." },
      { q: "Les 3 composants d'un système de tracking ?", a: "**Objets suivis** (LED, capteurs), **caméras** (au moins 2), **hôte** (calcule les positions 3D)." },
      { q: "Interfaces sensorielles vs motrices ?", a: "**Sensorielles** : la machine informe l'utilisateur ; **motrices** : l'utilisateur informe la machine." },
    ],
    quiz: [
      { q: "La sélection par fixation du regard est une sélection :", options: ["Locale", "Dirigée", "Vocale", "Par liste"], answer: 1, explain: "Gaze-directed." },
      { q: "Le tapis de marche a pour inconvénient :", options: ["La taille de la pièce", "Des changements de direction brutaux", "Les mains occupées", "La latence vocale"], answer: 1, explain: "Et le risque de chute." },
      { q: "Le sens le plus important pour l'immersion :", options: ["L'ouïe", "La vue", "Le toucher", "L'odorat"], answer: 1, explain: "70 %." },
      { type: "tf", q: "La manipulation utilise souvent les mêmes techniques que la sélection.", answer: true, explain: "L'objet doit être sélectionné avant d'être manipulé." },
      { q: "Vaqso permet de :", options: ["Sentir des odeurs en RV", "Suivre les mains", "Afficher en 3D", "Goûter"], answer: 0, explain: "Cartouches d'arômes sous le casque." },
      { q: "En dessous de la distance D, le bras GoGo est :", options: ["Nul", "Égal au bras réel", "Doublé", "Au carré"], answer: 1, explain: "Rv = Rr." },
    ],
    written: [
      { q: "Présentez les techniques de navigation et de sélection en réalité virtuelle.", answer: "**Navigation** (se déplacer) : 1) **mouvements physiques** : marche réelle (naturelle mais limitée à la pièce), marche sur place, tapis (direction brutale, chute), mouvements de tête, vélo, carrelages robotiques ; 2) **contrôle du point de vue** : caméra dans la main, **WIM** (monde miniature) ; 3) **indication de direction** : regard (on ne peut pas regarder ailleurs), doigt (mains occupées), torse (mains libres, mais monter/descendre difficile) ; 4) **planifiée** : chemin dessiné (adapté au relief), points de passage. **Sélection** (désigner + valider) : **locale** (préhension, monde miniature), **distante** (curseur 3D, ray casting, pointeur flexible, spotlight conique, ouverture réglable, **GoGo** : Rv = Rr si Rr < D sinon Rr + k(Rr − D)²), **dirigée** (doigt, regard, torse, coordonnées, relative), **vocale** (ambiguë), **liste** (menus). La **manipulation** reprend ces techniques ; le **contrôle du système** utilise WIMP, widgets 3D, outils physiques, voix et gestes." },
    ],
  });

  /* ───────────────────────── Chapitre 8 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "ra",
    number: 8,
    title: "Réalité augmentée et réalité mixte",
    short: "RA et RM",
    overview: "Définition et fonctionnement de la **RA**, dispositifs (smartphones, lunettes : Google Glass, HoloLens…), types (**spatial** vs **see-through**), **limites** (perception, sécurité, confidentialité), **création** (CMS, SDK, WebAR, prestataire), variantes : **virtualité augmentée**, **réalité diminuée** et **réalité mixte**, comparaison **VR / AR / MR**.",
    bigPicture: "La **RA** ajoute des éléments **numériques** au **monde réel** en **temps réel**. La **réalité mixte** va plus loin : les objets virtuels semblent **réellement présents** (hologrammes) et on **interagit** avec eux. Toutes ces variantes se placent sur un **continuum** entre le réel pur et le virtuel pur.",
    bigPictureDiagram: M("Le continuum réel ↔ virtuel", `flowchart LR
  R["🌍 Réel"] --> RD["➖ Réalité diminuée<br/>effacer des objets réels"]
  R --> RA["📱 Réalité augmentée<br/>virtuel ajouté au réel"]
  RA --> RM["🥽 Réalité mixte<br/>hologrammes + interaction"]
  RM --> VA["🎮 Virtualité augmentée<br/>réel intégré au virtuel"]
  VA --> RV["🌌 Réalité virtuelle<br/>tout synthétique"]`),
    sections: [
      {
        title: "Comment fonctionne la RA",
        simple: "Quatre étapes en temps réel.",
        diagram: M("Pipeline de RA", `flowchart LR
  A["📷 Récupérer l'image réelle"] --> B["🧭 Analyser position et<br/>direction des objets réels"]
  B --> C["🧩 Intégrer les éléments virtuels<br/>(en interaction avec le réel)"]
  C --> D["🖥️ Afficher le résultat"]`),
        points: [
          "Dispositifs : une **caméra**, un **ordinateur** et un **écran** ; les **smartphones** (géolocalisation + calcul + affichage) ; les **lunettes** : Google Glass (2012), **Microsoft HoloLens** (2016), Meta 2, Ora-2, DaystAR, lunettes Apple.",
          "**Spatial AR** : l'objet virtuel est affiché directement dans le monde réel (hologrammes). **See-through AR** : un HMD transparent superpose le virtuel au réel.",
        ],
      },
      {
        title: "Limites de la RA",
        simple: "Trois limites citées en cours.",
        diagram: M("Limites", `flowchart TB
  L(("⚠️ Limites"))
  L --> P["☀️ Perception<br/>soleil et luminosité en extérieur"]
  L --> S["🚸 Sécurité<br/>joueurs et sportifs distraits"]
  L --> C["🕵️ Confidentialité<br/>caméras des lunettes filmant à l'insu"]`),
      },
      {
        title: "Créer de la réalité augmentée",
        simple: "Quatre voies, de la plus simple à la plus libre.",
        table: {
          headers: ["Voie", "Caractéristiques", "Exemples"],
          rows: [
            ["**CMS de RA**", "WYSIWYG, sans code, fonctions **limitées**, gratuit + options payantes", "Wikitude Studio, Layar Creator, Augment, Aurasma, Zappar"],
            ["**SDK** (app-based)", "Compétences en code, fonctions **illimitées**, sa propre app", "**Vuforia**, Wikitude, **ARToolKit**"],
            ["**WebAR** (web-based)", "Dans le **navigateur**, **sans téléchargement** (app-less)", "AR.js, three.ar.js, 8th Wall ; WebAssembly"],
            ["**Prestataire**", "Une entreprise crée le contenu", "Payant"],
          ],
        },
        examTip: "Première bannière publicitaire WebAR : **Blippar et Land Rover** (juin 2017).",
      },
      {
        title: "Variantes et réalité mixte",
        simple: "**Virtualité augmentée** : représenter **en temps réel** l'état d'objets **réels** dans un monde **virtuel**. **Réalité diminuée** : **faire disparaître** des objets d'une vidéo en temps réel. **Réalité mixte** (ou hybride) : nouvel environnement immersif où des objets virtuels donnent l'impression d'une **présence réelle** et avec lesquels on **interagit**.",
        table: {
          headers: ["", "RV", "RA", "RM"],
          rows: [
            ["Monde réel", "Caché", "Visible", "Visible"],
            ["Objets virtuels", "Tout", "Superposés (vidéos, 2D, 3D)", "Ancrés, semblent réels (hologrammes)"],
            ["Interaction avec le virtuel", "Oui", "Limitée", "**Oui, naturelle**"],
            ["Dispositif", "Casque fermé", "Smartphone, lunettes", "Lunettes obligatoires : **HoloLens**, **Magic Leap**"],
          ],
        },
        diagram: M("Pourquoi la RM a de l'avenir", `flowchart LR
  RM["🥽 Réalité mixte"] --> A["✅ L'utilisateur n'est pas<br/>coupé du monde"]
  RM --> B["✅ Hologrammes interactifs"]
  RM --> C["⚠️ Abus de langage fréquent : RM = RA"]`),
      },
    ],
    cheatsheet: [
      { term: "RA", def: "Ajout d'éléments numériques au réel en temps réel." },
      { term: "Étapes RA", def: "Capturer, analyser position/direction, intégrer, afficher." },
      { term: "Spatial AR", def: "Objets affichés dans le monde réel (hologrammes)." },
      { term: "See-through AR", def: "HMD transparent qui superpose." },
      { term: "Limites RA", def: "Perception (soleil), sécurité, confidentialité." },
      { term: "Création", def: "CMS, SDK (Vuforia, ARToolKit), WebAR, prestataire." },
      { term: "Virtualité augmentée", def: "Réel représenté dans le virtuel." },
      { term: "Réalité diminuée", def: "Effacer des objets réels en temps réel." },
      { term: "Réalité mixte", def: "Hologrammes ancrés + interaction ; HoloLens, Magic Leap." },
    ],
    mnemonics: [
      "« RA **ajoute**, RD **efface**, VA **importe** le réel, RM **mélange** et fait **toucher** ».",
    ],
    flashcards: [
      { q: "Les 4 étapes de la RA ?", a: "**Capturer** l'image réelle, **analyser** position et direction des objets, **intégrer** le virtuel, **afficher**." },
      { q: "Spatial AR vs see-through AR ?", a: "**Spatial** : virtuel affiché dans le monde (hologrammes). **See-through** : HMD transparent qui superpose." },
      { q: "Les 3 limites de la RA ?", a: "**Perception** (luminosité extérieure), **sécurité** (distraction), **confidentialité** (caméras)." },
      { q: "Les 4 façons de créer de la RA ?", a: "**CMS**, **SDK**, **WebAR**, **prestataire**." },
      { q: "Qu'est-ce que la réalité diminuée ?", a: "**Faire disparaître** des objets d'une vidéo en temps réel." },
      { q: "Qu'est-ce que la virtualité augmentée ?", a: "Représenter en temps réel l'état d'objets **réels** dans un environnement **virtuel**." },
      { q: "RA vs RM ?", a: "RA : ajout de vidéos/objets au réel. **RM** : objets virtuels qui semblent **réellement présents** + **interaction** ; lunettes obligatoires (HoloLens)." },
    ],
    quiz: [
      { q: "Vuforia est :", options: ["Un CMS", "Un SDK de RA", "Un casque", "Un dataset"], answer: 1, explain: "App-based AR." },
      { q: "Effacer un passant d'une vidéo en direct :", options: ["RA", "Réalité diminuée", "Virtualité augmentée", "RV"], answer: 1, explain: "Diminished Reality." },
      { q: "La WebAR a pour atout :", options: ["Aucun téléchargement", "Une immersion totale", "Le retour haptique", "Le tracking millimétrique"], answer: 0, explain: "App-less AR." },
      { type: "tf", q: "La réalité mixte coupe l'utilisateur du monde réel.", answer: false, explain: "C'est son avantage sur la RV." },
      { q: "Les lunettes de RM citées sont :", options: ["Google Cardboard", "HoloLens", "PSVR", "Oculus Rift"], answer: 1, explain: "Et Magic Leap." },
    ],
    written: [
      { q: "Comparez réalité virtuelle, réalité augmentée et réalité mixte, et citez les variantes.", answer: "**RV** : simulation immersive d'un environnement entièrement synthétique ; le monde réel disparaît ; casque fermé (Rift, Vive, PSVR). **RA** : ajout d'éléments numériques au réel en temps réel (capturer, analyser la position/direction des objets, intégrer, afficher) ; smartphones, lunettes (Google Glass, HoloLens) ; spatial ou see-through ; limites : perception en extérieur, sécurité, confidentialité ; création par CMS, SDK (Vuforia, ARToolKit), WebAR, prestataire. **RM** : objets virtuels sous forme d'hologrammes qui semblent réellement présents, avec **interaction** ; lunettes indispensables (HoloLens, Magic Leap) ; l'utilisateur reste connecté au monde réel ; souvent confondue avec la RA. Variantes : **virtualité augmentée** (le réel représenté dans le virtuel) et **réalité diminuée** (effacer des objets réels en temps réel)." },
    ],
  });
})();
