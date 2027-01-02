function mountAISettings(dialog, beginOperation, endOperation, status) {
    const section = dialog.querySelector('#bcm-panel-ai');
    section.innerHTML = `
    <div class="bcm-field-title">
        <h3>AI topic filtering</h3>
        <label class="bcm-check"><input id="bcm-ai-enabled" type="checkbox" aria-describedby="bcm-ai-privacy" data-bcm-draft> Enable AI</label>
    </div>
    <p class="bcm-help bcm-info" id="bcm-ai-privacy">AI sends eligible feed content and your topics to OpenRouter and its providers. Only enable it for feeds you are comfortable sharing.</p>
    <label for="bcm-ai-model">Decision model</label>
    <select id="bcm-ai-model" aria-describedby="bcm-ai-model-help" data-bcm-draft>
        <option value="${AI_MODEL}">Liquid D1 Ultra</option>
        <option value="${AI_MAMMOTH}">Baseten Mammoth 1</option>
    </select>
    <p class="bcm-help" id="bcm-ai-model-help">Mammoth 1 checks one post per request. Save changes to apply your selection.</p>
    <label for="bcm-ai-topics">Topics to filter</label>
    <p class="bcm-help" id="bcm-ai-help">One topic per line.</p>
    <textarea id="bcm-ai-topics" aria-describedby="bcm-ai-help" placeholder="Professional sports&#10;Celebrity gossip" spellcheck="false" data-bcm-draft></textarea>
    <fieldset><legend>When AI finds a match</legend>
        <label class="bcm-check"><input id="bcm-ai-mode-preview" name="bcm-ai-mode" type="radio" value="preview" data-bcm-draft> Preview <span class="bcm-help">Label the post</span></label>
        <label class="bcm-check"><input id="bcm-ai-mode-hide" name="bcm-ai-mode" type="radio" value="hide" data-bcm-draft> Hide <span class="bcm-help">Remove it from the feed</span></label>
    </fieldset>
    <div class="bcm-group">
        <label for="bcm-ai-scope">Where AI runs</label>
        <select id="bcm-ai-scope" data-bcm-draft><option value="news">News feed only</option><option value="all">All home, profile, and custom feeds</option></select>
    </div>
    <div class="bcm-group">
        <div class="bcm-field-title"><h3>OpenRouter connection</h3><span class="bcm-help" id="bcm-ai-key-status" role="status"></span></div>
        <p class="bcm-help" id="bcm-ai-key-help">Use Save API key to update the connection separately from your other settings.</p>
        <div class="bcm-find"><input id="bcm-ai-key" type="password" aria-label="OpenRouter API key" aria-describedby="bcm-ai-key-help bcm-ai-key-message" autocomplete="new-password" spellcheck="false" placeholder="OpenRouter API key"><button id="bcm-ai-save-key" type="button">Save API key</button></div>
        <p class="bcm-help bcm-status" id="bcm-ai-key-message" role="status"></p>
        <div class="bcm-row"><button id="bcm-ai-remove-key" type="button">Remove API key</button></div>
    </div>
    <details id="bcm-ai-advanced" class="bcm-group"><summary>Advanced options</summary>
        <label class="bcm-check"><input id="bcm-ai-images" type="checkbox" aria-describedby="bcm-ai-image-help" data-bcm-draft> Scan attached pictures</label>
        <p class="bcm-help" id="bcm-ai-image-help">Sends eligible pictures to the image provider and can add cost.</p>
        <div class="bcm-editors">
            <div><label for="bcm-ai-budget">Daily budget (USD)</label><input id="bcm-ai-budget" type="number" min="0.01" max="10" step="any" required aria-describedby="bcm-ai-limits-help" data-bcm-draft></div>
            <div><label for="bcm-ai-limit">Daily request limit</label><input id="bcm-ai-limit" type="number" min="1" max="5000" step="1" required aria-describedby="bcm-ai-limits-help" data-bcm-draft></div>
        </div>
        <p class="bcm-help" id="bcm-ai-limits-help">Limits reset at midnight UTC. Set a spending limit in OpenRouter for a firm cap.</p>
        <button id="bcm-ai-retry" type="button">Retry AI checks</button>
    </details>
    <p class="bcm-help bcm-status" id="bcm-ai-status" role="status"></p>`;
    applyAIDraft(dialog, settings.ai);
    const find = id => dialog.querySelector('#bcm-ai-' + id);
    const keyInput = find('key');
    const history = find('history');
    let lastHistory = null;
    updateAIStatus = () => {
        if (!section.isConnected)
            return;
        const keyStatus = aiKey ? 'API key saved' : 'No API key saved';
        if (find('key-status').textContent !== keyStatus)
            find('key-status').textContent = keyStatus;
        if (!dialog.querySelector('#bcm-save').disabled)
            find('remove-key').disabled = !aiKey;
        let usage;
        try {
            const today = readAIUsage();
            usage = 'Today: ' + today.requests + ' requests, $' + today.cost.toFixed(5) + ' charged or reserved.';
        }
        catch (e) {
            usage = e.message;
        }
        const message = aiMessage + ' This session: ' + aiChecked.size + ' classified, ' + aiJobs.size + ' queued. ' + usage + ' Checks pause while settings are open.';
        if (find('status').textContent !== message)
            find('status').textContent = message;
        const rows = Array.from(aiHistory.values()).reverse();
        if (lastHistory && rows.length === lastHistory.length && rows.every((row, index) => row === lastHistory[index]))
            return;
        lastHistory = rows;
        const fragment = document.createDocumentFragment();
        for (const row of rows) {
            const item = element('li'), link = element('a', '', row.title || row.topic);
            link.href = row.url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            item.append(link, element('p', 'bcm-help', (row.mode === 'preview' ? 'Preview match: ' : 'Hide match: ') + row.evidence));
            fragment.append(item);
        }
        if (!rows.length)
            fragment.append(element('li', 'bcm-help', 'No AI matches yet.'));
        history.replaceChildren(fragment);
    };
    function changeKey(key) {
        const states = beginOperation(key ? 'Saving API key...' : 'Removing API key...');
        if (!states)
            return;
        const message = find('key-message');
        message.textContent = '';
        Promise.resolve().then(() => GM_setValue(AI_KEY, key)).then(() => {
            aiKey = key;
            keyInput.value = '';
            keyInput.removeAttribute('aria-invalid');
            clearIssue('ai-key');
            resetAI();
            aiMessage = key ? 'API key saved.' : 'API key removed. AI requests stopped.';
            status(aiMessage);
        }).catch(() => {
            const error = key ? 'Could not save the API key. Try again.' : 'Could not remove the API key. Try again.';
            message.textContent = error;
            message.dataset.error = 'true';
            status(error, true);
        }).then(() => endOperation(states));
    }
    keyInput.addEventListener('input', () => {
        keyInput.removeAttribute('aria-invalid');
        find('key-message').textContent = '';
    });
    find('save-key').addEventListener('click', () => {
        const key = keyInput.value.trim();
        if (!/^sk-or-[A-Za-z0-9_-]{10,}$/.test(key)) {
            keyInput.setAttribute('aria-invalid', 'true');
            find('key-message').textContent = 'Paste a valid OpenRouter API key.';
            find('key-message').dataset.error = 'true';
            keyInput.focus();
            return;
        }
        changeKey(key);
    });
    find('remove-key').addEventListener('click', () => changeKey(''));
    find('retry').addEventListener('click', () => {
        aiCooldown = 0;
        aiTemporary.clear();
        clearIssue('ai-request');
        processedPosts = new WeakMap();
        rescanPosts();
        aiMessage = 'Ready to retry after you close settings.';
        updateAIStatus();
    });
    find('clear').addEventListener('click', () => {
        if (!window.confirm('Clear saved AI decisions and Keep overrides? Daily usage will be kept.'))
            return;
        const states = beginOperation('Clearing AI memory...');
        if (!states)
            return;
        aiLock(() => Promise.resolve(GM_setValue(AI_CACHE, '[]')).then(() => GM_setValue(AI_KEEPS, '[]'))).then(() => {
            aiResults.clear();
            aiVisionResults.clear();
            aiHistory.clear();
            resetAI();
            processedPosts = new WeakMap();
            rescanPosts();
            clearIssue('ai-cache');
            aiMessage = 'AI memory and Keep overrides cleared. Daily usage was kept.';
            status(aiMessage);
        }).catch(() => status('Could not clear AI memory. Try again.', true)).then(() => endOperation(states));
    });
    dialog.addEventListener('close', () => { updateAIStatus = () => { }; void drainAI(); }, { once: true });
    return () => validateAI({
        enabled: find('enabled').checked,
        analyzeImages: find('images').checked,
        topics: find('topics').value.split('\n'),
        mode: find('mode-hide').checked ? 'hide' : 'preview',
        scope: find('scope').value,
        model: find('model').value,
        budget: Number(find('budget').value),
        requestLimit: Number(find('limit').value)
    });
}
function applyAIDraft(dialog, value) {
    const find = id => dialog.querySelector('#bcm-ai-' + id);
    find('enabled').checked = value.enabled;
    find('images').checked = value.analyzeImages;
    find('topics').value = value.topics.join('\n');
    find('mode-' + value.mode).checked = true;
    find('scope').value = value.scope;
    find('model').value = validAIModel(value.model) ? value.model : AI_MODEL;
    find('budget').value = value.budget;
    find('limit').value = value.requestLimit;
}
