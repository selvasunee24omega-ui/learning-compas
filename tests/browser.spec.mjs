import {test,expect} from '@playwright/test'
const categoryPanel = (page,label) => page.locator('.parent-resource-categories > details').filter({has:page.locator('summary').getByText(label,{exact:true})})
async function openCategory(page,label) {
 const panel=categoryPanel(page,label)
 if(await panel.getAttribute('open')===null) await panel.locator('summary').click()
 return panel
}
async function chooseResource(page,label,title) {
 const panel=await openCategory(page,label)
 await (title ? panel.getByRole('button',{name:title,exact:true}) : panel.getByRole('button').first()).click()
}

test('question save and revisit',async({page})=>{
 await page.goto('/#wonder')
 await page.getByLabel('What are we wondering?').fill('Why do leaves change?')
 await page.getByRole('button',{name:'Save question'}).click()
 await expect(page.getByRole('link',{name:'Explore this question'})).toBeVisible()
 await page.reload()
 await expect(page.getByRole('link',{name:'Explore this question'})).toBeVisible()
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
 await page.getByRole('link',{name:'Explore this question'}).click()
 await page.getByRole('button',{name:'Try this'}).click()
 await page.getByLabel(/Your child’s words/).fill('Synthetic draft')
 await page.reload()
 await expect(page.getByLabel(/Your child’s words/)).toHaveValue('Synthetic draft')
})

for (const width of [390, 1280]) {
 test('GIC-001 encounter, optional depth and pause at ' + width, async ({page}) => {
  await page.setViewportSize({width,height:850})
  await page.goto('/#observe')
  const words = '  The evening sky changed and the sunset moved.  '
  await page.getByLabel('What did we notice?').fill(words)
  await page.getByRole('button',{name:'Save observation'}).click()
  await page.getByRole('link',{name:'Explore this noticing'}).click()
  await expect(page.locator('form h2')).toHaveCount(1)
  await expect(page.getByRole('heading',{name:'Which part of the evening sky changed for you?'})).toBeVisible()
  const explore = page.getByRole('button',{name:'Explore further'})
  await expect(explore).toHaveAttribute('aria-expanded','false')
  await explore.focus()
  await page.keyboard.press('Enter')
  await page.getByRole('button',{name:'Next steps'}).click()
  await expect(page.getByText(/Follow the detail/)).toBeVisible()
  await page.getByRole('button',{name:'Subject knowledge'}).click()
  await expect(page.getByLabel('How would your child like to continue?')).toHaveCount(0)
  await expect(page.getByText(/Earth’s rotation/)).toBeVisible()
  const beforePause=await page.evaluate(()=>localStorage.getItem('learning-compass.journal.v1'))
  await page.getByRole('button',{name:'Keep for later',exact:true}).click()
  await expect(page.getByText('Keep this wonder open. Nothing needs to be completed now.')).toBeVisible()
  await expect(page.getByText(/Earth’s rotation/)).toHaveCount(0)
  expect(await page.evaluate(()=>localStorage.getItem('learning-compass.journal.v1'))).toBe(beforePause)
  await page.getByRole('button',{name:'Return to this wonder',exact:true}).click()
  await expect(page.getByText(/Earth’s rotation/)).toBeVisible()
  const listen=categoryPanel(page,'Listen')
  await expect(listen.getByText(/No reviewed resource/)).toBeHidden()
  await openCategory(page,'Listen')
  await expect(listen.getByText(/No reviewed resource/)).toBeVisible()
  const read=await openCategory(page,'Read')
  await expect(read).toHaveAttribute('open','')
  await expect(listen).toHaveAttribute('open','')
  await page.getByRole('button',{name:'Express',exact:true}).click()
  await page.getByRole('button',{name:'Try an expression invitation'}).click()
  await expect(page.getByRole('heading',{name:/Welcome a gesture/})).toBeFocused()
  await page.getByRole('button',{name:'Try this'}).click()
  await page.getByLabel(/Your child’s words/).fill('  I drew the clouds.  ')
  await page.reload()
  await expect(page.getByLabel(/Your child’s words/)).toHaveValue('  I drew the clouds.  ')
  await page.getByRole('button',{name:'Just observe'}).click()
  await page.getByRole('link',{name:'Continue this inquiry'}).click()
  await expect(page.getByRole('heading',{name:'A good place to pause.'})).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('learning-compass.journal.v1')))
  expect(saved.inquiries[0].words).toBe(words)
  expect(saved.inquiries[0].moments[0].response).toBe('  I drew the clouds.  ')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
 })
}

