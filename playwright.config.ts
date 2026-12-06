import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 90000,
  workers: 1,
  webServer: process.env.TEST_BASE_URL ? undefined : {
    command: "npm run preview -- --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: true,
  },
  use: {
    baseURL: process.env.TEST_BASE_URL ?? "http://localhost:4173",
    launchOptions: {
      executablePath: process.env.TEST_BROWSER_PATH,
      args: ["--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    },
  },
});
