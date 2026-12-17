import { handleAnalyze, type ApiRequestLike, type ApiResponseLike } from '../server/geminiService.ts';

export const config = {
  maxDuration: 60,
};

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  await handleAnalyze(req, res);
}
