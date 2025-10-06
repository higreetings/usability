import {
    faMicrophone,
    faMicrophoneSlash,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useState, useRef, useEffect } from 'react'
import { SpeakButton, StopButton } from './MicButtons'
const AudioRecorder = ({
    handleAudioData,
}: {
    handleAudioData: (arg0: FormData) => void
}) => {
    const [isRecording, setIsRecording] = useState(false)
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder>()
    const audioChunks = useRef<Blob[]>([])

    const startRecording = () => {
        navigator.mediaDevices
            .getUserMedia({ audio: true })
            .then((stream) => {
                const recorder = new MediaRecorder(stream)
                setMediaRecorder(recorder)

                recorder.ondataavailable = (event) => {
                    audioChunks.current.push(event.data)
                }

                recorder.start()
                setIsRecording(true)
            })
            .catch((err) => console.error('Error accessing microphone', err))
    }

    const stopRecording = () => {
        if (!mediaRecorder) return console.error('media recorder absent')
        mediaRecorder.stop()
        mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunks.current, {
                type: 'audio/mpeg',
            })
            audioChunks.current = []
            setIsRecording(false)

            // Convert Blob to File
            const audioFile = new File([audioBlob], 'recording.mp3', {
                type: 'audio/mpeg',
                lastModified: Date.now(),
            })

            // Append File to FormData
            const formData = new FormData()
            formData.append('file', audioFile)

            handleAudioData(formData)
        }
    }

    const handleRecording = () => {
        if (isRecording) {
            stopRecording()
        } else {
            startRecording()
        }
    }

    return (
        <span onClick={handleRecording}>
            {isRecording ? <StopButton /> : <SpeakButton />}
        </span>
    )
}

export default AudioRecorder
