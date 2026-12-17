export async function parseJsonResponse<T>(response: Response, fallbackError: string): Promise<T> {
  const rawText = await response.text();
  let parsed: unknown = null;

  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      if (response.status === 404) {
        throw new Error(
          'API route not found (404). Make sure the backend /api endpoints are deployed and GEMINI_API_KEY is configured.'
        );
      }
      throw new Error(
        `Unexpected server response (${response.status}): ${rawText.slice(0, 140)}`
      );
    }
  }

  if (!response.ok) {
    const errMessage =
      parsed && typeof parsed === 'object' && 'error' in parsed && typeof (parsed as { error?: unknown }).error === 'string'
        ? (parsed as { error: string }).error
        : fallbackError;
    throw new Error(errMessage);
  }

  return parsed as T;
}
