#!/usr/bin/env node
// ds-check: verificador do método DS-first da Yowpi. Um arquivo, sem dependências.
//
//   node ds-check.mjs                    confere o projeto contra ds-baseline.json (CI)
//   node ds-check.mjs --update-baseline  grava a contagem atual (só deixa diminuir)
//   node ds-check.mjs --report [arq.md]  auditoria completa em Markdown
//   node ds-check.mjs --catalog          regrava o catálogo em <uiDir>/README.md
//   node ds-check.mjs --json             achados em JSON
//   node ds-check.mjs --hook             PreToolUse do Claude Code (JSON no stdin)
//
// O projeto liga o método com um ds.config.json na raiz. Sem ele, nada roda.
// Escape por linha: comentário `ds-allow: <regra> <motivo>` na linha ou na de cima.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

export const VERSION = "1.0.0";

const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const COLOR_PREFIX =
  "bg|text|border|ring|ring-offset|fill|stroke|from|to|via|outline|decoration|divide|shadow|accent|caret|placeholder";

// everywhere: vale também dentro de ui/. As outras só valem fora de ui/.
export const RULES = {
  "fonte-arbitraria": {
    everywhere: true,
    re: /\btext-\[\d*\.?\d+(?:px|rem|em)\]/g,
    fix: "use um token de tamanho (text-xs, text-sm ou um token do @theme). Tamanho novo entra no @theme, não na tela.",
  },
  "cor-crua": {
    everywhere: true,
    re: new RegExp(
      `\\b(?:${COLOR_PREFIX})-(?:(?:${PALETTE})-\\d{2,3}|\\[#[0-9a-fA-F]{3,8}\\])(?:\\/\\d+)?`,
      "g",
    ),
    fix: "use um token semântico (primary, destructive, success, warning, info, muted...). Cor nova entra no @theme.",
  },
  "elemento-nativo": {
    everywhere: false,
    re: /<(button|input|select|textarea)\b/g,
    fix: "use o componente de ui/ (Button, Input, Select, Textarea...). Se nenhum serve, crie ou estenda o componente em ui/ antes de usar na tela.",
  },
  "z-global": {
    everywhere: false,
    re: /\bz-(?:\d+|\[\d+\])/g,
    fix: "camada fixa global usa a escala de z-index do @theme (z-sticky, z-drawer, z-overlay, z-toast).",
  },
};

const DEFAULTS = {
  srcDir: "src",
  uiDir: "src/components/ui",
  extensions: [".tsx", ".jsx"],
  ignore: ["__tests__", ".test.", ".spec.", ".stories.", "node_modules", ".next"],
  rules: Object.keys(RULES),
  baseline: "ds-baseline.json",
  minRepeat: 2,
};

const posix = (p) => p.split(sep).join("/");

