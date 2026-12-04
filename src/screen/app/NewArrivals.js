import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppBackgroundContext, CartContext, LoadContext } from '../../../App';
import { GetApi } from '../../Assets/Helpers/Service';
import Constants, { FONTS } from '../../Assets/Helpers/constant';
import DriverHeader from '../../Assets/Component/DriverHeader';
import ProductCard from './ProductCard';

const PAGE_SIZE = 24;

// Same list as the website's "New Arrivals": every product, newest first.
const NewArrivals = () => {
  const { t } = useTranslation();
  const backgroundColor = useContext(AppBackgroundContext);
  const [cartdetail, setcartdetail] = useContext(CartContext);
  const [, setLoading] = useContext(LoadContext);
  const [products, setProducts] = useState([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const page = useRef(1);
  const totalPages = useRef(1);
  const busy = useRef(false);

  const loadProducts = useCallback(
    async pageToLoad => {
      if (busy.current) return;
      busy.current = true;
      if (pageToLoad === 1) setLoading(true);
      else setLoadingMore(true);

      try {
        const res = await GetApi(
          `getProductBycategoryId?page=${pageToLoad}&limit=${PAGE_SIZE}&category=all&sort_by=new`,
        );
        if (!res?.status) throw new Error(res?.message);
        const next = res.data || [];
        setProducts(previous => (pageToLoad === 1 ? next : [...previous, ...next]));
        page.current = pageToLoad;
        totalPages.current = res.pagination?.totalPages || 1;
      } catch (error) {
        Toast.show({ type: 'error', text1: error?.message || t('Unable to load products.') });
      } finally {
        busy.current = false;
        setLoaded(true);
        if (pageToLoad === 1) setLoading(false);
        else setLoadingMore(false);
      }
    },
    [setLoading, t],
  );

  useEffect(() => {
    loadProducts(1);
  }, [loadProducts]);

  const addToCart = async product => {
    const existingCart = Array.isArray(cartdetail) ? cartdetail : [];
    const isSameLine = item =>
      item?.productid === product?._id && (item?.priceSlotIndex ?? 0) === 0;
    const priceSlot = product?.price_slot?.[0] || {};

    const updatedCart = existingCart.some(isSameLine)
      ? existingCart.map(item => (isSameLine(item) ? { ...item, qty: item.qty + 1 } : item))
      : [
        ...existingCart,
        {
          productid: product._id,
          productname: product.name,
          vietnamiesName: product.vietnamiesName,
          price: priceSlot.other_price,
          offer: priceSlot.our_price,
          image: product?.varients?.[0]?.image?.[0],
          price_slot: priceSlot,
          priceSlotIndex: 0,
          qty: 1,
          seller_id: product.userid,
          isShipmentAvailable: product.isShipmentAvailable,
          isInStoreAvailable: product.isInStoreAvailable,
          isCurbSidePickupAvailable: product.isCurbSidePickupAvailable,
          isNextDayDeliveryAvailable: product.isNextDayDeliveryAvailable,
          slug: product.slug,
          tax_code: product.tax_code,
          tax: product.tax,
          productSource: 'NORMAL',
        },
      ];

    setcartdetail(updatedCart);
    await AsyncStorage.setItem('cartdata', JSON.stringify(updatedCart));
    Toast.show({ type: 'success', text1: t('Successfully added to cart.') });
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <DriverHeader item={t('New Arrivals')} showback={true} showCart={true} />
      <FlatList
        data={products}
        numColumns={2}
        keyExtractor={item => String(item._id)}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (loaded && page.current < totalPages.current) {
            loadProducts(page.current + 1);
          }
        }}
        ListEmptyComponent={
          loaded ? <Text style={styles.emptyText}>{t('No Products')}</Text> : null
        }
        ListFooterComponent={
          loadingMore ? <ActivityIndicator color={Constants.greennew} /> : null
        }
        renderItem={({ item }) => (
          <View style={styles.box}>
            <ProductCard
              item={item}
              cartItem={cartdetail?.find(
                cart => cart?.productid === item?._id && (cart?.priceSlotIndex ?? 0) === 0,
              )}
              cartdata={addToCart}
              setcartdetail={setcartdetail}
              cartdetail={cartdetail}
            />
          </View>
        )}
      />
    </View>
  );
};

export default NewArrivals;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    paddingHorizontal: 10,
    paddingBottom: 60,
  },
  row: {
    justifyContent: 'space-between',
  },
  box: {
    width: '48%',
    marginVertical: 10,
  },
  emptyText: {
    marginTop: 80,
    textAlign: 'center',
    color: Constants.black,
    fontSize: 20,
    fontFamily: FONTS.Medium,
  },
});
