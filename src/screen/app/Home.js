/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable quotes */
/* eslint-disable react/self-closing-comp */
/* eslint-disable react-native/no-inline-styles */
import {
  AppState,
  Dimensions,
  FlatList,
  Image,
  ImageBackground,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,

} from 'react-native';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import Constants, { Currency, FONTS } from '../../Assets/Helpers/constant';
import {
  DiscountIcon,
  DownarrIcon,
  LocationIcon,
  MinusIcon,
  Plus2Icon,
  PlusIcon,
  ProfileIcon,
  RightarrowIcon,
  SearchIcon,
} from '../../../Theme';
// import LinearGradient from 'react-native-linear-gradient';
import { navigate } from '../../../navigationRef';
import { GetApi } from '../../Assets/Helpers/Service';
import { AppBackgroundContext, CartContext, LoadContext, ToastContext, UserContext } from '../../../App';
import Header from '../../Assets/Component/Header';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SwiperFlatList from 'react-native-swiper-flatlist';
import { Store, Truck, Package } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import ProductCard from './ProductCard';
import Sale from '../../Assets/Component/Sale';
import ComboCard from '../../Assets/Component/ComboCard';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator } from 'react-native-paper';
import i18n from '../../../i18n';
import { isExploreHoustonVisible } from './exploreHouston/storeDirectory';
import CommunityModules from './houstonsVoice/CommunityModules';
import { isHoustonsVoiceVisible } from './houstonsVoice/houstonsVoiceApi';
import { CategoryVisibilityContext } from '../../Assets/Helpers/categoryVisibility';

const { width: windowWidth } = Dimensions.get('window');
const buyItAgainCategory = { _id: 'buy-it-again' };
const newArrivalsCategory = { _id: 'new-arrivals' };

// Simple component to test font
const FontTest = () => {
  // Log font information
  console.log('=== Font Test ===');
  console.log('FONTS.Bold:', FONTS.Bold);

  // Test font by rendering text with different fonts
  return (
    <View style={{ padding: 10, backgroundColor: '#f0f0f0', margin: 10 }}>
      <Text style={{ fontFamily: FONTS.Bold, fontSize: 16 }}>Bold Text - {FONTS.Bold}</Text>
      <Text style={{ fontFamily: FONTS.Regular, fontSize: 16 }}>Regular Text - {FONTS.Regular}</Text>
      <Text style={{ fontSize: 16, marginTop: 10 }}>Default Font (No font family specified)</Text>
    </View>
  );
};

