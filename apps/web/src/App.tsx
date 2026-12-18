import { useLayoutEffect, useRef, useState } from 'react'
import './App.css'
import LessonSelectionPage from './features/practice/Lessons/LessonSelectionPage'
import PracticePage from './features/practice/PracticePage'
import type { Passage } from './features/practice/passage'

export default function App() {
	const [selectedPassageId, setSelectedPassageId] = useState<number | null>(null)
	const [selectedDifficulty, setSelectedDifficulty] = useState<Passage['difficulty'] | null>(null)
	const lessonsScrollY = useRef(0)

	function handleStartPractice(passageId: number) {
		lessonsScrollY.current = window.scrollY
		setSelectedPassageId(passageId)
	}

	useLayoutEffect(() => {
		window.scrollTo(0, selectedPassageId === null ? lessonsScrollY.current : 0)
	}, [selectedPassageId])

	return selectedPassageId !== null
		? (
			<PracticePage
				key={selectedPassageId}
				initialPassageId={selectedPassageId}
				onBack={() => setSelectedPassageId(null)}
			/>
		)
		: (
			<LessonSelectionPage
				selectedDifficulty={selectedDifficulty}
				onDifficultyChange={setSelectedDifficulty}
				onStartPractice={handleStartPractice}
			/>
		)
}
