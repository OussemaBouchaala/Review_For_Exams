/* DevOps: final exam (RT5). Sources: DevOps CAMS slides, Docker lab, Kubernetes lab, IaC / Terraform / Ansible presentations, Kubernetes deployment strategies, TP4 GitOps + ArgoCD + observability. */
(() => {
  const M = (caption, content) => ({ type: "mermaid", caption, content });
  const S = "devops-exam";

  StudyHub.registerSubject({
    id: S,
    term: "exam",
    hue: 25,
    emoji: "♾️",
    code: "RT5 · INSAT",
    title: "DevOps (final exam)",
    description: "The whole final-exam scope: DevOps culture (CAMS) and the CI/CD pipeline; Docker (images, layers, Dockerfile, Compose, Jenkins pipelines); Kubernetes (Deployments, replicas, Services, LoadBalancer, rolling updates, monitoring) and deployment strategies (Recreate, Rolling, Canary, Blue-Green, A/B, Shadow); Infrastructure as Code (imperative vs declarative, CloudFormation, Terraform, Ansible); GitOps with ArgoCD and observability with Prometheus and Grafana.",
    studyPlan: [
      "Chapter 1: explain **CAMS** and draw the **CI → Delivery → Deployment** pipeline.",
      "Chapter 2: write a **Dockerfile** and a **docker-compose.yml** from memory, and draw the Jenkins **pull → build → push** pipeline.",
      "Chapter 3: know the **kubectl / YAML** objects of the K8s lab and compare the **6 deployment strategies** (downtime, cost, rollback).",
      "Chapter 4: contrast **imperative vs declarative**, then **Terraform** (init / plan / apply / destroy, state) vs **Ansible** (agentless, playbook, inventory, idempotence, Vault).",
      "Chapter 5: the **5 GitOps principles**, **Sync vs Health** status, the **5 demo scenarios**, and the Prometheus → Grafana → alert chain.",
    ],
    chapters: [],
  });

  /* ───────────────────────── Chapter 1 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "cams",
    number: 1,
    title: "DevOps culture (CAMS) and the CI/CD pipeline",
    short: "CAMS and CI/CD",
    overview: "What DevOps is, the **CAMS** model (**Culture, Automation, Measurement, Sharing**), and how it turns into a **CI/CD pipeline** with **Continuous Integration, Continuous Delivery, Continuous Deployment**.",
    bigPicture: "DevOps removes the wall between **developers** (who want change) and **operations** (who want stability). **CAMS** says how: a shared **culture**, **automation** of every repeatable step, **measurement** of everything, and **sharing** of knowledge and tools. The concrete result is a **pipeline** where every commit is built, tested and shipped automatically.",
    bigPictureDiagram: M("CAMS pillars", `flowchart LR
  C["🤝 Culture<br/>shared responsibility,<br/>no blame"] --> A["⚙️ Automation<br/>build, test, deploy,<br/>infrastructure"]
  A --> M["📏 Measurement<br/>metrics, logs,<br/>feedback"]
  M --> S["🔁 Sharing<br/>knowledge, tools,<br/>lessons learned"]
  S --> C`),
    sections: [
      {
        title: "CAMS in practice",
        simple: "CAMS (Damon Edwards and John Willis) is the classic summary of DevOps values; **CALMS** adds **Lean** (small batches, remove waste).",
        table: {
          headers: ["Pillar", "Concretely"],
          rows: [
            ["**Culture**", "Dev + Ops (+ Sec) share goals and on-call, blameless post-mortems"],
            ["**Automation**", "CI/CD, IaC (Terraform, Ansible), containers, GitOps"],
            ["**Measurement**", "Deployment frequency, lead time, MTTR, change failure rate; Prometheus / Grafana"],
            ["**Sharing**", "Shared repos, docs, dashboards, reusable roles (Ansible Galaxy), Helm charts"],
          ],
        },
        examTip: "Each later chapter of this course is one CAMS **A** tool (Docker, Kubernetes, IaC, GitOps) or **M** tool (observability).",
      },
      {
        title: "CI, Continuous Delivery, Continuous Deployment",
        simple: "**CI**: every push is built and tested automatically. **Continuous Delivery**: the artifact is always **ready** to release, a human presses the button. **Continuous Deployment**: it goes to production **automatically**.",
        diagram: M("The pipeline", `flowchart LR
  G["📝 Git push"] --> B["🔨 Build<br/>Maven / npm"]
  B --> T["🧪 Tests<br/>JUnit, SAST"]
  T --> I["🐳 Image<br/>docker build + push"]
  I --> ST["🧭 Staging"]
  ST -->|"manual approval<br/>(Delivery)"| P["🚀 Production"]
  ST -.->|"automatic<br/>(Deployment)"| P
  P --> MO["📊 Monitoring<br/>Prometheus, Nagios"]
  MO -.->|"feedback"| G`),
      },
    ],
    cheatsheet: [
      { term: "CAMS", def: "Culture, Automation, Measurement, Sharing." },
      { term: "CALMS", def: "CAMS + Lean." },
      { term: "CI", def: "Automatic build and test on every push." },
      { term: "Continuous Delivery", def: "Always releasable, manual go." },
      { term: "Continuous Deployment", def: "Automatic go to production." },
    ],
    mnemonics: ["**CAMS**: « Culture Automates, Measures, Shares »."],
    flashcards: [
      { q: "What does CAMS stand for?", a: "**Culture, Automation, Measurement, Sharing**." },
      { q: "Continuous Delivery vs Continuous Deployment?", a: "Delivery: always **ready**, a human approves the release. Deployment: released **automatically**." },
      { q: "Name four DevOps measurement metrics.", a: "**Deployment frequency**, **lead time for changes**, **MTTR**, **change failure rate**." },
    ],
    quiz: [
      { q: "The L in CALMS is:", options: ["Logging", "Lean", "Load", "Linux"], answer: 1, explain: "Small batches, remove waste." },
      { type: "tf", q: "In Continuous Delivery, production releases happen without any human approval.", answer: false, explain: "That is Continuous Deployment." },
    ],
    written: [
      { q: "Explain CAMS and map each pillar to tools seen in the course.", answer: "**Culture**: Dev and Ops share goals and responsibility, blameless reviews. **Automation**: Jenkins CI/CD, Docker images, Kubernetes, Terraform and Ansible (IaC), ArgoCD (GitOps). **Measurement**: monitoring and logs (Prometheus, Grafana, Nagios, Fluentd), DORA metrics. **Sharing**: Git as single source of truth, shared dashboards, reusable Ansible roles (Galaxy) and Helm charts. Together they turn into a pipeline: push → build → test → image → staging → production → monitoring feedback." },
    ],
  });

  /* ───────────────────────── Chapter 2 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "docker",
    number: 2,
    title: "Docker in a DevOps context",
    short: "Docker",
    overview: "Lab 1: containers vs images, running **nginx** on ports **8090 / 8091**, managing containers, a **Spring Boot** app in a **Dockerfile**, **image layers**, linking the app with a **MongoDB** container, **Docker Compose**, Docker's role in CI/CD and its security practices, and **Jenkins** pipelines (pull from GitHub → build image → push to Docker Hub).",
    bigPicture: "An **image** is a read-only template made of **layers**; a **container** is a running instance of it. Because the image carries the app and its dependencies, the same artifact runs identically on a laptop, in CI and in production: that portability is why Docker sits at the heart of DevOps pipelines.",
    bigPictureDiagram: M("From code to running container", `flowchart LR
  C["📄 Code + Dockerfile"] -->|"docker build"| I["🧱 Image<br/>(layers)"]
  I -->|"docker push"| H["☁️ Docker Hub"]
  H -->|"docker pull"| I2["🧱 Image on server"]
  I2 -->|"docker run -p 8090:80"| R["📦 Container"]`),
    sections: [
      {
        title: "Running and managing containers",
        simple: "Two nginx containers from the same image, published on different host ports.",
        table: {
          headers: ["Action", "Command"],
          rows: [
            ["Run nginx on 8090", "`docker run -d --name web1 -p 8090:80 nginx`"],
            ["Second one on 8091", "`docker run -d --name web2 -p 8091:80 nginx`"],
            ["List", "`docker ps` (running) / `docker ps -a` (all)"],
            ["Explore inside", "`docker exec -it web1 bash`"],
            ["Stop / start / remove", "`docker stop web1` / `docker start web1` / `docker rm web1`"],
            ["Logs", "`docker logs web1`"],
          ],
        },
        examTip: "`-p HOST:CONTAINER`: the left port is on your machine, the right one inside the container (nginx listens on 80).",
      },
      {
        title: "Dockerfile and image layers",
        simple: "Each instruction of a Dockerfile creates a **layer**. Layers are **cached and reused**: if only the JAR changes, the base layers are not rebuilt or re-downloaded.",
        diagram: M("Layers of the Spring Boot image", `flowchart TB
  L1["Layer 1: FROM eclipse-temurin:17-jre (base OS + Java)"]
  L2["Layer 2: WORKDIR /app"]
  L3["Layer 3: COPY target/app.jar app.jar"]
  L4["Metadata: EXPOSE 8080, ENTRYPOINT java -jar app.jar"]
  L1 --> L2 --> L3 --> L4`),
        points: [
          "Build: `docker build -t user/bonjour:1.0 .` then `docker run -p 8080:8080 user/bonjour:1.0`.",
          "Put rarely-changing steps **first** to maximize cache reuse.",
        ],
      },
      {
        title: "App + MongoDB, then Docker Compose",
        simple: "Two containers must share a **network** and the app must reach Mongo by its **container name**, not localhost. **Docker Compose** describes both in one YAML file and starts them with one command.",
        diagram: M("docker-compose.yml idea", `flowchart LR
  subgraph NET["🔗 Compose network"]
    APP["📦 app<br/>Spring Boot :8080<br/>spring.data.mongodb.host = mongo"]
    DB["🍃 mongo<br/>official image :27017<br/>volume for data"]
  end
  APP --> DB
  U["🧑 Postman"] -->|"host :8081"| APP`),
        points: [
          "`docker compose up -d` / `docker compose down`.",
          "Use: one command to start a **multi-container** app, reproducible config, easy to change ports, shared by the team.",
        ],
      },
      {
        title: "Docker in CI/CD, security, and Jenkins pipelines",
        simple: "Docker gives an **immutable artifact** built once in CI and promoted to every environment. Good practices: **small / official base images**, **no secrets in images**, run as **non-root**, **scan** images, pin versions, limit resources.",
        diagram: M("Jenkins pipeline of the lab", `flowchart LR
  GH["🐙 GitHub<br/>git pull"] --> MV["🔨 Maven build + tests"]
  MV --> DB["🐳 docker build"]
  DB --> DH["☁️ docker push<br/>Docker Hub"]
  DH --> AN["📜 Ansible / kubectl<br/>deploy"]`),
        points: [
          "Jenkins can be **installed** or run as a **container** (`jenkins/jenkins` image).",
          "Pipeline as code: a **Jenkinsfile** with stages Checkout, Build, Docker Build, Push, Deploy.",
        ],
      },
    ],
    cheatsheet: [
      { term: "Image", def: "Read-only template of layers." },
      { term: "Container", def: "Running instance of an image." },
      { term: "-p 8090:80", def: "Host port 8090 → container port 80." },
      { term: "Layer cache", def: "Unchanged layers reused across builds." },
      { term: "Docker Compose", def: "Multi-container app in one YAML; up / down." },
      { term: "Service name DNS", def: "Containers reach each other by name on the Compose network." },
      { term: "Jenkins pipeline", def: "Pull → build → docker build → push → deploy." },
    ],
    flashcards: [
      { q: "Image vs container?", a: "An image is the **template** (layers); a container is a **running instance** of it." },
      { q: "Why are image layers useful?", a: "They are **cached and shared**: rebuilding or pulling only transfers changed layers." },
      { q: "How does the Spring Boot container reach MongoDB?", a: "Both on the same Docker network; the app uses the **container/service name** (e.g. mongo:27017)." },
      { q: "What is Docker Compose for?", a: "Define and start a **multi-container** application with **one YAML file** and one command." },
      { q: "Three Docker security practices?", a: "**Official, minimal base images**, **no secrets** baked in, run as **non-root** (plus image scanning)." },
    ],
    quiz: [
      { q: "`docker run -p 8091:80 nginx` exposes nginx on:", options: ["Host port 80", "Host port 8091", "Container port 8091", "Random port"], answer: 1, explain: "HOST:CONTAINER." },
      { q: "Which command opens a shell inside a running container?", options: ["docker run -it", "docker exec -it", "docker attach -d", "docker logs"], answer: 1, explain: "exec runs a command in an existing container." },
      { type: "tf", q: "Each Dockerfile instruction like RUN or COPY produces a layer.", answer: true, explain: "Cached for later builds." },
    ],
    written: [
      { q: "Write a Dockerfile and a docker-compose.yml for a Spring Boot app using MongoDB.", answer: "Dockerfile: `FROM eclipse-temurin:17-jre` / `WORKDIR /app` / `COPY target/app.jar app.jar` / `EXPOSE 8080` / `ENTRYPOINT [\"java\",\"-jar\",\"app.jar\"]`. Compose: `services:` → `mongo: image: mongo, ports: [\"27017:27017\"], volumes: [mongo-data:/data/db]` and `app: build: ., ports: [\"8081:8080\"], environment: SPRING_DATA_MONGODB_HOST=mongo, depends_on: [mongo]`, plus `volumes: mongo-data:`. Run `docker compose up -d`; both share the default network so the app reaches Mongo by the name **mongo**; test with Postman on localhost:8081." },
    ],
  });

  /* ───────────────────────── Chapter 3 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "kubernetes",
    number: 3,
    title: "Kubernetes and deployment strategies",
    short: "Kubernetes",
    overview: "Lab 2: deploy a Node.js app (image on Docker Hub) with a **Deployment** YAML, scale **replicas**, expose it with a **Service** (ClusterIP, then **LoadBalancer**), update the image **without downtime**, monitor with **Prometheus** and log with **Fluentd**, and a Jenkins pipeline to Kubernetes (Jenkins, Docker, Git, Docker Hub, Kubernetes, Ansible, Nagios). Then the deployment strategies: **Recreate, Rolling Update, Canary, Blue-Green, A/B + feature flags, Shadow**, and tools **Istio, Helm, Operators**.",
    bigPicture: "You describe the **desired state** (image, replicas, ports) in YAML; Kubernetes keeps reality equal to it. Updating an app is just changing that state, and the **strategy** decides how old pods are replaced: all at once, one by one, or by routing part of the traffic.",
    bigPictureDiagram: M("Objects of the lab", `flowchart LR
  U["🌍 Users"] --> LB["⚖️ Service type LoadBalancer<br/>external IP"]
  LB --> P1["📦 Pod v1"]
  LB --> P2["📦 Pod v1"]
  LB --> P3["📦 Pod v1"]
  D["📄 Deployment<br/>replicas: 3, image: user/node-app:1.0"] -.->|"ReplicaSet manages"| P1
  D -.-> P2
  D -.-> P3`),
    sections: [
      {
        title: "Lab steps and commands",
        simple: "Each step of the lab maps to one kubectl command.",
        table: {
          headers: ["Step", "Command"],
          rows: [
            ["Check cluster", "`kubectl cluster-info`, `kubectl get nodes`"],
            ["Deploy", "`kubectl apply -f deployment.yaml` then `kubectl get pods`"],
            ["Scale", "`kubectl scale deployment node-app --replicas=5` (or edit replicas in YAML)"],
            ["Internal service", "Service `type: ClusterIP`, test from a pod"],
            ["External", "Service `type: LoadBalancer` → `kubectl get svc` shows EXTERNAL-IP"],
            ["Update image", "`kubectl set image deployment/node-app app=user/node-app:2.0` ; `kubectl rollout status`"],
            ["Undo", "`kubectl rollout undo deployment/node-app`"],
            ["Logs", "`kubectl logs pod-name` (Fluentd ships them centrally)"],
          ],
        },
      },
      {
        title: "Basic strategies",
        simple: "**Recreate**: stop all old pods, then start new ones → **downtime**, fine for internal tools. **Rolling Update** (Kubernetes **default**): replace pods progressively → no downtime. **Canary**: a **small %** of users get the new version first.",
        diagram: M("Rolling update", `flowchart LR
  S0["v1 v1 v1"] --> S1["v2 v1 v1"] --> S2["v2 v2 v1"] --> S3["v2 v2 v2"]`),
      },
      {
        title: "Advanced strategies",
        simple: "**Blue-Green**: two identical environments; switch all traffic from Blue to Green at once, instant rollback, **double resources**. **A/B testing + feature flags**: different variants to measure user impact. **Shadow**: the new version receives a **copy** of real traffic, users never see its answers.",
        diagram: M("Blue-Green and Canary", `flowchart TB
  subgraph BG["🔵🟢 Blue-Green"]
    R1["Router"] -->|"100 %"| B["Blue v1 (live)"]
    R1 -.->|"switch"| G["Green v2 (validated)"]
  end
  subgraph CA["🐤 Canary"]
    R2["Router"] -->|"95 %"| V1["v1"]
    R2 -->|"5 %"| V2["v2"]
  end`),
        table: {
          headers: ["Strategy", "Downtime", "Extra cost", "Rollback", "Typical user"],
          rows: [
            ["**Recreate**", "Yes", "None", "Redeploy", "Internal / non-critical"],
            ["**Rolling**", "No", "Low", "rollout undo", "Default, high availability"],
            ["**Canary**", "No", "Low", "Shift traffic back", "Streaming, e-commerce"],
            ["**Blue-Green**", "No", "**×2 env**", "**Instant** switch", "Finance"],
            ["**A/B**", "No", "Low", "Turn flag off", "Product experiments"],
            ["**Shadow**", "No", "High (copy traffic)", "Nothing to undo", "Realistic load tests"],
          ],
        },
      },
      {
        title: "Tools and good practices",
        simple: "**Istio** (service mesh): fine-grained **traffic control** and security, ideal for **canary / A/B**. **Helm**: **package manager** for Kubernetes apps (charts). **Operators**: automate specialized apps with custom rules.",
        points: [
          "Risks: config errors cause outages, rollbacks get hard in **multi-cluster**.",
          "Mitigate with **CI/CD automation**, **monitoring metrics**, and testing in **pre-production**.",
        ],
      },
    ],
    cheatsheet: [
      { term: "Deployment", def: "Desired state: image + replicas; manages a ReplicaSet." },
      { term: "ClusterIP", def: "Internal service." },
      { term: "LoadBalancer", def: "External IP from the cloud." },
      { term: "Recreate", def: "Stop all, start all: downtime." },
      { term: "Rolling", def: "Default, pod by pod." },
      { term: "Canary", def: "Small % of users first." },
      { term: "Blue-Green", def: "Two envs, switch, instant rollback, ×2 cost." },
      { term: "Shadow", def: "Copy of traffic, no user impact." },
      { term: "Istio / Helm / Operators", def: "Traffic mesh / packages / app automation." },
    ],
    mnemonics: ["Strategies by risk: « **R**eally **R**isky **C**hanges **B**ecome **A**lmost **S**afe » (Recreate, Rolling, Canary, Blue-Green, A/B, Shadow)."],
    flashcards: [
      { q: "Default Kubernetes deployment strategy?", a: "**Rolling Update**." },
      { q: "Main drawback of Blue-Green?", a: "Needs **two full environments** (double resources)." },
      { q: "What makes Shadow deployment safe?", a: "The new version gets a **copy** of production traffic but its responses are **not returned** to users." },
      { q: "How to expose a Deployment outside the cluster in the lab?", a: "A **Service of type LoadBalancer**, reached through its **EXTERNAL-IP**." },
      { q: "Which tool helps canary and A/B routing?", a: "**Istio** (service mesh)." },
    ],
    quiz: [
      { q: "Which strategy causes downtime?", options: ["Rolling", "Recreate", "Canary", "Blue-Green"], answer: 1, explain: "Old pods stop before new ones start." },
      { q: "Financial services often prefer:", options: ["Recreate", "Shadow", "Blue-Green", "A/B"], answer: 2, explain: "Instant rollback, minimal risk." },
      { q: "Helm is:", options: ["A service mesh", "A Kubernetes package manager", "A monitoring tool", "A CNI plugin"], answer: 1, explain: "Charts." },
      { type: "tf", q: "kubectl rollout undo returns a Deployment to its previous revision.", answer: true, explain: "Uses the rollout history." },
    ],
    written: [
      { q: "Compare Rolling Update, Canary and Blue-Green, and say when to use each.", answer: "**Rolling Update** (default): replaces pods progressively, no downtime, little extra capacity; both versions coexist briefly; good default for stateless high-availability apps. **Canary**: route a small share of traffic (e.g. 5 %) to v2, watch metrics, then increase; limits blast radius; needs traffic control (Istio) and monitoring; used by streaming / e-commerce. **Blue-Green**: run v2 (Green) next to v1 (Blue), validate, switch all traffic at once; **instant rollback** by switching back, but **double resources**; used where risk must be minimal (finance). Recreate is only for non-critical apps that tolerate downtime." },
    ],
  });

  /* ───────────────────────── Chapter 4 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "iac",
    number: 4,
    title: "Infrastructure as Code: Terraform and Ansible",
    short: "IaC",
    overview: "Limits of **traditional** infrastructure deployment, what **IaC** is and its **benefits**, **imperative vs declarative**, IaC in DevOps pipelines, **AWS CloudFormation**, **Terraform** (providers, resources, state, write / plan / apply, the EC2 example), **Ansible** (control node, managed nodes, inventory, playbooks, modules, ad-hoc, Vault, Galaxy, execution steps, idempotence) and how the tools compare.",
    bigPicture: "Instead of clicking in a console, you **write the infrastructure** in files, version them in Git, review and test them, and let a tool make reality match. **Terraform** is best at **provisioning** (create the servers, networks); **Ansible** is best at **configuring** them (install and start software). They are complementary.",
    bigPictureDiagram: M("Provision then configure", `flowchart LR
  G["📁 Git repo<br/>.tf + playbooks"] --> TF["🏗️ Terraform<br/>init, plan, apply"]
  TF --> INF["☁️ EC2, network, DNS"]
  INF --> AN["🔧 Ansible playbook<br/>over SSH"]
  AN --> APP["🌐 Apache / app running"]`),
    sections: [
      {
        title: "From manual to IaC",
        simple: "Traditional: **GUI** consoles or **platform-specific scripts** (Bash, PowerShell). Limits: **manual and slow**, **error-prone**, **inconsistent**, **configuration drift**, hard to scale, hard to document.",
        table: {
          headers: ["IaC benefit", "Why"],
          rows: [
            ["**Speed and efficiency**", "Automated creation and changes"],
            ["**Version control**", "Git history, review, rollback"],
            ["**Collaboration and CI/CD**", "Infra changes go through pipelines"],
            ["**Consistency**", "Same code for Dev, SIT, UAT, Prod"],
            ["**SAST**", "Static security analysis of the templates"],
            ["**Multi-cloud**", "Automation within and across clouds"],
          ],
        },
      },
      {
        title: "Imperative vs declarative",
        simple: "Imperative = **how** (step by step: forward 1 mile, turn right…). Declarative = **what** (« go to INSAT »): the engine finds the path.",
        diagram: M("Two ways to reach INSAT", `flowchart LR
  subgraph IMP["🧭 Imperative"]
    I1["Forward 1 mile"] --> I2["Turn right"] --> I3["Forward 2 miles"] --> I4["Turn left"] --> I5["Arrive"]
  end
  subgraph DEC["🎯 Declarative"]
    D1["Desired state: be at INSAT"] --> D2["Engine computes the path"]
  end`),
        table: {
          headers: ["Imperative", "Declarative"],
          rows: [
            ["Starting point matters", "Starting point does not matter"],
            ["Hard to audit and to detect drift", "Easy to validate and detect drift"],
            ["Not repeatable, complex logic", "Repeatable in a pipeline, **idempotent**"],
            ["Changing the goal = rewrite steps", "Changing the goal handled automatically"],
          ],
        },
        examTip: "IaC in pipelines also supports **blue/green, canary, rolling** release strategies for infrastructure.",
      },
      {
        title: "AWS CloudFormation",
        simple: "AWS-native IaC: **templates** of your infrastructure; CloudFormation provisions resources **in dependency order**; templates are versioned and integrated with CI/CD. Components: **resources** (EC2, S3, RDS), **app config** (CodeDeploy, Secrets Manager), **OS/host** (AMIs, IAM roles, Security Groups).",
      },
      {
        title: "Terraform",
        simple: "Open-source tool by **HashiCorp (2014)**, **agentless**, **declarative**, written in **HCL**. Over 3,000 integrations / 250 partners (AWS, Azure, GCP).",
        diagram: M("Terraform concepts and workflow", `flowchart LR
  PR["🔌 Provider<br/>plugin for a cloud"] --> RS["🧱 Resources<br/>VMs, networks, DNS"]
  RS --> W["✍️ Write"] --> P["👀 terraform plan<br/>preview"] --> A["✅ terraform apply<br/>provision"]
  A --> ST["💾 State file<br/>local or remote (S3)"]
  ST -.->|"diff with desired"| P
  A -.-> D["🗑️ terraform destroy"]`),
        points: [
          "`terraform init` downloads provider plugins.",
          "Files: `provider.tf` (`provider \"aws\" { region = var.aws_region }`), `variables.tf` (`aws_region` default us-west-2, `instance_type` default t2.micro), `main.tf` (`resource \"aws_instance\" \"instance-1\" { ami = ..., instance_type = var.instance_type }`).",
          "State **local** for solo/testing, **remote** (S3 bucket) for teams/production.",
          "Benefits: IaC, **multi-platform**, **modules** (reuse), team collaboration.",
        ],
      },
      {
        title: "Ansible",
        simple: "Automation for **configuration management** and **app deployment**. **Agentless** (SSH for Linux, **WinRM** for Windows), **declarative YAML**, **idempotent**, **modular**.",
        diagram: M("Ansible architecture", `flowchart LR
  CN["🖥️ Control node<br/>ansible, playbooks"] --> INV["📋 Inventory<br/>[webservers] 192.168.1.10, .11"]
  CN -->|"SSH / WinRM<br/>push modules"| MN1["🖥️ Managed node"]
  CN -->|"parallel"| MN2["🖥️ Managed node"]
  MN1 -->|"result"| CN
  MN2 -->|"result"| CN`),
        table: {
          headers: ["Playbook line", "Meaning"],
          rows: [
            ["`hosts: webservers`", "Inventory group to target"],
            ["`become: yes`", "Run as root"],
            ["`apt: name=apache2 state=present`", "Install the package if missing"],
            ["`when: ansible_os_family == \"Debian\"`", "Condition"],
            ["`service: name=apache2 state=started enabled=yes`", "Start now and at boot"],
          ],
        },
        points: [
          "Execution: read **inventory** → connect → send **module** per task → **parallel** on hosts → **report** → **idempotence** check → error handling (retry / skip).",
          "**Ad-hoc**: `ansible web_servers -m command -a \"df -h\"` (one-off, no playbook).",
          "**Vault**: encrypt passwords, API keys. **Galaxy**: share roles and collections. Inventory can be **INI, YAML or dynamic** (cloud API).",
          "Install: `sudo apt update && sudo apt install ansible -y`.",
        ],
      },
    ],
    cheatsheet: [
      { term: "IaC", def: "Provision and manage infra through code." },
      { term: "Configuration drift", def: "Real infra diverging from the intended config." },
      { term: "Declarative", def: "What is wanted; idempotent, repeatable." },
      { term: "CloudFormation", def: "AWS templates, dependency-ordered provisioning." },
      { term: "Terraform", def: "HashiCorp, HCL, agentless, declarative, state." },
      { term: "Terraform cmds", def: "init, plan, apply, destroy." },
      { term: "Ansible", def: "Agentless (SSH/WinRM), YAML playbooks, idempotent." },
      { term: "Inventory", def: "Hosts and groups (INI, YAML, dynamic)." },
      { term: "Ansible Vault", def: "Encrypt secrets." },
      { term: "Ansible Galaxy", def: "Share roles and playbooks." },
    ],
    compare: [{
      title: "Configuration / provisioning tools",
      headers: ["", "Terraform", "Ansible", "Puppet / Chef"],
      rows: [
        ["Focus", "**Provisioning** infrastructure", "**Configuration** and app deployment", "Configuration (Chef: whole infra)"],
        ["Agent", "Agentless (APIs)", "Agentless (SSH/WinRM)", "Agent on nodes"],
        ["Language", "HCL, declarative", "YAML, declarative", "DSL / Ruby"],
        ["State", "State file", "Checks live state", "Agent reports"],
      ],
    }],
    mnemonics: ["Terraform workflow: « **I P A D** » = Init, Plan, Apply, Destroy.", "Terraform **builds the house**, Ansible **furnishes it**."],
    flashcards: [
      { q: "Five limits of traditional infrastructure deployment?", a: "**Manual/slow**, **error-prone**, **inconsistent**, **configuration drift**, hard to **scale** and **document**." },
      { q: "Why is declarative IaC easier to audit?", a: "The files describe the **desired end state**; drift is a **diff** between that and reality; runs are **idempotent**." },
      { q: "What does the Terraform state do?", a: "Tracks the **current** infrastructure so Terraform can compute what to **create, update or delete**." },
      { q: "Local vs remote Terraform state?", a: "Local: solo/testing. Remote (e.g. **S3**): team/production." },
      { q: "How does Ansible reach Windows hosts?", a: "Through **WinRM** (SSH for Linux/Unix)." },
      { q: "What is idempotence in Ansible?", a: "Running the same playbook again **changes nothing** if the system already matches the desired state." },
      { q: "Terraform vs Ansible?", a: "Terraform **provisions** infrastructure; Ansible **configures** and deploys apps; used together." },
    ],
    quiz: [
      { q: "Which command previews Terraform changes?", options: ["init", "plan", "apply", "show"], answer: 1, explain: "Then apply." },
      { q: "Ansible's encrypted secrets feature is:", options: ["Galaxy", "Vault", "Tower", "Facts"], answer: 1, explain: "ansible-vault." },
      { q: "`become: yes` means:", options: ["Run in parallel", "Run with root privileges", "Skip on error", "Use WinRM"], answer: 1, explain: "Privilege escalation." },
      { type: "tf", q: "Terraform requires an agent installed on each VM.", answer: false, explain: "It is agentless and talks to provider APIs." },
      { q: "`ansible web_servers -m command -a \"df -h\"` is:", options: ["A playbook", "An ad-hoc command", "A role", "A Vault command"], answer: 1, explain: "Quick one-off task." },
    ],
    written: [
      { q: "Explain the Terraform workflow on the EC2 example, then how Ansible would complete it.", answer: "**Write**: `provider \"aws\" { region = var.aws_region }`; `variables.tf` declares `aws_region` (default us-west-2) and `instance_type` (t2.micro); `main.tf` declares `resource \"aws_instance\" \"instance-1\" { ami = \"ami-12345678\", instance_type = var.instance_type }`. **terraform init** downloads the AWS provider; **plan** compares desired config with the **state** and previews changes; **apply** creates the instance and updates the state (local, or remote S3 for teams); **destroy** removes everything. Then **Ansible** configures it: inventory lists the new IP under `[webservers]`; a playbook with `hosts: webservers`, `become: yes` uses `apt` to install apache2 (`state: present`) and `service` to start and enable it; agentless over SSH, idempotent, secrets in Vault." },
    ],
  });

  /* ───────────────────────── Chapter 5 ───────────────────────── */
  StudyHub.addChapter(S, {
    id: "gitops",
    number: 5,
    title: "GitOps with ArgoCD, and observability",
    short: "GitOps and observability",
    overview: "TP4. Part A: **GitOps** continuous deployment with **ArgoCD**: Single Source of Truth, **pull-based** CD, **drift detection and self-healing**, **Sync status vs Health status**, **rollback and history**; repository structured with **Kustomize** or **Helm**; Application with **automated sync** and **selfHeal: true**; the 4 live scenarios. Part B: **Prometheus + Grafana** (kube-prometheus-stack, ServiceMonitor, ArgoCD and cluster metrics, PromQL dashboard, alerting) and the correlation scenario. Grading grid.",
    bigPicture: "In GitOps, **Git is the truth**: the desired state of the cluster lives in a repo, and **ArgoCD**, running inside the cluster, **pulls** it and keeps the cluster equal to it. Any manual change is **drift** and gets reverted. **Observability** closes the loop: Prometheus scrapes metrics, Grafana shows them, alerts fire when something goes wrong.",
    bigPictureDiagram: M("GitOps + observability loop", `flowchart LR
  DEV["👩‍💻 git push<br/>replicas / image tag"] --> GIT["📁 Git repo<br/>Kustomize / Helm<br/>(single source of truth)"]
  ARGO["🐙 ArgoCD<br/>auto-sync + selfHeal"] -->|"pull, compare"| GIT
  ARGO -->|"apply"| K8S["☸️ Cluster"]
  K8S -->|"/metrics"| PROM["🔥 Prometheus"]
  ARGO -->|"argocd metrics"| PROM
  PROM --> GRAF["📊 Grafana<br/>PromQL dashboard"]
  PROM --> AL["🚨 Alertmanager"]`),
    sections: [
      {
        title: "The five GitOps principles of the lab",
        simple: "What the repo and ArgoCD setup must demonstrate.",
        table: {
          headers: ["Principle", "Meaning"],
          rows: [
            ["**Single Source of Truth**", "Desired state of app + K8s infra fully declared in Git"],
            ["**Pull-based CD**", "ArgoCD watches Git and applies changes; **no external push** access to the cluster"],
            ["**Drift + self-healing**", "Manual change on the cluster detected and **reconciled** back to Git"],
            ["**Sync vs Health**", "Synced / OutOfSync (vs Git) is not Healthy / Progressing / Degraded (real pods)"],
            ["**Rollback + history**", "Return instantly to a previous stable revision"],
          ],
        },
        diagram: M("Push vs pull deployment", `flowchart TB
  subgraph PUSH["Push (classic CI)"]
    CI["CI server"] -->|"kubectl apply<br/>needs cluster credentials"| C1["Cluster"]
  end
  subgraph PULL["Pull (GitOps)"]
    A2["ArgoCD inside cluster"] -->|"watch and pull"| G2["Git"]
    A2 --> C2["Cluster"]
  end`),
      },
      {
        title: "Sync status vs Health status",
        simple: "**Sync** compares the cluster's manifests to **Git**. **Health** looks at whether the resources actually **work**. They are independent.",
        diagram: M("Scenario 3: a bad image tag", `flowchart LR
  G["Git: image: app:does-not-exist"] --> A["ArgoCD applies it"]
  A --> S["Sync: ✅ Synced<br/>cluster matches Git"]
  A --> H["Health: ❌ Degraded<br/>pod in ErrImagePull"]`),
        examTip: "Classic exam question: an app can be **Synced but Degraded** (Git is wrong), or **OutOfSync but Healthy** (someone edited the cluster by hand).",
      },
      {
        title: "The five live scenarios",
        simple: "What you must show during the defense.",
        table: {
          headers: ["#", "Scenario", "What to show"],
          rows: [
            ["1", "**Automated CD**", "Change replicas or image tag in Git → cluster updates with no manual step"],
            ["2", "**Drift + self-healing**", "`kubectl delete deployment` or `kubectl edit` → ArgoCD shows OutOfSync and restores it"],
            ["3", "**Sync vs Health**", "Non-existent image → Synced but Degraded / ErrImagePull"],
            ["4", "**History and rollback**", "Roll back from the History tab; note that **auto-sync is disabled** by a manual rollback (otherwise Git would re-apply the bad version) until Git is fixed"],
            ["5", "**GitOps + metrics + alerting**", "Scale up or re-inject the bad image; watch PromQL curves and the alert go **Firing** then back to **Normal**"],
          ],
        },
      },
      {
        title: "Observability stack",
        simple: "Deploy **kube-prometheus-stack** (Prometheus, Grafana, Alertmanager, kube-state-metrics), ideally **through ArgoCD** itself (second Application or **App-of-Apps**).",
        points: [
          "Scraping via **ServiceMonitor / PodMonitor**: ArgoCD endpoints `argocd-metrics`, `argocd-server-metrics`, `argocd-repo-server-metrics`; key metrics `argocd_app_info` (sync and health), `argocd_app_sync_total`, Git request counters.",
          "Cluster and app: **kube-state-metrics** (desired vs available vs unavailable pods), container CPU / memory, **restarts**, app `/metrics`.",
          "Grafana: Prometheus as data source; one dashboard with Sync / Health state, sync history, pod counts, CPU / memory, error and restart rate.",
          "Alert example: app **Degraded or OutOfSync for more than 2 minutes**, or a pod stuck in **ImagePullBackOff / CrashLoopBackOff**.",
        ],
      },
      {
        title: "Deliverables and grading",
        simple: "Structured Git repos (Kustomize or Helm manifests, ArgoCD Applications, ServiceMonitors, Grafana JSON export, README with architecture and PromQL) + live demo of the 5 scenarios.",
        table: {
          headers: ["Criterion", "Weight"],
          rows: [
            ["GitOps architecture and manifest structure", "**25 %**"],
            ["ArgoCD mastery, 4 CD scenarios", "**30 %**"],
            ["Prometheus / Grafana, PromQL, alerting", "**30 %**"],
            ["Engineering judgement (explanations, security, practices)", "**15 %**"],
          ],
        },
      },
    ],
    cheatsheet: [
      { term: "GitOps", def: "Git = single source of truth; pull-based reconciliation." },
      { term: "ArgoCD Application", def: "Points to a Git path; automated sync + selfHeal: true." },
      { term: "Drift", def: "Cluster differs from Git; self-heal reverts it." },
      { term: "Sync status", def: "Synced / OutOfSync vs Git." },
      { term: "Health status", def: "Healthy / Progressing / Degraded (real state)." },
      { term: "App-of-Apps", def: "One ArgoCD app that deploys other apps." },
      { term: "ServiceMonitor", def: "Tells Prometheus what to scrape." },
      { term: "argocd_app_info", def: "Sync and health per app." },
      { term: "argocd_app_sync_total", def: "Sync counter." },
      { term: "Alert", def: "Degraded/OutOfSync > 2 min, ImagePullBackOff, CrashLoopBackOff." },
    ],
    mnemonics: ["GitOps principles « **S P D S R** »: Source of truth, Pull, Drift-heal, Sync≠Health, Rollback."],
    flashcards: [
      { q: "What does pull-based CD mean?", a: "An agent **inside** the cluster (ArgoCD) **pulls** the desired state from Git; CI never needs cluster credentials." },
      { q: "What does selfHeal: true do?", a: "If someone changes the cluster by hand, ArgoCD **reverts** it to the Git state." },
      { q: "Why can an app be Synced but Degraded?", a: "The cluster matches **Git**, but what Git describes **does not work** (e.g. non-existent image → ErrImagePull)." },
      { q: "Effect of a manual rollback on auto-sync?", a: "ArgoCD **turns auto-sync off**, otherwise it would re-apply the broken Git version; fix Git then re-enable it." },
      { q: "Three ArgoCD metrics endpoints?", a: "**argocd-metrics**, **argocd-server-metrics**, **argocd-repo-server-metrics**." },
      { q: "Two ways to structure the manifests repo?", a: "**Kustomize** (base + overlays) or a **Helm chart**." },
    ],
    quiz: [
      { q: "A pod in ErrImagePull after a Git change makes the ArgoCD app:", options: ["OutOfSync / Healthy", "Synced / Degraded", "OutOfSync / Degraded", "Synced / Healthy"], answer: 1, explain: "Git matches; health fails." },
      { q: "Which resource tells Prometheus which services to scrape?", options: ["Ingress", "ServiceMonitor", "ConfigMap", "Kustomization"], answer: 1, explain: "Prometheus Operator CRD." },
      { type: "tf", q: "In GitOps, the CI server runs kubectl apply against production with stored credentials.", answer: false, explain: "That is push-based; GitOps is pull-based." },
      { q: "Weight of Prometheus/Grafana/alerting in the TP4 grade:", options: ["15 %", "25 %", "30 %", "50 %"], answer: 2, explain: "Same as the ArgoCD scenarios." },
    ],
    written: [
      { q: "Describe a GitOps pipeline with ArgoCD and its observability, and walk through the drift and bad-image scenarios.", answer: "Manifests live in a Git repo structured with **Kustomize** overlays or a **Helm** chart: the **single source of truth**. ArgoCD, inside the cluster, has an **Application** pointing to that repo with **automated sync** and **selfHeal: true**; it **pulls** and reconciles (no push credentials). **Drift**: `kubectl delete deployment` makes the app **OutOfSync**; self-heal recreates it immediately. **Bad image**: pushing a non-existent tag keeps the app **Synced** (cluster = Git) but **Degraded** (ErrImagePull) because health is evaluated on real pods; fix with **History and Rollback** (which disables auto-sync until Git is corrected) or by reverting the commit. **Observability**: kube-prometheus-stack deployed via ArgoCD (App-of-Apps); **ServiceMonitors** scrape argocd-metrics / server / repo-server and kube-state-metrics; Grafana dashboard with PromQL on `argocd_app_info`, `argocd_app_sync_total`, desired vs available pods, CPU/memory, restarts; an alert fires if an app is Degraded/OutOfSync for over 2 minutes or a pod is in ImagePullBackOff/CrashLoopBackOff, and returns to Normal once Git fixes it." },
    ],
  });
})();
