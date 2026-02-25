import * as DocumentPicker from 'expo-document-picker';
import * as ScreenOrientation from 'expo-screen-orientation';
import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Dimensions,
  PixelRatio,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { allocationService } from '../context/Api';
import LoanDetailModal from './LoanDetailModal';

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

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const BASE_WIDTH = 375;

const scale = (size) => (SCREEN_WIDTH / BASE_WIDTH) * size;
const normalize = (size) => Math.round(PixelRatio.roundToNearestPixel(scale(size)));
const spacing = (multiplier) => normalize(8 * multiplier);

const COLUMN_WIDTH = normalize(120);
const ACTION_WIDTH = normalize(60);
const ROW_HEIGHT = normalize(52);

const calculateItemsPerPage = () => {
  const TABLE_HEADER_HEIGHT = normalize(52);
  const ROW_HEIGHT = normalize(52);
  const PAGINATION_HEIGHT = normalize(60);
  const CONTROLS_HEIGHT = normalize(200);
  const SAFE_AREA_PADDING = spacing(4);

  const availableHeight = SCREEN_HEIGHT - TABLE_HEADER_HEIGHT - PAGINATION_HEIGHT - CONTROLS_HEIGHT - SAFE_AREA_PADDING;
  const itemsPerPage = Math.max(3, Math.floor(availableHeight / ROW_HEIGHT));

  return itemsPerPage;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },

  contentContainer: {
    flex: 1,
    paddingHorizontal: spacing(2),
    paddingTop: spacing(2),
    paddingBottom: spacing(2.5),
  },

  /* =========================
     TOP CONTROLS
  ========================== */

  topControls: {
    marginBottom: spacing(2.5),
    rowGap: spacing(2),
  },

  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing(1.5),
  },

  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: normalize(1),
    borderColor: 'rgba(15,23,42,0.08)',
    borderRadius: normalize(28),
    paddingHorizontal: spacing(1.75),
    minHeight: normalize(48),

  },

  searchInput: {
    flex: 1,
    marginLeft: spacing(1),
    fontSize: normalize(14),
    fontWeight: '500',
    color: '#0f172a',
  },

  buttonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing(1),
  },

  button: {
    minHeight: normalize(48),
    minWidth: normalize(48),
    borderRadius: normalize(14),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },

  buttonText: {
    fontSize: normalize(13),
    fontWeight: '600',
    color: '#334155',
  },

  /* =========================
     STATS BAR
  ========================== */

  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    backgroundColor: '#FFFFFF',
    borderRadius: normalize(18),
    paddingVertical: spacing(1),
    paddingHorizontal: spacing(2),
  },

  statText: {
    fontSize: normalize(13),
    fontWeight: '500',
    color: '#64748b',
  },

  statValue: {
    fontWeight: '700',
    color: '#0f172a',
  },

  /* =========================
     TABLE WRAPPER
  ========================== */

  tableWrapper: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: normalize(24),
    
    borderWidth: normalize(1),
    borderColor: 'rgba(15,23,42,0.08)',

  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderBottomWidth: normalize(1),
    borderBottomColor: 'rgba(15,23,42,0.06)',
    minHeight: ROW_HEIGHT,
    alignItems: 'center',
    
    borderRadius: normalize(24),
  },

  headerCell: {
    width: COLUMN_WIDTH,
    paddingHorizontal: spacing(1),
    fontSize: normalize(11),
    fontWeight: '700',
    letterSpacing: 0.3,
    color: '#1e293b',
    textAlign: 'center',
  },

  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: ROW_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: normalize(1),
    borderBottomColor: 'rgba(15,23,42,0.04)',
  },

  tableCell: {
    width: COLUMN_WIDTH,
    paddingHorizontal: spacing(1),
    fontSize: normalize(11),
    fontWeight: '500',
    color: '#475569',
    textAlign: 'center',
  },

  /* =========================
     LOAN CELL (Interactive)
  ========================== */

  loanNumberCell: {
    width: COLUMN_WIDTH,
    height: ROW_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loanNumberCellActive: {
    backgroundColor: 'rgba(37,99,235,0.08)',
  },

  loanNumberText: {
    fontSize: normalize(11),
    fontWeight: '600',
    color: '#2563eb',
    textAlign: 'center',
  },

  hoverIndicator: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: normalize(3),
    backgroundColor: '#2563eb',
  },

  /* =========================
     ACTION CELL
  ========================== */

  actionCell: {
    width: ACTION_WIDTH,
    height: ROW_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },

  actionButton: {
    minHeight: normalize(40),
    minWidth: normalize(40),
    borderRadius: normalize(12),
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* =========================
     PAGINATION
  ========================== */

  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingVertical: spacing(1.75),
    paddingHorizontal: spacing(2),
    borderTopWidth: normalize(1),
    borderTopColor: 'rgba(15,23,42,0.06)',
    columnGap: spacing(1),
    rowGap: spacing(1),
  },

  pageButton: {
    minHeight: normalize(40),
    paddingHorizontal: spacing(1.75),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: normalize(10),
    borderWidth: normalize(1),
    borderColor: 'rgba(15,23,42,0.08)',
  },

  pageButtonActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },

  pageButtonText: {
    fontSize: normalize(11),
    fontWeight: '500',
    color: '#64748b',
  },

  pageButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  /* =========================
     STATES
  ========================== */

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyText: {
    fontSize: normalize(15),
    fontWeight: '500',
    color: '#94a3b8',
  },

  statusMessage: {
    marginHorizontal: spacing(2),
    marginVertical: spacing(1.5),
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.5),
    borderRadius: normalize(12),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: normalize(4) },
    shadowOpacity: 0.04,
    shadowRadius: normalize(10),
    elevation: 2,
  },

  statusText: {
    fontSize: normalize(12),
    fontWeight: '600',
    flex: 1,
  },

  expandButton: {
    position: 'absolute',
    bottom: spacing(3),
    right: spacing(3),
    width: normalize(56),
    height: normalize(56),
    borderRadius: normalize(28),
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: normalize(10) },
    shadowOpacity: 0.2,
    shadowRadius: normalize(20),
    elevation: 10,
  },

  modalContainer: {
    flex: 1,
    backgroundColor: '#F6F8FB',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.5),
    backgroundColor: '#FFFFFF',
    borderBottomWidth: normalize(1),
    borderBottomColor: 'rgba(15,23,42,0.06)',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: normalize(4) },
    shadowOpacity: 0.04,
    shadowRadius: normalize(10),
    elevation: 2,
  },

  modalTitle: {
    fontSize: normalize(18),
    fontWeight: '700',
    color: '#0f172a',
  },

  closeButton: {
    paddingHorizontal: spacing(1.5),
    paddingVertical: spacing(1),
  },

  expandedTableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderBottomWidth: normalize(1),
    borderBottomColor: 'rgba(15,23,42,0.06)',
  },

  expandedHeaderCell: {
    width: COLUMN_WIDTH,
    fontSize: normalize(11),
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    paddingHorizontal: spacing(1),
    paddingVertical: spacing(1),
    height: normalize(48),
    justifyContent: 'center',
    alignItems: 'center',
  },

  expandedTableRow: {
    flexDirection: 'row',
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderBottomWidth: normalize(1),
    borderBottomColor: 'rgba(15,23,42,0.04)',
    height: normalize(56),
  },

  expandedTableCell: {
    width: COLUMN_WIDTH,
    fontSize: normalize(12),
    color: '#475569',
    paddingHorizontal: spacing(1),
    paddingVertical: spacing(1),
    height: normalize(56),
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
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
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedLoanData, setSelectedLoanData] = useState(null);
  const [activeLoanNumber, setActiveLoanNumber] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(calculateItemsPerPage());

  const longPressTimersRef = useRef({});

  useEffect(() => {
    fetchAllocations();
  }, []);

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', () => {
      const newItemsPerPage = calculateItemsPerPage();
      setItemsPerPage(newItemsPerPage);
      setCurrentPage(1);
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  const fetchAllocations = async () => {
    setLoading(true);
    try {
      const response = await allocationService.getAll?.()
        || await allocationService.getAllocations?.()
        || [];

      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : response?.records || [];

      setAllocations(data);
    } catch (error) {
      console.error('Error fetching:', error);
      showStatus('Failed to fetch loan data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv'],
      });
      if (!result.canceled && result.assets?.length > 0) {
        setFiles([...files, { name: result.assets[0].name, size: result.assets[0].size, uri: result.assets[0].uri }]);
        showStatus(`File selected: ${result.assets[0].name}`, 'success');
      }
    } catch (error) {
      showStatus('Error selecting file', 'error');
    }
  };

  const handleRemoveFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
    showStatus('File removed', 'success');
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      showStatus('Please select a file first', 'error');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      const file = files[0];

      formData.append('file', {
        uri: file.uri,
        name: file.name,
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      const response = await allocationService.uploadFile?.(formData)
        || await allocationService.upload?.(formData);

      if (response?.data?.success || response?.message === 'Success') {
        showStatus(`✓ ${response.data?.recordsInserted || 'File'} uploaded successfully`, 'success');
        setFiles([]);
        setActiveTab('allocations');
        fetchAllocations();
      } else if (response?.message) {
        showStatus(response.message, 'success');
        setFiles([]);
        fetchAllocations();
      } else {
        showStatus('Upload completed', 'success');
        setFiles([]);
        fetchAllocations();
      }
    } catch (error) {
      console.error('Upload error:', error);
      showStatus(error?.message || error?.response?.data?.message || 'Upload failed. Please try again.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const showStatus = (message, type) => {
    setStatus({ message, type });
    setTimeout(() => setStatus(null), 3000);
  };

  const handleExport = async () => {
    showStatus('Export feature coming soon', 'success');
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    fetchAllocations();
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return allocations;
    const term = searchTerm.toLowerCase();
    return allocations.filter(item => {
      const data = item.allocationData || {};
      return Object.values(data).some(value =>
        value?.toString().toLowerCase().includes(term)
      );
    });
  }, [allocations, searchTerm]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalSize = files.reduce((sum, file) => sum + (file.size || 0), 0);
  const validCurrentPage = Math.min(currentPage, totalPages || 1);

  const handleLoanNumberPressIn = (item, rowIndex) => {
    setActiveLoanNumber(rowIndex);

    longPressTimersRef.current[rowIndex] = setTimeout(() => {
      setSelectedLoanData(item);
      setDetailModalVisible(true);
      delete longPressTimersRef.current[rowIndex];
    }, 300);
  };

  const handleLoanNumberPressOut = (rowIndex) => {
    if (longPressTimersRef.current[rowIndex]) {
      clearTimeout(longPressTimersRef.current[rowIndex]);
      delete longPressTimersRef.current[rowIndex];
    }
    setActiveLoanNumber(null);
  };

  const renderTableHeader = useCallback(() => (
    <View style={styles.tableHeader}>
      {TABLE_COLUMNS.map((col) => (
        <Text key={col.key} style={styles.headerCell} numberOfLines={2}>
          {col.label}
        </Text>
      ))}
    </View>
  ), []);

  const renderTableRow = useCallback(({ item, index }) => {
    if (!item || typeof item !== 'object') return null;

    const data = item.allocationData || item || {};

    return (
      <View key={`row-${index}`} style={styles.tableRow}>
        {TABLE_COLUMNS.map((col) => {
          const isLoanNumberColumn = col.label === 'LOANNUMBER';

          let cellValue = data[col.label] ||
            data[col.key] ||
            data[col.label?.toLowerCase()] ||
            data[col.label?.toUpperCase()] ||
            '-';

          if (cellValue && typeof cellValue === 'object') {
            cellValue = JSON.stringify(cellValue);
          }

          cellValue = String(cellValue || '-').slice(0, 50);

          if (isLoanNumberColumn) {
            return (
              <TouchableOpacity
                key={`${item.id}-${col.key}`}
                style={[
                  styles.loanNumberCell,
                  activeLoanNumber === index && styles.loanNumberCellActive,
                ]}
                onPressIn={() => handleLoanNumberPressIn(item, index)}
                onPressOut={() => handleLoanNumberPressOut(index)}
                activeOpacity={0.7}
              >
                <Text style={styles.loanNumberText} numberOfLines={2}>
                  {cellValue}
                </Text>
                {activeLoanNumber === index && <View style={styles.hoverIndicator} />}
              </TouchableOpacity>
            );
          }

          return (
            <Text key={`${item.id}-${col.key}`} style={styles.tableCell} numberOfLines={2}>
              {cellValue}
            </Text>
          );
        })}

      </View>
    );
  }, [activeLoanNumber]);

  return (
    <View style={styles.container}>
      {status && (
        <View
          style={[
            styles.statusMessage,
            {
              backgroundColor: status.type === 'error' ? '#FEF2F2' : '#F0FDF4',
              borderLeftWidth: normalize(4),
              borderLeftColor: status.type === 'error' ? '#DC2626' : '#059669',
            },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              {
                color: status.type === 'error' ? '#991b1b' : '#166534',
              },
            ]}
          >
            {status.message}
          </Text>
          <TouchableOpacity onPress={() => setStatus(null)}>
            <Icon
              name="close"
              size={normalize(18)}
              color={status.type === 'error' ? '#dc2626' : '#059669'}
            />
          </TouchableOpacity>
        </View>
      )}

      {activeTab === 'allocations' ? (
        <>
          <View style={styles.contentContainer}>
            <View style={styles.topControls}>
              <View style={styles.controls}>
                <View style={styles.searchBox}>
                  <Icon name="magnify" size={normalize(18)} color="#64748b" />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search loan..."
                    placeholderTextColor="#cbd5e1"
                    value={searchTerm}
                    onChangeText={(text) => {
                      setSearchTerm(text);
                      setCurrentPage(1);
                    }}
                  />
                </View>
                <View style={styles.buttonGroup}>
                  <TouchableOpacity
                    style={styles.button}
                    onPress={() => setActiveTab('upload')}
                    activeOpacity={0.7}
                  >
                    <Icon name="cloud-upload" size={normalize(20)} color="#64748b" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.button}
                    onPress={handleExport}
                    disabled={paginatedData.length === 0}
                    activeOpacity={0.7}
                  >
                    <Icon name="download" size={normalize(20)} color="#64748b" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.button}
                    onPress={handleRefresh}
                    activeOpacity={0.7}
                  >
                    <Icon name="refresh" size={normalize(20)} color="#64748b" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.statsBar}>
                <Text style={styles.statText}>
                  Total: <Text style={styles.statValue}>{filteredData.length}</Text>
                </Text>
                <Text style={styles.statText}>
                  Page: <Text style={styles.statValue}>{validCurrentPage}</Text> of{' '}
                  <Text style={styles.statValue}>{totalPages || 1}</Text>
                </Text>
              </View>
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
                      <FlatList
                        data={paginatedData}
                        keyExtractor={(item, idx) => item.id?.toString() || `row-${idx}`}
                        renderItem={renderTableRow}
                        scrollEnabled={false}
                      />
                    </View>
                  </ScrollView>
                  {totalPages > 1 && (
                    <View style={styles.pagination}>
                      <TouchableOpacity
                        style={[
                          styles.pageButton,
                          validCurrentPage === 1 && styles.pageButtonActive,
                        ]}
                        onPress={() => setCurrentPage(1)}
                        disabled={validCurrentPage === 1}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.pageButtonText,
                            validCurrentPage === 1 && styles.pageButtonTextActive,
                          ]}
                        >
                          First
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.pageButton,
                          validCurrentPage === 1 && styles.pageButtonActive,
                        ]}
                        onPress={() => setCurrentPage(Math.max(1, validCurrentPage - 1))}
                        disabled={validCurrentPage === 1}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.pageButtonText,
                            validCurrentPage === 1 && styles.pageButtonTextActive,
                          ]}
                        >
                          Prev
                        </Text>
                      </TouchableOpacity>
                      <Text style={styles.pageButtonText}>
                        {validCurrentPage} / {totalPages}
                      </Text>
                      <TouchableOpacity
                        style={[
                          styles.pageButton,
                          validCurrentPage === totalPages && styles.pageButtonActive,
                        ]}
                        onPress={() =>
                          setCurrentPage(Math.min(totalPages, validCurrentPage + 1))
                        }
                        disabled={validCurrentPage === totalPages}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.pageButtonText,
                            validCurrentPage === totalPages && styles.pageButtonTextActive,
                          ]}
                        >
                          Next
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.pageButton,
                          validCurrentPage === totalPages && styles.pageButtonActive,
                        ]}
                        onPress={() => setCurrentPage(totalPages)}
                        disabled={validCurrentPage === totalPages}
                        activeOpacity={0.7}
                      >
                        <Text
                          style={[
                            styles.pageButtonText,
                            validCurrentPage === totalPages &&
                              styles.pageButtonTextActive,
                          ]}
                        >
                          Last
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </>
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>No loans found</Text>
                </View>
              )}
            </View>
          </View>

          <TouchableOpacity
            style={styles.expandButton}
            onPress={async () => {
              await ScreenOrientation.lockAsync(
                ScreenOrientation.OrientationLock.LANDSCAPE
              );
              setExpandedView(true);
            }}
            activeOpacity={0.8}
          >
            <Icon name="arrow-expand" size={normalize(24)} color="#ffffff" />
          </TouchableOpacity>

          <Modal
            visible={expandedView}
            transparent={false}
            animationType="slide"
            onRequestClose={async () => {
              await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT);
              setExpandedView(false);
            }}
          >
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Loans - Expanded View</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={async () => {
                    await ScreenOrientation.lockAsync(
                      ScreenOrientation.OrientationLock.PORTRAIT
                    );
                    setExpandedView(false);
                  }}
                  activeOpacity={0.7}
                >
                  <Icon name="close" size={normalize(24)} color="#0f172a" />
                </TouchableOpacity>
              </View>
              <ScrollView
                horizontal={true}
                showsHorizontalScrollIndicator={true}
                scrollEventThrottle={16}
                style={{ flex: 1 }}
              >
                <View>
                  <View style={styles.expandedTableHeader}>
                    {TABLE_COLUMNS.map((col) => (
                      <Text key={col.key} style={styles.expandedHeaderCell} numberOfLines={2}>
                        {col.label}
                      </Text>
                    ))}
                  </View>
                  <FlatList
                    data={paginatedData}
                    keyExtractor={(item, idx) => item.id?.toString() || idx.toString()}
                    renderItem={({ item, index }) => {
                      if (!item || typeof item !== 'object') return null;
                      const data = item.allocationData || item || {};

                      return (
                        <View key={`expand-${index}`} style={styles.expandedTableRow}>
                          {TABLE_COLUMNS.map((col) => {
                            const isLoanNumberColumn = col.label === 'LOANNUMBER';

                            let cellValue = data[col.label] ||
                              data[col.key] ||
                              data[col.label?.toLowerCase()] ||
                              data[col.label?.toUpperCase()] ||
                              '-';

                            if (cellValue && typeof cellValue === 'object') {
                              cellValue = JSON.stringify(cellValue);
                            }

                            cellValue = String(cellValue || '-');

                            if (isLoanNumberColumn) {
                              return (
                                <TouchableOpacity
                                  key={`${item.id}-${col.key}`}
                                  onPressIn={() => handleLoanNumberPressIn(item, index)}
                                  onPressOut={() => handleLoanNumberPressOut(index)}
                                  activeOpacity={0.7}
                                  style={[
                                    { width: COLUMN_WIDTH },
                                    activeLoanNumber === index && {
                                      backgroundColor: 'rgba(37,99,235,0.08)',
                                    },
                                  ]}
                                >
                                  <Text
                                    style={[
                                      styles.expandedTableCell,
                                      { color: '#2563eb', textDecorationLine: 'underline' },
                                    ]}
                                    numberOfLines={2}
                                  >
                                    {cellValue}
                                  </Text>
                                  {activeLoanNumber === index && (
                                    <View style={styles.hoverIndicator} />
                                  )}
                                </TouchableOpacity>
                              );
                            }

                            return (
                              <Text
                                key={`${item.id}-${col.key}`}
                                style={styles.expandedTableCell}
                                numberOfLines={2}
                              >
                                {cellValue}
                              </Text>
                            );
                          })}

                        </View>
                      );
                    }}
                    scrollEnabled={false}
                  />
                </View>
              </ScrollView>
            </View>
          </Modal>
        </>
      ) : (
        <ScrollView style={{ flex: 1, backgroundColor: '#F6F8FB' }}>
          <View style={{ padding: spacing(2), paddingBottom: spacing(4) }}>
            {/* Back Button */}
            <TouchableOpacity
              onPress={() => setActiveTab('allocations')}
              style={{
                marginBottom: spacing(2),
                flexDirection: 'row',
                alignItems: 'center',
              }}
              activeOpacity={0.7}
            >
              <Icon name="chevron-left" size={24} color="#475569" />
              <Text
                style={{
                  fontSize: normalize(14),
                  color: '#475569',
                  marginLeft: spacing(1),
                  fontWeight: '600',
                }}
              >
                Back
              </Text>
            </TouchableOpacity>



            {/* Template Section */}
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: normalize(16),
                paddingHorizontal: spacing(2),
                paddingVertical: spacing(2),
                marginBottom: spacing(2),
                borderWidth: normalize(1),
                borderColor: 'rgba(15,23,42,0.06)',
                shadowColor: '#0f172a',
                shadowOffset: { width: 0, height: normalize(4) },
                shadowOpacity: 0.04,
                shadowRadius: normalize(10),
                elevation: 2,
              }}
            >
              <Text
                style={{
                  fontSize: normalize(15),
                  fontWeight: '700',
                  color: '#0f172a',
                  marginBottom: spacing(1),
                }}
              >
                Download Template
              </Text>
              <Text
                style={{
                  fontSize: normalize(13),
                  color: '#64748b',
                  marginBottom: spacing(2),
                }}
              >
                Get the template format for uploads
              </Text>
              <TouchableOpacity
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: spacing(1.25),
                  paddingHorizontal: spacing(1.75),
                  backgroundColor: '#F0FDF4',
                  borderWidth: normalize(1),
                  borderColor: '#BBEF7D0',
                  borderRadius: normalize(10),
                  alignSelf: 'flex-start',
                  gap: spacing(0.75),
                }}
                onPress={() =>
                  showStatus('Template download feature coming soon', 'success')
                }
                activeOpacity={0.7}
              >
                <Icon name="download-circle" size={normalize(16)} color="#059669" />
                <Text style={{ fontSize: normalize(13), fontWeight: '600', color: '#059669' }}>
                  Download
                </Text>
              </TouchableOpacity>
            </View>

            {/* Upload Zone */}
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: normalize(16),
                borderWidth: normalize(1),
                borderColor: 'rgba(15,23,42,0.06)',
                overflow: 'hidden',
                shadowColor: '#0f172a',
                shadowOffset: { width: 0, height: normalize(4) },
                shadowOpacity: 0.04,
                shadowRadius: normalize(10),
                elevation: 2,
              }}
            >
              {/* Upload Box */}
              <View
                style={{
                  paddingHorizontal: spacing(2),
                  paddingVertical: spacing(3),
                  alignItems: 'center',
                  gap: spacing(1.5),
                }}
              >
                <View
                  style={{
                    width: normalize(48),
                    height: normalize(48),
                    borderRadius: normalize(24),
                    backgroundColor: '#3b82f6',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Icon name="cloud-upload" size={normalize(24)} color="#ffffff" />
                </View>
                <View style={{ alignItems: 'center', gap: spacing(0.5) }}>
                  <Text style={{ fontSize: normalize(15), fontWeight: '700', color: '#0f172a' }}>
                    Upload Files
                  </Text>
                  <Text style={{ fontSize: normalize(13), color: '#64748b' }}>
                    Select from device
                  </Text>
                  <Text style={{ fontSize: normalize(12), color: '#94a3b8' }}>
                    CSV, XLSX, XLS (Max 10MB)
                  </Text>
                </View>
                <TouchableOpacity
                  style={{
                    paddingVertical: spacing(1.25),
                    paddingHorizontal: spacing(2.25),
                    backgroundColor: '#2563eb',
                    borderRadius: normalize(10),
                  }}
                  onPress={handleFileSelect}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: normalize(13), fontWeight: '600', color: '#ffffff' }}>
                    Choose Files
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Files List */}
              {files.length > 0 && (
                <View
                  style={{
                    borderTopWidth: normalize(1),
                    borderTopColor: 'rgba(15,23,42,0.06)',
                    paddingHorizontal: spacing(2),
                    paddingVertical: spacing(1.5),
                  }}
                >
                  <Text
                    style={{
                      fontSize: normalize(13),
                      fontWeight: '600',
                      color: '#0f172a',
                      marginBottom: spacing(1),
                    }}
                  >
                    Files ({files.length})
                  </Text>
                  {files.map((file, index) => (
                    <View
                      key={index}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingVertical: spacing(1.25),
                        borderBottomWidth: index < files.length - 1 ? normalize(1) : 0,
                        borderBottomColor: 'rgba(15,23,42,0.06)',
                      }}
                    >
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          flex: 1,
                          gap: spacing(1.25),
                        }}
                      >
                        <View
                          style={{
                            width: normalize(32),
                            height: normalize(32),
                            borderRadius: normalize(6),
                            backgroundColor: '#eff6ff',
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}
                        >
                          <Icon name="file-document" size={normalize(16)} color="#2563eb" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text
                            style={{
                              fontSize: normalize(13),
                              fontWeight: '500',
                              color: '#1e293b',
                            }}
                            numberOfLines={1}
                          >
                            {file.name}
                          </Text>
                          <Text
                            style={{
                              fontSize: normalize(11),
                              color: '#94a3b8',
                              marginTop: spacing(0.25),
                            }}
                          >
                            {formatFileSize(file.size)}
                          </Text>
                        </View>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleRemoveFile(index)}
                        activeOpacity={0.7}
                      >
                        <Icon name="close" size={normalize(16)} color="#dc2626" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Stats Cards */}
            <View
              style={{
                flexDirection: 'row',
                gap: spacing(1.5),
                marginVertical: spacing(2),
              }}
            >
              {/* Files Card */}
              <View
                style={{
                  flex: 1,
                  paddingHorizontal: spacing(1.75),
                  paddingVertical: spacing(1.75),
                  backgroundColor: '#FFFFFF',
                  borderRadius: normalize(12),
                  borderWidth: normalize(1),
                  borderColor: 'rgba(15,23,42,0.06)',
                  shadowColor: '#0f172a',
                  shadowOffset: { width: 0, height: normalize(4) },
                  shadowOpacity: 0.04,
                  shadowRadius: normalize(10),
                  elevation: 2,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: spacing(1),
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: normalize(11),
                        color: '#94a3b8',
                        marginBottom: spacing(0.5),
                        fontWeight: '500',
                      }}
                    >
                      Files Selected
                    </Text>
                    <Text
                      style={{
                        fontSize: normalize(16),
                        fontWeight: '700',
                        color: '#0f172a',
                      }}
                    >
                      {files.length}
                    </Text>
                  </View>
                  <View
                    style={{
                      width: normalize(40),
                      height: normalize(40),
                      borderRadius: normalize(10),
                      backgroundColor: '#dbeafe',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Icon name="file-document" size={20} color="#2563eb" />
                  </View>
                </View>
              </View>

              {/* Size Card */}
              <View
                style={{
                  flex: 1,
                  paddingHorizontal: spacing(1.75),
                  paddingVertical: spacing(1.75),
                  backgroundColor: '#FFFFFF',
                  borderRadius: normalize(12),
                  borderWidth: normalize(1),
                  borderColor: 'rgba(15,23,42,0.06)',
                  shadowColor: '#0f172a',
                  shadowOffset: { width: 0, height: normalize(4) },
                  shadowOpacity: 0.04,
                  shadowRadius: normalize(10),
                  elevation: 2,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: spacing(1),
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: normalize(11),
                        color: '#94a3b8',
                        marginBottom: spacing(0.5),
                        fontWeight: '500',
                      }}
                    >
                      Total Size
                    </Text>
                    <Text
                      style={{
                        fontSize: normalize(16),
                        fontWeight: '700',
                        color: '#0f172a',
                      }}
                    >
                      {formatFileSize(totalSize)}
                    </Text>
                  </View>
                  <View
                    style={{
                      width: normalize(40),
                      height: normalize(40),
                      borderRadius: normalize(10),
                      backgroundColor: '#fed7aa',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Icon name="upload" size={20} color="#f59e0b" />
                  </View>
                </View>
              </View>

              {/* Status Card */}
              <View
                style={{
                  flex: 1,
                  paddingHorizontal: spacing(1.75),
                  paddingVertical: spacing(1.75),
                  backgroundColor: '#FFFFFF',
                  borderRadius: normalize(12),
                  borderWidth: normalize(1),
                  borderColor: 'rgba(15,23,42,0.06)',
                  shadowColor: '#0f172a',
                  shadowOffset: { width: 0, height: normalize(4) },
                  shadowOpacity: 0.04,
                  shadowRadius: normalize(10),
                  elevation: 2,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: spacing(1),
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: normalize(11),
                        color: '#94a3b8',
                        marginBottom: spacing(0.5),
                        fontWeight: '500',
                      }}
                    >
                      Status
                    </Text>
                    <Text
                      style={{
                        fontSize: normalize(16),
                        fontWeight: '700',
                        color: '#0f172a',
                      }}
                    >
                      {files.length > 0 ? 'Ready' : 'Pending'}
                    </Text>
                  </View>
                  <View
                    style={{
                      width: normalize(40),
                      height: normalize(40),
                      borderRadius: normalize(10),
                      backgroundColor: files.length > 0 ? '#bbf7d0' : '#fed7aa',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <Icon
                      name={files.length > 0 ? 'check-circle' : 'alert-circle'}
                      size={20}
                      color={files.length > 0 ? '#059669' : '#f59e0b'}
                    />
                  </View>
                </View>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={{ flexDirection: 'row', gap: spacing(1.5) }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: spacing(1.5),
                  borderRadius: normalize(10),
                  backgroundColor: '#2563eb',
                  gap: spacing(1),
                  opacity: files.length === 0 || uploading ? 0.6 : 1,
                  shadowColor: '#0f172a',
                  shadowOffset: { width: 0, height: normalize(4) },
                  shadowOpacity: 0.04,
                  shadowRadius: normalize(10),
                  elevation: 2,
                }}
                disabled={files.length === 0 || uploading}
                onPress={handleUpload}
                activeOpacity={0.8}
              >
                <Icon
                  name={uploading ? 'loading' : 'upload'}
                  size={normalize(16)}
                  color="#ffffff"
                />
                <Text style={{ fontSize: normalize(13), fontWeight: '600', color: '#ffffff' }}>
                  {uploading ? 'Uploading...' : `Upload (${files.length})`}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingVertical: spacing(1.5),
                  borderRadius: normalize(10),
                  backgroundColor: '#f1f5f9',
                  borderWidth: normalize(1),
                  borderColor: 'rgba(15,23,42,0.08)',
                  gap: spacing(1),
                  opacity: files.length === 0 ? 0.6 : 1,
                  shadowColor: '#0f172a',
                  shadowOffset: { width: 0, height: normalize(4) },
                  shadowOpacity: 0.04,
                  shadowRadius: normalize(10),
                  elevation: 2,
                }}
                disabled={files.length === 0}
                onPress={() => setFiles([])}
                activeOpacity={0.8}
              >
                <Icon name="delete" size={normalize(16)} color="#334155" />
                <Text style={{ fontSize: normalize(13), fontWeight: '600', color: '#334155' }}>
                  Clear Files
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      )}

      <LoanDetailModal
        visible={detailModalVisible}
        data={selectedLoanData}
        onClose={() => {
          setDetailModalVisible(false);
          setSelectedLoanData(null);
        }}
      />
    </View>
  );
}