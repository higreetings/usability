export const SpeakButton = () => {
    return (
        <button className="w-24 h-24 bg-lime-300 rounded-full grow-0 shrink-0">
            <span className="text-black">Speak</span>
        </button>
    )
}

export const StopButton = () => {
    return (
        <button className="w-24 h-24 bg-red-300 rounded-full grow-0 shrink-0">
            <span className="text-black">Stop</span>
        </button>
    )
}

export const AnalyzingButton = () => {
    return (
        <button className="w-24 h-24 bg-cyan-300 rounded-full grow-0 shrink-0">
            <span className="text-black">Analyzing...</span>
        </button>
    )
}
