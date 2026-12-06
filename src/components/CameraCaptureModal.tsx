import React, { useRef, useState, ComponentRef } from 'react';
import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import {
    Camera,
    useCameraDevice,
    TargetCameraPosition,
} from 'react-native-vision-camera';
import { colors } from '../theme/styles';

type CameraInstance = ComponentRef<typeof Camera> & {
    takePhoto?: () => Promise<{ path: string }>;
};

interface CameraCaptureModalProps {
    visible: boolean;
    onClose: () => void;
    onCaptured: (photoUri: string) => void;
}

export function CameraCaptureModal({
    visible,
    onClose,
    onCaptured,
}: CameraCaptureModalProps): React.JSX.Element {
    const cameraRef = useRef<CameraInstance>(null);
    const [position, setPosition] = useState<TargetCameraPosition>('back');
    const [isTaking, setIsTaking] = useState(false);
    const device = useCameraDevice(position);

    const handleFlip = (): void => {
        setPosition(prev => (prev === 'back' ? 'front' : 'back'));
    };

    const handleCapture = async (): Promise<void> => {
        const takePhotoFn = cameraRef.current?.takePhoto;
        if (!takePhotoFn || isTaking) {
            return;
        }

        setIsTaking(true);
        try {
            const photo = await takePhotoFn();
            const uri = photo.path.startsWith('file://')
                ? photo.path
                : `file://${photo.path}`;
            onCaptured(uri);
            onClose();
        } finally {
            setIsTaking(false);
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="fullScreen"
            onRequestClose={onClose}
        >
            <View style={eStyles.root}>
                {device ? (
                    <Camera
                        ref={cameraRef}
                        style={StyleSheet.absoluteFill}
                        device={device}
                        isActive={visible}
                    />
                ) : (
                    <View style={eStyles.fallback}>
                        <Text style={tStyles.fallbackText}>Camera device unavailable</Text>
                    </View>
                )}

                <View style={eStyles.topBar}>
                    <TouchableOpacity onPress={onClose} style={eStyles.pillBtn}>
                        <Text style={tStyles.pillText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleFlip} style={eStyles.pillBtn}>
                        <Text style={tStyles.pillText}>Flip</Text>
                    </TouchableOpacity>
                </View>

                <View style={eStyles.bottomBar}>
                    <TouchableOpacity
                        onPress={handleCapture}
                        disabled={isTaking || !device}
                        style={eStyles.shutterOuter}
                    >
                        {isTaking ? (
                            <ActivityIndicator color={colors.accent} />
                        ) : (
                            <View style={eStyles.shutterInner} />
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const eStyles = EStyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: '#000000',
        justifyContent: 'space-between',
    },
    fallback: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: '20rem',
        paddingTop: '48rem',
    },
    pillBtn: {
        backgroundColor: 'rgba(24, 24, 37, 0.72)',
        paddingHorizontal: '16rem',
        paddingVertical: '8rem',
        borderRadius: '999rem',
    },
    bottomBar: {
        alignItems: 'center',
        paddingBottom: '40rem',
    },
    shutterOuter: {
        width: '74rem',
        height: '74rem',
        borderRadius: '999rem',
        borderWidth: 4,
        borderColor: '#FFFFFF',
        backgroundColor: 'rgba(255, 255, 255, 0.25)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    shutterInner: {
        width: '56rem',
        height: '56rem',
        borderRadius: '999rem',
        backgroundColor: '#FFFFFF',
    },
});

const tStyles = StyleSheet.create({
    fallbackText: {
        color: '#FFFFFF',
        fontSize: 15,
    },
    pillText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
    },
});