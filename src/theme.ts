// Liquid Glass theme — blue & white
export const theme = {
  colors: {
    // Primary blues
    primary: '#2563EB',
    primaryDark: '#1D4ED8',
    primaryLight: '#60A5FA',
    sky: '#38BDF8',
    paleBlue: '#DBEAFE',
    iceBlue: '#E0F2FE',

    // Backgrounds
    bgGradientStart: '#DBEAFE',
    bgGradientMid: '#EFF6FF',
    bgGradientEnd: '#FFFFFF',

    // Glass surfaces
    glass: 'rgba(255,255,255,0.55)',
    glassStrong: 'rgba(255,255,255,0.72)',
    glassSoft: 'rgba(255,255,255,0.38)',
    glassBorder: 'rgba(255,255,255,0.85)',
    glassBorderSoft: 'rgba(255,255,255,0.45)',
    glassInnerHighlight: 'rgba(255,255,255,0.9)',

    // Orb colors
    orb1: '#93C5FD',
    orb2: '#38BDF8',
    orb3: '#BFDBFE',

    // Text
    text: '#0F172A',
    textMuted: '#64748B',
    textLight: '#94A3B8',
    textInverse: '#FFFFFF',

    // Status
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',

    // Misc
    divider: 'rgba(15, 23, 42, 0.06)',
    shadow: 'rgba(37, 99, 235, 0.18)',
    shadowSoft: 'rgba(15, 23, 42, 0.08)',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 28,
    xxxl: 40,
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 20,
    xl: 28,
    pill: 999,
  },
  glassShadow: {
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  softShadow: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
};

export type Theme = typeof theme;
