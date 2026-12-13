# Local Development Setup Rules

## Spuštění vývojového serveru

Pro spuštění hry lokálně s podporou auto-reloadingu (automatické obnovení při změně kódu) použijte následující příkaz v rootu projektu:

```bash
npm run dev
```

Tento příkaz spustí `live-server` na portu **8080**.

## Detaily

- **Port:** `8080`
- **Nástroj:** `live-server` (zajišťuje, že při uložení jakékoliv změny v `.js` nebo `.html` souborech se prohlížeč sám obnoví).
- **Závislosti:** Před prvním spuštěním je nutné zavolat `npm install` k instalaci `live-serveru` z `package.json`.
- URL pro přístup v prohlížeči: [http://localhost:8080](http://localhost:8080)
