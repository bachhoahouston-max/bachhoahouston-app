/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-native/no-inline-styles */
import {
  Dimensions,
  Image,
  ImageBackground,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useContext, useEffect, useRef, useState } from 'react';
import ImageViewing from 'react-native-image-viewing';
import { SwiperFlatList } from 'react-native-swiper-flatlist';
import Constants, { Currency, FONTS } from '../../Assets/Helpers/constant';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartContext, LoadContext } from '../../../App';
import { CartFilledIcon, MinusIcon, Plus2Icon } from '../../../Theme';
import DriverHeader from '../../Assets/Component/DriverHeader';
import { useTranslation } from 'react-i18next';
import { navigate } from '../../../navigationRef';
import { GetApi } from '../../Assets/Helpers/Service';
import RenderHTML from 'react-native-render-html';
import ProductCard from './ProductCard';
import Toast from 'react-native-toast-message';
import i18n from 'i18next';

const PosterDetail = props => {
  const productid = props?.route?.params;
  console.log('productid', productid);
  const { t } = useTranslation();
  console.log(productid);
  const [currentproduct, setcurrentproduct] = useState({});
  const [cartdetail, setcartdetail] = useContext(CartContext);
  const [loading, setLoading] = useContext(LoadContext);
  const [selectedslot, setsselectedslot] = useState();
  const [selectedSlotIndex, setSelectedSlotIndex] = useState(0);
  const [productdata, setproductdata] = useState();
  const [isInCart, setIsInCart] = useState(false);
  const [availableQty, setAvailableQty] = useState(0);
  const [productList, SetProductList] = useState([]);
  const scrollRef = useRef(null);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [imageViewerIndex, setImageViewerIndex] = useState(0);

  const sumdata =
    cartdetail && cartdetail.length > 0
      ? cartdetail.reduce((a, item) => {
        return Number(a) + Number(item?.offer) * Number(item?.qty);
      }, 0)
      : null;
  console.log(sumdata);

  useEffect(() => {
    if (productid) {
      getProductById();
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  }, [productid]);
  useEffect(() => {
    if (cartdetail.length > 0) {
      const cartItem = cartdetail.find(
        f =>
          f.productid === productdata?._id &&
          (f.priceSlotIndex ?? 0) === selectedSlotIndex,
      );

      if (cartItem) {
        console.log('enter');
        setIsInCart(true);
        setAvailableQty(cartItem.qty);
        setcurrentproduct(cartItem);
      } else {
        setIsInCart(false);
        setAvailableQty(0);
        setcurrentproduct({});
      }
    } else {
      setIsInCart(false);
      setAvailableQty(0);
      setcurrentproduct({});
    }
  }, [cartdetail, productdata, selectedSlotIndex]);

  const getProductById = () => {
    setLoading(true);
    // GetApi(`getProductById/${productid}`).then(
    GetApi(`getProductById/${productid}`).then(
      async res => {
        setLoading(false);
        console.log(res);
        if (res.status) {
          setproductdata(res.data);
          if (res?.data?.price_slot && res?.data?.price_slot?.length > 0) {
            setsselectedslot(res?.data?.price_slot[0]);
            setSelectedSlotIndex(0);
          }
        }
      },
      err => {
        setLoading(false);
        console.log(err);
      },
    );
  };

  const getproductByCategory = async (category_id, product_id) => {
    console.log('category_id', category_id);
    console.log('product_id', product_id);

    setLoading(true);
    GetApi(
      `getProductBycategoryId?category=${category_id}&product_id=${product_id}`,
    ).then(
      async res => {
        setLoading(false);
        console.log(res);
        const sameItem = res?.data?.filter(f => f._id !== productid);
        SetProductList(sameItem);
      },
      err => {
        setLoading(false);
        console.log(err);
      },
    );
  };

  useEffect(() => {
    if (productdata) {
      getproductByCategory(productdata?.category?.slug, productdata?._id);
    }
  }, [productdata]);

  const cartdata = async () => {
    // const predata = await AsyncStorage.getItem('cartdata');
    // const predata2 = JSON.parse(predata);

    // console.log('predata2', predata2);
    // let data = {
    //   productid: productdata._id,
    //   productname: productdata.name,
    //   price: productdata.price,
    //   offer: productdata.offer,
    //   price_slot:selectedslot,
    //   image: productdata.varients[0].image[0],
    //   qty: 1,
    //   seller_id: productdata.userid,
    // };
    // console.log('data', data);
    // if (predata2) {
    //   let alreadyexsit =
    //     predata2 &&
    //     predata2.length > 0 &&
    //     predata2.filter(it => it.productid === data.productid).length > 0;
    //   setisalreadyadd(alreadyexsit);
    //   let stringdata;
    //   if (alreadyexsit) {
    //     stringdata = predata2.map(_i => {
    //       if (_i?.productid == data.productid) {
    //         return {..._i, qty: _i?.qty + 1};
    //       } else {
    //         return _i;
    //       }
    //     });
    //   } else {
    //     stringdata = [...predata2, data];
    //   }
    //   console.log('stringdata', stringdata);
    //   setcartdetail(stringdata);
    //   await AsyncStorage.setItem('cartdata', JSON.stringify(stringdata));
    // } else {
    //   let stringdata = [data];

    //   console.log('stringdata', stringdata);
    //   setcartdetail(stringdata);
    //   await AsyncStorage.setItem('cartdata', JSON.stringify(stringdata));
    // }
    // setisalreadyadd(true);

    const existingCart = Array.isArray(cartdetail) ? cartdetail : [];

    // Check if the exact product with selected price_slot exists
    const existingProduct = existingCart.find(
      f =>
        f.productid === productdata._id &&
        (f.priceSlotIndex ?? 0) === selectedSlotIndex,
    );

    if (!existingProduct) {
      const newProduct = {
        // ...productdata,
        // qty: availableQty || 1,
        // price: selectedslot.our_price,
        // price_slot: selectedslot,
        productid: productdata._id,
        productname: productdata.name,
        vietnamiesName: productdata?.vietnamiesName,
        price: selectedslot.other_price,
        offer: selectedslot.our_price,
        price_slot: selectedslot,
        priceSlotIndex: selectedSlotIndex,
        image: productdata.varients[0].image[0],
        qty: 1,
        seller_id: productdata.userid,
        isShipmentAvailable: productdata.isShipmentAvailable,
        isInStoreAvailable: productdata.isInStoreAvailable,
        isCurbSidePickupAvailable: productdata.isCurbSidePickupAvailable,
        isNextDayDeliveryAvailable: productdata.isNextDayDeliveryAvailable,
        slug: productdata.slug,
        productSource: productdata?.productSource || "NORMAL",
      };

      const updatedCart = [...existingCart, newProduct];
      setcartdetail(updatedCart);
      await AsyncStorage.setItem('cartdata', JSON.stringify(updatedCart));
      console.log('Product added to cart:', newProduct);
    } else {
      console.log(
        'Product already in cart with this price slot:',
        existingProduct,
      );
    }
  };

  const cartdata2 = async productdata => {
    // let data = {
    //   productid: productdata._id,
    //   productname: productdata.name,
    //   price: productdata?.price_slot[0]?.other_price,
    //   offer: productdata?.price_slot[0]?.our_price,
    //   image:productdata.varients[0].image[0],
    //   price_slot:productdata?.price_slot[0],
    //   qty: 1,
    //   seller_id:productdata.userid
    // };
    // console.log('data', data);
    // if (cartdetail) {
    //   let alreadyexsit =
    //     cartdetail &&
    //     cartdetail.length > 0 &&
    //     cartdetail.filter(it => it.productid === data.productid).length > 0;
    //   let stringdata;
    //   if (alreadyexsit) {
    //     stringdata = cartdetail.map(_i => {
    //       if (_i?.productid == data.productid) {
    //         return {..._i, qty: _i?.qty + 1};
    //       } else {
    //         return _i;
    //       }
    //     });
    //   } else {
    //     stringdata = [...cartdetail, data];

    //   }
    //   console.log('stringdata', stringdata);
    //   setcartdetail(stringdata);
    //   await AsyncStorage.setItem('cartdata', JSON.stringify(stringdata));
    // } else {
    //   let stringdata = [data];

    //   console.log('stringdata', stringdata);
    //   setcartdetail(stringdata);
    //   await AsyncStorage.setItem('cartdata', JSON.stringify(stringdata));
    // }
    const existingCart = Array.isArray(cartdetail) ? cartdetail : [];

    // Check if the exact product with selected price_slot exists
    const existingProduct = existingCart.find(
      f =>
        f.productid === productdata._id &&
        (f.priceSlotIndex ?? 0) === 0,
    );

    if (!existingProduct) {
      const newProduct = {
        productid: productdata._id,
        productname: productdata.name,
        vietnamiesName: productdata?.vietnamiesName,
        price: productdata?.price_slot[0]?.other_price,
        offer: productdata?.price_slot[0]?.our_price,
        image: productdata.varients[0].image[0],
        price_slot: productdata?.price_slot[0],
        priceSlotIndex: 0,
        qty: 1,
        seller_id: productdata.userid,
        isShipmentAvailable: productdata.isShipmentAvailable,
        isInStoreAvailable: productdata.isInStoreAvailable,
        isCurbSidePickupAvailable: productdata.isCurbSidePickupAvailable,
        isNextDayDeliveryAvailable: productdata.isNextDayDeliveryAvailable,
        slug: productdata.slug,
      };

      const updatedCart = [...existingCart, newProduct];
      setcartdetail(updatedCart);
      await AsyncStorage.setItem('cartdata', JSON.stringify(updatedCart));
      console.log('Product added to cart:', newProduct);
    } else {
      console.log(
        'Product already in cart with this price slot:',
        existingProduct,
      );
      let stringdata = cartdetail.map(_i => {
        if (_i?.productid == productdata._id) {
          console.log('enter');
          return { ..._i, qty: _i?.qty + 1 };
        } else {
          return _i;
        }
      });
      console.log(stringdata);
      setcartdetail(stringdata);
      await AsyncStorage.setItem('cartdata', JSON.stringify(stringdata));
    }
    // navigate('Cart');
    Toast.show({
      type: 'error',
      text1: t('Successfully added to cart.'),
    })
  };

  const formatPricePerUnit = (price, quantity, unit) => {
    let unitText = '';
    let factor = 1;

    switch (unit?.toLowerCase()) {
      case 'kg':
        unitText = '1 kg';
        factor = 1; // 1 kg = 1000 g → 100 g = 1/10 of the price
        break;
      case 'gm':
        unitText = '100 gms';
        factor = 100; // Convert the given grams into 100 gms equivalent
        break;
      case 'litre':
        unitText = '1 liter';
        factor = 1; // 1 litre = 1000 ml → 100 ml = 1/10 of the price
        break;
      case 'liter':
        unitText = '1 liter';
        factor = 1; // 1 litre = 1000 ml → 100 ml = 1/10 of the price
        break;
      case 'ml':
        unitText = '100 ml';
        factor = 100; // Convert the given ml into 100 ml equivalent
        break;
      case 'piece':
        unitText = 'per piece';
        factor = 1; // Price remains the same
        break;
      case 'pack':
        unitText = 'per pack';
        factor = 1; // Price remains the same
        break;
      case 'lb':
        unitText = '1 lb';
        factor = 1; // Assuming you want price per 1 lb
        break;
      case 'each':
        unitText = 'each';
        factor = 1; // Price per item
        break;
      default:
        return 'Invalid unit';
    }

    const calculatedPrice = (price / quantity) * factor;
    return `${Currency} ${calculatedPrice.toFixed(2)} / ${unitText}`;
  };

  const width = Dimensions.get('window').width - 40;
  const mixedStyle = {
    body: {
      whiteSpace: 'normal',
      color: '#858080',
      fontSize: '14px',
      fontWeight: '400',
    },
    p: {
      color: '#858080',
      fontSize: '14px',
      fontWeight: '400',
      whiteSpace: 'normal',
    },
  };
  return (
    <SafeAreaView style={styles.container}>
      <DriverHeader item={t('Product Detail')} showback={true} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ padding: 20 }}
        contentContainerStyle={{ paddingBottom: 50 }}
        ref={scrollRef}>
        <View style={{ marginTop: 0 }}>
          <SwiperFlatList
            // autoplay
            // autoplayDelay={2}
            // autoplayLoop
            // index={2}
            showPagination
            paginationActiveColor="red"
            data={productdata?.varients[0].image || []}
            // renderItem={({item}) => (
            //   <View style={[styles.child, {backgroundColor: item}]}>
            //     <Text style={styles.text}>{item}</Text>
            //   </View>
            // )}
            renderItem={({ item, index }) => (
              <View
                style={{ paddingBottom: 35, width: width, alignItems: 'center' }}>
                <TouchableOpacity
                  onPress={() => {
                    setImageViewerIndex(index);
                    setImageViewerVisible(true);
                  }}
                  activeOpacity={0.9}>
                  <Image
                    source={{ uri: `${item}` }}
                    style={{
                      height: 200,
                      width: width * 0.93,
                      borderRadius: 15,
                    }}
                    resizeMode="contain"
                    key={index}
                  />
                </TouchableOpacity>
              </View>
            )}
          />
        </View>
        <Text style={styles.proname}>{productdata?.name}</Text>
        <Text style={[styles.dectitle, { marginLeft: 10 }]}>
          {productdata?.short_description}
        </Text>
        <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
          {productdata?.price_slot &&
            productdata?.price_slot.length > 0 &&
            productdata?.price_slot[0].unit &&
            productdata.price_slot
              .map((item, originalIndex) => ({ item, originalIndex }))
              .sort((a, b) => {
                // Sort by our_price, then by value if prices are equal
                if (a.item.our_price === b.item.our_price) {
                  return a.item.value - b.item.value;
                }
                return a.item.our_price - b.item.our_price;
              })
              .map(({ item, originalIndex }, i) => (
                <TouchableOpacity
                  style={[
                    styles.box,
                    {
                      marginRight:
                        productdata?.price_slot.length === i + 1 ? 20 : 10,
                      backgroundColor:
                        selectedslot?.our_price === item.our_price
                          ? Constants.lightpink
                          : Constants.lightgrey,
                      borderColor:
                        selectedslot?.our_price === item.our_price
                          ? Constants.linearcolor
                          : Constants.lightgrey,
                    },
                  ]}
                  key={i}
                  onPress={() => {
                    setsselectedslot(item);
                    setSelectedSlotIndex(originalIndex);
                  }}>
                  {item?.other_price && (
                    <ImageBackground
                      source={require('../../Assets/Images/star1.png')}
                      style={[styles.cardimg2, i18n.language === 'vi' && { flexDirection: 'column-reverse' }]}>
                      <Text style={styles.offtxt}>
                        {(
                          ((item?.other_price - item?.our_price) /
                            item?.other_price) *
                          100
                        ).toFixed(0)}
                        %
                      </Text>
                      <Text style={styles.offtxt}>{t('off')}</Text>
                    </ImageBackground>
                  )}
                  <Text style={styles.weight}>
                    {item?.value}
                    {item.unit}
                  </Text>
                  <View style={{}}>
                    <Text style={styles.maintxt}>
                      {Currency}
                      {item.our_price}
                    </Text>
                    <Text style={styles.disctxt}>
                      {/* {formatPricePerUnit(
                        item.our_price,
                        item?.value,
                        item.unit,
                      )} */}
                      {item.unit}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
        </ScrollView>
        <View style={styles.pricecov}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Text style={styles.maintxt2}>
              {Currency} {selectedslot?.our_price}
            </Text>
            {selectedslot?.other_price && (
              <Text
                style={[styles.weight, { textDecorationLine: 'line-through' }]}>
                {Currency} {selectedslot?.other_price}
              </Text>
            )}
            {selectedslot?.other_price && (
              <Text style={styles.disctxt2}>
                {t('{{percent}}% off', {
                  percent: (
                    ((selectedslot?.other_price - selectedslot?.our_price) /
                      selectedslot?.other_price) *
                    100
                  ).toFixed(0),
                })}
              </Text>
            )}
          </View>
          {isInCart ? (
            <View style={styles.addcov}>
              <TouchableOpacity
                style={styles.plus}
                onPress={async () => {
                  if (availableQty > 1) {
                    // Decrease quantity
                    const updatedCart = cartdetail.map(item => {
                      if (
                        item.productid === currentproduct?.productid &&
                        (item.priceSlotIndex ?? 0) === selectedSlotIndex
                      ) {
                        return {
                          ...item,
                          qty: item.qty - 1,
                          price: selectedslot.other_price,
                          offer: selectedslot.our_price,
                          price_slot: selectedslot,
                        };
                      }
                      return item;
                    });

                    setcartdetail(updatedCart);
                    await AsyncStorage.setItem(
                      'cartdata',
                      JSON.stringify(updatedCart),
                    );
                    console.log(
                      'Product quantity decreased:',
                      currentproduct?.productname,
                    );

                    setAvailableQty(availableQty - 1);
                  } else {
                    // Remove product from cart if qty is 1
                    const updatedCart = cartdetail.filter(item => {
                      return !(
                        item.productid === currentproduct?.productid &&
                        (item.priceSlotIndex ?? 0) === selectedSlotIndex
                      );
                    });

                    setcartdetail(updatedCart);
                    await AsyncStorage.setItem(
                      'cartdata',
                      JSON.stringify(updatedCart),
                    );
                    console.log(
                      'Product removed from cart:',
                      currentproduct?.productname,
                    );

                    setIsInCart(false);
                    setAvailableQty(0);
                  }
                }}>
                <MinusIcon color={Constants.white} height={20} width={20} />
              </TouchableOpacity>
              <Text style={styles.plus2}>{availableQty}</Text>
              <TouchableOpacity
                style={styles.plus3}
                onPress={async () => {
                  const updatedCart = cartdetail.map(item => {
                    if (
                      item.productid === currentproduct?.productid &&
                      (item.priceSlotIndex ?? 0) === selectedSlotIndex
                    ) {
                      return {
                        ...item,
                        qty: item.qty + 1,
                        price: selectedslot.other_price,
                        offer: selectedslot.our_price,
                        price_slot: selectedslot,
                      };
                    }
                    return item;
                  });

                  setcartdetail(updatedCart);
                  await AsyncStorage.setItem(
                    'cartdata',
                    JSON.stringify(updatedCart),
                  );
                  console.log(
                    'Product quantity increased:',
                    currentproduct?.productname,
                  );
                }}>
                <Plus2Icon color={Constants.white} height={20} width={20} />
              </TouchableOpacity>
            </View>
          ) : (
            <Text
              style={styles.addbtn}
              onPress={() => {
                const itemQuantity = Number(productdata?.Quantity ?? 0);
                if (itemQuantity <= 0) {
                  Toast.show({
                    type: 'error',
                    text1: t('This item is currently out of stock.'),
                  })
                  return;
                }
                cartdata();
              }}>
              {t('ADD')}
            </Text>
          )}
        </View>
        <View style={styles.line} />
        <View style={styles.productinfocov}>
          <Text style={styles.proddec}>{t('Product Information')}</Text>
          {/* <View style={styles.expirycard}>
            <Text style={styles.exptxt}>{t('EXPIRY DATE')}</Text>
            <Text style={styles.exptxt2}>
              {moment(productdata?.expirydate).format('DD MMM yyyy')}
            </Text>
          </View> */}
        </View>
        {productdata?.long_description && (
          <View style={{ marginTop: 10 }}>
            <RenderHTML
              contentWidth={width}
              tagsStyles={mixedStyle}
              source={{ html: productdata?.long_description }}
            />
          </View>
        )}
        {productdata?.disclaimer && (
          <View style={{ marginTop: 10 }}>
            <Text style={styles.dechead}>{t('Disclaimer')}</Text>
            <RenderHTML
              contentWidth={width}
              tagsStyles={mixedStyle}
              source={{ html: productdata?.disclaimer }}
            />
          </View>
        )}
        {productdata?.Warning && (
          <View style={{ marginTop: 10 }}>
            <Text style={styles.dechead}>{t('Warning')}</Text>
            <RenderHTML
              contentWidth={width}
              tagsStyles={mixedStyle}
              source={{ html: productdata?.Warning }}
            />
          </View>
        )}
        {productdata?.ingredients && (
          <View style={{ marginVertical: 10 }}>
            <Text style={styles.dechead}>{t('Country of Origin')}</Text>
            <Text style={styles.dectitle}>{productdata?.origin}</Text>
          </View>
        )}
        {/* Frequently bought product */}
        {/* <Text style={[styles.proddec, {marginTop: 10}]}>
          {t('Frequently Bought Products')}
        </Text>
        <View style={{marginTop: 5}}>
          {productList.map((item, index) => {
            const cartItem = Array.isArray(cartdetail)
              ? cartdetail.find(it => it?.productid === item?._id)
              : undefined;

            return (
              <View
                key={item._id || index.toString()}
                style={[
                  styles.box2,
                  // { marginRight: productList.length === index + 1 ? 20 : 10 },
                ]}>
                <ProductCard
                  item={item}
                  cartItem={cartItem}
                  cartdata={cartdata2}
                  setcartdetail={setcartdetail}
                  cartdetail={cartdetail}
                />
              </View>
            );
          })}
        </View> */}
      </ScrollView>
      <View style={styles.line} />

      <View style={styles.line} />
      {/* {currentproduct && (
        <TouchableOpacity
          style={styles.cartbtn}
          onPress={() => navigate('Cart')}>
          <Text style={styles.buttontxt}>
            {' '}
            {cartdetail.length} {t('items')} | {Currency}
            {sumdata}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <CartFilledIcon
              color={Constants.white}
              style={{ marginRight: -10, marginTop: -2 }}
              height={26}
            />
            <Text style={styles.buttontxt}>{t('View Cart')}</Text>
          </View>
        </TouchableOpacity>
      )} */}
      <ImageViewing
        images={(productdata?.varients[0]?.image || []).map(uri => ({ uri }))}
        imageIndex={imageViewerIndex}
        visible={imageViewerVisible}
        onRequestClose={() => setImageViewerVisible(false)}
      />
    </SafeAreaView>
  );
};

export default PosterDetail;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Constants.white,
    // padding: 20,
  },
  proname: {
    fontSize: 20,
    color: Constants.black,
    fontFamily: FONTS.Bold,
    marginVertical: 10,
    marginLeft: 10,
  },
  weight: {
    fontSize: 14,
    color: Constants.black,
    fontFamily: FONTS.Regular,
    marginVertical: 5,
  },
  disctxt: {
    fontSize: 14,
    color: Constants.linearcolor,
    fontFamily: FONTS.Regular,
  },
  disctxt2: {
    fontSize: 16,
    color: Constants.pink,
    fontFamily: FONTS.Medium,
    alignSelf: 'center',
  },
  maintxt: {
    fontSize: 16,
    color: Constants.black,
    fontFamily: FONTS.Bold,
    // textDecorationLine: 'line-through',
  },
  maintxt2: {
    fontSize: 20,
    color: Constants.linearcolor,
    fontFamily: FONTS.Bold,
    // textDecorationLine: 'line-through',
  },
  box: {
    backgroundColor: Constants.lightpink,
    width: 150,
    padding: 10,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: Constants.linearcolor,
    marginLeft: 10,
    marginTop: 10,
  },
  box2: {
    // width: 180,
    marginVertical: 5,
    // boxShadow: '0 0 6 0.5 grey',
  },
  cardimg2: {
    height: 45,
    width: 45,
    position: 'absolute',
    right: -7,
    top: -10,
    justifyContent: 'center',
    alignItems: 'center',
    // zIndex:99
    // backgroundColor:Constants.red
  },
  offtxt: {
    fontSize: 12,
    color: Constants.white,
    fontFamily: FONTS.Black,
    marginLeft: 2,
  },
  addbtn: {
    backgroundColor: Constants.pink,
    color: Constants.white,
    paddingHorizontal: 25,
    paddingVertical: 7,
    borderRadius: 5,
    fontSize: 18,
    fontFamily: FONTS.Bold,
    // position: 'absolute',
    // right: 0,
  },
  line: {
    height: 4,
    backgroundColor: Constants.customgrey3,
    width: '120%',
    marginLeft: -20,
  },
  pricecov: {
    flexDirection: 'row',
    marginVertical: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  proddec: {
    fontSize: 18,
    color: Constants.black,
    fontFamily: FONTS.Bold,
    // marginTop:20
  },
  dechead: {
    fontSize: 14,
    color: Constants.black,
    fontFamily: FONTS.Medium,
    // marginTop:20
  },
  dectitle: {
    fontSize: 14,
    color: Constants.customgrey,
    fontFamily: FONTS.Regular,
    // marginTop:20
  },
  productinfocov: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  expirycard: {
    backgroundColor: '#EDEDED',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 10,
  },
  exptxt: {
    fontSize: 12,
    color: Constants.black,
    fontFamily: FONTS.Bold,
  },
  exptxt2: {
    fontSize: 14,
    color: Constants.linearcolor,
    fontFamily: FONTS.Medium,
  },
  addcov: {
    flexDirection: 'row',
    width: 120,
    height: 40,
    // borderRadius:10
  },
  plus: {
    backgroundColor: Constants.pink,
    flex: 1,
    textAlign: 'center',
    height: '100%',
    alignSelf: 'center',
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plus2: {
    backgroundColor: '#F3F3F3',
    color: Constants.black,
    flex: 1,
    textAlign: 'center',
    height: '100%',
    paddingVertical: '5%',
    fontSize: 20,
    alignSelf: 'center',
    fontFamily: FONTS.Black,
  },
  plus3: {
    backgroundColor: Constants.pink,
    flex: 1,
    textAlign: 'center',
    alignSelf: 'center',
    height: '100%',
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttontxt: {
    color: Constants.white,
    fontSize: 18,
    fontFamily: FONTS.Bold,
  },
  cartbtn: {
    height: 60,
    // width: 370,
    borderRadius: 10,
    backgroundColor: Constants.pink,
    // marginTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'absolute',
    bottom: 20,
    width: '90%',
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
});
