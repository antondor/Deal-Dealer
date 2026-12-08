import React, { useState } from 'react';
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
    usePhotoOutput,
    TargetCameraPosition,
} from 'react-native-vision-camera';
import { colors } from '../theme/styles';
import { showPopup } from '../store/PopupStore';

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
    const [position, setPosition] = useState<TargetCameraPosition>('back');
    const [isTaking, setIsTaking] = useState(false);
    const device = useCameraDevice(position);
    const photoOutput = usePhotoOutput();

    const handleFlip = (): void => {
        setPosition(prev => (prev === 'back' ? 'front' : 'back'));
    };

    const handleCapture = async (): Promise<void> => {
        if (!device || isTaking) {
            return;
        }

        setIsTaking(true);
        try {
            const photo = await photoOutput.capturePhoto({}, {});
            const filePath = await photo.saveToTemporaryFileAsync();
            photo.dispose();
            const uri = filePath.startsWith('file://')
                ? filePath
                : `file://${filePath}`;
            onCaptured(uri);
            onClose();
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Could not take photo';
            showPopup({
                message: 'Could not take photo',
                description: msg,
                type: 'danger',
            });
            setIsTaking(false);
            return;
        }

        setIsTaking(false);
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
                        style={StyleSheet.absoluteFill}
                        device={device}
                        isActive={visible}
                        outputs={[photoOutput]}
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