import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Dimensions, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Colors } from '../constants/Colors';
import { useUserStore } from '../store/userStore';
import { Image } from 'expo-image';

const { width, height } = Dimensions.get('window');

// Background images mapping based on mood or time
const BG_IMAGES = {
    calm: 'https://images.unsplash.com/photo-1518134346981-35688d070b42?q=80&w=1287&auto=format&fit=crop', // Nature/Calm
    energy: 'https://images.unsplash.com/photo-1502014822147-1aed80619582?q=80&w=1287&auto=format&fit=crop', // Bright/Energy
    love: 'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?q=80&w=1286&auto=format&fit=crop', // Warm/Love
    focus: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1472&auto=format&fit=crop', // Tech/Focus
    sadness: 'https://images.unsplash.com/photo-1516575334481-f85287c2c81d?q=80&w=1320&auto=format&fit=crop', // Rain/Mood
    default: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=1470&auto=format&fit=crop' // Modern/Abstract
};

interface ScreenWrapperProps {
    children: React.ReactNode;
    style?: any;
    hasBlur?: boolean;
}

export const ScreenWrapper = ({ children, style, hasBlur = false }: ScreenWrapperProps) => {
    const { currentEmotion, themeMode } = useUserStore();
    
    // Select image
    const bgImage = currentEmotion && BG_IMAGES[currentEmotion] ? BG_IMAGES[currentEmotion] : BG_IMAGES.default;

    return (
        <View style={[styles.container, style]}>
            {/* Background Layer */}
            <View style={StyleSheet.absoluteFill}>
                <Image
                    source={{ uri: bgImage }}
                    style={{ width, height, position: 'absolute' }}
                    contentFit="cover"
                    transition={1000}
                />
                {/* Overlay Gradient for readability */}
                <LinearGradient
                    colors={themeMode === 'dark' 
                        ? ['rgba(15, 23, 42, 0.7)', 'rgba(15, 23, 42, 0.95)'] 
                        : ['rgba(247, 249, 252, 0.7)', 'rgba(247, 249, 252, 0.95)']}
                    style={StyleSheet.absoluteFill}
                />
            </View>

            {/* Optional Blur for Glassmorphism */}
            {hasBlur && Platform.OS === 'ios' && (
                <BlurView intensity={20} style={StyleSheet.absoluteFill} tint={themeMode} />
            )}

            {/* Content */}
            <View style={{ flex: 1 }}>
                {children}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    }
});
