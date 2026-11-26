import {defineConfig} from '@playwright/test'

const toolkitDist = process.env.COMPASS_TEST_TOOLKIT_DIST
export default defineConfig({
  testDir:'./tests',
  testMatch:'browser.spec.mjs',
  use:{baseURL:'http://127.0.0.1:4173',launchOptions:{executablePath:process.env.CHROMIUM_PATH}},
  webServer:{
    command:'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort' +
      (toolkitDist ? ' --outDir "$COMPASS_TEST_TOOLKIT_DIST"' : ''),
    url:'http://127.0.0.1:4173',
    reuseExistingServer:false,
  },
})
