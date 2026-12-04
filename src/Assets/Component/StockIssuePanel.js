import React from 'react';
import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CircleAlert, Trash2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import i18n from 'i18next';
import Constants, { Currency, FONTS } from '../Helpers/constant';
import { cartLineProductId, cartQtyForProduct, isRewardItem } from '../Helpers/rewardCart';
import { navigate } from '../../../navigationRef';

const isUnavailableLine = item =>
  item?.productUnavailable === true || item?.stockStatus === 'UNAVAILABLE';

// Cart lines flagged by the stock check. Same layout as the website cart.
const StockIssuePanel = ({ items, cart, onRemove, onRemoveAll, onSetQuantity }) => {
  const { t } = useTranslation();

  if (!items.length) {
    return null;
  }

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <CircleAlert size={22} color={RED} />
        <Text style={styles.title}>
          {items.some(isUnavailableLine) ? t('Product Unavailable') : t('Out of Stock')} (
          {items.length})
        </Text>
        <TouchableOpacity style={styles.removeAll} onPress={onRemoveAll}>
          <Trash2 size={14} color={RED} />
          <Text style={styles.removeAllText}>{t('Remove all')}</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.description}>
        {t('These items are unavailable. Remove them to continue.')}
      </Text>

      <View style={styles.list}>
        {items.map((item, index) => {
          const isUnavailable = isUnavailableLine(item);
          const isLimited = !isUnavailable && item?.stockStatus === 'LIMITED';
          // Most of this line the customer can still keep (stock is shared with other lines)
          const keepableQty =
            Number(item?.availableQty || 0) -
            (cartQtyForProduct(cart, cartLineProductId(item)) - Number(item?.qty || 0));

          return (
            <View
              key={`${cartLineProductId(item)}-${index}`}
              style={[styles.row, index < items.length - 1 && styles.rowBorder]}>
              <Pressable onPress={() => item?.slug && navigate('Preview', item.slug)}>
                <Image source={{ uri: item?.image }} style={styles.image} resizeMode="contain" />
              </Pressable>
              <View style={styles.info}>
                <Text style={styles.name} numberOfLines={3}>
                  {i18n.language === 'vi'
                    ? item?.vietnamiesName || item?.productname
                    : item?.productname}
                </Text>
                <Text style={styles.meta}>
                  {item?.qty} {item?.price_slot?.unit ?? 'unit'}
                  {'   '}
                  <Text style={styles.price}>
                    {isRewardItem(item)
                      ? t('FREE')
                      : `${Currency}${Number(item?.offer || 0).toFixed(2)}`}
                  </Text>
                </Text>
                <Text style={styles.status}>
                  {isUnavailable
                    ? t('Product Unavailable')
                    : isLimited
                      ? `${t('Available quantity')}: ${item?.availableQty}`
                      : t('Out of stock')}
                </Text>
                {isLimited && keepableQty >= 1 && (
                  <TouchableOpacity onPress={() => onSetQuantity(item, keepableQty)}>
                    <Text style={styles.setQuantity}>
                      {t('Set quantity to')} {keepableQty}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              <TouchableOpacity style={styles.remove} hitSlop={8} onPress={() => onRemove(item)}>
                <Trash2 size={16} color={RED} />
                <Text style={styles.removeText}>{t('Remove')}</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default StockIssuePanel;

const RED = '#DC2626';

const styles = StyleSheet.create({
  panel: {
    marginHorizontal: 10,
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    flex: 1,
    color: RED,
    fontSize: 16,
    fontFamily: FONTS.Bold,
  },
  removeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: Constants.white,
  },
  removeAllText: {
    color: RED,
    fontSize: 12,
    fontFamily: FONTS.SemiBold,
  },
  description: {
    marginTop: 4,
    color: '#374151',
    fontSize: 13,
    fontFamily: FONTS.Regular,
  },
  list: {
    marginTop: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: Constants.white,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#FEE2E2',
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 8,
  },
  info: {
    flex: 1,
    alignItems: 'flex-start',
  },
  name: {
    color: Constants.black,
    fontSize: 14,
    fontFamily: FONTS.Medium,
  },
  meta: {
    marginTop: 3,
    color: Constants.black,
    fontSize: 12,
    fontFamily: FONTS.Regular,
  },
  price: {
    fontFamily: FONTS.SemiBold,
  },
  status: {
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#FEE2E2',
    color: RED,
    fontSize: 11,
    fontFamily: FONTS.Medium,
  },
  setQuantity: {
    marginTop: 6,
    color: Constants.greennew,
    fontSize: 12,
    fontFamily: FONTS.SemiBold,
    textDecorationLine: 'underline',
  },
  remove: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  removeText: {
    color: RED,
    fontSize: 12,
    fontFamily: FONTS.Medium,
  },
});