for (const width of [390, 1280]) {
 test('signed toolkit initial experiment and later project at ' + width, async ({page}) => {
  test.skip(!process.env.COMPASS_TEST_TOOLKIT_DIST, 'Requires the isolated signed fixture build')
  await page.setViewportSize({width,height:850})
  await page.goto('/#observe')
  const words = 'Last month we could see the football players at six. Now it is dark by then.'
  await page.getByLabel('What did we notice?').fill(words)
  await page.getByRole('button',{name:'Save observation'}).click()
  await page.getByRole('link',{name:'Explore this noticing'}).click()
  await expect(page.getByRole('heading',{name:'Which part of the evening sky changed for you?'})).toBeVisible()
  const explorer = page.getByRole('button',{name:'Explore further'})
  await expect(explorer).toHaveAttribute('aria-expanded','false')
  await explorer.click()
  await expect(categoryPanel(page,'Small experiments').getByRole('button',{name:'Synthetic experiment',exact:true})).toBeHidden()
  const experiments = await openCategory(page,'Small experiments')
  await expect(experiments.getByRole('button',{name:'Synthetic second experiment'})).toBeVisible()
  await chooseResource(page,'Small experiments','Synthetic experiment')
  await expect(page.getByRole('heading',{name:'Synthetic experiment'})).toBeFocused()
  await page.getByRole('button',{name:'For you',exact:true}).click()
  await expect(page.getByText('paper card',{exact:true})).toBeVisible()
  await expect(page.getByText('Stay indoors with an adult.')).toBeVisible()
  await expect(page.getByText('About 5 minutes')).toBeVisible()
  await page.getByRole('button',{name:'Explore',exact:true}).click()
  await expect(page.getByText(/what the model leaves out/)).toBeVisible()
  await expect(page.getByRole('heading',{name:'Synthetic second experiment'})).toHaveCount(0)
  await chooseResource(page,'Small experiments','Synthetic second experiment')
  await expect(page.getByRole('heading',{name:'Synthetic second experiment'})).toBeFocused()
  await expect(page.getByRole('heading',{name:'Synthetic experiment',exact:true})).toHaveCount(0)
  await page.getByRole('button',{name:'Back to toolkit'}).click()
  await chooseResource(page,'Small experiments','Synthetic experiment')
  const asInvitation = page.getByRole('button',{name:'Use as our invitation'})
  await expect(asInvitation).toBeDisabled()
  await page.getByRole('checkbox').check()
  await asInvitation.click()
  await expect(page.locator('form h2')).toHaveText('Synthetic experiment')
  await expect(page.locator('form h2')).toBeFocused()
  await explorer.click()
  await chooseResource(page,'Optional projects','Synthetic project')
  await expect(page.getByRole('heading',{name:'Synthetic project'})).toBeFocused()
  await page.getByRole('button',{name:'For you',exact:true}).click()
  await expect(page.getByText('About 5 minutes per session')).toBeVisible()
  await expect(asInvitation).toHaveCount(0)
  await expect(page.locator('form h2')).toHaveText('Synthetic experiment')
  await explorer.click()
  await page.getByRole('button',{name:'Try this'}).click()
  await page.getByLabel(/Your child’s words/).fill('  We noticed a change.  ')
  await page.reload()
  await expect(page.getByLabel(/Your child’s words/)).toHaveValue('  We noticed a change.  ')
  await expect(page.locator('form h2')).toHaveText('Synthetic experiment')
  await page.getByRole('button',{name:'Save this moment'}).click()
  await expect(page.getByRole('link',{name:'Continue this inquiry'})).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('learning-compass.journal.v1')))
  expect(saved.inquiries[0].words).toBe(words)
  expect(saved.inquiries[0].moments[0].response).toBe('  We noticed a change.  ')
  expect(saved.inquiries[0].moments[0].invitation.id).toBe('toolkit:synthetic:experiment')
  expect(JSON.stringify(saved)).not.toContain('Stay indoors with an adult.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
 })
}

for (const width of [390,1280]) {
 test('GIC-001 v2 Inquiry questions, exact refinement, explanation and decline at ' + width, async ({page}) => {
  await page.setViewportSize({width,height:850})
  await page.goto('/#observe')
  const narrative = '  At six last month we could see the football players. Now it is dark. She thinks it is winter and the Sun feels cold.  '
  await page.getByLabel('What did we notice?').fill(narrative)
  await page.getByRole('button',{name:'Save observation'}).click()
  await page.getByRole('link',{name:'Explore this noticing'}).click()
  const focal = page.locator('form h2')
  await expect(focal).toHaveText('Which part of the evening sky changed for you?')
  const depth = page.getByRole('button',{name:'Explore further'})
  const think = page.getByRole('button',{name:'Inquiry questions',exact:true})
  const openThink = async () => {
   await depth.click()
   await think.click()
  }
  await depth.focus()
  await page.keyboard.press('Enter')
  await think.click()
  const response = page.getByLabel('Your child’s words or what happened (optional)')
  await expect(response).toBeFocused()
  await page.getByRole('button',{name:'Close inquiry questions'}).click()
  await expect(think).toBeFocused()
  await think.click()
  await page.getByRole('button',{name:'Find one way to respond'}).click()
  await expect(focal).toHaveText('What makes you think that might be happening?')
  await expect(focal).toBeFocused()
  await depth.click()
  await page.getByRole('button',{name:'Next steps'}).click()
  await expect(page.getByText(/Thinking practice · Trace Your Thought/)).toHaveCount(0)
  await think.click()
  await expect(page.getByText(/Thinking practice · Trace Your Thought/)).toHaveCount(0)
  const unexpected = '  My socks have a blue stripe.  '
  await response.fill(unexpected)
  await page.getByRole('button',{name:'Find one way to respond'}).click()
  await expect(focal).toHaveText('What did you mean by that?')
  await openThink()
  await response.fill('I don’t know. I have never heard about tilt.')
  await page.getByRole('button',{name:'Find one way to respond'}).click()
  await expect(focal).toHaveText('You can stay with what you noticed.')
  await openThink()
  await page.getByRole('button',{name:'Invite their own question'}).click()
  await expect(focal).toHaveText('Which part are you still wondering about?')
  await openThink()
  await page.getByRole('button',{name:'Record their new question'}).click()
  const revised = '  Does it get dark at the same time in summer?  '
  const question = page.getByLabel('Their new question, in their own words (optional)')
  await question.fill(revised)
  await page.reload()
  await openThink()
  await expect(question).toHaveValue(revised)
  await response.fill('Can you just tell me why?')
  await page.getByRole('button',{name:'Find one way to respond'}).click()
  await expect(focal).toHaveText(/Offer a short explanation/)
  await expect(page.getByText(/Earth’s rotation/)).toBeVisible()
  await expect(page.getByText(/The Sun does not get cold in our winter/)).toBeVisible()
  await openThink()
  await response.fill('I am too tired. Can we stop?')
  await page.getByRole('button',{name:'Find one way to respond'}).click()
  await expect(focal).toHaveText('A good place to pause.')
  await expect(page.getByRole('button',{name:'Find one way to respond'})).toHaveCount(0)
  await page.getByRole('button',{name:'Save this moment'}).click()
  const resume = page.getByRole('link',{name:'Continue this inquiry'})
  await expect(resume).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('learning-compass.journal.v1')).inquiries[0])
  expect(saved.words).toBe(narrative)
  expect(saved.moments[0].response).toBe(unexpected)
  expect(saved.moments.find(moment => moment.refinedQuestion).refinedQuestion).toBe(revised)
  expect(saved.invitation).toBeNull()
  await resume.click()
  await expect(focal).toHaveText('A good place to pause.')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
 })
}

