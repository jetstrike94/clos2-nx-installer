# clos2-nx 1.1

31 December 2026

Castlevania: Lords of Shadow 2 (Xbox 360) for the Nintendo Switch. This is an early release: the first part of the
game has been played on a Switch, the rest has not been tested yet.

The installer builds the Switch package in your browser from your own copy of the game. No game files are included, and nothing you
choose is uploaded.

## What you get

- The game with a 30 fps cap: at 720 lines in handheld mode, and at up to 1600x900 on the TV. 60 fps can be chosen for a Switch
  with raised clocks.
- Edge smoothing (SMAA, or CMAA2 if you choose it), which the original does not have. It can be turned off in the port's menu.
- The Switch's buttons by letter: A is A, B is B. They can be mapped otherwise in `clos2.toml`.
- A menu of the port's own while you play: hold **L + R + Plus**. It has the frame rate cap, resolution, upscaling and more.
- The DLC, if you own it: Revelations, both Dracula costumes and the Relic Rune Pack.
- Shaders compiled on your PC, so that the game does not stop for them while you play.
- Optional frame generation, if you own Lossless Scaling. On a Switch it showed 60 fps from 30 real
  ones in two places. In an emulator, small text smeared while the camera turned.

## What you need

- A Switch that runs homebrew, with [Sphaira](https://github.com/NaGaa95/sphaira)
- Your Xbox 360 disc of the game, as an `.iso` or an extracted folder
- Title update 1 (required)
- The DLC packages (optional)
- A PC with Chrome or Edge
- About 5 GB for the package, on the PC and on the SD card

The page checks your files. So far it accepts one edition of the disc only, and refuses any other `default.xex` with a message.

## How to install

1. Open the [web installer](https://jetstrike94.github.io/clos2-nx-installer/) in Chrome or Edge.
2. Choose the game, the title update and, if you have them, the DLC packages.
3. Leave "Compile the shaders" ticked and create the zip. This took about 14 minutes on a PC with 16 threads. Keep the window
   visible: Windows can slow a hidden one down a lot.
4. Extract the zip to the root of the SD card.
5. In Sphaira, find the game, press X and choose **Install Forwarder**. Set Address Space to **39-bit** and create it.
6. Start the game from the Home Menu. The title screen takes about a minute.

## What has been tested

| | State |
|---|---|
| From the start to the Sciences District, handheld | Played on a Switch |
| Both costumes and the start of Revelations | Played on a Switch |
| Everything after the Sciences District | **Not tested** |
| The rest of Revelations | Not tested on a Switch |
| Playing on the TV | Two places and docking while playing were tested on a Switch, no long play |
| Taking the Switch out of the dock while playing | Tested in one place on a Switch, twice in a row: 30 fps each time |

**Speed** at normal clocks, standing still in two places (Sciences District and teleport room): 30 fps on the TV with the default settings,
at 1600x900 and 1472x828. Handheld with the cap off: 45 and 42 fps. A short cutscene dipped to 28.6 fps. Heavier places may fall below 30.

## Known problems

- Areas that have not been played may still need a few shaders. Each one can cause a short stutter, once.
- A wireless controller used while the Switch is in handheld mode counts as player 2. Its face buttons then go by position, so the
  Switch's B button accepts.
- The game pauses for a second or two after you press Start on the title screen, when Revelations is installed.

## Updating from 1.0 or 1.0.1

**Make the package again** with the web installer and copy it over the old one on the SD card. Replacing `clos2-nx.nro` alone is not enough:
the shader files changed too, and with the old ones the game stops now and then to make its own. Your saves, settings and the forwarder stay.

## Changes

### 1.1

- Faster: one scene went from about 37 to 45 fps in handheld mode, with the cap off.
- On the TV the game draws at up to 1600x900 and lowers the resolution by itself, down to 720 lines, to hold 30 fps. It was 1024x720 before.
  Start the game in the dock for the full width.
- 95,361 shader variants are compiled in the browser, up from 70,473.
- CMAA2 as another kind of edge smoothing, and a "Dynamic" choice for frame generation.
- Overlays such as Status Monitor show the resolution the game really draws at.
- Taking the Switch out of the dock while playing no longer leaves the GPU at its slow speed (one place ran at 26 fps instead of 30).

### 1.0.1

- Fixed the black pages of the menu book when the Switch is docked.

### 1.0

- The first public release.
- Fixed a rare black screen at the start that could crash the whole Switch. It was seen once. The game now waits when the system is
  short of memory entries, and if that does not help it closes and writes the reason to `logs/rex/rex_crash.log`.

### 0.2.0 (not published)

- The program is optimised with a recorded play session (PGO and LTO): with other work since the build before,
  one scene went from 28 to 36 fps on the Switch.
- 70,473 shader variants are compiled in the browser, up from 7,235.
- The title update has a field of its own, apart from the DLC.

## If something goes wrong

Say where in the game it happened and what you saw. These files in `/switch/clos2-nx/` on the SD card help, if they are there: the
`logs` folder and `clos2.toml`.

## Credits

- **[masterspike52](https://github.com/masterspike52/reNut)**: reNut's renderer, reused with permission
- **[ChanseyIsTheBest](https://github.com/ChanseyIsTheBest/renut_nx_ultimate_base)**: the ultimate base, its installer and the ports they
  were made from
- **[Tom Clay](https://github.com/rexglue/rexglue-sdk)** and the **[Xenia](https://xenia.jp)** team: the ReXGlue SDK and the work it is built on
- renut-nx, sa2-nx, NetherSX2_nx, battd_nx and the bejeweled3-nx and zuma ports

Everything else the installer uses is listed in [NOTICES.md](NOTICES.md). GPL-3.0 where the sources are.

Castlevania and Lords of Shadow are trademarks of Konami Digital Entertainment. Not affiliated with or endorsed by Konami, MercurySteam,
Microsoft or Nintendo.
