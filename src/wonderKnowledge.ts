export type Knowledge = { id: string; simple: string; mechanism: string; evidence: string; unknown: string; source: string; next: string }
const particles: Knowledge = {
 id:'particle-structure', simple:'Protons and neutrons have smaller parts called quarks. An electron has no smaller parts that experiments have established.',
 mechanism:'A proton has two up and one down valence quarks; a neutron has one up and two down. Gluons mediate the strong interaction, and the interior also contains dynamic quark-antiquark contributions. Electrons and quarks are elementary in the Standard Model.',
 evidence:'Scientists scatter high-energy particles and study how they deflect and what emerges. This reveals structure without literally cutting particles open.',
 unknown:'No experimentally established substructure of electrons or quarks is known. That does not prove that no deeper structure could ever be discovered.',
 source:'https://home.cern/science/physics/standard-model',
 next:'If your child wants, use a closed box with a safe object inside to explore how indirect clues can reveal hidden things. The analogy is about evidence, not particle structure.'
}
const sun: Knowledge = {
 id:'solar-fusion', simple:'The Sun shines because energy is released deep inside it when hydrogen nuclei combine to form helium.',
 mechanism:'In the Sun, a chain of nuclear reactions converts hydrogen nuclei into helium. Some mass becomes energy; energy travels outward and eventually escapes as light and heat.',
 evidence:'Solar spectra, observations of solar neutrinos and measurements of the Sun support the fusion explanation.',
 unknown:'Scientists continue studying details of solar activity; the basic fusion mechanism is well established.',
 source:'https://science.nasa.gov/sun/',
 next:'If your child asks what hydrogen nuclei are made of, follow that question into atoms and particles.'
}
export function knowledgeFor(question: string): Knowledge | undefined {
 const q=question.toLowerCase();
 if (/\b(inside|made of|structure|cut|smaller|contain)\b/.test(q) && /\b(protons?|neutrons?|electrons?|quarks?|particles?)\b/.test(q)) return particles;
 if (/\bsun\b/.test(q) && /\b(shine|shines|energy|fusion|hot|heat|light)\b/.test(q)) return sun;
 return undefined;
}
