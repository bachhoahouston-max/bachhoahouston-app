/* eslint-disable react-native/no-inline-styles */
import React from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import i18n from 'i18next';
import Toast from 'react-native-toast-message';
import { ChevronRight, Plus } from 'lucide-react-native';
import Constants, { Currency, FONTS } from '../../../Assets/Helpers/constant';
import { GetApi } from '../../../Assets/Helpers/Service';
import { navigate } from '../../../../navigationRef';

// Sized so that three cards fit across the section.
const CARD_WIDTH = (Dimensions.get('window').width - 40 - 32) / 3;

const FrequentlyBought = ({ products, cartdetail, onAdd, onSeeAll }) => {
  const { t } = useTranslation();

  if (!products?.length) {
    return null;
  }

  const addProduct = async (item, qtyInCart) => {
    let stock;
    try {
      const res = await GetApi(`checkQuantity/${item._id}`);
      stock = res.status ? res.data : { qty: 0 };
    } catch (err) {
      stock = { qty: 0 };
    }

    if (stock.vendorClosed) {
      Toast.show({
        type: 'error',
        text1: t('{{name}} is currently closed. Ordering is unavailable right now.', {
          name: stock.vendorName || item?.vendor?.name || 'This restaurant',
        }),
      });
      return;
    }

    if (qtyInCart + 1 > (stock.qty ?? 0)) {
      Toast.show({
        type: 'error',
        text1: qtyInCart
          ? t('Item is not available in this quantity in stock. Please choose a different item.')
          : t('This item is currently out of stock.'),
      });
      return;
    }

    onAdd({ ...item, productSource: 'NORMAL' });
  };

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
          {t('Frequently Bought Together')}
        </Text>
        {onSeeAll && (
          <TouchableOpacity style={styles.seeAll} onPress={onSeeAll}>
            <Text style={styles.seeAllText}>{t('See all')}</Text>
            <ChevronRight size={16} color="#1A8F02" strokeWidth={3} />
          </TouchableOpacity>
        )}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}>
        {products.map(item => {
          const qtyInCart =
            cartdetail?.find(
              c => c?.productid === item._id && (c.priceSlotIndex ?? 0) === 0,
            )?.qty ?? 0;
          const isClosed =
            item?.vendor?.type === 'restaurant' && item?.vendor?.isOpen === false;
          const isOutOfStock = item.Quantity <= 0;
          const price = item?.price_slot?.[0]?.our_price;

          return (
            <Pressable
              key={item._id}
              style={styles.card}
              onPress={() => navigate('Preview', item.slug)}>
              <Image
                source={{ uri: item?.varients?.[0]?.image?.[0] || '' }}
                style={styles.image}
                resizeMode="contain"
              />
              <Text style={styles.name} numberOfLines={2}>
                {i18n.language === 'vi' ? item?.vietnamiesName || item?.name : item?.name}
              </Text>
              {isClosed || isOutOfStock ? (
                <Text style={styles.unavailable} numberOfLines={2}>
                  {isClosed ? t('Ordering Window Closed') : t('Out of stock')}
                </Text>
              ) : (
                <View style={styles.footer}>
                  <Text style={styles.price} numberOfLines={1} adjustsFontSizeToFit>
                    {price !== undefined ? `${Currency} ${Number(price).toFixed(2)}` : ''}
                  </Text>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={t('ADD')}
                    hitSlop={8}
                    style={[styles.add, qtyInCart > 0 && styles.addActive]}
                    onPress={() => addProduct(item, qtyInCart)}>
                    {qtyInCart > 0 ? (
                      <Text style={styles.qty}>{qtyInCart}</Text>
                    ) : (
                      <Plus size={16} color="#1A8F02" strokeWidth={3} />
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default FrequentlyBought;

const styles = StyleSheet.create({
  section: {
    marginHorizontal: -10,
    marginTop: 14,
    marginBottom: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(26,143,2,0.07)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  title: {
    flexShrink: 1,
    fontSize: 17,
    color: Constants.black,
    fontFamily: FONTS.Bold,
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    fontSize: 13,
    color: '#1A8F02',
    fontFamily: FONTS.SemiBold,
  },
  list: {
    paddingHorizontal: 8,
    gap: 8,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: Constants.white,
    borderRadius: 10,
    padding: 7,
  },
  image: {
    width: '100%',
    height: 85,
  },
  name: {
    fontSize: 11,
    lineHeight: 15,
    height: 30,
    marginTop: 4,
    color: Constants.black,
    fontFamily: FONTS.Medium,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
    height: 28,
    marginTop: 4,
  },
  price: {
    flex: 1,
    fontSize: 13,
    color: '#1A8F02',
    fontFamily: FONTS.Bold,
  },
  add: {
    height: 24,
    width: 28,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#1A8F02',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addActive: {
    backgroundColor: '#1A8F02',
  },
  qty: {
    fontSize: 12,
    color: Constants.white,
    fontFamily: FONTS.Bold,
  },
  unavailable: {
    height: 28,
    marginTop: 4,
    fontSize: 10,
    color: '#DC2626',
    fontFamily: FONTS.Bold,
  },
});
