import { useState } from "react"
import { passages } from "./passage"
import PassageRecorder, { type RecorderStatus } from "./PassageRecorder"

export default function PracticePage() {
	const [status, setStatus] = useState<RecorderStatus>("idle")
	const [passageIndex, setPassageIndex] = useState(0)
	const passage = passages[passageIndex]

	return (
		<main className="main-content">
			<h1>Accent Practice</h1>
			<p className="practice-text">{passage.text}</p>
			<PassageRecorder passage={passage.text} status={status} onStatusChange={setStatus} />
			<button
				disabled={status !== "idle"}
				onClick={() => setPassageIndex(i => (i + 1) % passages.length)}
			>
				Next passage
			</button>
		</main>
	)
}
