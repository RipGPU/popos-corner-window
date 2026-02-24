# Pop!_OS Corner Window Resizer

This project provides two solutions for making diagonal window resizing easier by enlarging the corner hitboxes.

## Solution 1: GNOME Shell Extension (Recommended)
This extension works on Pop!_OS GNOME (standard session) and other GNOME-based distributions.

### Installation
1. Ensure you have `make`, `zip`, and `glib-compile-schemas` installed.
2. Run:
   ```bash
   make install
   ```
3. Restart GNOME Shell (Alt+F2, type 'r', Enter; or log out and log back in).
4. Enable the extension using "Extensions" or "Extension Manager" app.
5. Configure the threshold in the extension settings.

## Solution 2: COSMIC Compositor Patch
This is for the new COSMIC Desktop (Alpha). It requires modifying and recompiling the compositor.

Refer to [COSMIC_PATCH.md](COSMIC_PATCH.md) for detailed instructions and the Rust logic.

## Logic Details
- **Corner Threshold**: Default 30px. Any click within 30px of a corner along the window border triggers a diagonal resize.
- **Border Thickness**: Default 10px (configurable). This is the thickness of the "grab area" where the cursor changes.
- **L-Shape Priority**: The corner zones are prioritized over side zones. If you are near a corner, the diagonal resize takes precedence even if you are on a straight edge.
