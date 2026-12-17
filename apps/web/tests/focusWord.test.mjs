import assert from "node:assert/strict"
import { test } from "node:test"
import { findFocusIndex, splitPassage } from "../src/features/practice/focusWord.ts"

function highlight(passage, spoken, focusIndex) {
    const parts = splitPassage(passage)
    const scores = spoken.split(" ").map(word => ({ word }))
    const index = findFocusIndex(parts, scores, scores[focusIndex])
    if (index !== -1) parts[index] = "[" + parts[index] + "]"
    return parts.join("")
}

test("reading only the last sentence of A rainy day highlights the final 'the'", () => {
    const start = "It was a rainy day. The streets were wet and the sky was gray. "
    const end = "People hurried to find shelter from the rain."
    assert.equal(highlight(start + end, "people hurried to find shelter from the rain", 6),
        start + "People hurried to find shelter from [the] rain.")
})

test("uses words after the focus when the recording starts mid-passage", () => {
    assert.equal(highlight("The streets and the sky.", "the sky", 0), "The streets and [the] sky.")
})

test("uses words before the focus when the recording stops early", () => {
    assert.equal(highlight("The streets and the sky.", "streets and the", 2), "The streets and [the] sky.")
})

test("handles a skipped word and an extra spoken word near the focus", () => {
    const passage = "The road was busy. We took the train home."
    assert.equal(highlight(passage, "we uh took the home", 3), "The road was busy. We took [the] train home.")
})

test("keeps capitalization, spacing and punctuation when a word repeats", () => {
    assert.equal(highlight("Rain,  rain!", "rain rain", 1), "Rain,  [rain]!")
    assert.equal(highlight("Rain,  rain!", "rain rain", 0), "[Rain],  rain!")
})

test("leaves ambiguous or missing words unmarked", () => {
    const passage = "The streets and the sky."
    assert.equal(highlight(passage, "the", 0), passage)
    assert.equal(highlight(passage, "rain", 0), passage)
    assert.equal(findFocusIndex(splitPassage(passage), []), -1)
})
