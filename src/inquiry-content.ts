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
