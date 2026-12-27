# CS2 Config

Set up Counter-Strike 2 once, keep it forever. Every useful setting, in the order of the game's own menus, saved in one profile you can put back on any PC.

**[Download](https://github.com/SpiRaL-network/cs2autoexec/releases/latest)** · [Français](#français) · [Changelog](CHANGELOG.md)

![Crosshair tab](docs/crosshair.png)

## Use it

1. Run `CS2Config.exe` (Windows 10/11, nothing to install). Your current settings are loaded from the game.
2. Change what you want: **Video, Audio, Game, Keyboard / Mouse, Crosshair**, then **Practice**.
3. **Save** keeps the setup as a `.cs2profile` file. **Open** brings it back, on this PC or another.
4. Close CS2 and click **Apply to game**. The files it replaces are backed up first.
5. Once, in Steam: CS2 > Properties > Launch options > `+exec autoexec.cfg`

A blue dot marks each value you changed. Click it to go back.

## Practice: one key, four modes

![Practice tab](docs/practice.png)

Start a local match and press **F11**: Practice. Press again: Bunny hop, then Surf, then KZ, then back to Practice. The key, the order, the values and the practice keys can all be changed.

Surf, bunny hop and KZ need a suitable map. Their values are starting points; timers and checkpoints need server plugins such as [CS2KZ](https://github.com/KZGlobalTeam/cs2kz-metamod). To get your normal keys back, run `exec autoexec.cfg` in the console.

## Only want the files?

They are in the release and in [`configs`](configs). Copy them to `Counter-Strike Global Offensive/game/csgo/cfg`.

| File | Contents |
| :--- | :--- |
| `autoexec.cfg` | Game defaults, with menu, MVP, round end and death music off and hints off. A clean base to edit. |
| `autoexec-spiral.cfg` | My own setup. Rename it to `autoexec.cfg`. |
| `spiral.cs2profile` | The same setup, to open in the app. |
| `practice.zip` | The four practice modes. Bind `exec practice.cfg` to a key, or use one of the autoexecs above. |

Keys are written as physical positions, so the same file works on AZERTY and QWERTY.

## Good to know

- **Offline.** No account, no telemetry, no update check. The app never touches the running game: it reads the settings CS2 saved, and writes `autoexec.cfg`, `practice*.cfg` and the graphics values of `cs2_video.txt`.
- **Nothing is lost.** Apply to game > Restore backup puts the previous files back. Backups are in `%APPDATA%\CS2 Config\backups`. If your autoexec has commands the app doesn't manage, it lists them and offers to keep them.
- **Not included on purpose:** audio devices, monitor and refresh rate (they depend on the PC), and internal values the menus don't show.
- **Unsigned.** Windows SmartScreen may warn you. The `.exe` is built in public by [GitHub Actions](.github/workflows/build.yml); compare it with `SHA256SUMS.txt`.
- Profiles can hold console commands. When you open someone else's, check Keyboard / Mouse > Custom.
- Profiles from version 3 can be opened.
- Not affiliated with Valve. Use at your own risk.

## Build

Go and Node 22: `node --test "test/*.test.js"`, `go test ./steam`, then
`go build -tags desktop,production -ldflags "-s -w -H windowsgui" -o CS2Config.exe .`

After a CS2 update, `tools/sync-defaults.mjs` checks every setting against the game's command list and stops if one is gone.

---

## Français

Règle Counter-Strike 2 une fois, garde-le pour toujours. Tous les réglages utiles, dans l'ordre des menus du jeu, dans un profil que tu remets sur n'importe quel PC.

1. Lance `CS2Config.exe` (Windows 10/11, rien à installer). Tes réglages actuels sont lus dans le jeu.
2. Modifie ce que tu veux : **Vidéo, Audio, Jeu, Clavier / Souris, Viseur**, puis **Entraînement**.
3. **Enregistrer** garde la configuration dans un fichier `.cs2profile`. **Ouvrir** la remet, sur ce PC ou un autre.
4. Ferme CS2 et clique sur **Appliquer au jeu**. Les fichiers remplacés sont sauvegardés avant.
5. Une seule fois, dans Steam : CS2 > Propriétés > Options de lancement > `+exec autoexec.cfg`

**Entraînement.** Lance une partie locale et appuie sur **F11** : Practice. Encore : Bunny hop, puis Surf, puis KZ, puis retour à Practice. La touche, l'ordre, les valeurs et les touches d'entraînement se changent dans l'app. Surf, bunny hop et KZ demandent une carte adaptée ; chronomètre et checkpoints passent par des plugins de serveur. Pour retrouver tes touches : `exec autoexec.cfg` dans la console.

**Les fichiers seuls** sont dans la release et dans [`configs`](configs), à copier dans `Counter-Strike Global Offensive/game/csgo/cfg` : `autoexec.cfg` (base propre), `autoexec-spiral.cfg` (ma config, à renommer en `autoexec.cfg`), `spiral.cs2profile` (la même, à ouvrir dans l'app) et `practice.zip`.

**À savoir.** Tout est hors ligne, sans compte ni télémétrie. L'app ne touche jamais au jeu en cours. Une sauvegarde est faite à chaque application (Appliquer au jeu > Restaurer la sauvegarde). L'exécutable n'est pas signé : SmartScreen peut avertir, vérifie-le avec `SHA256SUMS.txt`. Un profil peut contenir des commandes console : vérifie ceux des autres dans Clavier / Souris > Personnalisé. Projet non affilié à Valve, à utiliser à tes risques.

## License

[MIT](LICENSE)
