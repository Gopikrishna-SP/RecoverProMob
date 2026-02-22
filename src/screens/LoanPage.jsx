import * as DocumentPicker from 'expo-document-picker';
import * as ScreenOrientation from 'expo-screen-orientation';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { allocationService } from '../context/Api';

const TABLE_COLUMNS = [
  { key: 'col_0', label: 'SEGMENT' },
  { key: 'col_1', label: 'PRODUCT' },
  { key: 'col_2', label: 'ZONE' },
  { key: 'col_3', label: 'STATE' },
  { key: 'col_4', label: 'BRANCH' },
  { key: 'col_5', label: 'LOCATION' },
  { key: 'col_6', label: 'LOANNUMBER' },
  { key: 'col_7', label: 'CUSTOMER NAME' },
  { key: 'col_8', label: 'DISBURSED AMOUNT (IN CR)' },
  { key: 'col_9', label: 'DISBURSED DATE' },
  { key: 'col_10', label: 'POS (IN CR)' },
  { key: 'col_11', label: 'POS Amt' },
  { key: 'col_12', label: 'EMI' },
  { key: 'col_13', label: 'EMI START DATE' },
  { key: 'col_14', label: 'EMI END DATE' },
  { key: 'col_15', label: 'BKT TAG' },
  { key: 'col_16', label: 'OPENING BKT' },
  { key: 'col_17', label: 'ASHV DA/PTC' },
  { key: 'col_18', label: 'SECURITIZATION' },
  { key: 'col_19', label: 'SE/INSE' },
  { key: 'col_20', label: 'AGENCY CODE' },
  { key: 'col_21', label: 'AGENCY' },
  { key: 'col_22', label: 'MANAGER EMP ID' },
  { key: 'col_23', label: 'MANAGER' },
  { key: 'col_24', label: 'ZM EMP ID' },
  { key: 'col_25', label: 'ZONAL MANAGER' },
  { key: 'col_26', label: 'Main_Applicant_Mobile_No' },
  { key: 'col_27', label: 'Main_applicant_Name' },
  { key: 'col_28', label: 'Co_Applicant1_Name' },
  { key: 'col_29', label: 'Co_Applicant1_Mobile_No' },
  { key: 'col_30', label: 'Relation_with_Main_Applicant' },
  { key: 'col_31', label: 'address_priority_1' },
  { key: 'col_32', label: 'address_priority_2' },
  { key: 'col_33', label: 'address_priority_3' },
  { key: 'col_34', label: 'address_priority_4' },
  { key: 'col_35', label: 'address_priority_5' },
  { key: 'col_36', label: 'address_priority_6' },
  { key: 'col_37', label: 'address_priority_7' },
  { key: 'col_38', label: 'address_priority_8' },
  { key: 'col_39', label: 'business_pin_code' },
  { key: 'col_40', label: 'residence_pin_code' },
  { key: 'col_41', label: 'main_pincode' },
  { key: 'col_42', label: 'pan_main_app' },
  { key: 'col_43', label: 'dob_main_app' },
  { key: 'col_44', label: 'pan_co_app' },
  { key: 'col_45', label: 'dob_co_app' },
  { key: 'col_46', label: 'address_1' },
  { key: 'col_47', label: 'address_2' },
  { key: 'col_48', label: 'address_3' },
  { key: 'col_49', label: 'address_4' },
  { key: 'col_50', label: 'address_5' },
  { key: 'col_51', label: 'address_6' },
  { key: 'col_52', label: 'address_7' },
  { key: 'col_53', label: 'address_8' },
  { key: 'col_54', label: 'address_9' },
  { key: 'col_55', label: 'address_10' },
  { key: 'col_56', label: 'phone_1' },
  { key: 'col_57', label: 'phone_2' },
  { key: 'col_58', label: 'phone_3' },
  { key: 'col_59', label: 'phone_4' },
  { key: 'col_60', label: 'phone_5' },
  { key: 'col_61', label: 'phone_6' },
  { key: 'col_62', label: 'phone_7' },
  { key: 'col_63', label: 'phone_8' },
  { key: 'col_64', label: 'phone_9' },
  { key: 'col_65', label: 'phone_10' },
  { key: 'col_66', label: 'MONTH - LAST NOTICE' },
  { key: 'col_67', label: 'LRN 1' },
  { key: 'col_68', label: 'LRN MONTH 2' },
  { key: 'col_69', label: 'LRN 2' },
  { key: 'col_70', label: 'LRN MONTH 3' },
  { key: 'col_71', label: 'LRN 3' },
  { key: 'col_72', label: 'REVISED STAGE IN ARBITRATION (20.11.2025)' },
  { key: 'col_73', label: 'ADVOCATE ON RECORD (20.11.2025)' },
  { key: 'col_74', label: 'ARBITRATION INVOKATION DATE 1 (20.11.2025)' },
  { key: 'col_75', label: 'ARBITRATION INVOKATION DATE 2 (20.11.2025)' },
  { key: 'col_76', label: 'TENTATIVE DATE TO ISSUE REFERENCE (20.11.2025)' },
  { key: 'col_77', label: 'LETTER TO ARBITRATOR (20.11.2025)' },
  { key: 'col_78', label: 'TENTATIVE DATE FOR FREEZING AND OTHER ORDERS (20.11.2025)' },
  { key: 'col_79', label: 'SEC 17 - ORDER DATE (20.11.2025)' },
  { key: 'col_80', label: 'RELIEF (20.11.2025)' },
  { key: 'col_81', label: 'NODH' },
  { key: 'col_82', label: 'MONTH OF NOTICE' },
  { key: 'col_83', label: 'NOTICE DATE' },
  { key: 'col_84', label: 'Date of Filling Confrmation' },
  { key: 'col_85', label: 'SEC 25- FILED/NOT FILED' },
  { key: 'col_86', label: 'SEC 25 - PROCESS STAGE' },
  { key: 'col_87', label: 'SEC 25 - LDOH' },
  { key: 'col_88', label: 'SEC 25 - NDOH' },
  { key: 'col_89', label: 'LISTING DATE (SEC 25)' },
  { key: 'col_90', label: 'DATE OF FILING (SEC 25)' },
  { key: 'col_91', label: 'COURT/FORUM (SEC 25)' },
  { key: 'col_92', label: 'Case Number' },
  { key: 'col_93', label: 'ADVOCATE NAME' },
  { key: 'col_94', label: 'ADVOCATE\'S CONTACT NUMBER' },
  { key: 'col_95', label: 'AUTHORIZED OFFICER' },
  { key: 'col_96', label: 'STAGE 1 - FOR VERIFICATION' },
  { key: 'col_97', label: 'STAGE 1 - HEARING ON' },
  { key: 'col_98', label: 'STAGE 2 - SUMMONS STAGE' },
  { key: 'col_99', label: 'STAGE 2 -SUMMONS ISSUED / COLLECTED/ DISPATCHED' },
  { key: 'col_100', label: 'STAGE 2 - SUMMONS COLLECTED/ NOT COLLECTED/ DISPATCHED/ NOT DISPATCHED' },
  { key: 'col_101', label: 'STAGE 3 - APPERANCE/ NON APPEARANCE' },
  { key: 'col_102', label: 'STAGE 3 - HEARING ON (SEC 25)' },
  { key: 'col_103', label: 'STAGE 4 - BAILABLE WARRANT ISSUED DATE' },
  { key: 'col_104', label: 'STAGE 4 -BAILABLE WARRANT ISSUED / COLLECTED/ DISPATCHED' },
  { key: 'col_105', label: 'STAGE 4 - BAILABLE WARRANT COLLECTED/ NOT COLLECTED/ DISPATCHED/ NOT DISPATCHED' },
  { key: 'col_106', label: 'STAGE 6 - NON BAILABLE WARRANT ISSUED / COLLECTED/ DISPATCHED' },
  { key: 'col_107', label: 'STAGE 6 - NON BAILABLE WARRANT COLLECTED/ NOT COLLECTED/ DISPATCHED/ NOT DISPATCHED' },
  { key: 'col_108', label: 'NON-BAILABLE WARRANT RE-ISSUED DATE' },
  { key: 'col_109', label: 'NON-BAILABLE WARRANT REISSUE COLLX DATE' },
  { key: 'col_110', label: '2ND NON-BAILABLE WARRANT RE-ISSUED DATE' },
  { key: 'col_111', label: '2ND NON-BAILABLE WARRANT REISSUE COLLX DATE' },
  { key: 'col_112', label: '3RD NON-BAILABLE WARRANT RE-ISSUED DATE' },
  { key: 'col_113', label: '3RD NON-BAILABLE WARRANT REISSUE COLLX DATE' },
  { key: 'col_114', label: '4RD NON-BAILABLE WARRANT RE-ISSUED DATE' },
  { key: 'col_115', label: '4RD NON-BAILABLE WARRANT REISSUE COLLX DATE' },
  { key: 'col_116', label: '5RD NON-BAILABLE WARRANT RE-ISSUED DATE' },
  { key: 'col_117', label: '5RD NON-BAILABLE WARRANT REISSUE COLLX DATE' },
  { key: 'col_118', label: 'SEC 138 - FILED/NOT FILED' },
  { key: 'col_119', label: 'SEC 138 - PROCESS STAGE' },
  { key: 'col_120', label: 'SEC 138 - LDOH' },
  { key: 'col_121', label: 'SEC 138 - NDOH' },
  { key: 'col_122', label: 'LISTING DATE (SEC 138)' },
  { key: 'col_123', label: 'DATE OF FILING (SEC 138)' },
  { key: 'col_124', label: 'COURT/FORUM (SEC 138)' },
  { key: 'col_125', label: 'LOCATION FILLING' },
  { key: 'col_126', label: 'CASE NUMBER (SEC 138)' },
  { key: 'col_127', label: 'SEC 420 - PROCESS STAGE' },
  { key: 'col_128', label: 'Case Withdrawal Date' },
  { key: 'col_129', label: 'SEC 420 - LDOH' },
  { key: 'col_130', label: 'SEC 420 - NDOH' },
  { key: 'col_131', label: 'LISTING DATE (SEC 420)' },
  { key: 'col_132', label: 'REMARKS' },
  { key: 'col_133', label: 'DATE OF FILING (SEC 420)' },
  { key: 'col_134', label: 'COURT/FORUM (SEC 420)' },
  { key: 'col_135', label: 'CASE NUMBER (SEC 420)' },
  { key: 'col_136', label: 'CLAIM AMOUNT' },
  { key: 'col_137', label: 'ADVOCATE NAME (SEC 420)' },
  { key: 'col_138', label: 'ADVOCATE\'S CONTACT NUMBER (SEC 420)' },
  { key: 'col_139', label: 'AUTHORIZED OFFICER (SEC 420)' },
  { key: 'col_140', label: 'STAGE 1 - FOR VERIFICATION (SEC 420)' },
  { key: 'col_141', label: 'STAGE 1 - HEARING ON (SEC 420)' },
  { key: 'col_142', label: 'STAGE 2 -SUMMONS ISSUED / COLLECTED/ DISPATCHED (SEC 420)' },
  { key: 'col_143', label: 'STAGE 2 - SUMMONS COLLECTED/ NOT COLLECTED/ DISPATCHED/ NOT DISPATCHED (SEC 420)' },
  { key: 'col_144', label: 'STAGE 3 - APPERANCE/ NON APPEARANCE (SEC 420)' },
  { key: 'col_145', label: 'STAGE 3 - HEARING ON (SEC 420)' },
  { key: 'col_146', label: 'STAGE 4 - BAILABLE WARRANT ISSUED DATE (SEC 420)' },
  { key: 'col_147', label: 'STAGE 4 -BAILABLE WARRANT ISSUED / COLLECTED/ DISPATCHED (SEC 420)' },
  { key: 'col_148', label: 'STAGE 4 - BAILABLE WARRANT COLLECTED/ NOT COLLECTED/ DISPATCHED/ NOT DISPATCHED (SEC 420)' },
  { key: 'col_149', label: 'STAGE 5 - NON BAILABLE WARRANT ISSUED DATE' },
  { key: 'col_150', label: 'BW RE ISSUED DATE' },
  { key: 'col_151', label: 'BW WARRANT POST DATE' },
  { key: 'col_152', label: 'BW RE ISSUED COLLECTION DATE' },
  { key: 'col_153', label: 'STAGE 5 - NON BAILABLE WARRANT ISSUED / COLLECTED/ DISPATCHED' },
  { key: 'col_154', label: 'STAGE 5 - NON BAILABLE WARRANT COLLECTED/ NOT COLLECTED/ DISPATCHED/ NOT DISPATCHED' },
  { key: 'col_155', label: 'STAGE 6 - NON BAILABLE WARRANT REISSUED DATE' },
  { key: 'col_156', label: 'STAGE 6 - NON BAILABLE WARRANT REISSUED / COLLECTED/ DISPATCHED' },
  { key: 'col_157', label: 'STAGE 7 - NON BAILABLE WARRANT REISSUED DATE' },
  { key: 'col_158', label: 'STAGE 7 - NON BAILABLE WARRANT REISSUED / COLLECTED/ DISPATCHED' },
  { key: 'col_159', label: 'STAGE 8 - NON BAILABLE WARRANT REISSUED DATE' },
  { key: 'col_160', label: 'STAGE 8 - NON BAILABLE WARRANT REISSUED / COLLECTED/ DISPATCHED' },
  { key: 'col_161', label: 'STAGE 5 - NON BAILABLE WARRANT RECOLLECTED/ NOT COLLECTED/ DISPATCHED/ NOT DISPATCHED' },
  { key: 'col_162', label: 'STAGE 5 - PROCLAMATION ISSUED DATE' },
  { key: 'col_163', label: 'STAGE 5 - PROCLAMATION ISSUED/ COLLECTED/ DISPATCHED' },
  { key: 'col_164', label: 'STAGE 5 - PROCLAMATION COLLECTED / NOT COLLECTED' },
  { key: 'col_165', label: 'STAGE 5- ATTACHMENT OF PROPERTY ISSUED DATE' },
  { key: 'col_166', label: 'STAGE 5- ATTACHMENT OF PROPERTY ISSUED/ COLLECTED' },
  { key: 'col_167', label: 'STAGE 5 - ATTACHMENT OF PROPERTY COLLECTED/ NOT COLLECTED' },
  { key: 'col_168', label: 'Account Holder 1' },
  { key: 'col_169', label: 'BANK NAME 1' },
  { key: 'col_170', label: 'ACCOUNT NUMBER 1' },
  { key: 'col_171', label: 'IFSC CODE 1' },
  { key: 'col_172', label: 'Account Holder 2' },
  { key: 'col_173', label: 'BANK NAME 2' },
  { key: 'col_174', label: 'ACCOUNT NUMBER 2' },
  { key: 'col_175', label: 'IFSC CODE 2' },
  { key: 'col_176', label: 'Account Holder 3' },
  { key: 'col_177', label: 'BANK NAME 3' },
  { key: 'col_178', label: 'ACCOUNT NUMBER 3' },
  { key: 'col_179', label: 'IFSC CODE 3' }
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f9' },
  safeArea: { flex: 1 },
  header: { 
    paddingHorizontal: 16, 
    paddingVertical: 20, 
    backgroundColor: '#ffffff', 
    borderBottomWidth: 1, 
    borderBottomColor: '#e5e7eb',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  headerTitle: { fontSize: 28, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  headerSubtitle: { fontSize: 13, color: '#64748b' },
  tabNavigation: { 
    flexDirection: 'row', 
    backgroundColor: '#ffffff', 
    borderBottomWidth: 1, 
    borderBottomColor: '#e5e7eb',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  tabButton: { flex: 1, paddingVertical: 16, paddingHorizontal: 12, borderBottomWidth: 2, borderBottomColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  tabButtonActive: { borderBottomColor: '#2563eb' },
  tabButtonText: { fontSize: 13, fontWeight: '600', color: '#64748b', textTransform: 'uppercase' },
  tabButtonTextActive: { color: '#2563eb' },
  controls: { 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    backgroundColor: '#ffffff', 
    gap: 12,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  searchBox: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#ffffff', 
    borderWidth: 1, 
    borderColor: '#e2e8f0', 
    borderRadius: 12, 
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  searchInput: { flex: 1, marginLeft: 8, paddingVertical: 10, color: '#0f172a', fontSize: 14 },
  buttonGroup: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  button: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 10, 
    paddingHorizontal: 16, 
    backgroundColor: '#ffffff', 
    borderWidth: 1, 
    borderColor: '#e2e8f0', 
    borderRadius: 12, 
    gap: 6,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  buttonText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  statsBar: { 
    marginHorizontal: 16,
    marginVertical: 12,
    flexDirection: 'row', 
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.06)',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
  },
  statText: { fontSize: 13, color: '#64748b' },
  statValue: { fontWeight: '700', color: '#111827' },
  tableWrapper: { 
    flex: 0, 
    backgroundColor: '#ffffff', 
    marginHorizontal: 16, 
    marginVertical: 12, 
    borderRadius: 16, 
    overflow: 'hidden', 
    borderWidth: 1, 
    borderColor: '#e5e7eb',
    height: 370,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 6,
  },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f9fafb', paddingVertical: 0, paddingHorizontal: 0, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  headerCell: { width: 95, fontSize: 11, fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: 0.5, paddingHorizontal: 4, paddingVertical: 8, height: 52, justifyContent: 'center', alignItems: 'center' },
  tableRow: { flexDirection: 'row', paddingVertical: 0, paddingHorizontal: 0, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', height: 52 },
  tableCell: { width: 95, fontSize: 13, color: '#1e293b', paddingHorizontal: 4, paddingVertical: 8, height: 52, justifyContent: 'center', alignItems: 'flex-start' },
  actionCell: { flexDirection: 'row', gap: 6, justifyContent: 'center', width: 65, paddingHorizontal: 3, height: 52, alignItems: 'center' },
  actionButton: { padding: 4, borderRadius: 4 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 14, fontWeight: '600', color: '#64748b' },
  pagination: { 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    paddingVertical: 12, 
    gap: 4, 
    borderTopWidth: 1, 
    borderTopColor: '#e5e7eb', 
    flexWrap: 'wrap', 
    paddingHorizontal: 16 
  },
  pageButton: { 
    paddingVertical: 8, 
    paddingHorizontal: 12, 
    backgroundColor: '#ffffff', 
    borderWidth: 1, 
    borderColor: '#e2e8f0', 
    borderRadius: 8,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  pageButtonActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  pageButtonText: { fontSize: 11, color: '#64748b', fontWeight: '500' },
  pageButtonTextActive: { color: '#ffffff', fontWeight: '600' },
  statusMessage: { 
    marginHorizontal: 16, 
    marginVertical: 12, 
    paddingHorizontal: 12, 
    paddingVertical: 12, 
    borderRadius: 12, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  statusSuccess: { backgroundColor: '#dcfce7' },
  statusError: { backgroundColor: '#fee2e2' },
  statusText: { fontSize: 12, fontWeight: '600' },
  statusSuccessText: { color: '#059669' },
  statusErrorText: { color: '#dc2626' },
  uploadContainer: { flex: 1, backgroundColor: '#f4f6f9' },
  templateSection: { 
    marginHorizontal: 16, 
    marginVertical: 12, 
    paddingHorizontal: 16, 
    paddingVertical: 16, 
    backgroundColor: '#ffffff', 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: '#e5e7eb',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  templateTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  templateText: { fontSize: 13, color: '#64748b', marginBottom: 12 },
  templateBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingVertical: 10, 
    paddingHorizontal: 14, 
    backgroundColor: '#f0fdf4', 
    borderWidth: 1, 
    borderColor: '#bbf7d0', 
    borderRadius: 10, 
    gap: 6, 
    alignSelf: 'flex-start',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  templateBtnText: { fontSize: 13, fontWeight: '600', color: '#059669' },
  uploadSection: { 
    marginHorizontal: 16, 
    marginVertical: 12, 
    backgroundColor: '#ffffff', 
    borderRadius: 14, 
    borderWidth: 1, 
    borderColor: '#e5e7eb', 
    overflow: 'hidden',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  uploadZone: { paddingHorizontal: 16, paddingVertical: 24, alignItems: 'center', gap: 12 },
  uploadIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#3b82f6', justifyContent: 'center', alignItems: 'center' },
  uploadText: { alignItems: 'center', gap: 4 },
  uploadTextTitle: { fontSize: 15, fontWeight: '700', color: '#0f172a' },
  uploadTextSubtitle: { fontSize: 13, color: '#64748b' },
  uploadHint: { fontSize: 12, color: '#94a3b8' },
  uploadBtn: { paddingVertical: 10, paddingHorizontal: 18, backgroundColor: '#2563eb', borderRadius: 10 },
  uploadBtnText: { fontSize: 13, fontWeight: '600', color: '#ffffff' },
  fileList: { borderTopWidth: 1, borderTopColor: '#e5e7eb', paddingHorizontal: 16, paddingVertical: 12 },
  fileListTitle: { fontSize: 13, fontWeight: '600', color: '#0f172a', marginBottom: 8 },
  fileItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  fileInfo: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 10 },
  fileIcon: { width: 32, height: 32, borderRadius: 6, backgroundColor: '#eff6ff', justifyContent: 'center', alignItems: 'center' },
  fileDetails: { flex: 1 },
  fileName: { fontSize: 13, fontWeight: '500', color: '#1e293b' },
  fileSize: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  removeBtn: { paddingHorizontal: 8 },
  statsGrid: { flexDirection: 'row', gap: 12, marginHorizontal: 16, marginVertical: 12 },
  statCard: { 
    flex: 1, 
    paddingHorizontal: 14, 
    paddingVertical: 14, 
    backgroundColor: '#ffffff', 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: '#e5e7eb',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  statCardContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  statCardInfo: { flex: 1 },
  statCardLabel: { fontSize: 11, color: '#94a3b8', marginBottom: 4, fontWeight: '500' },
  statCardValue: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  statCardIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  statCardIconBlue: { backgroundColor: '#dbeafe' },
  statCardIconOrange: { backgroundColor: '#fed7aa' },
  statCardIconGreen: { backgroundColor: '#bbf7d0' },
  actionSection: { flexDirection: 'row', gap: 12, marginHorizontal: 16, marginVertical: 12 },
  actionBtn: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 12, 
    borderRadius: 10, 
    gap: 8,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  actionBtnPrimary: { backgroundColor: '#2563eb' },
  actionBtnPrimaryText: { fontSize: 13, fontWeight: '600', color: '#ffffff' },
  actionBtnSecondary: { backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0' },
  actionBtnSecondaryText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  expandButton: { 
    position: 'absolute', 
    bottom: 20, 
    right: 20, 
    width: 56, 
    height: 56, 
    borderRadius: 28, 
    backgroundColor: '#2563eb', 
    justifyContent: 'center', 
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    zIndex: 100 
  },
  modalContainer: { flex: 1, backgroundColor: '#f4f6f9' },
  modalHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    backgroundColor: '#ffffff', 
    borderBottomWidth: 1, 
    borderBottomColor: '#e5e7eb',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a' },
  closeButton: { paddingHorizontal: 12, paddingVertical: 8 },
  scrollableTableContainer: { flex: 1 },
  expandedTableHeader: { flexDirection: 'row', backgroundColor: '#f9fafb', paddingVertical: 0, paddingHorizontal: 0, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  expandedHeaderCell: { width: 110, fontSize: 11, fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: 0.5, paddingHorizontal: 5, paddingVertical: 8, height: 40, justifyContent: 'center', alignItems: 'center' },
  expandedTableRow: { flexDirection: 'row', paddingVertical: 0, paddingHorizontal: 0, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', height: 48 },
  expandedTableCell: { width: 110, fontSize: 12, color: '#1e293b', paddingHorizontal: 5, paddingVertical: 8, height: 48, justifyContent: 'center', alignItems: 'flex-start' },
});

export default function LoanPage() {
  const [activeTab, setActiveTab] = useState('allocations');
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState(null);
  const [expandedView, setExpandedView] = useState(false);
  const itemsPerPage = 5;

  useEffect(() => {
    fetchAllocations();
  }, []);

  const fetchAllocations = async () => {
    setLoading(true);
    try {
      // ✅ Use allocationService instead of direct fetch
      const response = await allocationService.getAll();
      setAllocations(response.data);
      showStatus('Allocations loaded', 'success');
    } catch (error) {
      console.error('Error fetching:', error);
      showStatus('Failed to load', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv'],
      });
      if (!result.canceled) {
        setFiles([...files, { name: result.assets[0].name, size: result.assets[0].size, uri: result.assets[0].uri }]);
      }
    } catch (error) {
      showStatus('Error selecting file', 'error');
    }
  };

  const handleUpload = async () => {
    if (files.length === 0) return showStatus('Select a file', 'error');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', { uri: files[0].uri, name: files[0].name, type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      
      // ✅ Use allocationService instead of direct fetch
      const response = await allocationService.uploadFile(formData);
      const result = response.data;
      if (result.success) {
        showStatus(`${result.recordsInserted} records uploaded`, 'success');
        setFiles([]);
        setActiveTab('allocations');
        fetchAllocations();
      } else {
        showStatus(result.message || 'Upload failed', 'error');
      }
    } catch (error) {
      showStatus('Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = (index) => setFiles(files.filter((_, i) => i !== index));
  const handleRefresh = () => { setCurrentPage(1); fetchAllocations(); };
  const handleExport = () => filteredData.length > 0 && showStatus('Export ready', 'success');
  const showStatus = (message, type) => {
    setStatus({ message, type });
    setTimeout(() => setStatus(null), 3000);
  };
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (bytes / Math.pow(1024, i)).toFixed(2) + ' ' + sizes[i];
  };

  const filteredData = useMemo(() => {
    return allocations.filter(item => {
      const search = searchTerm.toLowerCase();
      const data = item.allocationData || {};
      return item.loanNumber?.toLowerCase().includes(search) ||
        data.LOANNUMBER?.toString().toLowerCase().includes(search) ||
        data['CUSTOMER NAME']?.toString().toLowerCase().includes(search);
    });
  }, [allocations, searchTerm]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);

  const renderTableHeader = () => (
    <View style={styles.tableHeader}>
      {TABLE_COLUMNS.map(col => (
        <Text key={col.key} style={styles.headerCell} numberOfLines={3}>{col.label}</Text>
      ))}
      <Text style={[styles.headerCell, { width: 60, textAlign: 'center' }]}>Act</Text>
    </View>
  );

  const renderTableRow = ({ item }) => {
    const data = item.allocationData || {};
    return (
      <View style={styles.tableRow}>
        {TABLE_COLUMNS.map(col => (
          <Text key={`${item.id}-${col.key}`} style={styles.tableCell} numberOfLines={2}>
            {data[col.label] || '-'}
          </Text>
        ))}
        <View style={styles.actionCell}>
          <TouchableOpacity><Icon name="eye" size={11} color="#2563eb" /></TouchableOpacity>
          <TouchableOpacity><Icon name="pencil" size={11} color="#059669" /></TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.tabNavigation}>
        <TouchableOpacity style={[styles.tabButton, activeTab === 'allocations' && styles.tabButtonActive]} onPress={() => setActiveTab('allocations')}>
          <Text style={[styles.tabButtonText, activeTab === 'allocations' && styles.tabButtonTextActive]}>Allocations</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tabButton, activeTab === 'upload' && styles.tabButtonActive]} onPress={() => setActiveTab('upload')}>
          <Text style={[styles.tabButtonText, activeTab === 'upload' && styles.tabButtonTextActive]}>Upload</Text>
        </TouchableOpacity>
      </View>

      {status && (
        <View style={[styles.statusMessage, status.type === 'error' ? styles.statusError : styles.statusSuccess]}>
          <Text style={[styles.statusText, status.type === 'error' ? styles.statusErrorText : styles.statusSuccessText]}>{status.message}</Text>
          <TouchableOpacity onPress={() => setStatus(null)}>
            <Icon name="close" size={16} color={status.type === 'error' ? '#dc2626' : '#059669'} />
          </TouchableOpacity>
        </View>
      )}

      {activeTab === 'allocations' ? (
        <>
          <View style={styles.controls}>
            <View style={styles.searchBox}>
              <Icon name="magnify" size={16} color="#64748b" />
              <TextInput style={styles.searchInput} placeholder="Search loan..." placeholderTextColor="#cbd5e1" value={searchTerm} onChangeText={(text) => { setSearchTerm(text); setCurrentPage(1); }} />
            </View>
            <View style={styles.buttonGroup}>
              <TouchableOpacity style={styles.button} onPress={() => setActiveTab('upload')}>
                <Icon name="cloud-upload" size={14} color="#64748b" />
                <Text style={styles.buttonText}>Upload</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.button} onPress={handleExport} disabled={paginatedData.length === 0}>
                <Icon name="download" size={14} color="#64748b" />
                <Text style={styles.buttonText}>Export</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.button} onPress={handleRefresh}>
                <Icon name="refresh" size={14} color="#64748b" />
                <Text style={styles.buttonText}>Refresh</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.statsBar}>
            <Text style={styles.statText}>Total: <Text style={styles.statValue}>{filteredData.length}</Text></Text>
            <Text style={styles.statText}>Page: <Text style={styles.statValue}>{currentPage}</Text> of <Text style={styles.statValue}>{totalPages || 1}</Text></Text>
          </View>

          <View style={styles.tableWrapper}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2563eb" />
              </View>
            ) : paginatedData.length > 0 ? (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={{ flexDirection: 'column' }}>
                    {renderTableHeader()}
                    <FlatList data={paginatedData} keyExtractor={(item, idx) => item.id?.toString() || idx.toString()} renderItem={renderTableRow} scrollEnabled={false} />
                  </View>
                </ScrollView>
                {totalPages > 1 && (
                  <View style={styles.pagination}>
                    <TouchableOpacity style={[styles.pageButton, currentPage === 1 && styles.pageButtonActive]} onPress={() => setCurrentPage(1)} disabled={currentPage === 1}>
                      <Text style={[styles.pageButtonText, currentPage === 1 && styles.pageButtonTextActive]}>First</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.pageButton, currentPage === 1 && styles.pageButtonActive]} onPress={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                      <Text style={[styles.pageButtonText, currentPage === 1 && styles.pageButtonTextActive]}>Prev</Text>
                    </TouchableOpacity>
                    <Text style={styles.pageButtonText}>{currentPage} / {totalPages}</Text>
                    <TouchableOpacity style={[styles.pageButton, currentPage === totalPages && styles.pageButtonActive]} onPress={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                      <Text style={[styles.pageButtonText, currentPage === totalPages && styles.pageButtonTextActive]}>Next</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.pageButton, currentPage === totalPages && styles.pageButtonActive]} onPress={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>
                      <Text style={[styles.pageButtonText, currentPage === totalPages && styles.pageButtonTextActive]}>Last</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No data</Text>
              </View>
            )}
          </View>

          <TouchableOpacity style={styles.expandButton} onPress={async () => {
            await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
            setExpandedView(true);
          }}>
            <Icon name="fullscreen" size={24} color="#ffffff" />
          </TouchableOpacity>

          <Modal visible={expandedView} animationType="slide" onRequestClose={async () => {
            await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT);
            setExpandedView(false);
          }}>
            <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Full Table View (Landscape)</Text>
                <TouchableOpacity style={styles.closeButton} onPress={async () => {
                  await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT);
                  setExpandedView(false);
                }}>
                  <Icon name="close" size={24} color="#0f172a" />
                </TouchableOpacity>
              </View>
              <ScrollView horizontal={true} showsHorizontalScrollIndicator={true} scrollEventThrottle={16} style={{ flex: 1 }}>
                <View>
                  <View style={styles.expandedTableHeader}>
                    {TABLE_COLUMNS.map(col => (
                      <Text key={col.key} style={styles.expandedHeaderCell} numberOfLines={2}>{col.label}</Text>
                    ))}
                    <Text style={[styles.expandedHeaderCell, { width: 60 }]}>Act</Text>
                  </View>
                  <FlatList data={paginatedData} keyExtractor={(item, idx) => item.id?.toString() || idx.toString()} renderItem={({ item }) => {
                    const data = item.allocationData || {};
                    return (
                      <View style={styles.expandedTableRow}>
                        {TABLE_COLUMNS.map(col => (
                          <Text key={`${item.id}-${col.key}`} style={styles.expandedTableCell} numberOfLines={2}>
                            {data[col.label] || '-'}
                          </Text>
                        ))}
                        <View style={[styles.actionCell, { width: 60 }]}>
                          <Icon name="eye" size={12} color="#2563eb" />
                        </View>
                      </View>
                    );
                  }} scrollEnabled={false} />
                </View>
              </ScrollView>
            </SafeAreaView>
          </Modal>
        </>
      ) : (
        <ScrollView style={styles.uploadContainer}>
          <View style={styles.templateSection}>
            <Text style={styles.templateTitle}>Download Template</Text>
            <Text style={styles.templateText}>Get the template format for uploads</Text>
            <TouchableOpacity style={styles.templateBtn}>
              <Icon name="download-circle" size={14} color="#059669" />
              <Text style={styles.templateBtnText}>Download</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.uploadSection}>
            <View style={styles.uploadZone}>
              <View style={styles.uploadIcon}>
                <Icon name="cloud-upload" size={24} color="#ffffff" />
              </View>
              <View style={styles.uploadText}>
                <Text style={styles.uploadTextTitle}>Upload Files</Text>
                <Text style={styles.uploadTextSubtitle}>Select from device</Text>
                <Text style={styles.uploadHint}>CSV, XLSX, XLS (Max 10MB)</Text>
              </View>
              <TouchableOpacity style={styles.uploadBtn} onPress={handleFileSelect}>
                <Text style={styles.uploadBtnText}>Choose Files</Text>
              </TouchableOpacity>
            </View>

            {files.length > 0 && (
              <View style={styles.fileList}>
                <Text style={styles.fileListTitle}>Files ({files.length})</Text>
                {files.map((file, index) => (
                  <View key={index} style={styles.fileItem}>
                    <View style={styles.fileInfo}>
                      <View style={styles.fileIcon}>
                        <Icon name="file-document" size={14} color="#2563eb" />
                      </View>
                      <View style={styles.fileDetails}>
                        <Text style={styles.fileName} numberOfLines={1}>{file.name}</Text>
                        <Text style={styles.fileSize}>{formatFileSize(file.size)}</Text>
                      </View>
                    </View>
                    <TouchableOpacity onPress={() => handleRemoveFile(index)}>
                      <Icon name="close" size={14} color="#dc2626" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statCardContent}>
                <View style={styles.statCardInfo}>
                  <Text style={styles.statCardLabel}>Files</Text>
                  <Text style={styles.statCardValue}>{files.length}</Text>
                </View>
                <View style={[styles.statCardIcon, styles.statCardIconBlue]}>
                  <Icon name="file-document" size={20} color="#ffffff" />
                </View>
              </View>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statCardContent}>
                <View style={styles.statCardInfo}>
                  <Text style={styles.statCardLabel}>Size</Text>
                  <Text style={styles.statCardValue}>{formatFileSize(totalSize)}</Text>
                </View>
                <View style={[styles.statCardIcon, styles.statCardIconOrange]}>
                  <Icon name="upload" size={20} color="#ffffff" />
                </View>
              </View>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statCardContent}>
                <View style={styles.statCardInfo}>
                  <Text style={styles.statCardLabel}>Status</Text>
                  <Text style={styles.statCardValue}>{files.length > 0 ? 'Ready' : 'Pending'}</Text>
                </View>
                <View style={[styles.statCardIcon, files.length > 0 ? styles.statCardIconGreen : styles.statCardIconOrange]}>
                  <Icon name={files.length > 0 ? 'check-circle' : 'alert-circle'} size={20} color="#ffffff" />
                </View>
              </View>
            </View>
          </View>

          <View style={styles.actionSection}>
            <TouchableOpacity style={[styles.actionBtn, styles.actionBtnPrimary, (files.length === 0 || uploading) && { opacity: 0.5 }]} disabled={files.length === 0 || uploading} onPress={handleUpload}>
              <Icon name="upload" size={14} color="#ffffff" />
              <Text style={styles.actionBtnPrimaryText}>{uploading ? 'Uploading...' : `Upload (${files.length})`}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.actionBtnSecondary, files.length === 0 && { opacity: 0.5 }]} disabled={files.length === 0} onPress={() => setFiles([])}>
              <Text style={styles.actionBtnSecondaryText}>Clear</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}