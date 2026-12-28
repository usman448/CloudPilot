/** Simulates network delay in mock services:  await sleep(300) */
export const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))
