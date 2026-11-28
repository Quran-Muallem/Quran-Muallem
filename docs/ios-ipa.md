# iOS-.ipa mit GitHub Actions bauen

Workflow: `.github/workflows/ios-ipa.yml` („iOS IPA“). Er baut die App auf einem macOS-Runner von GitHub – ein eigener Mac ist nicht nötig.

## Ablauf

1. `npm install`, `npm run build:app` (statischer Build, `vite.capacitor.config.ts`)
2. `npx cap add ios` (der Ordner `ios/` ist nicht im Repo, er wird jedes Mal frisch erzeugt – wie `android/`), `npx cap sync ios`
3. `node scripts/native-permissions.mjs` – Info.plist: Mikrofon, Standort, Bewegungssensoren, Hintergrund-Audio, App-Icon
4. `xcodebuild archive` → `App.xcarchive`, dann `xcodebuild -exportArchive` → `.ipa` (signiert) bzw. `Payload/App.app` gezippt (unsigniert)
5. Hochladen als **Workflow-Artefakt** und als **GitHub-Release** (Tag `ios-v<version>-<build>`, als Vorabversion); mit dem Secret `RELEASES_TOKEN` zusätzlich in `Quran-Muallem/Quran-Muallem1`
6. Optional (nur `app-store`): Upload nach TestFlight

Version und Build-Nummer kommen aus `package.json` (`version`, `androidVersionCode`), die Bundle-ID aus `capacitor.config.ts` (`quran.muallem`) oder dem Secret `IOS_BUNDLE_ID`.

## Starten

- **GitHub → Actions → „iOS IPA“ → „Run workflow“**: Branch und Export-Methode wählen, optional einen eigenen Release-Tag.
- Oder einen Tag pushen, der mit `ios-v` beginnt (z. B. `ios-v1.25.0`). Dann wird `ad-hoc` gebaut, wenn ein Zertifikat hinterlegt ist, sonst `unsigned`.

## Welche Export-Methode wofür?

| Methode | Wofür | Braucht |
|---|---|---|
| `unsigned` | Eigenes iPhone ohne bezahltes Apple-Konto: Installation mit **AltStore** oder **Sideloadly**, die die App mit deiner Apple-ID signieren (kostenlose Apple-ID: 7 Tage gültig, dann neu signieren) | keine Secrets |
| `development` | Testgeräte, die im **Development-Profil** stehen (UDIDs) | Apple Developer Program, Development-Zertifikat + -Profil |
| `ad-hoc` | Bis zu 100 registrierte Testgeräte, Installation per Datei/Link | Apple Developer Program, **Distribution**-Zertifikat + **Ad-hoc**-Profil |
| `app-store` | **TestFlight** und App Store | Apple Developer Program, **Distribution**-Zertifikat + **App-Store**-Profil, App in App Store Connect angelegt |

Das Apple Developer Program kostet 99 USD pro Jahr. Für TestFlight und den App Store ist es Pflicht.

## GitHub Secrets

Anlegen unter **Repo → Settings → Secrets and variables → Actions → New repository secret**.

| Secret | Pflicht für | Inhalt |
|---|---|---|
| `IOS_CERTIFICATE_P12_BASE64` | development, ad-hoc, app-store | Zertifikat **mit privatem Schlüssel** als `.p12`, Base64-kodiert |
| `IOS_CERTIFICATE_PASSWORD` | development, ad-hoc, app-store | Passwort, das beim Export der `.p12` vergeben wurde |
| `IOS_PROVISIONING_PROFILE_BASE64` | development, ad-hoc, app-store | `.mobileprovision` passend zu Methode und Bundle-ID, Base64-kodiert |
| `IOS_TEAM_ID` | optional | 10-stellige Team-ID (sonst aus dem Profil gelesen) |
| `IOS_BUNDLE_ID` | optional | Nur wenn die Bundle-ID nicht `quran.muallem` ist |
| `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8_BASE64` | nur TestFlight-Upload | App-Store-Connect-API-Schlüssel (Users and Access → Integrations → App Store Connect API), `.p8` Base64-kodiert |
| `RELEASES_TOKEN` | optional | Wie beim Android-Workflow: zusätzliche Kopie in `Quran-Muallem/Quran-Muallem1` |

