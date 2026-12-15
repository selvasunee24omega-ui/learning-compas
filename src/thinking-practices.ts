// Stable practice IDs for Living Thinking Practices v1.0. These describe invitations, never learners.
export const practices = {
  'LTP-01':'Notice Anew',
  'LTP-02':'Trace Your Thought',
  'LTP-03':'Find Your Wonder',
  'LTP-04':'Imagine Possibilities',
  'LTP-05':'Make Connections',
  'LTP-06':'Look Beneath',
  'LTP-07':'Try and Discover',
  'LTP-08':'Through Other Eyes',
  'LTP-09':'Revisit Your Understanding',
  'LTP-10':'Listen Within',
  'LTP-11':'Imagine, Make, Refine',
} as const
export type PracticeId = keyof typeof practices
export type ExperienceGuidance = {
  practice?:PracticeId
  before:string
  during:string
  after:string
  deeper?:string
  vocabulary?:readonly {word:string; meaning:string; example:string}[]
}
export const feedbackLabels = {
  still:'Still exploring', explored:'Explored', noticed:'Noticed something', wonder:'New wonder',
  created:'Created something', declined:'Not interested',
} as const
export type FeedbackStatus = keyof typeof feedbackLabels
export type ResourceFeedback = {
  resourceId:string
  status?:FeedbackStatus
  familyTitle?:string
}
