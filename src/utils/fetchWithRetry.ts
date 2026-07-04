

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface FetchWithRetryOptions {
  maxRetries?: number;
  initialDelayMs?: number;
}

const DEFAULT_MAX_RETRIES = 3;
const DEFAULT_INITIAL_DELAY_MS = 1000;

export async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  retryOpts: FetchWithRetryOptions = {}
): Promise<Response> {
  const maxRetries = retryOpts.maxRetries ?? DEFAULT_MAX_RETRIES;
  const initialDelayMs = retryOpts.initialDelayMs ?? DEFAULT_INITIAL_DELAY_MS;

  let retriesRemaining = maxRetries;
  let delay = initialDelayMs;

  while (true) {
    try {
      const response = await fetch(url, options as any);

      if (response.status === 429 && retriesRemaining > 0) {
        const retryAfterHeader = response.headers.get('retry-after');
        let waitMs = delay;

        if (retryAfterHeader) {
          const seconds = parseInt(retryAfterHeader, 10);
          if (!isNaN(seconds)) {
            waitMs = seconds * 1000;
          }
        }

        console.warn(`429. Retrying after ${waitMs}ms.`);
        console.warn(`Retries remaining: ${retriesRemaining}. Url: ${url}`)
        await sleep(waitMs);
        retriesRemaining--;
        delay *= 2;
        continue;
      }

      return response;
    } catch (error) {
      if (retriesRemaining > 0) {
        console.warn(`Network error occurred: ${(error as Error).message}`);
        console.warn(`Retrying in ${delay}ms. Url: ${url}`);
        await sleep(delay);
        retriesRemaining--;
        delay *= 2;
        continue;
      }
      throw error;
    }
  }
}
