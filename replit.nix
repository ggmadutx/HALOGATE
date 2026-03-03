{ pkgs }: {
  deps = [
    pkgs.libxkbcommon
    pkgs.mesa
    pkgs.xorg.libXfixes
    pkgs.xorg.libXext
    pkgs.expat
    pkgs.dbus
    pkgs.xorg.libxcb
    pkgs.xorg.libX11
    pkgs.alsa-lib
    pkgs.pango
    pkgs.gtk3
    pkgs.xorg.libXrandr
    pkgs.xorg.libXdamage
    pkgs.xorg.libXcomposite
    pkgs.libdrm
    pkgs.cups
    pkgs.atk
    pkgs.nspr
    pkgs.nss
    pkgs.glib
    pkgs.jq
    pkgs.clamav
  ];
}
