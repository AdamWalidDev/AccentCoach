import { useState } from "react"
import { passages } from "./passage"

export default function PracticePage() {
	const [passageIndex, setPassageIndex] = useState(0)
	
	
	return (
	
		<main>
			<h1>Accent Practice</h1>
			<p>{passages[passageIndex]}</p>
			<button onClick={() => setPassageIndex(i => (i + 1)% passages.length)}>
				Next passage
			</button>
		</main>
	)
}




