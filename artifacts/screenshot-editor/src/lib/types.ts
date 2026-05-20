export type Device =
  | "iphone"
  | "ipad"
  | "android"
  | "android-7"
  | "android-10"
  | "feature-graphic";

export type Orientation = "portrait" | "landscape";

export type Platform = "ios" | "android";

export type SlideLayout =
  | "hero"
  | "device-bottom"
  | "device-top"
  | "two-devices"
  | "no-device"
  | "split-landscape"
  | "feature-graphic";

export type ElementTransform = {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  zIndex?: number;
};

export type ElementId = "caption" | "device" | "deviceSecondary";

export type LocalizedText = Partial<Record<string, string>>;

export type PatternId =
  | "none"
  | "mesh"
  | "grain"
  | "glass"
  | "blobs"
  | "grid"
  | "glow"
  | "paper"
  | "depth";

export type TextStickerShape = "pill" | "rect" | "none";

export type EmojiSticker = {
  kind?: "emoji";
  id: string;
  emoji: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  zIndex?: number;
};

export type TextSticker = {
  kind: "text";
  id: string;
  text: string;
  fontSize: number;
  color: string;
  bg: string;
  shape: TextStickerShape;
  fontWeight: "400" | "700" | "900";
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  zIndex?: number;
};

export type Sticker = EmojiSticker | TextSticker;

export type Slide = {
  id: string;
  layout: SlideLayout;
  label: LocalizedText;
  headline: LocalizedText;
  screenshot: string;
  screenshotSecondary?: string;
  inverted?: boolean;
  pattern?: PatternId;
  patternIntensity?: number;
  transforms?: Partial<Record<ElementId, ElementTransform>>;
  callouts?: Callout[];
  stickers?: Sticker[];
  frameColor?: string;
  gradient?: {
    color1: string;
    color2: string;
    angle: number;
  };
};

export type ThemeId =
  | "clean-light"
  | "dark-bold"
  | "warm-editorial"
  | "ocean-fresh"
  | "midnight"
  | "rose"
  | "forest"
  | "sunset"
  | "arctic"
  | "neon";

export type Theme = {
  id: ThemeId;
  name: string;
  bg: string;
  bgAlt: string;
  fg: string;
  fgAlt: string;
  accent: string;
  muted: string;
};

export type Callout = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zoom: number;
  posX: number;
  posY: number;
};

export type ProjectState = {
  appName: string;
  themeId: ThemeId;
  locales: string[];
  locale: string;
  device: Device;
  orientation: Orientation;
  slidesByDevice: Record<Device, Slide[]>;
  appIcon?: string;
  fontFamily?: string;
};
