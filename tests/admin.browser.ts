import {test,expect} from '@playwright/test'
for(const width of [360,1280])test('quiet administrative preview '+width,async({page})=>{
 await page.setViewportSize({width,height:800})
 await page.goto('http://127.0.0.1:4192/tests/fixtures/admin.html')
 await expect(page.getByRole('heading',{name:'LLC administration'})).toBeVisible()
 await expect(page.getByText('Review drafts, sources, vocabulary and resources.')).toBeHidden()
 await page.getByText('Content and knowledge',{exact:true}).focus()
 await page.keyboard.press('Enter')
 await expect(page.getByText('Review drafts, sources, vocabulary and resources.')).toBeVisible()
 await expect(page.getByRole('note')).toContainText('No live data')
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})
