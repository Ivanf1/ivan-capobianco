// Offsets are in normalized viewer units, not Fusion millimeters.
// Keep related parts together; these are presentation offsets, not assembly instructions.
export const raspbotAssemblies: Record<string, { label: string; offset: [number, number, number] }> = {
  bottom: { label: "Bottom chassis", offset: [0, -0.5, 0] },
  top: { label: "Top chassis", offset: [0, 0.65, 0] },
  camera_mount: { label: "Camera mount", offset: [-0.65, 0, 0] },
  gps_assembly: { label: "GPS assembly", offset: [0.55, 1.05, -0.25] },
  lidar_assembly: { label: "LiDAR assembly", offset: [0, 1.4, 0] },
  oled_assembly: { label: "OLED assembly", offset: [-0.75, 0.6, 0] },
  power_distribution_board: { label: "Power distribution", offset: [0.65, 0, 0] },
  raspberry_pi_5: { label: "Raspberry Pi 5", offset: [0.65, 0.45, 0] },
  screws: { label: "Fasteners", offset: [0, 0.25, -0.9] },
  standoffs: { label: "Standoffs", offset: [0.65, -0.25, 0] },
  side_mount_front_left: { label: "Front left panel", offset: [-0.2, 0, 0.6] },
  side_mount_front_right: { label: "Front right panel", offset: [-0.2, 0, -0.6] },
  side_mount_rear_left: { label: "Rear left panel", offset: [0.2, 0, 0.6] },
  side_mount_rear_right: { label: "Rear right panel", offset: [0.2, 0, -0.6] },
};