for (const width of [390,1280]) {
 test('signed toolkit GIC-001 living exploration feedback and switch at ' + width, async ({page}) => {
  test.skip(!process.env.COMPASS_TEST_TOOLKIT_DIST, 'Requires the isolated signed fixture build')
  await page.setViewportSize({width,height:900})
  await page.goto('/#observe')
  const narrative = 'Last month we could see the football players at six. Now it is dark by then. Maybe the Sun feels cold in winter.'
  await page.getByLabel('What did we notice?').fill(narrative)
  await page.getByRole('button',{name:'Save observation'}).click()
  await page.getByRole('link',{name:'Explore this noticing'}).click()
  const heading = page.locator('form h2')
  const toolkit = page.getByRole('button',{name:'Explore further'})
  const choose = async label => {
   if (await toolkit.getAttribute('aria-expanded') === 'false') await toolkit.click()
   await chooseResource(page,label)
  }
  await choose('Look')
  await page.getByRole('button',{name:'Guide me',exact:true}).click()
  await expect(page.getByText('Notice Anew',{exact:true})).toHaveCount(0)
  await expect(page.getByText('Notice one patch of colour where water meets sky.')).toBeVisible()
  await page.getByRole('button',{name:'Words',exact:true}).click()
  await expect(page.getByText('muted',{exact:true})).toBeVisible()
  await expect(page.getByText('Notice one patch of colour where water meets sky.')).toBeHidden()
  if (process.env.COMPASS_REVIEW_SCREENSHOTS_DIR && width === 390) {
   await page.screenshot({path:process.env.COMPASS_REVIEW_SCREENSHOTS_DIR + '/gic-001-mobile-painting.png',fullPage:true})
  }
  await page.getByRole('button',{name:'Remember',exact:true}).click()
  const note = page.getByLabel('Short note (optional)')
  const words = '  My socks have a blue stripe.  '
  await note.fill(words)
  await choose('Read')
  await page.getByRole('button',{name:'Guide me',exact:true}).click()
  await expect(page.getByText('Pause at a page that reminds you of a real evening.')).toBeVisible()
  await page.getByRole('button',{name:'Remember',exact:true}).click()
  await page.getByRole('button',{name:'Still exploring'}).click()
  await expect(heading).toHaveText('Which part of the evening sky changed for you?')
  await choose('Listen')
  await page.getByRole('button',{name:'Words',exact:true}).click()
  await expect(page.getByText('hushed',{exact:true})).toBeVisible()
  await choose('Look')
  await page.getByRole('button',{name:'Remember',exact:true}).click()
  await expect(note).toHaveValue(words)
  await page.getByRole('button',{name:'Noticed something'}).click()
  await expect(heading).toHaveText('What did you mean by that?')
  await choose('Small experiments')
  await page.getByRole('button',{name:'Explore',exact:true}).click()
  await expect(page.getByText(/what the model leaves out/)).toBeVisible()
  if (process.env.COMPASS_REVIEW_SCREENSHOTS_DIR && width === 1280) {
   await page.screenshot({path:process.env.COMPASS_REVIEW_SCREENSHOTS_DIR + '/gic-001-desktop-experiment.png',fullPage:true})
  }
  await page.getByRole('button',{name:'Remember',exact:true}).click()
  await note.fill('Can you just tell me why?')
  await page.getByRole('button',{name:'Keep this note'}).click()
  await expect(page.getByText(/Earth’s rotation/)).toBeVisible()
  await choose('Listen')
  await page.getByRole('button',{name:'Remember',exact:true}).click()
  await page.getByRole('button',{name:'Not interested'}).click()
  await expect(heading).toHaveText('A good place to pause.')
  await expect(toolkit).toBeVisible()
  await expect(page.getByText(/See–Think–Wonder|What Makes You Say That|Project Zero/)).toHaveCount(0)
  await page.getByRole('button',{name:'Save this moment'}).click()
  const resume = page.getByRole('link',{name:'Continue this inquiry'})
  await expect(resume).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('learning-compass.journal.v1')).inquiries[0])
  expect(saved.words).toBe(narrative)
  expect(saved.moments.map(m=>[m.resourceFeedback.resourceId,m.resourceFeedback.status,m.response])).toEqual([
   ['synthetic:read','still',''],['synthetic:look','noticed',words],
   ['synthetic:experiment',undefined,'Can you just tell me why?'],['synthetic:listen','declined',''],
  ])
  await page.reload()
  await resume.click()
  await expect(heading).toHaveText('A good place to pause.')
  await expect(toolkit).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
 })
}

const shellCases = [
 ['GIC-002','She wondered how a hen can sit on an egg without breaking it.','Small experiments','Flat paper and a paper arch','arch'],
 ['GIC-003','We noticed plastic in the ocean and wondered how it got there.','Creative activities','Trace a piece of litter','drain'],
 ['GIC-004','How can an ant carry a load?','Field observations','Follow an ant carrying something','load'],
 ['GIC-005','Why do birds fly together?','Field observations','Watch the shape of a flock','flock'],
 ['GIC-006','We saw lightning and heard thunder a few moments later.','Creative activities','Draw two moments of a storm','delay'],
]

async function openShellCase(page, narrative, category) {
 await page.goto('/#observe')
 await page.getByLabel('What did we notice?').fill(narrative)
 await page.getByRole('button',{name:'Save observation'}).click()
 await page.getByRole('link',{name:'Explore this noticing'}).click()
 await page.getByRole('button',{name:'Explore further',exact:true}).click()
 await chooseResource(page,category)
}

