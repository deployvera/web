# DeployVera n8n şablonu

Bu klasör ayrı bir **herkese açık GitHub deposu** olarak yayınlanmalı (örn. `deployvera/deployvera-template-n8n`);
panel sihirbazı bu depodan kurar. Yayınladıktan sonra `app/data/app-templates.ts` içinde n8n için `available: true` yap.

Müşteriye not: kalıcı veri için harici PostgreSQL (`DB_TYPE=postgresdb`, `DB_POSTGRESDB_*`) bağla, `N8N_ENCRYPTION_KEY`
değerini kendin belirle ve sakla, `WEBHOOK_URL`'e panelin verdiği alan adını yaz.
