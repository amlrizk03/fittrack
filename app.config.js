// Native Android builds need your own Maps SDK for Android key.
// Restrict it by package name + signing certificate SHA-1 in Google Cloud.
module.exports = ({
  config
}) => ({
  ...config,
  android: {
    ...config.android,
    ...(process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ? {
      config: {
        googleMaps: {
          apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY
        }
      }
    } : {})
  }
});
