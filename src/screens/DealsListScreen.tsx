import React, { useState } from 'react';
import {
    View,
    Text,
    SectionList,
    StyleSheet,
    Animated,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import EStyleSheet from 'react-native-extended-stylesheet';
import { RootStackParamList } from '../types/navigation';
import { Deal, DealSection } from '../types/deal';
import { dealsStore } from '../store/DealsStore';
import { themeStore } from '../store/ThemeStore';
import { DealRowCard } from '../components/DealRowCard';
import { DealActionSheet } from '../components/DealActionSheet';
import { ReButton } from '../components/UiPrimitives';
import DealSeal from '../../assets/icons/deal-seal.svg';

type Props = NativeStackScreenProps<RootStackParamList, 'DealsList'>;

export const DealsListScreen = observer(function DealsListScreen({
    navigation,
}: Props): React.JSX.Element {
    const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
    const c = themeStore.colors;

    const handleToggleStatus = (deal: Deal): void => {
        const nextStatus = deal.status === 'active' ? 'closed' : 'active';
        dealsStore.setDealStatus(deal.id, nextStatus);
    };

    const handleDelete = (deal: Deal): void => {
        dealsStore.deleteDeal(deal.id);
    };

    const renderSectionHeader = ({ section }: { section: DealSection }): React.JSX.Element => (
        <Text style={[eStyles.sectionHeader, tStyles.sectionHeader, { color: c.subInk }]}>
            {section.title}
        </Text>
    );

    const renderItem = ({ item }: { item: Deal }): React.JSX.Element => (
        <DealRowCard
            deal={item}
            onPress={() => navigation.navigate('DealCard', { dealId: item.id })}
            onMorePress={() => setSelectedDeal(item)}
        />
    );

    console.log('sections:', dealsStore.sections);

    return (
        <View style={[eStyles.screen, { backgroundColor: c.appBg }]}>
            {dealsStore.sections.length > 0 && (
                <View style={eStyles.header}>
                    <ReButton
                        label="+ New Deal"
                        size="sm"
                        onPress={() => navigation.navigate('CreateDeal')}
                    />
                </View>
            )}

            <SectionList<Deal, DealSection>
                sections={dealsStore.sections}
                keyExtractor={item => item.id}
                renderItem={renderItem}
                renderSectionHeader={renderSectionHeader}
                contentContainerStyle={eStyles.listContent}
                stickySectionHeadersEnabled={false}
                ListEmptyComponent={
                    <View style={eStyles.emptyBox}>
                        <DealSeal width={64} height={64} />
                        <Text style={[eStyles.emptyTitle, tStyles.emptyTitle, { color: c.ink }]}>
                            No deals yet
                        </Text>
                        <Text style={[eStyles.emptySubtitle, tStyles.emptySubtitle, { color: c.subInk }]}>
                            Create your first deal with a person
                        </Text>
                        <ReButton
                            style={tStyles.button}
                            label="+ New Deal"
                            size="md"
                            onPress={() => navigation.navigate('CreateDeal')}
                        />
                    </View>
                }
            />

            <DealActionSheet
                deal={selectedDeal}
                onClose={() => setSelectedDeal(null)}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDelete}
            />
        </View>
    );
});

const eStyles = EStyleSheet.create({
    screen: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: '16rem',
        paddingTop: '12rem',
        paddingBottom: '8rem',
    },
    newBtn: {
        paddingVertical: '9rem',
        paddingHorizontal: '14rem',
    },
    listContent: {
        paddingHorizontal: '16rem',
        paddingBottom: '28rem',
    },
    sectionHeader: {
        marginTop: '16rem',
        marginBottom: '8rem',
    },
    emptyBox: {
        marginTop: '50%',
        alignItems: 'center',
        paddingHorizontal: '24rem',
        gap: '6rem',
    },
    emptyTitle: {},
    emptySubtitle: {
        textAlign: 'center',
    },
});

const tStyles = StyleSheet.create({
    sectionHeader: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 0.7,
    },
    emptyTitle: {
        fontSize: 17,
        fontWeight: '700',
    },
    emptySubtitle: {
        fontSize: 14,
    },
    button: {
        marginTop: 8,
    }
});