for (const width of [390,1280]) {
 for (const [caseId,narrative,category,title,word] of shellCases) {
  test('signed toolkit ' + caseId + ' contextual experience at ' + width, async ({page}) => {
   test.skip(!process.env.COMPASS_TEST_TOOLKIT_DIST, 'Requires the isolated signed fixture build')
   await page.setViewportSize({width,height:850})
   await openShellCase(page,narrative,category)
   await expect(page.getByRole('heading',{name:title})).toBeFocused()
   const shell = page.getByRole('region',{name:'Experience toolkit'})
   await expect(shell.getByText('Safety',{exact:true})).toBeVisible()
   const words = shell.getByRole('button',{name:'Words',exact:true})
   await words.focus()
   await page.keyboard.press('Enter')
   await expect(shell.getByRole('heading',{name:'Words',exact:true})).toBeFocused()
   await expect(shell.getByText(word,{exact:true})).toBeVisible()
   await page.keyboard.press('Escape')
   await expect(words).toBeFocused()
   await shell.getByRole('button',{name:'Explore',exact:true}).click()
   const library = shell.locator('details').filter({has:page.getByText('Living Library',{exact:true})}).first()
   const books = shell.locator('details').filter({has:page.getByText('Living books',{exact:true})}).first()
   await expect(library).not.toHaveAttribute('open','')
   await expect(books).not.toHaveAttribute('open','')
   await shell.getByText('Living Library',{exact:true}).click()
   await shell.getByText('Living books',{exact:true}).click()
   await expect(library).toHaveAttribute('open','')
   await expect(books).toHaveAttribute('open','')
   await expect(shell.getByText('A reviewed living book is still needed for this collection.')).toBeVisible()
   await shell.getByRole('button',{name:'Learning connections',exact:true}).click()
   await expect(shell.getByRole('heading',{name:'Learning connections'})).toBeVisible()
   await expect(shell.getByRole('heading',{name:'Explore',exact:true})).toHaveCount(0)
   if (caseId === 'GIC-006') {
    await shell.getByRole('button',{name:'Guide me',exact:true}).click()
    await shell.getByRole('button',{name:'Share an explanation'}).click()
    await expect(page.getByText(/Light travels much faster than sound/)).toBeVisible()
   }
   await page.getByRole('button',{name:'Just observe'}).click()
   await expect(page.getByRole('link',{name:'Explore this noticing'})).toBeVisible()
   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
 }

 test('signed toolkit GIC-007 deep branching, drafts and journal at ' + width, async ({page}) => {
  test.skip(!process.env.COMPASS_TEST_TOOLKIT_DIST, 'Requires the isolated signed fixture build')
  await page.setViewportSize({width,height:900})
  await openShellCase(page,'How do humans discover crude oil beneath the Earth?','Small experiments')
  const shell = page.getByRole('region',{name:'Experience toolkit'})
  const panel = name => shell.getByRole('button',{name,exact:true})
  const note = page.getByLabel('Short note (optional)')
  const wonder = page.getByLabel('Their new wonder, in their own words')
  await panel('Remember').click()
  await note.fill('The box sounded like a ball rolling.')
  await panel('Follow a new wonder').click()
  await wonder.fill('Could a pebble leave a clue about where it came from?')

  await panel('Explore').click()
  const bookShelf = shell.locator('details').filter({hasText:'Living books'})
  await bookShelf.getByText('Living books',{exact:true}).click()
  await expect(bookShelf.getByRole('button',{name:'A Rock Is Lively',exact:true})).toBeVisible()
  await shell.getByRole('button',{name:'Close panel'}).click()
  const path = ['A Rock Is Lively','Take a closer look at a pebble','Imagine the life of a pebble',
   'Follow the Cauvery','Look at how Kallanai directs water','Build a miniature irrigation system','Measure water for two model fields']
  for (const title of path) {
   await panel('Explore').click()
   await shell.getByRole('button',{name:title,exact:true}).click()
   await expect(page.getByRole('heading',{name:title,exact:true})).toBeFocused()
   await expect(shell.getByText('Safety',{exact:true})).toBeVisible()
   for (const label of ['Guide me','Words','Explore','For you','Learning connections','Remember','Follow a new wonder']) {
    await expect(panel(label)).toHaveCount(1)
   }
   await panel('Guide me').click()
   await expect(shell.getByRole('heading',{name:'Guide me',exact:true})).toBeFocused()
   await expect(shell.getByLabel('Where are you now?')).toHaveValue('during')
   await shell.getByRole('button',{name:'Close panel'}).click()
   await expect(panel('Guide me')).toBeFocused()
  }
  await panel('Learning connections').click()
  await expect(shell.getByText(/Comparing quantities with a common unit/)).toBeVisible()
  await expect(shell.getByText(/first step toward measuring in millilitres/)).toHaveCount(0)
  await shell.getByLabel('Curriculum pathway (optional)').selectOption('Compass Mathematics')
  await expect(shell.getByText(/first step toward measuring in millilitres/)).toBeVisible()
  if (process.env.COMPASS_REVIEW_SCREENSHOTS_DIR) {
   await page.screenshot({path:process.env.COMPASS_REVIEW_SCREENSHOTS_DIR + '/gic-007-' + width + '-irrigation-math.png',fullPage:true})
  }
  await panel('Remember').click()
  await expect(note).toBeEmpty()
  await note.fill('  We counted five and three spoonfuls.  ')
  await panel('Follow a new wonder').click()
  await expect(wonder).toBeEmpty()
  const newWonder = '  What if the two channels are the same width?  '
  await wonder.fill(newWonder)
  await page.reload()
  await expect(page.getByRole('heading',{name:path.at(-1)})).toBeVisible()
  await panel('Follow a new wonder').click()
  await expect(wonder).toHaveValue(newWonder)

  const back = page.getByRole('button',{name:'Back to previous experience'})
  await page.goBack()
  const mathLink = shell.getByRole('button',{name:path.at(-1),exact:true})
  await expect(mathLink).toBeFocused()
  await mathLink.click()
  await panel('Remember').click()
  await expect(note).toHaveValue('  We counted five and three spoonfuls.  ')
  await panel('Follow a new wonder').click()
  await expect(wonder).toHaveValue(newWonder)
  await page.getByRole('button',{name:'Start linked inquiry'}).click()
  const returnLink = page.getByRole('link',{name:'Return to previous inquiry'})
  await expect(returnLink).toBeVisible()
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('learning-compass.journal.v1')))
  expect(saved.questions[0].title).toBe(newWonder)
  expect(saved.questions[0].parentInquiry).toEqual({inquiryId:saved.inquiries[0].id,resourceId:'gic-007:math'})
  expect(saved.inquiries[0].moments).toEqual([])
  await returnLink.click()
  await expect(page.getByRole('heading',{name:path.at(-1)})).toBeVisible()
  await panel('Remember').click()
  await expect(note).toHaveValue('  We counted five and three spoonfuls.  ')
  await panel('Follow a new wonder').click()
  await expect(wonder).toBeEmpty()
  for (const title of [...path.slice(0,-1).reverse(),'Finding crude oil']) {
   await back.click()
   await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible()
  }
  await expect(page.getByRole('heading',{name:'Finding crude oil'})).toBeVisible()
  await panel('Remember').click()
  await expect(note).toHaveValue('The box sounded like a ball rolling.')
  await panel('Follow a new wonder').click()
  await expect(wonder).toHaveValue('Could a pebble leave a clue about where it came from?')
  await panel('Remember').click()
  await page.getByRole('button',{name:'Keep this note'}).click()
  await page.getByRole('button',{name:'Save this moment'}).click()
  await expect(page.getByRole('link',{name:'Continue this inquiry'})).toBeVisible()
  const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem('learning-compass.journal.v1')))
  expect(persisted.inquiries[0].moments.map(item => [item.resourceFeedback.resourceId,item.response]))
   .toEqual([['gic-007:oil','The box sounded like a ball rolling.']])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
 })
}

