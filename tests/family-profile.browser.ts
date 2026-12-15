import {test,expect} from '@playwright/test'
for(const width of [360,1280]){
 test('fictional profile switching and draft isolation '+width,async({page})=>{
 await page.setViewportSize({width,height:800})
 await page.goto('http://127.0.0.1:4192/tests/fixtures/family-profile.html')
 const chooser=page.getByLabel('Choose child')
 const draft=page.getByLabel('Fictional inquiry draft')
 await draft.fill('Only child A')
 await chooser.selectOption('fixture-b')
 await expect(page.getByRole('status')).toHaveText('Viewing Child B')
 await expect(draft).toHaveValue('')
 await expect(page.getByText('MVP educational coverage',{exact:true})).toBeVisible()
 await draft.fill('Only child B')
 await chooser.selectOption('fixture-c')
 await expect(draft).toHaveValue('')
 await chooser.selectOption('fixture-a')
 await expect(draft).toHaveValue('')
 await expect(page.getByLabel('Developmental band',{exact:true})).toBeHidden()
 await page.getByText('Add a child',{exact:true}).click()
 await page.getByLabel('Developmental band',{exact:true}).selectOption('15-18')
 await page.getByRole('button',{name:'Add fictional child'}).focus()
 await page.keyboard.press('Enter')
 await expect(page.getByRole('status')).toHaveText('Viewing Child 4')
 await expect(chooser.locator('option')).toHaveCount(4)
 await expect(page.getByText('Developmental band: 15-18')).toBeVisible()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 })
}

test('optional fictional recall clears on child switch',async({page})=>{
 await page.goto('http://127.0.0.1:4192/tests/fixtures/family-profile.html');
 await page.getByLabel('Choose child').selectOption('fixture-b');
 await expect(page.getByText('Why does the Sun shine?')).toBeHidden();
 await page.getByText('Revisit an earlier wonder',{exact:true}).click();
 await page.getByRole('button',{name:'Revisit together'}).click();
 await expect(page.getByText('Earlier wonder selected for this preview.')).toBeVisible();
 await page.getByLabel('Choose child').selectOption('fixture-a');
 await expect(page.getByText('Why does the Sun shine?')).toHaveCount(0);
 await page.getByLabel('Choose child').selectOption('fixture-b');
 await expect(page.getByText('Why does the Sun shine?')).toBeHidden();
});
