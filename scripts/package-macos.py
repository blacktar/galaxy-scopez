#!/usr/bin/env python3
"""Build a self-contained universal Developer ID signed macOS installer.
Node archives and official SHASUMS256.txt must be in --downloads (default /tmp).
No installation or publication is performed. Notarize with scripts/notarize-macos.sh.
"""
import argparse, hashlib, json, os, plistlib, shutil, subprocess, tarfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--downloads',type=Path,default=Path('/tmp'))
p.add_argument('--application-identity',default='Developer ID Application: Vidar Andersen (CMRVMTA2G5)')
p.add_argument('--installer-identity',default='Developer ID Installer: Vidar Andersen (CMRVMTA2G5)')
p.add_argument('--runtime',type=Path,help='Reuse a verified installed universal Node runtime directory')
p.add_argument('--gtap',type=Path,required=True,help='Exact GTap bundle ZIP for this release')
p.add_argument('--python-runtime',type=Path,default=Path('/private/tmp/galaxy-python-runtime'),help='Verified relocated Python.org universal2 runtime directory')
p.add_argument('--resume',action='store_true',help='Reuse staged payload after a signing-only failure')
a=p.parse_args()
def run(*cmd): subprocess.run([str(c) for c in cmd],check=True,cwd=root)
version=(root/'web/VERSION').read_text().strip()
# Sign outside file-provider folders, which may regenerate FinderInfo on bundles.
work=Path('/private/tmp/galaxy-scopez-macos-installer')
payload=work/'payload';app=payload/'Applications/Galaxy Scopez.app'
contents=app/'Contents';resources=contents/'Resources';host=resources/'host'
plugin=payload/'Library/OFX/Plugins'
if not a.resume:
 if work.exists(): shutil.rmtree(work)
 payload=work/'payload';app=payload/'Applications/Galaxy Scopez.app'
 contents=app/'Contents';resources=contents/'Resources';host=resources/'host'
 for d in [contents/'MacOS',resources/'runtime',host/'web',host/'build',work/'scripts']:d.mkdir(parents=True,exist_ok=True)
 # Verify executable runtime archives against the official Node distribution manifest.
 if a.runtime:
  run('codesign','--verify','--strict',a.runtime/'node')
  if not {'arm64','x86_64'}.issubset(subprocess.check_output(['lipo','-archs',str(a.runtime/'node')],text=True).split()):raise SystemExit('Runtime must support both architectures')
  if subprocess.check_output([str(a.runtime/'node'),'--version'],text=True).strip()!='v24.22.1':raise SystemExit('Unexpected runtime version')
  shutil.copy2(a.runtime/'node',resources/'runtime/node')
  shutil.copy2(a.runtime/'LICENSE',resources/'runtime/LICENSE')
 else:
  node_version='24.22.1'
  manifest=(a.downloads/'galaxy-node-shasums.txt').read_text()
  for arch in ['arm64','x64']:
   archive=a.downloads/f'galaxy-node-{arch}.tar.gz'
   name=f'node-v{node_version}-darwin-{arch}.tar.gz'
   expected=next(line.split()[0] for line in manifest.splitlines() if line.split()[-1]==name)
   if hashlib.sha256(archive.read_bytes()).hexdigest()!=expected:raise SystemExit('Node checksum mismatch: '+arch)
   with tarfile.open(archive) as tar:
    for relative in ['bin/node','LICENSE']:
     data=tar.extractfile(f'node-v{node_version}-darwin-{arch}/{relative}').read()
     (work/f'{arch}-{Path(relative).name}').write_bytes(data)
  run('lipo','-create',work/'arm64-node',work/'x64-node','-output',resources/'runtime/node')
  (resources/'runtime/node').chmod(0o755)
  shutil.copy2(work/'arm64-LICENSE',resources/'runtime/LICENSE')
 # GPrime uses a private Python runtime; never depend on Xcode or system Python.
 if not (a.python_runtime/'python3').is_file():raise SystemExit('Prepare the private Python runtime first; see scripts/prepare-python-runtime.py')
 shutil.copytree(a.python_runtime/'Python.framework',resources/'runtime/Python.framework',symlinks=True)
 # Trim aliases to optional executables omitted from the private runtime.
 for alias in (resources/'runtime/Python.framework').rglob('*'):
  if alias.is_symlink() and not alias.exists():alias.unlink()
 (resources/'runtime/python3').symlink_to('Python.framework/Versions/3.14/bin/python3.14')
 # Ship production host modules, browser assets and pinned dependencies, not tests/tooling.
 for f in (root/'web').glob('*.mjs'):
  if not f.name.endswith('.test.mjs'):shutil.copy2(f,host/'web'/f.name)
 for f in ['package.json','VERSION']:shutil.copy2(root/'web'/f,host/'web'/f)
 shutil.copytree(root/'web/public',host/'web/public',ignore=shutil.ignore_patterns('guide','guide.html','layout-audition','vector-detail-bench.html','vector-detail-bench.mjs','vector-detail-data','*.test.mjs'))
 (host/'scripts').mkdir()
 for name in ['native-grade-worker.py','gprime-grading.py','gprime-actions.py','contrast-panel-bridge.py','native-contrast-panel-test.py','grading-session.mjs']:
  shutil.copy2(root/'scripts'/name,host/'scripts'/name)
 for name in ['ws','nosleep.js','three']:
  source=root/'web/node_modules'/name
  if json.loads((source/'package.json').read_text())['version']!=json.loads((root/'web/package.json').read_text())['dependencies'][name]:raise SystemExit('Dependency mismatch: '+name)
  target=host/'web/node_modules'/name;target.mkdir(parents=True)
  for relative in (['package.json','LICENSE','index.js','wrapper.mjs','lib'] if name=='ws' else ['package.json','LICENSE','dist/NoSleep.min.js'] if name=='nosleep.js' else ['package.json','LICENSE','build/three.core.js','build/three.module.js','build/three.webgpu.js','build/three.tsl.js']):
   src=source/relative
   if not src.exists():continue
   dst=target/relative;dst.parent.mkdir(parents=True,exist_ok=True)
   if src.is_dir():shutil.copytree(src,dst)
   else:shutil.copy2(src,dst)
 shutil.copy2(root/'release/scope-analysis.node',host/'build/scope-analysis.node')
 plugin=payload/'Library/OFX/Plugins';plugin.mkdir(parents=True)
 run('ditto','-x','-k',a.gtap.resolve(),plugin)
 shutil.copytree(root/'release/runtime-licences',resources/'runtime-licences')
 shutil.copytree(root/'release/GPrime_Node_Tree_v1',resources/'PowerGrades/GPrime_Node_Tree_v1')
 for name in ['LICENSE','LICENSE-NOTICE.txt','THIRD-PARTY-NOTICES.txt']:shutil.copy2(root/name,resources/name)
 info={'CFBundleIdentifier':'com.vidarandersen.ghettoscopez','CFBundleName':'Galaxy Scopez','CFBundleDisplayName':'Galaxy Scopez','CFBundleExecutable':'GalaxyScopez','CFBundleIconFile':'AppIcon.icns','CFBundlePackageType':'APPL','CFBundleShortVersionString':version,'CFBundleVersion':version,'LSMinimumSystemVersion':'27.0','LSUIElement':True,'NSHighResolutionCapable':True,'NSHumanReadableCopyright':'© 2026 Vidar Andersen'}
 shutil.copy2(root/'installer/AppIcon.icns',resources/'AppIcon.icns')
 (contents/'Info.plist').write_bytes(plistlib.dumps(info))
 for arch in ['arm64','x86_64']:
  run('xcrun','swiftc','-O','-target',arch+'-apple-macos27.0','-module-cache-path',work/'swift-cache','-framework','AppKit',root/'installer/HostApp.swift',root/'installer/NativeResolveControl.swift','-o',work/('launcher-'+arch))
 run('lipo','-create',work/'launcher-arm64',work/'launcher-x86_64','-output',contents/'MacOS/GalaxyScopez')
 agent=payload/'Library/LaunchAgents/com.vidarandersen.ghettoscopez.plist';agent.parent.mkdir(parents=True,exist_ok=True)
 agent.write_bytes(plistlib.dumps({'Label':'com.vidarandersen.ghettoscopez','ProgramArguments':['/Applications/Galaxy Scopez.app/Contents/MacOS/GalaxyScopez'],'RunAtLoad':True,'LimitLoadToSessionType':'Aqua','ProcessType':'Interactive'}))
 (work/'scripts/preinstall').write_text('''#!/bin/bash
 set -euo pipefail
 if /usr/bin/pgrep -x Resolve >/dev/null; then
  echo 'Quit DaVinci Resolve before installing Galaxy Scopez.' >&2
  exit 1
 fi
 if [[ -e /Library/OFX/Plugins/SignalLabTap.ofx.bundle ]]; then
  identity=$(/usr/libexec/PlistBuddy -c 'Print CFBundleIdentifier' /Library/OFX/Plugins/SignalLabTap.ofx.bundle/Contents/Info.plist)
  [[ "$identity" == local.signallab.ResolveTap ]] || exit 1
 fi
 uid=$(/usr/bin/stat -f %u /dev/console)
 if [[ "$uid" -ge 501 ]]; then
  /bin/launchctl bootout "gui/$uid/com.vidarandersen.ghettoscopez" 2>/dev/null || true
 fi
 # Move the previous signed app into the new package path before the payload
 # is installed. Leave unrelated bundles and existing destinations alone.
 old='/Applications/Ghetto Scopez.app'
 new='/Applications/Galaxy Scopez.app'
 if [[ -e "$new" || -L "$new" ]]; then
  new_id=$(/usr/libexec/PlistBuddy -c 'Print CFBundleIdentifier' "$new/Contents/Info.plist" 2>/dev/null || true)
  if [[ -L "$new" || "$new_id" != com.vidarandersen.ghettoscopez ]]; then
   echo 'An unrelated item already exists at the Galaxy Scopez application path.' >&2
   exit 1
  fi
 fi
 if [[ -d "$old" && ! -L "$old" && ! -e "$new" && ! -L "$new" ]]; then
  old_id=$(/usr/libexec/PlistBuddy -c 'Print CFBundleIdentifier' "$old/Contents/Info.plist" 2>/dev/null || true)
  if [[ "$old_id" == com.vidarandersen.ghettoscopez ]]; then
   /bin/mv "$old" "$new"
  fi
 fi
 ''')
 (work/'scripts/postinstall').write_text('''#!/bin/bash
 set -euo pipefail
 uid=$(/usr/bin/stat -f %u /dev/console)
 if [[ "$uid" -ge 501 ]]; then
  username=$(/usr/bin/id -nu "$uid")
  /bin/launchctl asuser "$uid" /usr/bin/sudo -H -u "$username" '/Applications/Galaxy Scopez.app/Contents/MacOS/GalaxyScopez' --create-desktop-alias || echo 'Desktop shortcut could not be created; open Galaxy Scopez from Applications.'
  /bin/launchctl bootstrap "gui/$uid" /Library/LaunchAgents/com.vidarandersen.ghettoscopez.plist || {
   echo 'Open Galaxy Scopez from Applications to start the server.'
  }
 fi
 exit 0
 ''')
