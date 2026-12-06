import React, { useEffect, useState, useMemo } from 'react';
import {
    Modal,
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import EStyleSheet from 'react-native-extended-stylesheet';
import Contacts, { Contact } from 'react-native-contacts';
import { colors } from '../theme/styles';
import { themeStore } from '../store/ThemeStore';
import { ReButton } from './UiPrimitives';

export interface SelectedContact {
    name: string;
    phone?: string;
}

interface ContactPickerModalProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (contact: SelectedContact) => void;
}

function getDisplayName(contact: Contact): string {
    const full = [contact.givenName, contact.familyName]
        .filter(Boolean)
        .join(' ')
        .trim();
    return full || contact.displayName || 'Unnamed Contact';
}

export const ContactPickerModal = observer(function ContactPickerModal({
    visible,
    onClose,
    onSelect,
}: ContactPickerModalProps): React.JSX.Element {
    const c = themeStore.colors;
    const insets = useSafeAreaInsets();
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!visible) {
            return;
        }

        let active = true;
        setLoading(true);
        Contacts.getAll()
            .then(list => {
                if (active) {
                    setContacts(list);
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [visible]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) {
            return contacts;
        }
        return contacts.filter(contact => {
            const name = getDisplayName(contact).toLowerCase();
            const phone = contact.phoneNumbers[0]?.number?.toLowerCase() ?? '';
            return name.includes(q) || phone.includes(q);
        });
    }, [contacts, query]);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="fullScreen"
            onRequestClose={onClose}
        >
            <View
                style={[
                    eStyles.root,
                    {
                        backgroundColor: c.appBg,
                        paddingTop: insets.top + 12,
                        paddingBottom: insets.bottom,
                    },
                ]}
            >
                <View style={eStyles.header}>
                    <Text style={[tStyles.title, { color: c.ink }]}>Select Contact</Text>
                    <ReButton label="Close" variant="secondary" size="sm" onPress={onClose} />
                </View>

                <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder="Search by name or phone..."
                    placeholderTextColor={c.subInk}
                    style={[
                        eStyles.searchInput,
                        tStyles.inputText,
                        { backgroundColor: c.cardBg, borderColor: c.border, color: c.ink },
                    ]}
                />

                {loading ? (
                    <View style={eStyles.center}>
                        <ActivityIndicator size="large" color={c.accent} />
                    </View>
                ) : (
                    <FlatList
                        data={filtered}
                        keyExtractor={item => item.recordID}
                        contentContainerStyle={eStyles.list}
                        renderItem={({ item }) => {
                            const name = getDisplayName(item);
                            const phone = item.phoneNumbers[0]?.number;
                            return (
                                <TouchableOpacity
                                    style={[
                                        eStyles.row,
                                        { backgroundColor: c.cardBg, borderColor: c.border },
                                    ]}
                                    onPress={() => {
                                        onSelect({ name, phone });
                                        onClose();
                                    }}
                                >
                                    <Text style={[tStyles.name, { color: c.ink }]}>{name}</Text>
                                    {phone ? (
                                        <Text style={[tStyles.phone, { color: c.subInk }]}>{phone}</Text>
                                    ) : null}
                                </TouchableOpacity>
                            );
                        }}
                        ListEmptyComponent={
                            <View style={eStyles.center}>
                                <Text style={[tStyles.empty, { color: c.subInk }]}>
                                    No contacts found
                                </Text>
                            </View>
                        }
                    />
                )}
            </View>
        </Modal>
    );
});

const eStyles = EStyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: colors.appBg,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: '16rem',
        marginBottom: '12rem',
    },
    searchInput: {
        marginHorizontal: '16rem',
        marginBottom: '12rem',
        backgroundColor: colors.cardBg,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: '12rem',
        paddingHorizontal: '14rem',
        paddingVertical: '10rem',
    },
    list: {
        paddingHorizontal: '16rem',
        paddingBottom: '24rem',
    },
    row: {
        backgroundColor: colors.cardBg,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: '12rem',
        padding: '12rem',
        marginBottom: '8rem',
    },
    center: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: '32rem',
    },
});

const tStyles = StyleSheet.create({
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.ink,
    },
    inputText: {
        fontSize: 15,
        color: colors.ink,
    },
    name: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.ink,
    },
    phone: {
        fontSize: 13,
        color: colors.subInk,
        marginTop: 2,
    },
    empty: {
        fontSize: 14,
        color: colors.subInk,
    },
});