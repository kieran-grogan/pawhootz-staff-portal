import fs from 'node:fs';
import path from 'node:path';

const parseEnvLine = (line) => {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) return null;
  const eqIndex = trimmed.indexOf('=');
  if (eqIndex === -1) return null;
  const key = trimmed.slice(0, eqIndex).trim();
  if (!key) return null;
  let value = trimmed.slice(eqIndex + 1).trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  return { key, value };
};

export const loadEnvFiles = (cwd = process.cwd(), filenames = ['.env.local', '.env']) => {
  for (const filename of filenames) {
    const filepath = path.join(cwd, filename);
    if (!fs.existsSync(filepath)) continue;
    const content = fs.readFileSync(filepath, 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const parsed = parseEnvLine(line);
      if (!parsed) continue;
      if (process.env[parsed.key] === undefined) {
        process.env[parsed.key] = parsed.value;
      }
    }
  }
};

export const getFirstEnv = (keys) => {
  for (const key of keys) {
    const raw = process.env[key];
    if (typeof raw === 'string' && raw.trim()) return raw.trim();
  }
  return '';
};

export const requireEnv = (keys, label) => {
  const value = getFirstEnv(keys);
  if (!value) {
    const keyList = keys.join(', ');
    throw new Error(`Missing ${label}. Set one of: ${keyList}`);
  }
  return value;
};

export const redact = (value) => {
  if (!value) return '';
  if (value.length <= 8) return '<redacted>';
  return `${value.slice(0, 4)}…${value.slice(-4)}`;
};