### Zertifikat und Profil erstellen (einmalig, im Browser)

1. **developer.apple.com → Certificates, IDs & Profiles → Identifiers**: App-ID `quran.muallem` anlegen (Explicit).
2. **Certificates**: „Apple Distribution“ (für ad-hoc / app-store) bzw. „Apple Development“ anlegen. Dafür braucht es eine CSR-Datei (Certificate Signing Request): auf dem Mac mit der Schlüsselbundverwaltung, ohne Mac mit OpenSSL (siehe unten).
3. **Devices**: für ad-hoc / development die UDIDs der Test-iPhones eintragen.
4. **Profiles**: Profil vom passenden Typ für `quran.muallem` mit dem Zertifikat (und den Geräten) erstellen und die `.mobileprovision` herunterladen.

### Ohne Mac: CSR und `.p12` mit OpenSSL

```bash
openssl genrsa -out ios_dist.key 2048
openssl req -new -key ios_dist.key -out ios_dist.csr -subj "/emailAddress=DEINE@MAIL/CN=Quran Muallem/C=DE"
# ios_dist.csr bei Apple hochladen, distribution.cer herunterladen, dann:
openssl x509 -inform DER -in distribution.cer -out distribution.pem
openssl pkcs12 -export -legacy -inkey ios_dist.key -in distribution.pem -out ios_dist.p12   # Passwort vergeben
```

### In Base64 umwandeln

```bash
# macOS
base64 -i ios_dist.p12 | pbcopy            # dann als IOS_CERTIFICATE_P12_BASE64 einfügen
base64 -i profile.mobileprovision | pbcopy # → IOS_PROVISIONING_PROFILE_BASE64
# Linux
base64 -w0 ios_dist.p12
base64 -w0 profile.mobileprovision
# Windows (PowerShell)
[Convert]::ToBase64String([IO.File]::ReadAllBytes("ios_dist.p12")) | Set-Clipboard
```

## Wo liegt die `.ipa`?

- **Releases**: `https://github.com/Quran-Muallem/Quran-Muallem/releases` → Vorabversion `ios-v<version>-<build>` → Datei `Quran-Muallem-<version>-<build>-<methode>.ipa`. Das Repo ist privat: herunterladen kann nur, wer angemeldet ist und Zugriff hat. Öffentlich wird die Datei mit `RELEASES_TOKEN` (Kopie in `Quran-Muallem1`).
- **Actions**: der Lauf → „Artifacts“ → `quran-muallem-ipa-…` (ZIP mit der `.ipa`, 90 Tage aufbewahrt).

## Installieren

- **unsigned** → am PC Sideloadly (Windows/Mac) oder AltStore öffnen, iPhone per Kabel verbinden, `.ipa` hineinziehen, mit der Apple-ID anmelden. Danach auf dem iPhone unter Einstellungen → Allgemein → VPN und Geräteverwaltung dem Entwickler vertrauen. Ab iOS 16 muss außerdem der Entwicklermodus eingeschaltet sein (Einstellungen → Datenschutz & Sicherheit → Entwicklermodus).
- **ad-hoc / development** → `.ipa` über Apple Configurator, Finder oder einen Dienst wie Diawi auf die registrierten Geräte bringen.
- **app-store** → mit `upload_testflight` direkt nach TestFlight; sonst die `.ipa` mit der App „Transporter“ hochladen.

## Kosten und Grenzen

- Das Repo ist privat: macOS-Minuten zählen bei GitHub 10-fach. Ein Lauf dauert etwa 15–25 Minuten.
- Die Android-Plugins `BackgroundAudio` / `HandsFreeMicService` gibt es auf iOS nicht. Dort laufen Wiedergabe und Mikrofon über den Web-Weg (Hintergrund-Audio über `UIBackgroundModes audio`). Freies Wiederholen und der Gebetsbegleiter bei ausgeschaltetem Bildschirm sind auf iOS deshalb eingeschränkt.
