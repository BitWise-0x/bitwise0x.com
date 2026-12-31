interface Project {
  title: string
  tagline?: string
  description: string
  href?: string
  imgSrc?: string
  // basename of <name>.av1.mp4, <name>.h264.mp4 and the poster <name>.jpg (the loop's first frame)
  videoSrc?: string
  learnMoreHref?: string
  // short status shown in the card's link row
  note?: string
}

const projectsData: Project[] = [
  {
    title: 'Daemon',
    tagline: 'Talks, plays, has your back',
    description: `It lives on the edges of your screen. A small robot with one eye, a beak and a short
    fuse. Runs on macOS, Windows, Linux and Chromebook.`,
    imgSrc: '/static/images/blog/daemon/landing.png',
    videoSrc: '/static/videos/projects/daemon',
    href: 'https://daemon.bitwise0x.com/',
  },
  {
    title: 'Vaquero',
    tagline: 'Find and Round up Photos\u00a0and\u00a0Videos by\u00a0Face',
    description: `Vaquero learns a face from a few photos, then finds every photo & video it appears in
    and organizes them your way. Runs entirely offline. No photo or face ever leaves your Mac.
    Free, open source, no account, 100% private.`,
    imgSrc: '/static/images/blog/vaquero/scanning.webp',
    videoSrc: '/static/videos/projects/vaquero',
    href: 'https://vaquero.bitwise0x.com',
    learnMoreHref: '/blog/introducing-vaquero',
  },
  {
    title: 'FleetBit',
    tagline: 'Real-time fleet orchestration',
    description: `A hosted platform for any delivery operation. Dispatch orders, follow drivers and
    vehicles on a live map, plan routes, and run the back office and storefront integrations from
    the same console. Drivers work from an iPhone app.`,
    imgSrc: '/static/images/blog/fleetbit/landing.jpg',
    videoSrc: '/static/videos/projects/fleetbit-c3f2b00f',
    href: 'https://fleetbit.co',
  },
  {
    title: 'EchoSonic',
    tagline: 'Ai music generation platform',
    description: `An Ai music service that treats each generated track as a draft rather than a final
    render. You can rework one section at a time, change the arrangement or style, and have the
    song sung in your own voice.`,
    imgSrc: '/static/images/blog/echosonic/landing-5b7104d8.jpg',
    videoSrc: '/static/videos/projects/echosonic-7dda32a8',
    href: 'https://echosonic.io',
    learnMoreHref: '/blog/introducing-echosonic',
  },
  {
    title: 'CarlJung.ai',
    tagline: 'Voice reflection with a Jungian persona',
    description: `Self-reflection through spoken conversation with a Carl Jung persona. It listens to how
    you speak as well as what you say, and uses Jung's path of individuation to give each session
    a direction.`,
    imgSrc: '/static/images/blog/carljung/landing-821cd48b.jpg',
    videoSrc: '/static/videos/projects/carljung-42fac55b',
    href: 'https://carljung.ai',
    learnMoreHref: '/blog/introducing-carljung-ai',
    note: 'Voice sessions paused',
  },
  {
    title: 'Open WebUI Ultimate Stack',
    tagline: 'Production Open WebUI deployment stack',
    description: `A production deployment of Open WebUI for Docker Compose and Swarm. It bundles RAG,
    private web search, OCR, text-to-speech, and MCP tool servers, and installs a curated
    library of tools, filters, and pipes automatically.`,
    imgSrc: '/static/images/blog/open-webui-ultimate-stack/hero.jpg',
    videoSrc: '/static/videos/projects/openwebui',
    href: 'https://github.com/BitWise-0x/open-webui-ultimate-stack',
    learnMoreHref: '/blog/open-webui-ultimate-stack',
  },
  {
    title: 'Homebridge SmartRent Plugin',
    tagline: 'HomeKit integration for SmartRent',
    description: `A Homebridge plugin that brings SmartRent locks, thermostats, leak sensors, motion
    sensors, switches, and dimmers into Apple Home, so they work alongside the rest of your HomeKit devices.`,
    imgSrc: '/static/videos/projects/homebridge-smartrent.jpg',
    videoSrc: '/static/videos/projects/homebridge-smartrent',
    href: 'https://github.com/BitWise-0x/homebridge-smartrent',
    learnMoreHref: '/blog/homebridge-smartrent-blink',
  },
  {
    title: 'Homebridge Blink Security',
    tagline: 'HomeKit integration for Blink cameras',
    description: `A Homebridge plugin for Blink cameras, doorbells, and sirens. It adds live view,
    motion events, snapshots, and arming to Apple Home, and can deliver doorbell presses and motion
    within a second or two through Blink's push notifications, even without a Blink subscription.`,
    imgSrc: '/static/videos/projects/homebridge-blink.jpg',
    videoSrc: '/static/videos/projects/homebridge-blink',
    href: 'https://github.com/BitWise-0x/homebridge-blink-security',
    learnMoreHref: '/blog/homebridge-smartrent-blink',
  },
  {
    title: 'MongoDB Replica Set Manager',
    tagline: 'Fully automated MongoDB replica sets for Docker Swarm',
    description: `A replica set controller for MongoDB on Docker Swarm. It handles the initial
    deployment, adjusts membership as the service scales, and recovers from node failures
    without manual intervention.`,
    imgSrc: '/static/images/blog/mongodb-replica-set-manager/server-rack.jpg',
    videoSrc: '/static/videos/projects/mongodb',
    href: 'https://github.com/BitWise-0x/MongoDB-ReplicaSet-Manager',
    learnMoreHref: '/blog/mongodb-replica-set-manager',
  },
]

export default projectsData