for (const width of [390,1280]) {
 test('private inner offer leaves journal unchanged at '+width,async({page})=>{
  await page.setViewportSize({width,height:850})
  await page.goto('/')
  const snapshot=()=>page.evaluate(()=>localStorage.getItem('learning-compass.journal.v1'))
  const before=await snapshot()
  const inspiration=page.locator('summary').filter({hasText:'I’d love a little inspiration'})
  const innerOffer=page.getByRole('button',{name:'Offer a private inner moment'})
  await expect(page.getByRole('link',{name:'Bring a question'})).toHaveAttribute('href','#wonder')
  await expect(page.getByRole('link',{name:'Share a noticing'})).toHaveAttribute('href','#observe')
  await expect(innerOffer).toBeHidden()
  await inspiration.click()
  await expect(innerOffer).toBeVisible()
  expect(await snapshot()).toBe(before)
  await innerOffer.click()
  await expect(page.getByText(/silence is not assent/i)).toBeVisible()
  await expect(page.getByRole('link',{name:'Record something we noticed (optional)'})).toHaveCount(0)
  await expect(page.getByRole('link',{name:'Follow a new wonder (optional)'})).toHaveCount(0)
  expect(await snapshot()).toBe(before)
  await page.getByRole('button',{name:'Not now',exact:true}).click()
  await expect(page.getByText('Nothing needs to be completed.')).toBeVisible()
  expect(await snapshot()).toBe(before)
  await page.reload()
  await expect(innerOffer).toBeHidden()
  await inspiration.click()
  await expect(innerOffer).toBeVisible()
  expect(await snapshot()).toBe(before)
 })
}


// Living Wonders: synthetic family records only.
for (const width of [390,1280]) {
 test('Living Wonders recall, archive, restore and legacy preservation at '+width, async ({page})=>{
  await page.setViewportSize({width,height:850})
  await page.goto('/#wonder')
  const key='learning-compass.journal.v1'
  const seed={observations:[],questions:[{id:'legacy',date:'2026-11-18',title:'Why do leaves change?'}],explorations:[]}
  await page.evaluate(([key,seed])=>localStorage.setItem(key,JSON.stringify(seed)),[key,seed])
  await page.reload()
  await page.getByLabel('What are we wondering?').fill('What is inside an electron?')
  await page.getByLabel('What does your child want to discover? (optional)').fill('I want to discover it.')
  await page.getByLabel('Where did this question come from? (optional)').fill('Sun and hydrogen conversation')
  await page.getByRole('button',{name:'Save question',exact:true}).click()
  await expect(page.getByText('I want to discover it.',{exact:false})).toBeVisible()
  await page.reload()
  const read=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
  const saved=await read()
  const q=saved.questions.find(q=>q.title==='What is inside an electron?')
  expect(q.intention).toBe('I want to discover it.')
  expect(q.context).toBe('Sun and hydrogen conversation')
  expect(saved.questions.find(q=>q.id==='legacy')).toEqual(seed.questions[0])
  await page.goto('/#wonder')
  await page.getByLabel('Recall a question').fill('Sun')
  const link=page.getByRole('link',{name:'What is inside an electron?',exact:true})
  await expect(link).toBeVisible()
  await expect(page.getByRole('link',{name:'Why do leaves change?',exact:true})).toHaveCount(0)
  await page.getByRole('button',{name:'Archive',exact:true}).click()
  await expect(link).toHaveCount(0)
  await expect.poll(async()=>(await read()).questions.find(x=>x.id===q.id).archived).toBe(true)
  await page.reload()
  await page.getByLabel('Recall a question').fill('Sun')
  await expect(link).toHaveCount(0)
  await page.getByLabel('Include archived wonders').check()
  await expect(page.getByRole('link',{name:'What is inside an electron? (archived)',exact:true})).toBeVisible()
  await page.getByRole('button',{name:'Restore',exact:true}).click()
  await expect(link).toBeVisible()
  expect((await read()).questions.find(x=>x.id===q.id)).toEqual({...q,archived:false})
  expect((await read()).questions.find(x=>x.id==='legacy')).toEqual(seed.questions[0])
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 })
}
test('invalid optional wonder metadata retains original storage',async({page})=>{
 await page.goto('/')
 const key='learning-compass.journal.v1'
 const raw=JSON.stringify({observations:[],explorations:[],questions:[{id:'q',date:'2026-12-03',title:'A question',archived:'yes'}]})
 await page.evaluate(([key,raw])=>localStorage.setItem(key,raw),[key,raw])
 await page.reload()
 await expect(page.getByRole('heading',{name:'Journal needs recovery'})).toBeVisible()
 expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(raw)
})

