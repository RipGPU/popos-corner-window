# COSMIC Compositor (cosmic-comp) Patch Guide

This guide describes how to implement the "Enlarged Corner Hitbox" logic in the COSMIC compositor (`cosmic-comp`).

## Target File
The window resize edge detection logic is typically located in:
`src/input/mod.rs` or `src/shell/mod.rs` (depending on the version of `cosmic-comp`).

Look for a function that determines the `ResizeEdge` based on mouse coordinates relative to the window.

## Current Logic (Simplified)
Usually, the logic checks if the mouse is within a small margin (e.g., 5px) of each edge:

```rust
let edge = if rel_x < margin && rel_y < margin {
    ResizeEdge::TOP_LEFT
} else if rel_x < margin {
    ResizeEdge::LEFT
} else if ...
```

## New Logic: Corner Priority (30px)
To implement the 30px "L-shape" corner priority, replace the edge detection logic with the following:

```rust
// Configuration (Could be moved to COSMIC settings)
let corner_threshold = 30.0;
let edge_thickness = 5.0;

let is_left_edge = rel_x < edge_thickness;
let is_right_edge = rel_x > width - edge_thickness;
let is_top_edge = rel_y < edge_thickness;
let is_bottom_edge = rel_y > height - edge_thickness;

let is_near_left = rel_x < corner_threshold;
let is_near_right = rel_x > width - corner_threshold;
let is_near_top = rel_y < corner_threshold;
let is_near_bottom = rel_y > height - corner_threshold;

let edge = if is_top_edge {
    if is_near_left { ResizeEdge::TOP_LEFT }
    else if is_near_right { ResizeEdge::TOP_RIGHT }
    else { ResizeEdge::TOP }
} else if is_bottom_edge {
    if is_near_left { ResizeEdge::BOTTOM_LEFT }
    else if is_near_right { ResizeEdge::BOTTOM_RIGHT }
    else { ResizeEdge::BOTTOM }
} else if is_left_edge {
    if is_near_top { ResizeEdge::TOP_LEFT }
    else if is_near_bottom { ResizeEdge::BOTTOM_LEFT }
    else { ResizeEdge::LEFT }
} else if is_right_edge {
    if is_near_top { ResizeEdge::TOP_RIGHT }
    else if is_near_bottom { ResizeEdge::BOTTOM_RIGHT }
    else { ResizeEdge::RIGHT }
} else {
    ResizeEdge::empty()
};
```

## How to Apply
1. Clone the `cosmic-comp` repository.
2. Search for `ResizeEdge` usage in `src/`.
3. Locate the coordinate-to-edge mapping logic.
4. Apply the math described above.
5. Recompile `cosmic-comp` using `cargo build --release`.
6. Restart the COSMIC session.
