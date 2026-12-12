import { useState } from "react"
import { passages } from "./passage"
import PassageRecorder from "./PassageRecorder"

export default function PracticePage() {
	const [passageIndex, setPassageIndex] = useState(0)
	
	
	return (
	
		<main className="main-content">
			<h1>Accent Practice</h1>
			<p className="practice-text">{passages[passageIndex]}</p>
			<PassageRecorder passage={passages[passageIndex]} />
			<button onClick={() => setPassageIndex(i => (i + 1)% passages.length)}>
				Next passage
			</button>
		</main>
	)
}