for(const width of [390,1280]){
 test('Understanding journal voluntary recording, recall and privacy deletion at '+width,async({page})=>{
  await page.setViewportSize({width,height:850})
  await page.goto('/')
  const key='learning-compass.journal.v1'
  const seed={observations:[],explorations:[],questions:[{id:'q',date:'2026-12-03',title:'Synthetic inquiry'},{id:'legacy',date:'2026-12-02',title:'Unrelated question'}]}
  await page.evaluate(([key,seed])=>localStorage.setItem(key,JSON.stringify(seed)),[key,seed])
  await page.goto('/#library/q')
  await page.reload()
  // Scope to the selected question's actual entry, not other library cards.
  const entry=page.locator('#entry-q')
  const timeline=entry.locator('details').filter({hasText:'Living understanding · optional'})
  const read=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
  await timeline.locator('summary').click()
  await timeline.getByLabel('Words to remember').fill('  Synthetic quartz hypothesis  ')
  expect(await read()).toEqual(seed)
  await timeline.getByLabel('Kind of thinking').selectOption('hypothesis')
  await timeline.getByRole('button',{name:'Save thinking moment'}).click()
  await expect.poll(async()=>(await read()).understanding?.length).toBe(1)
  const first=(await read()).understanding[0]
  expect(first.words).toBe('  Synthetic quartz hypothesis  ')
  expect(first.voice).toBe('child')
  await page.reload()
  await timeline.locator('summary').click()
  await expect(timeline.getByRole('listitem').getByText('Synthetic quartz hypothesis',{exact:true})).toBeVisible()
  await timeline.getByLabel('Whose words?').selectOption('parent')
  await timeline.getByLabel('Kind of thinking').selectOption('revision')
  await timeline.getByLabel('Words to remember').fill('Synthetic revised observation')
  await timeline.getByLabel('Revisits earlier thinking (optional)').selectOption(first.id)
  await timeline.getByRole('button',{name:'Save thinking moment'}).click()
  await expect.poll(async()=>(await read()).understanding?.length).toBe(2)
  const second=(await read()).understanding[1]
  expect(second.revises).toBe(first.id)
  expect(second.voice).toBe('parent')
  await page.goto('/#wonder')
  await page.getByLabel('Recall a question').fill('quartz')
  await expect(page.getByText('Earlier hypothesis · child')).toBeVisible()
  await page.getByRole('link',{name:'Synthetic inquiry',exact:true}).click()
  await timeline.locator('summary').click()
  const firstRow=timeline.locator('li').filter({hasText:'Synthetic quartz hypothesis'}).first()
  await firstRow.getByRole('button',{name:'Delete thinking moment'}).click()
  await firstRow.getByRole('button',{name:'Cancel',exact:true}).click()
  expect((await read()).understanding).toEqual([first,second])
  await firstRow.getByRole('button',{name:'Delete thinking moment'}).click()
  await expect(firstRow.getByText(/Existing exported backups are unchanged/)).toBeVisible()
  await firstRow.getByRole('button',{name:'Confirm deletion'}).click()
  await expect.poll(async()=>(await read()).understanding?.length).toBe(1)
  const {revises,...retained}=second
  expect((await read()).understanding).toEqual([retained])
  expect((await read()).questions).toEqual(seed.questions)
  await page.reload()
  await page.goto('/#wonder')
  await page.getByLabel('Recall a question').fill('quartz')
  await expect(page.getByRole('link',{name:'Synthetic inquiry',exact:true})).toHaveCount(0)
  await page.getByLabel('Recall a question').fill('revised')
  await expect(page.getByRole('link',{name:'Synthetic inquiry',exact:true})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 })
}
test('invalid understanding revision retains original storage',async({page})=>{
 await page.goto('/')
 const key='learning-compass.journal.v1'
 const raw=JSON.stringify({observations:[],explorations:[],questions:[{id:'q',date:'2026-12-03',title:'Synthetic inquiry'}],understanding:[{id:'m',questionId:'q',date:'2026-12-03',words:'Synthetic',kind:'revision',voice:'child',revises:'missing'}]})
 await page.evaluate(([key,raw])=>localStorage.setItem(key,raw),[key,raw])
 await page.reload()
 await expect(page.getByRole('heading',{name:'Journal needs recovery'})).toBeVisible()
 expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(raw)
})

for (const width of [390,1280]) {
 test('journal erasure requires confirmation and persists at '+width,async({page})=>{
  await page.setViewportSize({width,height:850})
  await page.goto('/#library')
  const key='learning-compass.journal.v1'
  const seed={observations:[],questions:[{id:'q',date:'2026-12-03',title:'Synthetic private question'}],explorations:[]}
  await page.evaluate(([key,seed])=>localStorage.setItem(key,JSON.stringify(seed)),[key,seed])
  await page.reload()
  await page.evaluate(()=>{for(const prefix of ['learning-compass.encounter.v1.','learning-compass.draft.v1.','learning-compass.draft.context.v1.'])sessionStorage.setItem(prefix+'q','synthetic private draft');sessionStorage.setItem('unrelated-test-key','keep')})
  await page.getByRole('button',{name:'Delete all journal records',exact:true}).click()
  await page.getByRole('group',{name:'Confirm journal deletion'}).getByRole('button',{name:'Cancel',exact:true}).click()
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)).toEqual(seed)
  await page.getByRole('button',{name:'Delete all journal records',exact:true}).click()
  await page.getByRole('button',{name:'Permanently delete journal records',exact:true}).click()
  await expect(page.getByRole('status')).toContainText('Journal records deleted.')
  await page.reload()
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)).toEqual({observations:[],questions:[],explorations:[],inquiries:[],understanding:[]})
  await expect(page.getByText('Synthetic private question',{exact:true})).toHaveCount(0)
  expect(await page.evaluate(()=>Object.keys(sessionStorage).filter(k=>k.startsWith('learning-compass.')))).toEqual([])
  expect(await page.evaluate(()=>sessionStorage.getItem('unrelated-test-key'))).toBe('keep')
 })
}

for(const width of [390,1280]){
 test('backup restoration validates and confirms replacement at '+width,async({page})=>{
  await page.setViewportSize({width,height:850});await page.goto('/#library')
  const key='learning-compass.journal.v1'
  const original={observations:[],questions:[{id:'old',date:'2026-12-03',title:'Synthetic original'}],explorations:[]}
  const backup={version:1,observations:[],questions:[{id:'new',date:'2026-12-03',title:'Synthetic restored'}],explorations:[]}
  await page.evaluate(([key,original])=>localStorage.setItem(key,JSON.stringify(original)),[key,original]);await page.reload()
  const input=page.getByLabel('Choose journal backup')
  const upload=async value=>input.setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))})
  await upload({...backup,version:99});await expect(page.getByRole('alert')).toContainText('This backup is invalid')
  for(const invalid of [{...backup,questions:[...backup.questions,...backup.questions]},{...backup,questions:[{...backup.questions[0],observationId:'missing'}]},{...backup,questions:[{...backup.questions[0],parentQuestionId:'missing'}]}]){
   await upload(invalid);await expect(page.getByRole('alert')).toContainText('This backup is invalid')
   expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)).toEqual(original)
  }
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)).toEqual(original)
  await upload(backup);await page.getByRole('button',{name:'Cancel restoration'}).click()
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)).toEqual(original)
  await upload(backup);await expect(page.getByRole('group',{name:'Confirm journal restoration'})).toBeVisible()
  const changed={...original,questions:[...original.questions,{id:'concurrent',date:'2026-12-03',title:'Synthetic concurrent change'}]}
  await page.evaluate(([key,changed])=>localStorage.setItem(key,JSON.stringify(changed)),[key,changed])
  await page.getByRole('button',{name:'Replace journal with backup'}).click()
  await expect(page.getByRole('alert')).toContainText('Your journal may have changed')
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)).toEqual(changed)
  await page.evaluate(()=>{sessionStorage.setItem('learning-compass.draft.v1.synthetic','old draft');sessionStorage.setItem('unrelated-test-key','retain')})
  await upload(backup);await page.getByRole('button',{name:'Replace journal with backup'}).click()
  await expect(page.getByRole('status')).toContainText('Journal backup restored.')
  expect(await page.evaluate(()=>sessionStorage.getItem('learning-compass.draft.v1.synthetic'))).toBeNull()
  expect(await page.evaluate(()=>sessionStorage.getItem('unrelated-test-key'))).toBe('retain')
  await page.reload();await expect(page.getByText('Synthetic restored',{exact:true})).toBeVisible()
  await expect(page.getByText('Synthetic original',{exact:true})).toHaveCount(0)
 })
}

