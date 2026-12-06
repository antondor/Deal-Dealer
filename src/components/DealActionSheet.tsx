import React, { useMemo, useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform, Modal } from 'react-native';
import { observer } from 'mobx-react-lite';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import DateTimePicker, {
    DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import Share from 'react-native-share';
import EStyleSheet from 'react-native-extended-stylesheet';
import { Deal } from '../types/deal';
import { colors } from '../theme/styles';
import { themeStore } from '../store/ThemeStore';
import { dealsStore } from '../store/DealsStore';
import { showPopup } from '../store/PopupStore';
import { ReButton, SurfaceCard } from './UiPrimitives';

interface DealActionSheetProps {
    deal: Deal | null;
    onClose: () => void;
    onToggleStatus: (deal: Deal) => void;
    onDelete: (deal: Deal) => void;
}

export const DealActionSheet = observer(function DealActionSheet({
    deal,
    onClose,
    onToggleStatus,
    onDelete,
}: DealActionSheetProps): React.JSX.Element {
    const sheetRef = useRef<BottomSheet>(null);
    const snapPoints = useMemo(() => ['48%'], []);
    const [tempDeadline, setTempDeadline] = useState<Date>(() => new Date());
    const [androidPickerMode, setAndroidPickerMode] = useState<'date' | 'time' | null>(
        null,
    );
    const [iosPickerVisible, setIosPickerVisible] = useState(false);
    const c = themeStore.colors;

    const isOverdue =
        !!deal &&
        deal.status === 'active' &&
        new Date(deal.deadline).getTime() < dealsStore.nowMs;

    const handleOpenDatePicker = (): void => {
        if (!deal) {
            return;
        }
        const currentDeadline = new Date(deal.deadline);
        setTempDeadline(currentDeadline);
        if (Platform.OS === 'ios') {
            setIosPickerVisible(true);
            return;
        }
        setAndroidPickerMode('date');
    };

    const handleAndroidPickerChange = (
        event: DateTimePickerEvent,
        selectedDate?: Date,
    ): void => {
        if (event.type === 'dismissed') {
            setAndroidPickerMode(null);
            return;
        }

        const nextDate = selectedDate ?? tempDeadline;
        setTempDeadline(nextDate);

        if (androidPickerMode === 'date') {
            setAndroidPickerMode('time');
            return;
        }

        if (deal) {
            dealsStore.updateDeadline(deal.id, nextDate);
            onClose();
        }
        setAndroidPickerMode(null);
    };

    const handleRemind = async (): Promise<void> => {
        if (!deal) {
            return;
        }
        const formattedDate = new Date(deal.deadline).toLocaleDateString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric',
        });
        try {
            await Share.open({
                message: `Hi! Friendly reminder about our deal: ${deal.condition}. The deadline was ${formattedDate}.`,
            });
        } catch {
            showPopup({
                message: 'Could not open share menu',
                type: 'warning',
            });
        }
    };

    useEffect(() => {
        if (deal) {
            sheetRef.current?.expand();
        } else {
            sheetRef.current?.close();
        }
    }, [deal]);

    return (
        <BottomSheet
            ref={sheetRef}
            index={-1}
            snapPoints={snapPoints}
            enablePanDownToClose
            onClose={onClose}
            backgroundStyle={[eStyles.sheetBg, { backgroundColor: c.cardBg, borderColor: c.border, borderWidth: 1 }]}
            handleIndicatorStyle={[tStyles.indicator, { backgroundColor: c.border }]}
        >
            <BottomSheetView style={eStyles.content}>
                <Text style={[tStyles.title, { color: c.ink }]} numberOfLines={1}>
                    {deal ? deal.personName : 'Deal Actions'}
                </Text>
                <Text style={[tStyles.subtitle, { color: c.subInk }]} numberOfLines={2}>
                    {deal ? deal.condition : ''}
                </Text>

                {deal ? (
                    <View style={eStyles.actions}>
                        {isOverdue ? (
                            <ReButton
                                label="Remind"
                                variant="primary"
                                onPress={handleRemind}
                            />
                        ) : null}
                        <ReButton
                            label="Extend Deadline"
                            variant="secondary"
                            onPress={handleOpenDatePicker}
                        />
                        {!isOverdue ? (
                            <ReButton
                                label="Remind"
                                variant="outline"
                                onPress={handleRemind}
                            />
                        ) : null}
                        <ReButton
                            label={deal.status === 'active' ? 'Mark as Completed' : 'Reopen Deal'}
                            variant={deal.status === 'active' ? 'success' : 'outline'}
                            onPress={() => {
                                onToggleStatus(deal);
                                onClose();
                            }}
                        />
                        <ReButton
                            label="Delete Deal"
                            variant="danger"
                            onPress={() => {
                                onDelete(deal);
                                onClose();
                            }}
                        />
                    </View>
                ) : null}
            </BottomSheetView>

            {deal && Platform.OS === 'android' && androidPickerMode !== null ? (
                <DateTimePicker
                    value={tempDeadline}
                    mode={androidPickerMode}
                    is24Hour
                    display="default"
                    onChange={handleAndroidPickerChange}
                />
            ) : null}

            {deal && Platform.OS === 'ios' ? (
                <Modal
                    visible={iosPickerVisible}
                    transparent
                    animationType="slide"
                    onRequestClose={() => setIosPickerVisible(false)}
                >
                    <View style={eStyles.modalBackdrop}>
                        <SurfaceCard style={eStyles.modalSheet}>
                            <DateTimePicker
                                value={tempDeadline}
                                mode="datetime"
                                display="spinner"
                                themeVariant={themeStore.isDark ? 'dark' : 'light'}
                                onChange={(_event, selectedDate) => {
                                    if (selectedDate) {
                                        setTempDeadline(selectedDate);
                                    }
                                }}
                            />
                            <View style={eStyles.modalActions}>
                                <ReButton
                                    label="Cancel"
                                    variant="outline"
                                    onPress={() => setIosPickerVisible(false)}
                                    style={eStyles.modalBtn}
                                />
                                <ReButton
                                    label="Confirm"
                                    variant="primary"
                                    onPress={() => {
                                        dealsStore.updateDeadline(deal.id, tempDeadline);
                                        setIosPickerVisible(false);
                                        onClose();
                                    }}
                                    style={eStyles.modalBtn}
                                />
                            </View>
                        </SurfaceCard>
                    </View>
                </Modal>
            ) : null}
        </BottomSheet>
    );
});

const eStyles = EStyleSheet.create({
    sheetBg: {
        backgroundColor: colors.cardBg,
        borderTopLeftRadius: '20rem',
        borderTopRightRadius: '20rem',
    },
    content: {
        flex: 1,
        paddingHorizontal: '20rem',
        paddingTop: '6rem',
    },
    actions: {
        gap: '10rem',
    },
    modalBackdrop: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
    },
    modalSheet: {
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        gap: '12rem',
    },
    modalActions: {
        flexDirection: 'row',
        gap: '10rem',
    },
    modalBtn: {
        flex: 1,
    },
});

const tStyles = StyleSheet.create({
    indicator: {
        backgroundColor: colors.border,
        width: 40,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.ink,
    },
    subtitle: {
        fontSize: 14,
        color: colors.subInk,
        marginTop: 4,
        marginBottom: 16,
    },
});