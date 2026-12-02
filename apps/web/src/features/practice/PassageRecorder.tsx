import { useEffect, useRef, useState } from "react"

export default function PassageRecorder() {
    const recorderRef = useRef<MediaRecorder | null>(null)
    const [isStartDisabled, setIsStartDisabled] = useState(false)
    const [audioUrl, setAudioUrl] = useState("")

    async function handleStartRecording() {
        setIsStartDisabled(true)
        let stream: MediaStream | null = null

        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            console.log("Microphone connected:", stream)
            const recorder = new MediaRecorder(stream)
            recorder.addEventListener("dataavailable", (event) => {
                if(event.data.size > 0) {
                    setAudioUrl(URL.createObjectURL(event.data))
                }
            })

            recorder.start()
            recorderRef.current = recorder
        } catch (error) {
            stream?.getTracks().forEach((track) => track.stop())
            setIsStartDisabled(false)
            console.error("Could not start recording:", error)
        }
        useEffect(() => {
            return () => {
                if(audioUrl) {
                    URL.revokeObjectURL(audioUrl)
                }
            }
        }, [audioUrl])
    }

    function handleStopRecording() {
        const recorder = recorderRef.current
        
        if (recorder) {
            if (recorder.state !== "inactive") {
                recorder.stop()
            }
            recorder.stream.getTracks().forEach((track) => track.stop())
            recorderRef.current = null
            setIsStartDisabled(false)
        }
    }

    return (
        <main>
            <h1>Passage Recorder</h1>
            <button onClick={handleStartRecording} disabled={isStartDisabled}>Start Recording</button>
            <button onClick={handleStopRecording}>Stop Recording</button>
            {audioUrl && <audio src={audioUrl} controls />}
        </main>
    )
}
