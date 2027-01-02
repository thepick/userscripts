GM_addStyle(`
.bcm-filtered{display:none!important}


/* Shared colors stay local to the userscript, including controls rendered outside the dialog. */
.bcm-dialog,.bcm-notice,.bcm-quick-menu,.bcm-quick-feedback{
    --bcm-bg:#fff;--bcm-fg:#172e49;--bcm-muted:#4a647e;--bcm-line:#d0dfeb;--bcm-border:#708da8;
    --bcm-soft:#f3f8fd;--bcm-accent:#155c99;--bcm-on-accent:#fff;--bcm-wash:#cbe5fb;--bcm-rail:#eaf4fc;
    --bcm-danger:#ae392c;--bcm-match:#fff0cf;--bcm-on-match:#734411;--bcm-sun:#ffcf84;
    --bcm-far:#aacfee;--bcm-mid:#689dd0;--bcm-near:#316ba4;--bcm-ridge:#153e66;--bcm-cloud:#ffffff;
    color-scheme:light;color:var(--bcm-fg);background:var(--bcm-bg);border:1px solid var(--bcm-line);
    font:15px/1.45 "Segoe UI Variable","Segoe UI",system-ui,sans-serif;box-shadow:0 18px 70px #0b233947;
    box-sizing:border-box;border-radius:15px;text-align:left
}
:is(.bcm-dialog,.bcm-notice,.bcm-quick-menu,.bcm-quick-feedback)[data-bcm-theme="dark"]{
    --bcm-bg:#162a40;--bcm-fg:#f3f8ff;--bcm-muted:#b7cade;--bcm-line:#374f68;--bcm-border:#7895b3;
    --bcm-soft:#1d354e;--bcm-accent:#91cbff;--bcm-on-accent:#09284a;--bcm-wash:#204a72;--bcm-rail:#102338;
    --bcm-danger:#ffb7ac;--bcm-match:#46341c;--bcm-on-match:#ffdb9e;--bcm-sun:#d6eafc;
    --bcm-far:#36577e;--bcm-mid:#254667;--bcm-near:#173551;--bcm-ridge:#091b30;--bcm-cloud:#264362;color-scheme:dark
}
.bcm-dialog{width:min(1032px,calc(100% - 28px));height:min(894px,calc(100vh - 28px));height:min(894px,calc(100dvh - 28px));max-width:none;max-height:none;padding:0;margin:auto;overflow:hidden}
.bcm-dialog::backdrop{background:#071e2c80}
.bcm-dialog *{box-sizing:border-box}
.bcm-dialog,.bcm-quick-menu,.bcm-quick-feedback{scrollbar-color:var(--bcm-border) var(--bcm-bg)}
.bcm-body,.bcm-rail,.bcm-dialog textarea,.bcm-actions .bcm-status{scrollbar-width:thin}
.bcm-rail{scrollbar-color:var(--bcm-border) var(--bcm-rail)}
.bcm-dialog [hidden]{display:none!important}
.bcm-shell{display:flex;height:100%;--bcm-pad:clamp(22px,3vw,36px)}
.bcm-workspace{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0}
.bcm-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:28px var(--bcm-pad) 22px;scrollbar-gutter:stable}
.bcm-dialog h2,.bcm-dialog h3,.bcm-dialog label{margin:0;color:var(--bcm-fg);font:600 17px/1.35 "Segoe UI Variable","Segoe UI",system-ui,sans-serif}
.bcm-dialog .bcm-title{font-size:32px;letter-spacing:-.8px;font-weight:700;line-height:1.2;margin-bottom:16px}
.bcm-dialog button,.bcm-dialog input,.bcm-dialog textarea,.bcm-dialog select{
    min-height:42px;min-width:0;padding:8px 12px;border:1px solid var(--bcm-border);border-radius:9px;
    background:var(--bcm-bg);color:var(--bcm-fg);font:inherit;caret-color:var(--bcm-accent)
}
.bcm-dialog button{display:inline-flex;align-items:center;justify-content:center;gap:10px;font-weight:600;line-height:1.3;cursor:pointer}
.bcm-dialog button:hover:enabled{border-color:var(--bcm-accent);background:var(--bcm-soft);color:var(--bcm-accent)}
.bcm-dialog button:disabled{cursor:default;color:var(--bcm-muted);background:var(--bcm-soft);border-color:var(--bcm-line)}
.bcm-dialog button.bcm-primary:enabled{background:var(--bcm-accent);color:var(--bcm-on-accent);border-color:transparent}
.bcm-dialog button.bcm-primary:enabled:hover{filter:brightness(1.08)}
.bcm-dialog input,.bcm-dialog textarea{display:block;width:100%}
.bcm-dialog textarea{height:clamp(132px,22vh,188px);min-height:94px;resize:vertical;font-size:16px;line-height:1.65;padding:11px 15px}
.bcm-dialog input::placeholder,.bcm-dialog textarea::placeholder{color:var(--bcm-muted);opacity:1}
.bcm-dialog select{max-width:100%;padding:6px 10px;min-height:38px}
.bcm-dialog a{color:var(--bcm-accent);text-underline-offset:3px}
.bcm-dialog :focus-visible,.bcm-notice:focus-visible,.bcm-quick-menu button:focus-visible,.bcm-quick-feedback button:focus-visible{outline:3px solid var(--bcm-accent);outline-offset:2px}
.bcm-dialog ::selection{background:var(--bcm-accent);color:var(--bcm-on-accent)}

/* Main sections and filter lists have separate tab stops. */
.bcm-rail{background:var(--bcm-rail);width:238px;flex:none;display:flex;flex-direction:column;padding:30px 15px 0;overflow:auto}
.bcm-dialog #bcm-title{display:flex;align-items:center;gap:10px;padding:0 3px;font-size:17px;line-height:1.24;font-weight:700;letter-spacing:-.45px;outline:none}
.bcm-dialog #bcm-title svg{flex:none}
.bcm-nav{display:flex;flex-direction:column;gap:6px;margin:32px 0 12px}
.bcm-dialog .bcm-nav button{min-height:48px;justify-content:flex-start;gap:11px;padding:10px 12px;border:none;background:transparent;text-align:left}
.bcm-dialog .bcm-nav svg{flex:none;width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.bcm-dialog .bcm-nav button[aria-selected="true"]{background:var(--bcm-wash);color:var(--bcm-accent)}
@media(forced-colors:active){.bcm-dialog .bcm-nav button[aria-selected="true"]{border:2px solid Highlight}}
.bcm-peaks{width:calc(100% + 30px);margin:auto -15px 0;display:block;flex:none}
.bcm-row,.bcm-find,.bcm-pager,.bcm-field-title,.bcm-actions{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
.bcm-field-title,.bcm-pager,.bcm-actions{justify-content:space-between}
.bcm-dialog #bcm-filter-tabs{gap:2px;border-bottom:1px solid var(--bcm-line);margin:0 0 20px}
.bcm-dialog #bcm-filter-tabs button{background:none;border:0;border-bottom:3px solid transparent;border-radius:0;color:var(--bcm-muted);padding:8px 9px 11px;font-size:14px}
.bcm-dialog #bcm-filter-tabs button:hover:enabled,.bcm-dialog #bcm-filter-tabs button[aria-selected="true"]{color:var(--bcm-accent)}
.bcm-dialog #bcm-filter-tabs button[aria-selected="true"]{border-color:var(--bcm-accent)}
.bcm-dialog #bcm-filter-tabs button:focus-visible{outline-offset:-3px}
.bcm-editor{min-width:0}
.bcm-editor label{display:flex;align-items:center;gap:8px}
.bcm-editor label::before{content:"−";display:grid;place-items:center;border:2px solid currentColor;box-sizing:border-box;border-radius:50%;width:19px;height:19px;font:700 15px/1 Arial,sans-serif;color:var(--bcm-danger)}
.bcm-editor :is(label[for="bcm-allowlist"],label[for="bcm-exceptions"])::before{content:"✓";color:var(--bcm-accent);font-size:12px}
.bcm-help,.bcm-status{font-size:14px;color:var(--bcm-muted);margin:5px 0 12px;overflow-wrap:anywhere}
.bcm-field-title .bcm-help{margin:0;font-variant-numeric:tabular-nums}
.bcm-dialog .bcm-help code{font:inherit;font-weight:600;color:var(--bcm-fg);background:transparent}
.bcm-group{margin-top:20px;padding-top:16px;border-top:1px solid var(--bcm-line)}
.bcm-find{flex-wrap:nowrap;margin-top:10px}
.bcm-find button,.bcm-actions button{flex:none}
.bcm-actions{flex:none;border-top:1px solid var(--bcm-line);padding:16px var(--bcm-pad)}
.bcm-actions .bcm-row{margin-left:auto;gap:6px}
.bcm-actions button{padding-inline:18px}
.bcm-dialog #bcm-cancel{background:none;border-color:transparent}
.bcm-status{margin:0;white-space:pre-line}
.bcm-actions .bcm-status{flex:1 1 140px;max-height:4.5em;overflow:auto}
.bcm-actions .bcm-status:empty{display:none}
.bcm-dirty::before{content:"";display:inline-block;width:9px;height:9px;background:#cf871d;border-radius:50%;margin-right:8px}
.bcm-result,.bcm-info{padding:10px 13px;border-radius:9px;background:var(--bcm-soft);color:var(--bcm-accent);margin-top:9px}
.bcm-result[data-blocked="true"]{background:var(--bcm-match);color:var(--bcm-on-match)}
.bcm-info{margin:0 0 14px}
.bcm-status[data-error="true"]{color:var(--bcm-danger)}
.bcm-history{list-style:none;padding:0;margin:10px 0}
.bcm-history li{border-bottom:1px solid var(--bcm-line);padding:15px 0;overflow-wrap:anywhere}
.bcm-history p{margin:5px 0}
.bcm-dialog #bcm-history-search{margin-top:8px}
.bcm-dialog mark{border-radius:3px;padding:0 2px;background:var(--bcm-match);color:var(--bcm-on-match);font-weight:700}
.bcm-dialog .bcm-evidence{white-space:pre-wrap;overflow-wrap:anywhere}
.bcm-editor-pages{margin-top:8px}
.bcm-editor-pages span{flex-basis:100%;order:-1}
.bcm-regex-toolbar{justify-content:flex-start;margin:8px 0 2px}
.bcm-regex-rules{margin-top:4px}
.bcm-regex-rule{border:1px solid var(--bcm-line);border-radius:11px;padding:14px;margin:12px 0;background:var(--bcm-soft);display:grid;gap:10px}
.bcm-regex-rule-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.bcm-regex-number{font-size:15px;font-weight:700}
.bcm-regex-rule label{display:grid;align-items:normal;gap:5px;font-size:13px;font-weight:600;color:var(--bcm-muted)}
.bcm-regex-rule label::before{display:none;content:none}
.bcm-regex-rule .bcm-regex-option{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--bcm-fg)}
.bcm-regex-option input[type="checkbox"]{width:17px;height:17px;min-height:0;padding:0;margin:0;accent-color:var(--bcm-accent);flex:none}
.bcm-regex-controls{display:grid;grid-template-columns:minmax(120px,1fr) minmax(150px,1fr);gap:10px;align-items:end}
.bcm-regex-control{min-width:0}
.bcm-regex-control select{width:100%;color:var(--bcm-fg)}
.bcm-regex-pattern textarea{scroll-margin-block:10px;width:100%;min-height:42px;height:42px;padding:9px 12px;font:14px/1.5 Consolas,ui-monospace,monospace;resize:vertical;white-space:pre;overflow-x:auto}
.bcm-regex-pattern textarea.expanded{min-height:96px;height:auto}
.bcm-regex-remove{min-height:38px;padding:6px 12px;flex:none}
.bcm-regex-empty{border:1px dashed var(--bcm-border);border-radius:10px;padding:18px;text-align:left}

/* Post actions can also open from inside the modal. */
.bcm-notice,.bcm-quick-menu,.bcm-quick-feedback{position:fixed;z-index:2147483647;max-width:min(390px,calc(100vw - 24px));overflow-wrap:anywhere;padding:12px 16px}
.bcm-notice{bottom:16px;right:16px;cursor:pointer}
.bcm-quick-menu{display:grid;gap:2px;padding:6px;max-height:calc(100vh - 16px);overflow:auto;overscroll-behavior:contain}
.bcm-quick-menu button,.bcm-quick-feedback button{display:block;min-height:36px;color:inherit;background:transparent;border:1px solid transparent;border-radius:8px;padding:7px 11px;cursor:pointer;font:inherit;text-align:left;overflow-wrap:anywhere;white-space:normal}
.bcm-quick-menu button:hover:enabled,.bcm-quick-feedback button:hover:enabled{background:var(--bcm-wash);color:var(--bcm-accent)}
.bcm-quick-menu button:focus-visible,.bcm-quick-feedback button:focus-visible{outline-offset:-3px}
.bcm-quick-feedback{bottom:12px;left:12px;max-height:50vh;overflow:auto}
.bcm-quick-feedback div{padding:4px}
.bcm-quick-feedback button{display:inline-flex;font-weight:600;color:var(--bcm-accent);margin-inline-start:6px}

/* Adapt to the dialog's own width, including a narrow window on a wide page. */
.bcm-dialog{container-type:inline-size}
.bcm-compact .bcm-shell{flex-direction:column;--bcm-pad:18px}
.bcm-compact .bcm-rail{width:100%;padding:13px var(--bcm-pad) 10px;gap:9px;max-height:36%;overflow:auto}
.bcm-compact #bcm-title{padding:0}
.bcm-compact #bcm-title svg{width:30px;height:30px}
.bcm-compact .bcm-peaks{display:none}
.bcm-compact .bcm-nav{margin:0;flex-direction:row;gap:4px;flex-wrap:wrap}
.bcm-compact .bcm-nav button{min-height:40px;padding:8px 12px;gap:7px}
.bcm-compact .bcm-body{padding-block:18px}
.bcm-compact .bcm-title{font-size:25px;margin-bottom:12px}
.bcm-compact .bcm-actions{padding-block:11px}
@container(max-width:940px){
    .bcm-shell{--bcm-pad:20px}
    .bcm-rail{width:216px;padding-inline:12px}
    .bcm-peaks{margin-inline:-12px;width:calc(100% + 24px)}
    .bcm-dialog #bcm-title{font-size:16px;gap:8px}
    .bcm-dialog .bcm-nav button{font-size:14px;padding-inline:10px}
    .bcm-dialog #bcm-filter-tabs button{padding-inline:6px}
}
@container(max-width:660px){
    .bcm-dialog #bcm-filter-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:15px}
    .bcm-dialog #bcm-filter-tabs button{padding:6px 2px;font-size:13px}
    .bcm-dialog .bcm-nav svg{display:none}
    .bcm-dialog .bcm-rail{padding-inline:12px}
    .bcm-dialog .bcm-nav{display:grid;grid-template-columns:repeat(4,auto)}
    .bcm-dialog .bcm-nav button{font-size:13px;padding:7px 4px;justify-content:center;text-align:center}
    .bcm-dialog .bcm-actions button{padding:7px 11px}
    .bcm-dialog .bcm-body{scrollbar-gutter:auto}
    .bcm-dialog .bcm-shell{--bcm-pad:14px}
    .bcm-dialog .bcm-find button{font-size:14px;padding-inline:9px}
    .bcm-dialog .bcm-help,.bcm-dialog .bcm-status{font-size:13px}
    .bcm-dialog .bcm-field-title{gap:6px}
    .bcm-regex-controls{grid-template-columns:1fr}
}
@container(max-width:430px){
    .bcm-dialog .bcm-nav{grid-template-columns:repeat(2,minmax(0,1fr));gap:2px}
    .bcm-dialog .bcm-nav button{min-height:34px}
}
@container(max-width:380px){
    .bcm-dialog #bcm-title{font-size:15px;padding:0}
    .bcm-dialog .bcm-nav button,.bcm-dialog #bcm-filter-tabs button{font-size:12px;overflow-wrap:anywhere}
    .bcm-dialog .bcm-actions{gap:6px}
    .bcm-dialog .bcm-actions button{font-size:14px}
    .bcm-dialog .bcm-pager span{flex-basis:100%;order:-1}
}
@media(max-height:760px){
    .bcm-dialog .bcm-body{padding-block:16px}
    .bcm-dialog .bcm-actions{padding-block:10px}
    .bcm-dialog .bcm-title{font-size:25px;margin-bottom:10px}
    .bcm-dialog textarea{height:clamp(100px,18vh,146px)}
    .bcm-dialog .bcm-group{margin-top:14px;padding-top:12px}
    .bcm-dialog #bcm-filter-tabs{margin-bottom:12px}
}
@media(max-height:550px){
    .bcm-dialog .bcm-peaks,.bcm-compact #bcm-title{display:none}
    .bcm-compact .bcm-rail{padding-block:5px}
    .bcm-dialog .bcm-actions{padding-block:6px}
    .bcm-dialog .bcm-actions .bcm-status{max-height:3em}
}
@media(pointer:coarse){
    .bcm-dialog button,.bcm-dialog input,.bcm-dialog select,.bcm-quick-menu button{min-height:44px}
    .bcm-dialog input,.bcm-dialog select{font-size:16px}
}

/* Bluesky options, follow status and AI preferences. */
.bcm-dialog .bcm-check{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:500;min-height:38px}
.bcm-dialog .bcm-check input{width:18px;height:18px;min-height:0;flex:none;accent-color:var(--bcm-accent);margin:0;padding:0}
.bcm-check .bcm-help{margin:0;font-weight:400}
.bcm-dialog fieldset{border:0;padding:0;margin:12px 0 0;min-width:0}
.bcm-dialog legend{padding:0;font-weight:600}
.bcm-dialog summary{padding:4px 0;cursor:pointer;font-weight:600}
.bcm-dialog details[open] summary{margin-bottom:8px}
.bcm-dialog #bcm-panel-ai select{display:block;width:100%;margin-top:6px}
.bcm-dialog #bcm-panel-ai .bcm-info,.bcm-dialog #bcm-ai-status,.bcm-dialog #bcm-follow-status{margin-top:8px}
.bcm-dialog #bcm-ai-key-message:not(:empty){margin:8px 0}
.bcm-dialog #bcm-ai-remove-key{margin-top:8px}
.bcm-dialog #bcm-ai-topics{height:130px}
.bcm-editors{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:12px}
.bcm-dialog #bcm-history-tabs{margin:12px 0 18px}
.bcm-dialog #bcm-history-tabs button[aria-selected="true"]{color:var(--bcm-accent);background:var(--bcm-wash);border-color:var(--bcm-accent)}
.bcm-dialog #bcm-preview{font-size:16px}
.bcm-dialog .bcm-regex-rule{grid-template-columns:minmax(0,1fr)}
.bcm-dialog .bcm-regex-pattern{min-width:0}
.bcm-dialog .bcm-regex-rule textarea:not(.expanded){height:42px}
.bcm-dialog .bcm-body button{max-width:100%;overflow-wrap:anywhere}
.bcm-dialog .bcm-field-title .bcm-title{margin-bottom:0}
.bcm-dialog #bcm-panel-ai>.bcm-field-title{margin-bottom:16px}
.bcm-dialog #bcm-preview-help{margin-top:7px}
.bcm-dialog .bcm-actions .bcm-status{scrollbar-gutter:stable}
@container(max-width:520px){
    .bcm-dialog .bcm-actions .bcm-status[data-error="true"]{flex-basis:100%}
}
.bcm-dialog .bcm-actions .bcm-status:not(:empty){min-width:0}
@media(pointer:coarse){.bcm-dialog .bcm-check,.bcm-dialog .bcm-nav button{min-height:44px}}
`);
GM_addStyle(`.bcm-ai-hidden{display:none!important}html .bcm-load-paused{position:fixed!important;top:calc(100vh + 96px)!important;left:0!important;transform:none!important}.bcm-ai-panel{box-sizing:border-box;margin:8px;padding:12px;background:#eaf4ff;color:#172b3a;border:1px solid #718899;border-radius:6px;font:14px/1.5 system-ui;overflow-wrap:anywhere}.bcm-ai-panel button{margin:6px 8px 0 0;min-height:40px;padding:8px;background:#fff;color:#172b3a;border:1px solid #718899;border-radius:6px;font:inherit;cursor:pointer}.bcm-ai-panel button:focus-visible{outline:3px solid #0067b4;outline-offset:2px}@media(prefers-color-scheme:dark){.bcm-ai-panel{background:#1e3040;color:#edf4f9}.bcm-ai-panel button{background:#15202b;color:#edf4f9}}`);
