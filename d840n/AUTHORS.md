# Authors and provenance

This branch is a community port of the ZTE ZX279133/SK-D840N BSP to OpenWrt main
at commit `00b7606518cb73f4d8a68eec047efce71434f0d8` (Linux 6.18.68).

## OpenWrt 6.18 port

- **Qier LU** <lvqier@gmail.com> — OpenWrt main 6.18 port, integration and
  adaptation, build and device validation, documentation and release preparation.
  Qier LU is the git author of every commit in this branch.
- **deepseek-flash** (DeepSeek model) — code and documentation collaboration,
  review and validation support. The only `Co-authored-by` trailer on these
  commits credits deepseek-flash.

## Original implementation / upstream source (not commit co-authors)

- **ZWRT Project** — original ZTE ZX279133 BSP, drivers, packages, LuCI UI, and
  related implementation work: <https://github.com/fxfall/ZWRT>.
- Source-Commit: `b3bbdd69ff3f9d1de95e8ab4d20d217a054fbe67` — reviewed original
  ZWRT full BSP snapshot.
- Source-Commit: `d8a351989e376e74d902a79430b51c3d828ba9c9` — original ZWRT
  port/package snapshot.
- Source-Commit: `770b9f0ccf82e83901a3110f8c9611e4d631b44c` — ZWRT `next`
  (2026-12-28), D840N-relevant rebase source.

The ZWRT source lineage is `d8a3519` (port snapshot) → `b3bbdd6` (reviewed full
BSP snapshot) → `770b9f0` (`next`). The round-78 rebase carries forward the
D840N-relevant subset of `770b9f0`: refreshed 7.3 patch sources and selected
target/package files, not unrelated boards, Wi-Fi, zmesh or IPTV content.

ZWRT Project is credited as the original implementation and upstream source of
the port. ZWRT Project and the authors of those upstream commits did not directly
participate in the commits of this branch and are **not co-authors** of them.

The original ZWRT project's copyright and license notices remain applicable to
its source files. OpenWrt and third-party code keep their respective upstream
notices. See [NOTICE](NOTICE) for additional scope and licensing information.
