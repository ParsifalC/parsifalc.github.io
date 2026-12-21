const PROFILE_BASE = {
  name: 'Parsifal',
  handle: '@ParsifalC',
  title: 'Full-Stack + AI Engineer',
  email: 'zmw@izmw.me',
  github: 'https://github.com/ParsifalC',
};

const PROFILE_COPY = {
  en: {
    bio: 'Starting from iOS interaction engineering, I bring craft and attention to detail into AI products, agent collaboration, deskside hardware, and automation infrastructure. I like turning ideas into tools that are usable, maintainable, and built to evolve.',
    location: 'Hangzhou, China',
    principles: [
      'Understand the real use case before choosing the technical stack.',
      'Distill complex capabilities into clear, calm interactions.',
      'Make execution traceable and systems easy to maintain.',
      'Respect collaborative credit and share knowledge openly.',
    ],
    timeline: [
      {
        year: '2014',
        title: 'Starting with iOS Interaction',
        text: 'Began mobile development, focusing on how layout, motion, and tactile feedback come together to shape user experience.',
      },
      {
        year: '2017',
        title: 'Turning Interaction Craft into Components',
        text: 'Distilled custom collection view layouts and transitions into CPCollectionViewKit, turning interface explorations into reusable code.',
      },
      {
        year: '2026',
        title: 'Moving into AI Products & Systems',
        text: 'Bringing interaction craft to deskside companions, voice learning, agent orchestration, and multi-platform automation—bridging user experience with engineering rigor.',
      },
    ],
  },
  zh: {
    bio: '我从 iOS 交互开发出发，把对细节的关注带入 AI 产品、Agent 协作、桌边硬件与自动化基础设施。喜欢把想法做成可使用、可维护、可继续演进的工具。',
    location: '杭州，中国',
    principles: [
      '先理解使用场景，再决定技术方案。',
      '把复杂能力整理成清晰的交互。',
      '让执行过程可追溯，让系统便于维护。',
      '尊重协作署名，也重视知识分享。',
    ],
    timeline: [
      {
        year: '2014',
        title: '从 iOS 交互出发',
        text: '开始移动端开发，关注布局、动画与操作反馈如何共同构成体验。',
      },
      {
        year: '2017',
        title: '把交互经验做成组件',
        text: '通过 CPCollectionViewKit 整理集合视图布局与转场，让界面探索成为可复用的代码。',
      },
      {
        year: '2026',
        title: '走向 AI 产品与系统',
        text: '把交互经验带入桌面助理、语音学习、Agent 协作与多端自动化工具，连接使用体验与工程实现。',
      },
    ],
  },
};

const CATEGORY_DEFS = [
  { id: 'agents', en: 'AGENTS', labels: { en: 'Agents', zh: 'Agent 协作' } },
  { id: 'products', en: 'PRODUCTS', labels: { en: 'AI Products', zh: 'AI 产品' } },
  { id: 'infrastructure', en: 'INFRASTRUCTURE', labels: { en: 'Infrastructure', zh: '基础设施' } },
  { id: 'craft', en: 'CRAFT', labels: { en: 'Craft & Community', zh: '交互与社区' } },
];

const LINK_LABELS = {
  source: { en: 'Source Code', zh: '开源代码' },
  community: { en: 'Community Weekly', zh: '社区周报' },
};

