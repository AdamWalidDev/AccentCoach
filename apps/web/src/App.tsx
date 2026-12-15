import { useState } from 'react'
import './App.css'
import LessonSelectionPage from './features/practice/Lessons/LessonSelectionPage'
import PracticePage from './features/practice/PracticePage'

export default function App() {
	const [selectedPassageId, setSelectedPassageId] = useState<number | null>(null)

	return selectedPassageId !== null
		? (
			<PracticePage
				key={selectedPassageId}
				initialPassageId={selectedPassageId}
				onBack={() => setSelectedPassageId(null)}
			/>
		)
		: <LessonSelectionPage onStartPractice={setSelectedPassageId} />
}
