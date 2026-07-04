====================================================================
  KLEINE SEEROSE · Buchungsverwaltung – Netlify-Upload
====================================================================

Dieser Ordner ist fertig zum Hochladen bei Netlify.

--------------------------------------------------------------------
 A) SCHNELLSTART (App sofort online – ohne Datenbank)
--------------------------------------------------------------------
1. Auf netlify.com einloggen.
2. "Add new site" → "Deploy manually".
3. DIESEN ORDNER (netlify-upload) per Drag & Drop ins Feld ziehen.
4. Fertig – du bekommst eine Adresse wie
   https://kleine-seerose.netlify.app
   Die App läuft sofort im DEMO-Modus (Daten nur im Browser).

--------------------------------------------------------------------
 B) MIT DATENBANK VERBINDEN (überall dieselben Daten)
--------------------------------------------------------------------
1. Zuerst in Supabase das Schema ausführen
   (Datei: deployment/supabase-schema.sql).
2. In Supabase unter  Project Settings → API  kopieren:
      - Project URL
      - anon public key
3. In der laufenden App oben links auf "Einstellungen" gehen,
   URL + anon key eintragen, "Speichern & verbinden".
4. Danach fragt die App nach Login (Supabase Auth → Benutzer anlegen).

--------------------------------------------------------------------
 C) E-MAIL-VERSAND ÜBER GMX AKTIVIEREN (optional)
--------------------------------------------------------------------
Der Versand nutzt die Funktion  netlify/functions/send-email.js
und braucht das Paket "nodemailer". Das installiert Netlify aber nur
bei einem Git-basierten Deploy (nicht bei Drag & Drop).

Empfohlen für den E-Mail-Versand:
1. Diesen Ordner in ein GitHub-Repository legen.
2. In Netlify: "Add new site" → "Import from Git" → Repo wählen.
   (netlify.toml + package.json werden automatisch erkannt.)
3. In Netlify unter  Site settings → Environment variables  anlegen:
      GMX_USER = kleine-seerose@gmx.de
      GMX_PASS = <dein GMX-Passwort>
4. In GMX vorher  Einstellungen → POP3/IMAP  aktivieren
   (schaltet den SMTP-Versand frei).

WICHTIG: Das GMX-Passwort NIEMALS in den Code schreiben – nur als
Environment-Variable bei Netlify. Und ändere dein Passwort, falls du
es an anderer Stelle im Klartext eingegeben hast.

--------------------------------------------------------------------
 Inhalt dieses Ordners
--------------------------------------------------------------------
 index.html ................. die komplette App
 netlify.toml ............... Netlify-Konfiguration
 package.json ............... Abhängigkeit für den E-Mail-Versand
 netlify/functions/send-email.js .. GMX-Versandfunktion