export function findRoot(start) {
  let dir = resolve(start);
  for (;;) {
    if (existsSync(join(dir, "ds.config.json"))) return dir;
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

export function loadConfig(root) {
  const user = JSON.parse(readFileSync(join(root, "ds.config.json"), "utf8"));
  return { ...DEFAULTS, ...user };
}

function inScope(relPath, cfg) {
  const p = posix(relPath);
  if (!cfg.extensions.some((e) => p.endsWith(e))) return false;
  if (!p.startsWith(cfg.srcDir.replace(/\/$/, "") + "/")) return false;
  return !cfg.ignore.some((frag) => p.includes(frag));
}

const inUi = (relPath, cfg) => posix(relPath).startsWith(cfg.uiDir.replace(/\/$/, "") + "/");

// Achados de um texto. relPath decide se as regras "fora de ui/" valem.
export function scanText(text, relPath, cfg) {
  const findings = [];
  const allows = [];
  const ui = inUi(relPath, cfg);
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const allow = /ds-allow:\s*([a-z-]+)\s*(.*)/.exec(line);
    if (allow) allows.push({ file: relPath, line: i + 1, rule: allow[1], reason: allow[2].replace(/\*\/\}?\s*$/, "").trim() });
    const trimmed = line.trimStart();
    if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) continue;
    for (const name of cfg.rules) {
      const rule = RULES[name];
      if (!rule || (ui && !rule.everywhere)) continue;
      rule.re.lastIndex = 0;
      let m;
      while ((m = rule.re.exec(line))) {
        if (name === "z-global" && !/\bfixed\b/.test(line)) continue;
        if (name === "elemento-nativo" && m[1] === "input") {
          const tag = lines.slice(i, i + 12).join("\n").slice(m.index);
          const end = tag.indexOf(">");
          if (/type=["']hidden["']/.test(end === -1 ? tag : tag.slice(0, end))) continue;
        }
        const allowed = [line, lines[i - 1] || ""].some((l) => {
          const a = /ds-allow:\s*([a-z-]+)\s+\S/.exec(l);
          return a && a[1] === name;
        });
        if (allowed) continue;
        findings.push({ file: relPath, line: i + 1, rule: name, match: m[0] });
      }
    }
  }
  return { findings, allows };
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function projectFiles(root, cfg) {
  const base = join(root, cfg.srcDir);
  if (!existsSync(base)) return [];
  return walk(base)
    .map((f) => relative(root, f))
    .filter((f) => inScope(f, cfg))
    .sort();
}

export function scanProject(root, cfg) {
  const findings = [];
  const allows = [];
  const files = projectFiles(root, cfg);
  for (const file of files) {
    const r = scanText(readFileSync(join(root, file), "utf8"), posix(file), cfg);
    findings.push(...r.findings);
    allows.push(...r.allows);
  }
  return { findings, allows, files };
}

const countByRule = (findings, cfg) =>
  Object.fromEntries(cfg.rules.map((r) => [r, findings.filter((f) => f.rule === r).length]));

// ---------- catálogo de ui/ ----------

function uiModules(root, cfg) {
  const base = join(root, cfg.uiDir);
  if (!existsSync(base)) return [];
  return walk(base)
    .filter((f) => /\.(tsx|ts|jsx)$/.test(f) && !/\.(test|spec|stories)\./.test(f))
    .map((f) => {
      const text = readFileSync(f, "utf8");
      const names = new Set();
      for (const m of text.matchAll(/export\s+(?:async\s+)?(?:function|const|class)\s+([A-Za-z0-9_]+)/g)) names.add(m[1]);
      for (const m of text.matchAll(/export\s*\{([^}]+)\}/g))
        for (const part of m[1].split(",")) {
          const n = part.trim().split(/\s+as\s+/).pop().trim();
          if (n && !n.startsWith("type ")) names.add(n);
        }
      return { path: posix(relative(join(root, cfg.uiDir), f)), exports: [...names].sort() };
    })
    .sort((a, b) => a.path.localeCompare(b.path));
}

const CAT_START = "<!-- ds-catalog:start (gerado por ds-check --catalog; não edite à mão) -->";
const CAT_END = "<!-- ds-catalog:end -->";

function catalogBlock(root, cfg) {
  const rows = uiModules(root, cfg).map((m) => `| \`${m.path}\` | ${m.exports.join(", ") || "—"} |`);
  return [CAT_START, "", "| Módulo | Exports |", "|---|---|", ...rows, "", CAT_END].join("\n");
}

function catalogState(root, cfg) {
  const file = join(root, cfg.uiDir, "README.md");
  const want = catalogBlock(root, cfg);
  const text = existsSync(file) ? readFileSync(file, "utf8") : "";
  const s = text.indexOf(CAT_START);
  const e = text.indexOf(CAT_END);
  const have = s !== -1 && e !== -1 ? text.slice(s, e + CAT_END.length) : null;
  return { file, text, want, have, s, e };
}

function writeCatalog(root, cfg) {
  const c = catalogState(root, cfg);
  const next =
    c.have !== null
      ? c.text.slice(0, c.s) + c.want + c.text.slice(c.e + CAT_END.length)
      : (c.text ? c.text.replace(/\s*$/, "\n\n") : "# Design system\n\n") + c.want + "\n";
  writeFileSync(c.file, next);
  return c.file;
}

// ---------- candidatos a componente ----------

// className literal com 5+ classes que se repete igual em minRepeat+ lugares fora de ui/.
function repeatedPatterns(root, cfg, files) {
  const groups = new Map();
  for (const file of files) {
    if (inUi(file, cfg)) continue;
    const lines = readFileSync(join(root, file), "utf8").split("\n");
    lines.forEach((line, i) => {
      for (const m of line.matchAll(/className=(?:"([^"]+)"|\{`([^`$]+)`\})/g)) {
        const classes = (m[1] || m[2]).trim().split(/\s+/);
        if (classes.length < 5) continue;
        const key = [...classes].sort().join(" ");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(`${posix(file)}:${i + 1}`);
      }
    });
  }
  return [...groups.entries()]
    .filter(([, where]) => where.length >= cfg.minRepeat)
    .sort((a, b) => b[1].length - a[1].length);
}

function importers(root, cfg, files) {
  const mods = uiModules(root, cfg);
  const uiAlias = cfg.uiDir.replace(/^src\//, "");
  const counts = new Map(mods.map((m) => [m.path, 0]));
  for (const file of files) {
    const text = readFileSync(join(root, file), "utf8");
    for (const m of mods) {
      const stem = m.path.replace(/\.(tsx|ts|jsx)$/, "");
      if (posix(file).endsWith(`${cfg.uiDir}/${m.path}`)) continue;
      if (text.includes(`${uiAlias}/${stem}"`) || text.includes(`${uiAlias}/${stem}'`)) counts.set(m.path, counts.get(m.path) + 1);
      else if (inUi(file, cfg) && new RegExp(`from ["']\\./${stem.split("/").pop()}["']`).test(text)) counts.set(m.path, counts.get(m.path) + 1);
    }
  }
  return mods.map((m) => ({ ...m, importers: counts.get(m.path) }));
}

function report(root, cfg) {
  const { findings, allows, files } = scanProject(root, cfg);
  const counts = countByRule(findings, cfg);
  const out = [];
  out.push("# Auditoria do design system", "");
  out.push(`Gerado por ds-check ${VERSION}. ${files.length} arquivos em \`${cfg.srcDir}/\`.`, "");
  out.push("## Resumo", "", "| Regra | Ocorrências | Como corrigir |", "|---|---|---|");
  for (const r of cfg.rules) out.push(`| \`${r}\` | ${counts[r]} | ${RULES[r].fix} |`);
  out.push("", "## Arquivos com mais achados", "", "| Arquivo | Achados |", "|---|---|");
  const perFile = new Map();
  for (const f of findings) perFile.set(f.file, (perFile.get(f.file) || 0) + 1);
  for (const [file, n] of [...perFile.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40)) out.push(`| \`${file}\` | ${n} |`);
  out.push("", "## Padrões repetidos sem componente", "");
  out.push(`Mesmo conjunto de classes (5 ou mais) em ${cfg.minRepeat}+ lugares fora de \`${cfg.uiDir}/\`. Cada linha é candidata a componente ou variante.`, "");
  out.push("| Vezes | Classes | Onde |", "|---|---|---|");
  for (const [key, where] of repeatedPatterns(root, cfg, files).slice(0, 50))
    out.push(`| ${where.length} | \`${key}\` | ${where.slice(0, 4).join(", ")}${where.length > 4 ? ", ..." : ""} |`);
  out.push("", `## Inventário de \`${cfg.uiDir}/\``, "", "| Módulo | Importadores | Exports |", "|---|---|---|");
  for (const m of importers(root, cfg, files).sort((a, b) => b.importers - a.importers))
    out.push(`| \`${m.path}\` | ${m.importers} | ${m.exports.join(", ") || "—"} |`);
  out.push("", "## Exceções declaradas (`ds-allow`)", "");
  if (!allows.length) out.push("Nenhuma.");
  else {
    out.push("| Onde | Regra | Motivo |", "|---|---|---|");
    for (const a of allows) out.push(`| \`${a.file}:${a.line}\` | \`${a.rule}\` | ${a.reason || "**sem motivo**"} |`);
  }
  out.push("", "## Achados por arquivo", "");
  let last = "";
  for (const f of findings) {
    if (f.file !== last) out.push("", `### \`${f.file}\``, "");
    last = f.file;
    out.push(`- linha ${f.line}: \`${f.rule}\` \`${f.match}\``);
  }
  return out.join("\n") + "\n";
}

// ---------- modos ----------

function readBaseline(root, cfg) {
  const file = join(root, cfg.baseline);
  if (!existsSync(file)) return {};
  return JSON.parse(readFileSync(file, "utf8")).limites || {};
}

function check(root, cfg, json) {
  const { findings, allows } = scanProject(root, cfg);
  const counts = countByRule(findings, cfg);
  const limits = readBaseline(root, cfg);
  const cat = catalogState(root, cfg);
  const staleCatalog = existsSync(join(root, cfg.uiDir)) && cat.have !== cat.want;
  if (json) {
    console.log(JSON.stringify({ version: VERSION, counts, limits, staleCatalog, findings, allows }, null, 2));
    return;
  }
  let failed = false;
  for (const r of cfg.rules) {
    const limit = limits[r] || 0;
    const mark = counts[r] > limit ? "FALHOU" : "ok";
    console.log(`${mark.padEnd(7)} ${r.padEnd(18)} ${counts[r]} (limite ${limit})`);
    if (counts[r] > limit) {
      failed = true;
      const list = findings.filter((f) => f.rule === r);
      for (const f of list.slice(0, 25)) console.log(`          ${f.file}:${f.line}  ${f.match}`);
      if (list.length > 25) console.log(`          ... e mais ${list.length - 25}. Lista inteira: --report`);
      console.log(`          Correção: ${RULES[r].fix}`);
    } else if (counts[r] < limit) {
      console.log(`          Abaixo do limite: rode --update-baseline para travar o ganho.`);
    }
  }
  if (staleCatalog) {
    failed = true;
    console.log(`FALHOU  catalogo            ${cfg.uiDir}/README.md não bate com os componentes. Rode: node ds-check.mjs --catalog`);
  }
  const noReason = allows.filter((a) => !a.reason);
  if (noReason.length) {
    failed = true;
    for (const a of noReason) console.log(`FALHOU  ds-allow sem motivo  ${a.file}:${a.line}`);
  }
  console.log(`${allows.length} exceção(ões) ds-allow.`);
  process.exit(failed ? 1 : 0);
}

function updateBaseline(root, cfg, allowIncrease) {
  const counts = countByRule(scanProject(root, cfg).findings, cfg);
  const old = readBaseline(root, cfg);
  const file = join(root, cfg.baseline);
  if (existsSync(file) && !allowIncrease) {
    const up = cfg.rules.filter((r) => counts[r] > (old[r] || 0));
    if (up.length) {
      console.error(`O limite só diminui. Subiram: ${up.join(", ")}. Corrija, ou passe --allow-increase com aprovação registrada.`);
      process.exit(1);
    }
  }
  writeFileSync(file, JSON.stringify({ nota: "Limites do ds-check. Só diminuem; a meta é zero.", limites: counts }, null, 2) + "\n");
  console.log(`${cfg.baseline}: ${JSON.stringify(counts)}`);
}

// PreToolUse: barra a edição que aumenta o número de achados do arquivo.
function hook() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    process.exit(0);
  }
  const ti = input.tool_input || {};
  const filePath = ti.file_path;
  if (!filePath) process.exit(0);
  const root = findRoot(dirname(resolve(input.cwd || ".", filePath)));
  if (!root) process.exit(0);
  let cfg;
  try {
    cfg = loadConfig(root);
  } catch {
    process.exit(0);
  }
  const relPath = posix(relative(root, resolve(input.cwd || ".", filePath)));
  if (!inScope(relPath, cfg)) process.exit(0);

  const abs = join(root, relPath);
  const before = existsSync(abs) ? readFileSync(abs, "utf8") : "";
  let after = before;
  if (typeof ti.content === "string") after = ti.content;
  else {
    const edits = Array.isArray(ti.edits) ? ti.edits : [ti];
    for (const e of edits) {
      if (typeof e.old_string !== "string" || typeof e.new_string !== "string") continue;
      after = e.replace_all ? after.split(e.old_string).join(e.new_string) : after.replace(e.old_string, () => e.new_string);
    }
  }
  const a = scanText(before, relPath, cfg).findings;
  const b = scanText(after, relPath, cfg).findings;
  const worse = cfg.rules.filter((r) => b.filter((f) => f.rule === r).length > a.filter((f) => f.rule === r).length);
  if (!worse.length) process.exit(0);

  const seen = new Set(a.map((f) => `${f.rule}|${f.match}`));
  const msg = [`ds-check: esta edição em ${relPath} foge do design system.`];
  for (const r of worse) {
    const fresh = b.filter((f) => f.rule === r && !seen.has(`${f.rule}|${f.match}`));
    const show = (fresh.length ? fresh : b.filter((f) => f.rule === r)).slice(0, 8);
    msg.push(`- ${r}: ${show.map((f) => `${f.match} (linha ${f.line})`).join(", ")}`);
    msg.push(`  ${RULES[r].fix}`);
  }
  msg.push(`Catálogo dos componentes: ${cfg.uiDir}/README.md. Exceção legítima: comentário "ds-allow: <regra> <motivo>" na linha de cima.`);
  console.error(msg.join("\n"));
  process.exit(2);
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("--version")) return console.log(VERSION);
  if (args.includes("--hook")) return hook();
  const root = findRoot(process.cwd());
  if (!root) {
    console.error("ds.config.json não encontrado. Crie um na raiz do projeto (veja a skill sauce:ds-first).");
    process.exit(2);
  }
  const cfg = loadConfig(root);
  if (args.includes("--update-baseline")) return updateBaseline(root, cfg, args.includes("--allow-increase"));
  if (args.includes("--catalog")) return console.log(`Catálogo gravado em ${relative(root, writeCatalog(root, cfg))}`);
  const i = args.indexOf("--report");
  if (i !== -1) {
    const md = report(root, cfg);
    const target = args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : null;
    if (target) writeFileSync(resolve(target), md);
    else process.stdout.write(md);
    return;
  }
  check(root, cfg, args.includes("--json"));
}

main();
