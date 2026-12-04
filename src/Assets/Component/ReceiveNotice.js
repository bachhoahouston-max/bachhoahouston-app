import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CalendarCheck, Mail } from 'lucide-react-native';
import { FONTS } from '../Helpers/constant';

const ICONS = { calendar: CalendarCheck, mail: Mail };

// Green information box shown under the selected "how to receive" option.
const ReceiveNotice = ({ icon = 'calendar', title, lines }) => {
  const Icon = ICONS[icon];

  return (
    <View style={styles.box}>
      <Icon size={28} color="#16A34A" />
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {lines.map(line => (
          <Text key={line} style={styles.line}>
            {line}
          </Text>
        ))}
      </View>
    </View>
  );
};

export default ReceiveNotice;

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    backgroundColor: '#F0FDF4',
  },
  copy: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    color: '#166534',
    fontFamily: FONTS.SemiBold,
  },
  line: {
    fontSize: 13,
    lineHeight: 19,
    color: '#166534',
    fontFamily: FONTS.Regular,
  },
});
