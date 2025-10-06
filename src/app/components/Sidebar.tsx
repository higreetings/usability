import { AnalyzingButton, SpeakButton, StopButton } from './MicButtons'

const Sidebar = () => {
    return (
        <ul className="flex flex-col flex-initial w-96 p-5 gap-2.5">
            <li className="flex items-center gap-2.5">
                <SpeakButton />
                <span>Click "Speak" button to start</span>
            </li>
            <li className="flex items-center gap-2.5">
                <StopButton />
                <span>When you finish speaking, click "Stop".</span>
            </li>
            <li className="flex items-center gap-2.5">
                <AnalyzingButton />
                <span>
                    This means your emotion is analyzing, please wait for a
                    while.
                </span>
            </li>
        </ul>
    )
}

export default Sidebar
