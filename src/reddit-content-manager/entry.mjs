import { connect, main } from './startup.mjs';
import { loadCandidateWasm } from '../content-manager-shared/matcher.mjs';

connect();
void loadCandidateWasm();
main();
