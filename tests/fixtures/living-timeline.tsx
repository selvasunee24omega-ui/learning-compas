import {createRoot} from 'react-dom/client'
import {LivingTimelinePreview} from '../../src/living-timeline-preview'
import {LivingTimelineView} from '../../src/living-timeline-view'
createRoot(document.getElementById('root')!).render(new URLSearchParams(location.search).has('empty')?<LivingTimelineView events={[]}/>:<LivingTimelinePreview/>)
