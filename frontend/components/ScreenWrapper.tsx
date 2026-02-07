import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '../constants/Colors';
import { useUserStore } from '../store/userStore';

interface ScreenWrapperProps {
    children: React.ReactNode;
    style?: any;
    hasBlur?: boolean;
}

export const ScreenWrapper = ({ children, style, hasBlur = false }: ScreenWrapperProps) => {
    const { themeMode } = useUserStore();
    
    return (
        <View style={[styles.container, style, { backgroundColor: Colors[themeMode].background }]}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    }
});
