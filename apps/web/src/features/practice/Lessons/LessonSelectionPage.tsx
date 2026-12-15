import { useState } from "react";
import "./LessonSelectionPage.css";
import { passages } from "../passage";

export default function LessonSelectionPage() {
  const [selectedFormat, setSelectedFormat] = useState<"passages" | "videos">("passages");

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
      {selectedFormat === "passages" && (
        <section className="passages">
          <h2>Passages</h2>
          <article className="lesson-card">
            <img
              className="lesson-card-image"
              src={`/images/${passages[0].image}`}
              alt=""
            />
            <h3>{passages[0].title}</h3>
            <p>Difficulty: {passages[0].difficulty}</p>
            <p>{passages[0].text}</p>
          </article>
        </section>
      )}
    </main>
  );
}
