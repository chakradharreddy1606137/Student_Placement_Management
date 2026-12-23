/** Keeps the login that the server returned. */
export const saveSession = (user) => {
  localStorage.setItem('user', JSON.stringify(user))
  localStorage.setItem('token', user.token)
  localStorage.setItem('role', user.role)
}

export const errorText = (err, fallback) => err.response?.data?.error || err.response?.data?.message || fallback
