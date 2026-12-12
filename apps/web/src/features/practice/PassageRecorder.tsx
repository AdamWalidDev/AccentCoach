import { useEffect, useRef, useState } from "react"
import "./PracticePage.css"

export type RecorderStatus = "idle" | "starting" | "recording" | "uploading"
type Recording = { audio: Blob; passage: string }
type PassageRecorderProps = {
    passage: string
    status: RecorderStatus
    onStatusChange: (status: RecorderStatus) => void
}

export default function PassageRecorder({ passage, status, onStatusChange }: PassageRecorderProps) {
    const recorderRef = useRef<MediaRecorder | null>(null)
    const [audioUrl, setAudioUrl] = useState("")
    const [recording, setRecording] = useState<Recording | null>(null)
    const [message, setMessage] = useState("")

    const audioBlob = recording?.passage === passage ? recording.audio : null

    useEffect(() => {
        return () => {
            if (audioUrl) {
                URL.revokeObjectURL(audioUrl)
            }
        }
    }, [audioUrl])

    async function handleStartRecording() {
        onStatusChange("starting")
        setMessage("")
        let stream: MediaStream | null = null

        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            const recorder = new MediaRecorder(stream)
            recorder.addEventListener("dataavailable", (event) => {
                if (recorderRef.current === recorder && event.data.size > 0) {
                    setAudioUrl(URL.createObjectURL(event.data))
                    setRecording({ audio: event.data, passage })
                }
            })
            recorder.addEventListener("stop", () => {
                recorder.stream.getTracks().forEach((track) => track.stop())
                recorderRef.current = null
                onStatusChange("idle")
            })

            recorder.start()
            recorderRef.current = recorder
            setAudioUrl("")
            setRecording(null)
            onStatusChange("recording")
        } catch (error) {
            stream?.getTracks().forEach((track) => track.stop())
            onStatusChange("idle")
            setMessage("Could not start recording. Check your microphone permissions.")
            console.error("Could not start recording:", error)
        }
    }

    function handleStopRecording() {
        const recorder = recorderRef.current

        if (recorder && recorder.state !== "inactive") {
            recorder.stop()
        }
    }

    useEffect(() => {
        function handleBeforeUnload(event: BeforeUnloadEvent) {
            if (recorderRef.current) {
                event.preventDefault()
                event.returnValue = ""
            }
        }
        window.addEventListener("beforeunload", handleBeforeUnload)
        return () => {
            window.removeEventListener("beforeunload", handleBeforeUnload)
            recorderRef.current?.stream.getTracks().forEach((track) => track.stop())
            recorderRef.current = null
        }
    }, [])

    async function handleUpload() {
        if (!audioBlob || status !== "idle") return

        onStatusChange("uploading")
        setMessage("")

        try {
            const tokenResponse = await fetch("/antiforgery-token")
            if (!tokenResponse.ok) {
                throw new Error("Could not get upload token")
            }
            const { token } = await tokenResponse.json()

            const formData = new FormData()
            formData.append("audio", audioBlob, "recording")

            const response = await fetch("/recordings", {
                method: "POST",
                headers: { RequestVerificationToken: token },
                body: formData
            })

            if (!response.ok) {
                throw new Error(`Upload failed (HTTP ${response.status})`)
            }
            const result = await response.json()
            setMessage(result.message)
        } catch (error) {
            setMessage("Upload failed. Please try again.")
            console.error("Error uploading recording:", error)
        } finally {
            onStatusChange("idle")
        }
    }

    return (
        <section className="recorder-section">
            <h2>Passage Recorder</h2>
            <button onClick={handleStartRecording} disabled={status !== "idle"} className="start-recording">Start Recording</button>
            <button onClick={handleStopRecording} disabled={status !== "recording"} className="stop-recording">Stop Recording</button>
            {audioBlob && audioUrl && <audio src={audioUrl} controls />}
            <button onClick={handleUpload} disabled={!audioBlob || status !== "idle"}>
                {status === "uploading" ? "Uploading…" : "Upload Recording"}
            </button>
            <p role="status">{message}</p>
        </section>
    )
}
