import { useState } from 'react'
import { seedData } from '../lib/seed'
import type { DemoData } from '../lib/types'

const STORAGE_KEY = 'minidemo-data';

const loadData = (): DemoData => {
  const savedData = localStorage.getItem(STORAGE_KEY)

  if (savedData === null) {
    return seedData
  }

  return JSON.parse(savedData)
}

export const useDemoData = () => {
  const [data, setData] = useState<DemoData>(loadData)

  const saveData = (newData: DemoData) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData))
    setData(newData)
  }

  const resetData = () => {
    localStorage.removeItem(STORAGE_KEY)
    setData(seedData)
  }

  return { data, saveData, resetData }
}