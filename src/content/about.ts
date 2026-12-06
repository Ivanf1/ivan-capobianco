export type BackgroundEntry = {
  title: string;
  organization: string;
  period?: string;
  description?: string | string[];
  credentialUrl?: string;
};

export const about = {
  introduction:
    "I'm Ivan, a computer engineer working on robotics, embedded systems, and IoT. My work spans hardware design, assembly, and software integration.",
  education: [
    {
      title: "Research associate, Multi-Robot Systems in Agriculture",
      organization: "University of Salerno, INRAE - University Clermont Auvergne",
      period: "Feb 2026 - Nov 2026",
    },
    {
      title: "Industrial Robotics and Automated Systems Summer School",
      organization: "University of Eastern Finland",
      period: "Aug 2026",
    },
    {
      title: "Laurea Magistrale, Informatica — Curriculum Internet of Things",
      organization: "University of Salerno",
      period: "Sep 2023 - Oct 2025",
      description:
        "Final grade: 110/110 cum laude with special commendation. Selected among the top 30 students for the Path of Excellence program.",
    },
    {
      title: "2025 IEEE RAS Summer School on Multi-Robot Systems",
      organization: "Czech Technical University in Prague",
      period: "Jul 2025 - Aug 2025",
      description: "Practical experience with multi-robot coordination and autonomous systems.",
    },
    {
      title: "Laurea triennale, Informatics",
      organization: "University of Salerno",
      period: "2016 - Mar 2023",
      description: "Final grade: 110/110 cum laude",
    },
  ] as BackgroundEntry[],
  experience: [
    {
      title: "Embedded Software Engineer",
      organization: "Manta srl · Freelance",
      period: "May 2026 - Aug 2026",
      description: [
        "Developed a Raspberry Pi-based monitoring system for two photovoltaic platforms (one floating at sea, one on land), designed for multi-year operation and running unattended for months.",
        "Ensured reliable long-term data acquisition without supervision by writing fault-tolerant Python software: communication timeouts, automatic reconnection, error recovery and local data buffering.",
        "Integrated IMUs, temperature and pressure sensors over I2C, SPI, RS-485 and Modbus TCP.",
        "Reduced on-site interventions by enabling remote diagnostics and maintenance through secure remote access (Tailscale VPN) and self-recovering systemd services.",
        "Deployed MQTT, PostgreSQL/TimescaleDB and Grafana with Docker for data storage and remote monitoring.",
      ],
    },
    {
      title: "Research Fellow",
      organization: "University of Salerno",
      period: "Jul 2023 - Jul 2024",
      description: [
        "Participated in the definition of requirements and the development of a web platform for the Ministry of Environment and Energy Security, created by ISPRA in collaboration with the Department of Computer Science at the University of Salerno.",
        "Contributed to the restructuring of a MySQL database and to the writing of its documentation. Developed a Web GIS application for visualizing key data.",
        "Introduced new features for a platform developed by the Department of Computer Science to enhance the hazelnut supply chain of Giffoni (SA). Specifically, I implemented new methods for displaying data collected from sensors in the production area on a Web GIS application",
      ],
    },
    {
      title: "Front-End & Mobile Developer",
      organization: "AllinIT S.r.l · Freelance",
      period: "Jul 2023 - Oct 2023",
      description: [
        "Implemented a new design for a React web application based on a Figma design file.",
        "Analyzed and refactored the web application’s code, and developed new features.",
        "Implemented new features for a mobile application in Flutter.",
      ],
    },
    {
      title: "Mobile & Back-End Developer",
      organization: "Sands Infinity S.r.l. · Contract",
      period: "Apr 2023 - Jun 2023",
      description: [
        "Designed and developed a Flutter mobile application for Android and iOS to manage an assisted pedaling system for racing bicycles and to track user training sessions.",
        "Implemented Bluetooth Low Energy connection features between the app and the assisted pedaling motor, allowing remote control of settings and performance parameters of the motor.",
        "Integrated BLE sensors, such as a heart rate monitor and cadence sensor, enabling real-time reception of physiological and performance data during training sessions.",
        "Stored collected training session data in an internal SQLite database of the application.",
        "Calculated and displayed performance metrics at the end of each training session based on collected data.",
        "Tested the application on physical devices and emulators to ensure compatibility and proper functionality across different Android and iOS versions.",
        "Managed the process of publishing the application on the App Store and the Google Play Store.",
        "Developed a RESTful API using Laravel and implemented endpoints to facilitate communication between the back-end and the application.",
      ],
    },
  ] as BackgroundEntry[],
  certifications: [
    {
      title: "UAS Pilot - OPEN A1/A3 Category",
      organization: "EASA — European Union Aviation Safety Agency",
      period: "Issued Jan 2025 · Expires Jan 2030",
    },
    {
      title: "Radioamatore",
      organization: "Ministero delle Imprese e del Made in Italy",
      period: "Issued Jul 2026",
    },
  ] as BackgroundEntry[],
};
