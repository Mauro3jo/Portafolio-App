'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { default: getMainActivity } = require('@react-native-community/cli-config-android/build/config/getMainActivity');
const { getBuildConfigurationFromXcScheme } = require('@react-native-community/cli-platform-apple/build/tools/getBuildConfigurationFromXcScheme');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-cli-xml-'));
const manifest = path.join(root, 'AndroidManifest.xml');
const project = path.join(root, 'Fixture.xcodeproj');
const shared = path.join(project, 'xcshareddata');
const schemes = path.join(shared, 'xcschemes');
const scheme = path.join(schemes, 'Fixture.xcscheme');
try {
  fs.writeFileSync(manifest, [
    '<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="com.fixture.portfolio">',
    '  <application>',
    '    <activity android:name=".OtherActivity"/>',
    '    <activity android:name=".MainActivity">',
    '      <intent-filter>',
    '        <action android:name="android.intent.action.MAIN"/>',
    '        <category android:name="android.intent.category.LAUNCHER"/>',
    '      </intent-filter>',
    '    </activity>',
    '  </application>',
    '</manifest>',
  ].join('\n'));
  assert.equal(getMainActivity(manifest), '.MainActivity');
  fs.writeFileSync(manifest, '<manifest><application><activity android:name=".OtherActivity"/></application></manifest>');
  assert.equal(getMainActivity(manifest), null);
  fs.mkdirSync(schemes, { recursive: true });
  fs.writeFileSync(scheme, '<Scheme version="1.3"><LaunchAction buildConfiguration="Release"/></Scheme>');
  assert.equal(getBuildConfigurationFromXcScheme('Fixture', 'Debug', root, { schemes: ['Fixture'] }), 'Release');
  console.log('PASS actual RN CLI AndroidManifest launcher and Apple Xcode scheme XML fixtures');
} finally {
  for (const file of [manifest, scheme]) if (fs.existsSync(file)) fs.unlinkSync(file);
  for (const directory of [schemes, shared, project, root]) if (fs.existsSync(directory)) fs.rmdirSync(directory);
}

const lock = require('../package-lock.json').packages;
const version = name => lock['node_modules/' + name]?.version;
assert.equal(version('react-native'), '0.86.2', 'React Native version must remain stable');
for (const name of ['metro', 'metro-config', 'metro-core', 'metro-runtime']) {
  assert.equal(version(name), '0.84.6', name + ' patch series must remain aligned');
}
for (const name of ['@react-native-community/cli', '@react-native-community/cli-platform-android', '@react-native-community/cli-platform-ios', '@react-native-community/cli-config-android', '@react-native-community/cli-platform-apple']) {
  assert.equal(version(name), '20.1.3', name + ' patch series must remain aligned');
}
assert.equal(Object.keys(lock).some(key => /(?:^|\/)node_modules\/image-size$/.test(key)), false, 'Vulnerable image-size must be removed');
const xmlVersions = Object.entries(lock).filter(([key]) => /(?:^|\/)node_modules\/fast-xml-parser$/.test(key)).map(([, entry]) => entry.version);
assert.ok(xmlVersions.length > 0, 'CLI must retain XML parsing');
for (const xml of xmlVersions) {
  const [major, minor, patch] = xml.split('.').map(Number);
  assert.ok(major === 5 && (minor > 12 || (minor === 12 && patch >= 1)), 'Expected a patched fast-xml-parser 5.x');
}
console.log('PASS Metro/CLI patch alignment and removal of all vulnerable image-size/fast-xml-parser lock entries');
