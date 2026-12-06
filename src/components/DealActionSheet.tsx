import React, { useMemo, useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { observer } from 'mobx-react-lite';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import DatePicker from 'react-native-date-picker';
import Share from 'react-native-share';
import EStyleSheet from 'react-native-extended-stylesheet';
import { Deal } from '../types/deal';
import { colors } from '../theme/styles';
import { themeStore } from '../store/ThemeStore';
import { dealsStore } from '../store/DealsStore';
import { showPopup } from '../store/PopupStore';
import { ReButton } from './UiPrimitives';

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
    const [datePickerOpen, setDatePickerOpen] = useState(false);
    const c = themeStore.colors;

    const isOverdue =
        !!deal &&
        deal.status === 'active' &&
        new Date(deal.deadline).getTime() < dealsStore.nowMs;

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
                            onPress={() => setDatePickerOpen(true)}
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

            {deal ? (
                <DatePicker
                    modal
                    open={datePickerOpen}
                    date={new Date(deal.deadline)}
                    theme={themeStore.isDark ? 'dark' : 'light'}
                    onConfirm={selectedDate => {
                        setDatePickerOpen(false);
                        dealsStore.updateDeadline(deal.id, selectedDate);
                        onClose();
                    }}
                    onCancel={() => setDatePickerOpen(false)}
                />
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