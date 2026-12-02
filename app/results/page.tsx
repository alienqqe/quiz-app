'use client'
import {
  setCategoriesGlobally,
  setDifficultiesGlobally,
  setLimitGlobally,
} from '@/redux/features/quiz-slice'
import { AppDispatch, useAppSelector } from '@/redux/store'
import { useRouter } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'
import { apiFetch } from '@/app/components/AuthForm'
import { useDispatch } from 'react-redux'

const ResultsPage = () => {
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const count = useAppSelector((state) => state.quizReducer.value.count)
  const limit = useAppSelector((state) => state.quizReducer.value.limit)
  const categories = useAppSelector((state) => state.quizReducer.value.categories)
  const difficulties = useAppSelector((state) => state.quizReducer.value.difficulties)
  const accessToken = useAppSelector((state) => state.authReducer.value.token)
  // Keep the finished result independent of settings reset during navigation.
  const [quiz] = useState(() => ({
    id: crypto.randomUUID(),
    count,
    limit,
    categories,
    difficulties,
  }))
  const saveStarted = useRef(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    if (saveStarted.current) return
    saveStarted.current = true

    const saveQuiz = async () => {
      try {
        const response = await apiFetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/history/pushQuiz`,
          {
            method: 'POST',
            body: JSON.stringify({ quiz }),
            headers: { 'Content-Type': 'application/json' },
          },
          accessToken,
          dispatch
        )
        if (!response.ok) throw new Error('Failed to save quiz')
      } catch (error) {
        console.error(error)
        setSaveError('Your result could not be saved to history.')
      }
    }

    saveQuiz()
  }, [quiz, accessToken, dispatch])

  const handleClick = () => {
    router.push('/')
    dispatch(setCategoriesGlobally([]))
    dispatch(setDifficultiesGlobally([]))
    dispatch(setLimitGlobally(1))
  }
  return (
    <div
      className='text-light d-flex align-items-center justify-content-center flex-column'
      style={{ height: '100vh' }}
    >
      <h1>
        Your score is {quiz.count} / {quiz.limit}
      </h1>

      {saveError && <p className='text-danger'>{saveError}</p>}

      <button className='btn btn-primary mt-4' onClick={handleClick}>
        Back to home
      </button>
    </div>
  )
}

export default ResultsPage
