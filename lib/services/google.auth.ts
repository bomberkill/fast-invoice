import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';

export const configureGoogleSignIn = () => {
    GoogleSignin.configure({
        // webClientId: '<FROM_GOOGLE_CLOUD_CONSOLE>', // Required for offline access or backend verification
        // offlineAccess: true,
    });
};

export const signInWithGoogle = async () => {
    try {
        await GoogleSignin.hasPlayServices();
        const response = await GoogleSignin.signIn();
        const userInfo = response.data;
        return userInfo;
    } catch (error: any) {
        if (error.code === statusCodes.SIGN_IN_CANCELLED) {
            // user cancelled the login flow
            console.log('Google Sign-In cancelled');
            return null;
        } else if (error.code === statusCodes.IN_PROGRESS) {
            // operation (e.g. sign in) is in progress already
            console.log('Google Sign-In in progress');
            return null;
        } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
            // play services not available or outdated
            throw new Error('Google Play Services not available');
        } else {
            // some other error happened
            console.error('Google Sign-In error', error);
            throw error;
        }
    }
};

export const signOutGoogle = async () => {
    try {
        await GoogleSignin.signOut();
    } catch (error) {
        console.error('Error signing out from Google', error);
    }
};
