'use server'
import { HumeError, HumeTimeoutError } from 'hume'
import { InferenceSourcePredictResult } from 'hume/api/resources/expressionMeasurement'
import { config } from './config'

export async function startInference(formData: FormData) {
    if (!process.env.API_KEY) {
        console.error('api key missing')
    }
    try {
        formData.append(
            'json',
            JSON.stringify({
                models: {
                    prosody: {},
                },
                transcription: {
                    language: config.language,
                    confidence_threshold: config.confidenceThreshold,
                },
            })
        )
        // Start inference (GET /v0/batch/jobs/)
        const response = await fetch('https://api.hume.ai/v0/batch/jobs', {
            method: 'POST',
            headers: {
                'X-Hume-Api-Key': process.env.API_KEY as string,
            },
            body: formData,
        })

        if (!response.ok) console.error('error getting job id')

        const body = (await response.json()) as { job_id: string }

        return body.job_id
    } catch (err) {
        if (err instanceof HumeTimeoutError) {
            console.error('Request timed out', err)
        } else if (err instanceof HumeError) {
            // catch all errros
            console.error(err.statusCode)
            console.error(err.message)
            console.error(err.body)
        }
    }
}

export async function getPredictions(jobId: string) {
    try {
        // Get job predictions (GET /v0/batch/jobs/:id/predictions)
        const response = await fetch(
            `https://api.hume.ai/v0/batch/jobs/${jobId}/predictions`,
            {
                method: 'GET',
                headers: {
                    'X-Hume-Api-Key': process.env.API_KEY as string,
                },
            }
        )

        if (!response.ok) console.error('Failed to get predictions')
        let body: [InferenceSourcePredictResult] = await response.json()
        const { error, results } = body[0]

        if (error) {
            console.error(error)
            return
        }

        if (results?.predictions) return results.predictions
    } catch (err) {
        if (err instanceof HumeTimeoutError) {
            console.error('Request timed out', err)
        } else if (err instanceof HumeError) {
            console.error(err.statusCode)
            console.error(err.message)
            console.error(err.body)
        }
    }
}
