import { handle } from '../../cf/handle.js';

export const onRequest = (ctx) => handle(ctx.request, ctx.env, ctx);
