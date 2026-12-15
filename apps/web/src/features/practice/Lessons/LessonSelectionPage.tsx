import { useRef, useState } from "react";
import "./LessonSelectionPage.css";
import { passages, type Passage } from "../passage";

type LessonSelectionPageProps = {
  selectedDifficulty: Passage["difficulty"] | null;
  onDifficultyChange: (difficulty: Passage["difficulty"] | null) => void;
  onStartPractice: (passageId: number) => void;
};

export default function LessonSelectionPage({
  selectedDifficulty,
  onDifficultyChange,
  onStartPractice,
}: LessonSelectionPageProps) {
  const passagesTabRef = useRef<HTMLButtonElement>(null);
  const [selectedFormat, setSelectedFormat] = useState<"passages" | "videos">("passages");
  const filteredPassages = passages.filter(
    (passage) => selectedDifficulty === null || passage.difficulty === selectedDifficulty
  );
  const featuredPassage = filteredPassages[0];
  const remainingPassages = filteredPassages.slice(1);
  const featuredWordCount = featuredPassage?.text.match(/\S+/g)?.length ?? 0;

  return (
    <div className="lesson-selection-page">
      <header className="lesson-selection-header">
        <div className="lesson-brand">
          <svg
            className="lesson-brand-mark"
            width="32"
            height="32"
            viewBox="0 0 36 36"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M4 15v6M11 9v18M18 3v30M25 9v18M32 15v6" />
          </svg>
          <span>AccentCoach</span>
        </div>
        <img
          className="lesson-accent-indicator"
          src="/images/us-flag.svg"
          alt="American English"
          width="30"
          height="20"
        />
      </header>
      <main className="lesson-selection">
        <header className="lesson-intro">
          <p className="lesson-eyebrow">YOUR DAILY PRACTICE</p>
          <h1>Choose your lesson</h1>
          <p>A little practice, every day.</p>
        </header>
        <button
          ref={passagesTabRef}
          type="button"
          aria-pressed={selectedFormat === "passages"}
          onClick={() => setSelectedFormat("passages")}
        >
          <svg
            className="lesson-format-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M12 7v14M12 7C9 4.5 5.5 4 2 5v15c3.5-1 7-.5 10 1M12 7c3-2.5 6.5-3 10-2v15c-3.5-1-7-.5-10 1" />
          </svg>
          <span>Passages</span>
        </button>
        <button
          type="button"
          aria-pressed={selectedFormat === "videos"}
          onClick={() => setSelectedFormat("videos")}
        >
          <svg
            className="lesson-format-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <rect x="2" y="4" width="20" height="16" rx="4" />
            <path d="m10 8 6 4-6 4Z" fill="currentColor" stroke="none" />
          </svg>
          <span>Video scenes</span>
        </button>
        <div className="difficulty-filters" role="group" aria-label="Filter by difficulty">
          <button
            type="button"
            aria-pressed={selectedDifficulty === null}
            onClick={() => onDifficultyChange(null)}
          >
            All levels
          </button>
          <button
            type="button"
            aria-pressed={selectedDifficulty === "Beginner"}
            onClick={() => onDifficultyChange("Beginner")}
          >
            Beginner
          </button>
          <button
            type="button"
            aria-pressed={selectedDifficulty === "Intermediate"}
            onClick={() => onDifficultyChange("Intermediate")}
          >
            Intermediate
          </button>
          <button
            type="button"
            aria-pressed={selectedDifficulty === "Advanced"}
            onClick={() => onDifficultyChange("Advanced")}
          >
            Advanced
          </button>
        </div>
        {selectedFormat === "passages" && (
          <section className="passages">
            {featuredPassage && (
              <>
                <h2>Featured lesson</h2>
                <article className="lesson-card">
                  <img
                    className="lesson-card-image"
                    src={`/images/${featuredPassage.image}`}
                    alt=""
                  />
                  <h3>{featuredPassage.title}</h3>
                  <p>
                    {featuredPassage.difficulty} <span aria-hidden="true">·</span> {featuredWordCount} {featuredWordCount === 1 ? "word" : "words"}
                  </p>
                  <p className="lesson-preview">{featuredPassage.text}</p>
                  <button
                    type="button"
                    className="practise-passage"
                    aria-label={`Practise passage: ${featuredPassage.title}`}
                    onClick={() => onStartPractice(featuredPassage.id)}
                  >
                    Practise passage
                  </button>
                </article>
              </>
            )}
            {remainingPassages.length > 0 && (
              <section className="more-lessons" aria-labelledby="more-lessons-title">
                <h2 id="more-lessons-title">More lessons</h2>
                <ul className="more-lessons-list">
                  {remainingPassages.map((passage) => {
                    const wordCount = passage.text.match(/\S+/g)?.length ?? 0;

                    return (
                      <li key={passage.id}>
                        <button
                          type="button"
                          className="lesson-row"
                          aria-label={`Practise passage: ${passage.title}`}
                          onClick={() => onStartPractice(passage.id)}
                        >
                          <img
                            className="lesson-row-thumbnail"
                            src={`/images/${passage.image}`}
                            alt=""
                            width="80"
                            height="64"
                          />
                          <span className="lesson-row-copy">
                            <span className="lesson-row-title">{passage.title}</span>
                            <span className="lesson-row-meta">
                              {passage.difficulty} <span aria-hidden="true">·</span> {wordCount} {wordCount === 1 ? "word" : "words"}
                            </span>
                          </span>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            focusable="false"
                          >
                            <path d="m9 5 7 7-7 7" />
                          </svg>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </section>
        )}
        {selectedFormat === "videos" && (
          <section className="video-empty-state" aria-labelledby="video-empty-title">
            <h2 id="video-empty-title">No video lessons yet</h2>
            <p>Practise with a passage in the meantime.</p>
            <button
              type="button"
              className="browse-passages"
              onClick={() => {
                setSelectedFormat("passages");
                passagesTabRef.current?.focus();
              }}
            >
              Browse passages
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
