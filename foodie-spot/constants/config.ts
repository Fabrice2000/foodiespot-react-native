import Constants from 'expo-constants';

// Pour changer l'URL en développement, créez un fichier .env à la racine de foodie-spot/ :
//   EXPO_PUBLIC_API_URL=http://192.168.x.x:4000/
// iOS Simulator: http://localhost:4000/
// Android Emulator: http://10.0.2.2:4000/
// Appareil physique: http://<votre-ip-locale>:4000/

const ENV = {
    development: {
        API_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/',
    },
    staging: {
        API_URL: 'https://staging-api.foodie-spot.com/api',
    },
    production: {
        API_URL: 'https://api.foodie-spot.com/api',
    },
};

const getEnvVars = () => {
    const releaseChannel = Constants.expoConfig?.extra?.releaseChannel || 'development';
    if (releaseChannel === 'production') {
        return ENV.production;
    } else if (releaseChannel === 'staging') {
        return ENV.staging;
    } else {
        return ENV.development; 
    }
};

export default getEnvVars();

