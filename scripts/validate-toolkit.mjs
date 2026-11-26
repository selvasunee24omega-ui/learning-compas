import {readFileSync} from 'node:fs'
import {stageToolkit} from '../.inquiry-test/toolkit-release.js'

const snapshot = stageToolkit(JSON.parse(readFileSync(new URL('../content/staging/gic-001-resource-pack.json',import.meta.url))))
console.log('Toolkit schema valid. Staged resources: ' + snapshot.pack.resources.length)
