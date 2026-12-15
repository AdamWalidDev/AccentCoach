import { useState } from "react";
import "./LessonSelectionPage.css";
import { passages } from "../passage";

type LessonSelectionPageProps = {
  onStartPractice: (passageId: number) => void;
};

export default function LessonSelectionPage({ onStartPractice }: LessonSelectionPageProps) {
  const [selectedFormat, setSelectedFormat] = useState<"passages" | "videos">("passages");
  const [selectedDifficulty, setSelectedDifficulty] = useState<"Beginner" | "Intermediate" | "Advanced" | null>(null);
  const filteredPassages = passages.filter(
    (passage) => selectedDifficulty === null || passage.difficulty === selectedDifficulty
  );

  return (
    <main className="lesson-selection">
      <h1>Lesson Selection</h1>
      <p>Welcome to the Lesson Selection page!</p>
      <button
        type="button"
        aria-pressed={selectedFormat === "passages"}
        onClick={() => setSelectedFormat("passages")}
      >
        Passages
      </button>
      <button
        type="button"
        aria-pressed={selectedFormat === "videos"}
        onClick={() => setSelectedFormat("videos")}
      >
        Video scenes
      </button>
      <div className="difficulty-filters" role="group" aria-label="Filter by difficulty">
        <button
          type="button"
          aria-pressed={selectedDifficulty === null}
          onClick={() => setSelectedDifficulty(null)}
        >
          All levels
        </button>
        <button
          type="button"
          aria-pressed={selectedDifficulty === "Beginner"}
          onClick={() => setSelectedDifficulty("Beginner")}
        >
          Beginner
        </button>
        <button
          type="button"
          aria-pressed={selectedDifficulty === "Intermediate"}
          onClick={() => setSelectedDifficulty("Intermediate")}
        >
          Intermediate
        </button>
        <button
          type="button"
          aria-pressed={selectedDifficulty === "Advanced"}
          onClick={() => setSelectedDifficulty("Advanced")}
        >
          Advanced
        </button>
      </div>
      {selectedFormat === "passages" && (
        <section className="passages">
          <h2>Passages</h2>
          {filteredPassages.map((passage) => (
            <article key={passage.id} className="lesson-card">
              <img
                className="lesson-card-image"
                src={`/images/${passage.image}`}
                alt=""
              />
              <h3>{passage.title}</h3>
              <p>Difficulty: {passage.difficulty}</p>
              <p>{passage.text}</p>
              <button
                type="button"
                className="practise-passage"
                aria-label={`Practise passage: ${passage.title}`}
                onClick={() => onStartPractice(passage.id)}
              >
                Practise passage
              </button>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