const PROJECT_DEFS = [
  {
    id: 'ahda',
    number: '01',
    title: 'Ahda',
    category: 'products',
    access: 'private',
    year: '2026',
    tech: ['C++20', 'Swift', 'HarmonyOS', 'Go', 'ESP32'],
    links: [],
    visual: 'companion',
    featured: true,
    copy: {
      en: {
        kicker: 'Deskside AI Companion',
        summary: 'Turns a deskside phone into a quiet screen and presence for asynchronous work.',
        description: 'I designed and built this cross-platform personal deskside assistant. A secondary phone reflects task state through restrained widescreen dual-eye expressions and gentle cues, powered by a shared C++20 core, a local Go service, and an ESP32 servo dock.',
        role: 'Creator · Cross-Platform Architecture & Experience Design',
        highlights: [
          { title: 'Calm Deskside Presence', text: 'Presents async progress with a dual-eye stage and unobtrusive cues, reducing constant window switching on the main display.' },
          { title: 'Shared Cross-Platform Core', text: 'Unifies state arbitration, gaze filtering, and dock protocol in a C++20 core bridging iOS and HarmonyOS.' },
          { title: 'Hardware–Software Integration', text: 'Connects desktop agent workflows through a local task hub and coordinates motion with a BLE servo dock.' },
        ],
      },
      zh: {
        kicker: '桌边桌面助理',
        summary: '用桌边手机做屏幕与感知，以低打扰的方式承接异步任务。',
        description: '我主导设计并开发这套跨端个人桌面助理。桌边手机通过克制的横屏双瞳表情与轻提示反馈任务状态，背后由共享 C++20 核心、Go 本地服务与 ESP32 舵机底座协同驱动。',
        role: '发起人 · 跨端架构与体验设计',
        highlights: [
          { title: '克制的桌边陪伴', text: '用双瞳舞台与低打扰轻提示呈现异步进度，减少反复切换主屏窗口。' },
          { title: '跨平台共享核心', text: '以 C++20 核心统一状态仲裁、视线滤波与底座协议，桥接 iOS 与鸿蒙端。' },
          { title: '软硬件协同', text: '通过本地任务服务连接桌面 Agent 工作流，并联动 BLE 舵机底座响应。' },
        ],
      },
    },
  },
  {
    id: 'flowpilot',
    number: '02',
    title: 'FlowPilot',
    category: 'agents',
    access: 'open',
    year: '2026',
    tech: ['Python', 'Swift', 'SwiftUI', 'AppKit'],
    links: [{ kind: 'source', url: 'https://github.com/ParsifalC/codex-flow' }],
    visual: 'orchestration',
    featured: true,
    copy: {
      en: {
        kicker: 'Multi-Agent Orchestration',
        summary: 'Brings clarity to multi-agent delegation, routing policies, and task progress.',
        description: 'I evolved Codex multi-agent orchestration into a unified policy runtime—combining dynamic worker budgets, zero-cost deterministic telemetry, and a native macOS floating HUD so policy choices, conversation diagnostics, and execution state stay legible.',
        role: 'Author · Orchestration Runtime & Native UI',
        highlights: [
          { title: 'Multi-Policy Runtime', text: 'Dynamically allocates reasoning depth and worker budgets across efficiency, balance, quality, and speed profiles.' },
          { title: 'Deterministic Telemetry', text: 'Tracks delegation and execution traces with zero extra model overhead for clean post-run analysis.' },
          { title: 'Native Floating HUD', text: 'Pairs a macOS floating overlay with a cross-platform CLI to monitor task progress without breaking flow.' },
        ],
      },
      zh: {
        kicker: '多 Agent 编排',
        summary: '让多 Agent 的分工、策略与任务进展更清晰。',
        description: '我将 Codex 多 Agent 编排升级为统一策略运行时，结合动态 Worker 预算、零成本确定性遥测与 macOS 原生悬浮窗，让策略选择、对话分析和执行进展清晰可见。',
        role: '作者 · 编排运行时与原生交互',
        highlights: [
          { title: '多策略运行时', text: '围绕效率、均衡、质量与速度动态分配推理层级与 Worker 预算。' },
          { title: '确定性遥测', text: '用零额外模型开销的记录与对话分析，呈现任务分工与执行过程。' },
          { title: '原生悬浮交互', text: '通过 macOS 悬浮界面与跨平台 CLI，减少查看任务进度的上下文切换。' },
        ],
      },
    },
  },
  {
    id: 'ai-relay',
    number: '03',
    title: 'AI Relay',
    category: 'infrastructure',
    access: 'open',
    year: '2026',
    tech: ['TypeScript', 'Next.js', 'React', 'Node.js', 'Docker'],
    links: [{ kind: 'source', url: 'https://github.com/MoyuFamily/ai-relay' }],
    visual: 'routing',
    featured: true,
    copy: {
      en: {
        kicker: 'Model Routing Gateway',
        summary: 'Unified access, routing, and scheduling across multiple AI models and coding tools.',
        description: 'Initiated and led within MoyuFamily, this personal multi-upstream AI API gateway speaks native Claude Code, Codex, and Gemini protocols—offering tiered routing, multi-key pools, and a local CLI with an embedded console.',
        role: 'Initiator · Project Lead',
        highlights: [
          { title: 'Native Multi-Protocol Access', text: 'Aggregates OpenAI, Claude, and Gemini native endpoints while hiding upstream provider differences.' },
          { title: 'Tiered Routing & Resilience', text: 'Supports tiered path selection, ordered key-pool consumption, automatic 429 cooldowns, and balance probes.' },
          { title: 'Cloud & Local Ready', text: 'Deploys cleanly to cloud or Docker at minimal cost, alongside a local CLI with an embedded admin dashboard.' },
        ],
      },
      zh: {
        kicker: '模型路由网关',
        summary: '为多模型与编程工具建立统一的接入、路由与调度方式。',
        description: '在 MoyuFamily 协作中，我发起并主导这个个人多中转 AI API 网关。它面向 Claude Code、Codex 与 Gemini 原生协议，提供分层路由、多 Key 池与内嵌控制台的本地 CLI。',
        role: '发起人 · 项目负责人',
        highlights: [
          { title: '多协议统一接入', text: '聚合 OpenAI、Claude 与 Gemini 原生接口，屏蔽不同上游服务的调用差异。' },
          { title: '分层路由与容错', text: '支持按层选路、多 Key 池填充顺序、429 自动冷却与余额状态探活。' },
          { title: '云端与本地兼顾', text: '既可零成本部署到云端或 Docker，也提供内嵌管理界面的本地 CLI。' },
        ],
      },
    },
  },
  {
    id: 'moyu-fleet',
    number: '04',
    title: 'Moyu VPS Deploy',
    category: 'infrastructure',
    access: 'private',
    year: '2026',
    tech: ['Python', 'Linux', 'Docker', 'GitHub Actions'],
    links: [],
    visual: 'fleet',
    featured: true,
    copy: {
      en: {
        kicker: 'Multi-Node Operations',
        summary: 'Gives distributed infrastructure one coherent flow for releases, pinning, and diagnostics.',
        description: 'I co-built a multi-node deployment and workload control plane that brings app definitions, version pinning, staged rollouts, and health diagnostics into a single workflow—keeping operations clear and failures easy to isolate.',
        role: 'Engineering & Maintenance · MoyuFamily',
        highlights: [
          { title: 'Unified Release Pipeline', text: 'Coordinates multi-node rollouts and version pinning through one consistent flow, removing ad-hoc drift.' },
          { title: 'Decoupled Workloads', text: 'Separates application builds from the deployment control plane via standardized reusable workload specs.' },
          { title: 'Health & Diagnostics', text: 'Surfaces runtime status and diagnostic context centrally to speed up triage and recovery.' },
        ],
      },
      zh: {
        kicker: '多节点运维',
        summary: '让分散的基础设施拥有统一的发布、版本与诊断流程。',
        description: '我参与开发多节点部署与工作负载控制面，将应用定义、版本固定、灰度更新和健康诊断放进统一流程。重点是让维护操作更清晰，也让异常更容易被定位。',
        role: '开发与维护 · MoyuFamily',
        highlights: [
          { title: '统一发布流水线', text: '以一致流程组织多节点部署与版本固定，减少分散操作带来的差异。' },
          { title: '工作负载解耦', text: '将业务构建与部署控制面分离，通过标准工作负载定义实现复用。' },
          { title: '健康检查与诊断', text: '集中呈现运行状态与诊断上下文，为异常恢复和排查提供依据。' },
        ],
      },
    },
  },
  {
    id: 'moyu-renew',
    number: '05',
    title: 'Moyu Renew',
    category: 'infrastructure',
    access: 'private',
    year: '2026',
    tech: ['Python', 'SeleniumBase', 'Requests', 'Docker'],
    links: [],
    visual: 'renew',
    featured: true,
    copy: {
      en: {
        kicker: 'Automated Resource Platform',
        summary: 'Turns multi-provider renewals, keep-alives, and scheduled upkeep into a traceable autonomous platform.',
        description: 'I built an automated keep-alive and renewal orchestration platform spanning multi-cloud and device workflows. Alongside unified scheduling and warm session retention, it defines strict boundaries for state tracking, failure classification, and human handoff.',
        role: 'Author · Automation Platform Engineering',
        highlights: [
          { title: 'Unified Multi-Target Scheduling', text: 'Brings cloud renewals, periodic keep-alives, and device-side jobs into one orchestrated pipeline.' },
          { title: 'Session & Failure Tracing', text: 'Logs execution state, session liveness, and categorized failures so issues are immediately legible.' },
          { title: 'Graceful Human Handoff', text: 'Combines retries, pre-flight prep, and alerts to hand off steps that genuinely require manual confirmation.' },
        ],
      },
      zh: {
        kicker: '全自动资源平台',
        summary: '把多服务商续期、保活与定时维护做成全自动可追踪平台。',
        description: '我构建了这套覆盖多云与多端场景的全自动保活与续期编排平台。除统一调度与热会话保持外，还围绕状态追踪、失败分类与人工接管建立清晰边界，让长期无人值守运行可靠可控。',
        role: '作者 · 自动化平台开发与维护',
        highlights: [
          { title: '多端统一编排', text: '把云资源续期、定时保活与设备侧任务统一纳入调度流水线。' },
          { title: '会话与诊断追踪', text: '完整记录执行状态、会话活性与异常分类，让问题一目了然。' },
          { title: '平滑人工接管', text: '结合重试、前置准备与通知，将需要人工确认的步骤无缝交接。' },
        ],
      },
    },
  },
  {
    id: 'harmony-pilot',
    number: '06',
    title: 'Harmony Pilot',
    category: 'infrastructure',
    access: 'open',
    year: '2026',
    tech: ['Python', 'HarmonyOS NEXT', 'CLI', 'MCP'],
    links: [{ kind: 'source', url: 'https://github.com/MoyuFamily/moyu-harmony-pilot' }],
    visual: 'harmony',
    featured: true,
    copy: {
      en: {
        kicker: 'HarmonyOS Automation Engine',
        summary: 'A zero-intrusion automation engine and safe task bridge for HarmonyOS NEXT.',
        description: 'I co-built this Python automation framework for HarmonyOS NEXT. Driving real devices directly through the official hdc and uitest toolchain, it installs nothing on the phone, defaults to read-only observation, and exposes crisp contracts for AI agents.',
        role: 'Engineering & Maintenance · MoyuFamily',
        highlights: [
          { title: 'Zero On-Device Intrusion', text: 'Drives the official debug toolchain directly—no root, no helper package, and minimal core dependencies.' },
          { title: 'Agent-Ready Semantic Snapshots', text: 'Emits compact, low-token UI references, self-describing contracts, and stable exit codes for reliable tool use.' },
          { title: 'Permission Boundaries & Plugins', text: 'Defaults to read-only inspection, hands sensitive screens back to humans, and supports extensible action plugins.' },
        ],
      },
      zh: {
        kicker: '鸿蒙自动化引擎',
        summary: '面向纯血鸿蒙的无侵入自动化引擎与安全任务桥接。',
        description: '我参与构建这款面向 HarmonyOS NEXT 的 Python 自动化框架。它完全基于官方 hdc 与 uitest 工具链驱动真机，无需安装手机端辅助应用，默认只读观测并为 AI Agent 提供清晰契约。',
        role: '开发与维护 · MoyuFamily',
        highlights: [
          { title: '零手机端侵入', text: '直接驱动官方调试链路，无需 Root 或测试安装包，保持核心零重依赖。' },
          { title: '面向 Agent 的语义快照', text: '输出低 Token 紧凑界面引用、自描述契约与稳定退出码，便于可靠调用。' },
          { title: '授权边界与插件体系', text: '默认只读观察，敏感界面交还人工接管，并支持内外插件复用动作契约。' },
        ],
      },
    },
  },
  {
    id: 'teacher',
    number: '07',
    title: 'TeacherCinnamoroll',
    category: 'products',
    access: 'private',
    year: '2026',
    tech: ['TypeScript', 'Next.js', 'React', 'Three.js', 'SQLite'],
    links: [],
    visual: 'learning',
    featured: true,
    copy: {
      en: {
        kicker: 'Home Learning Companion',
        summary: 'Connects photo-based homework checking, mistake review, and a 3D growth space into a supportive study experience.',
        description: 'Built around everyday homework routines, I combined image recognition, per-question verification, error correction, and a customizable three-story 3D cloud room—refining tablet reading ergonomics while turning steady progress into tangible 3D unlocks.',
        role: 'Product Engineering · Learning UX & 3D Interaction',
        highlights: [
          { title: 'Per-Question Capture & Check', text: 'Turns homework photos into question-by-question feedback with room for explanations and manual correction.' },
          { title: '3D Growth Space', text: 'Transforms study milestones into visible encouragement through a three-story customizable room, avatars, and themes.' },
          { title: 'Review & Accumulation', text: 'Pairs study history, collectible unlocks, and tablet-first layouts so daily practice builds lasting momentum.' },
        ],
      },
      zh: {
        kicker: '家庭学习助手',
        summary: '把拍照批改、错题回顾与 3D 成长空间连成陪伴式学习体验。',
        description: '围绕家庭作业场景，我将图片识别、逐题核对、错题订正与三层可自定义 3D 云端房间结合起来。既打磨拍照批改与平板阅读细节，也用角色换装与空间解锁陪伴孩子持续积累。',
        role: '产品开发 · 学习体验与 3D 互动',
        highlights: [
          { title: '逐题识别与核对', text: '支持拍照上传并转为逐题反馈，为错题解释与人工订正保留入口。' },
          { title: '3D 成长空间', text: '用三层可布置房间、角色雕塑与主题换装，将学习成果变成可见激励。' },
          { title: '回顾与积累', text: '围绕历史记录、碎片解锁与平板阅读体验，让每日练习有迹可循。' },
        ],
      },
    },
  },
  {
    id: 'saylo',
    number: '08',
    title: 'Saylo',
    category: 'products',
    access: 'private',
    year: '2026',
    tech: ['TypeScript', 'Next.js', 'React', 'AudioWorklet', 'SQLite'],
    links: [],
    visual: 'voice',
    featured: true,
    copy: {
      en: {
        kicker: 'Real-Time Speaking Practice',
        summary: 'Practice spoken English naturally with AI while corrections stay quietly on the side.',
        description: 'I split spoken conversation and coaching into two parallel channels: the voice partner keeps dialogue flowing while a side rail organizes grammar, phrasing, and pronunciation notes—adaptable by level and real-life scenario, with full post-session review.',
        role: 'Product Engineering · Real-Time Voice Experience',
        highlights: [
          { title: 'Uninterrupted Conversation', text: 'Separates live voice exchange from written coaching feedback to preserve conversational flow.' },
          { title: 'Scenario-Driven Practice', text: 'Structures sessions around proficiency level and everyday situations, tuning phrasing difficulty and pace.' },
          { title: 'Actionable Review', text: 'Preserves transcripts alongside suggested revisions so every practice session is easy to revisit.' },
        ],
      },
      zh: {
        kicker: '实时口语练习',
        summary: '与 AI 自然练口语，让纠错安静地出现在一旁。',
        description: '我把英语对话与学习反馈分成两个并行的体验：语音伙伴保持交流，侧栏整理语法、措辞与发音建议。练习可以按能力和场景展开，也可以回顾。',
        role: '产品开发 · 实时语音体验',
        highlights: [
          { title: '对话不中断', text: '将语音交流与纠错反馈分开呈现，保留表达的连续性。' },
          { title: '因场景练习', text: '按语言能力与生活情境组织对话，调整表达难度和节奏。' },
          { title: '回顾表达', text: '保留会话与修改建议，让练习之后的复盘有迹可循。' },
        ],
      },
    },
  },
  {
    id: 'roundtable',
    number: '09',
    title: 'Agent Roundtable',
    category: 'agents',
    access: 'open',
    year: '2026',
    tech: ['Python', 'SQLite', 'JavaScript', 'PyPI'],
    links: [{ kind: 'source', url: 'https://github.com/MoyuFamily/agent-roundtable' }],
    visual: 'discussion',
    featured: true,
    copy: {
      en: {
        kicker: 'Structured Multi-Agent Discussion',
        summary: 'Leaves a clear record of viewpoints, cited evidence, and consensus across multiple agents.',
        description: 'I co-built a structured multi-agent deliberation engine organized around agendas, turns, and addressable evidence. It tracks how positions evolve, verifies citations, and separates consensus from open disagreement—shipping with zero external dependencies and a web replay view.',
        role: 'Engineering & Maintenance · MoyuFamily',
        highlights: [
          { title: 'Structured Turn-Taking', text: 'Guides multi-party dialogue through explicit agendas and rounds while preserving full reasoning context.' },
          { title: 'Verified Evidence Citations', text: 'Imports addressable reference material, validates citations, and distinguishes consensus from unresolved tension.' },
          { title: 'Zero-Dependency Replay', text: 'Runs with no external runtime dependencies and renders clean web views for reviewing conclusions.' },
        ],
      },
      zh: {
        kicker: '结构化多方讨论',
        summary: '让多个 Agent 的观点、证据引用与共识留下清晰记录。',
        description: '我参与开发结构化的多 Agent 讨论引擎，用议题、轮次与可定位材料组织交流。它关注观点如何形成、证据如何核验以及分歧如何收敛，并支持零依赖分发与 Web 回看。',
        role: '开发与维护 · MoyuFamily',
        highlights: [
          { title: '讨论有序推进', text: '以明确的议题与轮次组织多方发言，完整保留上下文与推理脉络。' },
          { title: '证据引用校验', text: '支持导入可定位参考材料并校验引用依据，区分共识与待决分歧。' },
          { title: '轻量分发与回看', text: '保持零外部依赖运行，通过结构化记录与 Web 视图方便复盘结论。' },
        ],
      },
    },
  },
  {
    id: 'agy-switcher',
    number: '10',
    title: 'agy-switcher',
    category: 'infrastructure',
    access: 'open',
    year: '2026',
    tech: ['Swift 6', 'macOS Keychain', 'Windows DPAPI', 'Homebrew'],
    links: [{ kind: 'source', url: 'https://github.com/ParsifalC/agy-switcher' }],
    visual: 'switcher',
    featured: true,
    copy: {
      en: {
        kicker: 'Local Account Switcher',
        summary: 'A zero-network, rollback-safe local multi-account switcher CLI for Google Antigravity.',
        description: 'Written in Swift 6 as a standalone single binary for macOS and Windows, it touches only native OS credential stores—no proxies, no account pools—performing transactional switches without revoking existing tokens.',
        role: 'Author · Native CLI & Security Boundary Design',
        highlights: [
          { title: 'Strictly Local, Zero Network', text: 'Makes zero network requests and runs no proxy or pool, relying solely on native OS credential encryption.' },
          { title: 'Transactional Safety', text: 'Writes a recovery journal before switching, verifies process exit and read-back integrity, and rolls back on failure.' },
          { title: 'Non-Revoking & Portable', text: 'Resets only local state when adding accounts and supports passphrase-encrypted cross-platform import/export.' },
        ],
      },
      zh: {
        kicker: '本地账号切换',
        summary: '零网络、可回滚的 Google Antigravity 纯本地多账号切换 CLI。',
        description: '我用 Swift 6 编写了这个无运行时依赖的单二进制命令行工具，覆盖 macOS 与 Windows。它只操作本机系统凭据，不走代理或号池，在保证不吊销旧令牌的前提下完成事务性切换。',
        role: '作者 · 原生 CLI 与安全边界设计',
        highlights: [
          { title: '纯本地零网络', text: '不发起网络请求、不搭建代理或号池，完全依托系统原生凭据加密。' },
          { title: '事务级安全切换', text: '切换前写入恢复日志并校验进程退出与回读结果，异常时自动回滚。' },
          { title: '不吊销与跨设备迁移', text: '新增账号时仅清理本地状态，并支持口令加密的跨平台账号导入导出。' },
        ],
      },
    },
  },
  {
    id: 'agentflow',
    number: '11',
    title: 'AgentFlow',
    category: 'agents',
    access: 'private',
    year: '2026',
    tech: ['TypeScript', 'React', 'Vite', 'Drizzle', 'Cloudflare D1'],
    links: [],
    visual: 'flow',
    featured: false,
    copy: {
      en: {
        kicker: 'Workflow MVP',
        summary: 'Organizes agents as visual workflows while keeping explicit room for human judgment.',
        description: 'An MVP exploring multi-agent collaboration through visual graphs. Work breaks into dependent nodes with branching, parallelism, approvals, and versioned snapshots so both orchestration logic and outcomes stay inspectable.',
        role: 'Product Engineering · Workflow Exploration',
        highlights: [
          { title: 'Visual Node Orchestration', text: 'Models dependencies, conditional branches, and parallel execution as a clear node graph.' },
          { title: 'Human-in-the-Loop', text: 'Embeds approval gates and revision notes directly inside the flow where judgment matters.' },
          { title: 'Versions & Replay', text: 'Pairs workflow snapshots with run histories to trace why a run produced its result.' },
        ],
      },
      zh: {
        kicker: '工作流 MVP',
        summary: '用可视化工作流组织 Agent，也为人工判断保留位置。',
        description: '这是我探索多 Agent 协作的工作流 MVP。任务被拆成有依赖关系的节点，结合并行、审批与版本记录，让编排过程和执行结果可以一起回看。',
        role: '产品开发 · 工作流探索',
        highlights: [
          { title: '节点编排', text: '以可视化节点表达依赖、条件与并行关系。' },
          { title: '人工介入', text: '把审批与修改意见放进流程，保留必要的判断环节。' },
          { title: '版本与回看', text: '通过版本快照和运行记录，理解一次执行的依据与结果。' },
        ],
      },
    },
  },
  {
    id: 'tg-relay',
    number: '12',
    title: 'Moyu TG Relay',
    category: 'infrastructure',
    access: 'open',
    year: '2026',
    tech: ['Python', 'FastAPI', 'Telethon', 'SQLite'],
    links: [{ kind: 'source', url: 'https://github.com/MoyuFamily/moyu-tg-relay' }],
    visual: 'message',
    featured: false,
    copy: {
      en: {
        kicker: 'Interactive Message Relay',
        summary: 'Bridges automated workflows with human confirmations and interactive replies in Telegram.',
        description: 'I co-built a message relay for automation pipelines. It exposes message polling, single-consumption matching, and interactive handoffs over clean APIs so workflows can pause for human decisions when needed.',
        role: 'Engineering & Maintenance · MoyuFamily',
        highlights: [
          { title: 'Interactive Bridge', text: 'Connects Telegram messages and automation requests behind one consistent relay interface.' },
          { title: 'Consume-Once Delivery', text: 'Matches inputs by rule and consumes each reply once to prevent duplicate triggers.' },
          { title: 'Human Handoff', text: 'Provides clean confirmation and follow-up hooks so automated flows can wait on human judgment.' },
        ],
      },
      zh: {
        kicker: '消息交互中继',
        summary: '连接自动化任务与 Telegram 中的交互和确认。',
        description: '我参与开发面向自动化工作流的消息中继。它把消息获取、输入消费与人工交互组织成接口，让需要人参与的步骤也能接入流程。',
        role: '开发与维护 · MoyuFamily',
        highlights: [
          { title: '交互中继', text: '将 Telegram 消息与任务请求连接起来，统一交互入口。' },
          { title: '按需取用', text: '按规则匹配输入，并通过一次性消费减少重复处理。' },
          { title: '人工接管', text: '为确认与补充输入提供入口，让工作流可以等待人的判断。' },
        ],
      },
    },
  },
  {
    id: 'collectionview',
    number: '13',
    title: 'CPCollectionViewKit',
    category: 'craft',
    access: 'open',
    year: '2017',
    tech: ['Swift', 'UIKit', 'UICollectionView'],
    links: [{ kind: 'source', url: 'https://github.com/ParsifalC/CPCollectionViewKit' }],
    visual: 'layout',
    featured: false,
    copy: {
      en: {
        kicker: 'Native UI Components',
        summary: 'Explores spatial collection view layouts and fluid transitions between them.',
        description: 'This iOS library captures a long-standing interest in layout geometry and motion—connecting custom collection view arrangements with continuous transitions packaged as reusable components.',
        role: 'iOS Component Author & Maintainer',
        highlights: [
          { title: 'Custom Spatial Layouts', text: 'Explores card stacks, circular orbits, and wheel arrangements to rethink how content occupies space.' },
          { title: 'Continuous Transitions', text: 'Preserves spatial and motion continuity as items morph from one layout into another.' },
          { title: 'Reusable Craft', text: 'Packages interactive experiments into clean UIKit components and demos ready to adopt or extend.' },
        ],
      },
      zh: {
        kicker: '原生界面组件',
        summary: '探索集合视图的排列方式，以及布局之间的连续转场。',
        description: '这组 iOS 组件承载了我对布局与动画的长期兴趣。通过自定义集合视图布局和转场，把不同的排列方式连接起来，并整理为可复用的界面能力。',
        role: 'iOS 组件开发与维护',
        highlights: [
          { title: '自定义布局', text: '用卡片、圆形与轮盘等排列探索内容的空间关系。' },
          { title: '连续转场', text: '在不同布局之间保留位置与运动的连续性。' },
          { title: '组件复用', text: '将交互实验整理为组件与示例，便于接入和继续扩展。' },
        ],
      },
    },
  },
  {
    id: 'ios-weekly',
    number: '14',
    title: 'iOS Weekly',
    category: 'craft',
    access: 'community',
    year: '2018',
    tech: ['iOS', 'Swift', 'Markdown'],
    links: [{ kind: 'community', url: 'https://github.com/SwiftOldDriver/iOS-Weekly' }],
    visual: 'community',
    featured: false,
    copy: {
      en: {
        kicker: 'Tech Community',
        summary: 'Curating mobile engineering reads worth returning to alongside the community.',
        description: "I serve as an Honorary Editor for SwiftOldDriver's iOS Weekly. Built collectively by the community, it reflects my care for technical curation, editorial judgment, and open peer exchange.",
        role: 'Honorary Editor',
        highlights: [
          { title: 'Thoughtful Curation', text: 'Selects standout articles, tools, and engineering practices across the iOS and Swift ecosystem.' },
          { title: 'Collaborative Editing', text: 'Works with fellow editors to add context, framing, and reading notes to every issue.' },
          { title: 'Lasting Archive', text: 'Distills scattered technical discoveries into a searchable weekly digest for the community.' },
        ],
      },
      zh: {
        kicker: '技术社区',
        summary: '在技术阅读与社区交流之间，留下值得回看的内容。',
        description: '我在老司机技术 iOS 周报的身份是荣誉编辑。这是社区共同完成的作品，也承载着我对技术分享、内容判断和同行交流的重视。',
        role: '荣誉编辑',
        highlights: [
          { title: '内容筛选', text: '围绕移动开发整理值得阅读的文章、工具与实践。' },
          { title: '编辑协作', text: '通过社区共同编辑，为内容补充背景与阅读线索。' },
          { title: '知识留存', text: '把零散的技术发现沉淀为可以查阅与分享的周报。' },
        ],
      },
    },
  },
  {
    id: 'xueqiu',
    number: '15',
    title: 'Xueqiu Monitor',
    category: 'products',
    access: 'private',
    year: '2026',
    tech: ['Python', 'Requests', 'SQLite'],
    links: [],
    visual: 'monitor',
    featured: false,
    copy: {
      en: {
        kicker: 'Signal & Alert Tool',
        summary: 'Distills watched portfolio changes into clear alerts without constant manual checking.',
        description: 'A personal tracking tool that turns portfolio movements into concise notifications—handling event deduplication, state verification, and missing-data detection so alerts stay trustworthy.',
        role: 'Engineering & Maintenance',
        highlights: [
          { title: 'Focused Change Signals', text: 'Tracks watched portfolio updates and surfaces only the movements that merit attention.' },
          { title: 'Noise-Free Deduplication', text: 'Maintains state history to prevent duplicate alerts from firing repeatedly.' },
          { title: 'Missing-Data Awareness', text: 'Distinguishes absent readings from literal zeros, falling back safely when upstream fetches glitch.' },
        ],
      },
      zh: {
        kicker: '信息提醒工具',
        summary: '把关注组合的变化整理成提醒，减少反复查看。',
        description: '这是一个个人信息整理工具：围绕组合变动生成通知，并处理重复事件、状态检查和信息缺失。重点是让提醒更清楚，让异常可以被识别。',
        role: '开发与维护',
        highlights: [
          { title: '关注变动', text: '围绕组合变化整理事件，将需要关注的信息集中呈现。' },
          { title: '减少重复', text: '通过状态记录与事件去重，避免相同提醒反复出现。' },
          { title: '识别缺失', text: '区分没有数据与数值为零，为异常读取保留回退处理。' },
        ],
      },
    },
  },
  {
    id: 'roast-master',
    number: '16',
    title: 'Roast Master',
    category: 'products',
    access: 'private',
    year: '2026',
    tech: ['Taro', 'React', 'TypeScript', 'FastAPI', 'SQLAlchemy'],
    links: [],
    visual: 'humor',
    featured: false,
    copy: {
      en: {
        kicker: 'Generative Content Experiment',
        summary: 'Turns a short prompt into playful spoken comedy and shareable cards.',
        description: 'A generative product experiment combining punchy copy generation, voice synthesis, and visual cards—exploring how a single idea can live across text, audio, and shareable graphics inside a mini-program.',
        role: 'Product Engineering · Creative Experiment',
        highlights: [
          { title: 'Playful Text Generation', text: 'Turns a quick prompt into crisp, lightweight humorous riffs ready to read.' },
          { title: 'Voice Delivery', text: 'Brings generated lines to life with synthesized audio beyond plain text.' },
          { title: 'Shareable Cards', text: 'Formats outputs into clean visual cards designed to save and share.' },
        ],
      },
      zh: {
        kicker: '生成式内容实验',
        summary: '把一个描述转化为可听、可分享的幽默内容。',
        description: '这是一次生成式内容的产品实验。我把段子生成、语音播放与图片卡片组合起来，探索同一段内容如何在小程序里获得不同的表达形式。',
        role: '产品开发 · 创意实验',
        highlights: [
          { title: '文字生成', text: '从输入描述出发，生成适合轻量阅读的幽默内容。' },
          { title: '语音表达', text: '让生成内容以声音呈现，探索文字之外的体验。' },
          { title: '卡片分享', text: '把内容整理为图片卡片，便于保存与分享。' },
        ],
      },
    },
  },
];

