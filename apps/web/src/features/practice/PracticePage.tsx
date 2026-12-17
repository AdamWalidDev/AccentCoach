import { useEffect, useState } from "react"
import { passages } from "./passage"
import PassageRecorder, { type RecorderStatus, type WordScore } from "./PassageRecorder"

type PracticePageProps = {
	initialPassageId: number
	onBack: () => void
}

const separators = /([\s.,!?;:]+)/g

function findFocusIndex(parts: string[], scores: WordScore[], focusWord?: WordScore) {
	if (!focusWord) return -1

	const normalize = (word: string) => word.toLowerCase().replace(separators, "")
	const target = normalize(focusWord.word)
	if (!target) return -1

	// Match the second "the" in the scores to the second "the" in the passage.
	const matches = scores.filter(score => normalize(score.word) === target)
	const occurrence = matches.indexOf(focusWord)
	const positions = parts.flatMap((part, i) => part.toLowerCase() === target ? [i] : [])
	return positions[occurrence] ?? -1
}

export default function PracticePage({ initialPassageId, onBack }: PracticePageProps) {
	const [status, setStatus] = useState<RecorderStatus>("idle")
	const [wordScores, setWordScores] = useState<WordScore[]>([])
	const [passageIndex, setPassageIndex] = useState(() =>
		Math.max(0, passages.findIndex(passage => passage.id === initialPassageId))
	)
	const passage = passages[passageIndex]
	const wordCount = passage.text.match(/\S+/g)?.length ?? 0
	const parts = passage.text.split(separators)
	const focusWord = wordScores.toSorted((a, b) => a.accuracy - b.accuracy)[0]
	const focusIndex = findFocusIndex(parts, wordScores, focusWord)

	useEffect(() => {
		if (import.meta.env.DEV && wordScores.length > 0) {
			console.table(wordScores)
			console.log("Focus word", focusWord)
		}
	}, [wordScores, focusWord])

	function handleNextPassage() {
		setWordScores([])
		setPassageIndex(i => (i + 1) % passages.length)
	}

	return (
		<main className="main-content">
			<button
				type="button"
				className="back-to-lessons"
				onClick={onBack}
				disabled={status !== "idle"}
			>
				<span aria-hidden="true">←</span> Back to lessons
			</button>
			<header
				className="lesson-banner"
				aria-live="polite"
				aria-atomic="true"
				style={{
					backgroundImage: `url(/images/${passage.image})`,
					backgroundSize: "contain",
					backgroundPosition: "right bottom",
					backgroundRepeat: "no-repeat",
				}}
			>
				<p className="lesson-label">DAILY PRACTICE</p>
				<h1>{passage.title}</h1>
				<p className="lesson-meta">
					{passage.difficulty} <span aria-hidden="true">•</span> {wordCount} {wordCount === 1 ? "word" : "words"}
				</p>
			</header>

			<section className="practice-card">
				<h2 className="practice-card-title">Reading passage</h2>
				<p className="practice-text">
					{parts.map((part, i) => (
						<span key={i} className={i === focusIndex ? "focus-word" : undefined}>
							{part}
						</span>
					))}
				</p>
				<PassageRecorder
					key={passageIndex}
					passage={passage.text}
					status={status}
					onStatusChange={setStatus}
					onWordScores={setWordScores}
				>
					<button
						className="next-passage"
						disabled={status !== "idle"}
						onClick={handleNextPassage}
					>
						Next passage <span aria-hidden="true">→</span>
					</button>
				</PassageRecorder>
			</section>
		</main>
	)
}
