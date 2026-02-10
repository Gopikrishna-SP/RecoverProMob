import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Line } from 'react-native-svg';

const Logo = ({ size = 40, showText = true }) => {
  const iconSize = size;
  const textSize = size * 0.6;

  return (
    <View style={styles.container}>
      <View style={[styles.iconBox, { width: iconSize, height: iconSize }]}>
        <Svg
          width={iconSize * 0.55}
          height={iconSize * 0.55}
          viewBox="0 0 229 229"
        >
          <Path
            d="M183.4,45.9l-26.5,26.5c15.4,15.3,23.2,33.8,23.2,55.5 c0,21.7-7.7,40.2-23.2,55.5c-15.3,15.3-33.8,23-55.3,23 c-21.7,0-40.2-7.7-55.5-23l26.5-26.3 c-15.3-15.3-23-33.8-23-55.5s7.7-40.2,23-55.6 c15.3-15.3,33.8-23,55.5-23c21.6,0,40.1,7.7,55.5,23z"
            fill="#FFFFFF"
          />
          <Line
            x1="40"
            y1="189"
            x2="189"
            y2="40"
            stroke="#FFFFFF"
            strokeWidth="16"
            strokeLinecap="round"
          />
        </Svg>
      </View>

      {showText && (
        <Text style={[styles.text, { fontSize: textSize }]}>RecoverPro</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBox: {
    backgroundColor: '#00A550',
    borderRadius: 7,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 3,
  },
  text: {
    fontWeight: '700',
    color: '#334155',
  },
});

export default Logo;