import test from 'node:test';
import assert from 'node:assert/strict';
import { getPlatformProfile, SUPPORTED_UI_LANGUAGES } from '../src/config/platformProfiles';
import { readWorkspaceProfileSetting, writeWorkspaceProfileSetting } from '../src/utils/workspaceProfile';

test('provides role-specific simple and advanced platform profiles', () => {
  assert.equal(getPlatformProfile('merchant').complexity, 'simple');
  assert.ok(getPlatformProfile('merchant').enabledModules.includes('scam-shield'));
  assert.ok(getPlatformProfile('farmer').enabledModules.includes('mandi-beejak-preview'));
  assert.ok(getPlatformProfile('storage').enabledModules.includes('bag-billing-preview'));
  assert.ok(getPlatformProfile('tailor').enabledModules.includes('measurements'));
  assert.ok(getPlatformProfile('transport').enabledModules.includes('bilty-cost-preview'));
  assert.ok(getPlatformProfile('property').enabledModules.includes('commission-preview'));
  assert.ok(getPlatformProfile('barter').enabledModules.includes('in-kind-exchange'));
  assert.equal(getPlatformProfile('bank').complexity, 'advanced');
});

test('includes at least one RTL and one regional multilingual UI locale', () => {
  assert.ok(SUPPORTED_UI_LANGUAGES.includes('ur-PK'));
  assert.ok(SUPPORTED_UI_LANGUAGES.includes('sd-PK'));
  assert.ok(SUPPORTED_UI_LANGUAGES.includes('ar-SA'));
  assert.ok(SUPPORTED_UI_LANGUAGES.length >= 10);
});

test('stores workspace names and language independently for each role', () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  };

  writeWorkspaceProfileSetting(storage, 'SHOP', 'name', 'Sakrand Store');
  writeWorkspaceProfileSetting(storage, 'SHOP', 'language', 'ur');
  writeWorkspaceProfileSetting(storage, 'KISAN', 'name', 'Jamali Farm');

  assert.equal(readWorkspaceProfileSetting(storage, 'SHOP', 'name', 'Default Shop'), 'Sakrand Store');
  assert.equal(readWorkspaceProfileSetting(storage, 'SHOP', 'language', 'sd'), 'ur');
  assert.equal(readWorkspaceProfileSetting(storage, 'KISAN', 'name', 'Farm'), 'Jamali Farm');
  assert.equal(readWorkspaceProfileSetting(storage, 'KISAN', 'language', 'sd'), 'sd');
});

test('uses the fallback when a stored profile setting is blank', () => {
  const storage = {
    getItem: () => '   ',
    setItem: () => undefined,
  };

  assert.equal(readWorkspaceProfileSetting(storage, 'SHOP', 'name', 'Default Shop'), 'Default Shop');
});
