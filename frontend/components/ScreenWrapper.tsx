import React from 'react';
import { View, StyleSheet, Dimensions, Platform, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useUserStore } from '../store/userStore';
import { Image } from 'expo-image';

const { width, height } = Dimensions.get('window');

const BG_IMAGES = {
    calm: 'https://images.unsplash.com/photo-1518134346981-35688d070b42?q=80&w=1287&auto=format&fit=crop', 
    energy: 'https://images.unsplash.com/photo-1502014822147-1aed80619582?q=80&w=1287&auto=format&fit=crop',
    love: 'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?q=80&w=1286&auto=format&fit=crop',
    focus: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1472&auto=format&fit=crop',
    sadness: 'https://images.unsplash.com/photo-1516575334481-f85287c2c81d?q=80&w=1320&auto=format&fit=crop',
    default: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=1470&auto=format&fit=crop'
};

interface ScreenWrapperProps {
    children: React.ReactNode;
    style?: any;
    hasBlur?: boolean;
}

export const ScreenWrapper = ({ children, style, hasBlur = false }: ScreenWrapperProps) => {
    const { currentEmotion, themeMode } = useUserStore();
    
    // Select image safely
    const bgImage = currentEmotion && BG_IMAGES[currentEmotion] ? BG_IMAGES[currentEmotion] : BG_IMAGES.default;

    return (
        <View style={[styles.container, style]}>
            <StatusBar barStyle="light-content" />
            
            {/* 1. Background Image */}
            <Image
                source={{ uri: bgImage }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                transition={1000}
            />

            {/* 2. Gradient Overlay (Legibility) */}
            <LinearGradient
                colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.85)']}
                style={StyleSheet.absoluteFill}
            />

            {/* 3. Optional Glass Effect */}
            {hasBlur && Platform.OS === 'ios' && (
                <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
            )}

            {/* 4. Content */}
            <View style={[styles.content, style]}>
                {children}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0F172A', // Fallback
    },
    content: {
        flex: 1,
    }
});
