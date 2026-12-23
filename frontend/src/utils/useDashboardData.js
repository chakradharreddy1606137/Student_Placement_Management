import { useCallback, useEffect, useState } from 'react'
import axiosInstance, { isDemoMode } from './axiosInstance'

/** Loads several endpoints together. `urls` must keep its identity: a constant outside the component, or useMemo. */
export default function useDashboardData(urls) {
  const jobPage = /^\/api\/jobs\/\d/.test(urls[0])
  const [state, setState] = useState({ status: 'loading' })

  const load = useCallback(
    () =>
      Promise.all(urls.map((url) => axiosInstance.get(url)))
        .then((responses) => ({ status: 'ready', data: responses.map((r) => r.data), demo: isDemoMode() }))
        .catch((err) => ({
          status: 'error',
          message:
            err.response?.status === 404
              ? jobPage
                ? 'This job does not exist any more.'
                : 'No profile is linked to this account yet. Please contact the placement office.'
              : 'This page could not be loaded. Check your connection and try again.',
        })),
    [urls, jobPage]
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
