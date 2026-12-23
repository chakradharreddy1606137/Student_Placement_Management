import { useCallback, useEffect, useState } from 'react'
import axiosInstance, { isDemoMode } from './axiosInstance'

/** Loads several endpoints together. `urls` must be a constant defined outside the component. */
export default function useDashboardData(urls) {
  const [state, setState] = useState({ status: 'loading' })

  const load = useCallback(
    () =>
      Promise.all(urls.map((url) => axiosInstance.get(url)))
        .then((responses) => ({ status: 'ready', data: responses.map((r) => r.data), demo: isDemoMode() }))
        .catch((err) => ({
          status: 'error',
          message:
            err.response?.status === 404
              ? 'No profile is linked to this account yet. Please contact the placement office.'
              : 'The dashboard could not be loaded. Check your connection and try again.',
        })),
    [urls]
  )

  useEffect(() => {
    let active = true
    load().then((next) => active && setState(next))
    return () => {
      active = false
    }
  }, [load])

  const retry = () => {
    setState({ status: 'loading' })
    load().then(setState)
  }

  return { ...state, retry }
}
