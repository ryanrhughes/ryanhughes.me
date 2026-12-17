// Keep the existing Lights Out route, asset handling and Durable Object export intact.
import existingSite, { LightsOutRoom } from './lights-out.mjs';
import { tinyTrouble, TinyTroubleRoom } from './tiny-trouble.mjs';

export { LightsOutRoom, TinyTroubleRoom };

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname.startsWith('/tt-room/')) {
      return tinyTrouble(request, env);
    }
    return existingSite.fetch(request, env);
  },
};
