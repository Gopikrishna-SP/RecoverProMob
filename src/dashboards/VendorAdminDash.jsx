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
  statusRejected: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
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
  statusTextRejected: {
    color: '#dc2626',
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
  } else if (status === 'rejected') {
    badgeClass = styles.statusRejected;
    textClass = styles.statusTextRejected;
    text = 'Rejected';
  } else if (status === 'completed') {
    badgeClass = styles.statusActive;
    textClass = styles.statusTextActive;
    text = 'Completed';
  }

  return (
    <View style={[styles.statusBadge, badgeClass]}>
      <Text style={[styles.statusText, textClass]}>{text}</Text>
    </View>
  );
};

export default function VendorAdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  const fieldOfficers = [
    { id: 'FO001', name: 'Officer A', region: 'North', cases: '12', status: 'active' },
    { id: 'FO002', name: 'Officer B', region: 'South', cases: '8', status: 'active' },
    { id: 'FO003', name: 'Officer C', region: 'East', cases: '15', status: 'active' },
  ];

  const performance = [
    { id: 'PER001', officer: 'Officer A', collected: 'â‚¹45,000', target: 'â‚¹50,000', percentage: '90%' },
    { id: 'PER002', officer: 'Officer B', collected: 'â‚¹38,000', target: 'â‚¹40,000', percentage: '95%' },
    { id: 'PER003', officer: 'Officer C', collected: 'â‚¹52,000', target: 'â‚¹50,000', percentage: '104%' },
  ];

  const visits = [
    { id: 'VIS001', officer: 'Officer A', location: 'North Area', status: 'completed', date: '2024-01-10' },
    { id: 'VIS002', officer: 'Officer B', location: 'South Area', status: 'pending', date: '2024-01-09' },
    { id: 'VIS003', officer: 'Officer C', location: 'East Area', status: 'completed', date: '2024-01-08' },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Vendor Operations</Text>
          <Text style={styles.headerSubtitle}>Field officers, performance metrics, and activity tracking</Text>
        </View>

        <View style={styles.statsGrid}>
          <StatCard label="Field Officers" value="18" icon={Users} color="blue" />
          <StatCard label="Active Cases" value="35" icon={FileText} color="green" />
          <StatCard label="Avg Performance" value="92%" icon={TrendingUp} color="purple" />
          <StatCard label="Pending Visits" value="9" icon={AlertCircle} color="orange" />
        </View>

        <View style={styles.tabs}>
          {['overview', 'officers', 'performance', 'visits'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabBtnText, activeTab === tab && styles.tabBtnTextActive]}>
                {tab === 'overview' ? 'Overview' : tab === 'officers' ? 'Officers' : tab === 'performance' ? 'Performance' : 'Visits'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.contentGrid}>
          {activeTab === 'overview' && (
            <>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Field Officers</Text>
                <View style={styles.table}>
                  <View style={styles.tableHeader}>
                    <Text style={styles.tableHeaderCell}>Name</Text>
                    <Text style={styles.tableHeaderCell}>Region</Text>
                    <Text style={styles.tableHeaderCell}>Cases</Text>
                    <Text style={styles.tableHeaderCell}>Status</Text>
                  </View>
                  {fieldOfficers.slice(0, 3).map((item) => (
                    <View key={item.id} style={styles.tableRow}>
                      <Text style={styles.tableCell}>{item.name}</Text>
                      <Text style={styles.tableCell}>{item.region}</Text>
                      <Text style={styles.tableCell}>{item.cases}</Text>
                      <StatusBadge status={item.status} />
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.card}>
                <Text style={styles.cardTitle}>Top Performance</Text>
                <View style={styles.table}>
                  <View style={styles.tableHeader}>
                    <Text style={styles.tableHeaderCell}>Officer</Text>
                    <Text style={styles.tableHeaderCell}>Collected</Text>
                    <Text style={styles.tableHeaderCell}>Target</Text>
                    <Text style={styles.tableHeaderCell}>%</Text>
                  </View>
                  {performance.slice(0, 3).map((item) => (
                    <View key={item.id} style={styles.tableRow}>
                      <Text style={styles.tableCell}>{item.officer}</Text>
                      <Text style={styles.tableCell}>{item.collected}</Text>
                      <Text style={styles.tableCell}>{item.target}</Text>
                      <Text style={styles.tableCell}>{item.percentage}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </>
          )}

          {activeTab === 'officers' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>All Field Officers</Text>
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={styles.tableHeaderCell}>ID</Text>
                  <Text style={styles.tableHeaderCell}>Name</Text>
                  <Text style={styles.tableHeaderCell}>Region</Text>
                  <Text style={styles.tableHeaderCell}>Cases</Text>
                  <Text style={styles.tableHeaderCell}>Status</Text>
                </View>
                {fieldOfficers.map((item) => (
                  <View key={item.id} style={styles.tableRow}>
                    <Text style={styles.tableCell}>{item.id}</Text>
                    <Text style={styles.tableCell}>{item.name}</Text>
                    <Text style={styles.tableCell}>{item.region}</Text>
                    <Text style={styles.tableCell}>{item.cases}</Text>
                    <StatusBadge status={item.status} />
                  </View>
                ))}
              </View>
            </View>
          )}

          {activeTab === 'performance' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Performance Metrics</Text>
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={styles.tableHeaderCell}>Officer</Text>
                  <Text style={styles.tableHeaderCell}>Collected</Text>
                  <Text style={styles.tableHeaderCell}>Target</Text>
                  <Text style={styles.tableHeaderCell}>Achievement</Text>
                </View>
                {performance.map((item) => (
                  <View key={item.id} style={styles.tableRow}>
                    <Text style={styles.tableCell}>{item.officer}</Text>
                    <Text style={styles.tableCell}>{item.collected}</Text>
                    <Text style={styles.tableCell}>{item.target}</Text>
                    <Text style={styles.tableCell}>{item.percentage}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {activeTab === 'visits' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Visit Activity</Text>
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={styles.tableHeaderCell}>ID</Text>
                  <Text style={styles.tableHeaderCell}>Officer</Text>
                  <Text style={styles.tableHeaderCell}>Location</Text>
                  <Text style={styles.tableHeaderCell}>Status</Text>
                  <Text style={styles.tableHeaderCell}>Date</Text>
                </View>
                {visits.map((item) => (
                  <View key={item.id} style={styles.tableRow}>
                    <Text style={styles.tableCell}>{item.id}</Text>
                    <Text style={styles.tableCell}>{item.officer}</Text>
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