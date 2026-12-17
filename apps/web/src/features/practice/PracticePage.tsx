import { useEffect, useState } from "react"
import { findFocusIndex, splitPassage } from "./focusWord"
import { passages } from "./passage"
import PassageRecorder, { type RecorderStatus, type WordScore } from "./PassageRecorder"

type PracticePageProps = {
	initialPassageId: number
	onBack: () => void
}

export default function PracticePage({ initialPassageId, onBack }: PracticePageProps) {
	const [status, setStatus] = useState<RecorderStatus>("idle")
	const [wordScores, setWordScores] = useState<WordScore[]>([])
	const [passageIndex, setPassageIndex] = useState(() =>
		Math.max(0, passages.findIndex(passage => passage.id === initialPassageId))
	)
	const passage = passages[passageIndex]
	const wordCount = passage.text.match(/\S+/g)?.length ?? 0
	const parts = splitPassage(passage.text)
	const focusWord = wordScores.toSorted((a, b) => a.accuracy - b.accuracy)[0]
	const weakestPhoneme = focusWord?.phonemes?.toSorted((a, b) => a.accuracy - b.accuracy)[0]
	const focusIndex = findFocusIndex(parts, wordScores, focusWord)

	useEffect(() => {
		if (import.meta.env.DEV && wordScores.length > 0) {
			console.table(wordScores)
			console.log("Focus word", focusWord)
			console.log("Weakest phoneme", weakestPhoneme)
		}
	}, [wordScores, focusWord, weakestPhoneme])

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

			{focusWord && focusIndex !== -1 && (
				<section className="focus-word-card" aria-labelledby="feedback-title">
					<h2 id="feedback-title">Coach feedback</h2>
					<p className="feedback-word">{parts[focusIndex]}</p>
					<p className="focus-word-accuracy">{Math.round(focusWord.accuracy)}% accuracy</p>
				</section>
			)}
		</main>
	)
}
