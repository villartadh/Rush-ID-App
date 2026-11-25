const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const ps = fs.readFileSync(path.join(ROOT,'tools/ldc/display-scale-uia.ps1'),'utf8');

assert(ps.includes("Start-Process 'ms-settings:display'"), 'must continue using documented Windows Display Settings URI');
assert(ps.includes('[System.Windows.Automation.AutomationElement]::RootElement'), 'must discover Settings from the UI Automation desktop root');
assert(ps.includes('[System.Windows.Automation.AutomationElement]::FocusedElement'), 'must support focused-window UI Automation discovery');
assert(ps.includes('Test-WindowContainsSystemSettings'), 'must validate Settings candidates by SystemSettings process ownership/descendants');
assert(ps.includes('[System.Windows.Automation.TreeScope]::Children'), 'must search desktop top-level windows');
assert(ps.includes('[System.Windows.Automation.TreeScope]::Descendants'), 'must tolerate hosted Settings descendants and modern XAML popups');
assert(ps.includes('Find-TargetScaleItem'), 'must search expanded scale options robustly');
assert(ps.includes('IsOffscreen'), 'must ignore hidden popup items');
assert(!/\.MainWindowHandle\b/.test(ps), 'must not call Process.MainWindowHandle after the v0.12.83 Windows failure');
assert(!/Registry|RegWrite|Set-ItemProperty|HKCU:|HKEY_/i.test(ps), 'must not write undocumented DPI registry values');
console.log('PASS v0.12.84 Windows Settings UIA discovery: desktop-root/focused-window discovery replaces fragile MainWindowHandle lookup with no registry fallback.');
