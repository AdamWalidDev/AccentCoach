import { useEffect, useRef, useState } from "react"
import "./PracticePage.css"

type RecorderStatus = "idle" | "starting" | "recording" | "uploading"

export default function PassageRecorder() {
    const recorderRef = useRef<MediaRecorder | null>(null)
    const [status, setStatus] = useState<RecorderStatus>("idle")
    const [audioUrl, setAudioUrl] = useState("")
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
    const [message, setMessage] = useState("")

    useEffect(() => {
        return () => {
            if (audioUrl) {
                URL.revokeObjectURL(audioUrl)
            }
        }
    }, [audioUrl])

    async function handleStartRecording() {
        setStatus("starting")
        setMessage("")
        let stream: MediaStream | null = null

        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            const recorder = new MediaRecorder(stream)
            recorder.addEventListener("dataavailable", (event) => {
                if (recorderRef.current === recorder && event.data.size > 0) {
                    setAudioUrl(URL.createObjectURL(event.data))
                    setAudioBlob(event.data)
                }
            })
            recorder.addEventListener("stop", () => {
                recorder.stream.getTracks().forEach((track) => track.stop())
                recorderRef.current = null
                setStatus("idle")
            })

            recorder.start()
            recorderRef.current = recorder
            setAudioUrl("")
            setAudioBlob(null)
            setStatus("recording")
        } catch (error) {
            stream?.getTracks().forEach((track) => track.stop())
            setStatus("idle")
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

        setStatus("uploading")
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
            setStatus("idle")
        }
    }

    return (
        <section className="recorder-section">
            <h2>Passage Recorder</h2>
            <button onClick={handleStartRecording} disabled={status !== "idle"} className="start-recording">Start Recording</button>
            <button onClick={handleStopRecording} disabled={status !== "recording"} className="stop-recording">Stop Recording</button>
            {audioUrl && <audio src={audioUrl} controls />}
            <button onClick={handleUpload} disabled={!audioBlob || status !== "idle"}>
                {status === "uploading" ? "Uploading…" : "Upload Recording"}
            </button>
            <p role="status">{message}</p>
        </section>
    )
}
