import React from 'react';
import { Text, TextStyle } from 'react-native';
import RawMaskedView from '@react-native-masked-view/masked-view';
import LinearGradient from 'react-native-linear-gradient';

const MaskedView = RawMaskedView as unknown as React.ComponentType<{
    maskElement: React.ReactElement;
    children: React.ReactNode;
}>;

interface GradientTitleProps {
    text: string;
    style?: TextStyle;
    className?: string;
}

export function GradientTitle({
    text,
    style,
    className = '',
}: GradientTitleProps): React.JSX.Element {
    return (
        <MaskedView
            maskElement={
                <Text
                    style={style}
                    className={`text-2xl font-bold tracking-tight ${className}`}
                >
                    {text}
                </Text>
            }
        >
            <LinearGradient
                colors={['#4F46E5', '#0D9488', '#D97706']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
            >
                <Text
                    style={[style, { opacity: 0 }]}
                    className={`text-2xl font-bold tracking-tight ${className}`}
                >
                    {text}
                </Text>
            </LinearGradient>
        </MaskedView>
    );
}