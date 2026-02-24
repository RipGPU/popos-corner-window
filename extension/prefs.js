import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class PopOSCornerResizerPrefs extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const page = new Adw.PreferencesPage();
        const group = new Adw.PreferencesGroup();
        page.add(group);

        const settings = this.getSettings();

        // Corner Threshold
        const thresholdRow = new Adw.ActionRow({
            title: 'Corner Threshold',
            subtitle: 'Size of the corner grab area (pixels)',
        });
        const thresholdSpin = new Gtk.SpinButton({
            adjustment: new Gtk.Adjustment({
                lower: 10,
                upper: 100,
                step_increment: 1,
            }),
            valign: Gtk.Align.CENTER,
        });
        settings.bind('corner-threshold', thresholdSpin, 'value', Gio.SettingsBindFlags.DEFAULT);
        thresholdRow.add_suffix(thresholdSpin);
        group.add(thresholdRow);

        // Border Thickness
        const borderRow = new Adw.ActionRow({
            title: 'Border Thickness',
            subtitle: 'Thickness of the grab area (pixels)',
        });
        const borderSpin = new Gtk.SpinButton({
            adjustment: new Gtk.Adjustment({
                lower: 1,
                upper: 50,
                step_increment: 1,
            }),
            valign: Gtk.Align.CENTER,
        });
        settings.bind('border-thickness', borderSpin, 'value', Gio.SettingsBindFlags.DEFAULT);
        borderRow.add_suffix(borderSpin);
        group.add(borderRow);

        window.add(page);
    }
}
