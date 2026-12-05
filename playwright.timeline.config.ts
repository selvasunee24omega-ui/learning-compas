import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'./tests',testMatch:'living-timeline.browser.spec.ts',use:{browserName:'chromium'},webServer:{command:'npm run dev -- --host 127.0.0.1 --port 4191 --strictPort',url:'http://127.0.0.1:4191',reuseExistingServer:false}})
