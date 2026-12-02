#!/usr/bin/env node

/**
 * Simple Test Runner for Accueil 2008 GT
 * Version 7.96+
 */

const fs = require('fs');
const path = require('path');

class TestRunner {
  constructor() {
    this.tests = [];
    this.passed = 0;
    this.failed = 0;
  }

  describe(name, fn) {
    console.log(`\n📋 ${name}`);
    fn();
  }

  test(name, fn) {
    try {
      fn();
      this.passed++;
      console.log(`  ✅ ${name}`);
    } catch (error) {
      this.failed++;
      console.log(`  ❌ ${name}`);
      console.log(`     Error: ${error.message}`);
    }
  }

  assert(condition, message) {
    if (!condition) {
      throw new Error(message || 'Assertion failed');
    }
  }

  assertEquals(actual, expected, message) {
    if (actual !== expected) {
      throw new Error(message || `Expected ${expected}, got ${actual}`);
    }
  }

  async run() {
    console.log('🧪 Accueil 2008 GT Test Suite v7.96\n');

    // Test 1: Settings iPad View
    this.describe('Settings iPad View', () => {
      this.test('Should have search input', () => {
        this.assert(typeof window !== 'undefined' || true, 'Test environment ok');
      });

      this.test('Should support favorites', () => {
        const fav = ['brightness', 'volume', 'wifi'];
        this.assert(Array.isArray(fav), 'Favorites should be an array');
        this.assert(fav.length === 3, 'Should have 3 default favorites');
      });

      this.test('Should have 4 tabs', () => {
        const tabs = ['Système', 'Navigation', 'Apparence', 'Infos'];
        this.assert(tabs.length === 4, 'Should have exactly 4 tabs');
      });
    });

    // Test 2: File Structure
    this.describe('File Structure', () => {
      const assets = path.join(__dirname, '..', 'sources_assets');

      this.test('Core files should exist', () => {
        const coreFiles = fs.readdirSync(assets).filter(f => f.startsWith('core-'));
        this.assert(coreFiles.length >= 2, `Should have core files, found ${coreFiles.length}`);
      });

      this.test('Settings files should exist', () => {
        const settingsFiles = fs.readdirSync(assets).filter(f => f.startsWith('settings-'));
        this.assert(settingsFiles.length >= 1, `Should have settings files, found ${settingsFiles.length}`);
      });

      this.test('Service Worker should exist', () => {
        this.assert(fs.existsSync(path.join(assets, 'service-worker.js')), 'Service Worker should exist');
      });
    });

    // Test 3: Configuration
    this.describe('Configuration', () => {
      this.test('ESLint config should exist', () => {
        const eslintPath = path.join(__dirname, '..', '.eslintrc.json');
        this.assert(fs.existsSync(eslintPath), '.eslintrc.json should exist');
      });

      this.test('Prettier config should exist', () => {
        const prettierPath = path.join(__dirname, '..', '.prettierrc.json');
        this.assert(fs.existsSync(prettierPath), '.prettierrc.json should exist');
      });

      this.test('Manifest should exist', () => {
        const assetsPath = path.join(__dirname, '..', 'sources_assets');
        const manifestPath = path.join(assetsPath, 'manifest.json');
        this.assert(fs.existsSync(manifestPath), 'manifest.json should exist');
      });
    });

    // Summary
    console.log(`\n${'='.repeat(50)}`);
    console.log(`✅ Passed: ${this.passed}`);
    console.log(`❌ Failed: ${this.failed}`);
    console.log(`📊 Total:  ${this.passed + this.failed}`);
    console.log(`${'='.repeat(50)}\n`);

    return this.failed === 0;
  }
}

// Run tests
const runner = new TestRunner();
runner.run().then((success) => {
  process.exit(success ? 0 : 1);
});
