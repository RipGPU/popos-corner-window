import Clutter from 'gi://Clutter';
import GObject from 'gi://GObject';
import Meta from 'gi://Meta';
import Shell from 'gi://Shell';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

const CornerActor = GObject.registerClass(
class CornerActor extends St.Widget {
    _init(window, op) {
        super._init({
            name: 'corner-actor',
            reactive: true,
            can_focus: false,
            style: 'background-color: rgba(0, 0, 0, 0);',
        });

        this._window = window;
        this._op = op;

        this.set_cursor_name(this._getCursorName());
    }

    _getCursorName() {
        switch (this._op) {
            case Meta.GrabOp.RESIZING_NW: return 'nw-resize';
            case Meta.GrabOp.RESIZING_NE: return 'ne-resize';
            case Meta.GrabOp.RESIZING_SW: return 'sw-resize';
            case Meta.GrabOp.RESIZING_SE: return 'se-resize';
            default: return 'crosshair';
        }
    }

    vfunc_button_press_event(event) {
        if (event.get_button() === 1) {
            let [x, y] = event.get_coords();
            // In GNOME 46, begin_grab_op is on Meta.Display
            global.display.begin_grab_op(this._window, this._op, 1, x, y, event.get_time());
            return Clutter.EVENT_STOP;
        }
        return Clutter.EVENT_PROPAGATE;
    }
});

class WindowCorners {
    constructor(window, settings) {
        this.window = window;
        this.settings = settings;
        this.actors = [];

        let windowActor = this.window.get_compositor_private();
        if (!windowActor) return;

        const ops = [
            Meta.GrabOp.RESIZING_NW, Meta.GrabOp.RESIZING_NW,
            Meta.GrabOp.RESIZING_NE, Meta.GrabOp.RESIZING_NE,
            Meta.GrabOp.RESIZING_SW, Meta.GrabOp.RESIZING_SW,
            Meta.GrabOp.RESIZING_SE, Meta.GrabOp.RESIZING_SE
        ];

        for (let op of ops) {
            let actor = new CornerActor(window, op);
            windowActor.add_child(actor);
            this.actors.push(actor);
        }

        this.update();
    }

    update() {
        let windowActor = this.window.get_compositor_private();
        if (!windowActor) return;

        let frameRect = this.window.get_frame_rect();
        let bufferRect = this.window.get_buffer_rect();

        // Offset of frame within the buffer/actor
        let ox = frameRect.x - bufferRect.x;
        let oy = frameRect.y - bufferRect.y;
        let w = frameRect.width;
        let h = frameRect.height;

        let T = this.settings.get_int('corner-threshold');
        let B = this.settings.get_int('border-thickness');
        let halfB = B / 2;

        // NW Corner
        this.actors[0].set_position(ox - halfB, oy - halfB);
        this.actors[0].set_size(T, B);
        this.actors[1].set_position(ox - halfB, oy - halfB);
        this.actors[1].set_size(B, T);

        // NE Corner
        this.actors[2].set_position(ox + w - T + halfB, oy - halfB);
        this.actors[2].set_size(T, B);
        this.actors[3].set_position(ox + w - halfB, oy - halfB);
        this.actors[3].set_size(B, T);

        // SW Corner
        this.actors[4].set_position(ox - halfB, oy + h - halfB);
        this.actors[4].set_size(T, B);
        this.actors[5].set_position(ox - halfB, oy + h - T + halfB);
        this.actors[5].set_size(B, T);

        // SE Corner
        this.actors[6].set_position(ox + w - T + halfB, oy + h - halfB);
        this.actors[6].set_size(T, B);
        this.actors[7].set_position(ox + w - halfB, oy + h - T + halfB);
        this.actors[7].set_size(B, T);

        // Hide if maximized
        let visible = !this.window.get_maximized();
        this.actors.forEach(a => {
            if (visible) a.show(); else a.hide();
        });
    }

    destroy() {
        this.actors.forEach(a => a.destroy());
        this.actors = [];
    }
}

class WindowManager {
    constructor(extension) {
        this._extension = extension;
        this._settings = extension.getSettings();
        this._windowData = new Map();

        this._windowAddedId = global.display.connect('window-created', (d, win) => {
            Meta.later_add(Meta.LaterType.BEFORE_REDRAW, () => {
                this._addWindow(win);
                return false;
            });
        });

        this._settingsId = this._settings.connect('changed', () => {
            this._updateAll();
        });

        this._initWindows();
    }

    _initWindows() {
        global.display.get_tab_list(Meta.TabList.NORMAL_WINDOWS, null).forEach(win => {
            this._addWindow(win);
        });
    }

    _addWindow(window) {
        if (!window.allows_resize() || this._windowData.has(window))
            return;

        let corners = new WindowCorners(window, this._settings);
        if (corners.actors.length === 0) return;

        let ids = [
            window.connect('notify::frame-rect', () => corners.update()),
            window.connect('notify::maximized-state', () => corners.update()),
            window.connect('unmanaged', () => this._removeWindow(window))
        ];

        this._windowData.set(window, { corners, ids });
    }

    _updateAll() {
        for (let data of this._windowData.values()) {
            data.corners.update();
        }
    }

    _removeWindow(window) {
        let data = this._windowData.get(window);
        if (data) {
            data.corners.destroy();
            data.ids.forEach(id => window.disconnect(id));
            this._windowData.delete(window);
        }
    }

    destroy() {
        global.display.disconnect(this._windowAddedId);
        this._settings.disconnect(this._settingsId);
        for (let window of Array.from(this._windowData.keys())) {
            this._removeWindow(window);
        }
    }
}

export default class PopOSCornerResizerExtension extends Extension {
    enable() {
        this._wm = new WindowManager(this);
    }

    disable() {
        if (this._wm) {
            this._wm.destroy();
            this._wm = null;
        }
    }
}