function buildLocaleContent(locale) {
  const lang = locale === 'zh' ? 'zh' : 'en';
  const localizedProfile = { ...PROFILE_BASE, ...PROFILE_COPY[lang] };
  const localizedCategories = CATEGORY_DEFS.map((cat) => ({
    id: cat.id,
    label: cat.labels[lang],
    en: cat.en,
  }));
  const localizedProjects = PROJECT_DEFS.map((def) => {
    const text = def.copy[lang];
    return {
      id: def.id,
      number: def.number,
      title: def.title,
      kicker: text.kicker,
      category: def.category,
      access: def.access,
      year: def.year,
      summary: text.summary,
      description: text.description,
      role: text.role,
      tech: def.tech,
      highlights: text.highlights,
      links: def.links.map((link) => ({
        label: LINK_LABELS[link.kind][lang],
        url: link.url,
      })),
      visual: def.visual,
      featured: def.featured,
    };
  });
  const localizedFeatured = localizedProjects.filter((project) => project.featured);
  const byId = new Map(localizedProjects.map((project) => [project.id, project]));
  return {
    locale: lang,
    profile: localizedProfile,
    categories: localizedCategories,
    projects: localizedProjects,
    featuredProjects: localizedFeatured,
    getProject: (id) => byId.get(id),
  };
}

export const contentByLocale = Object.freeze({
  en: buildLocaleContent('en'),
  zh: buildLocaleContent('zh'),
});

export function getContent(locale = 'en') {
  return contentByLocale[locale === 'zh' ? 'zh' : 'en'];
}

export const { profile, categories, projects, featuredProjects, getProject } = contentByLocale.en;
