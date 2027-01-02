// Run promise-based workflows with ES2015 generators, preserving try/finally and rejected awaits.
function runAsync(work) {
    return function (...args) {
        return new Promise((resolve, reject) => {
            const iterator = work.apply(this, args);
            function step(method, value) {
                let result;
                try { result = iterator[method](value); }
                catch (e) { reject(e); return; }
                if (result.done) resolve(result.value);
                else Promise.resolve(result.value).then(value => step('next', value), error => step('throw', error));
            }
            step('next');
        });
    };
}

const canRemember = typeof crypto !== 'undefined' && Boolean(crypto.subtle);

const fingerprint = runAsync(function* (value) {
    const bytes = yield crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
});

export { canRemember, fingerprint, runAsync };
