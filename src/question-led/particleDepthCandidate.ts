import type { Representation } from './conceptualDepth'
const source='https://home.cern/science/physics/standard-model'
export const particleDepthCandidate: Representation[] = [
 {depth:'experiential',text:'An adult can place a safe object in an opaque box. Infer its shape from gentle movement and sound. This models indirect evidence, not the actual structure of a particle.',source,status:'draft'},
 {depth:'descriptive',text:'Protons and neutrons contain quarks. Electrons have no experimentally established internal components.',source,status:'draft'},
 {depth:'relational',text:'Atoms contain electrons and nuclei. Nuclei contain protons and usually neutrons. Protons and neutrons contain quarks and gluons.',source,status:'draft'},
 {depth:'mechanistic',text:'The strong interaction binds quarks into nucleons. Gluons mediate this interaction; the interior is dynamic, not three stationary balls.',source,status:'draft',bridges:['A force or interaction can change how matter behaves.']},
 {depth:'formal',text:'In units of elementary charge, up quarks have charge +2/3 and down quarks -1/3. Two up and one down give proton charge +1; one up and two down give neutron charge 0.',source,status:'draft',bridges:['Fractions can be added to represent a total charge.']},
 {depth:'foundational',text:'The Standard Model describes quarks and electrons as elementary quantum fields with particle excitations. No established substructure is known; this is not proof that future discoveries are impossible.',source,status:'draft',bridges:['A scientific model describes observations and can be revised with new evidence.']}
]
