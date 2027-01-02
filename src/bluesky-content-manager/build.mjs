import { bundle } from '../content-manager-shared/build.mjs';
export const build = bundle(import.meta.url, 'bluesky', 'bluesky-content-manager.user.js');
