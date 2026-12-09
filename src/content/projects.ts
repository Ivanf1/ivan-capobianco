export type Project = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  context: string;
  technologies: string[];
  previewImage?: string;
  sections: { title: string; paragraphs?: string[]; bullets?: string[] }[];
};

// One entry supplies both the homepage preview and the dedicated project page.
export const projects: Project[] = [
  {
    slug: "multi-robot-collaboration",
    title: "Multi-robot collaboration",
    category: "Robotics · Research",
    summary: "Exploring collaboration and edge offloading in multi-robot systems.",
    context: "Master’s thesis",
    technologies: ["Multi-robot systems", "Edge offloading"],
    sections: [
      {
        title: "Research focus",
        paragraphs: [
          "This project explores collaboration and edge offloading in multi-robot systems as part of my master’s thesis.",
        ],
      },
      {
        title: "Project documentation",
        paragraphs: ["A detailed write-up of the system, experiments, and results is coming soon."],
      },
    ],
  },
  {
    slug: "raspbot",
    title: "Raspbot",
    category: "Robotics",
    summary: "Building a Raspberry Pi-based robot for educational purposes.",
    previewImage: "/models/raspbot-wheels-preview.png",
    context: "Personal project",
    technologies: ["Raspberry Pi", "Python", "OpenCV", "ROS 2"],
    sections: [
      {
        title: "The robot",
        paragraphs: [
          "Raspbot is a Raspberry Pi-based robot designed for educational purposes, featuring a camera, sensors, and ROS 2 integration.",
        ],
      },
    ],
  },
  // {
  //   slug: "photovoltaic-monitoring",
  //   title: "Monitoring solar platforms",
  //   category: "Embedded systems · IoT",
  //   summary: "Remote sensing and monitoring for two photovoltaic platforms, at sea and on land.",
  //   context: "Manta srl · Freelance · May–Aug 2026",
  //   technologies: ["Raspberry Pi", "Python", "MQTT", "TimescaleDB", "Grafana"],
  //   sections: [
  //     {
  //       title: "The challenge",
  //       paragraphs: [
  //         "Build a Raspberry Pi-based monitoring system for two photovoltaic platforms—one floating at sea and one on land—designed for multi-year operation and months of unattended data collection.",
  //       ],
  //     },
  //     {
  //       title: "What I built",
  //       bullets: [
  //         "Fault-tolerant Python acquisition software with communication timeouts, automatic reconnection, error recovery, and local buffering.",
  //         "Integration of IMUs, temperature, and pressure sensors over I2C, SPI, RS-485, and Modbus TCP.",
  //         "Secure remote diagnostics through Tailscale and self-recovering systemd services.",
  //         "A Docker-based monitoring stack using MQTT, PostgreSQL/TimescaleDB, and Grafana.",
  //       ],
  //     },
  //   ],
  // },
  // {
  //   slug: "connected-cycling",
  //   title: "Connected cycling",
  //   category: "Mobile · Connected devices",
  //   summary:
  //     "A mobile companion for an assisted pedaling system, with BLE control and training-session tracking.",
  //   context: "Sands Infinity S.r.l. · Contract · Apr–Jun 2023",
  //   technologies: ["Flutter", "Bluetooth LE", "SQLite", "Laravel"],
  //   sections: [
  //     {
  //       title: "The application",
  //       paragraphs: [
  //         "An Android and iOS application for managing an assisted pedaling system for racing bicycles and tracking training sessions.",
  //       ],
  //     },
  //     {
  //       title: "My contribution",
  //       bullets: [
  //         "Designed and developed the Flutter application and BLE connection to the motor for remote control of settings and performance parameters.",
  //         "Integrated heart-rate and cadence sensors for real-time training data.",
  //         "Stored session data locally in SQLite and calculated end-of-session performance metrics.",
  //         "Tested on physical devices and emulators, and managed App Store and Google Play publication.",
  //         "Developed the Laravel REST API connecting the application and back end.",
  //       ],
  //     },
  //   ],
  // },
];
