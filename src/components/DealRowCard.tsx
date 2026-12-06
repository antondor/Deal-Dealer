import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { observer } from 'mobx-react-lite';
import EStyleSheet from 'react-native-extended-stylesheet';
import { Deal } from '../types/deal';
import { colors } from '../theme/styles';
import { dealsStore } from '../store/DealsStore';
import { themeStore } from '../store/ThemeStore';
import { StatusBadge, SurfaceCard } from './UiPrimitives';

interface DealRowCardProps {
    deal: Deal;
    onPress: () => void;
    onMorePress: () => void;
}

export const DealRowCard = observer(function DealRowCard({
    deal,
    onPress,
    onMorePress,
}: DealRowCardProps): React.JSX.Element {
    const c = themeStore.colors;
    const deadlineMs = new Date(deal.deadline).getTime();
    const nowMs = dealsStore.nowMs;
    const isOverdue = deal.status === 'active' && deadlineMs < nowMs;
    const diffDays = Math.floor(Math.abs(deadlineMs - nowMs) / (1000 * 60 * 60 * 24));

    const formattedDeadline = new Date(deal.deadline).toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });

    const deadlineLabel = isOverdue
        ? diffDays === 0
            ? 'Overdue today'
            : `Overdue by ${diffDays}d`
        : deal.status === 'active'
            ? diffDays === 0
                ? 'Due today'
                : `${diffDays}d left`
            : formattedDeadline;

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
            <SurfaceCard
                style={{
                    ...eStyles.container,
                    ...(isOverdue ? { borderColor: c.danger, borderWidth: 1.5 } : {}),
                }}
            >
                <View style={eStyles.row}>
                    {deal.photoUri ? (
                        <Image
                            source={{
                                uri: deal.photoUri.startsWith('file://')
                                    ? deal.photoUri
                                    : `file://${deal.photoUri}`,
                            }}
                            style={[eStyles.thumb, { backgroundColor: c.mutedBg }]}
                        />
                    ) : (
                        <View style={[eStyles.placeholderThumb, { backgroundColor: c.accentSoft }]}>
                            <Text style={[tStyles.placeholderInitial, { color: c.accent }]}>
                                {deal.personName.charAt(0).toUpperCase()}
                            </Text>
                        </View>
                    )}

                    <View style={eStyles.content}>
                        <View style={eStyles.topLine}>
                            <Text style={[tStyles.person, { color: c.ink }]} numberOfLines={1}>
                                {deal.personName}
                            </Text>
                            <StatusBadge status={deal.status} isOverdue={isOverdue} />
                        </View>

                        <Text style={[tStyles.condition, { color: c.subInk }]} numberOfLines={2}>
                            {deal.condition}
                        </Text>

                        <View style={eStyles.bottomLine}>
                            <Text
                                style={[
                                    tStyles.deadline,
                                    { color: isOverdue ? c.danger : c.subInk },
                                ]}
                            >
                                {deadlineLabel}
                            </Text>
                            <TouchableOpacity
                                onPress={onMorePress}
                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            >
                                <Text style={[tStyles.moreText, { color: c.accent }]}>Actions</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </SurfaceCard>
        </TouchableOpacity>
    );
});

const eStyles = EStyleSheet.create({
    container: {
        marginBottom: '10rem',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: '12rem',
    },
    thumb: {
        width: '56rem',
        height: '56rem',
        borderRadius: '12rem',
        backgroundColor: colors.mutedBg,
    },
    placeholderThumb: {
        width: '56rem',
        height: '56rem',
        borderRadius: '12rem',
        backgroundColor: colors.accentSoft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        flex: 1,
        gap: '4rem',
    },
    topLine: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8rem',
    },
    bottomLine: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: '2rem',
    },
});

const tStyles = StyleSheet.create({
    placeholderInitial: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.accent,
    },
    person: {
        flex: 1,
        fontSize: 16,
        fontWeight: '700',
        color: colors.ink,
    },
    condition: {
        fontSize: 14,
        color: colors.subInk,
    },
    deadline: {
        fontSize: 12,
        fontWeight: '500',
        color: colors.subInk,
    },
    moreText: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.accent,
    },
});