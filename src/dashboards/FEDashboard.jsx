import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Users, FileText, TrendingUp, AlertCircle } from 'lucide-react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 32,
  },
  header: {
    marginBottom: 40,
  },
  headerTitle: {
    fontSize: 36,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 40,
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 24,
    marginBottom: 16,
  },
  statContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  statInfo: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#0f172a',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBlue: {
    backgroundColor: '#3b82f6',
  },
  iconGreen: {
    backgroundColor: '#10b981',
  },
  iconPurple: {
    backgroundColor: '#a855f7',
  },
  iconOrange: {
    backgroundColor: '#f97316',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 6,
    marginBottom: 32,
    alignSelf: 'flex-start',
  },
  tabBtn: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  tabBtnActive: {
    backgroundColor: '#2563eb',
  },
  tabBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  tabBtnTextActive: {
    color: '#ffffff',
  },
  contentGrid: {
    gap: 24,
  },
  card: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 24,
    marginBottom: 24,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 16,
  },
  table: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  tableHeaderCell: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  tableCell: {
    flex: 1,
    fontSize: 14,
    color: '#334155',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  statusPending: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statusTextActive: {
    color: '#059669',
  },
  statusTextPending: {
    color: '#d97706',
  },
});

const StatCard = ({ label, value, icon: Icon, color }) => {
  const iconClass = `icon${color.charAt(0).toUpperCase() + color.slice(1)}`;
  return (
    <View style={styles.statCard}>
      <View style={styles.statContent}>
        <View style={styles.statInfo}>
          <Text style={styles.statLabel}>{label}</Text>
          <Text style={styles.statValue}>{value}</Text>
        </View>
        <View style={[styles.statIcon, styles[iconClass]]}>
          <Icon size={24} color="#ffffff" />
        </View>
      </View>
    </View>
  );
};

const StatusBadge = ({ status }) => {
  let badgeClass = styles.statusActive;
  let textClass = styles.statusTextActive;
  let text = 'Active';

  if (status === 'pending') {
    badgeClass = styles.statusPending;
    textClass = styles.statusTextPending;
    text = 'Pending';
  }

  return (
    <View style={[styles.statusBadge, badgeClass]}>
      <Text style={[styles.statusText, textClass]}>{text}</Text>
    </View>
  );
};

export default function FEDashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  const myVisits = [
    { id: 'VIS001', allocation: 'ALL001', location: 'North Area', status: 'completed', date: '2024-01-10' },
    { id: 'VIS002', allocation: 'ALL002', location: 'South Area', status: 'pending', date: '2024-01-09' },
    { id: 'VIS003', allocation: 'ALL001', location: 'Central Area', status: 'completed', date: '2024-01-08' },
  ];

  const assignments = [
    { id: 'ALL001', amount: 'â‚¹50,000', location: 'North Area', status: 'active', date: '2024-01-10' },
    { id: 'ALL002', amount: 'â‚¹75,000', location: 'South Area', status: 'active', date: '2024-01-09' },
    { id: 'ALL003', amount: 'â‚¹60,000', location: 'Central Area', status: 'pending', date: '2024-01-08' },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Your Daily Dashboard</Text>
          <Text style={styles.headerSubtitle}>Track your assignments and field visits</Text>
        </View>

        <View style={styles.statsGrid}>
          <StatCard label="Assigned Cases" value="8" icon={FileText} color="blue" />
          <StatCard label="Completed Visits" value="5" icon={Users} color="green" />
          <StatCard label="Pending Tasks" value="3" icon={AlertCircle} color="orange" />
          <StatCard label="Success Rate" value="87%" icon={TrendingUp} color="purple" />
        </View>

        <View style={styles.tabs}>
          {['overview', 'visits', 'assignments'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabBtnText, activeTab === tab && styles.tabBtnTextActive]}>
                {tab === 'overview' ? 'Overview' : tab === 'visits' ? 'My Visits' : 'Assignments'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.contentGrid}>
          {activeTab === 'overview' && (
            <>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Recent Visits</Text>
                <View style={styles.table}>
                  <View style={styles.tableHeader}>
                    <Text style={styles.tableHeaderCell}>ID</Text>
                    <Text style={styles.tableHeaderCell}>Location</Text>
                    <Text style={styles.tableHeaderCell}>Status</Text>
                    <Text style={styles.tableHeaderCell}>Date</Text>
                  </View>
                  {myVisits.slice(0, 3).map((item) => (
                    <View key={item.id} style={styles.tableRow}>
                      <Text style={styles.tableCell}>{item.id}</Text>
                      <Text style={styles.tableCell}>{item.location}</Text>
                      <StatusBadge status={item.status} />
                      <Text style={styles.tableCell}>{item.date}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.card}>
                <Text style={styles.cardTitle}>Active Assignments</Text>
                <View style={styles.table}>
                  <View style={styles.tableHeader}>
                    <Text style={styles.tableHeaderCell}>ID</Text>
                    <Text style={styles.tableHeaderCell}>Amount</Text>
                    <Text style={styles.tableHeaderCell}>Location</Text>
                    <Text style={styles.tableHeaderCell}>Status</Text>
                  </View>
                  {assignments.slice(0, 3).map((item) => (
                    <View key={item.id} style={styles.tableRow}>
                      <Text style={styles.tableCell}>{item.id}</Text>
                      <Text style={styles.tableCell}>{item.amount}</Text>
                      <Text style={styles.tableCell}>{item.location}</Text>
                      <StatusBadge status={item.status} />
                    </View>
                  ))}
                </View>
              </View>
            </>
          )}

          {activeTab === 'visits' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>All My Visits</Text>
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={styles.tableHeaderCell}>ID</Text>
                  <Text style={styles.tableHeaderCell}>Allocation</Text>
                  <Text style={styles.tableHeaderCell}>Location</Text>
                  <Text style={styles.tableHeaderCell}>Status</Text>
                  <Text style={styles.tableHeaderCell}>Date</Text>
                </View>
                {myVisits.map((item) => (
                  <View key={item.id} style={styles.tableRow}>
                    <Text style={styles.tableCell}>{item.id}</Text>
                    <Text style={styles.tableCell}>{item.allocation}</Text>
                    <Text style={styles.tableCell}>{item.location}</Text>
                    <StatusBadge status={item.status} />
                    <Text style={styles.tableCell}>{item.date}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {activeTab === 'assignments' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>My Assignments</Text>
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={styles.tableHeaderCell}>ID</Text>
                  <Text style={styles.tableHeaderCell}>Amount</Text>
                  <Text style={styles.tableHeaderCell}>Location</Text>
                  <Text style={styles.tableHeaderCell}>Status</Text>
                  <Text style={styles.tableHeaderCell}>Date</Text>
                </View>
                {assignments.map((item) => (
                  <View key={item.id} style={styles.tableRow}>
                    <Text style={styles.tableCell}>{item.id}</Text>
                    <Text style={styles.tableCell}>{item.amount}</Text>
                    <Text style={styles.tableCell}>{item.location}</Text>
                    <StatusBadge status={item.status} />
                    <Text style={styles.tableCell}>{item.date}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}