# Parent-initiated voice capture feasibility

**Decision.** Keep the microphone off for this pilot implementation. Preserve the one-tap choices and short typed note as complete alternatives.

Browser microphone capture is feasible over HTTPS and requires microphone permission. Browser permission is distinct from a parent’s consent to capture a particular note. Web Speech Recognition varies across browsers and may send audio to a remote recognition service. On-device recognition depends on browser and language support. Verify those claims on the supported device matrix before offering private dictation. Do not silently fall back to a remote recognizer.

| Option | Feasibility and privacy |
| --- | --- |
| Parent types or uses one tap | Available in the pilot with the local journal. |
| Browser-local recording | Feasible where the relevant APIs are supported. Audio alone introduces storage, replay, export, and deletion obligations. It does not provide transcription. |
| On-device transcription | Assess with synthetic adult recordings, including relevant English and Tamil accents, language packs, permission denial, and offline operation. |
| Remote transcription | A separate product and privacy decision involving provider processing, retention, and verified consent. |

For a future trial, require an explicit adult start control, a visible recording indicator, stop and cancel controls, interruption cleanup, and short bounded capture. The screen should ask the parent to narrate in their own voice and avoid recording other people. Stop the microphone on leaving. Keep audio in temporary memory for a transcript preview and discard it on cancellation, completion, or error. Allow editing and deletion before the parent explicitly saves text. Verify that audio and unsaved transcripts stay out of the journal, backup, logs, and network requests. Complete privacy review of child and bystander risk before family testing.

References: [MDN getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) and [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition).
