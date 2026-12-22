import React from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { navigationRef } from '../../navigationRef';
import { TabNav } from './TabScreen';
import SignUp from '../screen/auth/SignUp';
import ForgotPassword from '../screen/auth/ForgotPassword';
import SetNewPassword from '../screen/auth/SetNewPassword';
import Preview from '../screen/app/Preview';
import Products from '../screen/app/Products';
import Account from '../screen/app/Account';
import Profile from '../screen/app/Profile';
import { Vendortab } from './VendorTab';
import Shipping from '../screen/app/Shipping';
import VendorForm from '../screen/vendor/VendorForm';
import { Drivertab } from './DriverTab';
import Driverform from '../screen/driver/Driverform';
import OrderDetail from '../screen/Employee/OrderDetail';
import EmployeeOrderDetail from '../screen/Employee/EmployeeOrderDetail';
import OrderStatus from '../screen/vendor/OrderStatus';
import Map from '../screen/driver/Map';
import DriverOrder from '../screen/driver/DriverOrder';
import VendorAccount from '../screen/vendor/Account';
import VendorProfile from '../screen/vendor/VendorProfile';
import DriverProfile from '../screen/driver/DriverProfile';
import DriverAccount from '../screen/driver/Account';
import Myorder from '../screen/app/Myorder';
import Orderview from '../screen/app/Orderview';
import Searchpage from '../screen/app/Searchpage';
import MapAddress from '../screen/app/MapAddress';
// import Checkout from '../screen/app/Checkout';
import Notification from '../screen/app/Notification';
import TrackDriver from '../screen/app/TrackDriver';
import { Employeetab } from './Employee';
import EmployeeOrderStatus from '../screen/Employee/EmployeeOrderStatus';
import SignIn from '../screen/auth/SignIn';
import Cart from '../screen/app/Cart';
import InvoiceGenerator from '../screen/app/Invoice';
import Language from '../screen/app/Language';
import posterDetail from '../screen/app/posterDetail';
import { ProductForm } from '../screen/Employee/ProductForm';
import StoreForm from '../screen/Employee/stores/StoreForm';
import StoreDetails from '../screen/Employee/stores/StoreDetails';
import StoreCategories from '../screen/Employee/stores/StoreCategories';
import TestMap from '../screen/driver/TestMap';
import CategoryFilter from '../screen/app/CategoryFilter';
import OrderSuccessScreen from '../screen/app/OrderSuccessScreen';
import Welcome from '../screen/app/Welcome';
import BuyItAgain from '../screen/app/BuyItAgain';
import NewArrivals from '../screen/app/NewArrivals';
import ExploreHouston from '../screen/app/exploreHouston/ExploreHouston';
import ExploreHoustonStore from '../screen/app/exploreHouston/ExploreHoustonStore';
import HoustonsVoice from '../screen/app/houstonsVoice/HoustonsVoice';
import { Affiliatetab } from './AffiliateTab';
import Constants from '../Assets/Helpers/constant';

const Stack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();

const AuthNavigate = () => {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="SignIn" component={SignIn} />
      <AuthStack.Screen name="SignUp" component={SignUp} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPassword} />

    </AuthStack.Navigator>
  );
};

export default function Navigation(props) {
  const backgroundColor = props.backgroundColor || Constants.lightgreen;
  return (
    // <NavigationContainer>
    <NavigationContainer
      ref={navigationRef}
      theme={{
        ...DefaultTheme,
        dark: false,
        colors: {
          ...DefaultTheme.colors,
          primary: '#2E7D32',
          background: backgroundColor,
          card: backgroundColor,
          text: '#000000',
          border: backgroundColor,
          notification: '#2E7D32',
        },
      }}
    >
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName={props.initial}
      >
        <Stack.Screen name="Welcome" component={Welcome} />
        <Stack.Screen name="App" component={TabNav} />
        <Stack.Screen name="Vendortab" component={Vendortab} />
        <Stack.Screen name="Drivertab" component={Drivertab} />
        <Stack.Screen name="Employeetab" component={Employeetab} />
        <Stack.Screen name="Auth" component={AuthNavigate} />
        <Stack.Screen
          name="SetNewPassword"
          component={SetNewPassword}
          options={{ gestureEnabled: false }}
        />
        <Stack.Screen name="Preview" component={Preview} />
        <Stack.Screen name="Products" component={Products} />
        <Stack.Screen name="CategoryFilter" component={CategoryFilter} />
        <Stack.Screen name="BuyItAgain" component={BuyItAgain} />
        <Stack.Screen name="NewArrivals" component={NewArrivals} />
        <Stack.Screen name="ExploreHouston" component={ExploreHouston} />
        <Stack.Screen name="ExploreHoustonStore" component={ExploreHoustonStore} />
        <Stack.Screen name="HoustonsVoice" component={HoustonsVoice} />
        <Stack.Screen name="Account" component={Account} />
        <Stack.Screen name="Affiliation" component={Affiliatetab} />
        <Stack.Screen name="Profile" component={Profile} />
        <Stack.Screen name="Shipping" component={Shipping} />
        <Stack.Screen name="VendorForm" component={VendorForm} />
        <Stack.Screen name="Driverform" component={Driverform} />
        <Stack.Screen name="OrderDetail" component={OrderDetail} />
        <Stack.Screen name="EmployeeOrderDetail" component={EmployeeOrderDetail} />
        <Stack.Screen name="OrderStatus" component={OrderStatus} />
        <Stack.Screen name="Map" component={Map} />
        <Stack.Screen name="DriverOrder" component={DriverOrder} />
        <Stack.Screen name="VendorAccount" component={VendorAccount} />
        <Stack.Screen name="VendorProfile" component={VendorProfile} />
        <Stack.Screen name="DriverProfile" component={DriverProfile} />
        <Stack.Screen name="DriverAccount" component={DriverAccount} />
        <Stack.Screen name="Myorder" component={Myorder} />
        <Stack.Screen name="Orderview" component={Orderview} />
        <Stack.Screen name="Searchpage" component={Searchpage} />
        <Stack.Screen name="MapAddress" component={MapAddress} />
        {/* <Stack.Screen name="Checkout" component={Checkout} /> */}
        <Stack.Screen name="Notification" component={Notification} />
        <Stack.Screen name="TrackDriver" component={TrackDriver} />
        <Stack.Screen name="EmployeeOrderStatus" component={EmployeeOrderStatus} />
        <Stack.Screen name="Cart" component={Cart} />
        <Stack.Screen name="InvoiceGenerator" component={InvoiceGenerator} />
        <Stack.Screen name="Language" component={Language} />
        <Stack.Screen name="posterDetail" component={posterDetail} />
        <Stack.Screen name="AddProduct" component={ProductForm} />
        <Stack.Screen name="ManageStoreDetails" component={StoreDetails} />
        <Stack.Screen name="ManageStoreForm" component={StoreForm} />
        <Stack.Screen name="ManageStoreCategories" component={StoreCategories} />
        <Stack.Screen
          name="OrderSuccess"
          component={OrderSuccessScreen}
          options={{
            headerShown: false,
            gestureEnabled: false
          }}
        />
        <Stack.Screen name="TestMap" component={TestMap} />

      </Stack.Navigator>

    </NavigationContainer>
  );
}
