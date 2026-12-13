import { useEffect, useState } from "react"

export default function Waveform({ audioBlob, progress }: { audioBlob: Blob; progress: number }) {
    const [bars, setBars] = useState<number[]>([])

    useEffect(() => {
        const audioContext = new AudioContext()
        let active = true

        audioBlob.arrayBuffer()
            .then(buffer => active ? audioContext.decodeAudioData(buffer) : null)
            .then(audio => {
                if (!active || !audio) return

                const samples = audio.getChannelData(0)
                const barCount = 60
                const blockSize = Math.floor(samples.length / barCount)
                const newBars: number[] = []

                for (let i = 0; i < barCount; i++) {
                    let sum = 0
                    for (let j = 0; j < blockSize; j++) {
                        sum += Math.abs(samples[i * blockSize + j])
                    }
                    newBars.push(blockSize > 0 ? sum / blockSize : 0)
                }

                const max = Math.max(...newBars, 0.0001)
                // Scale each bar to a height between 2 and 36 pixels.
                setBars(newBars.map(value => 2 + (value / max) * 34))
            })
            .catch(error => {
                if (active) console.error("Could not decode audio data", error)
            })

        return () => {
            active = false
            void audioContext.close()
        }
    }, [audioBlob])

    return (
        <svg width="100%" height="40" viewBox="0 0 600 40" preserveAspectRatio="none">
            {bars.map((height, index) => (
                <rect
                    key={index}
                    x={index * 10}
                    y={(40 - height) / 2}
                    width="4"
                    height={height}
                    fill={index < progress * bars.length ? "#f34708" : "#c8c8d0"}
                    rx={2}
                />
            ))}
        </svg>
    )
}