const Home = () => {
  const { t } = useTranslation();
  const { width: comboPageWidth } = useWindowDimensions();
  const [user] = useContext(UserContext);
  const [cartdetail, setcartdetail] = useContext(CartContext);
  const [toast, setToast] = useContext(ToastContext);
  const [loading, setLoading] = useContext(LoadContext);
  const backgroundColor = useContext(AppBackgroundContext);
  const categoriesVisible = useContext(CategoryVisibilityContext);
  const [categorylist, setcategorylist] = useState();
  // const [topsellinglist, settopsellinglist] = useState([]);
  const [carosalimg, setcarosalimg] = useState([]);
  const [isSale, setIsSale] = useState(false);
  const flatListRef = React.useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [topsellinglist, settopsellinglist] = useState([]);
  const [combolist, setcombolist] = useState([]);
  // Pagination lives in refs so a reload to page 1 can never leave a stale page number
  const pageRef = React.useRef(1);
  const fetchIdRef = React.useRef(0);
  const fetchingMoreRef = React.useRef(false);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showExploreHouston, setShowExploreHouston] = useState(false);
  const [showHoustonsVoice, setShowHoustonsVoice] = useState(false);
  // const dumydata = [
  //   {
  //     name: 'Tata Salt',
  //     weight: '500g',
  //     off: '5',
  //     mainprice: 25,
  //     price: 24,
  //   },
  //   {
  //     name: 'Kurkure Yummy Puffcorn Yumm...',
  //     weight: '50g',
  //     price: 22,
  //   },
  //   {
  //     name: 'The Whole Truth Mini Proteine B...',
  //     weight: '27g',
  //     price: 44,
  //     off: '20',
  //     mainprice: 55,
  //   },
  // ];
  // const dumydata2 = [
  //   {img: require('../../Assets/Images/veg.png'), name: 'Fruits & Vegetables'},
  //   {
  //     img: require('../../Assets/Images/oil.png'),
  //     name: 'Atta, Rice, Oil & Dals',
  //   },
  //   {
  //     img: require('../../Assets/Images/dairy.png'),
  //     name: 'Dairy, Bread & Eggs',
  //   },
  //   {
  //     img: require('../../Assets/Images/cold.png'),
  //     name: 'Cold Drinks & Juices',
  //   },
  // ];
  useEffect(() => {
    getCategory();
    getTopSoldProduct(1, false);
    getSetting();
    getComboDeals();
    console.log('cartdetail', cartdetail);
    AsyncStorage.getItem('cartdata').then(res => {
      console.log('cartdata', res);
      if (res) {
        let data = JSON.parse(res);
        setcartdetail(data);
      }
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      getCategory();
      getTopSoldProduct(1, false);
      getSetting();
      console.log('cartdetail', cartdetail);

      AsyncStorage.getItem('cartdata').then(res => {
        console.log('cartdata', res);
        if (res) {
          let data = JSON.parse(res);
          setcartdetail(data);
        }
      });

      return () => { }; // cleanup if needed
    }, [])
  );

  useFocusEffect(useCallback(() => {
    let requestNumber = 0;
    const refreshVisibility = async () => {
      const currentRequest = ++requestNumber;
      const visible = await isExploreHoustonVisible().catch(() => false);
      const voiceVisible = await isHoustonsVoiceVisible().catch(() => false);
      if (currentRequest === requestNumber) {
        setShowExploreHouston(visible);
        setShowHoustonsVoice(voiceVisible);
      }
    };

    refreshVisibility();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        refreshVisibility();
        getCategory();
      }
    });
    return () => {
      requestNumber += 1;
      subscription.remove();
    };
  }, []));

  useEffect(() => {
    if (carosalimg && carosalimg.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex(prevIndex => {
          const nextIndex = (prevIndex + 1) % carosalimg.length;
          flatListRef.current?.scrollToIndex({
            index: nextIndex,
            animated: true,
          });
          return nextIndex;
        });
      }, 3000); // 3 seconds

      return () => clearInterval(interval);
    }
  }, [carosalimg]);

  const getCategory = () => {
    setLoading(true);
    const limit = Dimensions.get('window').width < 500 ? 8 : 12;
    GetApi(`getCategory?limit=${limit}`, {}).then(
      async res => {
        setLoading(false);
        console.log(res);
        if (res.status) {
          setcategorylist(res.data);
        }
      },
      err => {
        setLoading(false);
        console.log(err);
      },
    );
  };
  const getTopSoldProduct = (pageNum = 1, append = false) => {
    if (pageNum === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    // A fresh load (page 1) invalidates anything still in flight
    if (!append) {
      pageRef.current = 1;
      fetchingMoreRef.current = false;
    }
    const fetchId = ++fetchIdRef.current;

    GetApi(`getTopSoldProduct?limit=12&page=${pageNum}`, {}).then(
      async res => {
        if (fetchId !== fetchIdRef.current) return; // stale response, would break the order
        fetchingMoreRef.current = false;
        setLoading(false);
        setLoadingMore(false);
        if (res.status) {
          if (append) {
            pageRef.current = pageNum;
            settopsellinglist(prev => {
              const seen = new Set(prev.map(p => p._id));
              return [...prev, ...res.data.filter(p => !seen.has(p._id))];
            });
          } else {
            settopsellinglist(res.data);
          }

          // Agar data ki length 12 se kam hai to aur products nahi hain
          if (res.data.length < 12) {
            setHasMore(false);
          } else {
            setHasMore(true); // Ye line add karo
          }
        } else {
          setHasMore(false);
        }
      },
      err => {
        if (fetchId !== fetchIdRef.current) return;
        fetchingMoreRef.current = false;
        setLoading(false);
        setLoadingMore(false);
        setHasMore(false);
        console.log(err);
      },
    );
  };
  const getComboDeals = () => {
    GetApi('getActiveComboOffers', {}).then(
      res => {
        if (res.status) {

          setcombolist(res.data);
          console.log('combo deals', res.data);
        }
      },
      err => {
        console.log('combo error', err);
      },
    );
  };

  const getSetting = () => {
    setLoading(true);
    GetApi(`getsetting`, {}).then(
      async res => {
        setLoading(false);
        console.log(res);
        if (res.success) {
          console.log('setting', res?.setting[0].carousel);
          setcarosalimg(res?.setting[0].carousel);
        }
      },
      err => {
        setLoading(false);
        console.log(err);
      },
    );
  };
  const cartdata = async productdata => {
    const existingCart = Array.isArray(cartdetail) ? cartdetail : [];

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
        tax_code: productdata.tax_code,
        tax: productdata.tax,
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
      let stringdata = cartdetail.map(_i => {
        if (
          _i?.productid == productdata._id &&
          _i?.price_slot?.value === productdata?.price_slot[0]?.value
        ) {
          console.log('enter');
          return {
            ..._i,
            qty: _i?.qty + 1,
            price: productdata?.price_slot[0]?.other_price,
            offer: productdata?.price_slot[0]?.our_price,
            price_slot: productdata?.price_slot[0],
            productSource: productdata?.productSource || "NORMAL",
          };
        } else {
          return _i;
        }
      });
      console.log(stringdata);
      setcartdetail(stringdata);
      await AsyncStorage.setItem('cartdata', JSON.stringify(stringdata));
    }
    // navigate('Cart');
    setToast(t('Successfully added to cart.'));
  };
  const width = Dimensions.get('window').width;
  const width2 = Dimensions.get('window').width - 30;
  return (
    <>
      <Header inlineSearch />
      <FlatList
        data={topsellinglist}
        keyExtractor={(item, index) => item._id || index.toString()}
        showsVerticalScrollIndicator={false}
        numColumns={2}
        columnWrapperStyle={{ paddingHorizontal: 7, gap: 7 }}
        onEndReached={() => {
          if (hasMore && !loadingMore && !fetchingMoreRef.current && topsellinglist.length > 0) {
            fetchingMoreRef.current = true;
            getTopSoldProduct(pageRef.current + 1, true);
          }
        }}
        onEndReachedThreshold={0.5}
        contentContainerStyle={{
          paddingBottom: Platform.OS === 'android' ? 70 : 40,
          backgroundColor
        }}
        ListHeaderComponent={
          <>
            {/* Header Banner */}
            {/*<LinearGradient
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              colors={[Constants.yellow, '#ffffff', Constants.saffron]}
              style={styles.btn}>
              <Text style={styles.btntxt}>
                {t('Quality You Can Trust, Convenience At Your Door Step')}
              </Text>
            </LinearGradient> */}

            {/* Carousel */}
            <View style={{ marginTop: 6, marginBottom: 0, overflow: 'hidden' }}>
              <SwiperFlatList
                autoplay
                autoplayDelay={2}
                autoplayLoop
                showPagination={false}
                data={carosalimg || []}
                renderItem={({ item, index }) => (
                  <TouchableOpacity
                    style={{ width: width, alignItems: 'center' }}
                    onPress={() => {
                      item.product_id &&
                        navigate(
                          'posterDetail',
                          item.product_id
                        );
                    }}>
                    <Image
                      source={{ uri: item.image }}
                      style={{
                        height: width2 * 0.6,
                        width: width2,
                        borderRadius: 20,
                        alignSelf: 'center',
                      }}
                      resizeMode="stretch"
                      key={index}
                    />
                  </TouchableOpacity>
                )}
              />
            </View>

            {/* Pickup / delivery / shipping strip, same as the website */}
            <View style={styles.serviceStrip}>
              {[
                { label: 'Pickup at Store', Icon: Store },
                { label: 'Home Delivery', Icon: Truck },
                { label: 'Ship It', Icon: Package },
              ].map(({ label, Icon }, i) => (
                <View key={label} style={[styles.serviceItem, i > 0 && styles.serviceDivider]}>
                  <Icon size={26} color="#464428" strokeWidth={1.8} />
                  <Text style={styles.serviceTxt} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                    {t(label)}
                  </Text>
                </View>
              ))}
            </View>

            {categoriesVisible && (
              <>
                <FlatList
                  data={[buyItAgainCategory, newArrivalsCategory, ...(categorylist ?? [])]}
                  horizontal={true}
                  keyExtractor={(item, index) => item._id || index.toString()}
                  style={{ width: '100%', gap: 5, marginBottom: 4 }}
                  renderItem={({ item }) => {
                    const isBuyItAgain = item === buyItAgainCategory;
                    const isNewArrivals = item === newArrivalsCategory;
                    const name = isBuyItAgain
                      ? t('Buy it again')
                      : isNewArrivals
                        ? t('New Arrivals')
                        : i18n.language === 'vi' ? (item.v_name || item.name) : item.name;
                    const image = isBuyItAgain
                      ? require('../../Assets/Images/BuyItAgain.png')
                      : isNewArrivals
                        ? require('../../Assets/Images/NewArrival.png')
                        : item.image ? { uri: item.image } : require('../../Assets/Images/veg.png');

                    return (
                      <TouchableOpacity
                        accessibilityRole="button"
                        style={styles.categoryTile}
                        onPress={() => isBuyItAgain
                          ? navigate('BuyItAgain')
                          : isNewArrivals
                            ? navigate('NewArrivals')
                            : navigate('CategoryFilter', { item: item._id, name })
                        }>
                        <View style={styles.categorycircle}>
                          <Image source={image} style={styles.categoryimg} />
                          <Text style={styles.categorytxt2}>{name}</Text>
                        </View>
                      </TouchableOpacity>
                    );
                  }}
                />
              </>
            )}
            <CommunityModules
              showExplore={showExploreHouston}
              showVoice={showHoustonsVoice}
              onExplore={() => navigate('ExploreHouston')}
              onVoice={() => navigate('HoustonsVoice')}
            />
            {combolist.length > 0 ? (
              <FlatList
                data={combolist}
                horizontal
                pagingEnabled
                scrollEnabled={combolist.length > 1}
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item, index) => item._id || index.toString()}
                renderItem={({ item }) => (
                  <View style={[styles.comboPage, { width: comboPageWidth }]}>
                    <ComboCard combo={item} />
                  </View>
                )}
              />
            ) : (
              <View style={styles.comboSpacing} />
            )}

            <Sale setIsSale={setIsSale} />

            {/* <View style={{ height: 10, backgroundColor: '#E8E8E8', marginVertical: 5 }} /> */}
            {/* Top Selling Header */}
            <View style={styles.covline}>
              <Text style={[styles.categorytxt, { marginLeft: 8 }]}>
                {t('All Products')}
              </Text>

              <TouchableOpacity
                style={{ flexDirection: 'row' }}
                onPress={() =>
                  navigate('Products', {
                    name: 'All Products',
                    type: 'all',
                  })
                }>
                <Text style={styles.seealltxt}>{t('See all')}</Text>
                {/* <RightarrowIcon
                  height={17}
                  width={17}
                  style={{ alignSelf: 'center' }}
                  color={Constants.pink}
                /> */}
              </TouchableOpacity>
            </View>
          </>
        }
        renderItem={({ item, index }) => {
          const cartItem = Array.isArray(cartdetail)
            ? cartdetail.find(it => it?.productid === item?._id && (it?.priceSlotIndex ?? 0) === 0)
            : undefined;

          return (
            <View
              key={item._id || index.toString()}
              style={[
                styles.box,
                { flex: 1 }
                // {
                //   marginRight:
                //     topsellinglist.length === index + 1 ? 20 : 10,
                // },
              ]}>
              <ProductCard
                item={item}
                cartItem={cartItem}
                cartdata={cartdata}
                setcartdetail={setcartdetail}
                cartdetail={cartdetail}
              />
            </View>
          );
        }}
        ListFooterComponent={
          <>
            {/* Explore Categories Header */}
            {loadingMore && (
              <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                <ActivityIndicator size="large" color={Constants.pink} />
                <Text style={{ color: Constants.black, fontSize: 14, fontFamily: FONTS.Medium, marginTop: 10 }}>
                  Loading...
                </Text>
              </View>
            )}
          </>
        }
      />
    </>
  );
};

