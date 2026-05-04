{
  description = "Mic Volume Lock GNOME Shell extension dev environment";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { nixpkgs, flake-utils, ... }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs { inherit system; };
      in {
        devShells.default = pkgs.mkShell {
          packages = with pkgs; [
            gjs
            glib
            gnome-shell
            gtk4
            libadwaita
            wireplumber
            gnomeExtensions.extension-list
          ];

          shellHook = ''
            echo "Dev shell Mic Volume Lock"
            echo "Install: ./install.sh"
            echo "Preferences: gnome-extensions prefs mic-volume-lock@local"
          '';
        };
      });
}
