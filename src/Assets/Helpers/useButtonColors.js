import { useEffect, useState } from 'react';
import { GetApi } from './Service';

const HEX = /^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
const DEFAULTS = {
  buttonColor: '#2E7D32',
  buttonIconColor: '#FFFFFF',
  priceColor: '#C62828',
  priceBackgroundColor: null, // null = no background
};

// Shared across all cards: fetched once per app session, then cached.
let colors = DEFAULTS;
let request = null;
const listeners = new Set();

const load = () => {
  if (request) return;
  request = GetApi('getsetting', {}).then(
    res => {
      const s = res?.setting?.[0];
      const next = {
        buttonColor: HEX.test(s?.buttonColor) ? s.buttonColor : DEFAULTS.buttonColor,
        buttonIconColor: HEX.test(s?.buttonIconColor)
          ? s.buttonIconColor
          : DEFAULTS.buttonIconColor,
        priceColor: HEX.test(s?.priceColor) ? s.priceColor : DEFAULTS.priceColor,
        priceBackgroundColor: HEX.test(s?.priceBackgroundColor) ? s.priceBackgroundColor : null,
      };
      if (
        next.buttonColor !== colors.buttonColor ||
        next.buttonIconColor !== colors.buttonIconColor ||
        next.priceColor !== colors.priceColor ||
        next.priceBackgroundColor !== colors.priceBackgroundColor
      ) {
        colors = next;
        listeners.forEach(fn => fn(colors));
      }
    },
    () => {
      request = null; // allow a retry on the next mount
    },
  );
};

const useButtonColors = () => {
  const [value, setValue] = useState(colors);
  useEffect(() => {
    listeners.add(setValue);
    setValue(colors);
    load();
    return () => listeners.delete(setValue);
  }, []);
  return value;
};

export default useButtonColors;
