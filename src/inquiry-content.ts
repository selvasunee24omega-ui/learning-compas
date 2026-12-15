// Deeper inquiry content for the C03 For you and E01 Read & Discover pages, in the shape of the founder's
// prototype (15 Dec 2026). Every record here is DRAFT: it is shown only in the founder preview build, labelled,
// and never reaches families until reviewed. The dragonfly record transcribes the founder's ChatGPT prototype;
// sections the prototype showed only as headings were written by Claude for her review and say so.
export type ReadingItem = { title: string; by?: string; about: string; kind?: string; href?: string }
export type ReadingGroup = { title: string; intro?: string; items: ReadingItem[] }
export type DeepContent = {
  id: string
  status: 'draft'
  source: string
  match: RegExp
  label: string
  tags: string[]
  questions?: string[]
  essential: string
  inBrief?: string
  subtopics: { title: string; body: string; author: 'founder' | 'claude' }[]
  misconceptions: { idea: string; actually: string }[]
  beyond: { title: string; about: string }[]
  references: { name: string; about: string; href: string }[]
  reading: ReadingGroup[]
  readingNext?: string[]
  projects?: {
    title: string; question: string; disciplines: string[]; audience: string
    paths: { label: string; sub: string }[]; centre: { label: string; sub: string }
    observe: { title: string; sub: string; heading: string; questions: string[]; forParent: string }
    science: { title: string; sub: string; caption: string; activityTitle: string; activity: string; question: string }
    maths: { title: string; sub: string; question: string; activityTitle: string; activity: string; followUp: string }
    inventor: { title: string; sub: string; people: { name: string; years?: string; about: string }[]; todayTitle: string; today: string; problemTitle: string; problem: string }
    studio: { intro: string; prompt: string; options: string[] }
    reading: { title: string; by: string; about: string }[]
    inner: string[]
    closing: string
  }[]
  inner?: {
    title: string; summary: string
    invitations: { title: string; sub: string; questions: string[]; forParent: string }[]
    away: { title: string; text: string; note: string }
    communication: { text: string; example: string }
  }
  connections?: {
    hub: { label: string; sub: string }[]
    map: { top: string; left: [string, string][]; right: [string, string][]; bottom: [string, string]; caption: string }
    disciplines: { name: string; sub: string; concepts: string[]; doorway: string }[]
    projects: { title: string; question: string; disciplines: string }[]
  }
  discover?: { title: string; intro: string; stages: { name: string; image: string; alt: string; question: string; explanation: string; world: 'water' | 'edge' | 'air'; author: 'founder' | 'claude' }[] }
}

