import {readFileSync} from 'node:fs'
import {stageToolkit} from '../.inquiry-test/toolkit-release.js'

for (const file of ['gic-001-resource-pack.json','gic-002-to-007-resource-pack.json','llc45-math-resource-pack.json']) {
  const snapshot = stageToolkit(JSON.parse(readFileSync(new URL('../content/staging/' + file,import.meta.url))))
  console.log(file + ' schema valid. Staged resources: ' + snapshot.pack.resources.length)
}