test('failed journal deletion preserves saved records and temporary drafts',async({page})=>{
 await page.goto('/#library')
 const key='learning-compass.journal.v1'
 const seed={observations:[],questions:[{id:'q',date:'2026-12-03',title:'Synthetic retained question'}],explorations:[]}
 await page.evaluate(([key,seed])=>localStorage.setItem(key,JSON.stringify(seed)),[key,seed])
 await page.reload()
 await page.evaluate(key=>{
  sessionStorage.setItem('learning-compass.draft.v1.q','retain draft')
  const original=Storage.prototype.setItem
  Storage.prototype.setItem=function(k,v){if(this===localStorage&&k===key)throw new DOMException('Synthetic quota failure','QuotaExceededError');return original.call(this,k,v)}
 },key)
 await page.getByRole('button',{name:'Delete all journal records',exact:true}).click()
 await page.getByRole('button',{name:'Permanently delete journal records',exact:true}).click()
 await expect(page.getByRole('alert')).toContainText('Could not clear the journal')
 expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)).toEqual(seed)
 expect(await page.evaluate(()=>sessionStorage.getItem('learning-compass.draft.v1.q'))).toBe('retain draft')
})

for (const width of [390,1280]) test('LLC-61 private preview and no journal save at '+width,async({page})=>{
 await page.setViewportSize({width,height:850}); await page.goto('/#wonder');
 const q='How are human babies made?';
 await page.getByLabel('Private question').fill(q);
 await page.getByRole('button',{name:'Preview reviewed explanation'}).click();
 await expect(page.getByText('No released explanation is available yet.',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Revisit later'}).click();
 await expect(page.getByText('You can return to this question together later.')).toBeVisible();
 await page.getByLabel('What are we wondering?').fill(q);
 await page.getByRole('button',{name:'Save question'}).click();
 await expect(page.getByRole('alert')).toContainText('Sensitive details are not saved');
 expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).not.toContain(q);
 await page.reload(); await expect(page.getByLabel('Private question')).toHaveValue('');
 await page.getByLabel('Private question').fill('Someone touched me without consent');
 await expect(page.getByText(/Listen calmly/)).toBeVisible();
 await expect(page.getByText(/1098.*Special Juvenile Police Unit/)).toBeVisible();
 await expect(page.getByText(/This app does not submit a report/)).toBeVisible();
 await expect(page.getByRole('button',{name:'Revisit later'})).toHaveCount(0);
});

test('LLC-61 observation cannot persist recognized sensitive text',async({page})=>{
 await page.goto('/#observe'); const words='How are human babies made?';
 await page.getByLabel('What did we notice?').fill(words);
 await page.getByRole('button',{name:'Save observation'}).click();
 await expect(page.getByRole('alert')).toContainText('Sensitive details are not saved');
 expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).not.toContain(words);
});

for(const width of [390,1280]){
 test('contextual candidate fixture: dragonfly questions adapt without forcing a sequence at '+width,async({page})=>{
  test.skip(process.env.COMPASS_TEST_CONTEXTUAL !== '1','Requires isolated authored-candidate build')
  await page.setViewportSize({width,height:850})
  await page.goto('/#wonder')
  await page.getByLabel('What are we wondering?').fill('How does a dragonfly egg survive in summer?')
  await page.getByRole('button',{name:'Save question'}).click()
  await page.getByRole('link',{name:'Explore this question'}).click()
  await page.getByRole('button',{name:'Explore further'}).click()
  await page.getByRole('button',{name:'Inquiry questions',exact:true}).click()
  const region=page.getByRole('region',{name:'Contextual inquiry questions'})
  await expect(region.getByRole('listitem')).toHaveCount(3)
  const response=page.getByLabel('Your child’s words or what happened (optional)')
  await response.fill('Maybe the egg has many layers')
  await expect(region.getByRole('listitem').first()).toContainText('Evidence')
  await response.fill('I saw a train yesterday')
  await expect(region).toHaveCount(0)
  await response.fill('Please tell me')
  await expect(region).toHaveCount(0)
  await response.fill('I want to stop')
  await expect(region).toHaveCount(0)
  await response.fill('Can we put the egg near a flame?')
  await expect(region).toHaveCount(0)
  await expect(page.getByRole('alert').filter({hasText:'Keep everyone away from potential danger'})).toBeVisible()
  await response.fill('Maybe the egg has many layers')
  await expect(region).toBeVisible()
 })
}

for(const [wonder,expected] of [
 ['How can we compare hydrogen and helium atoms?','hydrogen atom'],
 ['How can we share five dosas equally?','same amount'],
 ['Why is taking turns fair?','each person']
]){
 test('contextual candidate fixture: guidance across domains: '+wonder,async({page})=>{
  test.skip(process.env.COMPASS_TEST_CONTEXTUAL !== '1','Requires isolated authored-candidate build')
  await page.goto('/#wonder')
  await page.getByLabel('What are we wondering?').fill(wonder)
  await page.getByRole('button',{name:'Save question'}).click()
  await page.getByRole('link',{name:'Explore this question'}).click()
  await page.getByRole('button',{name:'Explore further'}).click()
  await page.getByRole('button',{name:'Inquiry questions',exact:true}).click()
  const region=page.getByRole('region',{name:'Contextual inquiry questions'})
  await expect(region).toContainText(expected)
  await page.getByLabel('Your child’s words or what happened (optional)').fill('I am tired')
  await expect(region).toHaveCount(0)
 })
}

