# popos-corner-window

Here is a clear, concise prompt you can give your programmer:

"Create a GNOME Shell extension (or COSMIC compositor patch if targeting Pop!_OS COSMIC) that makes diagonal window resizing easier by enlarging the effective hitbox/grab area for the four window corners.

Current problem (in Pop!_OS GNOME or COSMIC): You must place the mouse cursor exactly on the 1–2 pixel corner to get the diagonal resize cursor. Slightly off → only horizontal or vertical resize.

Goal: Make the corner grab zone larger and adjustable (user-configurable, e.g. 10–50 pixels from corner).

Requirements:
- Detect when mouse is near any window corner (within configurable radius, say default 20–30 px).
- When near corner, force diagonal resize mode (both X and Y axes) even if cursor is slightly inside the edge or not pixel-perfect on corner.
- Preserve normal edge resizing (horizontal/vertical) when on sides but not near corner.
- Work on Wayland (primary) and X11.
- Add settings panel (via GNOME Extensions prefs or COSMIC config) to adjust hitbox size (slider or numeric input).
- Optional: visual feedback (e.g. temporary cursor change or highlight) when in enlarged corner zone.

Bonus if it hooks into Mutter window manager events or COSMIC equivalents for grab detection.

Do not break Super + right-click drag resize (keep as fallback).

Target: Pop!_OS (GNOME 46+ or COSMIC latest). Provide install instructions and source on GitHub."

X AND Y can by made together only one number to ajust them both
