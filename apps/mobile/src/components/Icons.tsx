import { View, type ColorValue } from 'react-native';

export function BrandMark({
  size = 40,
  bg,
  fg,
  accent,
}: {
  size?: number;
  bg: string;
  fg: string;
  accent: string;
}) {
  const unit = size / 40;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        backgroundColor: bg,
        borderWidth: 1.5,
        borderColor: accent,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          position: 'absolute',
          top: -6 * unit,
          right: -6 * unit,
          width: 22 * unit,
          height: 22 * unit,
          borderRadius: 11 * unit,
          backgroundColor: accent,
          opacity: 0.22,
        }}
      />
      <View
        style={{
          width: 14 * unit,
          height: 14 * unit,
          borderWidth: 2.4 * unit,
          borderColor: fg,
          borderRadius: 3.5 * unit,
          transform: [{ rotate: '45deg' }],
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: 5 * unit,
            height: 5 * unit,
            borderRadius: 2.5 * unit,
            backgroundColor: accent,
          }}
        />
      </View>
    </View>
  );
}

export function NavIcon({
  kind,
  color,
  active,
}: {
  kind: 'sites' | 'assets' | 'risk' | 'reports' | 'account';
  color: ColorValue;
  active?: boolean;
}) {
  const w = 18;
  const stroke = active ? 2.1 : 1.7;
  if (kind === 'sites') {
    return (
      <View
        style={{
          width: w,
          height: w,
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 3,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={{
              width: 7,
              height: 7,
              borderRadius: 2,
              borderWidth: stroke,
              borderColor: color,
              backgroundColor: active && i === 0 ? color : 'transparent',
            }}
          />
        ))}
      </View>
    );
  }
  if (kind === 'assets') {
    return (
      <View
        style={{
          width: w,
          height: w,
          justifyContent: 'space-between',
          paddingVertical: 2,
        }}
      >
        {[0.85, 0.55, 1].map((ratio, idx) => (
          <View
            key={idx}
            style={{
              height: 3.2,
              width: w * ratio,
              borderRadius: 2,
              backgroundColor: color,
              opacity: active || idx !== 1 ? 1 : 0.65,
            }}
          />
        ))}
      </View>
    );
  }
  if (kind === 'risk') {
    return (
      <View
        style={{
          width: w,
          height: w,
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          paddingHorizontal: 1,
        }}
      >
        {[7, 13, 17, 10].map((h, i) => (
          <View
            key={i}
            style={{
              width: 3,
              height: h,
              borderRadius: 1.5,
              backgroundColor: color,
              opacity: active || i === 2 ? 1 : 0.7,
            }}
          />
        ))}
      </View>
    );
  }
  if (kind === 'reports') {
    return (
      <View
        style={{
          width: 15,
          height: 18,
          borderRadius: 3,
          borderWidth: stroke,
          borderColor: color,
          padding: 2.5,
          justifyContent: 'space-evenly',
        }}
      >
        <View style={{ height: 1.8, width: 8, backgroundColor: color }} />
        <View style={{ height: 1.8, width: 6, backgroundColor: color }} />
        <View style={{ height: 1.8, width: 8, backgroundColor: color }} />
      </View>
    );
  }
  return (
    <View
      style={{
        width: w,
        height: w,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
      }}
    >
      <View
        style={{
          width: 7,
          height: 7,
          borderRadius: 3.5,
          borderWidth: stroke,
          borderColor: color,
          backgroundColor: active ? color : 'transparent',
        }}
      />
      <View
        style={{
          width: 14,
          height: 6.5,
          borderTopLeftRadius: 7,
          borderTopRightRadius: 7,
          borderWidth: stroke,
          borderBottomWidth: 0,
          borderColor: color,
        }}
      />
    </View>
  );
}