export const deepContent: readonly DeepContent[] = [{
  id: 'draft:dragonflies-water',
  status: 'draft',
  source: 'Founder prototype (ChatGPT), 15 Dec 2026; subtopic text drafted by Claude for founder review',
  match: /\bdragon ?fl(y|ies)\b/i,
  label: 'Dragonflies',
  tags: ['Life', 'Habitats', 'Interdependence'],
  questions: [
    'What do you notice about the places where dragonflies usually gather?',
    'What might the water provide that a dry place cannot?',
    'Have you ever seen a baby dragonfly? Where do you think it might live?',
    'How could we find out whether dragonflies need water throughout their lives?',
  ],
  inBrief: 'Dragonflies depend on freshwater for reproduction. Most lay their eggs in or near water. Their young, called nymphs, live underwater, feeding on other small animals before emerging as winged adults.',
  essential: 'Dragonflies live between two worlds — water and air. Although we usually notice them flying, they spend their immature lives underwater. Freshwater habitats are essential to the continuation of most dragonfly species.',
  subtopics: [
    { title: 'Reproduction and life cycle', author: 'claude', body: 'Eggs are laid in or near fresh water, on plants or directly into the water depending on the species. They hatch into nymphs that live underwater for months to several years, moulting many times. A grown nymph climbs a stem out of the water and the adult emerges from its last skin. There is no pupal stage.' },
    { title: 'How do they breathe underwater?', author: 'claude', body: 'Dragonfly nymphs breathe through gills inside the end of their abdomen. They draw water in and push it out; pushing it out hard also lets them dart forward, like a tiny jet.' },
    { title: 'How do they hunt?', author: 'claude', body: 'Nymphs shoot out a hinged lower lip, called a mask, to grab tadpoles, insect larvae and even small fish. Adults catch flying insects in the air, using huge eyes that see in almost every direction.' },
    { title: 'Why do adults return to water?', author: 'claude', body: 'Adults hunt away from water too, but they return to ponds, streams and paddy fields to find a mate and lay eggs, because their young can only grow in water.' },
    { title: 'Ecological significance', author: 'claude', body: 'Dragonflies eat many mosquitoes and other insects, and are food for birds, fish and frogs. Because nymphs need clean water, their presence is often used as a sign of a healthy wetland.' },
    { title: 'Evolution and adaptation', author: 'claude', body: 'Dragonfly relatives flew more than 300 million years ago, long before dinosaurs; some ancient ones had wings wider than a crow’s. Their four independently moving wings make them agile fliers.' },
    { title: 'Dragonflies in our surroundings', author: 'claude', body: 'In India, look near ponds, lakes, slow streams and paddy fields, especially after the monsoon. Their close relatives, damselflies, are slimmer and usually fold their wings along the body when resting.' },
  ],
  misconceptions: [
    { idea: 'Dragonflies only visit water to drink.', actually: 'Their dependence on water is primarily connected to reproduction and development.' },
    { idea: 'Baby dragonflies look like smaller adults.', actually: 'Their aquatic nymphs have a very different body form and way of living.' },
    { idea: 'All insects develop like butterflies.', actually: 'Dragonflies develop without a pupal stage.' },
  ],
  beyond: [
    { title: 'Freshwater ecosystems', about: 'How living things depend on water.' },
    { title: 'The science of flight', about: 'Wings, movement and aerodynamics.' },
    { title: 'Wetlands and conservation', about: 'Human actions and living habitats.' },
    { title: 'Insect diversity', about: 'Comparing different forms of life.' },
  ],
  references: [
    { name: 'British Dragonfly Society', about: 'Life cycles, biology and ecology', href: 'https://british-dragonflies.org.uk' },
    { name: 'Odonata of India', about: 'Indian species and biodiversity', href: 'https://www.indianodonata.org' },
  ],
  reading: [
    { title: 'Picture books & living books', intro: 'Encounter knowledge through beautiful storytelling.', items: [
      { title: 'Are You a Dragonfly?', by: 'Judy Allen · Tudor Humphries', about: 'An intimate introduction to the life of a dragonfly, inviting the child to imagine its underwater beginnings.', kind: 'Illustrated nonfiction · Read together' },
      { title: 'Over and Under the Pond', by: 'Kate Messner · Christopher Silas Neal', about: 'Discover the hidden world beneath a pond’s surface and its relationship with life above.', kind: 'Living nature book · Ecology' },
      { title: 'The Digger and the Dragonfly', by: 'Joseph Kuefler', about: 'A fictional encounter with nature that opens conversations about change, care and relationships.', kind: 'Fiction · Social and emotional connections' },
    ] },
    { title: 'Illustrated knowledge books', items: [
      { title: 'Nature Anatomy', by: 'Julia Rothman', about: 'Illustrated explorations of insects, natural forms and the living world.' },
      { title: 'The Book of Brilliant Bugs', by: 'Jess French', about: 'Compare insects, their adaptations, habitats and ecological roles.' },
    ] },
    { title: 'Free reading library', items: [
      { title: 'Pratham Books — StoryWeaver', about: 'Explore freely accessible illustrated stories about insects, ponds and nature.', href: 'https://storyweaver.org.in' },
      { title: 'Project Gutenberg', about: 'Explore public-domain nature literature and historical naturalist writings with a parent.', href: 'https://www.gutenberg.org' },
    ] },
    { title: 'Field guides & references', items: [
      { title: 'Dragonflies and Damselflies of Peninsular India', by: 'K. A. Subramanian', about: 'Connect your reading to species encountered in our own surroundings.' },
      { title: 'Odonata of India', about: 'Indian dragonfly and damselfly diversity, species photographs and observations.', href: 'https://www.indianodonata.org' },
      { title: 'British Dragonfly Society', about: 'Reference material on life cycles, biology and habitat conservation.', href: 'https://british-dragonflies.org.uk' },
    ] },
    { title: 'Poetry & literature', items: [
      { title: 'The dragon-fly passage in “The Two Voices”', by: 'Alfred, Lord Tennyson', about: 'A poetic encounter with the emergence of a dragonfly and the transformation of its body. Read aloud, notice the imagery and connect the poet’s observations to the insect’s actual life cycle.' },
    ] },
    { title: 'The living world today', items: [
      { title: 'From a dragonfly to a wetland', about: 'Explore freshwater habitat loss, wetland restoration, urban biodiversity and conservation close to home.', kind: 'Contemporary reading themes · Specific articles require editorial review' },
    ] },
  ],
  projects: [{
    title: 'Nature’s flying machines', question: 'What can a dragonfly teach us about flying?',
    disciplines: ['Biology', 'Physics', 'Mathematics', 'Engineering'], audience: 'Ages 6–9 · Flexible exploration · Parent and child',
    centre: { label: 'The wonder', sub: 'How do we fly?' },
    paths: [{ label: 'Biology', sub: 'Living structures' }, { label: 'Physics', sub: 'Forces & flight' }, { label: 'Engineering', sub: 'Design & invention' }, { label: 'Mathematics', sub: 'Shapes & patterns' }],
    observe: { title: 'Observe nature', sub: 'Biology · Structure and function', heading: 'Look at the living machine',
      questions: ['How many wings can you see? Where are they attached? What do you notice about its eyes?', 'Why might a dragonfly need to see in many directions while flying?'],
      forParent: 'Dragonflies have two pairs of wings that can move with considerable independence. Their large compound eyes and agile flight help them locate and capture prey.' },
    science: { title: 'Discover the science of flight', sub: 'Physics · Forces and movement', caption: 'A simplified model of forces acting on a flying object. Flapping insect flight is more complex.',
      activityTitle: 'Feel the invisible air', activity: 'Move a flat piece of paper through the air. Turn it sideways and move it again. Does it feel different?', question: 'What might happen when a wing changes its angle?' },
    maths: { title: 'Find mathematics in nature', sub: 'Geometry · Symmetry · Measurement', question: 'Can you find triangles, quadrilaterals or other shapes between the wing veins? Are all the shapes identical?',
      activityTitle: 'Create a symmetrical dragonfly', activity: 'Fold a sheet of paper in half. Draw half a dragonfly, cut it out with adult supervision and unfold it. Compare the two sides.', followUp: 'Are real dragonflies perfectly symmetrical, or can we find small differences?' },
    inventor: { title: 'Think like an inventor', sub: 'Engineering · History · Human imagination',
      people: [{ name: 'Leonardo da Vinci', years: '1452–1519', about: 'He studied birds and imagined machines with moving wings. His notebooks reveal a connection between observation and invention.' },
        { name: 'The Wright brothers', about: 'They studied flight, tested wing designs and worked on the problem of controlling a flying machine.' }],
      todayTitle: 'Nature-inspired engineering today', today: 'Engineers continue to study insects to develop small, manoeuvrable flying robots.',
      problemTitle: 'Imagine the inventor’s problem', problem: 'Before flying machines existed, what could people observe in nature? What problems would they have to solve? What could they learn from failure?' },
    studio: { intro: 'Imagine, design, create and discover.', prompt: 'What would you like to create?', options: ['A paper glider', 'A paper helicopter', 'A dragonfly-inspired model', 'An imaginary flying machine'] },
    reading: [
      { title: 'What Do You Do With an Idea?', by: 'Kobi Yamada', about: 'Nurturing imagination and the courage to explore an idea.' },
      { title: 'The Glorious Flight', by: 'Alice and Martin Provensen · Caldecott Medal', about: 'A historical picture book about experimentation, perseverance and aviation.' },
      { title: 'Neo Leo', by: 'Gene Barretta', about: 'Connect Leonardo’s imaginative designs with modern inventions.' },
    ],
    inner: ['What happens within us when something we create does not work as we imagined?', 'Can an unexpected result help us discover something new?', 'How might our inventions help people while respecting the natural world?'],
    closing: 'An exploration need not have a predetermined destination.',
  }],
  inner: {
    title: 'A small life, a larger world',
    summary: 'A dragonfly’s life is woven into the water, the air, the plants and the creatures around it. What might we discover by looking a little more closely?',
    invitations: [
      { title: 'A moment of noticing', sub: 'Being present', questions: ['Can we watch the dragonfly quietly for a little while?', 'What do you begin to notice when you are still?'], forParent: 'There is no need to fill the silence with explanations. Simply share the experience.' },
      { title: 'Discovering ourselves', sub: 'Inquiry into oneself', questions: ['What did you feel when you saw the dragonfly?', 'What happens within you when you discover something unexpected?'], forParent: 'Welcome whatever the child expresses, including uncertainty or silence.' },
      { title: 'Looking at our thinking', sub: 'Inquiry into thinking', questions: ['Before we explored, what did you imagine a baby dragonfly looked like?', 'Has anything changed in the way you understand it?', 'How did you come to understand something you did not know before?'], forParent: 'Allow the child to recognise how their understanding evolves, without judging their earlier ideas.' },
      { title: 'Seeing another perspective', sub: 'Understanding relationships', questions: ['What might a pond mean to a dragonfly, a frog and a person?', 'Can the same place be important to different living beings in different ways?'], forParent: 'Explore different needs without assuming that animals experience the world exactly as humans do.' },
      { title: 'Living with compassion', sub: 'Care and coexistence', questions: ['What could we do if we found a dragonfly resting nearby?', 'How can we observe a living creature without disturbing it?'], forParent: 'Invite sensitivity towards life without imposing a prescribed emotional response.' },
      { title: 'Living & serving', sub: 'From understanding to action', questions: ['What happens to the creatures that depend on a pond when it becomes polluted?', 'Is there something we would like to do to care for the living world around us?'], forParent: 'Any action should emerge from genuine interest, not obligation. Even careful observation can be meaningful.' },
    ],
    away: { title: 'An invitation away from the screen', text: 'Spend a little time together near a pond or garden. Notice the movement, sounds, colours and stillness around you.', note: 'Nothing needs to be recorded. Nothing needs to be achieved.' },
    communication: { text: 'If your child feels afraid of the dragonfly, there is no need to persuade them to like it.', example: '“I noticed you moved away when it came closer. Would you like to watch it from here?”' },
  },
  connections: {
    hub: [{ label: 'Biology', sub: 'Life cycles' }, { label: 'Physics', sub: 'Flight' }, { label: 'Mathematics', sub: 'Patterns' }, { label: 'Ecology', sub: 'Habitats' }, { label: 'Geography', sub: 'Wetlands' }, { label: 'Engineering', sub: 'Biomimicry' }],
    map: { top: 'Dragonfly', left: [['Aquatic life', 'Nymph'], ['Respiration', 'Dissolved oxygen']], right: [['Life in air', 'Adult'], ['Flight', 'Forces & wings']], bottom: ['Adaptation', 'Structure & function'], caption: 'A conceptual pathway from life cycles to adaptation' },
    disciplines: [
      { name: 'Biology', sub: 'Life, structure and transformation', concepts: ['Life cycles', 'Metamorphosis', 'Respiration', 'Adaptation'], doorway: 'How can the same animal live underwater at one stage and fly through the air at another?' },
      { name: 'Physics', sub: 'Movement, light and forces', concepts: ['Aerodynamics', 'Lift', 'Motion', 'Light', 'Structural colour'], doorway: 'How does a dragonfly change direction so quickly while flying?' },
      { name: 'Mathematics', sub: 'Patterns, measurement and relationships', concepts: ['Symmetry', 'Geometry', 'Measurement', 'Estimation', 'Data'], doorway: 'What patterns can you find in the dragonfly’s wings?' },
      { name: 'Chemistry', sub: 'The invisible world within water', concepts: ['Dissolved oxygen', 'Water quality', 'Pigments', 'Materials'], doorway: 'How can oxygen be present in water when we cannot see it?' },
      { name: 'Ecology', sub: 'The interconnected living world', concepts: ['Food webs', 'Habitats', 'Biodiversity', 'Interdependence'], doorway: 'What might change in a pond if all its dragonflies disappeared?' },
      { name: 'Geography', sub: 'Life across landscapes', concepts: ['Wetlands', 'Climate', 'Monsoons', 'Distribution', 'Migration'], doorway: 'Would we find the same kinds of dragonflies in every part of the world?' },
      { name: 'History & deep time', sub: 'Life across millions of years', concepts: ['Fossils', 'Geological time', 'Ancient ecosystems'], doorway: 'What could fossils tell us about insects that lived before dinosaurs?' },
      { name: 'Engineering & technology', sub: 'Learning from nature’s designs', concepts: ['Biomimicry', 'Flight control', 'Sensors', 'Lightweight structures'], doorway: 'What could an engineer learn by studying the dragonfly’s wings?' },
      { name: 'Language & literature', sub: 'Giving words to our discoveries', concepts: ['Description', 'Poetry', 'Metaphor', 'Narration'], doorway: 'How would you describe a dragonfly’s flight to someone who has never seen one?' },
      { name: 'Art & aesthetics', sub: 'Seeing form, colour and beauty', concepts: ['Natural history illustration', 'Colour', 'Pattern', 'Composition'], doorway: 'How could we capture the transparency of its wings in a painting?' },
      { name: 'Society & environment', sub: 'Human choices and their consequences', concepts: ['Urbanisation', 'Conservation', 'Pollution', 'Land use'], doorway: 'When a city grows around a pond, what needs should we consider?' },
    ],
    projects: [
      { title: 'Nature’s flying machines', question: 'How does the design of a living creature inspire human invention?', disciplines: 'Biology · Physics · Mathematics · Engineering' },
      { title: 'A pond is more than water', question: 'What makes a pond a home, and what happens when that home changes?', disciplines: 'Ecology · Chemistry · Geography · Ethics' },
      { title: 'The travelling dragonfly', question: 'Discover how some dragonflies undertake remarkable long-distance migrations.', disciplines: 'Geography · Biology · Meteorology · Mathematics' },
    ],
  },
  discover: { title: 'A life between two worlds', intro: 'Look closely. What story do these pictures tell?', stages: [
    { name: 'Egg', image: 'stage-egg.jpg', alt: 'Watercolour of small round eggs along an underwater plant', world: 'water', author: 'founder',
      question: 'What do you notice about where the eggs are placed? What might happen when they hatch?',
      explanation: 'Female dragonflies lay eggs in water, on aquatic plants or in other suitable moist places, depending on the species.' },
    { name: 'Aquatic nymph', image: 'stage-nymph.jpg', alt: 'Watercolour of a dragonfly nymph on a sandy pond bed', world: 'water', author: 'claude',
      question: 'How is this creature different from a flying dragonfly? What might help it live underwater?',
      explanation: 'The nymph lives underwater for months or even years. It breathes through gills inside its body, hunts with a hinged lower lip, and moults many times as it grows.' },
    { name: 'Emergence', image: 'stage-emergence.jpg', alt: 'Watercolour of a new dragonfly climbing a reed beside its empty skin', world: 'edge', author: 'claude',
      question: 'Why do you think the nymph climbs out of the water? What is left behind on the stem?',
      explanation: 'A fully grown nymph climbs a stem out of the water. Its skin splits, the adult pulls itself out and pumps up its wings. The empty skin often stays on the stem.' },
    { name: 'Adult dragonfly', image: 'stage-adult.jpg', alt: 'Watercolour of an adult dragonfly resting on a stem', world: 'air', author: 'claude',
      question: 'Where might this dragonfly go next? Why might it come back to the water?',
      explanation: 'The adult hunts flying insects in the air. It returns to water to find a mate and lay eggs, and the cycle begins again.' },
  ] },
  readingNext: ['The secret lives of insects', 'Ponds, lakes and wetlands', 'The evolution of flight', 'Nature through an artist’s eyes', 'Caring for our living world'],
}]

export const findDeepContent = (words: string) => deepContent.find(item => item.match.test(words))
