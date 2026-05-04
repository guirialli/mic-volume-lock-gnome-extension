import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';

import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

export default class MicVolumeLockPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        window.set_title('Mic Volume Lock');

        const page = new Adw.PreferencesPage({
            title: 'Mic Volume Lock',
            iconName: 'audio-input-microphone-symbolic',
        });

        const group = new Adw.PreferencesGroup({
            title: 'Microphone Settings',
        });

        page.add(group);

        const enabledRow = new Adw.SwitchRow({
            title: 'Enable Mic Lock',
            subtitle: 'Force the default microphone volume to the configured value.',
        });
        settings.bind('enabled', enabledRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        group.add(enabledRow);

        const volumeAdjustment = new Gtk.Adjustment({
            lower: 0,
            upper: 100,
            stepIncrement: 1,
            pageIncrement: 5,
        });
        const volumeSpin = new Gtk.SpinButton({
            adjustment: volumeAdjustment,
            numeric: true,
            climbRate: 1,
            digits: 0,
            valign: Gtk.Align.CENTER,
        });
        const volumeRow = new Adw.ActionRow({
            title: 'Locked Volume',
            subtitle: 'Percentage applied to the default microphone.',
        });
        volumeRow.add_suffix(volumeSpin);
        volumeRow.activatableWidget = volumeSpin;
        volumeAdjustment.value = Math.min(settings.get_uint('volume'), 100);
        volumeSpin.connect('value-changed', spin => {
            settings.set_uint('volume', spin.get_value_as_int());
        });
        settings.connect('changed::volume', () => {
            const value = Math.min(settings.get_uint('volume'), 100);

            if (volumeSpin.get_value_as_int() !== value)
                volumeSpin.set_value(value);
        });
        group.add(volumeRow);

        const intervalAdjustment = new Gtk.Adjustment({
            lower: 500,
            upper: 60000,
            stepIncrement: 100,
            pageIncrement: 1000,
        });
        const intervalSpin = new Gtk.SpinButton({
            adjustment: intervalAdjustment,
            numeric: true,
            climbRate: 100,
            digits: 0,
            valign: Gtk.Align.CENTER,
        });
        const intervalRow = new Adw.ActionRow({
            title: 'Reapply Interval',
            subtitle: 'Time in milliseconds between each volume reapply operation.',
        });
        intervalRow.add_suffix(intervalSpin);
        intervalRow.activatableWidget = intervalSpin;
        intervalAdjustment.value = Math.max(settings.get_uint('interval'), 500);
        intervalSpin.connect('value-changed', spin => {
            settings.set_uint('interval', Math.max(spin.get_value_as_int(), 500));
        });
        settings.connect('changed::interval', () => {
            const value = Math.max(settings.get_uint('interval'), 500);

            if (intervalSpin.get_value_as_int() !== value)
                intervalSpin.set_value(value);
        });
        group.add(intervalRow);

        const unmuteRow = new Adw.SwitchRow({
            title: 'Automatically Unmute',
            subtitle: 'Keep the default microphone unmuted while Mic Lock is enabled.',
        });
        settings.bind('unmute', unmuteRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        group.add(unmuteRow);

        window.add(page);
    }
}
