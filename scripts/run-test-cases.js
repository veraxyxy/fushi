#!/usr/bin/env node
/**
 * 在 Node 环境运行自动化测试（mock wx 存储）
 * 用法: node scripts/run-test-cases.js [personaId]
 * 示例: node scripts/run-test-cases.js active
 */

const path = require('path');

const store = {};

global.wx = {
  getStorageSync(key) {
    return store[key] !== undefined ? store[key] : '';
  },
  setStorageSync(key, value) {
    store[key] = value;
  },
  clearStorageSync() {
    Object.keys(store).forEach(k => delete store[k]);
  }
};

const { applyTestPersona, getTestPersonaList, PERSONAS } = require('../utils/testPersonas.js');
const { runTestCases } = require('../utils/testRunner.js');

const personaId = process.argv[2] || 'active';

if (!PERSONAS[personaId]) {
  console.error('未知角色:', personaId);
  console.error('可选:', getTestPersonaList().map(p => p.id).join(', '));
  process.exit(1);
}

console.log(`\n=== 加载测试角色: ${PERSONAS[personaId].name} (${personaId}) ===\n`);
applyTestPersona(personaId);

if (personaId === 'empty') {
  console.log('空白角色无自动化用例，请手动验证 welcome 流程。');
  process.exit(0);
}

const summary = runTestCases(personaId);

summary.results.forEach(r => {
  const icon = r.skipped ? '○' : (r.pass ? '✓' : '✗');
  const status = r.skipped ? 'SKIP' : (r.pass ? 'PASS' : 'FAIL');
  console.log(`${icon} [${r.id}] ${status} ${r.name}`);
  if (r.message) console.log(`    ${r.message}`);
});

console.log(`\n--- 结果: ${summary.passed}/${summary.total} 通过, ${summary.skipped} 跳过 ---\n`);
process.exit(summary.allPassed ? 0 : 1);
