const CSS = `
.raf-filtered{display:none!important}
.raf-load-paused{position:fixed!important;top:calc(100vh + 96px)!important;left:0!important;transform:none!important}

/* Shared colors stay local to the userscript, including controls rendered outside the dialog. */
.raf-dialog,.raf-notice,.raf-quick-menu,.raf-quick-feedback{
    --raf-bg:#fff;--raf-fg:#152e2c;--raf-muted:#506864;--raf-line:#d6e0dc;--raf-border:#819c92;
    --raf-soft:#f3f8f5;--raf-accent:#076e5a;--raf-on-accent:#fff;--raf-wash:#cce9dc;--raf-rail:#eaf5ef;
    --raf-danger:#ae392c;--raf-match:#fff0cf;--raf-on-match:#734411;--raf-sun:#f7cf83;
    --raf-far:#b8dfcd;--raf-mid:#81bda8;--raf-water:#0b534b;--raf-reeds:#083e38;--raf-bird:#15584f;
    color-scheme:light;color:var(--raf-fg);background:var(--raf-bg);border:1px solid var(--raf-line);
    font:15px/1.45 "Segoe UI Variable","Segoe UI",system-ui,sans-serif;box-shadow:0 18px 70px #0b233947;
    box-sizing:border-box;border-radius:15px;text-align:left
}
:is(.raf-dialog,.raf-notice,.raf-quick-menu,.raf-quick-feedback)[data-raf-theme="dark"]{
    --raf-bg:#151f25;--raf-fg:#f1f7f5;--raf-muted:#b4c7c8;--raf-line:#33494b;--raf-border:#688587;
    --raf-soft:#1e2c33;--raf-accent:#88e7c2;--raf-on-accent:#0c3530;--raf-wash:#214942;--raf-rail:#102b2e;
    --raf-danger:#ffb7ac;--raf-match:#46341c;--raf-on-match:#ffdb9e;--raf-sun:#b4dad9;
    --raf-far:#274654;--raf-mid:#2b5967;--raf-water:#093735;--raf-reeds:#082623;--raf-bird:#a5dacf;color-scheme:dark
}
.raf-dialog{width:min(1032px,calc(100% - 28px));height:min(728px,calc(100vh - 28px));height:min(728px,calc(100dvh - 28px));max-width:none;max-height:none;padding:0;margin:auto;overflow:hidden}
.raf-dialog::backdrop{background:#071e2c80}
.raf-dialog *{box-sizing:border-box}
.raf-dialog,.raf-quick-menu,.raf-quick-feedback{scrollbar-color:var(--raf-border) var(--raf-bg)}
.raf-body,.raf-rail,.raf-dialog textarea,.raf-actions .raf-status{scrollbar-width:thin}
.raf-rail{scrollbar-color:var(--raf-border) var(--raf-rail)}
.raf-dialog [hidden]{display:none!important}
.raf-shell{display:flex;height:100%;--raf-pad:clamp(22px,3vw,36px)}
.raf-workspace{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0}
.raf-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:28px var(--raf-pad) 22px;scrollbar-gutter:stable}
.raf-dialog h2,.raf-dialog h3,.raf-dialog label{margin:0;color:var(--raf-fg);font:600 17px/1.35 "Segoe UI Variable","Segoe UI",system-ui,sans-serif}
.raf-dialog .raf-title{font-size:32px;letter-spacing:-.8px;font-weight:700;line-height:1.2;margin-bottom:16px}
.raf-dialog button,.raf-dialog input,.raf-dialog textarea,.raf-dialog select{
    min-height:42px;min-width:0;padding:8px 12px;border:1px solid var(--raf-border);border-radius:9px;
    background:var(--raf-bg);color:var(--raf-fg);font:inherit;caret-color:var(--raf-accent)
}
.raf-dialog button{display:inline-flex;align-items:center;justify-content:center;gap:10px;font-weight:600;line-height:1.3;cursor:pointer}
.raf-dialog button:hover:enabled{border-color:var(--raf-accent);background:var(--raf-soft);color:var(--raf-accent)}
.raf-dialog button:disabled{cursor:default;color:var(--raf-muted);background:var(--raf-soft);border-color:var(--raf-line)}
.raf-dialog button.raf-primary:enabled{background:var(--raf-accent);color:var(--raf-on-accent);border-color:transparent}
.raf-dialog button.raf-primary:enabled:hover{filter:brightness(1.08)}
.raf-dialog input,.raf-dialog textarea{display:block;width:100%}
.raf-dialog textarea{height:clamp(132px,22vh,188px);min-height:94px;resize:vertical;font-size:16px;line-height:1.65;padding:11px 15px}
.raf-dialog input::placeholder,.raf-dialog textarea::placeholder{color:var(--raf-muted);opacity:1}
.raf-dialog select{max-width:100%;padding:6px 10px;min-height:38px}
.raf-dialog a{color:var(--raf-accent);text-underline-offset:3px}
.raf-dialog :focus-visible,.raf-notice:focus-visible,.raf-quick-menu button:focus-visible,.raf-quick-feedback button:focus-visible{outline:3px solid var(--raf-accent);outline-offset:2px}
.raf-dialog ::selection{background:var(--raf-accent);color:var(--raf-on-accent)}

/* Main sections and filter lists have separate tab stops. */
.raf-rail{background:var(--raf-rail);width:238px;flex:none;display:flex;flex-direction:column;padding:30px 15px 0;overflow:auto}
.raf-dialog #raf-heading{display:flex;align-items:center;gap:10px;padding:0 3px;font-size:17px;line-height:1.24;font-weight:700;letter-spacing:-.45px;outline:none}
.raf-dialog #raf-heading svg{flex:none}
.raf-nav{display:flex;flex-direction:column;gap:6px;margin:32px 0 12px}
.raf-dialog .raf-nav button{min-height:48px;justify-content:flex-start;gap:11px;padding:10px 12px;border:none;background:transparent;text-align:left}
.raf-dialog .raf-nav svg{flex:none;width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.raf-dialog .raf-nav button[aria-selected="true"]{background:var(--raf-wash);color:var(--raf-accent)}
@media(forced-colors:active){.raf-dialog .raf-nav button[aria-selected="true"]{border:2px solid Highlight}}
.raf-lake{width:calc(100% + 30px);margin:auto -15px 0;display:block;flex:none}
.raf-row,.raf-find,.raf-pager,.raf-field-title,.raf-actions{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
.raf-field-title,.raf-pager,.raf-actions{justify-content:space-between}
.raf-dialog #raf-filter-tabs{gap:2px;border-bottom:1px solid var(--raf-line);margin:0 0 20px}
.raf-dialog #raf-filter-tabs button{background:none;border:0;border-bottom:3px solid transparent;border-radius:0;color:var(--raf-muted);padding:8px 9px 11px;font-size:14px}
.raf-dialog #raf-filter-tabs button:hover:enabled,.raf-dialog #raf-filter-tabs button[aria-selected="true"]{color:var(--raf-accent)}
.raf-dialog #raf-filter-tabs button[aria-selected="true"]{border-color:var(--raf-accent)}
.raf-dialog #raf-filter-tabs button:focus-visible{outline-offset:-3px}
.raf-editor{min-width:0}
.raf-editor label{display:flex;align-items:center;gap:8px}
.raf-editor label::before{content:"−";display:grid;place-items:center;border:2px solid currentColor;box-sizing:border-box;border-radius:50%;width:19px;height:19px;font:700 15px/1 Arial,sans-serif;color:var(--raf-danger)}
.raf-editor :is(label[for="raf-whitelist"],label[for="raf-exceptions"])::before{content:"✓";color:var(--raf-accent);font-size:12px}
.raf-help,.raf-status{font-size:14px;color:var(--raf-muted);margin:5px 0 12px;overflow-wrap:anywhere}
.raf-field-title .raf-help{margin:0;font-variant-numeric:tabular-nums}
.raf-dialog .raf-help code{font:inherit;font-weight:600;color:var(--raf-fg);background:transparent}
.raf-group{margin-top:20px;padding-top:16px;border-top:1px solid var(--raf-line)}
.raf-find{flex-wrap:nowrap;margin-top:10px}
.raf-find button,.raf-actions button{flex:none}
.raf-actions{flex:none;border-top:1px solid var(--raf-line);padding:16px var(--raf-pad)}
.raf-actions .raf-row{margin-left:auto;gap:6px}
.raf-actions button{padding-inline:18px}
.raf-dialog #raf-cancel{background:none;border-color:transparent}
.raf-status{margin:0;white-space:pre-line}
.raf-actions .raf-status{flex:1 1 140px;max-height:4.5em;overflow:auto}
.raf-actions .raf-status:empty{display:none}
.raf-dirty::before{content:"";display:inline-block;width:9px;height:9px;background:#cf871d;border-radius:50%;margin-right:8px}
.raf-result,.raf-info{padding:10px 13px;border-radius:9px;background:var(--raf-soft);color:var(--raf-accent);margin-top:9px}
.raf-result[data-blocked="true"]{background:var(--raf-match);color:var(--raf-on-match)}
.raf-info{margin:0 0 14px}
.raf-status[data-error="true"]{color:var(--raf-danger)}
.raf-history{list-style:none;padding:0;margin:10px 0}
.raf-history li{border-bottom:1px solid var(--raf-line);padding:15px 0;overflow-wrap:anywhere}
.raf-history p{margin:5px 0}
.raf-dialog #raf-history-search{margin-top:8px}
.raf-dialog mark{border-radius:3px;padding:0 2px;background:var(--raf-match);color:var(--raf-on-match);font-weight:700}
.raf-dialog .raf-evidence{white-space:pre-wrap;overflow-wrap:anywhere}
.raf-editor-pages{margin-top:8px}
.raf-editor-pages span{flex-basis:100%;order:-1}
.raf-regex-toolbar{justify-content:flex-start;margin:8px 0 2px}
.raf-regex-rules{margin-top:4px}
.raf-regex-rule{border:1px solid var(--raf-line);border-radius:11px;padding:14px;margin:12px 0;background:var(--raf-soft);display:grid;gap:10px}
.raf-regex-rule-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.raf-regex-number{font-size:15px;font-weight:700}
.raf-regex-rule label{display:grid;align-items:normal;gap:5px;font-size:13px;font-weight:600;color:var(--raf-muted)}
.raf-regex-rule label::before{display:none;content:none}
.raf-regex-rule .raf-regex-option{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--raf-fg)}
.raf-regex-option input[type="checkbox"]{width:17px;height:17px;min-height:0;padding:0;margin:0;accent-color:var(--raf-accent);flex:none}
.raf-regex-controls{display:grid;grid-template-columns:minmax(120px,1fr) minmax(150px,1fr);gap:10px;align-items:end}
.raf-regex-control{min-width:0}
.raf-regex-control select{width:100%;color:var(--raf-fg)}
.raf-dialog .raf-regex-rule textarea:not(.expanded){height:42px}
.raf-regex-pattern textarea{scroll-margin-block:10px;width:100%;min-height:42px;height:42px;padding:9px 12px;font:14px/1.5 Consolas,ui-monospace,monospace;resize:vertical;white-space:pre;overflow-x:auto}
.raf-regex-pattern textarea.expanded{min-height:96px;height:auto}
.raf-regex-remove{min-height:38px;padding:6px 12px;flex:none}
.raf-regex-empty{border:1px dashed var(--raf-border);border-radius:10px;padding:18px;text-align:left}

/* Post actions can also open from inside the modal. */
.raf-notice,.raf-quick-menu,.raf-quick-feedback{position:fixed;z-index:2147483647;max-width:min(390px,calc(100vw - 24px));overflow-wrap:anywhere;padding:12px 16px}
.raf-notice{bottom:16px;right:16px;cursor:pointer}
.raf-quick-menu{display:grid;gap:2px;padding:6px;max-height:calc(100vh - 16px);overflow:auto;overscroll-behavior:contain}
.raf-quick-menu button,.raf-quick-feedback button{display:block;min-height:36px;color:inherit;background:transparent;border:1px solid transparent;border-radius:8px;padding:7px 11px;cursor:pointer;font:inherit;text-align:left;overflow-wrap:anywhere;white-space:normal}
.raf-quick-menu button:hover:enabled,.raf-quick-feedback button:hover:enabled{background:var(--raf-wash);color:var(--raf-accent)}
.raf-quick-menu button:focus-visible,.raf-quick-feedback button:focus-visible{outline-offset:-3px}
.raf-quick-feedback{bottom:12px;left:12px;max-height:50vh;overflow:auto}
.raf-quick-feedback div{padding:4px}
.raf-quick-feedback button{display:inline-flex;font-weight:600;color:var(--raf-accent);margin-inline-start:6px}

/* Adapt to the dialog's own width, including a narrow window on a wide page. */
.raf-dialog{container-type:inline-size}
.raf-compact .raf-shell{flex-direction:column;--raf-pad:18px}
.raf-compact .raf-rail{width:100%;padding:13px var(--raf-pad) 10px;gap:9px;max-height:36%;overflow:auto}
.raf-compact #raf-heading{padding:0}
.raf-compact #raf-heading svg{width:30px;height:30px}
.raf-compact .raf-lake{display:none}
.raf-compact .raf-nav{margin:0;flex-direction:row;gap:4px;flex-wrap:wrap}
.raf-compact .raf-nav button{min-height:40px;padding:8px 12px;gap:7px}
.raf-compact .raf-body{padding-block:18px}
.raf-compact .raf-title{font-size:25px;margin-bottom:12px}
.raf-compact .raf-actions{padding-block:11px}
@container(max-width:940px){
    .raf-shell{--raf-pad:20px}
    .raf-rail{width:216px;padding-inline:12px}
    .raf-lake{margin-inline:-12px;width:calc(100% + 24px)}
    .raf-dialog #raf-heading{font-size:16px;gap:8px}
    .raf-dialog .raf-nav button{font-size:14px;padding-inline:10px}
    .raf-dialog #raf-filter-tabs button{padding-inline:6px}
}
@container(max-width:660px){
    .raf-dialog #raf-filter-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:15px}
    .raf-dialog #raf-filter-tabs button{padding:6px 2px;font-size:13px}
    .raf-dialog .raf-nav svg{display:none}
    .raf-dialog .raf-rail{padding-inline:12px}
    .raf-dialog .raf-nav{display:grid;grid-template-columns:auto auto auto}
    .raf-dialog .raf-nav button{font-size:13px;padding:7px 4px;justify-content:center;text-align:center}
    .raf-dialog .raf-actions button{padding:7px 11px}
    .raf-dialog .raf-body{scrollbar-gutter:auto}
    .raf-dialog .raf-shell{--raf-pad:14px}
    .raf-dialog .raf-find button{font-size:14px;padding-inline:9px}
    .raf-dialog .raf-help,.raf-dialog .raf-status{font-size:13px}
    .raf-dialog .raf-field-title{gap:6px}
    .raf-regex-controls{grid-template-columns:1fr}
}
@container(max-width:380px){
    .raf-dialog #raf-heading{font-size:15px;padding:0}
    .raf-dialog .raf-nav button,.raf-dialog #raf-filter-tabs button{font-size:12px;overflow-wrap:anywhere}
    .raf-dialog .raf-actions{gap:6px}
    .raf-dialog .raf-actions button{font-size:14px}
    .raf-dialog .raf-pager span{flex-basis:100%;order:-1}
}
@media(max-height:760px){
    .raf-dialog .raf-body{padding-block:16px}
    .raf-dialog .raf-actions{padding-block:10px}
    .raf-dialog .raf-title{font-size:25px;margin-bottom:10px}
    .raf-dialog textarea{height:clamp(100px,18vh,146px)}
    .raf-dialog .raf-group{margin-top:14px;padding-top:12px}
    .raf-dialog #raf-filter-tabs{margin-bottom:12px}
}
@media(max-height:550px){
    .raf-dialog .raf-lake,.raf-compact #raf-heading{display:none}
    .raf-compact .raf-rail{padding-block:5px}
    .raf-dialog .raf-actions{padding-block:6px}
    .raf-dialog .raf-actions .raf-status{max-height:3em}
}
@media(pointer:coarse){
    .raf-dialog button,.raf-dialog input,.raf-dialog select,.raf-quick-menu button{min-height:44px}
    .raf-dialog input,.raf-dialog select{font-size:16px}
}
`;

export { CSS };
