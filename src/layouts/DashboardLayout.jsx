import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import Logo from './Logo';
import Profile from './Profile';
import BottomNav from './BottomNav';
import DashboardRouter from './DashboardRouter';

export default function DashboardLayout() {
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.topBar}>
                <Logo size={32} showText={false} />
                <Profile />
            </View>

            <View style={styles.contentArea}>
                <DashboardRouter />
            </View>

            <BottomNav />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
        paddingVertical: 12,
        paddingTop: 10,

    },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
        zIndex: 50,
        gap: 12,
    },
    contentArea: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
});