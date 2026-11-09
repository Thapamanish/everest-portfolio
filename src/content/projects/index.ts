import { type ProjectData } from './types'

export const PROJECTS: ProjectData[] = [
  {
    id: 'engineer-from-nepal',
    stageId: 'lukla',
    title: 'Engineer From Nepal',
    subtitle: 'Technical Writing, Architecture & Core Foundations',
    altitude: 2860,
    category: 'Web Engineering',
    featured: true,
    summary: 'A fast, minimalist technical publication exploring software engineering, distributed systems, and modern web performance.',
    story: 'Where the journey took shape. Before building complex distributed systems, one must master clarity of thought and the foundational mechanics of the web. This platform serves as the central repository for architectural breakdowns, performance explorations, and engineering principles.',
    technologies: ['Astro', 'TypeScript', 'Tailwind CSS', 'Cloudflare Workers', 'Edge Caching'],
    metrics: [
      { label: 'Page Speed', value: '100 / 100' },
      { label: 'Time to First Byte', value: '< 45ms' },
      { label: 'Total Bundle', value: '< 25 KB' },
    ],
    keyHighlights: [
      'Zero-JS static island architecture optimized for edge delivery',
      'Automated CI/CD deployment pipeline with performance budget enforcement',
      'Long-form deep dives into computer science, systems design, and algorithmic efficiency',
    ],
    links: {
      live: 'https://engineerfromnepal.com',
      github: 'https://github.com/Thapamanish',
    },
    worldPlacement: {
      stageId: 'lukla',
      xOffset: -3.5,
      zOffset: 8,
    },
  },
  {
    id: 'distributed-event-mesh',
    stageId: 'namche-bazaar',
    title: 'Distributed Event Pipeline',
    subtitle: 'Low-Latency Message Routing & Stream Processing',
    altitude: 3440,
    category: 'Distributed Architecture',
    featured: true,
    summary: 'A fault-tolerant stream processing pipeline engineered to ingest, serialize, and route millions of events with sub-millisecond overhead.',
    story: 'Namche Bazaar is the historic crossroads of the Himalayas, where travelers, traders, and expeditions converge. In software, this stage represents the transition from isolated services to distributed systems: coordinating heterogeneous nodes into a cohesive, high-throughput network.',
    technologies: ['Go', 'Apache Kafka', 'Redis', 'gRPC', 'Protobuf', 'Docker', 'OpenTelemetry'],
    metrics: [
      { label: 'Throughput', value: '150k msg/s' },
      { label: 'p99 Latency', value: '2.8 ms' },
      { label: 'Availability', value: '99.99%' },
    ],
    keyHighlights: [
      'Non-blocking concurrency model leveraging Go goroutines and channel pooling',
      'Zero-allocation binary serialization protocol using Protocol Buffers',
      'Distributed tracing and automated circuit breaker mechanisms under network partitions',
    ],
    links: {
      github: 'https://github.com/Thapamanish',
    },
    worldPlacement: {
      stageId: 'namche-bazaar',
      xOffset: 4.2,
      zOffset: -5,
    },
  },
  {
    id: 'everest-engine-3d',
    stageId: 'tengboche',
    title: 'Everest 3D Spatial Engine',
    subtitle: 'Procedural Terrain, Rapier Physics & Atmospheric Shaders',
    altitude: 3867,
    category: 'Graphics & 3D',
    featured: true,
    summary: 'The custom WebGL and Rapier-powered 3D engine powering this portfolio, featuring dynamic atmospheric scattering and chunked terrain.',
    story: 'Tengboche sits atop a sacred ridge beneath Ama Dablam, a sanctuary of contemplation. Here, creative computation meets systems precision: building a digital mountain you navigate through physical interaction rather than passive scrolling.',
    technologies: ['TypeScript', 'Three.js', 'React Three Fiber', 'Rapier Physics (WASM)', 'Zustand', 'GLSL'],
    metrics: [
      { label: 'Target Frame Rate', value: '60 FPS' },
      { label: 'Terrain Extent', value: '700+ World Units' },
      { label: 'Physics Timestep', value: '16.6 ms' },
    ],
    keyHighlights: [
      'Synchronous physics-to-camera tracking eliminating sub-frame stutter',
      'Altitude-reactive procedural atmospheric scattering and volumetric mountain fog',
      'Procedural elevation profiling reflecting the authentic topology of the Khumbu valley',
    ],
    links: {
      github: 'https://github.com/Thapamanish/everest-portfolio',
    },
    worldPlacement: {
      stageId: 'tengboche',
      xOffset: -4.0,
      zOffset: -8,
    },
  },
  {
    id: 'cloud-resilience-toolkit',
    stageId: 'base-camp',
    title: 'Cloud Resilience & Self-Healing Toolkit',
    subtitle: 'Autonomous Node Recovery & Chaos Engineering',
    altitude: 5364,
    category: 'Systems',
    featured: true,
    summary: 'An autonomous infrastructure resilience framework designed to detect node degradation, isolate failing clusters, and enforce zero-downtime reliability.',
    story: 'Everest Base Camp is the edge of human survival—an unforgiving glacial terrain where preparation is paramount and single points of failure cannot be tolerated. In production software, resilience is not accidental: systems must be architected to expect failure and recover without human intervention.',
    technologies: ['Rust', 'Kubernetes', 'Terraform', 'Prometheus', 'Envoy Proxy', 'Linux eBPF'],
    metrics: [
      { label: 'MTTR', value: '< 3.2s' },
      { label: 'Failover Drift', value: '0 ms' },
      { label: 'Self-Heal Success', value: '99.8%' },
    ],
    keyHighlights: [
      'Autonomous health probe monitoring kernel socket states using eBPF',
      'Dynamic traffic shifting and canary degradation protection',
      'Deterministic chaos injection testing automated cluster recovery under real-world stress',
    ],
    links: {
      github: 'https://github.com/Thapamanish',
    },
    worldPlacement: {
      stageId: 'base-camp',
      xOffset: 5.5,
      zOffset: -12,
    },
  },
]

export function getProjectsByStage(stageId: string): ProjectData[] {
  return PROJECTS.filter((p) => p.stageId === stageId)
}

export function getProjectById(id: string): ProjectData | undefined {
  return PROJECTS.find((p) => p.id === id)
}
