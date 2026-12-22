/* eslint-disable react-native/no-inline-styles */
import React, { useContext, useEffect } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MinusIcon, Plus2Icon, PlusIcon } from '../../../Theme';
import Constants, { FONTS } from '../../Assets/Helpers/constant';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Currency } from '../../Assets/Helpers/constant';
import { navigate } from '../../../navigationRef';
import { useTranslation } from 'react-i18next';
import Toast from 'react-native-toast-message';
import { BlurView } from "@react-native-community/blur";
import i18n from 'i18next';
import AlarmBadge from '../../Assets/Component/AlarmBadge';
import { GetApi } from '../../Assets/Helpers/Service';
import { ToastContext } from '../../../App';
import useButtonColors from '../../Assets/Helpers/useButtonColors';

const ProductCard = ({
  item,
  cartItem,
  cartdata,
  setcartdetail,
  cartdetail,
  currentSale,
  salePrice = null,
  saleVarient = {}
}) => {
  const { t } = useTranslation();
  const { buttonColor, buttonIconColor, priceColor, priceBackgroundColor } = useButtonColors();
  if (!item) {
    return null;
  }

  const isVendorClosed =
    item?.vendor?.type === 'restaurant' && item?.vendor?.isOpen === false;

  const [toast, setToast] = useContext(ToastContext);

  useEffect(() => {
    // console.log('mskqweswqiosjwsd======>', item, saleVarient)
  }, [item])

  const checkQuantity = async () => {
    try {
      const res = await GetApi(
        `checkQuantity/${item._id}`,
      );
      return res.status ? res.data : { qty: 0 };
    } catch (err) {
      return { qty: 0 };
    }
  };

  const closeBtnQty = item.Quantity <= 0;
  // Sale cards stack the stepper top/bottom; normal cards keep it left/right
  const isSale = salePrice !== null;
  const verticalStepper = isSale && !!cartItem && !isVendorClosed && !closeBtnQty;
  const slot = item?.price_slot?.[0];
  const showOriginal =
    salePrice === null && Number(slot?.other_price) > Number(slot?.our_price || 0);

  return (
    <Pressable
      disabled={item.Quantity <= 0}
      onPress={() => navigate('Preview', item.slug)}
      style={[styles.card]}>

      {currentSale && currentSale?.status !== 'expired' && (
        <View style={{ position: 'absolute', top: 0, left: 0, zIndex: 10, elevation: 10 }}>
          <AlarmBadge currentSale={currentSale} />
        </View>
      )}

      {/* Category badge, as on the website */}
      {!!item?.categoryName && !(currentSale && currentSale?.status !== 'expired') && (
        <View style={styles.badge}>
          <Text style={styles.badgeText} numberOfLines={1}>{item.categoryName}</Text>
        </View>
      )}

      <View style={styles.imgWrap}>
        <Image
          source={{
            uri: item?.varients?.[0]?.image?.[0] || '',
          }}
          style={styles.cardimg}
          resizeMode="contain"
        />

        {isVendorClosed && (
          <View style={styles.closedOverlay}>
            <Text style={styles.closedOverlayText}>{t('Ordering Window Closed')}</Text>
          </View>
        )}
      </View>

      <View style={styles.cardContent}>
        <Text style={[styles.proname, verticalStepper && { paddingRight: 44 }]} numberOfLines={2}>
          {i18n.language === 'vi' ? (item?.vietnamiesName || item?.name) : item?.name}
        </Text>

        {!isVendorClosed && item?.Quantity > 0 && item?.Quantity < 5 && (
          <Text style={[styles.lowStock, verticalStepper && { marginRight: 44 }]}>
            {t('Only {{count}} left in stock', { count: item.Quantity })}
          </Text>
        )}

        <View style={styles.bottomRow}>
          <View style={[styles.priceCol, verticalStepper && { paddingRight: 44 }]}>
            {isVendorClosed ? null : (
              <>
                {(salePrice !== null
                  ? !!salePrice
                  : !!item?.price_slot?.[0]?.our_price) && (
                    <Text style={[styles.disctxt, {
                      color: priceColor,
                      fontFamily: FONTS.Bold,
                      fontSize: 17,
                    }, !!priceBackgroundColor && {
                      backgroundColor: priceBackgroundColor,
                      paddingHorizontal: 6,
                      borderRadius: 8,
                      overflow: 'hidden',
                    }]}>
                      {`${Currency} `}
                      {salePrice !== null
                        ? salePrice.toFixed(2) || ''
                        : (item?.price_slot?.[0]?.our_price).toFixed(2) || ''}
                    </Text>
                  )}

                {showOriginal && (
                  <Text style={[styles.maintxt, { color: '#9CA3AF' }]}>
                    {`${Currency} `}
                    {Number(slot.other_price).toFixed(2)}
                  </Text>
                )}

                {salePrice !== null && (
                  <Text style={[styles.maintxt, { fontFamily: FONTS.Bold, color: '#9CA3AF' }]}>
                    {`${Currency} `}
                    {saleVarient?.our_price || ''}
                  </Text>
                )}

                {salePrice !== null && (
                  <Text style={[styles.maintxt, { fontFamily: FONTS.Bold, color: '#E53935', textDecorationLine: 'none', backgroundColor: '#FDE2E2', padding: 2, fontSize: 12, fontWeight: '700', borderRadius: 4 }]}>
                    {t('Save {{amount}}', { amount: Currency + Math.max(0, Number(saleVarient?.our_price || 0) - Number(salePrice || 0)).toFixed(2) })}
                  </Text>
                )}
              </>
            )}
          </View>

          <View style={[styles.actionCol, verticalStepper && styles.actionColFloat]}>
            {isVendorClosed ? (
              <View style={styles.unavailablePill}>
                <Text style={styles.unavailablePillText}>{t('Ordering Window Closed')}</Text>
              </View>
            ) : closeBtnQty ? (
              <View style={styles.unavailablePill}>
                <Text style={styles.unavailablePillText}>{t('Out of Stock')}</Text>
              </View>
            ) : cartItem ? (
              <View style={[styles.addcov, isSale && styles.addcovVertical]}>
                <TouchableOpacity
                  style={[styles.minus, { backgroundColor: buttonColor }]}
                  onPress={() => {
                    const updatedCart = cartdetail
                      .map(_i =>
                        _i.productid === item._id && (_i.priceSlotIndex ?? 0) === 0
                          ? { ..._i, qty: _i.qty - 1 }
                          : _i,
                      )
                      .filter(_i => _i.qty > 0);

                    setcartdetail(updatedCart);
                    AsyncStorage.setItem(
                      'cartdata',
                      JSON.stringify(updatedCart),
                    );
                  }}>
                  <MinusIcon color={buttonIconColor} height={16} width={16} />
                </TouchableOpacity>

                <Text style={styles.qtyText}>{cartItem.qty}</Text>

                <TouchableOpacity
                  style={[styles.plus3, { backgroundColor: buttonColor }]}
                  onPress={async () => {
                    const existingCartItem = cartdetail.find((cartItem) => cartItem.productid === item._id && (cartItem.priceSlotIndex ?? 0) === 0);
                    console.log('Existing cart item:', existingCartItem);
                    const quantityResult = await checkQuantity(item)
                    console.log('Available quantity:', quantityResult);

                    if (quantityResult.vendorClosed) {
                      setToast(t('{{name}} is currently closed. Ordering is unavailable right now.', {
                        name: quantityResult.vendorName || item?.vendor?.name || 'This restaurant',
                      }));
                      return
                    }

                    if (existingCartItem.qty + 1 > (quantityResult.qty ?? 0)) {
                      setToast(t('Item is not available in this quantity in stock. Please choose a different item.'));
                      return
                    }
                    const updatedCart = cartdetail.map(_i =>
                      _i.productid === item._id && (_i.priceSlotIndex ?? 0) === 0 ? { ..._i, qty: _i.qty + 1 } : _i,
                    );

                    setcartdetail(updatedCart);
                    AsyncStorage.setItem(
                      'cartdata',
                      JSON.stringify(updatedCart),
                    );
                  }}>
                  <Plus2Icon color={buttonIconColor} height={16} width={16} />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                disabled={item.Quantity <= 0}
                style={[styles.pluscov, { backgroundColor: buttonColor }]}
                onPress={async () => {
                  // const itemQuantity = Number(item?.Quantity ?? 0);
                  const quantityResult = await checkQuantity(item);

                  if (quantityResult.vendorClosed) {
                    Toast.show({
                      type: 'error',
                      text1: t('{{name}} is currently closed. Ordering is unavailable right now.', {
                        name: quantityResult.vendorName || item?.vendor?.name || 'This restaurant',
                      }),
                    });
                    return;
                  }

                  if ((quantityResult.qty ?? 0) <= 0) {
                    Toast.show({
                      type: 'error',
                      text1: t('This item is currently out of stock.'),
                    });
                    return;
                  }
                  console.log(item);

                  if (salePrice) {
                    console.log('salePrice1', salePrice);
                    cartdata({ ...item, salePrice, productSource: "SALE" });
                  } else {
                    console.log('salePrice2', salePrice);
                    cartdata({ ...item, productSource: "NORMAL" });
                  }

                  console.log('Added to cart', cartdata);
                }}>
                {item.Quantity > 0 && <PlusIcon height={22} width={22} color={buttonIconColor} />}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    width: '100%',
    flexDirection: 'column',
    alignItems: 'stretch',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: Constants.white,
    position: 'relative',
    minHeight: 220,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: Constants.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 10,
    maxWidth: '70%',
    backgroundColor: '#DCFCE7',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: { color: '#15803D', fontSize: 11, fontFamily: FONTS.SemiBold },
  imgWrap: { marginHorizontal: 8, marginTop: 34, height: 180, position: 'relative' },
  cardimg: {
    height: 180,
    width: '100%',
    borderRadius: 12,
  },
  closedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closedOverlayText: {
    backgroundColor: '#DC2626',
    color: Constants.white,
    fontSize: 11,
    fontFamily: FONTS.Bold,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    textAlign: 'center',
  },
  unavailablePill: {
    backgroundColor: Constants.customgrey3,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  unavailablePillText: {
    color: Constants.customgrey,
    fontSize: 10,
    fontFamily: FONTS.Bold,
    textAlign: 'center',
  },
  cardContent: {
    flex: 1,
    flexDirection: 'column',
    paddingHorizontal: 12,
    paddingBottom: 12,
    paddingTop: 4,
    width: '100%',
  },
  bottomRow: {
    position: 'relative',
    marginTop: 'auto',
    paddingTop: 8,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  // Leave room on the right for the add button / vertical stepper
  priceCol: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
    paddingBottom: 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: 6,
  },
  actionCol: { flexShrink: 0 },
  // Vertical stepper floats over the card's right edge so it adds no height
  actionColFloat: { position: 'absolute', right: 0, bottom: 0, zIndex: 10 },
  proname: {
    textAlign: 'left',
    fontSize: 15,
    lineHeight: 20,
    minHeight: 40,
    color: '#111827',
    fontFamily: FONTS.Bold,
  },
  lowStock: {
    alignSelf: 'flex-start',
    fontSize: 12,
    color: '#DC2626',
    backgroundColor: '#FEF2F2',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 2,
    overflow: 'hidden',
    fontFamily: FONTS.SemiBold,
    marginTop: 4,
  },
  weight: {
    fontSize: 14,
    color: Constants.customgrey,
    fontFamily: FONTS.Regular,
    marginTop: 3,
  },
  offtxt: {
    fontSize: 12,
    color: Constants.white,
    fontFamily: FONTS.Black,
    marginLeft: 7,
  },
  disctxt: {
    fontSize: 14,
    color: Constants.black,
    fontWeight: '900',
  },
  maintxt: {
    fontSize: 12,
    color: Constants.customgrey,
    fontFamily: FONTS.Bold,
    textDecorationLine: 'line-through',
  },
  pluscov: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#2E7D32',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  addcov: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addcovVertical: {
    flexDirection: 'column',
    gap: 2,
    padding: 3,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  minus: {
    backgroundColor: '#2E7D32',
    width: 32,
    height: 32,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyText: {
    minWidth: 20,
    textAlign: 'center',
    fontSize: 15,
    color: Constants.black,
    fontFamily: FONTS.Bold,
  },
  plus3: {
    backgroundColor: '#2E7D32',
    width: 32,
    height: 32,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardimg2: {
    height: 50,
    width: 50,
    position: 'absolute',
    right: -14,
    top: -20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  star: {
    height: 30,
    width: 30,
    position: 'absolute',
  },
  categorycircle: {
    height: 70,
    width: 70,
    borderRadius: 10,
    backgroundColor: Constants.lightpink,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  categoryimg: {
    height: 55,
    width: 55,
    resizeMode: 'fill',
    borderRadius: 60,
  },
  absolute: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0
  }
});

export default ProductCard;
