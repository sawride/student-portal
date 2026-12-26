const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "./tests",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: "http://localhost:5173",
    launchOptions: process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {},
    viewport: { width: 1440, height: 960 },
    locale: "ru-RU",
    screenshot: "only-on-failure",
  },
  webServer: [
    {
      command: "node tests/server.cjs",
      url: "http://localhost:3001",
      reuseExistingServer: false,
    },
    {
      command: "npm run dev --prefix react-app -- --strictPort",
      url: "http://localhost:5173",
      reuseExistingServer: false,
    },
  ],
});
