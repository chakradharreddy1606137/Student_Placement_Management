import axiosInstance from './axiosInstance'

/** Opens the setup of the second step: with the pass from a login, or with the password of someone logged in. */
export const startTwoStep = async ({ pass, password }) =>
  (await axiosInstance.post('/api/account/two-step/start', { password }, { setupPass: pass })).data
