import { useEffect } from "react"

export default function Waveform({ audioBlob }: { audioBlob: Blob }) {
    const bars = [5, 12, 24, 36, 18, 10, 28, 15, 6]

    useEffect(() => {
        const audioContext = new AudioContext()
        audioBlob.arrayBuffer()
            .then(buffer => audioContext.decodeAudioData(buffer))
            .then(audio => console.log(audio.getChannelData(0)))
            .catch(error => console.error("Could not decode audio data", error))

        return () => {
            void audioContext.close()
        }
    }, [audioBlob])

    return (
        <svg width="100%" height="40">
            {bars.map((height, index) => (
                <rect
                    key={index}
                    x={index * 10}
                    y={(40 - height) / 2}
                    width="4"
                    height={height}
                    fill="#f34708"
                    rx={2}
                />
            ))}
        </svg>
    )
}
