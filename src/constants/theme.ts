export const Colors = {
  light: {
    text: "#000000",
    background: "#ffffff",
    backgroundElement: "#F0F0F3",
    backgroundSelected: "#E0E1E6",
    textSecondary: "#60646C",
    // SeenIt brand colors, same values as si-web's globals.css
    primary: "#5046E5",
    onPrimary: "#ffffff",
    // Behind an icon, e.g. the envelope on "Tjek din e-mail"
    primaryBackground: "#E0E7FF",
    // Text links. In dark mode a lighter shade, since #5046E5 is hard to read on black
    link: "#5046E5",
    border: "#5B6073",
    inputBackground: "#ffffff",
    danger: "#B32318",
    dangerBackground: "#FEECEA",
    dangerText: "#591E10",
  },
  dark: {
    text: "#ffffff",
    background: "#000000",
    backgroundElement: "#212225",
    backgroundSelected: "#2E3135",
    textSecondary: "#B0B4BA",
    primary: "#5046E5",
    onPrimary: "#ffffff",
    primaryBackground: "#2A2760",
    link: "#A5A0F5",
    border: "#B0B4BA",
    inputBackground: "#212225",
    danger: "#FF8A80",
    dangerBackground: "#3B1512",
    dangerText: "#FFDAD5",
  },
} as const;

export type ThemeColor = keyof typeof Colors.light;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const MaxContentWidth = 800;
