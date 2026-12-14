import { useEffect, useRef } from "react"
import { idleBarHeights, startMicrophoneWaveform } from "./microphoneWaveform"

export default function IdleWaveform({ stream }: { stream: MediaStream | null }) {
    const svgRef = useRef<SVGSVGElement>(null)

    useEffect(() => {
        const svg = svgRef.current
        if (!svg || !stream) return

        const bars = svg.querySelectorAll("rect")
        function paint(heights: readonly number[]) {
            bars.forEach((bar, index) => {
                bar.setAttribute("height", String(heights[index]))
                bar.setAttribute("y", String((96 - heights[index]) / 2))
            })
        }

        const stop = startMicrophoneWaveform(stream, paint)
        return () => {
            stop()
            paint(idleBarHeights)
        }
    }, [stream])

    return (
        <div className="idle-waveform">
            <svg ref={svgRef} viewBox="0 0 300 96" aria-hidden="true" focusable="false">
                {idleBarHeights.map((height, index) => (
                    <rect
                        key={index}
                        x={index * 20 + 5}
                        y={(96 - height) / 2}
                        width="10"
                        height={height}
                        rx="5"
                        fill="currentColor"
                        fillOpacity={height / 80}
                    />
                ))}
            </svg>
        </div>
    )
}
