import { useEffect, useState } from 'react'
import { DataSnapshot, onValue, ref } from 'firebase/database'

import { database } from '../../firebase/database'

export const useDatabaseList = (
  path: string | null
): [DataSnapshot[] | undefined, boolean] => {
  const [snapshots, setSnapshots] = useState<DataSnapshot[] | undefined>(
    undefined
  )
  const [loading, setLoading] = useState(Boolean(path))

  useEffect(() => {
    if (!path) {
      setSnapshots(undefined)
      setLoading(false)
      return
    }

    setLoading(true)
    const listRef = ref(database(), path)
    const unsubscribe = onValue(
      listRef,
      snapshot => {
        const nextSnapshots: DataSnapshot[] = []
        snapshot.forEach(child => {
          nextSnapshots.push(child)
        })
        setSnapshots(nextSnapshots)
        setLoading(false)
      },
      () => {
        setLoading(false)
      }
    )

    return unsubscribe
  }, [path])

  return [snapshots, loading]
}
