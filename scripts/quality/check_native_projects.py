"""Inspect generated CNG Android configuration; this is not an APK or device test."""
import json
import re
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
rows=[]
for app in ['customer','admin']:
    base=ROOT/app/'android'
    manifest=ET.parse(base/'app/src/main/AndroidManifest.xml').getroot()
    ns='{http://schemas.android.com/apk/res/android}'
    application=manifest.find('application')
    assert application.get(ns+'supportsRtl')=='true'
    assert application.get(ns+'allowBackup')=='false'
    gradle=(base/'app/build.gradle').read_text()
    identity=re.search(r"applicationId ['\"]([^'\"]+)",gradle).group(1)
    assert identity in [f'org.ataa.{app}.dev',f'org.ataa.{app}.preview']
    properties=dict(line.split('=',1) for line in (base/'gradle.properties').read_text().splitlines() if line and not line.startswith('#') and '=' in line)
    assert properties['android.minSdkVersion']=='24'
    assert properties['android.compileSdkVersion']=='37'
    assert properties['android.targetSdkVersion']=='36'
    assert properties['android.buildToolsVersion']=='37.0.0'
    permissions={item.get(ns+'name'):item.get('{http://schemas.android.com/tools}node') for item in manifest.findall('uses-permission')}
    assert permissions.get('android.permission.CAMERA')=='remove'
    assert permissions.get('android.permission.RECORD_AUDIO')=='remove'
    rows.append({'app':app,'package':identity,'supportsRtl':True,'allowBackup':False,'minSdk':24,'targetSdk':36,'compileSdk':37,'cameraMicrophoneRemoved':True})
out=ROOT/'docs/review/p3';out.mkdir(exist_ok=True)
(out/'native-projects.json').write_text(json.dumps({'checkedAt':datetime.now(timezone.utc).isoformat(),'projects':rows,'checksPass':True,'scope':'Generated Android manifests and Gradle configuration only; no APK/device/FCM-delivery claim'},indent=2)+'\n')
print(json.dumps({'apps':len(rows),'checksPass':True}))
