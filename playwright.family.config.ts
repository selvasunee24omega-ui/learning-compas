import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'./tests',testMatch:['family-profile.browser.ts','admin.browser.ts'],use:{browserName:'chromium'},webServer:{command:'npm run dev -- --host 127.0.0.1 --port 4192 --strictPort',url:'http://127.0.0.1:4192',reuseExistingServer:false}})
