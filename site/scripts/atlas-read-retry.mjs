export function retryable(error) {
  const value = String(error?.stack || error?.message || error);
  if (/99991403|monthly.{0,30}quota|month.{0,30}quota|quota.{0,30}(exceed|exhaust)/i.test(value)) return false;
  return /\b(?:429|500|502|503|504)\b|ECONNRESET|ETIMEDOUT|ECONNREFUSED|EAI_AGAIN|fetch failed|socket hang up/i.test(value);
}
export async function retryRead(operation, {sleep = ms => new Promise(resolve => setTimeout(resolve, ms)), attempts = 3} = {}) {
  for (let attempt = 1; ; attempt++) {
    try { return await operation(); }
    catch (error) {
      if (attempt >= attempts || !retryable(error)) throw error;
      await sleep(500 * 2 ** (attempt - 1));
    }
  }
}
