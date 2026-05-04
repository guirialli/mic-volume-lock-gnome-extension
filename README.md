# Mic Volume Lock

Mic Volume Lock is a GNOME Shell extension that keeps the default microphone volume fixed at a configured percentage.

## What it does

The extension appears in GNOME Quick Settings as a `Mic Lock` toggle with a submenu. The main button enables or disables the lock. The arrow button opens quick actions, including `Settings`.

When enabled, the extension periodically reapplies the configured volume to the current user's default microphone source using `wpctl` with PipeWire/WirePlumber. It does not require `sudo` and does not install a daemon.

## Requirements

- GNOME Shell 45 or newer
- PipeWire with WirePlumber
- `wpctl` available in the user's session
- `glib-compile-schemas`

Check your GNOME Shell version:

```bash
gnome-shell --version
```

## Installation

Install locally without sudo:

```bash
./install.sh
gnome-extensions enable mic-volume-lock@local
```

The installer copies the extension to `~/.local/share/gnome-shell/extensions/mic-volume-lock@local` and compiles the GSettings schemas.

To compile schemas manually:

```bash
glib-compile-schemas ~/.local/share/gnome-shell/extensions/mic-volume-lock@local/schemas
```

On Wayland, you may need to log out and log back in after installing or updating the extension.

## Usage

Enable the extension:

```bash
gnome-extensions enable mic-volume-lock@local
```

Disable the extension:

```bash
gnome-extensions disable mic-volume-lock@local
```

Open preferences:

```bash
gnome-extensions prefs mic-volume-lock@local
```

In GNOME Quick Settings, click the main `Mic Lock` button to enable or disable volume locking. Click the arrow on the right side of the button to open the submenu.

## Preferences

The preferences window lets you configure:

- Whether Mic Lock is enabled
- The locked microphone volume, from 0% to 100%
- The reapply interval in milliseconds, with a 500 ms safety minimum
- Whether the extension should automatically unmute the default microphone

## NixOS Development Shell

Enter the development shell:

```bash
nix develop
```

The shell includes tools useful for GNOME Shell extension development and PipeWire/WirePlumber testing, including `gjs`, `glib`, `gnome-shell`, `gtk4`, `libadwaita`, and `wireplumber`.

## Testing wpctl manually

Verify that `wpctl` works in your user session:

```bash
wpctl set-volume @DEFAULT_AUDIO_SOURCE@ 70%
wpctl set-mute @DEFAULT_AUDIO_SOURCE@ 0
```

These commands affect only the current user's default microphone source. If the default source changes, `@DEFAULT_AUDIO_SOURCE@` points to the new default source.

## Debugging

Follow GNOME Shell logs:

```bash
journalctl --user -f /usr/bin/gnome-shell
```

If `wpctl` is missing or fails, the extension logs the error and keeps GNOME Shell running.

## Uninstalling

Disable the extension and remove the local installation directory:

```bash
gnome-extensions disable mic-volume-lock@local
rm -rf ~/.local/share/gnome-shell/extensions/mic-volume-lock@local
```

On Wayland, log out and log back in if GNOME Shell still shows the removed extension.

## Known limitations

- The extension controls the default PipeWire source volume, not application-specific input gain.
- Some applications may apply their own gain after the system volume is set.
- Very short intervals can create unnecessary process churn because each reapply operation calls `wpctl`.
- The extension depends on `wpctl` being available in the GNOME Shell user environment.