# Never ship the HTML user guide, including when resuming a previously staged build.
local_guide=host/'web/public/guide'
if local_guide.exists():shutil.rmtree(local_guide)
(host/'web/public/guide.html').unlink(missing_ok=True)
for f in payload.rglob('*'):
 if f.is_dir():f.chmod(0o755)
 elif f.name in ['node','GalaxyScopez','SignalLabTap.ofx'] or f.stat().st_mode & 0o111:f.chmod(0o755)
 else:f.chmod(0o644)
for f in (work/'scripts').iterdir():f.chmod(0o755)
# Strip Finder metadata from staging only; preserve quarantine/security attributes.
for name in ['com.apple.FinderInfo','com.apple.ResourceFork']:
 subprocess.run(['xattr','-dr',name,str(payload)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def sign(path,entitlements=None):
 for name in ['com.apple.FinderInfo','com.apple.ResourceFork']:
  subprocess.run(['/usr/bin/xattr','-d',name,str(path)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 cmd=['codesign','--force','--timestamp','--options','runtime','--sign',a.application_identity]
 if entitlements:cmd+=['--entitlements',entitlements]
 run(*cmd,path)
# Sign private Python extensions inside out before their framework and app containers.
python=resources/'runtime/Python.framework'
magic={b'\xfe\xed\xfa\xce',b'\xce\xfa\xed\xfe',b'\xfe\xed\xfa\xcf',b'\xcf\xfa\xed\xfe',b'\xca\xfe\xba\xbe',b'\xbe\xba\xfe\xca'}
for f in sorted(python.rglob('*'),key=lambda p:len(p.parts),reverse=True):
 if f.is_symlink() or not f.is_file():continue
 with f.open('rb') as h:native=h.read(4) in magic
 if native:sign(f,root/'installer/python-entitlements.plist' if f.name in ('python3.14','Python') and ('bin' in f.parts or 'MacOS' in f.parts) else None)
sign(python/'Versions/3.14/Resources/Python.app',root/'installer/python-entitlements.plist')
sign(python)
sign(resources/'runtime/node',root/'installer/node-entitlements.plist')
sign(host/'build/scope-analysis.node')
sign(plugin/'SignalLabTap.ofx.bundle')
sign(app)
run('codesign','--verify','--deep','--strict',app)
run('codesign','--verify','--strict',plugin/'SignalLabTap.ofx.bundle')
component=work/'component.pkg'
components=work/'components.plist'
run('pkgbuild','--analyze','--root',payload,components)
entries=plistlib.loads(components.read_bytes())
for entry in entries:
 entry['BundleIsRelocatable']=False
 entry['BundleOverwriteAction']='upgrade'
components.write_bytes(plistlib.dumps(entries))
run('pkgbuild','--root',payload,'--component-plist',components,'--scripts',work/'scripts','--identifier','com.vidarandersen.ghettoscopez.installer','--version',version+'.1','--install-location','/','--ownership','recommended',component)
# Disable bundle relocation: app and launch agent must agree on a fixed path.
# The Distribution also enforces the same macOS minimum as the shipped binaries.
dist=work/'Distribution.xml'
dist.write_text(f'''<?xml version="1.0" encoding="utf-8"?>
<installer-gui-script minSpecVersion="2">
<title>Galaxy Scopez</title>
<options customize="never" require-scripts="false" hostArchitectures="arm64,x86_64"/>
<domains enable_localSystem="true" enable_currentUserHome="false" enable_anywhere="false"/>
<allowed-os-versions><os-version min="27.0"/></allowed-os-versions>
<welcome file="welcome.html"/>
<license file="LICENSE.txt"/>
<conclusion file="conclusion.html"/>
<choices-outline><line choice="default"><line choice="com.vidarandersen.ghettoscopez.installer"/></line></choices-outline>
<choice id="default"/>
<choice id="com.vidarandersen.ghettoscopez.installer" visible="false"><pkg-ref id="com.vidarandersen.ghettoscopez.installer"/></choice>
<pkg-ref id="com.vidarandersen.ghettoscopez.installer" version="{version}.1" onConclusion="none">component.pkg</pkg-ref>
</installer-gui-script>''')
ui=work/'ui';ui.mkdir(exist_ok=True)
shutil.copy2(root/'LICENSE',ui/'LICENSE.txt')
(ui/'welcome.html').write_text('<html><body><h1>Galaxy Scopez</h1><p>Install GTap for DaVinci Resolve and the Galaxy Scopez menu-bar app, including its server and runtime.</p><p><b>Quit DaVinci Resolve before continuing.</b> macOS 27 or later required.</p><p>The server starts after installation and at login. It serves scopes on your local network on port 8765.</p></body></html>')
(ui/'conclusion.html').write_text('<html><body><h1>Galaxy Scopez is installed</h1><p>Double-click the desktop Galaxy Scopez icon to open the app and server controls. Use <b>GS</b> in the menu bar to open the viewer or guide, and start or stop the server. Open Galaxy Scopez in Applications if the menu is absent.</p><p>Quit an older Terminal-based host before starting this server. Allow local network access if macOS asks. Open DaVinci Resolve and add GTap.</p><p>The first time Galaxy Scopez opens after installation, it offers <b>Enable</b> or <b>Set Up Later</b> for its Resolve shortcut permission. This lets GPrime use Resolve’s menus for Previous/Next Clip, Apply Prior, Undo and Clip Fullscreen. Scopes work without it. Follow the prompt in <b>System Settings → Privacy &amp; Security → Device Control and Data Access</b> (Accessibility on older macOS). If you skip it, choose <b>GS → Enable Resolve controls…</b> later; you can change the permission in System Settings at any time.</p><p>For GPrime grading, also enable Local external scripting in Resolve. Follow the <a href="https://vidarandersen.com/dmz/galaxyscopez/">online user guide</a> to import the supplied PowerGrade and assign its nodes.</p></body></html>')
out=root.parent/f'Galaxy-Scopez-{version}-mac.pkg'
run('productbuild','--distribution',dist,'--package-path',work,'--resources',ui,'--sign',a.installer_identity,'--timestamp',out)
out.chmod(0o644)
run('pkgutil','--check-signature',out)
print(out)
