#!/usr/bin/env node
/**
 * Omnivas Public Token-Waste Benchmark (Zero Dependencies, Node 18+)
 *
 * Measures how many input, output, and hidden reasoning tokens a cloud LLM API
 * consumes on 10 deterministic math/algebra prompts that a client-side AST
 * pre-solver handles locally with 0 cloud LLM tokens.
 *
 * Usage:
 *   node benchmarks/measure_reasoning_tokens.mjs --dry-run
 *   OPENAI_API_KEY=sk-...   node benchmarks/measure_reasoning_tokens.mjs --provider openai --model o3-mini
 *   GEMINI_API_KEY=AIza...  node benchmarks/measure_reasoning_tokens.mjs --provider gemini --model gemini-2.5-pro
 *   ANTHROPIC_API_KEY=sk-... node benchmarks/measure_reasoning_tokens.mjs --provider anthropic --model claude-sonnet-4-20250514
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const prompts = JSON.parse(fs.readFileSync(path.join(__dirname, 'prompts.json'), 'utf8'));

const args = process.argv.slice(2);
const getFlag = (name, fallback = null) => {
  const idx = args.indexOf(`--${name}`);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
};

const dryRun = args.includes('--dry-run');
const provider = (getFlag('provider') || (process.env.OPENAI_API_KEY ? 'openai' : process.env.GEMINI_API_KEY ? 'gemini' : process.env.ANTHROPIC_API_KEY ? 'anthropic' : '')).toLowerCase();
const defaultModels = {
  openai: 'o3-mini',
  gemini: 'gemini-2.5-pro',
  anthropic: 'claude-sonnet-4-20250514'
};
const model = getFlag('model', defaultModels[provider] || '');

if (dryRun || !provider) {
  console.log('\nOmnivas Deterministic Prompt Suite (10 prompts)');
  console.log('Verify locally at https://omnivas.ai with DevTools Network tab open (0 cloud LLM calls).\n');
  console.table(prompts.map((p, i) => ({ '#': i + 1, Category: p.category, Prompt: p.prompt, Expected: p.expected, 'Local AST Cloud Tokens': 0 })));
  if (!dryRun) {
    console.log('To measure your own cloud LLM token usage, set OPENAI_API_KEY, GEMINI_API_KEY, or ANTHROPIC_API_KEY and re-run.');
    console.log('Example: OPENAI_API_KEY=sk-... node benchmarks/measure_reasoning_tokens.mjs --provider openai --model o3-mini\n');
  }
  process.exit(0);
}

async function callProvider(promptText) {
  if (provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: promptText }] })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
    const u = data.usage || {};
    return {
      inputTokens: u.prompt_tokens || 0,
      reasoningTokens: u.completion_tokens_details?.reasoning_tokens || 0,
      outputTokens: u.completion_tokens || 0,
      totalTokens: u.total_tokens || 0
    };
  }

  if (provider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
    const u = data.usageMetadata || {};
    return {
      inputTokens: u.promptTokenCount || 0,
      reasoningTokens: u.thoughtsTokenCount || 0,
      outputTokens: u.candidatesTokenCount || 0,
      totalTokens: u.totalTokenCount || 0
    };
  }

  if (provider === 'anthropic') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({ model, max_tokens: 1024, messages: [{ role: 'user', content: promptText }] })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
    const u = data.usage || {};
    return {
      inputTokens: u.input_tokens || 0,
      reasoningTokens: 0,
      outputTokens: u.output_tokens || 0,
      totalTokens: (u.input_tokens || 0) + (u.output_tokens || 0)
    };
  }

  throw new Error(`Unsupported provider: ${provider}`);
}

const rows = [];
let sumInput = 0;
let sumReasoning = 0;
let sumOutput = 0;
let sumTotal = 0;

console.log(`\nRunning 10 deterministic prompts against ${provider} (${model})...\n`);
for (const item of prompts) {
  const usage = await callProvider(item.prompt);
  sumInput += usage.inputTokens;
  sumReasoning += usage.reasoningTokens;
  sumOutput += usage.outputTokens;
  sumTotal += usage.totalTokens;
  rows.push({
    Prompt: item.prompt,
    'Input Tok': usage.inputTokens,
    'Reasoning Tok': usage.reasoningTokens,
    'Output Tok': usage.outputTokens,
    'Total LLM Tok': usage.totalTokens,
    'Local AST Cloud Tok': 0
  });
}

console.table(rows);
console.log(`TOTAL Cloud LLM Tokens (${provider}/${model}): ${sumTotal} (Input: ${sumInput}, Hidden Reasoning: ${sumReasoning}, Output: ${sumOutput})`);
console.log('TOTAL Cloud LLM Tokens (Omnivas Local AST Pre-Solver): 0\n');