export default Home;

const styles = StyleSheet.create({
  serviceStrip: {
    flexDirection: 'row',
    marginHorizontal: 12,
    marginTop: 0,
    marginBottom: 6,
    backgroundColor: '#fdfcf8',
    borderWidth: 2,
    borderColor: '#e0d8cc',
    borderRadius: 16,
    overflow: 'hidden',
  },
  serviceItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  serviceDivider: { borderLeftWidth: 2, borderLeftColor: '#e0d8cc' },
  serviceTxt: { fontSize: 12, fontFamily: FONTS.Bold, color: '#464428', textAlign: 'center' },
  comboPage: {
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  comboSpacing: {
    height: 8,
  },
  container: {
    flex: 1,
    backgroundColor: Constants.saffron,
  },
  searchArea: {
    backgroundColor: Constants.greennew,
    paddingBottom: 25,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  inpcov: {
    height: 45,
    backgroundColor: Constants.white,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginHorizontal: 20,
  },
  searchText: {
    color: Constants.light_black,
    marginLeft: 10,
    fontSize: 18,
  },
  btn: {
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btn2: {
    height: 35,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    borderRadius: 30,
    marginHorizontal: 10,
  },
  btntxt: {
    color: Constants.black,
    fontSize: 16,
    fontFamily: FONTS.Black,
    fontStyle: 'italic',
    fontWeight: '700',
  },
  btntxt2: {
    color: Constants.white,
    fontSize: 14,
    fontFamily: FONTS.Bold,
    marginLeft: 10,
  },
  caroimg: {
    width: '100%',
    // resizeMode:'contain',
    // backgroundColor:'red',
    marginVertical: 20,
  },
  box: {
    flex: 1,
    marginHorizontal: 0,
    marginBottom: 5,

    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardimg: {
    height: 130,
    width: '100%',
    resizeMode: 'contain',
    alignSelf: 'center',
    borderRadius: 10,
    // backgroundColor:'red'
  },
  cardimg2: {
    height: 50,
    width: 50,
    position: 'absolute',
    right: -14,
    top: -20,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor:Constants.red
  },
  seealltxt: {
    fontSize: 18,
    color: '#2E7D32',
    fontFamily: FONTS.Bold,
    marginHorizontal: 10,
    borderWidth: 1,
    borderColor: '#2E7D32',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 2,
  },
  categorytxt: {
    fontSize: 20,
    color: Constants.black,
    // fontFamily: FONTS.Bold,
    fontWeight: '500',
  },
  covline: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginVertical: 10,
    // backgroundColor:Constants.red
  },
  categoryHeading: {
    marginBottom: 6,
  },
  categoryTile: {
    alignItems: 'center',
    flex: 1,
    marginVertical: 2,
    width: windowWidth < 500 ? 100 : 120,
  },
  categorycircle: {
    // height: Dimensions.get('window').width < 500 ? 120 : 150,
    // width: Dimensions.get('window').width < 500 ? 120 : 150,
    // borderWidth: 0.5,
    // borderColor: Constants.customgrey3,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  categoryimg: {
    height: Dimensions.get('window').width < 500 ? 80 : 100,
    width: Dimensions.get('window').width < 500 ? 80 : 100,
    borderRadius: 45,
  },
  categorytxt2: {
    fontSize: 14,
    color: Constants.black,
    fontFamily: FONTS.Regular,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 5,
    // textTransform: 'capitalize',
    // 
    paddingHorizontal: 2,
  },
});
