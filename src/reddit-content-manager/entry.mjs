import { connect, main } from './startup.mjs';
import { loadCandidateWasm } from './matcher.mjs';

connect();
void loadCandidateWasm();
main();
