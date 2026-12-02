import type { Release } from './knowledgeGraph'
export const registryIds = new Set(['SCI-ES-016','SCI-EN-001','SCI-MT-010','SCI-MT-003','SCI-SI-015','SCI-SI-013'])
const nasa='https://science.nasa.gov/sun/'
const cern='https://home.cern/science/physics/standard-model'
export const sunCandidate: Release = {version:'sun-candidate-1',nodes:[
 {id:'SCI-ES-016',aliases:['Why does the Sun shine?'],record:{domain:'02',question:'Why does the Sun give light?',answer:'The Sun releases energy through nuclear fusion.',mechanism:'Hydrogen nuclei combine through a chain of reactions to form helium; energy travels outward.',evidence:'Solar neutrino measurements and solar observations support fusion.',uncertainty:'Details of solar activity remain under study.',source:nasa,status:'draft'}},
 {id:'SCI-EN-001',aliases:['How does energy leave the Sun?'],record:{domain:'02',question:'How does solar energy reach Earth?',answer:'Light carries energy through space.',mechanism:'Electromagnetic radiation travels through vacuum.',evidence:'Light and other radiation from the Sun are measured by instruments.',uncertainty:'This explanation does not describe every energy transport process inside the Sun.',source:nasa,status:'draft'}},
 {id:'SCI-MT-010',aliases:['What are atoms made of?'],record:{domain:'02',question:'What is inside an atom?',answer:'Atoms have electrons and a nucleus containing protons and usually neutrons.',mechanism:'Electromagnetic attraction binds electrons to the nucleus; nuclear interactions bind nucleons.',evidence:'Scattering and spectroscopy reveal atomic structure.',uncertainty:'Simple diagrams are models, not literal pictures.',source:cern,status:'draft'}},
 {id:'SCI-SI-015',aliases:['How do scientists know what is inside a proton?'],record:{domain:'02',question:'How can we study tiny particles?',answer:'Scientists infer structure from measured interactions.',mechanism:'High-energy scattering reveals patterns sensitive to internal structure.',evidence:'Scattering measurements can distinguish competing models.',uncertainty:'Measurements have limits and do not prove that no deeper structure exists.',source:cern,status:'draft'}}
],edges:[
 {from:'SCI-ES-016',to:'SCI-EN-001',relation:'related',status:'draft',source:nasa},
 {from:'SCI-ES-016',to:'SCI-MT-010',relation:'foundation',status:'draft',source:nasa},
 {from:'SCI-MT-010',to:'SCI-SI-015',relation:'related',status:'draft',source:cern}
]}
// Fusion, quark structure and fundamental interactions need ownership/depth reconciliation.
// Registry extraction is not release authorization; this candidate is never loaded by runtimeGraph.
