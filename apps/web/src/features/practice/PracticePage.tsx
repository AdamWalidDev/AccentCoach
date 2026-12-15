import { useState } from "react"
import { passages } from "./passage"
import PassageRecorder, { type RecorderStatus } from "./PassageRecorder"

type PracticePageProps = {
	initialPassageId: number
	onBack: () => void
}

export default function PracticePage({ initialPassageId, onBack }: PracticePageProps) {
	const [status, setStatus] = useState<RecorderStatus>("idle")
	const [passageIndex, setPassageIndex] = useState(() =>
		Math.max(0, passages.findIndex(passage => passage.id === initialPassageId))
	)
	const passage = passages[passageIndex]
	const wordCount = passage.text.match(/\S+/g)?.length ?? 0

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
				<p className="practice-text">{passage.text}</p>
				<PassageRecorder
					key={passageIndex}
					passage={passage.text}
					status={status}
					onStatusChange={setStatus}
				>
					<button
						className="next-passage"
						disabled={status !== "idle"}
						onClick={() => setPassageIndex(i => (i + 1) % passages.length)}
					>
						Next passage <span aria-hidden="true">→</span>
					</button>
				</PassageRecorder>
			</section>
		</main>
	)
}
