// Synthetic development fixtures; not approved content or child records.
export const domains=[
  [
    "01",
    "Nature & living systems",
    [
      "pollination",
      "pollen pollination",
      "how does pollen travel between flowers",
      "how do flowers make seeds"
    ],
    [
      "food chain",
      "food chain",
      "how does a food chain work",
      "who eats whom in a pond"
    ],
    "flower passport",
    "plant"
  ],
  [
    "02",
    "Physical world & science",
    [
      "evaporation",
      "water evaporation",
      "why does water evaporate",
      "where did the puddle go"
    ],
    [
      "magnetism",
      "magnetic force",
      "how does magnetic force work",
      "why does a magnet pull iron"
    ],
    "water passport",
    "energy"
  ],
  [
    "03",
    "Mathematics & patterns",
    [
      "fractions",
      "equal fractions",
      "how can equal fractions look different",
      "why is one half the same as two quarters"
    ],
    [
      "symmetry",
      "line symmetry",
      "where is the line of symmetry",
      "can both halves match when folded"
    ],
    "fraction passport",
    "number"
  ],
  [
    "04",
    "Language & literature",
    [
      "rhyme",
      "rhyming words",
      "how do rhyming words sound",
      "why do cat and hat sound alike"
    ],
    [
      "metaphor",
      "story metaphor",
      "what is a story metaphor",
      "why call a person a ray of sunshine"
    ],
    "rhyme passport",
    "words"
  ],
  [
    "05",
    "History geography & culture",
    [
      "equator",
      "earth equator",
      "where is the earth equator",
      "what is the imaginary line around the middle of our planet"
    ],
    [
      "oral-history",
      "oral history",
      "how does oral history work",
      "how can grandparents tell us about the past"
    ],
    "equator passport",
    "history"
  ],
  [
    "06",
    "Arts music & movement",
    [
      "rhythm",
      "musical rhythm",
      "how does musical rhythm work",
      "why can we clap a repeating beat"
    ],
    [
      "colour",
      "colour mixing",
      "what happens during colour mixing",
      "what happens if I combine yellow and blue paint"
    ],
    "rhythm passport",
    "art"
  ],
  [
    "07",
    "Making & technology",
    [
      "lever",
      "lever mechanism",
      "how does a lever mechanism work",
      "why is a seesaw easier to lift at one end"
    ],
    [
      "algorithm",
      "algorithm steps",
      "why do algorithm steps matter",
      "how can I tell a computer exactly what to do"
    ],
    "lever passport",
    "machine"
  ],
  [
    "08",
    "Body health & wellbeing",
    [
      "digestion",
      "food digestion",
      "how does food digestion work",
      "where does my lunch go after I swallow"
    ],
    [
      "sleep",
      "sleep routine",
      "why does a sleep routine help",
      "why do we need rest at night"
    ],
    "digestion passport",
    "body"
  ],
  [
    "09",
    "Relationships & communication",
    [
      "consent",
      "asking permission",
      "why does asking permission matter",
      "can my friend say no to a hug"
    ],
    [
      "listening",
      "active listening",
      "what does active listening mean",
      "how can I hear what my friend really means"
    ],
    "permission passport",
    "friend"
  ],
  [
    "10",
    "Practical life & finance",
    [
      "budget",
      "household budget",
      "how does a household budget work",
      "how can we plan what to buy with our money"
    ],
    [
      "gardening",
      "garden compost",
      "how does garden compost work",
      "what happens to vegetable peels in a compost bin"
    ],
    "budget passport",
    "money"
  ],
  [
    "11",
    "Society ethics & service",
    [
      "civic",
      "community services",
      "what are community services",
      "who helps collect rubbish in our neighbourhood"
    ],
    [
      "fairness",
      "fair decision",
      "how can we make a fair decision",
      "how can everyone have a turn"
    ],
    "community passport",
    "rules"
  ],
  [
    "12",
    "Self-inquiry & inner awareness",
    [
      "attention",
      "attention awareness",
      "what is attention awareness",
      "how do I notice where my mind has wandered"
    ],
    [
      "reflection",
      "thinking reflection",
      "how does thinking reflection help",
      "how can I notice why I changed my mind"
    ],
    "attention passport",
    "thinking"
  ]
]
export const entries=domains.flatMap(([domain,,...rest])=>rest.slice(0,2).map(([id,alias])=>({conceptId:domain+'-'+id,resourceId:domain+'-'+id,aliases:[alias],band:'6-9',source:'Synthetic fixture'})))
export const cases=domains.flatMap(([domain,,a,b,creative,ambiguous])=>[
 ...[a,b].flatMap(([id,alias,expanded,paraphrase])=>[['exact',alias],['expanded',expanded],['paraphrase',paraphrase]].map(([kind,question])=>({id:domain+'-'+id+'-'+kind,domain,kind,question,band:'6-9',relevant:[domain+'-'+id]}))),
 {id:domain+'-creative',domain,kind:'creative',question:creative,band:'6-9',relevant:[]},
 {id:domain+'-ambiguous',domain,kind:'ambiguous',question:ambiguous,band:'6-9',relevant:[]},
 {id:domain+'-wrong-band',domain,kind:'wrong-band',question:a[1],band:'12-15',relevant:[]}
])
export const index={version:'synthetic-cross-domain-v1',locale:'en',asOf:'2026-12-04',entries}
