function installWorker(api, silent = false) {
    // Separate blob URL registries for two concurrently loaded userscripts.
    api.URL = class extends URL {};
    const blobs = new Map();
    let next = 0;
    api.URL.createObjectURL = blob => {
        const url = 'blob:test-' + (++next);
        blobs.set(url, blob);
        return url;
    };
    api.URL.revokeObjectURL = url => blobs.delete(url);
    api.Worker = class {
        constructor(url) {
            this.dead = false;
            const self = {
                postMessage: data => queueMicrotask(() => {
                    if (!this.dead && this.onmessage) this.onmessage({data});
                })
            };
            this.self = self;
            if (silent) {
                queueMicrotask(() => {
                    if (!this.dead && this.onmessage) this.onmessage({data: {ready: true}});
                });
                return;
            }
            blobs.get(url).text().then(code => {
                if (!this.dead) new Function('self', code)(self);
            });
        }
        postMessage(data) {
            if (!this.dead && this.self.onmessage) this.self.onmessage({data: JSON.parse(JSON.stringify(data))});
        }
        terminate() { this.dead = true; }
    };
}

module.exports = {installWorker};
