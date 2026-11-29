

export default function PassageRecorder() {
    async function hanbdleStartRecording() {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        console.log("Microphone connected:", stream)
    }
    return (
        <main>
            <h1>Passage Recorder</h1>
            <button onClick={hanbdleStartRecording}>Start Recording</button>
        </main>
    )
}