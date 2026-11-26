import {test,expect} from '@playwright/test'
test('question save and revisit',async({page})=>{
 await page.goto('/#wonder')
 await page.getByLabel('What are we wondering?').fill('Why do leaves change?')
 await page.getByRole('button',{name:'Save question'}).click()
 await expect(page.getByRole('link',{name:'Why do leaves change?'})).toBeVisible()
 await page.reload()
 await expect(page.getByRole('link',{name:'Why do leaves change?'})).toBeVisible()
})
test('corrupt journal is not overwritten',async({page})=>{
 await page.goto('/')
 await page.evaluate(()=>localStorage.setItem('learning-compass.journal.v1','invalid'))
 await page.reload()
 await expect(page.getByRole('heading',{name:'Journal needs recovery'})).toBeVisible()
 expect(await page.evaluate(()=>localStorage.getItem('learning-compass.journal.v1'))).toBe('invalid')
})

test('exploration draft survives reload',async({page})=>{
 await page.goto('/#wonder')
 await page.getByLabel('What are we wondering?').fill('Look at leaves')
 await page.getByRole('button',{name:'Save question'}).click()
 await page.getByRole('link',{name:'Look at leaves'}).click()
 await page.getByLabel('Keep a note (optional)').fill('Synthetic draft')
 await page.reload()
 await expect(page.getByLabel('Keep a note (optional)')).toHaveValue('Synthetic draft')
})
