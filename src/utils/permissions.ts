import { Platform } from 'react-native';
import {
    check,
    request,
    PERMISSIONS,
    RESULTS,
    Permission,
} from 'react-native-permissions';

export async function ensurePermission(type: 'camera' | 'contacts'): Promise<boolean> {
    const permission: Permission | undefined = Platform.select({
        android:
            type === 'camera'
                ? PERMISSIONS.ANDROID.CAMERA
                : PERMISSIONS.ANDROID.READ_CONTACTS,
        ios:
            type === 'camera'
                ? PERMISSIONS.IOS.CAMERA
                : PERMISSIONS.IOS.CONTACTS,
    });

    if (!permission) {
        return false;
    }

    const current = await check(permission);
    if (current === RESULTS.GRANTED || current === RESULTS.LIMITED) {
        return true;
    }

    if (current === RESULTS.BLOCKED) {
        return false;
    }

    const next = await request(permission);
    return next === RESULTS.GRANTED || next === RESULTS.LIMITED;
}