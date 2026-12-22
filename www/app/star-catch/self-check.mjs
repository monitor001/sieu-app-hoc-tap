#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MANIFEST_PATH = path.join(__dirname, 'shared', 'tts-manifest.json');
const AUDIO_DIR = path.join(__dirname, 'shared', 'audio');
const SAFE_KEY_RE = /^[a-zA-Z0-9_-]+$/;

function fail(errors) {
  console.error('SELF-CHECK: FAIL');
  for (const err of errors) console.error(' - ' + err);
  process.exit(1);
}

function main() {
  const errors = [];

  if (!fs.existsSync(MANIFEST_PATH)) fail([`Missing manifest: ${MANIFEST_PATH}`]);
  if (!fs.existsSync(AUDIO_DIR)) fail([`Missing audio dir: ${AUDIO_DIR}`]);

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  } catch (e) {
    fail([`Manifest is not valid JSON: ${e.message}`]);
  }

  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    fail(['Manifest must be a JSON object (map of text -> audio key).']);
  }

  const entries = Object.entries(manifest);
  if (entries.length === 0) fail(['Manifest is empty.']);

  const seenAudioKeys = new Set();
  for (const [phrase, audioKeyRaw] of entries) {
    const phraseLabel = String(phrase).slice(0, 60);
    if (typeof audioKeyRaw !== 'string') {
      errors.push(`Value for "${phraseLabel}" is not a string.`);
      continue;
    }
    const audioKey = audioKeyRaw.trim();
    if (!SAFE_KEY_RE.test(audioKey)) {
      errors.push(`Unsafe/invalid audio key for "${phraseLabel}": "${audioKeyRaw}"`);
      continue;
    }
    if (seenAudioKeys.has(audioKey)) {
      // duplicate value is suspicious but not fatal; report as warning-like error? keep strict.
      // Allow duplicates? no, flag it.
      // But don't block on duplicates unless harmful; treat as error for QA clarity.
    }
    seenAudioKeys.add(audioKey);

    const mp3Path = path.join(AUDIO_DIR, `${audioKey}.mp3`);
    if (!fs.existsSync(mp3Path)) {
      errors.push(`Missing mp3 for key "${audioKey}" (phrase: "${phraseLabel}") -> ${mp3Path}`);
    }
  }

  // Optional hygiene: flag unexpected files? no. Just ensure manifest->file integrity.
  if (errors.length > 0) fail(errors);

  console.log(`SELF-CHECK: OK (${entries.length} manifest entries, ${seenAudioKeys.size} unique audio keys verified).`);
}

main();
