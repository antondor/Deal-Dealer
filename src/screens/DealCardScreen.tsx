import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    ScrollView,
    View,
    Text,
    Image,
    StyleSheet,
    Platform,
    Modal,
} from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import DateTimePicker, {
    DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import Share from 'react-native-share';
import { observer } from 'mobx-react-lite';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { showPopup } from '../store/PopupStore';
import { RootStackParamList } from '../types/navigation';
import { dealsStore } from '../store/DealsStore';
import { themeStore } from '../store/ThemeStore';
import { colors } from '../theme/styles';
import { GradientTitle } from '../components/GradientTitle';
import { ReButton, StatusBadge, SurfaceCard } from '../components/UiPrimitives';
import DealSeal from '../../assets/icons/deal-seal.svg';

type Props = NativeStackScreenProps<RootStackParamList, 'DealCard'>;

export const DealCardScreen = observer(function DealCardScreen({
    route,
    navigation,
}: Props): React.JSX.Element {
    const { dealId } = route.params;
    const deal = dealsStore.getDealById(dealId);
    const [tempDeadline, setTempDeadline] = useState<Date>(() => new Date());
    const [androidPickerMode, setAndroidPickerMode] = useState<'date' | 'time' | null>(
        null,
    );
    const [iosPickerVisible, setIosPickerVisible] = useState(false);
    const c = themeStore.colors;
    const sealScale = useRef(new Animated.Value(deal?.status === 'closed' ? 1 : 0)).current;
    const sealOpacity = useRef(new Animated.Value(deal?.status === 'closed' ? 1 : 0)).current;

    useEffect(() => {
        if (deal?.status === 'closed') {
            sealScale.setValue(0.5);
            sealOpacity.setValue(0);
            Animated.parallel([
                Animated.spring(sealScale, {
                    toValue: 1,
                    useNativeDriver: true,
                    damping: 12,
                    stiffness: 180,
                }),
                Animated.timing(sealOpacity, {
                    toValue: 1,
                    duration: 220,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            sealScale.setValue(0);
            sealOpacity.setValue(0);
        }
    }, [deal?.status, sealOpacity, sealScale]);

    if (!deal) {
        return (
            <View style={[eStyles.centeredFallback, { backgroundColor: c.appBg }]}>
                <Text style={[tStyles.missingTitle, { color: c.ink }]}>Deal not found</Text>
                <ReButton
                    label="Back to List"
                    variant="outline"
                    onPress={() => navigation.goBack()}
                />
            </View>
        );
    }

    const handleOpenDatePicker = (): void => {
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

        dealsStore.updateDeadline(deal.id, nextDate);
        setAndroidPickerMode(null);
    };

    const formattedDeadline = new Date(deal.deadline).toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

    const handleToggleStatus = async (): Promise<void> => {
        const nextStatus = deal.status === 'active' ? 'closed' : 'active';
        await dealsStore.setDealStatus(deal.id, nextStatus);
    };

    const handleDelete = async (): Promise<void> => {
        await dealsStore.deleteDeal(deal.id);
        navigation.goBack();
    };

    const isOverdue = deal.status === 'active' && new Date(deal.deadline).getTime() < dealsStore.nowMs;

    const handleRemind = async (): Promise<void> => {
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

    return (
        <View style={[eStyles.gradient, { backgroundColor: c.appBg }]}>
            <ScrollView contentContainerStyle={eStyles.content}>
                <SurfaceCard style={eStyles.heroCard}>
                    <View style={eStyles.heroTop}>
                        <View style={eStyles.heroTitles}>
                            <GradientTitle text={deal.personName} style={{ fontSize: 28, lineHeight: 34 }} />
                            {deal.personPhone ? (
                                <Text style={[tStyles.phone, { color: c.subInk }]}>{deal.personPhone}</Text>
                            ) : null}
                        </View>
                        {deal.status === 'closed' ? (
                            <Animated.View
                                style={{
                                    opacity: sealOpacity,
                                    transform: [{ scale: sealScale }],
                                }}
                            >
                                <DealSeal width={64} height={64} />
                            </Animated.View>
                        ) : null}
                    </View>

                    <StatusBadge status={deal.status} isOverdue={isOverdue} />

                    <View style={eStyles.field}>
                        <Text style={[tStyles.fieldLabel, { color: c.subInk }]}>Terms</Text>
                        <Text style={[tStyles.fieldValue, { color: c.ink }]}>{deal.condition}</Text>
                    </View>

                    <View style={eStyles.field}>
                        <Text style={[tStyles.fieldLabel, { color: c.subInk }]}>Deadline</Text>
                        <Text style={[tStyles.accentValue, { color: isOverdue ? c.danger : c.accent }]}>
                            {formattedDeadline}
                        </Text>
                    </View>
                </SurfaceCard>

                {deal.photoUri ? (
                    <SurfaceCard style={eStyles.photoCard}>
                        <Text style={[tStyles.fieldLabel, { color: c.subInk }]}>Photo Proof</Text>
                        <Image
                            source={{
                                uri: deal.photoUri.startsWith('file://')
                                    ? deal.photoUri
                                    : `file://${deal.photoUri}`,
                            }}
                            style={[eStyles.photo, { backgroundColor: c.mutedBg }]}
                            resizeMode="cover"
                        />
                    </SurfaceCard>
                ) : null}

                <View style={eStyles.actions}>
                    <ReButton
                        label="Remind"
                        variant={isOverdue ? 'primary' : 'secondary'}
                        onPress={handleRemind}
                    />
                    <ReButton
                        label="Extend Deadline"
                        variant="secondary"
                        onPress={handleOpenDatePicker}
                    />
                    <ReButton
                        label={deal.status === 'active' ? 'Mark as Completed' : 'Reopen Deal'}
                        variant={deal.status === 'active' ? 'success' : 'secondary'}
                        onPress={handleToggleStatus}
                    />
                    <ReButton
                        label="Delete Deal"
                        variant="danger"
                        onPress={handleDelete}
                    />
                </View>
            </ScrollView>

            {Platform.OS === 'android' && androidPickerMode !== null && (
                <DateTimePicker
                    value={tempDeadline}
                    mode={androidPickerMode}
                    is24Hour
                    display="default"
                    onChange={handleAndroidPickerChange}
                />
            )}

            {Platform.OS === 'ios' && (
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
                                    }}
                                    style={eStyles.modalBtn}
                                />
                            </View>
                        </SurfaceCard>
                    </View>
                </Modal>
            )}
        </View>
    );
});

const eStyles = EStyleSheet.create({
    gradient: {
        flex: 1,
    },
    centeredFallback: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24rem',
        gap: '14rem',
    },
    content: {
        padding: '16rem',
        paddingBottom: '36rem',
        gap: '14rem',
    },
    heroCard: {
        gap: '14rem',
    },
    heroTop: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12rem',
    },
    heroTitles: {
        flex: 1,
        gap: '2rem',
    },
    field: {
        gap: '4rem',
    },
    photoCard: {
        gap: '10rem',
    },
    photo: {
        width: '100%',
        height: '220rem',
        borderRadius: '12rem',
        backgroundColor: colors.mutedBg,
    },
    actions: {
        gap: '10rem',
        marginTop: '4rem',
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
    missingTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.ink,
    },
    phone: {
        fontSize: 14,
        color: colors.subInk,
    },
    fieldLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: colors.subInk,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
    },
    fieldValue: {
        fontSize: 16,
        fontWeight: '500',
        color: colors.ink,
        lineHeight: 22,
    },
    accentValue: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.accent,
    },
});