/**
 * Minimal deterministic YAML subset parser (zero external dependencies).
 * Supports nested maps, string lists, and lists of maps used in data/projects.yaml.
 */

function parseScalar(raw) {
  const s = raw.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return s;
}

function splitKeyVal(text) {
  const idx = text.indexOf(':');
  if (idx === -1) return null;
  const key = text.slice(0, idx).trim();
  const rest = text.slice(idx + 1).trim();
  return { key, rest };
}

export function parseYaml(source) {
  const lines = source
    .split(/\r?\n/)
    .map((line) => {
      const stripped = line.replace(/\s+#.*$/, '');
      const indent = stripped.search(/\S/);
      return { indent, trimmed: stripped.trim() };
    })
    .filter((l) => l.trimmed.length > 0 && !l.trimmed.startsWith('#'));

  let pos = 0;

  function parseBlock(expectedIndent) {
    if (pos >= lines.length) return {};
    if (lines[pos].trimmed.startsWith('- ')) {
      return parseSequence(expectedIndent);
    }
    return parseMap(expectedIndent);
  }

  function parseMap(minIndent) {
    const obj = {};
    while (pos < lines.length) {
      const cur = lines[pos];
      if (cur.indent < minIndent || cur.trimmed.startsWith('- ')) break;
      const kv = splitKeyVal(cur.trimmed);
      if (!kv) {
        pos += 1;
        continue;
      }
      pos += 1;
      if (kv.rest.length > 0) {
        obj[kv.key] = parseScalar(kv.rest);
      } else if (pos < lines.length && lines[pos].indent > cur.indent) {
        obj[kv.key] = parseBlock(lines[pos].indent);
      } else {
        obj[kv.key] = null;
      }
    }
    return obj;
  }

  function parseSequence(seqIndent) {
    const arr = [];
    while (pos < lines.length) {
      const cur = lines[pos];
      if (cur.indent !== seqIndent || !cur.trimmed.startsWith('- ')) break;
      const afterDash = cur.trimmed.slice(2).trim();
      pos += 1;

      const kv = splitKeyVal(afterDash);
      if (kv && !afterDash.startsWith('"') && !afterDash.startsWith("'")) {
        const item = {};
        if (kv.rest.length > 0) {
          item[kv.key] = parseScalar(kv.rest);
        } else if (pos < lines.length && lines[pos].indent > seqIndent + 2) {
          item[kv.key] = parseBlock(lines[pos].indent);
        }
        if (pos < lines.length && lines[pos].indent > seqIndent && !lines[pos].trimmed.startsWith('- ')) {
          const restMap = parseMap(lines[pos].indent);
          Object.assign(item, restMap);
        }
        arr.push(item);
      } else {
        arr.push(parseScalar(afterDash));
      }
    }
    return arr;
  }

  return parseBlock(0);
}
