// Global spacing: 0 keeps parts assembled, 1 uses full offsets, and larger values spread them farther.
export const raspbotExplosionScale = 0.6;
export const raspbotFastenerExtraction = 0.09;

// Each offset is [X, Y, Z] in normalized viewer units (horizontal, vertical, depth), not Fusion millimeters.
// Adjust an individual tuple to change that part's direction or spacing; these are presentation offsets, not assembly instructions.
export const raspbotAssemblies: Record<
  string,
  { label: string; offset: [number, number, number] }
> = {
  bottom: { label: "Bottom chassis", offset: [0, -0.5, 0] },
  top: { label: "Top chassis", offset: [0, 0.65, 0] },
  camera_mount: { label: "Camera mount", offset: [-0.65, 0, 0] },
  gps_assembly: { label: "GPS assembly", offset: [0.55, 1.05, -0.25] },
  lidar_assembly: { label: "LiDAR assembly", offset: [0, 1.4, 0] },
  oled_assembly: { label: "OLED assembly", offset: [-0.75, 0.6, 0] },
  power_distribution_board: { label: "Power distribution", offset: [0.65, 0, 0] },
  raspberry_pi_5: { label: "Raspberry Pi 5", offset: [0.65, 0.45, 0] },
  car_base: { label: "Drive base", offset: [0, -0.95, 0] },
  car_base_cover_under: { label: "Base underside", offset: [0, -1.35, 0] },
  motor_1: { label: "Motor 1", offset: [0, -0.95, -0.6] },
  motor_2: { label: "Motor 2", offset: [0, -0.95, -0.6] },
  motor_3: { label: "Motor 3", offset: [0, -0.95, 0.6] },
  motor_4: { label: "Motor 4", offset: [0, -0.95, 0.6] },
  mecanum_wheel_adapter_1: { label: "Wheel adapter 1", offset: [0, -0.95, -0.95] },
  mecanum_wheel_adapter_2: { label: "Wheel adapter 2", offset: [0, -0.95, -0.95] },
  mecanum_wheel_adapter_4: { label: "Wheel adapter 4", offset: [0, -0.95, 0.95] },
  mecanum_wheel_adapter_5: { label: "Wheel adapter 5", offset: [0, -0.95, 0.95] },
  mecanum_right_1: { label: "Mecanum wheel R1", offset: [0, -0.95, -1.4] },
  mecanum_right_2: { label: "Mecanum wheel R2", offset: [0, -0.95, 1.4] },
  mecanum_left_1: { label: "Mecanum wheel L1", offset: [0, -0.95, -1.4] },
  mecanum_left_2: { label: "Mecanum wheel L2", offset: [0, -0.95, 1.4] },
  standoffs: { label: "Standoffs", offset: [0.65, -0.25, 0] },
  side_mount_front_left: { label: "Front left panel", offset: [-0.2, 0, 0.6] },
  side_mount_front_right: { label: "Front right panel", offset: [-0.2, 0, -0.6] },
  side_mount_rear_left: { label: "Rear left panel", offset: [0.2, 0, 0.6] },
  side_mount_rear_right: { label: "Rear right panel", offset: [0.2, 0, -0.6] },
};
