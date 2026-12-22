/* eslint-disable no-alert */
/* eslint-disable react-native/no-inline-styles */
import {
  View,
  Text,
  TouchableOpacity,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import React, { useEffect } from 'react';
// import ImagePicker from 'react-native-image-crop-picker';
import ActionSheet from 'react-native-actions-sheet';
import { check, PERMISSIONS, RESULTS, request, requestMultiple } from 'react-native-permissions';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
// import ImagePicker from 'react-native-image-picker';
import Constants from '../Helpers/constant';
import { Camera, Images, ChevronRight, X } from 'lucide-react-native';

const CameraGalleryPeacker = (props) => {
  // useEffect(() => {
  //   ImagePicker.clean()
  //     .then(() => {
  //       // console.log('removed tmp images from tmp directory');
  //       alert('Temporary images history cleared');
  //     })
  //     .catch(e => {
  //       alert(e);
  //     });
  // }, []);

  const options2 = {
    mediaType: 'photo',
    maxWidth: props?.width || 300,
    maxHeight: props?.height || 300,
    quality: props?.quality || 1,
    includeBase64: props.base64,
    // saveToPhotos: true
    // cameraType: props?.useFrontCamera ? 'front' : 'back',
  };

  const options = {
    width: props?.width || 300,
    height: props?.height || 300,
    cropping: props?.crop || false,
    compressImageQuality: props?.quality || 1,
    includeBase64: props.base64,
    useFrontCamera: props?.useFrontCamera ? props?.useFrontCamera : false,
  };

  const launchCameras = async () => {
    // console.log(options);
    // ImagePicker.openCamera(options)
    //   .then(
    //     image => {
    //       console.log(image);
    //       props.getImageValue(image);
    //     },
    //     err => {
    //       console.log(err);
    //     },
    //   )
    //   .catch(e => {
    //     alert(e);
    //   });
    launchCamera(options2, (response) => {
      console.log(response)
      if (response.didCancel) {
        props?.cancel()
        console.log('User cancelled image picker');
      } else if (response.error) {
        props?.cancel()
        console.log('ImagePicker Error:', response.error);
        // setErrorMessage('Error selecting image. Please try again.');
      } else if (response.customButton) {
        props?.cancel()
        console.log('User tapped custom button: ', response.customButton);
      } else {
        const source = { uri: response.uri };
        console.log('User tapped custom button: ', response.customButton);
        props.getImageValue(response);
        props?.cancel()
        // setSelectedImage(source);
      }
    });

    // const result = await launchCamera(options2);
    // props.getImageValue(result);
  };

  const launchImageLibrarys = async () => {
    // if (Platform.OS === 'ios') {
    //   request(PERMISSIONS.IOS.PHOTO_LIBRARY).then(result => {
    //     console.log('result ====>', result);
    //     if (result === 'granted') {
    //       ImagePicker.openPicker(options).then(
    //         image => {
    //           props.getImageValue(image);
    //         },
    //         err => {
    //           console.log(err);
    //         },
    //       );
    //     }
    //   });
    // }

    // ImagePicker.openPicker(options)
    //   .then(
    //     image => {
    //       console.log(image);
    //       props.getImageValue(image);
    //     },
    //     err => {
    //       console.log(err);
    //     },
    //   )
    //   .catch(e => {
    //     alert(e);
    //   });

    // const result = await launchImageLibrary(options2);
    // props.getImageValue(result);

    launchImageLibrary(options2, (response) => {
      console.log(response)
      if (response.didCancel) {
        props?.cancel()
        console.log('User cancelled image picker');
      } else if (response.error) {
        props?.cancel()
        console.log('ImagePicker Error:', response.error);
        // setErrorMessage('Error selecting image. Please try again.');
      } else if (response.customButton) {
        props?.cancel()
        console.log('User tapped custom button: ', response.customButton);
      } else {
        const source = { uri: response.uri };
        props.getImageValue(response);
        props?.cancel()
        // setSelectedImage(source);
      }
    });
  };

  // const checkAndroidPermission = async type => {
  //   console.log(Platform.Version);
  //   if (Platform.OS !== 'android') {
  //     const granted = await PermissionsAndroid.requestMultiple([
  //       'android.permission.CAMERA',
  //       'android.permission.READ_EXTERNAL_STORAGE',
  //       // 'android.permission.WRITE_EXTERNAL_STORAGE',
  //     ]);
  //     if (
  //       granted['android.permission.CAMERA'] !== 'granted' &&
  //       granted['android.permission.READ_EXTERNAL_STORAGE'] !== 'granted'
  //       //  &&
  //       // granted['android.permission.WRITE_EXTERNAL_STORAGE'] !== 'granted'
  //     ) {
  //       throw new Error('Required permission not granted');
  //     } else {
  //       // try {
  //       //   const result = await launchCamera({saveToPhotos: true});
  //       //   console.log(result);
  //       // } catch (err) {
  //       //   console.log(err);
  //       // }
  //       type();
  //       // launchCameras();
  //     }
  //   } else {
  //     type();
  //     // launchCameras();
  //   }
  // };

  const requestMediaPermission = async (type) => {
    try {
      // Specify the permission you want to request
      const permission = Platform.OS === 'ios'
        ? PERMISSIONS.IOS.PHOTO_LIBRARY
        : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;

      // Check the current status of the permission
      const result = await check(permission);
      // const result2 = await check(PERMISSIONS.WRITE_EXTERNAL_STORAGE);
      // If permission is already granted, do nothing
      if (result === RESULTS.GRANTED) {
        type()
        console.log('Permission already granted');
        return;
      }

      // If permission is denied or undetermined, request permission
      if (result === RESULTS.DENIED || result === RESULTS.UNAVAILABLE) {
        const permissionResult = await request(permission);

        // Handle the permission result
        if (permissionResult === RESULTS.GRANTED) {
          console.log('Permission granted');
          type()
          // You can now access the media
        } else {
          console.log('Permission denied');
          type()
          // Handle the denial of permission
        }
      }
    } catch (error) {
      console.error('Error checking or requesting permission:', error);
    }
  };


  const GREEN = '#2E7D32';
  const LIGHT_GREEN = '#EAF5EC';

  const Option = ({ icon, title, subtitle, onPress, highlighted }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: GREEN,
        backgroundColor: highlighted ? LIGHT_GREEN : '#FFFFFF',
        borderRadius: 16,
        paddingVertical: 16,
        paddingHorizontal: 16,
        marginBottom: 14,
      }}>
      <View style={{ width: 44, alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={{ color: highlighted ? GREEN : '#111111', fontSize: 18, fontWeight: '700' }}>
          {title}
        </Text>
        <Text style={{ color: '#555555', fontSize: 14, marginTop: 2 }}>{subtitle}</Text>
      </View>
      <ChevronRight size={22} color={GREEN} />
    </TouchableOpacity>
  );

  const close = () => {
    props?.cancel();
    props.refs.current?.hide();
  };

  return (
    <ActionSheet
      ref={props.refs}
      closeOnTouchBackdrop={false}
      onNavigateBack={() => {
        props.cancel()
      }}
      containerStyle={{
        backgroundColor: props.backgroundColor || '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
      }}>
      <View style={{ paddingHorizontal: 20, paddingTop: 24, paddingBottom: 30 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <Text
            style={{
              color: props?.headerColor || Constants.black,
              fontSize: 24,
              fontWeight: '700',
            }}>
            Upload a photo
          </Text>
          <TouchableOpacity onPress={close} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <X size={24} color="#333333" />
          </TouchableOpacity>
        </View>
        <Text style={{ color: '#555555', fontSize: 16, marginTop: 8, marginBottom: 20 }}>
          Select an option below to add your photo.
        </Text>

        <Option
          highlighted
          icon={<Camera size={30} color={GREEN} />}
          title="Take a Photo"
          subtitle="Open your camera"
          onPress={() => requestMediaPermission(launchCameras)}
        />

        {props.hidegallaryoption ? null : (
          <Option
            icon={<Images size={30} color={GREEN} />}
            title="Choose from Gallery"
            subtitle="Select an existing photo"
            onPress={() => requestMediaPermission(launchImageLibrarys)}
          />
        )}

        <TouchableOpacity onPress={close} style={{ alignItems: 'center', paddingVertical: 10 }}>
          <Text
            style={{
              color: props?.cancelButtonColor || '#555555',
              fontSize: 18,
              fontWeight: '500',
            }}>
            Cancel
          </Text>
        </TouchableOpacity>
      </View>
    </ActionSheet>
  );
};

export default CameraGalleryPeacker;
