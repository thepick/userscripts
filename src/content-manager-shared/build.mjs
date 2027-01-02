// Build locally. Browser sessions load only the single generated userscript.
import {readFileSync, writeFileSync, existsSync, renameSync, unlinkSync, lstatSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname, join, resolve} from 'node:path';
import parse from '../../tests/check-es2015.cjs';
import {createHash} from 'node:crypto';

export function bundle(entryURL, platform, name) {
    const here = dirname(fileURLToPath(entryURL));
    const root = resolve(here, '../..');
    const file = join(root, name);
    const read = path => readFileSync(join(here, path), 'utf8').replace(/\r\n/g, '\n');

    // Compile this project's unaliased, named ES modules into one userscript scope.
    // Dependency order follows native imports. The complete graph must be acyclic.
    function build() {
        const linked = new Map(), visiting = new Set(), chunks = [];
        function visit(file) {
            if (linked.has(file)) return linked.get(file);
            if (visiting.has(file)) throw Error('Circular import at ' + file);
            visiting.add(file);
            const text = read(file), names = new Set();
            // Indenting continuation lines would change string values, including dialog markup.
            const literalLines = new Set();
            const tree = parse(text, 'module', token => {
                if (!['template', 'string'].includes(token.type.label)) return;
                for (let i = token.start; i < token.end; i++) if (text[i] === '\n') literalLines.add(i + 1);
            });
            let start = 0, end = text.length, bodyStarted = false;
            for (const node of tree.body) {
                if (node.type === 'ImportDeclaration') {
                    if (bodyStarted || !/^(?:\.\/(?:ai\/)?|\.\.\/content-manager-shared\/)[a-z-]+\.mjs$/.test(node.source.value) ||
                        (!node.specifiers.length && (platform !== 'bluesky' || file !== 'entry.mjs')))
                        throw Error('Use local imports first in ' + file);
                    const target = node.source.value;
                    const available = visit(target.startsWith('../') ? target : file.slice(0, file.lastIndexOf('/') + 1) + target.slice(2));
                    for (const spec of node.specifiers) {
                        if (spec.type !== 'ImportSpecifier' || spec.imported.name !== spec.local.name ||
                                !available.has(spec.local.name)) throw Error('Invalid import ' + spec.local.name + ' in ' + file);
                    }
                    start = node.end;
                    continue;
                }
                bodyStarted = true;
                if (node.type.startsWith('Export')) {
                    if (node.type !== 'ExportNamedDeclaration' || node.declaration || node.source || node !== tree.body.at(-1))
                        throw Error('End ' + file + ' with a named export list');
                    for (const spec of node.specifiers) {
                        if (spec.exported.name !== spec.local.name) throw Error('Unsupported export alias in ' + file);
                        names.add(spec.local.name);
                    }
                    end = node.start;
                }
            }
            visiting.delete(file);
            linked.set(file, names);
            const body = text.slice(start, end).replace(/^(?=.)/gm, (_, offset) =>
                literalLines.has(start + offset) ? '' : '    ');
            chunks.push('    // ' + file + '\n    ' + body.trim());
            return names;
        }
        if (platform === 'bluesky') chunks.push("    const contentManagerPlatform = 'bluesky';");
        visit('entry.mjs');
        const header = read('header.txt').trimEnd();
        if (!header.startsWith('// ==UserScript==\n') || !header.endsWith('// ==/UserScript=='))
            throw Error('Invalid userscript header');
        const body = chunks.join('\n\n');
        parse(body, 'module'); // reject collisions between private names in the combined scope
        const result = header + "\n\n(function () {\n    'use strict';\n\n" + body + '\n})();\n';
        parse(result);
        return Buffer.from(result);
    }

    function save(bytes) {
        if (!existsSync(file)) return writeFileSync(file, bytes, {flag:'wx'});
        const staged = execFileSync('git', ['show', ':' + name], {cwd:root});
        const temp = file + '.building';
        writeFileSync(temp, bytes, {flag:'wx'});
        try {
            if (!lstatSync(file).isFile() || !readFileSync(file).equals(staged)) {
                throw Error('Generated file has local edits. Preserve them and reconcile with the modules first.');
            }
            renameSync(temp, file);
        } finally {
            if (existsSync(temp)) unlinkSync(temp);
        }
    }

    if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(entryURL)) {
        const mode = process.argv[2] || '--check';
        if (process.argv.length > 3 || !['--check','--write'].includes(mode)) throw Error('Use --check or --write');
        const bytes = build();
        if (!existsSync(file) || !readFileSync(file).equals(bytes)) {
            if (mode !== '--write') throw Error('Generated userscript is out of date. Review changes and run npm run build:' + platform + '.');
            save(bytes);
        }
        if (!readFileSync(file).equals(bytes)) throw Error('Output verification failed');
        console.log(name, createHash('sha256').update(bytes).digest('hex'));
    }
    return build;
}
