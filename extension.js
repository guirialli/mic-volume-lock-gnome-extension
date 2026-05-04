import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as QuickSettings from 'resource:///org/gnome/shell/ui/quickSettings.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

const MIN_INTERVAL_MS = 500;
const MAX_VOLUME = 100;
const DEFAULT_AUDIO_SOURCE = '@DEFAULT_AUDIO_SOURCE@';

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

const MicLockToggle = GObject.registerClass(
class MicLockToggle extends QuickSettings.QuickMenuToggle {
    _init(extension) {
        super._init({
            title: 'Mic Lock',
            iconName: 'audio-input-microphone-symbolic',
            toggleMode: true,
        });

        this._settings = extension.getSettings();
        this._settingsSignalIds = [];

        this.menu.setHeader('audio-input-microphone-symbolic', 'Mic Lock', 'Locks the default microphone volume');
        this.menu.addAction('Settings', () => extension.openPreferences());

        this._toggleSignalId = this.connect('clicked', () => {
            this._settings.set_boolean('enabled', !this._settings.get_boolean('enabled'));
        });

        this._settingsSignalIds.push(this._settings.connect('changed::enabled', () => this._sync()));
        this._settingsSignalIds.push(this._settings.connect('changed::volume', () => this._sync()));

        this._sync();
    }

    _sync() {
        const enabled = this._settings.get_boolean('enabled');
        const volume = clamp(this._settings.get_uint('volume'), 0, MAX_VOLUME);

        this.checked = enabled;
        this.subtitle = enabled ? `Locked at ${volume}%` : 'Disabled';
    }

    destroy() {
        if (this._toggleSignalId) {
            this.disconnect(this._toggleSignalId);
            this._toggleSignalId = 0;
        }

        for (const signalId of this._settingsSignalIds)
            this._settings.disconnect(signalId);

        this._settingsSignalIds = [];
        this._settings = null;

        super.destroy();
    }
});

const MicLockIndicator = GObject.registerClass(
class MicLockIndicator extends QuickSettings.SystemIndicator {
    _init(extension) {
        super._init();

        this._settings = extension.getSettings();
        this._indicator = this._addIndicator();
        this._indicator.iconName = 'audio-input-microphone-symbolic';
        this._indicator.visible = this._settings.get_boolean('enabled');

        this._enabledSignalId = this._settings.connect('changed::enabled', () => {
            this._indicator.visible = this._settings.get_boolean('enabled');
        });

        this.quickSettingsItems.push(new MicLockToggle(extension));
    }

    destroy() {
        if (this._enabledSignalId) {
            this._settings.disconnect(this._enabledSignalId);
            this._enabledSignalId = 0;
        }

        for (const item of this.quickSettingsItems.splice(0))
            item.destroy();

        this._settings = null;
        super.destroy();
    }
});

export default class MicVolumeLockExtension extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._timerId = 0;
        this._signalIds = [];

        this._indicator = new MicLockIndicator(this);
        Main.panel.statusArea.quickSettings.addExternalIndicator(this._indicator);

        this._signalIds.push(this._settings.connect('changed::enabled', () => {
            if (this._settings.get_boolean('enabled'))
                this._startTimer();
            else
                this._stopTimer();
        }));

        this._signalIds.push(this._settings.connect('changed::interval', () => {
            if (this._settings.get_boolean('enabled'))
                this._startTimer();
        }));

        this._signalIds.push(this._settings.connect('changed::volume', () => {
            if (this._settings.get_boolean('enabled'))
                this._applyLock();
        }));

        this._signalIds.push(this._settings.connect('changed::unmute', () => {
            if (this._settings.get_boolean('enabled'))
                this._applyLock();
        }));

        if (this._settings.get_boolean('enabled'))
            this._startTimer();
    }

    disable() {
        this._stopTimer();

        for (const signalId of this._signalIds)
            this._settings.disconnect(signalId);

        this._signalIds = [];

        if (this._indicator) {
            this._indicator.destroy();
            this._indicator = null;
        }

        this._settings = null;
    }

    _getVolume() {
        return clamp(this._settings.get_uint('volume'), 0, MAX_VOLUME);
    }

    _getInterval() {
        return Math.max(this._settings.get_uint('interval'), MIN_INTERVAL_MS);
    }

    _startTimer() {
        this._stopTimer();
        this._applyLock();

        this._timerId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, this._getInterval(), () => {
            this._applyLock();
            return GLib.SOURCE_CONTINUE;
        });
        console.log('Mic Volume Lock started');
    }

    _stopTimer() {
        if (!this._timerId)
            return;

        GLib.source_remove(this._timerId);
        this._timerId = 0;
        console.log('Mic Volume Lock stopped');
    }

    _applyLock() {
        const volume = this._getVolume();
        this._runWpctl(['set-volume', DEFAULT_AUDIO_SOURCE, `${volume}%`]);

        if (this._settings.get_boolean('unmute'))
            this._runWpctl(['set-mute', DEFAULT_AUDIO_SOURCE, '0']);
    }

    _runWpctl(args) {
        try {
            const subprocess = new Gio.Subprocess({
                argv: ['wpctl', ...args],
                flags: Gio.SubprocessFlags.STDOUT_SILENCE | Gio.SubprocessFlags.STDERR_PIPE,
            });

            subprocess.init(null);
            subprocess.communicate_utf8_async(null, null, (process, result) => {
                try {
                    const [, , stderr] = process.communicate_utf8_finish(result);

                    if (!process.get_successful())
                        console.error(`Mic Volume Lock: Failed to run wpctl ${args.join(' ')}: ${stderr?.trim() || 'unknown error'}`);
                } catch (error) {
                    console.error(`Mic Volume Lock: Failed to finish wpctl: ${error.message}`);
                }
            });
        } catch (error) {
            console.error(`Mic Volume Lock: Failed to run wpctl ${args.join(' ')}: ${error.message}`);
        }
    }
}