for(const width of [390,1280]){
 test('LLC-63 temporary encounter context and willingness at '+width,async({page})=>{
  await page.setViewportSize({width,height:850})
  await page.goto('/#observe')
  await page.getByLabel('What did we notice?').fill('The evening sky changed and the sunset moved.')
  await page.getByRole('button',{name:'Save observation'}).click()
  await page.getByRole('link',{name:'Explore this noticing'}).click()
  await page.getByRole('button',{name:'Explore further'}).click()
  await page.getByRole('button',{name:'Subject knowledge'}).click()
  await page.getByText('Tell us a little more (optional)',{exact:true}).click()
  const note='Synthetic transient observation LLC63'
  await page.getByLabel('What did your child say or do?').fill(note)
  await expect(page.getByLabel('What kind of support would they like?')).toHaveCount(0)
  await expect(page.getByText(/Earth’s rotation/)).toBeVisible()
  await page.getByRole('button',{name:'Keep for later',exact:true}).click()
  await expect(page.getByText(/Earth’s rotation/)).toHaveCount(0)
  await page.getByRole('button',{name:'Return to this wonder',exact:true}).click()
  await expect(page.getByText(/Earth’s rotation/)).toBeVisible()
  expect(await page.evaluate(n=>JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)]).includes(n),note)).toBe(false)
  await page.reload()
  expect(await page.evaluate(n=>JSON.stringify([Object.entries(localStorage),Object.entries(sessionStorage)]).includes(n),note)).toBe(false)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 })
}

for(const width of [390,1280]){
 test('signed toolkit visual representation renders at '+width,async({page})=>{
  test.skip(!process.env.COMPASS_TEST_TOOLKIT_DIST,'Requires isolated signed fixture')
  await page.setViewportSize({width,height:850})
  await page.goto('/#observe')
  await page.getByLabel('What did we notice?').fill('evening sky')
  await page.getByRole('button',{name:'Save observation'}).click()
  await page.getByRole('link',{name:'Explore this noticing'}).click()
  await page.getByRole('button',{name:'Explore further'}).click()
  await page.getByRole('button',{name:'Subject knowledge'}).click()
  await page.getByText('More ways to explore (optional)',{exact:true}).click()
  await page.locator('section').filter({has:page.getByRole('heading',{name:'See it another way',exact:true})}).locator('details summary').filter({hasText:/^Synthetic look$/}).click()
  const img=page.getByRole('img',{name:'Synthetic visual pixel'})
  await expect(img).toBeVisible()
  await expect.poll(()=>img.evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true)
  await expect(page.getByText('Synthetic visual description',{exact:true})).toBeVisible()
  await expect(page.getByText('Model limitation: Not educational content',{exact:true})).toBeVisible()
  await img.evaluate(el=>el.dispatchEvent(new Event('error')))
  await expect(img).toHaveCount(0)
  await expect(page.getByText('Synthetic visual description',{exact:true})).toBeVisible()
  await expect(page.getByText('Model limitation: Not educational content',{exact:true})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
 })
}

 test('unsigned default build does not expose draft contextual questions',async({page})=>{
  test.skip(Boolean(process.env.COMPASS_TEST_TOOLKIT_DIST)||process.env.COMPASS_TEST_CONTEXTUAL==='1','Default unsigned build only')
  await page.goto('/#wonder')
  await page.getByLabel('What are we wondering?').fill('How does a dragonfly egg survive in summer?')
  await page.getByRole('button',{name:'Save question'}).click()
  await page.getByRole('link',{name:'Explore this question'}).click()
  await page.getByRole('button',{name:'Explore further'}).click()
  await page.getByRole('button',{name:'Inquiry questions',exact:true}).click()
  await expect(page.getByRole('region',{name:'Contextual inquiry questions'})).toHaveCount(0)
 })

for (const width of [390,1280]) {
 test('LLC-88 four doorways preserve paths, focus and honest content gaps at '+width, async ({page}) => {
  await page.setViewportSize({width,height:850})
  await page.goto('/#today')
  const explore = page.getByRole('link',{name:'Explore the World',exact:true})
  await explore.focus()
  await page.keyboard.press('Enter')
  const main = page.getByRole('main')
  await expect(main.getByRole('heading',{name:'Explore the World',exact:true})).toBeFocused()
  for (const [label,count] of [['Everyday Life',12],['Knowledge Domains',12],['Interests',14],['Living Experiences',14]]) {
   await main.getByRole('link',{name:label,exact:true}).click()
   await expect(main.getByRole('heading',{name:label,exact:true})).toBeFocused()
   await expect(main.locator('.browse-branch, .browse-leaf')).toHaveCount(count)
   await expect(main.locator('.browse-branch[open]')).toHaveCount(0)
   await main.getByRole('link',{name:'Explore the World',exact:true}).click()
  }
  await main.getByRole('link',{name:'Interests',exact:true}).click()
  await main.getByRole('searchbox',{name:'Search interests'}).fill('music')
  await expect(main.getByRole('link',{name:'Music & Instruments',exact:true})).toBeVisible()
  await main.getByRole('searchbox',{name:'Search interests'}).fill('unmapped-xyz')
  await expect(main.getByRole('status')).toContainText('No matching topic')
  await main.getByRole('searchbox',{name:'Search interests'}).clear()
  await main.locator('summary').first().click()
  await main.locator('summary').nth(1).click()
  await expect(main.locator('.browse-branch[open]')).toHaveCount(2)
  await main.locator('.browse-branch[open]').first().getByRole('list').getByRole('link').first().click()
  await expect(main.getByText(/No reviewed material is available/)).toBeVisible()
  await page.goBack()
  await expect(main.getByRole('heading',{name:'Interests',exact:true})).toBeFocused()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
 })
}

for (const width of [390, 1280]) test('think about it together: start question, child reply, next move and trace at ' + width, async ({page}) => {
 await page.setViewportSize({width, height: 900})
 await page.goto('/#wonder')
 const panel = page.locator('.think-together')
 await expect(panel.getByRole('heading', {name: 'Think about it together'})).toBeVisible()
 await expect(panel.getByText('Founder review')).toHaveCount(0)
 await panel.getByLabel('Your child’s question').fill('Why do leaves change colour in autumn?')
 await panel.getByRole('button', {name: 'Find questions to ask'}).click()
 await expect(panel.getByText('Start with',{exact:true})).toBeVisible()
 await expect(panel.locator('.draft-label')).toHaveCount(0)
 await panel.getByLabel('What did your child say?').fill('She thinks the leaves get tired')
 await panel.getByRole('button', {name: 'What next?'}).click()
 await expect(panel.getByText('Next, you could ask',{exact:true})).toBeVisible()
 await expect(panel.getByRole('heading',{name:'Your child’s thinking so far'})).toBeVisible()
 await expect(panel.locator('.tt-trace').getByText('“She thinks the leaves get tired”')).toBeVisible()
 expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false)
 await page.reload()
 await expect(panel.getByRole('heading',{name:'Your child’s thinking so far'})).toHaveCount(0)
})
