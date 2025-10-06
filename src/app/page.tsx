'use client'
import { useState } from 'react'
import { getPredictions, startInference } from './utils'
import Image from 'next/image'
import { emotionMap, mapEmotionToPicture } from './maps'
import AudioRecorder from './components/AudioRecorder'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSpinner } from '@fortawesome/free-solid-svg-icons'
import {
    PredictionsOptionalTranscriptionMetadataProsodyPrediction,
    GroupedPredictionsProsodyPrediction,
    ProsodyPrediction,
} from 'hume/api/resources/expressionMeasurement'
import Sidebar from './components/Sidebar'
import { AnalyzingButton } from './components/MicButtons'

type CustomProsodyPrediction =
    PredictionsOptionalTranscriptionMetadataProsodyPrediction & {
        grouped_predictions: GroupedPredictionsProsodyPrediction[]
    }

export default function Home() {
    const [loading, setLoading] = useState(false)
    const [selectedExpression, setSelectedExpression] = useState('')
    const [speechText, setSpeechText] = useState('')

    const calculateTopExpressions = (
        prosodyPredictions: ProsodyPrediction[]
    ) => {
        const emotions: Record<string, number> = {}
        let allTexts = ''
        prosodyPredictions.map((prediction) => {
            prediction.emotions.map((emotion) => {
                const propExist = emotions.hasOwnProperty(emotion.name)
                propExist
                    ? (emotions[emotion.name] += emotion.score)
                    : (emotions[emotion.name] = emotion.score)
            })
            allTexts += ` ${prediction.text}`
            allTexts.trimStart()
        })

        const [topExpression, topExpressionValue] = Object.entries(
            emotions
        ).reduce((max, entry) => (entry[1] > max[1] ? entry : max))

        setSelectedExpression(emotionMap[topExpression])
        setSpeechText(allTexts)
        setLoading(false)
    }

    async function fetchData(jobId: string) {
        try {
            const predictions = await getPredictions(jobId)
            if (predictions && predictions[0].models.prosody) {
                const prosodyData =
                    predictions &&
                    (predictions[0].models.prosody as CustomProsodyPrediction)[
                        'grouped_predictions'
                    ][0].predictions
                calculateTopExpressions(prosodyData)
                return true
            } else {
                return false
            }
        } catch (e) {
            console.log('error: ', e)
            return false
        }
    }

    async function startFetching(jobId: string) {
        let attempts = 0
        const maxAttempts = 3
        const intervalTime = 5000

        const intervalId = setInterval(async () => {
            const success = await fetchData(jobId)
            if (success || ++attempts >= maxAttempts) {
                clearInterval(intervalId)
                if (!success) {
                    alert('Please speak clearly and try again.')
                    setLoading(false)
                }
            }
        }, intervalTime)
    }

    const getExpressions = async (audioFileData: FormData) => {
        setLoading(true)
        const jobId = audioFileData && (await startInference(audioFileData))
        if (!jobId) {
            alert('job id missing - bad request or api key missing')
            setLoading(false)
        }
        console.log('jobId: ', jobId)
        jobId && startFetching(jobId)
    }

    const getTimeNowInHHmm = () => {
        const date = new Date()
        const hours = date.getHours()
        const minutes = date.getMinutes()
        return `${hours}:${minutes}`
    }

    return (
        <div className="flex flex-col md:flex-row items-center justify-center min-h-screen p-5">
            <main className="flex flex-auto flex-col items-center justify-center">
                <h1 className="text-2xl py-6">Emotion Detection</h1>
                <div className="flex flex-col w-[23rem] md:w-[27.25rem] items-center justify-center bg-black rounded-2xl py-6 px-6">
                    <div className="flex justify-end w-full text-white pb-6">
                        {getTimeNowInHHmm()}
                    </div>
                    <div className="flex flex-col items-center justify-center px-12">
                        {selectedExpression && (
                            <>
                                <div className="text-black text-xl text-center bg-lime-300 rounded-xl px-4 py-2 mb-4">
                                    {speechText}
                                </div>
                                <div className="text-white pb-6 text-xl">
                                    Emotion: {selectedExpression}
                                </div>
                                <Image
                                    src={`/emotionImgs${mapEmotionToPicture[selectedExpression]}`}
                                    alt={selectedExpression}
                                    width={282}
                                    height={344}
                                    className="pb-6 w-32"
                                />
                            </>
                        )}
                        {loading ? (
                            <AnalyzingButton />
                        ) : (
                            <AudioRecorder
                                handleAudioData={(audioFileData) =>
                                    getExpressions(audioFileData)
                                }
                            />
                        )}
                    </div>
                </div>
            </main>
            <Sidebar />
        </div>
    )
}
