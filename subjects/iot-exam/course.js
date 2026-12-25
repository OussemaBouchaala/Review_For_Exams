/* Technologies and Protocols for IoT: final exam (RT5). Source: Dr. S. Ouni, Chapter 1 (2026), Edge/Fog/MEC/Kubernetes chapter (2026), TP ECG + LSTM at the edge, TP K3s on Raspberry Pi. */
(() => {
  const M = (caption, content) => ({ type: "mermaid", caption, content });
  const S = "iot-exam";

  StudyHub.registerSubject({
    id: S,
    term: "exam",
    hue: 190,
    emoji: "🛰️",
    code: "RT5 · INSAT",
    title: "Technologies & Protocols for IoT (final exam)",
    description: "Full course for the final exam: IoT layers and communication models, LPWAN, MQTT and CoAP; edge and fog computing, latency, AI at the edge, ETSI MEC (orchestrator, platform manager, federation, edge native, V2X); Kubernetes at the edge (architecture, pod startup, MicroK8s, K3s, KubeEdge, Flannel, HA); intelligent edge and task offloading with reinforcement learning (Q-learning, DQN, Double DQN); the two labs: ECG over MQTT with LSTM reconstruction and K3s on Raspberry Pi.",
    studyPlan: [
      "Chapter 1: redraw the **4 IoT layers**, the **3 communication models**, and compare **MQTT vs CoAP** and **LPWAN** technologies.",
      "Chapter 2: know the **latency numbers** (250 ms cloud vs under 20 ms edge), the edge **use cases / technologies**, and the **ETSI MEC** blocks (orchestrator, OSS, platform manager, VIM).",
      "Chapter 3: draw the **Kubernetes architecture**, the **3 pod-startup phases**, then compare **K8s, MicroK8s, K3s, KubeEdge** and list the **KubeEdge CloudCore / EdgeCore** modules.",
      "Chapter 4: be able to compute a **local execution time** (c / f), write the **offloading cost**, and explain **Q-learning, ε-greedy, Bellman, DQN, Double DQN**.",
      "Chapter 5: the **ECG lab** (why downsample, why LSTM, hₜ vs cₜ) and the **K3s lab** commands (install, token, agent join, kubeconfig).",
    ],
    chapters: [],
  });

  /* ───────────────────────── Chapter 1 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "intro",
    number: 1,
    title: "IoT recap: impact, architecture and protocols",
    short: "IoT recap",
    overview: "The economic **impact** of IoT, application examples (RFID supply chain, Seemoto cold chain, self-driving cars, smart grids, agriculture, predictive maintenance), the **layers**, the fog example (smart traffic lights, M2M), the **IoT World Forum communication models**, constrained devices, **Wi-Fi / Bluetooth / Zigbee / LPWAN**, and the app-layer protocols **MQTT, REST, CoAP**.",
    bigPicture: "Things (sensors and actuators) produce data; **networks** carry it; **fog / edge** nodes react locally; the **cloud** stores and analyses. Every hop needs agreed **protocols**: Zigbee or LoRaWAN at the link layer, and **MQTT** or **CoAP** at the application layer, because devices are tiny and battery-powered.",
    bigPictureDiagram: M("IoT layers", `flowchart LR
  D["🌡️ Devices<br/>sensors, actuators"] --> N["📶 Network<br/>Wi-Fi, BLE, Zigbee, LPWAN"]
  N --> F["🌫️ Fog / edge<br/>gateways, controllers"]
  F --> C["☁️ Cloud<br/>storage, analytics"]
  C --> A["📊 Applications<br/>users, decisions"]`),
    sections: [
      {
        title: "Why IoT matters",
        simple: "IoT transforms **healthcare**, **Industry 4.0**, **smart grids**, **transport**, **smart homes and cities**, **retail**. Estimated impact: **$4 to $11 trillion per year by 2025**.",
        diagram: M("Benefits listed in the course", `flowchart TB
  I(("🌐 IoT"))
  I --> B1["♻️ Optimized resource usage<br/>sustainable growth"]
  I --> B2["⏱️ Lower time and costs<br/>process optimization"]
  I --> B3["🧠 Better decisions<br/>real-time data"]
  I --> B4["✨ Innovative services<br/>quality of life"]`),
        points: [
          "**IBM + RFID** in Vietnam: tracking every point of the fish supply chain for food safety.",
          "**Seemoto**: wireless temperature sensors for the pharmaceutical **cold chain**, data sent to the cloud through gateways.",
          "**Smart grids**: smart meters report usage at intervals → balance loads, detect faults. **Predictive maintenance**: temperature, vibration, energy sensors.",
        ],
      },
      {
        title: "Fog example and communication models",
        simple: "**Smart traffic lights**: sensors report traffic to a local **controller**, which computes the best pattern and drives the light **actuators**. Everything stays in the **fog**: that is **M2M** communication.",
        diagram: M("IoT World Forum communication models", `flowchart TB
  A["🔗 Device-to-device<br/>direct, Bluetooth or Zigbee"]
  B["☁️ Device-to-cloud<br/>local network → Internet cloud<br/>(Ethernet, Wi-Fi)"]
  C["🚪 Device-to-gateway<br/>app on a local gateway or smartphone<br/>security + protocol translation"]
  D["🌫️ Device-to-gateway-to-fog/cloud<br/>data exported and combined with other sources"]`),
      },
      {
        title: "Devices and wireless technologies",
        simple: "IoT devices are **embedded**, with **little memory** and **limited power** (ESP8266, NodeMCU, Raspberry Pi, BeagleBone, WaspMote…). Local links: **IEEE 802.11 (Wi-Fi)**, **802.15 (Bluetooth)**, **802.15.4 (Zigbee)**. WAN/MAN for things: **LoRaWAN**, **NB-IoT**.",
        table: {
          headers: ["LPWAN property", "Value"],
          rows: [
            ["Goal", "Long range, **low bit rate** devices"],
            ["Range", "**5 to 40 km** depending on terrain"],
            ["Base-station battery", "Up to **10 years**, thousands of devices"],
            ["Examples", "**LoRaWAN, Sigfox**, Weightless-N, RPMA"],
          ],
        },
      },
      {
        title: "Application protocols: MQTT and CoAP",
        simple: "Connections can be **M2M**, **M2G** (machine to gateway) or **M2C** (machine to cloud). **REST** uses HTTP + URLs. **CoAP** is REST for constrained nodes. **MQTT** is lightweight **publish/subscribe** through a **broker**.",
        diagram: M("MQTT publish / subscribe", `flowchart LR
  P1["🌡️ Sensor<br/>publish to topic home/temp"] --> B["📮 Broker<br/>(e.g. Mosquitto)"]
  P2["💧 Sensor<br/>publish to home/hum"] --> B
  B -->|"subscribed to home/temp"| S1["📱 App"]
  B -->|"subscribed to home/#"| S2["🖥️ Dashboard"]`),
        table: {
          headers: ["", "MQTT", "CoAP"],
          rows: [
            ["Model", "**Publish / subscribe** with a broker", "**Request / response** (REST: GET, PUT, POST, DELETE on URIs)"],
            ["Best for", "Low-bandwidth links, many subscribers", "Very constrained nodes (**10 KB RAM, 100 KB storage**)"],
            ["Extras", "High data integrity and security", "**Multicast**, low overhead, can run over SMS"],
          ],
        },
      },
    ],
    cheatsheet: [
      { term: "IoT impact", def: "$4–11 trillion per year by 2025." },
      { term: "M2M", def: "Machine to machine, e.g. fog traffic lights." },
      { term: "Communication models", def: "Device-to-device, -to-cloud, -to-gateway, -to-gateway-to-cloud." },
      { term: "Zigbee", def: "IEEE 802.15.4." },
      { term: "LPWAN", def: "5–40 km, low bit rate; LoRaWAN, Sigfox." },
      { term: "NB-IoT", def: "Small amounts of data, long periods, hard-to-reach places." },
      { term: "MQTT", def: "Publish/subscribe via a broker, topics." },
      { term: "CoAP", def: "RESTful, constrained nodes, multicast." },
    ],
    flashcards: [
      { q: "Which communication stays entirely inside the fog in the traffic-light example?", a: "**M2M**: sensors, controller and actuators exchange data locally." },
      { q: "Role of a gateway in the device-to-gateway model?", a: "Intermediary to the cloud, with **security** and **protocol translation**; often a **smartphone app**." },
      { q: "LPWAN range and examples?", a: "**5 to 40 km**; **LoRaWAN, Sigfox**, Weightless-N, RPMA." },
      { q: "MQTT vs CoAP in one line?", a: "MQTT = **publish/subscribe through a broker**; CoAP = **REST request/response** for constrained nodes." },
      { q: "Minimum resources CoAP targets?", a: "Microcontrollers with about **10 KB of RAM** and **100 KB** of storage." },
    ],
    quiz: [
      { q: "Zigbee is standardized as:", options: ["802.11", "802.15.1", "802.15.4", "802.3"], answer: 2, explain: "Low-power personal area network." },
      { q: "In MQTT, the node that distributes messages by topic is the:", options: ["Gateway", "Broker", "Proxy", "Controller"], answer: 1, explain: "Publishers and subscribers only talk to the broker." },
      { type: "tf", q: "CoAP supports multicast.", answer: true, explain: "Designed for multicast, low overhead and simplicity." },
      { q: "Which is an LPWAN technology?", options: ["Wi-Fi", "Sigfox", "Bluetooth", "Ethernet"], answer: 1, explain: "Along with LoRaWAN." },
    ],
    written: [
      { q: "Compare MQTT and CoAP and say when to use each.", answer: "**MQTT**: lightweight **publish/subscribe** protocol; a **broker** (e.g. Mosquitto) receives data published on **topics** and forwards them to subscribers; minimal overhead, good for **low-bandwidth** links and many consumers; high integrity and security. **CoAP**: RESTful web transfer protocol for **constrained** nodes and networks; clients use **GET, PUT, POST, DELETE** on URIs like HTTP; supports **multicast**, low overhead, runs on ~10 KB RAM / 100 KB flash, can use SMS. Use MQTT for telemetry streams to many consumers (dashboards, edge); use CoAP when devices expose resources and must be queried directly in a very constrained network." },
    ],
  });

  /* ───────────────────────── Chapter 2 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "edge",
    number: 2,
    title: "Edge computing, AI at the edge and ETSI MEC",
    short: "Edge and MEC",
    overview: "Why IoT needs the **edge** (latency, privacy, bandwidth), **use cases**, **enabling technologies**, how **AI / ML** improves the edge, the **latency numbers**, the intelligent IIoT market, **Multi-access Edge Computing (ETSI MEC)**: needs, system- and host-level management, **federation**, **edge-native** design and the **V2X** use case.",
    bigPicture: "A round trip to a central cloud can take **250 ms**: too slow for real-time IoT. Moving processing **close to the devices** (the edge) brings latency **under 20 ms**, protects **privacy**, saves **bandwidth** and keeps working **offline**. **ETSI MEC** standardizes this edge inside the **operator network**.",
    bigPictureDiagram: M("Where the time goes", `flowchart LR
  D["📟 IoT device"] -->|"up to 250 ms round trip (IBM)"| C["☁️ Central cloud"]
  D -->|"under 20 ms"| E["🏭 Edge node"]
  E -.->|"only insights / aggregates"| C`),
    sections: [
      {
        title: "Use cases and enabling technologies",
        simple: "Edge computing improves **efficiency**, reduces **latency** and increases **security**.",
        diagram: M("Edge use cases and technologies", `flowchart LR
  subgraph UC["🎯 Use cases"]
    U1["IoT sensors and cameras"]
    U2["Healthcare devices"]
    U3["Autonomous vehicles"]
    U4["Industry 4.0"]
    U5["Smart cities"]
  end
  subgraph TE["🧰 Technologies"]
    T1["IoT"]
    T2["5G"]
    T3["Docker / Kubernetes"]
    T4["AI / ML"]
    T5["Fog computing"]
    T6["Advanced security"]
  end`),
        points: [
          "Edge lets teams run self-managed **Virtual Private Clouds** on cheap hardware.",
          "Intelligent industrial edge market: **$11.6 B (2019)** → **$30.8 B (2025)**.",
        ],
      },
      {
        title: "Latency numbers",
        simple: "Real-time processing needs millisecond latencies.",
        table: {
          headers: ["Source", "Latency"],
          rows: [
            ["**CenturyLink** edge target", "**5 ms**"],
            ["**Verizon** 5G launch", "**30 ms**"],
            ["**IBM**: device → central cloud → back", "up to **250 ms**"],
            ["5G alone improves that by", "only about **2 %**"],
            ["Workloads moved **to the edge**", "**under 20 ms**"],
          ],
        },
        examTip: "The big gain comes from **moving the workload**, not from the radio: 5G alone barely changes the cloud round trip.",
      },
      {
        title: "AI and ML at the edge",
        simple: "Running models next to the data brings five gains.",
        diagram: M("What Edge AI brings", `flowchart TB
  A(("🤖 Edge AI"))
  A --> L["⚡ Low latency, real time"]
  A --> P["🔒 Privacy: sensitive data stays local"]
  A --> B["📉 Bandwidth and cost savings"]
  A --> R["🔌 Reliability: works offline"]
  A --> S["📈 Scalability across many nodes"]`),
      },
      {
        title: "ETSI Multi-access Edge Computing (MEC)",
        simple: "**MEC** is the **ETSI** standard for computing at the **edge of the operator network**: cloud capabilities and an IT service environment for app developers. Open standard (interoperability), built on **NFV**, aligned with **3GPP** for **5G**.",
        diagram: M("MEC management levels", `flowchart TB
  subgraph SYS["🌐 MEC system level"]
    OR["Multi-access edge orchestrator<br/>pick MEC hosts (latency, resources, services),<br/>global view of the system"]
    OSS["OSS<br/>relocation requests from device apps"]
  end
  subgraph HOST["🖥️ MEC host level"]
    PM["MEC platform manager<br/>app life cycle, traffic rules, DNS, authorizations"]
    VIM["Virtualization infrastructure manager<br/>compute, storage, network (NFV)"]
  end
  OSS --> OR --> PM --> VIM`),
        table: {
          headers: ["MEC need (3 dimensions)", "Examples"],
          rows: [
            ["**Functional**", "Latency-sensitive apps (AR/VR, **CDN**), compute-heavy workloads, **network APIs** (location, QoS, mobility)"],
            ["**Control and management**", "Edge **Applications** as a Service, Edge **Platform** as a Service"],
            ["**Network location**", "Customer premises (vCPE, set-top box), **RAN**, core network, distributed cloud"],
          ],
        },
        points: [
          "Verticals: automotive, industrial automation, **AR/VR**, video streaming, gaming, e-health, smart cities.",
          "**MEC federation**: MEC systems connected through a **MEC federator**, which can act as a **broker hub** (hub-and-spoke).",
        ],
      },
      {
        title: "Edge native and V2X",
        simple: "**Edge-native** (cloud-native edge) apps use **serverless microservices**, **event-driven pub/sub** and **synchronized databases**, in **containers**: faster to deploy, more resilient.",
        diagram: M("V2X cooperative perception at the edge", `flowchart LR
  V1["🚗 Vehicle A sensors"] --> E["🏭 Edge-native V2X app<br/>fuse data, AI prediction"]
  V2["🚙 Vehicle B sensors"] --> E
  E --> M["🧭 Shared intended maneuvers<br/>minimum latency"]
  E -.->|"non time-critical work"| C["☁️ Other edges / cloud"]`),
        points: [
          "EU goal: **safer, more fluid, less polluting traffic by 2030**.",
          "AI agents must adapt to changing **radio conditions** and decide when to **offload** computation across edges.",
        ],
      },
    ],
    cheatsheet: [
      { term: "Edge computing", def: "Process close to IoT devices: real time, privacy, bandwidth." },
      { term: "Cloud round trip", def: "Up to 250 ms (IBM); edge under 20 ms." },
      { term: "Edge AI", def: "Low latency, privacy, bandwidth, offline reliability, scalability." },
      { term: "MEC", def: "ETSI standard for operator-edge computing, on NFV, aligned with 3GPP." },
      { term: "MEC orchestrator", def: "Chooses MEC hosts, global system view." },
      { term: "Platform manager", def: "App life cycle, traffic rules, DNS." },
      { term: "VIM", def: "Virtualized compute, storage, network." },
      { term: "MEC federator", def: "Connects MEC systems; broker hub." },
      { term: "Edge native", def: "Serverless microservices, pub/sub, synced DBs." },
    ],
    flashcards: [
      { q: "Two key advantages of edge computing named in the course?", a: "**Data privacy** and **bandwidth scalability** (plus real time)." },
      { q: "Cloud vs edge latency figures?", a: "Up to **250 ms** to a central cloud (IBM) vs **under 20 ms** at the edge; CenturyLink targets **5 ms**." },
      { q: "Five benefits of AI at the edge?", a: "**Latency**, **privacy**, **bandwidth/cost**, **offline reliability**, **scalability**." },
      { q: "Who standardizes MEC and on what is it built?", a: "**ETSI**, built on the **NFV** framework and aligned with **3GPP** (5G)." },
      { q: "Role of the multi-access edge orchestrator?", a: "Select the right **MEC host(s)** for an app (latency, resources, services) and keep a **global view** of the MEC system." },
      { q: "What is a MEC federator?", a: "The element that connects **several MEC systems**; can act as a **broker hub** in hub-and-spoke." },
    ],
    quiz: [
      { q: "5G alone improves the cloud round trip by about:", options: ["2 %", "20 %", "50 %", "90 %"], answer: 0, explain: "The big gain comes from moving workloads to the edge." },
      { q: "Which manages an app's life cycle and traffic rules on a MEC host?", options: ["Orchestrator", "OSS", "MEC platform manager", "VIM"], answer: 2, explain: "Host-level management." },
      { type: "tf", q: "MEC is a proprietary solution of one cloud provider.", answer: false, explain: "It is an open ETSI standard." },
      { q: "CDN stands for:", options: ["Cloud Data Node", "Content Delivery Network", "Core Distributed Network", "Common Device Name"], answer: 1, explain: "Infrastructure that accelerates content delivery." },
    ],
    written: [
      { q: "Explain why IoT needs edge computing and describe the ETSI MEC architecture.", answer: "IoT devices need **real-time** answers; a round trip to a central cloud can reach **250 ms** (IBM), and 5G alone improves it only ~2 %. Moving workloads to the **edge** gives **under 20 ms**, keeps sensitive data local (**privacy**), sends only insights (**bandwidth/cost**), keeps working **offline**, and scales. AI/ML at the edge reinforces these gains. **ETSI MEC** standardizes cloud capabilities at the operator edge (on NFV, aligned with 3GPP 5G). **System level**: the **multi-access edge orchestrator** selects MEC hosts by latency/resources/services and keeps a global view; the **OSS** handles relocation requests. **Host level**: the **MEC platform manager** (app life cycle, traffic rules, DNS, authorizations) and the **VIM** (virtual compute/storage/network). MEC systems can be **federated** via a MEC federator. Use cases: V2X, AR/VR, CDN, gaming, e-health, smart cities." },
    ],
  });

  /* ───────────────────────── Chapter 3 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "k8s",
    number: 3,
    title: "Kubernetes at the edge: K3s, MicroK8s, KubeEdge",
    short: "Kubernetes at the edge",
    overview: "The **3-layer edge infrastructure**, what **Kubernetes** is (pods, nodes, control plane, kube-proxy), **pod startup** phases, what Kubernetes provides, the **challenges** of the IoT edge and how Kubernetes helps, **lightweight distributions** (MicroK8s, K3s, Rancher, KubeEdge), K3s roles, **Flannel** networking, single-server vs **HA** K3s, **KubeEdge** components and performance, **Kuiper / InfluxDB / Sedna**, and managed services (AWS Greengrass, Azure IoT Edge).",
    bigPicture: "Edge nodes must be managed **like a data center**: security, fault tolerance, scaling. **Kubernetes** does that for containers, but it is heavy. **Lightweight** distributions (**K3s**, **MicroK8s**) and **KubeEdge** (which extends a cloud control plane to remote edge nodes) bring orchestration to Raspberry Pis and gateways.",
    bigPictureDiagram: M("Three layers of edge infrastructure", `flowchart TB
  C["☁️ Layer 1: centralized cloud / data center<br/>Kubernetes control plane"]
  A["🔀 Layer 2: aggregation<br/>moves data between cloud and edge"]
  L["📍 Layer 3: last-mile edge<br/>acquires and processes data<br/>K3s / KubeEdge nodes"]
  C <--> A <--> L`),
    sections: [
      {
        title: "Kubernetes in one picture",
        simple: "Kubernetes is a framework to **deploy and orchestrate containerized apps** in a cluster: it allocates resources, replicates, scales, fails over and does rolling updates. A **pod** = one or more containers with its **own IP** in the cluster.",
        diagram: M("Kubernetes architecture", `flowchart LR
  subgraph CP["🧠 Control plane"]
    API["kube-apiserver"]
    SCH["Scheduler<br/>finds a node for new pods"]
    CM["Controller manager<br/>reacts when nodes go down"]
    ETCD["etcd"]
  end
  subgraph N1["🖥️ Worker node"]
    KL["Kubelet<br/>starts pods"]
    KP["kube-proxy<br/>routes traffic to pods"]
    P1["📦 Pod"]
    P2["📦 Pod"]
  end
  API --> KL
  SCH --> API
  CM --> API
  API --- ETCD
  KP --> P1
  KP --> P2`),
        points: [
          "A **node** is a VM or physical machine; the **control plane** manages it.",
          "**Job controller** launches pods; the **replication controller** keeps the right number of replicas.",
        ],
      },
      {
        title: "Pod startup phases",
        simple: "A pod creation splits into three measurable phases (INRIA study, with 0, 50, 250 or 400 ms latency between master and worker).",
        diagram: M("Pod startup", `sequenceDiagram
  participant U as User
  participant A as kube-apiserver
  participant S as Scheduler
  participant K as Kubelet (worker)
  U->>A: create Pod
  S->>A: assign Pod to a worker (create_to_schedule)
  K->>A: notices assignment, starts containers (schedule_to_run)
  U->>A: GET / LIST returns Pod Running (run_to_watch)`),
        examTip: "Network latency between master and worker **delays** every phase: that is why edge clusters prefer local control (K3s) or edge-aware designs (KubeEdge).",
      },
      {
        title: "What Kubernetes provides",
        simple: "Ten features from the official overview.",
        table: {
          headers: ["Feature", "Meaning"],
          rows: [
            ["**Service discovery + load balancing**", "DNS name or IP; spread high traffic"],
            ["**Storage orchestration**", "Mount local or cloud storage automatically"],
            ["**Automated rollouts / rollbacks**", "Replace containers progressively"],
            ["**Automatic bin packing**", "Fit containers on nodes from CPU/RAM requests"],
            ["**Self-healing**", "Restart, replace, kill unhealthy containers"],
            ["**Secrets and config**", "Passwords, tokens, keys without rebuilding images"],
            ["**Batch execution**", "Batch and CI workloads"],
            ["**Horizontal scaling**", "Command, UI or automatic on CPU"],
            ["**IPv4/IPv6 dual-stack**", "Both address families for pods and services"],
            ["**Extensibility**", "Add features without changing upstream code"],
          ],
        },
      },
      {
        title: "IoT edge challenges and how Kubernetes helps",
        simple: "**Challenges**: limited **CPU and memory**; **remote management** of resources (CPU, memory, network, I/O, GPU co-processing) and a distributed **firewall**; **security and trust** (discovery, authentication, anonymity, traceability, **DoS** prevention) — the biggest obstacle.",
        diagram: M("Kubernetes benefits for IoT edge", `flowchart LR
  K(("☸️ Kubernetes"))
  K --> S["📈 Scalability<br/>containers start in milliseconds,<br/>scale horizontally or vertically"]
  K --> H["🟢 High availability<br/>IP per container, load balancing,<br/>auto restart"]
  K --> D["🚀 Deployment at the edge<br/>progressive updates without<br/>service interruption"]`),
      },
      {
        title: "Lightweight alternatives",
        simple: "A compact, optimized Kubernetes is needed at the edge.",
        table: {
          headers: ["Distribution", "Key points"],
          rows: [
            ["**MicroK8s**", "Immutable containers, **self-healing HA** clusters; a lost datastore node is replaced automatically"],
            ["**K3s** (Rancher)", "**CNCF-certified** (same YAML), **512 MB RAM** minimum, single binary ~50 MB, pods can run on the master; **one master** by default, **SQLite** default DB (limit for heavy loads)"],
            ["**Rancher**", "Full stack to manage **many clusters** anywhere with global security policies"],
            ["**KubeEdge** (CNCF)", "Extends Kubernetes **from cloud to edge**: centralized management of remote edge nodes and apps"],
          ],
        },
        diagram: M("K3s roles", `flowchart LR
  SV["🖥️ k3s-server<br/>API, scheduler, controller<br/>+ kubelet, kube-proxy<br/>(master can also be a worker)"]
  AG1["🍓 k3s-agent<br/>kubelet + kube-proxy"]
  AG2["🍓 k3s-agent"]
  SV --> AG1
  SV --> AG2`),
        points: [
          "**Single-server** K3s: agents register to one server with an **embedded DB**.",
          "**High-availability** K3s: **3 or more server nodes** + a **load balancer** (e.g. **HAProxy**) in front of the API.",
          "**Flannel**: simple layer-3 network fabric. Kubernetes networking rules: all containers talk to all containers **without NAT**, nodes ↔ containers without NAT, a container sees **the same IP** others see. The **flanneld** daemon writes kernel routes.",
        ],
      },
      {
        title: "KubeEdge",
        simple: "KubeEdge lets apps, resources, data and devices **collaborate** between edge and cloud on top of the Kubernetes control plane. Scale test: **100,000 edge nodes** and **1,000,000 pods** (vanilla Kubernetes: 5,000 nodes, 150,000 pods).",
        diagram: M("KubeEdge components", `flowchart LR
  subgraph CC["☁️ CloudCore"]
    CH["CloudHub<br/>websocket to EdgeHub"]
    EC["EdgeController<br/>node and pod metadata"]
    DC["DeviceController<br/>device metadata sync"]
  end
  subgraph EE["📍 EdgeCore"]
    EH["EdgeHub"]
    ED["Edged<br/>runs containers and pods"]
    MM["MetaManager<br/>SQLite metadata"]
    EB["EventBus<br/>MQTT client"]
    SB["ServiceBus<br/>HTTP client"]
    DT["DeviceTwin<br/>device status"]
    MP["Mappers<br/>Modbus, OPC-UA, Bluetooth"]
  end
  CH <-->|"websocket"| EH
  EH --- MM --- ED
  EH --- EB
  EH --- SB
  EH --- DT --- MP`),
        points: [
          "Edge component needs only about **70 MB** of memory.",
          "Under packet loss, KubeEdge kept **~6 ms** response time while K3s, K8s and MicroK8s approached **1 s**.",
          "Data pipeline (China Mobile): **Kuiper** processes MQTT streams at the edge (rules, alarms, protocol conversion) → **InfluxDB** time-series DB with edge replication.",
          "**Sedna**: edge-cloud synergy AI (TensorFlow, PyTorch workers; **federated learning**).",
          "Real deployment: **Hong Kong–Zhuhai–Macau bridge** (34 miles), towers collecting **14 data types** (CO₂, light, pressure, noise, temperature).",
        ],
      },
      {
        title: "Managed cloud services for the IoT edge",
        simple: "Besides Kubernetes variants, cloud vendors offer managed edge runtimes.",
        table: {
          headers: ["Service", "What it does"],
          rows: [
            ["**AWS IoT Greengrass**", "Local **AWS Lambda** execution, caching, messaging, security; near real-time"],
            ["**Azure IoT Edge**", "Built on **Azure IoT Hub**; offloads AI or business logic to devices in **standard containers**; works during long **offline** periods"],
            ["Others", "Akamai IoT Edge Connect, VMware Pulse IoT Center, IBM Edge Application Manager"],
          ],
        },
      },
    ],
    cheatsheet: [
      { term: "Pod", def: "One or more containers with a unique cluster IP." },
      { term: "Scheduler", def: "Finds the best node for each new pod." },
      { term: "Controller manager", def: "Reacts when nodes go down." },
      { term: "kube-proxy", def: "Routes traffic to the right pods on each node." },
      { term: "Pod startup", def: "create_to_schedule → schedule_to_run → run_to_watch." },
      { term: "K3s", def: "Rancher, CNCF-certified, 512 MB RAM, single binary, SQLite default." },
      { term: "k3s-server / agent", def: "Control plane + worker / worker only." },
      { term: "HA K3s", def: "3+ servers + load balancer (HAProxy)." },
      { term: "Flannel", def: "Layer-3 fabric; no NAT between pods; flanneld writes routes." },
      { term: "KubeEdge", def: "CNCF; CloudCore + EdgeCore; 100k nodes, 1M pods; 70 MB." },
      { term: "EdgeCore modules", def: "EdgeHub, Edged, MetaManager, EventBus, ServiceBus, DeviceTwin, Mappers." },
      { term: "Sedna", def: "Edge-cloud AI, federated learning." },
    ],
    compare: [{
      title: "Kubernetes flavours for the edge",
      headers: ["", "K8s", "K3s", "MicroK8s", "KubeEdge"],
      rows: [
        ["Footprint", "Heavy", "512 MB RAM, ~50 MB binary", "Light", "Edge part ~70 MB"],
        ["HA", "Yes", "3+ servers + LB", "Self-healing HA", "Cloud control plane"],
        ["Scale", "5k nodes", "Small clusters", "Small clusters", "100k nodes, 1M pods"],
        ["Unreliable network", "~1 s", "~1 s", "~1 s", "~6 ms"],
      ],
    }],
    mnemonics: [
      "Pod startup: « **Schedule, Run, Watch** » (create_to_schedule, schedule_to_run, run_to_watch).",
      "KubeEdge EdgeCore « **H-E-M-E-S-D-M** »: Hub, Edged, MetaManager, EventBus, ServiceBus, DeviceTwin, Mappers.",
    ],
    flashcards: [
      { q: "The three edge infrastructure layers?", a: "**Cloud / data center**, **aggregation** (cloud ↔ edge transfer), **last-mile edge** (acquire and process)." },
      { q: "Scheduler vs controller manager?", a: "Scheduler: assigns new pods to the **best node**. Controller manager: **notices and responds** when nodes go down." },
      { q: "The 3 pod-startup phases?", a: "**create_to_schedule**, **schedule_to_run**, **run_to_watch**." },
      { q: "Three ways Kubernetes helps the IoT edge?", a: "**Scalability**, **high availability**, **progressive deployment** without interruption." },
      { q: "K3s limits?", a: "**Single master** by default (lose it = lose management) and **SQLite** default DB." },
      { q: "How to make K3s highly available?", a: "**Three or more server nodes** plus a **load balancer** such as HAProxy for the API." },
      { q: "Flannel's networking rules?", a: "Containers ↔ containers and nodes ↔ containers **without NAT**; a container's own IP is the one others see." },
      { q: "KubeEdge scale vs Kubernetes?", a: "**100,000** edge nodes and **1,000,000** pods vs **5,000** nodes and **150,000** pods." },
      { q: "Role of DeviceTwin and Mappers?", a: "**DeviceTwin** stores and syncs device status; **Mappers** speak IoT protocols (**Modbus, OPC-UA, Bluetooth**)." },
    ],
    quiz: [
      { q: "Minimum RAM to run a K3s cluster:", options: ["128 MB", "512 MB", "2 GB", "8 GB"], answer: 1, explain: "Lightweight, single binary." },
      { q: "Which KubeEdge module is an MQTT client?", options: ["EdgeHub", "EventBus", "ServiceBus", "Edged"], answer: 1, explain: "ServiceBus is the HTTP client." },
      { q: "Default datastore of K3s:", options: ["etcd", "SQLite", "PostgreSQL", "InfluxDB"], answer: 1, explain: "Fine for small clusters." },
      { type: "tf", q: "In K3s, the server node can also run pods.", answer: true, explain: "k3s-server includes kubelet and kube-proxy." },
      { q: "Edge stream rules engine used with KubeEdge at China Mobile:", options: ["Kuiper", "Sedna", "Traefik", "Flannel"], answer: 0, explain: "Then InfluxDB for storage." },
      { q: "Under packet loss, KubeEdge's response time stayed around:", options: ["6 ms", "60 ms", "600 ms", "1 s"], answer: 0, explain: "Others approached 1 s." },
    ],
    written: [
      { q: "Compare K3s and KubeEdge for IoT edge orchestration.", answer: "**K3s** (Rancher): CNCF-certified lightweight Kubernetes (same YAML), single ~50 MB binary, **512 MB RAM**, preconfigured with containerd, CoreDNS, **Flannel**, Traefik; roles **k3s-server** (API, scheduler, controller + kubelet/kube-proxy) and **k3s-agent** (kubelet + kube-proxy); default **single master + SQLite** (limits), HA needs 3+ servers and a load balancer (HAProxy). Good to run a **whole cluster on the edge** (Raspberry Pis). **KubeEdge** (CNCF): **extends** a cloud Kubernetes control plane to remote edge nodes: **CloudCore** (CloudHub, EdgeController, DeviceController) talks over **websocket** to **EdgeCore** (EdgeHub, Edged, MetaManager/SQLite, EventBus/MQTT, ServiceBus/HTTP, DeviceTwin, Mappers for Modbus/OPC-UA/Bluetooth). ~70 MB at the edge, scales to 100k nodes / 1M pods, ~6 ms response under packet loss, works offline; ecosystem Kuiper, InfluxDB, Sedna. Choose K3s for small autonomous clusters, KubeEdge for **massive, centrally managed** edge fleets with devices." },
    ],
  });

  /* ───────────────────────── Chapter 4 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "offloading",
    number: 4,
    title: "Intelligent edge and task offloading with RL",
    short: "Offloading and RL",
    overview: "Intelligent edge: **pre-processing / filtering** and **edge analytics**, the **task offloading** problem (local, edge or cloud), the **vehicular edge computing** model (computation and communication delays, optimization goal), **reinforcement learning**: environment, reward, policy, **ε-greedy**, **Q-table and Bellman equation**, **Deep Q-Network**, **Double DQN**, the DQL model for offloading, and the queueing view.",
    bigPicture: "Constrained devices cannot run every task fast enough. **Offloading** sends a task to an **edge** server or the **cloud**, trading **transmission delay** for faster **execution**. Deciding where, and with which resources, is a sequential decision problem: **reinforcement learning** (Q-learning, DQN) learns the policy that minimizes the average latency.",
    bigPictureDiagram: M("Where should task m of vehicle k run?", `flowchart LR
  T["🧩 Task m<br/>c cycles, d bits"] --> L["🚗 Local<br/>t = c / f_k"]
  T --> E["🏭 Edge (MEC via RSU)<br/>t = d / λ + c / f_edge"]
  T --> C["☁️ Cloud<br/>t = edge path + ½ RTT to cloud"]
  L --> G["🎯 Minimize average latency<br/>under MEC limits B, C"]
  E --> G
  C --> G`),
    sections: [
      {
        title: "Intelligent edge: filter and analyse",
        simple: "**Pre-processing and filtering**: an edge agent sends only **relevant** information to the cloud → lower transmission and storage costs. **Edge analytics**: edge nodes are more powerful than devices and can run **low-latency, high-throughput** analytics such as **anomaly detection**.",
        diagram: M("Intelligent edge pipeline", `flowchart LR
  S["📟 Raw sensor data"] --> F["🧹 Filter / aggregate"]
  F --> A["🔎 Edge analytics<br/>anomaly detection"]
  A -->|"only events and summaries"| C["☁️ Cloud"]`),
      },
      {
        title: "The vehicular edge computing (VEC) model",
        simple: "Each task can run **locally**, on a **MEC server** (reached through RSUs), or in the **cloud**. Goal: **minimize the average processing latency** under the **communication (B)** and **computation (C)** limits of MEC servers. P says where the task runs; x and β are the allocated computation and bandwidth.",
        table: {
          headers: ["Part", "Formula / idea"],
          rows: [
            ["**Total time**", "t = t_local·P_local + t_edge·P_edge + t_cloud·P_cloud"],
            ["**Local**", "t_local = c / f_k (cycles / CPU frequency)"],
            ["**Edge**", "Transmission d / λ_k,e + execution on the MEC server"],
            ["**Rate**", "λ_k,e = n·w·log₂(1 + p_k·δ_k,e / σ²) (sub-channels, bandwidth, power, gain, noise)"],
            ["**Cloud**", "Edge path + **½ round-trip** over optical fiber"],
          ],
        },
        examTip: "Course example: microcontroller at **f = 1 MHz** (1 instruction = 1 µs), task of **c = 1000** instructions, no waiting → **t_local = 1 ms**.",
      },
      {
        title: "Reinforcement learning basics",
        simple: "An **agent** observes a **state**, takes an **action** in an **environment**, receives a **reward** (positive for goals, negative for bad actions) and learns a **policy** π(a, s) = probability of action a in state s.",
        diagram: M("RL loop", `flowchart LR
  AG["🤖 Agent"] -->|"action aₜ"| EN["🌍 Environment<br/>(simulated or real)"]
  EN -->|"state sₜ₊₁, reward rₜ"| AG`),
        points: [
          "**ε-greedy**: best action with probability **1 − ε**, random action with probability **ε** (exploration vs exploitation).",
          "**Q-table**: Q(s, a) for every state/action, updated with the **Bellman equation**: Q(s, a) ← Q(s, a) + α·[r + γ·maxₐ' Q(s', a') − Q(s, a)].",
          "**Experience replay**: store transitions and train on random mini-batches.",
        ],
      },
      {
        title: "DQN and Double DQN",
        simple: "When the state space is too large for a table, a **neural network** approximates Q(s, a): the **Deep Q-Network**. It is trained by **gradient descent** on the error between Q(s, a) and the target r + γ·max Q_target(s', a'), using a separate **target network**.",
        diagram: M("From Q-table to Double DQN", `flowchart TB
  Q["📋 Q-learning<br/>table Q(s, a)"] -->|"too many states"| D["🧠 DQN<br/>network + target network<br/>+ experience replay"]
  D -->|"max over noisy estimates<br/>→ overestimation"| DD["🧠🧠 Double DQN<br/>one network chooses a',<br/>the other evaluates it"]`),
        examTip: "DQN tends to **overestimate** action values because of the **max** over estimates; **Double DQN** uses **two estimators** to decouple selection and evaluation.",
      },
      {
        title: "DQL model for offloading",
        simple: "How the VEC problem maps onto RL.",
        table: {
          headers: ["RL element", "In the offloading problem"],
          rows: [
            ["**State**", "Available **communication** (Bₐ) and **computation** (Cₐ) resources of MEC servers"],
            ["**Environment**", "The **Internet of Vehicles**: vehicles, tasks, transmit power, channel gain, MEC resources"],
            ["**Action**", "Allocate bandwidth and computing: aₖ,ₑ = {bₖ,ₑ, cₖ,ₑ}"],
            ["**Reward**", "Benefit of the offloading strategy (lower latency)"],
          ],
        },
        points: [
          "Evaluation: **DA-TODQN** (dependency-aware DQN offloading) beats **DA-RO** (dependency-aware random offloading).",
          "Alternative modelling: **queueing model** in discrete time slots, each task scheduled to a **computation** or **transmission** queue and possibly offloaded to edge node n.",
        ],
      },
    ],
    cheatsheet: [
      { term: "Pre-processing", def: "Send only relevant data to the cloud." },
      { term: "Edge analytics", def: "Low-latency analytics (anomaly detection) on edge nodes." },
      { term: "Offloading", def: "Run a task locally, on edge or in cloud; balance compute vs transmission." },
      { term: "t_local", def: "c / f (1000 cycles at 1 MHz = 1 ms)." },
      { term: "Rate", def: "λ = n·w·log₂(1 + p·δ / σ²)." },
      { term: "ε-greedy", def: "Best action with prob. 1 − ε, random with prob. ε." },
      { term: "Bellman", def: "Q ← Q + α[r + γ max Q(s', a') − Q]." },
      { term: "DQN", def: "Neural Q-function + target network + replay." },
      { term: "Double DQN", def: "Two estimators to fix overestimation." },
    ],
    mnemonics: [
      "RL = « **S**ee, **A**ct, **R**eward, **L**earn » (state, action, reward, learn the policy).",
      "Offloading trade-off: « **send time** vs **think time** ».",
    ],
    flashcards: [
      { q: "Two forms of intelligent edge processing?", a: "**Pre-processing / filtering** (send only relevant data) and **edge analytics** (e.g. anomaly detection)." },
      { q: "Two questions of the offloading problem?", a: "**Whether** to offload a task, and **to which** edge node." },
      { q: "Local time for 1000 instructions at 1 MHz?", a: "**1 ms** (1 µs per instruction)." },
      { q: "Edge execution time is made of?", a: "**Transmission delay** (d / λ) + **execution delay** on the MEC server." },
      { q: "What does ε-greedy do?", a: "Picks the **best** action with probability 1 − ε and a **random** one with probability ε." },
      { q: "Why Double DQN?", a: "DQN **overestimates** Q-values due to the max; Double DQN uses **two estimators**." },
      { q: "State, action and reward of the DQL offloading model?", a: "State: **available MEC bandwidth and computation**; action: **allocate b and c**; reward: **offloading benefit** (lower latency)." },
    ],
    quiz: [
      { q: "A task of 2000 cycles on a 1 MHz device takes:", options: ["0.5 ms", "1 ms", "2 ms", "20 ms"], answer: 2, explain: "2000 × 1 µs." },
      { q: "With ε = 0.1, the agent explores:", options: ["10 % of the time", "90 % of the time", "Never", "Always"], answer: 0, explain: "Random action with probability ε." },
      { type: "tf", q: "Deep Q-learning can overestimate action values.", answer: true, explain: "Because of the maximization step." },
      { q: "In the VEC model, MEC servers connect to the cloud via:", options: ["Wireless sub-channels", "High-speed optical fiber", "Bluetooth", "LoRaWAN"], answer: 1, explain: "Half the round trip is added." },
    ],
    written: [
      { q: "Formulate task offloading in vehicular edge computing and explain how deep reinforcement learning solves it.", answer: "Each task m of vehicle k can run **locally** (t = c/f_k), on a **MEC server** via an RSU (transmission d/λ with λ = n·w·log₂(1 + p·δ/σ²), plus execution on the server), or in the **cloud** (edge path + ½ RTT over fiber). Total time t = t_local·P_local + t_edge·P_edge + t_cloud·P_cloud; goal: **minimize the average latency** under the MEC **bandwidth B** and **computation C** limits by choosing P, x (compute) and β (bandwidth). RL: **state** = available MEC resources; **environment** = IoV (vehicles, tasks, power, channel gain); **action** = allocate {b, c}; **reward** = offloading benefit. Q-learning learns Q(s, a) with Bellman updates and **ε-greedy** exploration; with large state spaces a **DQN** approximates Q with a network, a target network and experience replay; **Double DQN** fixes overestimation with two estimators. Result: DA-TODQN outperforms random offloading." },
    ],
  });

  /* ───────────────────────── Chapter 5 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "labs",
    number: 5,
    title: "Labs: ECG over MQTT with LSTM, and K3s on Raspberry Pi",
    short: "Labs",
    overview: "**Lab 1**: why raw sensor streams overload the edge, four data-reduction solutions, simulating an ECG (P, QRS, T), downsampling over **MQTT / Mosquitto**, reconstructing with an **LSTM** (short-term hₜ vs long-term cₜ), the Keras model. **Lab 2**: **K3s vs k3d**, single-server install, checks, restart, **token** and **agent join**, copying and editing **k3s.yaml**.",
    bigPicture: "Both labs serve the same idea: do more **at the edge**. Lab 1 sends **fewer points** and lets an **LSTM** rebuild the signal; Lab 2 builds the **edge cluster** itself with **K3s** on Raspberry Pis.",
    bigPictureDiagram: M("Lab 1 pipeline", `flowchart LR
  S["🫀 ECG sensor simulator<br/>P, QRS, T + noise"] -->|"downsample<br/>1000 → 200 pts/s"| P["📤 MQTT publish"]
  P --> B["📮 Mosquitto broker"]
  B --> E["🏭 Edge subscriber<br/>plot the received points"]
  E --> L["🧠 LSTM forecasting<br/>rebuild missing points"]
  L -->|"only anomalies (arrhythmia)"| C["☁️ Cloud"]`),
    sections: [
      {
        title: "Lab 1: the problem and four solutions",
        simple: "ECG, temperature or vibration sensors produce **continuous high-frequency** data. Sending everything raw costs **bandwidth**, adds **latency**, raises **storage/processing** costs and drains **batteries**.",
        table: {
          headers: ["Solution", "Limit"],
          rows: [
            ["1. **Lower the sampling rate**", "Loss of precision"],
            ["2. **Compress** (lossless ZIP, lossy quantization)", "Computation on weak sensors"],
            ["3. **Local filtering / aggregation** (mean, min/max, heart rate)", "May lose details"],
            ["4. **Edge intelligence** (LSTM predicts missing data, send only anomalies)", "Needs training"],
          ],
        },
        examTip: "Worked example: **1000 → 200 points/s** = **80 % less traffic**, quality kept by LSTM prediction, only **anomalies** go to the cloud.",
      },
      {
        title: "Simulating and transmitting the ECG",
        simple: "The ideal ECG cycle is a **sum of shapes**: a small sine for the **P** wave, Gaussian dips/peaks for **Q, R, S** and a wide Gaussian for **T**. Then add **noise** (0.05·N(0, 1)), or an **extrasystole** (a premature, shorter beat followed by a **compensatory pause**).",
        diagram: M("Part 1: show the problem", `flowchart TB
  A["Program 1 (sensor): generate ECG,<br/>add small variations, sample, publish MQTT"] --> B["Program 2 (edge): subscribe,<br/>read samples, plot"]
  B --> C["Compare 5 points per period vs 20 points:<br/>fewer points = imprecise reconstruction"]`),
      },
      {
        title: "Lab 1: LSTM reconstruction",
        simple: "An **LSTM** is a recurrent network for sequences that solves the **vanishing gradient** of classic RNNs. It keeps two memories: **hₜ** (short-term, recent context, instant prediction) and **cₜ** (long-term, global trends).",
        diagram: M("Keras model of the lab", `flowchart LR
  W["Sliding window<br/>50 (or 100) past points"] --> R["reshape<br/>(samples, timesteps, 1)"]
  R --> L["LSTM(64)<br/>temporal patterns"]
  L --> D["Dense(1)<br/>next value"]
  D --> O["compile(adam, mse)<br/>fit(epochs=10, batch_size=32)"]`),
        points: [
          "**64** = number of LSTM units (capacity); input_shape = (**sequence_length**, **1** feature).",
          "A **longer window** (100) captures a full heartbeat better.",
          "Evaluate by plotting **real vs predicted** signal; try **Bidirectional LSTM, GRU, CNN-LSTM**.",
        ],
      },
      {
        title: "Lab 2: K3s vs k3d",
        simple: "**K3s** (Rancher): lightweight Kubernetes, single **~50 MB** binary, **512 MB RAM**, secure by default, preconfigured with **containerd, CoreDNS, Flannel**, local storage, **Helm controller**, **Traefik** ingress; **CNCF-certified**; one process acts as **server** or **agent**; config in **SQLite**. **k3d** runs K3s clusters **inside Docker containers**: easy multi-node and multi-cluster on one machine.",
        table: {
          headers: ["", "K3s", "k3d"],
          rows: [
            ["Runs", "Directly on hosts / VMs", "In **Docker** containers"],
            ["Multi-cluster", "Manual extra VMs or nodes", "**Built in**"],
            ["Lab choice", "2 Raspberry Pi VMs: 1 server + 1 agent (preferred, harder)", "1 Raspberry Pi, server + pods (simpler)"],
          ],
        },
      },
      {
        title: "Lab 2: commands to know",
        simple: "The standard K3s commands for the lab questions.",
        table: {
          headers: ["Step", "Command"],
          rows: [
            ["Check 64-bit OS (needed for Docker on arm64)", "`getconf LONG_BIT` → **64**"],
            ["Install single server", "`curl -sfL https://get.k3s.io | sh -`"],
            ["Check", "`sudo systemctl status k3s` ; `sudo kubectl get nodes` (node **Ready**, roles control-plane,master) ; `-o wide` adds IPs, OS, kernel, runtime"],
            ["Restart", "`sudo systemctl restart k3s`"],
            ["Get the token", "`sudo cat /var/lib/rancher/k3s/server/node-token`"],
            ["Join an agent", "`curl -sfL https://get.k3s.io | K3S_URL=https://SERVER_IP:6443 K3S_TOKEN=TOKEN sh -`"],
            ["Copy kubeconfig", "`scp /etc/rancher/k3s/k3s.yaml pi@AGENT:~/.kube/config`"],
            ["Point it at the server", "replace `server: https://127.0.0.1:6443` with `https://192.168.58.135:6443`"],
            ["Show config", "`kubectl config view` (clusters, users, contexts; secrets redacted)"],
          ],
        },
      },
    ],
    cheatsheet: [
      { term: "Raw stream cost", def: "Bandwidth, latency, storage, battery." },
      { term: "4 solutions", def: "Lower sampling, compression, local aggregation, edge intelligence." },
      { term: "1000 → 200 pts/s", def: "80 % less traffic." },
      { term: "ECG shape", def: "P (sine), Q R S (Gaussians), T (wide Gaussian)." },
      { term: "LSTM", def: "hₜ short-term, cₜ long-term; fixes vanishing gradient." },
      { term: "Model", def: "LSTM(64) + Dense(1), adam, mse." },
      { term: "K3s", def: "~50 MB, 512 MB RAM, containerd, CoreDNS, Flannel, Traefik, SQLite." },
      { term: "k3d", def: "K3s in Docker; easy multi-cluster." },
      { term: "Node token", def: "/var/lib/rancher/k3s/server/node-token." },
      { term: "Join", def: "K3S_URL=https://IP:6443 K3S_TOKEN=… sh -." },
    ],
    flashcards: [
      { q: "Why not send raw ECG data to the cloud?", a: "High **bandwidth**, more **latency**, high **storage/processing** cost, **battery** drain." },
      { q: "Traffic saved going from 1000 to 200 points/s?", a: "**80 %**." },
      { q: "hₜ vs cₜ in an LSTM?", a: "**hₜ**: short-term, recent context for instant prediction; **cₜ**: long-term memory of global trends." },
      { q: "What do LSTM(64) and Dense(1) mean?", a: "64 recurrent units extract temporal patterns; one output neuron predicts the **next value**." },
      { q: "K3s vs k3d?", a: "K3s runs on hosts/VMs (production-like); **k3d** runs K3s **in Docker**, easy multi-node/multi-cluster." },
      { q: "Where is the K3s join token?", a: "**/var/lib/rancher/k3s/server/node-token**." },
      { q: "What must change in k3s.yaml copied to the agent?", a: "The **server** URL: 127.0.0.1 → the server's IP (e.g. **192.168.58.135**:6443)." },
    ],
    quiz: [
      { q: "An extrasystole in the simulator is:", options: ["A missing beat", "A premature shorter beat + compensatory pause", "A larger T wave", "Pure noise"], answer: 1, explain: "ecg_cycle(t × 0.7) then zeros." },
      { q: "The lab's LSTM loss is:", options: ["Cross-entropy", "MSE", "KL", "Hinge"], answer: 1, explain: "Regression of the next value." },
      { q: "K3s's default ingress controller:", options: ["NGINX", "Traefik", "HAProxy", "Envoy"], answer: 1, explain: "Pre-installed." },
      { type: "tf", q: "getconf LONG_BIT checks whether the OS is 32 or 64 bit.", answer: true, explain: "The lab needs arm64 for Docker." },
      { q: "Agent nodes join the K3s server on port:", options: ["80", "443", "6443", "1883"], answer: 2, explain: "Kubernetes API." },
    ],
    written: [
      { q: "Describe the ECG lab: problem, chain and LSTM solution.", answer: "**Problem**: ECG sensors produce high-frequency streams; sending raw data costs bandwidth, latency, storage and battery. Solutions: lower sampling (precision loss), compression (CPU cost), local aggregation (detail loss), **edge intelligence**. **Chain**: program 1 simulates the ECG (P sine, Q/R/S Gaussians, T wide Gaussian, noise, extrasystole), **samples** it and **publishes over MQTT** to **Mosquitto**; program 2 on the edge **subscribes** and plots. With 5 points per period the curve is badly reconstructed; 20 is better. **LSTM**: windows of 50–100 points → LSTM(64) → Dense(1), adam/MSE, trained to predict the next value; it keeps short-term (hₜ) and long-term (cₜ) memory and fills missing points. Example: 1000 → 200 pts/s (−80 % traffic), LSTM rebuilds the full curve at the edge, only anomalies (arrhythmia) go to the cloud." },
    ],
  });
})();
