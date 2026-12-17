import { handleRewriteBullet, type ApiRequestLike, type ApiResponseLike } from '../server/geminiService.ts';

export const config = {
  maxDuration: 45,
};

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  await handleRewriteBullet(req, res);
}
