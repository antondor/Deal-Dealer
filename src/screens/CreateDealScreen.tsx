import React, { useState } from 'react';
import {
    ScrollView,
    View,
    Text,
    TextInput,
    Image,
    StyleSheet,
} from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import DatePicker from 'react-native-date-picker';
import { observer } from 'mobx-react-lite';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { showPopup } from '../store/PopupStore';
import { themeStore } from '../store/ThemeStore';
import { RootStackParamList } from '../types/navigation';
import { dealsStore } from '../store/DealsStore';
import { ensurePermission } from '../utils/permissions';
import { colors } from '../theme/styles';
import { ReButton, SurfaceCard } from '../components/UiPrimitives';
import { CameraCaptureModal } from '../components/CameraCaptureModal';
import {
    ContactPickerModal,
    SelectedContact,
} from '../components/ContactPickerModal';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateDeal'>;

export const CreateDealScreen = observer(function CreateDealScreen({
    navigation,
}: Props): React.JSX.Element {
    const c = themeStore.colors;
    const [personName, setPersonName] = useState('');
    const [personPhone, setPersonPhone] = useState<string | undefined>(undefined);
    const [condition, setCondition] = useState('');
    const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
    const [deadline, setDeadline] = useState<Date>(
        () => new Date(Date.now() + 24 * 60 * 60 * 1000),
    );
    const [datePickerOpen, setDatePickerOpen] = useState(false);
    const [cameraOpen, setCameraOpen] = useState(false);
    const [contactsOpen, setContactsOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const handleOpenContacts = async (): Promise<void> => {
        const granted = await ensurePermission('contacts');
        if (!granted) {
            showPopup({
                message: 'Contacts permission is required',
                type: 'warning',
            });
            return;
        }
        setContactsOpen(true);
    };

    const handleOpenCamera = async (): Promise<void> => {
        const granted = await ensurePermission('camera');
        if (!granted) {
            showPopup({
                message: 'Camera permission is required',
                type: 'warning',
            });
            return;
        }
        setCameraOpen(true);
    };

    const handleSelectContact = (contact: SelectedContact): void => {
        setPersonName(contact.name);
        setPersonPhone(contact.phone);
    };

    const handleSave = async (): Promise<void> => {
        if (!personName.trim()) {
            showPopup({
                message: 'Please enter or select a person name',
                type: 'warning',
            });
            return;
        }

        if (!condition.trim()) {
            showPopup({
                message: 'Please enter the deal terms',
                type: 'warning',
            });
            return;
        }

        setIsSaving(true);
        try {
            await dealsStore.addDeal({
                personName,
                personPhone,
                condition,
                photoUri,
                deadline,
            });
            navigation.goBack();
        } finally {
            setIsSaving(false);
        }
    };

    const formattedDeadline = deadline.toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

    return (
        <ScrollView
            style={[eStyles.screen, { backgroundColor: c.appBg }]}
            contentContainerStyle={eStyles.content}
            keyboardShouldPersistTaps="handled"
        >
            <SurfaceCard style={eStyles.block}>
                <Text style={[tStyles.label, { color: c.ink }]}>Person</Text>
                <TextInput
                    value={personName}
                    onChangeText={setPersonName}
                    placeholder="Enter name or pick from contacts"
                    placeholderTextColor={c.subInk}
                    style={[
                        eStyles.input,
                        tStyles.inputText,
                        { backgroundColor: c.appBg, borderColor: c.border, color: c.ink },
                    ]}
                />
                <ReButton
                    label="Pick from Contacts"
                    variant="outline"
                    onPress={handleOpenContacts}
                />
            </SurfaceCard>

            <SurfaceCard style={eStyles.block}>
                <Text style={[tStyles.label, { color: c.ink }]}>Terms / Condition</Text>
                <TextInput
                    value={condition}
                    onChangeText={setCondition}
                    placeholder="What is the deal or item to return?"
                    placeholderTextColor={c.subInk}
                    multiline
                    numberOfLines={3}
                    style={[
                        eStyles.input,
                        eStyles.multiline,
                        tStyles.inputText,
                        { backgroundColor: c.appBg, borderColor: c.border, color: c.ink },
                    ]}
                />
            </SurfaceCard>

            <SurfaceCard style={eStyles.block}>
                <Text style={[tStyles.label, { color: c.ink }]}>Return Deadline</Text>
                <Text style={[tStyles.value, { color: c.ink }]}>{formattedDeadline}</Text>
                <ReButton
                    label="Choose Date & Time"
                    variant="outline"
                    onPress={() => setDatePickerOpen(true)}
                />
            </SurfaceCard>

            <SurfaceCard style={eStyles.block}>
                <Text style={[tStyles.label, { color: c.ink }]}>Photo Proof</Text>
                {photoUri ? (
                    <Image source={{ uri: photoUri }} style={eStyles.preview} />
                ) : (
                    <Text style={[tStyles.hint, { color: c.subInk }]}>No photo captured yet</Text>
                )}
                <ReButton
                    label={photoUri ? 'Retake Photo' : 'Take Photo Proof'}
                    variant="outline"
                    onPress={handleOpenCamera}
                />
            </SurfaceCard>

            <ReButton
                label="Save Deal"
                variant="primary"
                disabled={isSaving}
                onPress={handleSave}
                style={eStyles.saveBtn}
            />

            <DatePicker
                modal
                open={datePickerOpen}
                date={deadline}
                theme={themeStore.isDark ? 'dark' : 'light'}
                onConfirm={selectedDate => {
                    setDatePickerOpen(false);
                    setDeadline(selectedDate);
                }}
                onCancel={() => setDatePickerOpen(false)}
            />

            <ContactPickerModal
                visible={contactsOpen}
                onClose={() => setContactsOpen(false)}
                onSelect={handleSelectContact}
            />

            <CameraCaptureModal
                visible={cameraOpen}
                onClose={() => setCameraOpen(false)}
                onCaptured={uri => setPhotoUri(uri)}
            />
        </ScrollView>
    );
});

const eStyles = EStyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.appBg,
    },
    content: {
        padding: '16rem',
        paddingBottom: '36rem',
        gap: '12rem',
    },
    block: {
        gap: '10rem',
    },
    input: {
        backgroundColor: colors.appBg,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: '12rem',
        paddingHorizontal: '12rem',
        paddingVertical: '10rem',
    },
    multiline: {
        minHeight: '80rem',
        textAlignVertical: 'top',
    },
    preview: {
        width: '100%',
        height: '190rem',
        borderRadius: '12rem',
        backgroundColor: colors.mutedBg,
    },
    saveBtn: {
        marginTop: '4rem',
    },
});

const tStyles = StyleSheet.create({
    label: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.ink,
    },
    inputText: {
        fontSize: 15,
        color: colors.ink,
    },
    value: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.accent,
    },
    hint: {
        fontSize: 13,
        color: colors.subInk,
    },
});
