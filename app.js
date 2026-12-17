// State Management
let employees = [];
let currentFilterDept = '';
let currentFilterActivity = 'all';
let currentSearchQuery = '';
let currentSortField = 'name';
let currentSortOrder = 'asc'; // 'asc' or 'desc'
let currentPage = 1;
let pageSize = 10; // 'all' means show all
let wellbeingSession = null;
let wellbeingDataMode = 'personal';
let wellbeingRequiresOnboarding = false;
let wellbeingUnlinkedCandidates = [];
let currentTrendMetric = 'weight';
let currentTrendRange = 'all';
const trendMetricConfigs = {
  weight: { label: 'น้ำหนัก', unit: 'kg', color: 'var(--trend-weight)' },
  bmi: { label: 'BMI', unit: '', color: 'var(--trend-bmi)' },
  bodyage: { label: 'อายุร่างกาย', unit: 'ปี', color: 'var(--trend-bodyage)' },
  muscle: { label: 'กล้ามเนื้อ', unit: '%', color: 'var(--trend-muscle)' },
  fat: { label: 'ไขมัน', unit: '%', color: 'var(--trend-fat)' },
  visceralFat: { label: 'ไขมันช่องท้อง', unit: '', color: 'var(--trend-visceral-fat)' },
};

function getHealthTracker() {
  return (typeof window !== 'undefined' && window.PfigHealthTracker)
    || (typeof PfigHealthTracker !== 'undefined' ? PfigHealthTracker : null);
}

// Form state variables
let modalMode = 'add'; // 'add' or 'edit'

// Personal Lookup and Microsoft authorization state
let currentView = 'personal'; // 'admin' or 'personal'
let currentEvaluationRound = 'm4'; // Legacy-record fallback for admin summaries

// DOM Elements
const elements = {
  tableBody: document.getElementById('employee-table-body'),
  emptyState: document.getElementById('table-empty-state'),
  totalEmployees: document.getElementById('stat-total-employees'),
  avgWeightLoss: document.getElementById('stat-avg-weight-loss'),
  weightTrend: document.getElementById('stat-weight-trend'),
  avgBmiLoss: document.getElementById('stat-avg-bmi-loss'),
  bmiTrend: document.getElementById('stat-bmi-trend'),
  
  // Filters & Controls
  searchBox: document.getElementById('search-box'),
  filterDept: document.getElementById('filter-department'),
  pageSizeSelect: document.getElementById('select-page-size'),
  btnExportCsv: document.getElementById('btn-export-csv'),
  btnDownloadTemplate: document.getElementById('btn-download-template'),
  csvFileInput: document.getElementById('csv-file-input'),
  btnAddEmployee: document.getElementById('btn-add-employee'),
  
  // Pagination
  paginationSummary: document.getElementById('pagination-summary'),
  paginationButtons: document.getElementById('pagination-buttons'),

  // Modal
  employeeModal: document.getElementById('employee-modal'),
  employeeForm: document.getElementById('employee-form'),
  btnCloseModal: document.getElementById('btn-close-modal'),
  btnCancelModal: document.getElementById('btn-cancel-modal'),
  modalHeadline: document.getElementById('modal-headline'),
  
  // Form fields
  formId: document.getElementById('form-emp-id'),
  formName: document.getElementById('form-name'),
  formDept: document.getElementById('form-department'),
  formEntraOid: document.getElementById('form-entra-oid'),
  formAge: document.getElementById('form-age'),
  formHeight: document.getElementById('form-height'),
  
  formM1Weight: document.getElementById('form-m1-weight'),
  formM1Bodyage: document.getElementById('form-m1-bodyage'),
  formM1Bmi: document.getElementById('form-m1-bmi'),
  formM1Muscle: document.getElementById('form-m1-muscle'),
  formM1Fat: document.getElementById('form-m1-fat'),
  formM2Weight: document.getElementById('form-m2-weight'),
  formM2Bodyage: document.getElementById('form-m2-bodyage'),
  formM2Bmi: document.getElementById('form-m2-bmi'),
  formM2Muscle: document.getElementById('form-m2-muscle'),
  formM2Fat: document.getElementById('form-m2-fat'),
  formM3Weight: document.getElementById('form-m3-weight'),
  formM3Bodyage: document.getElementById('form-m3-bodyage'),
  formM3Bmi: document.getElementById('form-m3-bmi'),
  formM3Muscle: document.getElementById('form-m3-muscle'),
  formM3Fat: document.getElementById('form-m3-fat'),
  formM4Weight: document.getElementById('form-m4-weight'),
  formM4Bodyage: document.getElementById('form-m4-bodyage'),
  formM4Bmi: document.getElementById('form-m4-bmi'),
  formM4Muscle: document.getElementById('form-m4-muscle'),
  formM4Fat: document.getElementById('form-m4-fat'),
  // Toast container
  toastWrapper: document.getElementById('toast-wrapper'),

  // Personal View and PIN Modal selectors
  btnToggleView: document.getElementById('btn-toggle-view'),
  adminView: document.getElementById('admin-view'),
  personalView: document.getElementById('personal-view'),
  personalSearchInput: document.getElementById('personal-search-input'),
  personalSuggestions: document.getElementById('personal-suggestions'),
  personalProfileDisplay: document.getElementById('personal-profile-display'),
  headerImportCsv: document.getElementById('header-import-csv'),
  pinModal: document.getElementById('pin-modal'),
  btnClosePinModal: document.getElementById('btn-close-pin-modal'),
  btnSubmitPin: document.getElementById('btn-submit-pin'),
  pinDigits: document.querySelectorAll('.pin-digit'),
  pinErrorMsg: document.getElementById('pin-error-msg'),
  pin1: document.getElementById('pin-1'),

  // Calculator Modal
  btnOpenCalculator: document.getElementById('btn-open-calculator'),
  calculatorModal: document.getElementById('calculator-modal'),
  btnCloseCalcModal: document.getElementById('btn-close-calc-modal'),
  btnResetCalc: document.getElementById('btn-reset-calc'),
  calcGender: document.getElementById('calc-gender'),
  calcHeight: document.getElementById('calc-height'),
  calcM1Weight: document.getElementById('calc-m1-weight'),
  calcM1Muscle: document.getElementById('calc-m1-muscle'),
  calcM1Fat: document.getElementById('calc-m1-fat'),
  calcLatestWeight: document.getElementById('calc-latest-weight'),
  calcLatestMuscle: document.getElementById('calc-latest-muscle'),
  calcLatestFat: document.getElementById('calc-latest-fat'),
  calcTotalScore: document.getElementById('calc-total-score'),
  calcStartBmi: document.getElementById('calc-start-bmi'),
  calcStartCategory: document.getElementById('calc-start-category'),
  calcLatestBmi: document.getElementById('calc-latest-bmi'),
  calcWeightScoreText: document.getElementById('calc-weight-score-text'),
  calcWeightBar: document.getElementById('calc-weight-bar'),
  calcMuscleScoreText: document.getElementById('calc-muscle-score-text'),
  calcMuscleBar: document.getElementById('calc-muscle-bar'),
  calcFatScoreText: document.getElementById('calc-fat-score-text'),
  calcFatBar: document.getElementById('calc-fat-bar'),
  calcExplanationText: document.getElementById('calc-explanation-text')
};



async function wellbeingApiRequest(path, options = {}) {
  const response = await window.PfigWellbeingAuth.apiFetch(path, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    }
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) throw new Error(result.error || 'Unable to connect to PFIG My Health');
  return result;
}

function resolveSignedInEmployee(employeeList, identity) {
  if (!Array.isArray(employeeList) || !identity) return null;
  const signedInOid = String(identity.oid || '').trim().toLowerCase();
  if (signedInOid) {
    const linkedEmployee = employeeList.find(employee => (
      String(employee.entra_oid || '').trim().toLowerCase() === signedInOid
    ));
    if (linkedEmployee) return linkedEmployee;
  }
  return !identity.canEdit && employeeList.length === 1 ? employeeList[0] : null;
}

// DB Sync Loader helper
function showLoader(show) {
  let loader = document.getElementById('db-sync-loader');
  if (show) {
    if (!loader) {
      loader = document.createElement('div');
      loader.id = 'db-sync-loader';
      loader.style.position = 'fixed';
      loader.style.top = '0';
      loader.style.left = '0';
      loader.style.width = '100vw';
      loader.style.height = '100vh';
      loader.style.background = 'rgba(0, 0, 0, 0.5)';
      loader.style.backdropFilter = 'blur(4px)';
      loader.style.zIndex = '9999';
      loader.style.display = 'flex';
      loader.style.alignItems = 'center';
      loader.style.justifyContent = 'center';
      loader.style.flexDirection = 'column';
      loader.style.color = '#fff';
      loader.style.fontFamily = 'var(--font-main)';
      
      const spinner = document.createElement('div');
      spinner.className = 'loader-spinner';
      spinner.style.border = '4px solid rgba(255, 255, 255, 0.1)';
      spinner.style.borderLeftColor = 'var(--primary)';
      spinner.style.borderRadius = '50%';
      spinner.style.width = '40px';
      spinner.style.height = '40px';
      spinner.style.animation = 'spin-anim 0.8s linear infinite';
      
      const text = document.createElement('div');
      text.id = 'db-sync-loader-text';
      text.style.marginTop = '1rem';
      text.style.fontSize = '0.95rem';
      text.style.fontWeight = '500';
      text.textContent = 'กำลังเชื่อมต่อฐานข้อมูลออนไลน์...';
      
      if (!document.getElementById('loader-spin-style')) {
        const style = document.createElement('style');
        style.id = 'loader-spin-style';
        style.innerHTML = `
          @keyframes spin-anim {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `;
        document.head.appendChild(style);
      }
      
      loader.appendChild(spinner);
      loader.appendChild(text);
      document.body.appendChild(loader);
    } else {
      loader.style.display = 'flex';
      document.getElementById('db-sync-loader-text').textContent = 'กำลังซิงก์ข้อมูล...';
    }
  } else {
    if (loader) {
      loader.style.display = 'none';
    }
  }
}

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
  showLoader(true);
  
  // Initialize Theme
  const savedTheme = localStorage.getItem('pfig-theme') || 'light';
  console.log("Initializing theme from localStorage. Saved value:", savedTheme);
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
  } else {
    document.body.classList.remove('dark-theme');
  }
  updateThemeButtonIcon();

  setupEventListeners();
  try {
    wellbeingSession = await window.PfigWellbeingAuth.initialize();
  } catch (error) {
    console.error('Wellbeing authentication failed:', error);
    showLoader(false);
    window.PfigWellbeingAuth.showGate(error.message || 'Unable to sign in');
    return;
  }
  if (!wellbeingSession?.identity) {
    showLoader(false);
    return;
  }
  await loadData();
  updateUI();
  showLoader(false);
  
  if (currentView === 'personal') {
    switchToPersonalView();
  } else {
    switchToAdminView();
  }
  
  // Setup realtime listener
  setupRealtimeListener();
  
  // Check if DB is empty and show welcome toast
  if (employees.length === 0 && wellbeingSession?.identity?.canEdit) {
    showToast('ยินดีต้อนรับสู่ PFIG My Health! เริ่มบันทึกข้อมูลพนักงานใหม่ได้ทันที', 'info', 5000);
  }
});

// Load only the rows authorized for the signed-in Entra identity.
async function loadData() {
  try {
    const result = await wellbeingApiRequest('/api/employees');
    const data = Array.isArray(result.employees) ? result.employees : [];
    const tracker = getHealthTracker();
    wellbeingDataMode = result.mode || 'personal';
    wellbeingRequiresOnboarding = Boolean(result.requiresOnboarding || result.requiresIdentityLink);
    wellbeingUnlinkedCandidates = Array.isArray(result.unlinkedCandidates) ? result.unlinkedCandidates : [];
    employees = data.map(item => {
      const baseEmp = {
        id: item.id,
        name: item.name,
        department: item.department,
        age: item.age,
        height: item.height,
        months: item.months || {},
        entra_oid: item.entra_oid || null
      };
      return tracker ? tracker.normalizeEmployeeTimeline(baseEmp) : baseEmp;
    });

    // Auto-detect round: if anyone has complete m4, default to m4; otherwise if anyone has complete m3, default to m3
    const hasM4Data = employees.some(emp => PfigHealthScore.hasCompleteMeasurement(emp, 'm4'));
    const hasM3Data = employees.some(emp => PfigHealthScore.hasCompleteMeasurement(emp, 'm3'));
    if (!hasM4Data && hasM3Data) {
      currentEvaluationRound = 'm3';
    } else {
      currentEvaluationRound = 'm4';
    }

    if (wellbeingRequiresOnboarding && !wellbeingSession?.identity?.canEdit) {
      renderSelfOnboardingCard();
    }

    if (wellbeingSession?.identity?.canEdit) {
      renderAdminEmployeeSelector(currentProfileEmpId);
    }
  } catch (err) {
    console.error('Wellbeing API error:', err);
    showToast(err.message || 'Unable to load wellbeing data', 'error');
    employees = [];
  }
}

function setupRealtimeListener() {
  console.info('Wellbeing data access is protected by the server API.');
}

// Legacy implementation retained temporarily for migration reference; it is never called.
async function loadDataFromLegacySupabase() {
  try {
    const { data, error } = await supabaseClient
      .from('pfig_employees')
      .select('*')
      .order('created_at', { ascending: true });
      
    if (error) {
      console.error("Error loading data from Supabase:", error);
      showToast('ไม่สามารถโหลดข้อมูลจากเซิร์ฟเวอร์ได้: ' + error.message, 'error');
      employees = [];
      return;
    }
    
    employees = data.map(item => ({
      id: item.id,
      name: item.name,
      department: item.department,
      age: item.age,
      height: item.height,
      months: item.months
    }));
  } catch (err) {
    console.error("Network error:", err);
    showToast('เกิดข้อผิดพลาดในการเชื่อมต่อฐานข้อมูล', 'error');
    employees = [];
  }
}

// Setup Realtime Sync
function setupLegacyRealtimeListener() {
  console.log("Setting up Supabase Realtime channel...");
  
  supabaseClient
    .channel('pfig_employees_changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'pfig_employees'
      },
      async (payload) => {
        console.log('Realtime change event received:', payload.eventType, payload);
        
        let syncMsg = 'ข้อมูลในระบบอัปเดตเรียบร้อยแล้ว';
        if (payload.eventType === 'INSERT') {
          syncMsg = `เพิ่มพนักงานใหม่: ${payload.new.name}`;
        } else if (payload.eventType === 'UPDATE') {
          syncMsg = `อัปเดตข้อมูลพนักงาน: ${payload.new.name}`;
        } else if (payload.eventType === 'DELETE') {
          syncMsg = `ลบข้อมูลพนักงานเรียบร้อย`;
        }
        
        showToast(syncMsg, 'info', 2000);
        
        await loadData();
        updateUI();
      }
    )
    .subscribe((status) => {
      console.log('Realtime subscription status:', status);
      if (status === 'SUBSCRIBED') {
        showToast('เชื่อมต่อฐานข้อมูลเรียลไทม์ออนไลน์สำเร็จ 🟢', 'success', 2500);
      } else if (status === 'CHANNEL_ERROR') {
        console.error('Realtime subscription channel error');
        showToast('เกิดข้อผิดพลาดในการซิงก์ข้อมูลเรียลไทม์', 'error', 3000);
      }
    });
}

// Placeholder saveData helper
function saveData() {
  // Saved directly in asynchronous operations now
}

// Helper: Calculate BMI
function calcBMI(weight, height) {
  if (!weight || !height) return null;
  const w = parseFloat(weight);
  const h = parseFloat(height) / 100;
  if (isNaN(w) || isNaN(h) || h === 0) return null;
  return parseFloat((w / (h * h)).toFixed(2));
}

// Helper: Compare baseline m1 to target round (m3 or m4)
function getComparison(emp, round = currentEvaluationRound) {
  const months = emp.months || {};
  const m1 = months.m1;
  const target = months[round];
  const targetName = round === 'm3' ? 'ติดตามผล (ครั้งที่ 3)' : 'ผลลัพธ์สุดท้าย (ครั้งที่ 4)';
  if (!m1 || !target || Number(m1.weight) <= 0 || Number(m1.bodyage) <= 0 || Number(target.weight) <= 0 || Number(target.bodyage) <= 0) {
    return { weightDiff: 0, bmiDiff: 0, bodyageDiff: 0, muscleDiff: 0, fatDiff: 0, hasProgress: false, latestLabel: '-', latestWeight: null, latestBmi: null, latestBodyage: null, m1Weight: null, m1Bmi: null, m1Bodyage: null };
  }
  const muscleDiff = (target.muscle != null && m1.muscle != null) ? parseFloat((target.muscle - m1.muscle).toFixed(1)) : 0;
  const fatDiff = (target.fat != null && m1.fat != null) ? parseFloat((target.fat - m1.fat).toFixed(1)) : 0;
  return {
    weightDiff: parseFloat((target.weight - m1.weight).toFixed(1)), bmiDiff: parseFloat(((target.bmi || 0) - (m1.bmi || 0)).toFixed(2)),
    bodyageDiff: parseInt(target.bodyage - m1.bodyage), muscleDiff, fatDiff, hasProgress: true, latestLabel: targetName,
    latestWeight: target.weight, latestBmi: target.bmi || null, latestBodyage: target.bodyage, m1Weight: m1.weight, m1Bmi: m1.bmi || null, m1Bodyage: m1.bodyage
  };
}

// Helper: Extract complete health summary for employee (from health_logs or legacy rounds)
function getEmployeeHealthSummary(emp) {
  const tracker = getHealthTracker();
  if (tracker && typeof tracker.calculateStreakAndStats === 'function') {
    const stats = tracker.calculateStreakAndStats(emp);
    if (stats.latestLog) {
      return {
        totalLogs: stats.totalLogs,
        streakCount: stats.streakCount,
        latestLog: stats.latestLog,
        baselineLog: stats.baselineLog,
        weightDiff: stats.latestVsBaseline.weightDiff,
        bmiDiff: stats.latestVsBaseline.bmiDiff,
        bodyageDiff: stats.latestVsBaseline.bodyageDiff,
        hasProgress: stats.totalLogs > 1,
      };
    }
  }
  const comp = getComparison(emp);
  const m1 = emp?.months?.m1;
  const hasM1 = m1 && Number(m1.weight) > 0;
  return {
    totalLogs: comp.hasProgress ? 2 : (hasM1 ? 1 : 0),
    streakCount: 0,
    latestLog: comp.hasProgress
      ? { weight: comp.latestWeight, bmi: comp.latestBmi, bodyage: comp.latestBodyage, date: null }
      : (hasM1 ? { weight: m1.weight, bmi: m1.bmi || null, bodyage: m1.bodyage || null, date: null } : null),
    baselineLog: hasM1 ? { weight: m1.weight, bmi: m1.bmi || null, bodyage: m1.bodyage || null, date: null } : null,
    weightDiff: comp.hasProgress ? comp.weightDiff : 0,
    bmiDiff: comp.hasProgress ? comp.bmiDiff : 0,
    bodyageDiff: comp.hasProgress ? comp.bodyageDiff : 0,
    hasProgress: comp.hasProgress,
  };
}
  

// Helper: Calculate 3D Health Score (Combined Weight, Muscle, Fat Progress)
// Setup Event Listeners
function setupEventListeners() {
  // Add Employee Button
  elements.btnAddEmployee.addEventListener('click', () => {
    openModal('add');
  });

  // Close modal click triggers
  elements.btnCloseModal.addEventListener('click', closeModal);
  elements.btnCancelModal.addEventListener('click', closeModal);
  elements.employeeModal.addEventListener('click', (e) => {
    if (e.target === elements.employeeModal) closeModal();
  });

  // Form submit
  elements.employeeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveForm();
  });

  // Dynamic BMI Calculation in Modal inputs
  const hookBmiCalculation = (weightInputId, bodyageInputId, bmiInputId) => {
    const weightInput = document.getElementById(weightInputId);
    const bodyageInput = document.getElementById(bodyageInputId);
    const bmiInput = document.getElementById(bmiInputId);
    
    const update = () => {
      const height = parseFloat(elements.formHeight.value);
      const weight = parseFloat(weightInput.value);
      if (height && weight) {
        const bmi = calcBMI(weight, height);
        bmiInput.value = bmi ? bmi : '';
      } else {
        bmiInput.value = '';
      }
    };
    
    weightInput.addEventListener('input', update);
    elements.formHeight.addEventListener('input', update);
  };
  
  hookBmiCalculation('form-m1-weight', 'form-m1-bodyage', 'form-m1-bmi');
  hookBmiCalculation('form-m2-weight', 'form-m2-bodyage', 'form-m2-bmi');
  hookBmiCalculation('form-m3-weight', 'form-m3-bodyage', 'form-m3-bmi');
  hookBmiCalculation('form-m4-weight', 'form-m4-bodyage', 'form-m4-bmi');

  // Search box listener (with debounce)
  let searchTimeout;
  elements.searchBox.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      currentSearchQuery = e.target.value.trim().toLowerCase();
      currentPage = 1;
      updateUI();
    }, 200);
  });

  // Department Filter
  elements.filterDept.addEventListener('change', (e) => {
    currentFilterDept = e.target.value;
    currentPage = 1;
    updateUI();
  });

  // Activity Status Filter
  const filterActivity = document.getElementById('filter-activity');
  if (filterActivity) {
    filterActivity.addEventListener('change', (e) => {
      currentFilterActivity = e.target.value;
      currentPage = 1;
      updateUI();
    });
  }

  // Page Size selector
  elements.pageSizeSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    pageSize = val === 'all' ? 'all' : parseInt(val);
    currentPage = 1;
    updateUI();
  });





  // Export CSV
  elements.btnExportCsv.addEventListener('click', exportCSV);
  
  // Download CSV template
  elements.btnDownloadTemplate.addEventListener('click', downloadTemplateCSV);

  // Import CSV File change
  elements.csvFileInput.addEventListener('change', handleCSVImport);

  // Sorting columns
  document.getElementById('sort-name').addEventListener('click', () => handleSort('name'));
  document.getElementById('sort-w-diff').addEventListener('click', () => handleSort('weightDiff'));
  document.getElementById('sort-age-diff').addEventListener('click', () => handleSort('bodyageDiff'));

  // Photo input event listeners
  const setupPhotoInput = (inputId, previewId, hiddenInputId) => {
    const input = document.getElementById(inputId);
    const preview = document.getElementById(previewId);
    const hidden = document.getElementById(hiddenInputId);
    
    if (input) {
      input.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        showLoader(true);
        try {
          const compressedBase64 = await compressImage(file, 400, 400, 0.7);
          hidden.value = compressedBase64;
          preview.querySelector('img').src = compressedBase64;
          preview.style.display = 'block';
          showToast('โหลดรูปภาพสำเร็จ', 'success', 2000);
        } catch (err) {
          console.error(err);
          showToast('เกิดข้อผิดพลาดในการประมวลผลรูปภาพ', 'error');
        }
        showLoader(false);
      });
    }
  };
  
  setupPhotoInput('form-m1-photo-input', 'form-m1-photo-preview', 'form-m1-photo-data');
  setupPhotoInput('form-m2-photo-input', 'form-m2-photo-preview', 'form-m2-photo-data');
  setupPhotoInput('form-m3-photo-input', 'form-m3-photo-preview', 'form-m3-photo-data');
  setupPhotoInput('form-m4-photo-input', 'form-m4-photo-preview', 'form-m4-photo-data');
  setupPhotoInput('checkin-photo-input', 'checkin-photo-preview', 'checkin-photo-data');
  const closeGalleryBtn = document.getElementById('btn-close-gallery-modal');
  if (closeGalleryBtn) {
    closeGalleryBtn.addEventListener('click', window.closePhotoGallery);
  }
  const galleryModal = document.getElementById('photo-gallery-modal');
  if (galleryModal) {
    galleryModal.addEventListener('click', (e) => {
      if (e.target === galleryModal) window.closePhotoGallery();
    });
  }

  // View Switcher Button
  elements.btnToggleView.addEventListener('click', () => {
    if (currentView === 'admin') {
      switchToPersonalView();
    } else if (wellbeingSession?.identity?.canEdit) {
      switchToAdminView();
    } else {
      openPinModal();
    }
  });

  // Secret admin unlock trigger: triple-click logo opens PIN prompt even when admin button is hidden
  let logoTapCount = 0;
  let logoTapTimer = null;
  const logoGroup = document.querySelector('.logo-group');
  if (logoGroup) {
    logoGroup.addEventListener('click', () => {
      logoTapCount++;
      clearTimeout(logoTapTimer);
      if (logoTapCount >= 3) {
        logoTapCount = 0;
        elements.btnToggleView.style.display = 'inline-flex';
        if (wellbeingSession?.identity?.canEdit) {
          switchToAdminView();
        } else {
          openPinModal();
        }
      } else {
        logoTapTimer = setTimeout(() => { logoTapCount = 0; }, 1500);
      }
    });
  }

  // Personal Search Autocomplete suggestions
  const renderPersonalSuggestions = (query = '') => {
    const val = String(query || '').trim().toLowerCase();
    const matches = val
      ? employees.filter(emp => 
          (emp.name || '').toLowerCase().includes(val) || 
          (emp.department || '').toLowerCase().includes(val)
        )
      : [...employees].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'th'));

    if (matches.length > 0) {
      elements.personalSuggestions.innerHTML = '';
      matches.slice(0, 20).forEach(emp => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        div.innerHTML = `
          <span class="suggestion-name">${emp.name}</span>
          <span class="suggestion-dept">${emp.department || 'ทั่วไป'}</span>
        `;
        div.addEventListener('click', () => {
          elements.personalSearchInput.value = emp.name;
          elements.personalSuggestions.style.display = 'none';
          showPersonalProfile(emp.id);
        });
        elements.personalSuggestions.appendChild(div);
      });
      elements.personalSuggestions.style.display = 'block';
    } else {
      elements.personalSuggestions.innerHTML = `
        <div style="padding: 0.85rem 1.5rem; color: var(--text-muted); font-size: 0.9rem; font-style: italic;">
          ไม่พบรายชื่อพนักงาน
        </div>
      `;
      elements.personalSuggestions.style.display = 'block';
    }
  };

  elements.personalSearchInput.addEventListener('input', (e) => {
    renderPersonalSuggestions(e.target.value);
  });

  elements.personalSearchInput.addEventListener('focus', () => {
    renderPersonalSuggestions(elements.personalSearchInput.value);
  });

  // Click outside suggestions list to close it
  document.addEventListener('click', (e) => {
    if (!elements.personalSearchInput.contains(e.target) && !elements.personalSuggestions.contains(e.target)) {
      elements.personalSuggestions.style.display = 'none';
    }
  });

  // PIN Input digits auto-focus progression
  elements.pinDigits.forEach((input, index) => {
    input.addEventListener('input', (e) => {
      input.value = input.value.replace(/[^0-9]/g, '');
      if (input.value.length === 1) {
        if (index < 3) {
          elements.pinDigits[index + 1].focus();
        } else {
          handlePinVerification();
        }
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && input.value.length === 0 && index > 0) {
        elements.pinDigits[index - 1].focus();
      }
    });
  });

  elements.btnClosePinModal.addEventListener('click', closePinModal);
  elements.btnSubmitPin.addEventListener('click', handlePinVerification);

  // Theme Toggle Button
  const btnToggleTheme = document.getElementById('btn-toggle-theme');
  if (btnToggleTheme) {
    btnToggleTheme.addEventListener('click', () => {
      document.body.classList.toggle('dark-theme');
      const isDark = document.body.classList.contains('dark-theme');
      console.log("Theme toggled by user. Active theme:", isDark ? "dark" : "light");
      localStorage.setItem('pfig-theme', isDark ? 'dark' : 'light');
      updateThemeButtonIcon();
    });
  }

  // Open Calculator modal
  if (elements.btnOpenCalculator) {
    elements.btnOpenCalculator.addEventListener('click', () => {
      elements.calculatorModal.classList.add('active');
      runCalculatorCalculation();
    });
  }

  // Close Calculator modal
  if (elements.btnCloseCalcModal) {
    elements.btnCloseCalcModal.addEventListener('click', () => {
      elements.calculatorModal.classList.remove('active');
    });
  }

  if (elements.calculatorModal) {
    elements.calculatorModal.addEventListener('click', (e) => {
      if (e.target === elements.calculatorModal) {
        elements.calculatorModal.classList.remove('active');
      }
    });
  }

  // Reset Calculator values
  if (elements.btnResetCalc) {
    elements.btnResetCalc.addEventListener('click', () => {
      elements.calcHeight.value = 170;
      elements.calcM1Weight.value = 80;
      elements.calcM1Muscle.value = 32;
      elements.calcM1Fat.value = 28;
      elements.calcLatestWeight.value = 72;
      elements.calcLatestMuscle.value = 35;
      elements.calcLatestFat.value = 22;
      runCalculatorCalculation();
    });
  }

  // Real-time calculation on typing/changing
  const calcInputs = [
    elements.calcGender,
    elements.calcHeight,
    elements.calcM1Weight,
    elements.calcM1Muscle,
    elements.calcM1Fat,
    elements.calcLatestWeight,
    elements.calcLatestMuscle,
    elements.calcLatestFat
  ];
  calcInputs.forEach(input => {
    if (input) {
      input.addEventListener('input', runCalculatorCalculation);
    }
  });
}

// Update Theme Button Text/Icon
function updateThemeButtonIcon() {
  const btn = document.getElementById('btn-toggle-theme');
  if (!btn) return;
  const isDark = document.body.classList.contains('dark-theme');
  btn.innerHTML = isDark ? '☀️ ธีมสว่าง' : '🌙 ธีมมืด';
}



// Handling Column Sorts
function handleSort(field, order) {
  if (order) {
    currentSortField = field;
    currentSortOrder = order;
  } else if (currentSortField === field) {
    currentSortOrder = currentSortOrder === 'asc' ? 'desc' : 'asc';
  } else {
    currentSortField = field;
    currentSortOrder = field === 'name' ? 'asc' : 'desc'; // Default desc for numeric changes (higher loss is top)
  }
  
  currentPage = 1;
  document.getElementById('admin-sort').value = currentSortField + ':' + currentSortOrder;
  // Update header indicator classes
  document.querySelectorAll('th.sortable').forEach(th => {
    th.classList.remove('sort-asc', 'sort-desc');
  });
  
  const activeTh = document.getElementById(`sort-${field === 'weightDiff' ? 'w-diff' : field === 'bodyageDiff' ? 'age-diff' : 'name'}`);
  if (activeTh) {
    activeTh.classList.add(currentSortOrder === 'asc' ? 'sort-asc' : 'sort-desc');
  }
  
  updateUI();
}

// Fetch Filtered and Sorted list of employees
function getFilteredAndSortedEmployees() {
  let list = [...employees];
  if (currentSearchQuery) {
    list = list.filter(emp => (emp.name || '').toLowerCase().includes(currentSearchQuery) || (emp.department || '').toLowerCase().includes(currentSearchQuery));
  }
  if (currentFilterDept) {
    list = list.filter(emp => emp.department === currentFilterDept);
  }
  if (currentFilterActivity === 'has-logs') {
    list = list.filter(emp => getEmployeeHealthSummary(emp).totalLogs > 0);
  } else if (currentFilterActivity === 'no-logs') {
    list = list.filter(emp => getEmployeeHealthSummary(emp).totalLogs === 0);
  } else if (currentFilterActivity === 'normal-bmi') {
    list = list.filter(emp => {
      const summary = getEmployeeHealthSummary(emp);
      const bmi = summary.latestLog?.bmi;
      return bmi && bmi >= 18.5 && bmi <= 22.9;
    });
  }
  list.sort((a, b) => {
    let valA, valB;
    if (currentSortField === 'name') {
      valA = (a.name || '').toLowerCase();
      valB = (b.name || '').toLowerCase();
      if (valA < valB) return currentSortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return currentSortOrder === 'asc' ? 1 : -1;
      return 0;
    }
    const summaryA = getEmployeeHealthSummary(a);
    const summaryB = getEmployeeHealthSummary(b);
    if (currentSortField === 'weightDiff') {
      valA = summaryA.hasProgress ? summaryA.weightDiff : 999;
      valB = summaryB.hasProgress ? summaryB.weightDiff : 999;
    } else if (currentSortField === 'bodyageDiff') {
      valA = summaryA.hasProgress ? summaryA.bodyageDiff : 999;
      valB = summaryB.hasProgress ? summaryB.bodyageDiff : 999;
    }
    return currentSortOrder === 'asc' ? valA - valB : valB - valA;
  });
  return list;
}
  

// Update UI elements, tables, stats widgets, and charts
function updateUI() {
  const filtered = getFilteredAndSortedEmployees();
  
  // Update Department dropdown filter options
  populateDepartmentFilter();
  
  // Update Dashboard summary widgets
  calculateWidgets();

  // Modern Admin Monitoring Charts
  renderAdminTrendChart();
  renderBmiDistribution();
  renderDepartmentStats();

  // Render Table
  renderTable(filtered);
}

// Dynamically populate department dropdown based on available departments in DB
function populateDepartmentFilter() {
  const predefined = ['Corporate', 'Finance & Acc', 'Logistics', 'Sales', 'Executive'];
  const dbDepts = employees.map(emp => emp.department).filter(Boolean);
  const depts = [...new Set([...predefined, ...dbDepts])].sort();
  
  // Save current selection value
  const currentVal = elements.filterDept.value;
  
  // Re-populate options
  elements.filterDept.innerHTML = '<option value="">ทุกแผนก</option>';
  depts.forEach(dept => {
    const option = document.createElement('option');
    option.value = dept;
    option.textContent = dept;
    elements.filterDept.appendChild(option);
  });
  
  // Restore value if still present in selection
  if (depts.includes(currentVal)) {
    elements.filterDept.value = currentVal;
  } else {
    elements.filterDept.value = '';
    currentFilterDept = '';
  }
}

// Compute statistics widgets values
function calculateWidgets() {
  const total = employees.length;
  elements.totalEmployees.textContent = `${total} คน`;
  
  let totalLogsCompanyWide = 0;
  let activeEmployeesCount = 0;
  let latestWeightsSum = 0;
  let latestWeightsCount = 0;
  let baselineWeightsSum = 0;
  let latestBmiSum = 0;
  let latestBmiCount = 0;
  let normalBmiCount = 0;
  let totalBodyageSum = 0;
  let totalBodyageCount = 0;

  employees.forEach(emp => {
    const summary = getEmployeeHealthSummary(emp);
    if (summary.totalLogs > 0) {
      activeEmployeesCount++;
      totalLogsCompanyWide += summary.totalLogs;
    }
    if (summary.latestLog && summary.latestLog.weight) {
      latestWeightsSum += summary.latestLog.weight;
      latestWeightsCount++;
      if (summary.latestLog.bmi) {
        latestBmiSum += summary.latestLog.bmi;
        latestBmiCount++;
        if (summary.latestLog.bmi >= 18.5 && summary.latestLog.bmi <= 22.9) {
          normalBmiCount++;
        }
      }
      if (summary.latestLog.bodyage) {
        totalBodyageSum += summary.latestLog.bodyage;
        totalBodyageCount++;
      }
      if (summary.baselineLog && summary.baselineLog.weight) {
        baselineWeightsSum += summary.baselineLog.weight;
      }
    }

  });

  const totalSubtextEl = document.getElementById('stat-total-subtext');
  if (totalSubtextEl) {
    const activePct = total > 0 ? Math.round((activeEmployeesCount / total) * 100) : 0;
    totalSubtextEl.textContent = `บันทึกข้อมูลแล้ว ${activeEmployeesCount} คน (${activePct}%)`;
  }

  const statTotalLogsEl = document.getElementById('stat-total-logs');
  const statLogsSubtextEl = document.getElementById('stat-logs-subtext');
  if (statTotalLogsEl) {
    statTotalLogsEl.textContent = `${totalLogsCompanyWide} ครั้ง`;
  }
  if (statLogsSubtextEl) {
    const avgLogs = activeEmployeesCount > 0 ? (totalLogsCompanyWide / activeEmployeesCount).toFixed(1) : '0';
    statLogsSubtextEl.textContent = `เฉลี่ย ${avgLogs} บันทึก / คน`;
  }

  if (latestWeightsCount > 0) {
    const avgCurrentWeight = (latestWeightsSum / latestWeightsCount).toFixed(1);
    elements.avgWeightLoss.textContent = `${avgCurrentWeight} kg`;

    const avgBaselineWeight = (baselineWeightsSum / (latestWeightsCount || 1));
    const avgDiff = (latestWeightsSum / latestWeightsCount) - avgBaselineWeight;
    const diffSign = avgDiff < 0 ? '↓ ' : (avgDiff > 0 ? '↑ ' : '');
    elements.weightTrend.innerHTML = `<span class="${avgDiff <= 0 ? 'widget-trend-down' : 'widget-trend-up'}">${diffSign}${Math.abs(avgDiff).toFixed(1)} kg</span> เทียบจากบันทึกแรก`;

    const normalPct = latestBmiCount > 0 ? Math.round((normalBmiCount / latestBmiCount) * 100) : 0;
    elements.avgBmiLoss.textContent = `${normalPct}% (${normalBmiCount} คน)`;

    const avgBmiVal = latestBmiCount > 0 ? (latestBmiSum / latestBmiCount).toFixed(1) : '0.0';
    const avgBodyageVal = totalBodyageCount > 0 ? Math.round(totalBodyageSum / totalBodyageCount) : 0;
    elements.bmiTrend.innerHTML = `<span class="widget-trend-down">BMI เฉลี่ย: ${avgBmiVal}</span> • อายุร่างกายเฉลี่ย: ${avgBodyageVal} ปี`;
  } else {
    elements.avgWeightLoss.textContent = '0.0 kg';
    elements.weightTrend.innerHTML = '<span class="widget-trend-down">0.0 kg</span> เทียบจากเริ่มต้น';
    elements.avgBmiLoss.textContent = '0% (0 คน)';
    elements.bmiTrend.innerHTML = '<span class="widget-trend-down">BMI เฉลี่ย: 0.0</span>';
  }

}

// Render Company Health Trend SVG Monitor
function renderAdminTrendChart() {
  const container = document.getElementById('admin-trend-chart-container');
  if (!container) return;

  const dateMap = new Map();
  const tracker = getHealthTracker();

  employees.forEach(emp => {
    let logs = [];
    if (tracker && typeof tracker.normalizeEmployeeTimeline === 'function') {
      logs = tracker.normalizeEmployeeTimeline(emp)?.months?.logs || [];
    } else if (emp.months) {
      ['m1', 'm2', 'm3', 'm4'].forEach(m => {
        if (emp.months[m]?.weight) logs.push(emp.months[m]);
      });
    }

    logs.forEach(l => {
      const w = Number(l.weight);
      if (!w || w <= 0) return;
      const d = String(l.date || '').slice(0, 7) || '2026-01';
      if (!dateMap.has(d)) {
        dateMap.set(d, { totalWeight: 0, count: 0, totalBmi: 0, bmiCount: 0 });
      }
      const entry = dateMap.get(d);
      entry.totalWeight += w;
      entry.count++;
      if (l.bmi) {
        entry.totalBmi += Number(l.bmi);
        entry.bmiCount++;
      }
    });
  });

  const sortedDates = [...dateMap.keys()].sort();
  if (sortedDates.length === 0) {
    container.innerHTML = `
      <div style="padding: 2.5rem 1rem; text-align: center; color: var(--text-muted); font-size: 0.9rem;">
        <div style="font-size: 1.8rem; margin-bottom: 0.5rem;">📊</div>
        <p>ยังไม่มีบันทึกข้อมูลสุขภาพของพนักงานในระบบ</p>
        <span style="font-size: 0.8rem;">เลือกพนักงานด้านล่างแล้วกด <strong>"+ บันทึกแทน"</strong> เพื่อเริ่มต้นเก็บข้อมูล</span>
      </div>
    `;
    return;
  }

  const points = sortedDates.map(d => {
    const item = dateMap.get(d);
    return {
      date: d,
      avgWeight: Number((item.totalWeight / item.count).toFixed(1)),
      avgBmi: item.bmiCount > 0 ? Number((item.totalBmi / item.bmiCount).toFixed(1)) : null,
      count: item.count,
    };
  });

  const svgWidth = 600;
  const svgHeight = 200;
  const padLeft = 45;
  const padRight = 35;
  const padTop = 30;
  const padBottom = 40;

  const weights = points.map(p => p.avgWeight);
  const minW = Math.floor(Math.min(...weights) - 1.5);
  const maxW = Math.ceil(Math.max(...weights) + 1.5);
  const wRange = (maxW - minW) || 1;

  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  const coords = points.map((p, idx) => {
    const x = points.length === 1 ? padLeft + chartW / 2 : padLeft + (idx / (points.length - 1)) * chartW;
    const y = padTop + chartH - ((p.avgWeight - minW) / wRange) * chartH;
    return { x, y, ...p };
  });

  const pathD = coords.reduce((acc, pt, idx) => {
    return idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
  }, '');

  const areaD = coords.length > 1
    ? `${pathD} L ${coords[coords.length - 1].x} ${padTop + chartH} L ${coords[0].x} ${padTop + chartH} Z`
    : '';

  const dotsHtml = coords.map(pt => `
    <g class="chart-point-group">
      <circle cx="${pt.x}" cy="${pt.y}" r="5" fill="var(--primary)" stroke="var(--bg-card)" stroke-width="2"/>
      <text x="${pt.x}" y="${pt.y - 10}" fill="var(--text-main)" font-size="11" font-weight="600" text-anchor="middle">${pt.avgWeight} kg</text>
      <text x="${pt.x}" y="${padTop + chartH + 20}" fill="var(--text-muted)" font-size="10" text-anchor="middle">${pt.date}</text>
    </g>
  `).join('');

  container.innerHTML = `
    <div style="width: 100%; overflow-x: auto;">
      <svg viewBox="0 0 ${svgWidth} ${svgHeight}" style="width: 100%; min-width: 320px; height: auto; display: block;">
        <defs>
          <linearGradient id="adminTrendGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.25"/>
            <stop offset="100%" stop-color="var(--primary)" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        <line x1="${padLeft}" y1="${padTop}" x2="${svgWidth - padRight}" y2="${padTop}" stroke="var(--border-color)" stroke-dasharray="3,3" opacity="0.6"/>
        <line x1="${padLeft}" y1="${padTop + chartH / 2}" x2="${svgWidth - padRight}" y2="${padTop + chartH / 2}" stroke="var(--border-color)" stroke-dasharray="3,3" opacity="0.6"/>
        <line x1="${padLeft}" y1="${padTop + chartH}" x2="${svgWidth - padRight}" y2="${padTop + chartH}" stroke="var(--border-color)" opacity="0.8"/>
        
        <text x="${padLeft - 8}" y="${padTop + 4}" fill="var(--text-muted)" font-size="10" text-anchor="end">${maxW}kg</text>
        <text x="${padLeft - 8}" y="${padTop + chartH + 4}" fill="var(--text-muted)" font-size="10" text-anchor="end">${minW}kg</text>

        ${areaD ? `<path d="${areaD}" fill="url(#adminTrendGrad)"/>` : ''}
        ${pathD ? `<path d="${pathD}" fill="none" stroke="var(--primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${dotsHtml}
      </svg>
    </div>
  `;
}

// Render BMI Distribution Breakdown
function renderBmiDistribution() {
  const container = document.getElementById('admin-bmi-distribution-container');
  if (!container) return;

  let totalWithBmi = 0;
  const counts = {
    underweight: 0,
    normal: 0,
    overweight: 0,
    obese: 0,
  };

  employees.forEach(emp => {
    const summary = getEmployeeHealthSummary(emp);
    const bmi = summary.latestLog?.bmi;
    if (bmi && Number(bmi) > 0) {
      totalWithBmi++;
      if (bmi < 18.5) counts.underweight++;
      else if (bmi <= 22.9) counts.normal++;
      else if (bmi <= 24.9) counts.overweight++;
      else counts.obese++;
    }
  });

  const tiers = [
    { key: 'normal', label: 'สมส่วน (สุขภาพดี)', range: 'BMI 18.5 - 22.9', color: '#10b981', count: counts.normal },
    { key: 'overweight', label: 'น้ำหนักเกิน (ท้วม)', range: 'BMI 23.0 - 24.9', color: '#f59e0b', count: counts.overweight },
    { key: 'obese', label: 'ภาวะอ้วน', range: 'BMI ≥ 25.0', color: '#ef4444', count: counts.obese },
    { key: 'underweight', label: 'น้ำหนักต่ำกว่าเกณฑ์', range: 'BMI < 18.5', color: '#38bdf8', count: counts.underweight },
  ];

  if (totalWithBmi === 0) {
    container.innerHTML = `
      <div style="padding: 2rem 1rem; text-align: center; color: var(--text-muted); font-size: 0.85rem;">
        ยังไม่มีข้อมูลดัชนีมวลกายในระบบ
      </div>
    `;
    return;
  }

  container.innerHTML = tiers.map(t => {
    const pct = totalWithBmi > 0 ? Math.round((t.count / totalWithBmi) * 100) : 0;
    return `
      <div class="bmi-tier-item">
        <div class="bmi-tier-header">
          <div class="bmi-tier-title">
            <span class="bmi-tier-dot" style="background: ${t.color};"></span>
            <span>${t.label}</span>
            <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: normal;">(${t.range})</span>
          </div>
          <div class="bmi-tier-count"><strong>${pct}%</strong> (${t.count} คน)</div>
        </div>
        <div class="bmi-tier-bar-bg">
          <div class="bmi-tier-bar-fill" style="width: ${pct}%; background: ${t.color};"></div>
        </div>
      </div>
    `;
  }).join('');
}

// Render Department Overview
function renderDepartmentStats() {
  const container = document.getElementById('admin-department-grid');
  if (!container) return;

  const deptMap = new Map();

  employees.forEach(emp => {
    const d = emp.department || 'ไม่ระบุแผนก';
    if (!deptMap.has(d)) {
      deptMap.set(d, { name: d, count: 0, recordedCount: 0, totalWeight: 0, weightCount: 0, totalBmi: 0, bmiCount: 0, normalBmiCount: 0 });
    }
    const dept = deptMap.get(d);
    dept.count++;
    const summary = getEmployeeHealthSummary(emp);
    if (summary.totalLogs > 0) {
      dept.recordedCount++;
    }
    if (summary.latestLog && summary.latestLog.weight) {
      dept.totalWeight += summary.latestLog.weight;
      dept.weightCount++;
      if (summary.latestLog.bmi) {
        dept.totalBmi += summary.latestLog.bmi;
        dept.bmiCount++;
        if (summary.latestLog.bmi >= 18.5 && summary.latestLog.bmi <= 22.9) {
          dept.normalBmiCount++;
        }
      }
    }
  });

  const depts = [...deptMap.values()].sort((a, b) => b.count - a.count);
  if (depts.length === 0) {
    container.innerHTML = `<div style="color:var(--text-muted); padding:1rem;">ยังไม่มีข้อมูลแผนก</div>`;
    return;
  }

  container.innerHTML = depts.map(d => {
    const avgW = d.weightCount > 0 ? (d.totalWeight / d.weightCount).toFixed(1) + ' kg' : '-';
    const avgBmi = d.bmiCount > 0 ? (d.totalBmi / d.bmiCount).toFixed(1) : '-';
    const normalPct = d.bmiCount > 0 ? Math.round((d.normalBmiCount / d.bmiCount) * 100) + '%' : '-';
    const participationPct = Math.round((d.recordedCount / d.count) * 100);

    return `
      <div class="dept-card">
        <div class="dept-card-name">
          <span>${d.name}</span>
          <span style="font-size: 0.78rem; font-weight: normal; color: var(--text-muted);">${d.count} คน</span>
        </div>
        <div class="dept-card-stats">
          <div class="dept-card-stat-row">
            <span>บันทึกแล้ว:</span>
            <strong>${d.recordedCount}/${d.count} (${participationPct}%)</strong>
          </div>
          <div class="dept-card-stat-row">
            <span>น.น. เฉลี่ย:</span>
            <strong>${avgW}</strong>
          </div>
          <div class="dept-card-stat-row">
            <span>BMI เฉลี่ย:</span>
            <strong>${avgBmi}</strong>
          </div>
          <div class="dept-card-stat-row">
            <span>เกณฑ์สมส่วน:</span>
            <strong style="color: var(--primary-light);">${normalPct}</strong>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Render Table Rows with Pagination
function setAdminPanel(panelId) {
  document.querySelectorAll('.admin-switch button').forEach(button => {
    const id = button.getAttribute('aria-controls');
    const selected = id === panelId;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
    document.getElementById(id).hidden = !selected;
  });
}

function resetAdminFilters() {
  const search = document.getElementById('search-box');
  search.value = currentSearchQuery = '';
  elements.filterDept.value = currentFilterDept = '';
  document.getElementById('filter-activity').value = currentFilterActivity = 'all';
  currentPage = 1;
  updateUI();
  search.focus();
}

function renderTable(filteredEmployees) {
  document.getElementById('admin-count').textContent = `${filteredEmployees.length} จาก ${employees.length} คน`;
  document.getElementById('admin-clear').hidden = !employees.length;
  elements.tableBody.innerHTML = '';
  if (filteredEmployees.length === 0) {
    elements.emptyState.style.display = 'flex';
    elements.paginationSummary.textContent = 'กำลังแสดงผล 0 - 0 จากทั้งหมด 0 คน';
    elements.paginationButtons.innerHTML = '';
    return;
  }
  elements.emptyState.style.display = 'none';
  const totalItems = filteredEmployees.length;
  let itemsToShow = filteredEmployees;
  if (pageSize !== 'all') {
    const totalPages = Math.ceil(totalItems / pageSize);
    if (currentPage > totalPages) currentPage = totalPages || 1;
    const startIdx = (currentPage - 1) * pageSize;
    const endIdx = startIdx + pageSize;
    itemsToShow = filteredEmployees.slice(startIdx, endIdx);
    elements.paginationSummary.textContent = `กำลังแสดงผล ${startIdx + 1} - ${Math.min(endIdx, totalItems)} จากทั้งหมด ${totalItems} คน`;
    renderPaginationControls(totalPages);
  } else {
    elements.paginationSummary.textContent = `กำลังแสดงผล 1 - ${totalItems} จากทั้งหมด ${totalItems} คน`;
    elements.paginationButtons.innerHTML = '';
  }

  itemsToShow.forEach(emp => {
    const summary = getEmployeeHealthSummary(emp);
    const tr = document.createElement('tr');

    // Col 1: Employee Name & Avatar & link
    const tdName = document.createElement('td');
    const initials = (emp.name || 'พ').trim().slice(0, 2);
    tdName.innerHTML = `
      <div class="td-emp-flex">
        <div class="td-avatar" title="${emp.name}">${initials}</div>
        <div>
          <div class="td-name td-name-link" onclick="openEmployeeTrackerAsAdmin('${emp.id}')" title="เปิดสมุดบันทึกสุขภาพของ ${emp.name}">${emp.name}</div>
        </div>
      </div>
    `;
    tr.appendChild(tdName);

    // Col 2: Age & Height
    const tdAge = document.createElement('td');
    tdAge.innerHTML = `<div>${emp.age || '-'} ปี</div><div class="td-subtitle">${emp.height || '-'} ซม.</div>`;
    tr.appendChild(tdAge);

    // Col 3: Department
    const tdDept = document.createElement('td');
    tdDept.innerHTML = `<span class="badge-dept">${emp.department || 'ทั่วไป'}</span>`;
    tr.appendChild(tdDept);

    // Col 4: Latest health record
    const tdLatest = document.createElement('td');
    if (summary.latestLog && summary.latestLog.weight) {
      const l = summary.latestLog;
      const b = summary.baselineLog;
      const bmiText = l.bmi ? `BMI ${l.bmi}` : '-';
      const dateText = l.date ? l.date : 'ล่าสุด';
      const hasMultiple = summary.totalLogs > 1 && b && b.weight;
      tdLatest.innerHTML = `
        <div><strong>${l.weight} kg</strong> <span style="font-size:0.8rem; color:var(--text-muted);">(${bmiText})</span></div>
        <div class="td-subtitle">${dateText}${hasMultiple ? ` · จาก ${b.weight} kg` : ''}</div>
      `;
    } else {
      tdLatest.innerHTML = `<span style="color:var(--text-muted); font-size:0.85rem; font-style:italic;">ยังไม่มีข้อมูล</span>`;
    }
    tr.appendChild(tdLatest);

    // Col 5: Progress diff
    const tdDiff = document.createElement('td');
    if (summary.hasProgress && summary.weightDiff !== null && summary.weightDiff !== undefined) {
      const wDiff = summary.weightDiff;
      const isLoss = wDiff < 0;
      const isGain = wDiff > 0;
      const badgeClass = isLoss ? 'metric-badge-improved' : (isGain ? 'metric-badge-worsened' : 'metric-badge-neutral');
      const wText = isLoss ? `↓ ${Math.abs(wDiff)}` : (isGain ? `↑ ${wDiff}` : '0.0');
      const aDiff = summary.bodyageDiff;
      const aText = aDiff < 0 ? `ลด ${Math.abs(aDiff)} ปี` : (aDiff > 0 ? `เพิ่ม ${aDiff} ปี` : 'คงที่');
      tdDiff.innerHTML = `
        <span class="metric-badge ${badgeClass}">${wText} kg</span>
        <div class="td-subtitle">อายุร่างกาย: ${aText}</div>
      `;
    } else {
      tdDiff.innerHTML = `<span style="color:var(--text-muted);">-</span>`;
    }
    tr.appendChild(tdDiff);

    // Col 6: History & Streak
    const tdHistory = document.createElement('td');
    const logCount = summary.totalLogs;
    const streak = summary.streakCount;
    const streakHtml = streak > 1 ? `<div class="td-subtitle">ต่อเนื่อง ${streak} สัปดาห์</div>` : '';
    tdHistory.innerHTML = `
      <div>${logCount} บันทึก</div>${streakHtml}
    `;
    tr.appendChild(tdHistory);

    // Col 7: Actions
    const tdAction = document.createElement('td');
    tdAction.style.textAlign = 'right';
    tdAction.innerHTML = `
      <div class="action-buttons" style="justify-content: flex-end;">
        <button class="btn-icon btn-icon-tracker" onclick="openEmployeeTrackerAsAdmin('${emp.id}', true)" title="เปิดบันทึกข้อมูลร่างกายใหม่แทน ${emp.name}">บันทึกแทน</button>
        <button class="btn-icon btn-icon-view" onclick="openEmployeeTrackerAsAdmin('${emp.id}')" title="ดูโปรไฟล์สุขภาพของ ${emp.name}">ดูโปรไฟล์</button>
        <button class="btn-icon btn-icon-edit" onclick="openModal('edit','${emp.id}')" title="แก้ไขข้อมูลพื้นฐาน">แก้ไข</button>
        <button class="btn-icon btn-icon-delete" onclick="deleteEmployee('${emp.id}')" title="ลบข้อมูล">ลบ</button>
      </div>
    `;
    tr.appendChild(tdAction);

    elements.tableBody.appendChild(tr);
  });
}

// Render pagination buttons controls
function renderPaginationControls(totalPages) {
  elements.paginationButtons.innerHTML = '';
  
  // Previous button
  const prevBtn = document.createElement('button');
  prevBtn.className = 'pagination-btn';
  prevBtn.innerHTML = '&laquo;';
  prevBtn.disabled = currentPage === 1;
  prevBtn.addEventListener('click', () => {
    currentPage--;
    updateUI();
  });
  elements.paginationButtons.appendChild(prevBtn);
  
  // Page number buttons
  const startPage = Math.max(1, currentPage - 2);
  const endPage = Math.min(totalPages, startPage + 4);
  
  for (let i = startPage; i <= endPage; i++) {
    const pageBtn = document.createElement('button');
    pageBtn.className = `pagination-btn ${i === currentPage ? 'pagination-active' : ''}`;
    pageBtn.textContent = i;
    pageBtn.addEventListener('click', () => {
      currentPage = i;
      updateUI();
    });
    elements.paginationButtons.appendChild(pageBtn);
  }
  
  // Next button
  const nextBtn = document.createElement('button');
  nextBtn.className = 'pagination-btn';
  nextBtn.innerHTML = '&raquo;';
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.addEventListener('click', () => {
    currentPage++;
    updateUI();
  });
  elements.paginationButtons.appendChild(nextBtn);
}

function openModal(mode, id = null) {
  modalMode = mode;
  elements.employeeForm.reset();
  const stages = [1, 2, 3, 4];
  if (mode === 'add') {
    elements.modalHeadline.textContent = 'เพิ่มข้อมูลพนักงานใหม่';
    elements.formId.value = '';
    stages.forEach(stage => {
      document.getElementById(`form-m${stage}-bmi`).value = '';
      removePhoto(stage);
    });
  } else {
    elements.modalHeadline.textContent = 'แก้ไขข้อมูลพนักงาน';
    const emp = employees.find(e => e.id === id);
    if (!emp) { showToast('ไม่พบข้อมูลพนักงานที่ต้องการแก้ไข', 'error'); return; }
    elements.formId.value = emp.id;
    elements.formName.value = emp.name;
    elements.formDept.value = emp.department;
    elements.formEntraOid.value = emp.entra_oid || '';
    elements.formAge.value = emp.age;
    elements.formHeight.value = emp.height;
    stages.forEach(stage => {
      const measurement = emp.months[`m${stage}`] || {};
      elements[`formM${stage}Weight`].value = measurement.weight || '';
      elements[`formM${stage}Bodyage`].value = measurement.bodyage || '';
      elements[`formM${stage}Bmi`].value = measurement.bmi || calcBMI(measurement.weight, emp.height) || '';
      elements[`formM${stage}Muscle`].value = measurement.muscle || '';
      elements[`formM${stage}Fat`].value = measurement.fat || '';
      const photo = document.getElementById(`form-m${stage}-photo-data`);
      const preview = document.getElementById(`form-m${stage}-photo-preview`);
      if (measurement.photo) {
        photo.value = measurement.photo;
        preview.querySelector('img').src = measurement.photo;
        preview.style.display = 'block';
      } else removePhoto(stage);
    });
  }
  const trackerBtn = document.getElementById('btn-modal-open-tracker');
  if (trackerBtn) {
    trackerBtn.style.display = mode === 'edit' ? 'inline-flex' : 'none';
  }
  elements.employeeModal.classList.add('active');
}

// Open Check-in Modal from Employee Edit Modal shortcut
window.openCheckinFromEditModal = function() {
  const empId = elements.formId.value;
  if (!empId) return;
  closeModal();
  openEmployeeTrackerAsAdmin(empId, true);
};

// Close Modal
function closeModal() {
  elements.employeeModal.classList.remove('active');
}

// Save Form Data (Add or Edit)
async function saveForm() {
  const name = elements.formName.value.trim();
  const department = elements.formDept.value.trim();
  const entra_oid = elements.formEntraOid.value.trim() || null;
  const age = parseInt(elements.formAge.value);
  const height = parseInt(elements.formHeight.value);
  const readMeasurement = stage => {
    const weight = parseFloat(elements[`formM${stage}Weight`].value);
    const bodyage = parseInt(elements[`formM${stage}Bodyage`].value);
    const muscle = parseFloat(elements[`formM${stage}Muscle`].value);
    const fat = parseFloat(elements[`formM${stage}Fat`].value);
    const photo = document.getElementById(`form-m${stage}-photo-data`).value || null;
    if (isNaN(weight) || isNaN(bodyage)) return photo ? { weight: null, bodyage: null, bmi: null, muscle: null, fat: null, photo } : null;
    return { weight, bodyage, bmi: calcBMI(weight, height), muscle: isNaN(muscle) ? null : muscle, fat: isNaN(fat) ? null : fat, photo };
  };
  const editingId = elements.formId.value;
  const existingEmp = modalMode === 'edit' ? employees.find(e => e.id === editingId) : null;
  const existingMonths = (existingEmp && existingEmp.months) ? existingEmp.months : {};
  const months = {
    ...existingMonths,
    m1: readMeasurement(1),
    m2: readMeasurement(2),
    m3: readMeasurement(3),
    m4: readMeasurement(4)
  };
  const existingGender = existingMonths.gender;
  if (existingGender) months.gender = existingGender;
  showLoader(true);
  try {
    const payload = { name, department, age, height, months, entra_oid };
    const path = modalMode === 'add' ? '/api/employees' : `/api/employees?id=${encodeURIComponent(editingId)}`;
    await wellbeingApiRequest(path, { method: modalMode === 'add' ? 'POST' : 'PATCH', body: JSON.stringify(payload) });
    showToast(modalMode === 'add' ? 'เพิ่มพนักงานสำเร็จเรียบร้อย' : 'อัปเดตข้อมูลพนักงานสำเร็จ', 'success');
    await loadData(); updateUI(); closeModal();
  } catch (err) {
    console.error(err); showToast('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์', 'error');
  } finally { showLoader(false); }
}


// Delete Employee record
async function deleteEmployee(id) {
  const emp = employees.find(e => e.id === id);
  if (!emp) return;
  
  if (confirm(`คุณต้องการลบข้อมูลของ ${emp.name} ใช่หรือไม่?`)) {
    showLoader(true);
    try {
      await wellbeingApiRequest(`/api/employees?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      const error = null;
        
      if (error) {
        showToast('เกิดข้อผิดพลาดในการลบข้อมูล: ' + error.message, 'error');
        console.error(error);
      } else {
        showToast('ลบข้อมูลพนักงานเรียบร้อย', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('เกิดข้อผิดพลาดในการสื่อสารกับเซิร์ฟเวอร์', 'error');
    }
    await loadData();
    updateUI();
    showLoader(false);
  }
}

// Toast Notifications helper
function showToast(message, type = 'info', duration = 3500) {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span>
    <div>${message}</div>
  `;
  
  elements.toastWrapper.appendChild(toast);
  
  // Trigger animation next frame
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);
  
  // Remove toast after duration
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, duration);
}

// Export Database to CSV
function csvColumns() {
  const headers = ['ชื่อ-นามสกุล', 'แผนก', 'อายุจริง', 'ส่วนสูง'];
  for (let stage = 1; stage <= 4; stage++) headers.push(`น้ำหนัก ครั้งที่ ${stage}`, `อายุร่างกาย ครั้งที่ ${stage}`, `กล้ามเนื้อ% ครั้งที่ ${stage}`, `ไขมัน% ครั้งที่ ${stage}`);
  return headers;
}

function csvLine(values) {
  return values.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',');
}

function csvRowForEmployee(emp) {
  const row = [emp.name, emp.department, emp.age, emp.height];
  for (let stage = 1; stage <= 4; stage++) {
    const measurement = emp.months[`m${stage}`] || {};
    row.push(measurement.weight || '', measurement.bodyage || '', measurement.muscle || '', measurement.fat || '');
  }
  return row;
}

function exportCSV() {
  if (employees.length === 0) { showToast('ไม่มีข้อมูลพนักงานสำหรับส่งออก', 'error'); return; }
  let csvContent = '\ufeff' + csvLine(csvColumns()) + '\n';
  employees.forEach(emp => { csvContent += csvLine(csvRowForEmployee(emp)) + '\n'; });
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob); const link = document.createElement('a');
  link.setAttribute('href', url); link.setAttribute('download', `PFIG_WellBeing_Data_${new Date().toISOString().slice(0,10)}.csv`);
  document.body.appendChild(link); link.click(); document.body.removeChild(link); showToast('ส่งออกไฟล์ CSV สำเร็จ!', 'success');
}

function downloadTemplateCSV() {
  const examples = [
    ['John Doe', 'Sales', 30, 175, 85.5, 42, 32.5, 28.4, 83, 40, 33, 27, 81, 39, 33.5, 26.5, 79.5, 38, 34, 25.8],
    ['Jane Smith', 'Finance', 28, 160, 65, 32, 25, 35.5, 64, 31, 25.5, 34, 63, 30, 26, 33.2, 62.1, 30, 26, 32.8]
  ];
  const csvContent = '\ufeff' + csvLine(csvColumns()) + '\n' + examples.map(csvLine).join('\n') + '\n';
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }); const url = URL.createObjectURL(blob); const link = document.createElement('a');
  link.setAttribute('href', url); link.setAttribute('download', 'PFIG_WellBeing_Template.csv'); document.body.appendChild(link); link.click(); document.body.removeChild(link); showToast('ดาวน์โหลดตัวอย่างไฟล์สำเร็จ นำไปกรอกและอัปโหลดได้ทันที', 'success');
}

// Import CSV File and Parse
function handleCSVImport(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => parseCSV(e.target.result);
  reader.readAsText(file, 'UTF-8');
  if (elements.csvFileInput) elements.csvFileInput.value = '';
}

window.exportCSV = exportCSV;
window.downloadTemplateCSV = downloadTemplateCSV;
window.handleCSVImport = handleCSVImport;

async function parseCSV(text) {
  const lines = text.replace(/^\ufeff/, '').split(/\r\n|\n/);
  if (lines.length < 2) { showToast('ไฟล์ CSV ไม่มีข้อมูลเพียงพอ', 'error'); return; }
  let successCount = 0; let errorCount = 0; const importedList = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim(); if (!line) continue;
    const columns = []; let insideQuotes = false; let currentColumn = '';
    for (const char of line) { if (char === '"') insideQuotes = !insideQuotes; else if (char === ',' && !insideQuotes) { columns.push(currentColumn.trim()); currentColumn = ''; } else currentColumn += char; }
    columns.push(currentColumn.trim());
    if (columns.length < 8) { errorCount++; continue; }
    const name = columns[0].replace(/^"|"$/g, '').trim(); const department = columns[1].replace(/^"|"$/g, '').trim(); const age = parseInt(columns[2]); const height = parseInt(columns[3]);
    const baseWeight = parseFloat(columns[4]); const baseBodyage = parseInt(columns[5]);
    if (!name || !department || isNaN(age) || isNaN(height) || isNaN(baseWeight) || isNaN(baseBodyage)) { errorCount++; continue; }
    const months = {};
    for (let stage = 1; stage <= 4; stage++) { const offset = 4 + (stage - 1) * 4; const weight = parseFloat(columns[offset]); const bodyage = parseInt(columns[offset + 1]); const muscle = parseFloat(columns[offset + 2]); const fat = parseFloat(columns[offset + 3]); if (!isNaN(weight) && !isNaN(bodyage)) months[`m${stage}`] = { weight, bodyage, bmi: calcBMI(weight, height), muscle: isNaN(muscle) ? null : muscle, fat: isNaN(fat) ? null : fat }; }
    importedList.push({ name, department, age, height, months }); successCount++;
  }
  if (successCount > 0) { showLoader(true); try { for (const employee of importedList) await wellbeingApiRequest('/api/employees', { method: 'POST', body: JSON.stringify(employee) }); showToast(`นำเข้าพนักงานสำเร็จ ${successCount} คน ${errorCount > 0 ? `(ผิดพลาด ${errorCount} แถว)` : ''}`, 'success'); await loadData(); updateUI(); } catch (err) { console.error(err); showToast('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์', 'error'); } finally { showLoader(false); } } else showToast('ไม่มีข้อมูลพนักงานที่ถูกต้องได้รับการนำเข้า กรุณาตรวจสอบรูปแบบไฟล์', 'error');
}
  

function compressImage(file, maxWidth = 500, maxHeight = 500, quality = 0.7) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
}

// Remove photo helper
window.removePhoto = function(monthNum) {
  const fileInput = document.getElementById(`form-m${monthNum}-photo-input`);
  const dataInput = document.getElementById(`form-m${monthNum}-photo-data`);
  const previewDiv = document.getElementById(`form-m${monthNum}-photo-preview`);
  
  if (fileInput) fileInput.value = '';
  if (dataInput) dataInput.value = '';
  if (previewDiv) {
    previewDiv.style.display = 'none';
    previewDiv.querySelector('img').src = '';
  }
};

// Photo Gallery Modal triggers
window.openPhotoGallery = function(empId) {
  const emp = employees.find(e => e.id === empId);
  if (!emp) return;
  document.getElementById('photo-gallery-title').textContent = `รูปภาพเปรียบเทียบความคืบหน้า - ${emp.name}`;
  const renderCard = (monthKey, label, imgContainerId, metaId) => {
    const m = emp.months[monthKey];
    const container = document.getElementById(imgContainerId);
    const meta = document.getElementById(metaId);
    if (m && m.photo) {
      container.innerHTML = `<img src="${m.photo}" alt="${label}">`;
      meta.textContent = `${m.weight ? `${m.weight} kg` : '- kg'} | ${m.bmi ? `BMI: ${m.bmi}` : 'BMI: -'}`;
    } else {
      container.innerHTML = '<div class="image-placeholder">ไม่มีรูปถ่าย</div>';
      meta.textContent = '- kg | BMI: -';
    }
  };
  [
    ['m1', 'ครั้งที่ 1 (ค่าตั้งต้น)', 'gallery-m1-img-container', 'gallery-m1-meta'],
    ['m2', 'ครั้งที่ 2 (ติดตามผล)', 'gallery-m2-img-container', 'gallery-m2-meta'],
    ['m3', 'ครั้งที่ 3 (ติดตามผล)', 'gallery-m3-img-container', 'gallery-m3-meta'],
    ['m4', 'ครั้งที่ 4 (ผลลัพธ์สุดท้าย)', 'gallery-m4-img-container', 'gallery-m4-meta']
  ].forEach(args => renderCard(...args));
  document.getElementById('photo-gallery-modal').classList.add('active');
};

window.closePhotoGallery = function() {
  document.getElementById('photo-gallery-modal').classList.remove('active');
};

// --- View Switcher & PIN Verification Helpers ---
function switchToPersonalView(targetEmpId = null) {
  currentView = 'personal';
  elements.adminView.style.display = 'none';
  elements.personalView.style.display = 'block';
  
  // Hide Admin actions in header
  const isAdmin = Boolean(wellbeingSession?.identity?.canEdit);
  const adminIntent = typeof window !== 'undefined' && window.location && typeof URLSearchParams !== 'undefined'
    ? new URLSearchParams(window.location.search).get('admin') === '1'
    : false;
  elements.btnToggleView.textContent = 'แผงควบคุมผู้ดูแล';
  elements.btnToggleView.className = 'btn btn-secondary';
  elements.btnToggleView.style.display = (isAdmin || adminIntent) ? 'inline-flex' : 'none';
  
  elements.btnExportCsv.style.display = 'none';
  elements.btnDownloadTemplate.style.display = 'none';
  elements.headerImportCsv.style.display = 'none';
  elements.btnAddEmployee.style.display = 'none';
  
  // Clear any inputs/states
  elements.personalSearchInput.value = '';
  elements.personalSuggestions.innerHTML = '';
  elements.personalSuggestions.style.display = 'none';
  elements.personalProfileDisplay.innerHTML = '';
  elements.personalProfileDisplay.style.display = 'none';

  const searchCard = document.getElementById('personal-search-card');
  if (searchCard) {
    searchCard.style.display = wellbeingSession?.identity?.canEdit ? 'block' : 'none';
    if (wellbeingSession?.identity?.canEdit) {
      renderAdminEmployeeSelector(targetEmpId);
    }
  }

  if (targetEmpId) {
    const targetEmp = employees.find(e => e.id === targetEmpId);
    if (targetEmp) {
      elements.personalSearchInput.value = targetEmp.name;
      showPersonalProfile(targetEmp.id);
      return;
    }
  }

  const signedInEmployee = resolveSignedInEmployee(employees, wellbeingSession?.identity);
  if (signedInEmployee) {
    elements.personalSearchInput.value = signedInEmployee.name;
    showPersonalProfile(signedInEmployee.id);
  } else if (wellbeingSession?.identity && !wellbeingSession.identity.canEdit) {
    renderSelfOnboardingCard();
  } else if (wellbeingSession?.identity?.canEdit && employees.length > 0) {
    showPersonalProfile(employees[0].id);
  }
}

window.openEmployeeTrackerAsAdmin = function(empId, openCheckin = false) {
  if (!empId) return;
  switchToPersonalView(empId);
  if (openCheckin) {
    setTimeout(() => {
      if (typeof window.openCheckinModal === 'function') {
        window.openCheckinModal();
      }
    }, 120);
  }
};

function renderAdminEmployeeSelector(selectedEmpId = null) {
  const quickSelect = document.getElementById('personal-admin-quick-select');
  if (!quickSelect) return;

  const sorted = [...employees].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'th'));
  quickSelect.innerHTML = `<option value="">-- เลือกพนักงานเพื่อดู/บันทึกข้อมูลแทน (${employees.length} คน) --</option>` +
    sorted.map(emp => `<option value="${emp.id}" ${emp.id === selectedEmpId ? 'selected' : ''}>${emp.name} (${emp.department || 'ไม่ระบุ'})</option>`).join('');

  if (!quickSelect.dataset) quickSelect.dataset = {};
  if (!quickSelect.dataset.listenerBound) {
    quickSelect.dataset.listenerBound = 'true';
    quickSelect.addEventListener('change', (e) => {
      const chosenId = e.target.value;
      if (chosenId) {
        const emp = employees.find(x => x.id === chosenId);
        if (emp) {
          if (elements.personalSearchInput) elements.personalSearchInput.value = emp.name;
          showPersonalProfile(chosenId);
        }
      }
    });
  }
}

function openPinModal() {
  if (wellbeingSession?.identity?.canEdit) {
    switchToAdminView();
    return;
  }
  const accountInfo = document.getElementById('pin-current-account-info');
  if (accountInfo) {
    const ident = wellbeingSession?.identity;
    if (ident) {
      accountInfo.style.display = 'block';
      accountInfo.innerHTML = `บัญชีที่เข้าสู่ระบบ: <strong>${ident.name || ident.email || 'ผู้ใช้'}</strong><br><span style="color: var(--warning); font-size: 0.78rem;">⚠️ ยังไม่พบสิทธิ์ PFIG.Wellbeing.Admin ในบัญชีนี้</span>`;
    } else {
      accountInfo.style.display = 'none';
    }
  }

  const pinInput = document.getElementById('admin-pin-input');
  if (pinInput) pinInput.value = '';
  if (elements.pinErrorMsg) elements.pinErrorMsg.style.display = 'none';
  elements.pinModal.classList.add('active');
  
  setTimeout(() => {
    if (pinInput) pinInput.focus();
  }, 100);
}

function closePinModal() {
  elements.pinModal.classList.remove('active');
}

window.handleAdminPinSubmit = async function() {
  const pinInput = document.getElementById('admin-pin-input');
  const pin = (pinInput?.value || '').trim();
  const errorEl = document.getElementById('pin-error-msg');

  if (!pin) {
    if (errorEl) {
      errorEl.textContent = 'กรุณากรอกรหัส PIN';
      errorEl.style.display = 'block';
    }
    return;
  }

  if (errorEl) errorEl.style.display = 'none';
  showLoader(true);

  try {
    const res = await wellbeingApiRequest('/api/admin-verify', {
      method: 'POST',
      body: JSON.stringify({ pin }),
    });

    if (res.ok && res.canEdit) {
      if (wellbeingSession?.identity) {
        wellbeingSession.identity.canEdit = true;
        if (res.identity?.roles) wellbeingSession.identity.roles = res.identity.roles;
        if (res.csrfToken) wellbeingSession.csrfToken = res.csrfToken;
      } else {
        wellbeingSession = { identity: res.identity, csrfToken: res.csrfToken };
      }
      if (window.PfigWellbeingAuth?.setSession) {
        window.PfigWellbeingAuth.setSession(wellbeingSession);
      }
      closePinModal();
      await loadData();
      updateUI();
      switchToAdminView();
      showToast('เข้าสู่ระบบผู้ดูแลสำเร็จ 🔓', 'success');
    } else {
      throw new Error(res.error || 'รหัส PIN ไม่ถูกต้อง');
    }
  } catch (err) {
    console.error('Admin PIN verification failed:', err);
    if (errorEl) {
      errorEl.textContent = err.message || 'รหัส PIN ไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง';
      errorEl.style.display = 'block';
    }
    if (pinInput) {
      pinInput.value = '';
      pinInput.focus();
    }
  } finally {
    showLoader(false);
  }
};

function handlePinVerification() {
  elements.pinErrorMsg.style.display = 'none';
  window.PfigWellbeingAuth.beginSignIn({ prompt: 'select_account' }).catch(error => {
    elements.pinErrorMsg.textContent = error.message || 'การเข้าสู่ระบบตรวจสิทธิ์ไม่สำเร็จ';
    elements.pinErrorMsg.style.display = 'block';
  });
}

function switchToAdminView() {
  if (!wellbeingSession?.identity?.canEdit) {
    openPinModal();
    return;
  }
  currentView = 'admin';
  elements.personalView.style.display = 'none';
  elements.adminView.style.display = 'block';
  setAdminPanel('admin-directory');
  
  // Restore Admin actions in header
  elements.btnToggleView.textContent = 'สมุดบันทึกส่วนตัว';
  elements.btnToggleView.className = 'btn btn-accent';
  elements.btnToggleView.style.display = 'inline-flex';
  
  elements.btnExportCsv.style.display = 'inline-flex';
  elements.btnDownloadTemplate.style.display = 'inline-flex';
  elements.headerImportCsv.style.display = 'inline-flex';
  elements.btnAddEmployee.style.display = 'inline-flex';
  
  updateUI();
}

// --- Dynamic Personal Profile Renderer & Self-Service Health Tracker ---
let currentProfileEmpId = null;

function canManageProfile(emp) {
  if (!emp) return false;
  if (wellbeingSession?.identity?.canEdit) return true;
  const signedInOid = String(wellbeingSession?.identity?.oid || '').trim().toLowerCase();
  const empOid = String(emp.entra_oid || '').trim().toLowerCase();
  if (signedInOid && empOid && signedInOid === empOid) return true;
  return !wellbeingSession?.identity?.canEdit && employees.length === 1 && employees[0].id === emp.id;
}

window.setProfileGender = async function(gender) {
  if (!currentProfileEmpId) return;
  const emp = employees.find(e => e.id === currentProfileEmpId);
  if (!emp) return;
  if (!canManageProfile(emp)) {
    showToast('คุณสามารถอัปเดตได้เฉพาะข้อมูลสุขภาพของตัวเองเท่านั้น', 'error');
    return;
  }

  const currentSavedGender = emp.months ? emp.months.gender : null;
  if (currentSavedGender !== gender) {
    if (!emp.months) emp.months = {};
    emp.months.gender = gender;

    showPersonalProfile(currentProfileEmpId, gender);

    try {
      showLoader(true);
      await wellbeingApiRequest(`/api/employees?id=${encodeURIComponent(emp.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ months: emp.months })
      });
      showToast('บันทึกข้อมูลเพศเรียบร้อยแล้ว ✨', 'success');
    } catch (err) {
      console.error('Error saving gender to DB:', err);
      showToast('ไม่สามารถบันทึกเพศได้ กรุณาลองใหม่', 'error');
    } finally {
      showLoader(false);
    }
  } else {
    showPersonalProfile(currentProfileEmpId, gender);
  }
};

function renderSelfOnboardingCard() {
  const defaultName = wellbeingSession?.identity?.name || '';
  const todayStr = new Date().toISOString().slice(0, 10);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const claimHtml = wellbeingUnlinkedCandidates.length > 0 ? `
    <div class="tracker-claim-box">
      <strong>เคยมีข้อมูลในระบบเดิมแล้วใช่ไหม?</strong>
      <p>เลือกชื่อของคุณเพื่อดึงประวัติเดิมกลับมา (เลือกได้เฉพาะรายชื่อที่ยังไม่มีใครผูกบัญชี)</p>
      <div class="tracker-claim-row">
        <select class="form-control" id="claim-employee-select">
          <option value="">-- เลือกชื่อของคุณ --</option>
          ${wellbeingUnlinkedCandidates.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${escapeHtml(c.department)})</option>`).join('')}
        </select>
        <button type="button" class="btn btn-secondary" onclick="handleClaimExistingRecord()">ใช้ข้อมูลนี้</button>
      </div>
    </div>
    <div class="tracker-claim-divider">หรือสร้างสมุดใหม่</div>
  ` : '';
  elements.personalProfileDisplay.innerHTML = `
    <div class="personal-profile-card tracker-onboarding-card animate-fade">
      <div class="tracker-onboarding-header">
        <div class="tracker-onboarding-badge">PFIG My Health</div>
        <h3>สร้างสมุดบันทึกสุขภาพส่วนตัวของคุณ</h3>
        <p>กรอกข้อมูลพื้นฐานครั้งแรกเพื่อเริ่มบันทึกน้ำหนักและองค์ประกอบร่างกายของคุณตามรอบที่สะดวก</p>
      </div>
      ${claimHtml}
      <form id="onboarding-form" onsubmit="event.preventDefault(); handleSelfOnboardingSubmit();">
        <div class="form-grid">
          <div class="form-group form-group-full">
            <label class="form-label" for="onboard-name">ชื่อ - นามสกุล *</label>
            <input type="text" class="form-control" id="onboard-name" value="${defaultName}" placeholder="ชื่อ-นามสกุลของคุณ" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="onboard-dept">แผนก / ฝ่าย *</label>
            <select class="form-control" id="onboard-dept" required>
              <option value="Corporate">Corporate</option>
              <option value="Finance & Acc">Finance & Acc</option>
              <option value="Logistics">Logistics</option>
              <option value="Sales">Sales</option>
              <option value="Executive">Executive</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="onboard-age">อายุจริง (ปี) *</label>
            <input type="number" class="form-control" id="onboard-age" min="15" max="100" placeholder="เช่น 29" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="onboard-height">ส่วนสูง (cm) *</label>
            <input type="number" class="form-control" id="onboard-height" min="100" max="250" placeholder="เช่น 168" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="onboard-gender">เพศ *</label>
            <select class="form-control" id="onboard-gender" required>
              <option value="male">ชาย</option>
              <option value="female">หญิง</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="onboard-weight">น้ำหนักเริ่มต้น (kg) *</label>
            <input type="number" class="form-control" id="onboard-weight" step="0.1" min="25" max="250" placeholder="เช่น 65.0" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="onboard-bodyage">อายุร่างกาย (ปี) <span class="form-label-hint">ไม่บังคับ</span></label>
            <input type="number" class="form-control" id="onboard-bodyage" min="10" max="120" placeholder="ระบุถ้ามีข้อมูล">
          </div>
          <div class="form-group">
            <label class="form-label" for="onboard-target-weight">น้ำหนักเป้าหมาย (kg) <span class="form-label-hint">ไม่บังคับ</span></label>
            <input type="number" class="form-control" id="onboard-target-weight" step="0.1" min="25" max="220" placeholder="เช่น 60.0">
          </div>
        </div>
        <input type="hidden" id="onboard-date" value="${todayStr}">
        <div style="margin-top: 1.25rem; display: flex; justify-content: flex-end;">
          <button type="submit" class="btn btn-primary" style="padding: 0.75rem 1.75rem;">
            สร้างสมุดบันทึกสุขภาพ
          </button>
        </div>
      </form>
    </div>
  `;
  elements.personalProfileDisplay.style.display = 'block';
}
window.renderSelfOnboardingCard = renderSelfOnboardingCard;

window.handleClaimExistingRecord = async function() {
  const select = document.getElementById('claim-employee-select');
  const id = select?.value;
  if (!id) {
    showToast('กรุณาเลือกชื่อของคุณก่อน', 'error');
    return;
  }
  const label = select.options[select.selectedIndex]?.text || '';
  if (typeof confirm === 'function' && !confirm(`ยืนยันว่า "${label}" คือคุณ? เมื่อยืนยันแล้วจะผูกกับบัญชีนี้ทันที`)) return;
  showLoader(true);
  try {
    await wellbeingApiRequest(`/api/employees?id=${encodeURIComponent(id)}&claim=1`, { method: 'PATCH', body: JSON.stringify({}) });
    showToast('ดึงข้อมูลเดิมกลับมาเรียบร้อยแล้ว', 'success');
    await loadData();
    switchToPersonalView();
  } catch (err) {
    console.error(err);
    showToast(err.message || 'ไม่สามารถผูกข้อมูลได้', 'error');
  } finally {
    showLoader(false);
  }
};

window.handleSelfOnboardingSubmit = async function() {
  const name = document.getElementById('onboard-name')?.value?.trim();
  const department = document.getElementById('onboard-dept')?.value?.trim();
  const age = parseInt(document.getElementById('onboard-age')?.value, 10);
  const height = parseInt(document.getElementById('onboard-height')?.value, 10);
  const gender = document.getElementById('onboard-gender')?.value || 'male';
  const weight = parseFloat(document.getElementById('onboard-weight')?.value);
  const bodyage = parseFloat(document.getElementById('onboard-bodyage')?.value);
  const targetWeight = parseFloat(document.getElementById('onboard-target-weight')?.value);
  const dateStr = document.getElementById('onboard-date')?.value || new Date().toISOString().slice(0, 10);

  if (!name || !department || isNaN(age) || isNaN(height) || isNaN(weight) || weight <= 0) {
    showToast('กรุณากรอกข้อมูลที่มีเครื่องหมาย * ให้ครบถ้วน', 'error');
    return;
  }

  const bmi = calcBMI(weight, height);
  const firstLog = {
    id: `log-${dateStr}-init`,
    date: dateStr,
    label: 'บันทึกเริ่มต้นวันแรก',
    weight,
    bmi,
    bodyage: isNaN(bodyage) ? null : Math.round(bodyage),
    muscle: null,
    fat: null,
    visceralFat: null,
    note: 'เริ่มต้นสมุดบันทึกสุขภาพส่วนตัว',
    photo: null,
  };

  const months = {
    gender,
    goals: {
      targetWeight: isNaN(targetWeight) ? null : targetWeight,
      targetFat: null,
      targetMuscle: null,
      targetBodyage: null,
    },
    logs: [firstLog],
    m1: {
      weight,
      bmi,
      bodyage: isNaN(bodyage) ? age : Math.round(bodyage),
      muscle: null,
      fat: null,
    }
  };

  showLoader(true);
  try {
    await wellbeingApiRequest('/api/employees', {
      method: 'POST',
      body: JSON.stringify({ name, department, age, height, months })
    });
    showToast('สร้างสมุดบันทึกสุขภาพส่วนตัวเรียบร้อยแล้ว', 'success');
    await loadData();
    switchToPersonalView();
  } catch (err) {
    console.error(err);
    showToast(err.message || 'ไม่สามารถสร้างโปรไฟล์ได้', 'error');
  } finally {
    showLoader(false);
  }
};

window.clearCheckinPhoto = function() {
  const fileInput = document.getElementById('checkin-photo-input');
  const dataInput = document.getElementById('checkin-photo-data');
  const previewDiv = document.getElementById('checkin-photo-preview');
  if (fileInput) fileInput.value = '';
  if (dataInput) dataInput.value = '';
  if (previewDiv) {
    previewDiv.style.display = 'none';
    const img = previewDiv.querySelector('img');
    if (img) img.src = '';
  }
};

window.updateCheckinBmiPreview = function() {
  const emp = employees.find(e => e.id === currentProfileEmpId);
  const weightVal = parseFloat(document.getElementById('checkin-weight')?.value);
  const previewEl = document.getElementById('checkin-bmi-preview');
  if (!previewEl) return;
  if (!emp || !emp.height || isNaN(weightVal) || weightVal <= 0) {
    previewEl.value = '';
    return;
  }
  const bmi = calcBMI(weightVal, emp.height);
  previewEl.value = bmi ? `${bmi} (${bmi < 18.5 ? 'ต่ำกว่าเกณฑ์' : bmi <= 22.9 ? 'สมส่วน' : 'เกินเกณฑ์'})` : '';
};

window.openCheckinModal = function(logId = null) {
  const emp = employees.find(e => e.id === currentProfileEmpId);
  if (!emp) return;
  if (!canManageProfile(emp)) {
    showToast('คุณสามารถบันทึกข้อมูลของตัวเองเท่านั้น', 'error');
    return;
  }

  const modal = document.getElementById('checkin-modal');
  const titleEl = document.getElementById('checkin-modal-title');
  const idInput = document.getElementById('checkin-log-id');
  const dateInput = document.getElementById('checkin-date');
  const weightInput = document.getElementById('checkin-weight');
  const labelInput = document.getElementById('checkin-label');
  const bodyageInput = document.getElementById('checkin-bodyage');
  const muscleInput = document.getElementById('checkin-muscle');
  const fatInput = document.getElementById('checkin-fat');
  const visceralInput = document.getElementById('checkin-visceral-fat');
  const noteInput = document.getElementById('checkin-note');
  const photoDataInput = document.getElementById('checkin-photo-data');
  const photoPreview = document.getElementById('checkin-photo-preview');

  window.clearCheckinPhoto();
  const todayStr = new Date().toISOString().slice(0, 10);
  const logs = emp.months?.logs || [];
  const existingLog = logId ? logs.find(item => item.id === String(logId)) : null;

  const isAdmin = Boolean(wellbeingSession?.identity?.canEdit);
  const signedInOid = String(wellbeingSession?.identity?.oid || '').trim().toLowerCase();
  const empOid = String(emp.entra_oid || '').trim().toLowerCase();
  const isSelf = Boolean(signedInOid && empOid && signedInOid === empOid);
  const isProxyMode = isAdmin && !isSelf;

  if (existingLog) {
    if (titleEl) titleEl.textContent = isProxyMode ? `แก้ไขบันทึก: ${emp.name}` : 'แก้ไขบันทึกข้อมูลร่างกาย';
    if (idInput) idInput.value = existingLog.id;
    if (dateInput) dateInput.value = existingLog.date || todayStr;
    if (weightInput) weightInput.value = existingLog.weight ?? '';
    if (labelInput) labelInput.value = existingLog.label || '';
    if (bodyageInput) bodyageInput.value = existingLog.bodyage ?? '';
    if (muscleInput) muscleInput.value = existingLog.muscle ?? '';
    if (fatInput) fatInput.value = existingLog.fat ?? '';
    if (visceralInput) visceralInput.value = existingLog.visceralFat ?? '';
    if (noteInput) noteInput.value = existingLog.note || '';
    if (existingLog.photo && photoDataInput && photoPreview) {
      photoDataInput.value = existingLog.photo;
      const img = photoPreview.querySelector('img');
      if (img) img.src = existingLog.photo;
      photoPreview.style.display = 'block';
    }
  } else {
    if (titleEl) titleEl.textContent = isProxyMode ? `บันทึกข้อมูลร่างกายแทน: ${emp.name}` : 'บันทึกข้อมูลร่างกาย';
    if (idInput) idInput.value = '';
    if (dateInput) dateInput.value = todayStr;
    if (weightInput) weightInput.value = '';
    if (labelInput) labelInput.value = '';
    if (bodyageInput) bodyageInput.value = '';
    if (muscleInput) muscleInput.value = '';
    if (fatInput) fatInput.value = '';
    if (visceralInput) visceralInput.value = '';
    if (noteInput) noteInput.value = '';
  }

  const checkinProxyNote = document.getElementById('checkin-proxy-note');
  if (checkinProxyNote) {
    if (isProxyMode) {
      checkinProxyNote.style.display = 'block';
      checkinProxyNote.textContent = `กำลังบันทึกข้อมูลในนามผู้ดูแลให้กับคุณ ${emp.name} (${emp.department || 'ไม่ระบุ'})`;
    } else {
      checkinProxyNote.style.display = 'none';
    }
  }

  const optionalSection = document.getElementById('checkin-optional-section');
  if (optionalSection) {
    optionalSection.open = Boolean(existingLog && (existingLog.bodyage || existingLog.muscle || existingLog.fat || existingLog.visceralFat || existingLog.note || existingLog.photo));
  }

  window.updateCheckinBmiPreview();
  if (modal) modal.classList.add('active');
};

window.closeCheckinModal = function() {
  const modal = document.getElementById('checkin-modal');
  if (modal) modal.classList.remove('active');
};

window.handleSaveCheckin = async function() {
  const empIndex = employees.findIndex(e => e.id === currentProfileEmpId);
  if (empIndex === -1) return;
  const emp = employees[empIndex];
  const tracker = getHealthTracker();
  if (!tracker) return;

  const logId = document.getElementById('checkin-log-id')?.value?.trim() || null;
  const date = document.getElementById('checkin-date')?.value?.trim();
  const weight = parseFloat(document.getElementById('checkin-weight')?.value);
  const label = document.getElementById('checkin-label')?.value?.trim() || '';
  const bodyage = parseFloat(document.getElementById('checkin-bodyage')?.value);
  const muscle = parseFloat(document.getElementById('checkin-muscle')?.value);
  const fat = parseFloat(document.getElementById('checkin-fat')?.value);
  const visceralFat = parseFloat(document.getElementById('checkin-visceral-fat')?.value);
  const note = document.getElementById('checkin-note')?.value?.trim() || '';
  const photo = document.getElementById('checkin-photo-data')?.value || null;

  if (isNaN(weight) || weight <= 0) {
    showToast('กรุณากรอกน้ำหนัก (kg) ที่ถูกต้อง', 'error');
    return;
  }

  try {
    const { employee: updatedEmp } = tracker.addOrUpdateHealthLog(emp, {
      id: logId || undefined,
      date,
      weight,
      label,
      bodyage: isNaN(bodyage) ? null : bodyage,
      muscle: isNaN(muscle) ? null : muscle,
      fat: isNaN(fat) ? null : fat,
      visceralFat: isNaN(visceralFat) ? null : visceralFat,
      note,
      photo,
    });

    showLoader(true);
    await wellbeingApiRequest(`/api/employees?id=${encodeURIComponent(emp.id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ months: updatedEmp.months })
    });

    await loadData();
    window.closeCheckinModal();
    showPersonalProfile(emp.id);

    showToast('บันทึกข้อมูลร่างกายเรียบร้อยแล้ว', 'success');
  } catch (err) {
    console.error(err);
    showToast(err.message || 'ไม่สามารถบันทึกผลวัดได้', 'error');
  } finally {
    showLoader(false);
  }
};

window.handleDeleteLog = async function(logId) {
  const emp = employees.find(e => e.id === currentProfileEmpId);
  const tracker = getHealthTracker();
  if (!emp || !tracker || !canManageProfile(emp)) return;

  if (typeof confirm === 'function' && !confirm('คุณต้องการลบรายการบันทึกนี้ใช่หรือไม่?')) {
    return;
  }

  try {
    const updatedEmp = tracker.deleteHealthLog(emp, logId);
    showLoader(true);
    await wellbeingApiRequest(`/api/employees?id=${encodeURIComponent(emp.id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ months: updatedEmp.months })
    });
    await loadData();
    showPersonalProfile(emp.id);
    showToast('ลบรายการบันทึกเรียบร้อยแล้ว', 'success');
  } catch (err) {
    console.error(err);
    showToast(err.message || 'ไม่สามารถลบรายการได้', 'error');
  } finally {
    showLoader(false);
  }
};

window.openGoalModal = function() {
  const emp = employees.find(e => e.id === currentProfileEmpId);
  if (!emp || !canManageProfile(emp)) return;
  const goals = emp.months?.goals || {};
  const modal = document.getElementById('goal-modal');

  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val !== null && val !== undefined ? val : '';
  };
  setVal('goal-target-weight', goals.targetWeight);
  setVal('goal-target-fat', goals.targetFat);
  setVal('goal-target-muscle', goals.targetMuscle);
  setVal('goal-target-bodyage', goals.targetBodyage);
  setVal('goal-user-height', emp.height);
  setVal('goal-user-age', emp.age);

  if (modal) modal.classList.add('active');
};

window.closeGoalModal = function() {
  const modal = document.getElementById('goal-modal');
  if (modal) modal.classList.remove('active');
};

window.handleSaveGoals = async function() {
  const emp = employees.find(e => e.id === currentProfileEmpId);
  if (!emp || !canManageProfile(emp)) return;

  const parseOpt = (id) => {
    const v = parseFloat(document.getElementById(id)?.value);
    return !isNaN(v) && v > 0 ? v : null;
  };
  const targetWeight = parseOpt('goal-target-weight');
  const targetFat = parseOpt('goal-target-fat');
  const targetMuscle = parseOpt('goal-target-muscle');
  const targetBodyage = parseOpt('goal-target-bodyage');
  const newHeight = parseInt(document.getElementById('goal-user-height')?.value, 10) || emp.height;
  const newAge = parseInt(document.getElementById('goal-user-age')?.value, 10) || emp.age;

  const updatedMonths = {
    ...(emp.months || {}),
    goals: {
      targetWeight,
      targetFat,
      targetMuscle,
      targetBodyage,
    },
  };

  showLoader(true);
  try {
    await wellbeingApiRequest(`/api/employees?id=${encodeURIComponent(emp.id)}`, {
      method: 'PATCH',
      body: JSON.stringify({
        age: newAge,
        height: newHeight,
        months: updatedMonths
      })
    });
    await loadData();
    window.closeGoalModal();
    showPersonalProfile(emp.id);
    showToast('🎯 บันทึกเป้าหมายส่วนตัวเรียบร้อยแล้ว!', 'success');
  } catch (err) {
    console.error(err);
    showToast(err.message || 'ไม่สามารถบันทึกเป้าหมายได้', 'error');
  } finally {
    showLoader(false);
  }
};

window.setTrendMetric = function(metricKey) {
  if (!Object.hasOwn(trendMetricConfigs, metricKey)) return;
  currentTrendMetric = metricKey;
  if (currentProfileEmpId) showPersonalProfile(currentProfileEmpId);
  document.getElementById(`tracker-metric-${metricKey}`)?.focus?.({ preventScroll: true });
};

window.setTrendRange = function(rangeKey) {
  currentTrendRange = rangeKey;
  if (currentProfileEmpId) showPersonalProfile(currentProfileEmpId);
  document.getElementById(`tracker-range-${rangeKey}`)?.focus?.({ preventScroll: true });
};

function renderTrendChartSvg(logs, metricKey, rangeKey) {
  const config = trendMetricConfigs[metricKey] || trendMetricConfigs.weight;
  const cfg = { ...config, label: `${config.label}${config.unit ? ` (${config.unit})` : ''}` };

  let filtered = (logs || []).filter(item => Number.isFinite(Number(item[metricKey])) && Number(item[metricKey]) > 0);
  if (rangeKey === '30d' || rangeKey === '90d') {
    const maxDays = rangeKey === '30d' ? 30 : 90;
    const latestDateStr = logs?.at(-1)?.date;
    const latestMs = Date.parse(latestDateStr) || Date.now();
    filtered = filtered.filter(item => {
      const itemMs = Date.parse(item.date);
      return !isNaN(itemMs) && (latestMs - itemMs) <= maxDays * 86400000;
    });
  }

  if (filtered.length === 0) {
    return `
      <div class="tracker-chart-empty">
        <p>ยังไม่มีข้อมูล <strong>${cfg.label}</strong> ในช่วงเวลานี้</p>
      </div>
    `;
  }

  const values = filtered.map(item => Number(item[metricKey]));
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const pad = Math.max(1, (maxVal - minVal) * 0.25);
  const yMin = Math.max(0, minVal - pad);
  const yMax = maxVal + pad;
  const width = 560;
  const height = 216;
  const padLeft = 53;
  const padRight = 31;
  const padTop = 27;
  const padBottom = 38;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const firstDate = Date.parse(filtered[0].date);
  const timeSpan = Date.parse(filtered.at(-1).date) - firstDate;
  const points = filtered.map(item => {
    const ratio = timeSpan > 0 ? (Date.parse(item.date) - firstDate) / timeSpan : 0.5;
    const x = padLeft + ratio * innerW;
    const val = Number(item[metricKey]);
    const yRatio = yMax === yMin ? 0.5 : (val - yMin) / (yMax - yMin);
    const y = padTop + innerH - yRatio * innerH;
    const legacy = /^m([1-4])$/.exec(item.legacyRound);
    const dateLabel = legacy ? `รอบ ${legacy[1]}` : /^\d{4}-\d{2}-\d{2}$/.test(item.date) ? item.date.slice(5) : '';
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), val, dateLabel };
  });

  const polylinePoints = points.map(p => `${p.x},${p.y}`).join(' ');
  const areaPoints = `${points[0].x},${padTop + innerH} ${polylinePoints} ${points[points.length - 1].x},${padTop + innerH}`;

  const gridLines = [0, 0.5, 1].map(r => {
    const y = (padTop + innerH - r * innerH).toFixed(1);
    const labelVal = (yMin + r * (yMax - yMin)).toFixed(1);
    return `
      <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="var(--border-color)" stroke-dasharray="4 4" />
      <text x="${padLeft - 8}" y="${Number(y) + 4}" text-anchor="end" fill="var(--text-muted)" font-size="14">${labelVal}</text>
    `;
  }).join('');

  let lastLabelX = -Infinity;
  const dotsHtml = points.map((p, idx) => {
    const isLast = idx === points.length - 1;
    const showLabel = isLast || (p.x - lastLabelX >= 82 && points.at(-1).x - p.x >= 82);
    if (showLabel) lastLabelX = p.x;
    return `
      <g class="tracker-chart-point">
        <circle cx="${p.x}" cy="${p.y}" r="${isLast ? 5 : 3.5}" fill="${cfg.color}" stroke="var(--bg-modal)" stroke-width="1.5"><title>${p.dateLabel}: ${p.val} ${cfg.unit}</title></circle>
        ${isLast ? `<text x="${p.x - 6}" y="${p.y - 10}" text-anchor="end" fill="var(--text-main)" font-size="15" font-weight="600">${p.val}</text>` : ''}
        ${showLabel ? `<text x="${p.x}" y="${height - 10}" text-anchor="middle" fill="var(--text-muted)" font-size="14">${p.dateLabel}</text>` : ''}
      </g>
    `;
  }).join('');

  return `
    <div class="tracker-chart-svg-wrap">
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="220" role="img" aria-label="กราฟแนวโน้ม ${cfg.label}">
        ${gridLines}
        ${points.length > 1 ? `<polygon points="${areaPoints}" fill="${cfg.color}" fill-opacity="0.07" />` : ''}
        ${points.length > 1 ? `<polyline fill="none" stroke="${cfg.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${polylinePoints}" />` : ''}
        ${dotsHtml}
      </svg>
    </div>
  `;
}

function showPersonalProfile(empId, selectedGender = null) {
  currentProfileEmpId = empId;
  const rawEmp = employees.find(e => e.id === empId);
  if (!rawEmp) return;

  const tracker = getHealthTracker();
  const emp = tracker ? tracker.normalizeEmployeeTimeline(rawEmp) : rawEmp;
  const empIdx = employees.findIndex(e => e.id === empId);
  if (empIdx >= 0) employees[empIdx] = emp;

  const gender = selectedGender || (emp.months ? emp.months.gender : null);
  const canEditOwn = canManageProfile(emp);

  // Status evaluators
  const getBmiStatus = (bmiVal) => {
    const bmi = parseFloat(bmiVal);
    if (isNaN(bmi)) return { text: '', color: '' };
    if (bmi < 18.5) return { text: 'บางเกินไป', color: 'var(--warning)' };
    if (bmi <= 22.9) return { text: 'สมส่วน', color: 'var(--success)' };
    if (bmi <= 24.9) return { text: 'น้ำหนักเกิน', color: 'var(--warning)' };
    if (bmi <= 29.9) return { text: 'อ้วนระดับ 1', color: 'var(--danger)' };
    return { text: 'อ้วนระดับ 2', color: 'var(--danger)' };
  };

  const getFatStatus = (fatVal, g) => {
    const fat = parseFloat(fatVal);
    if (isNaN(fat)) return { text: '', color: '' };
    if (g === 'female') {
      if (fat < 14) return { text: 'ต่ำเกินไป', color: 'var(--warning)' };
      if (fat <= 20) return { text: 'ระดับนักกีฬา', color: 'var(--success)' };
      if (fat <= 24) return { text: 'หุ่นฟิต สมส่วน', color: 'var(--success)' };
      if (fat <= 31) return { text: 'สุขภาพดีมาตรฐาน', color: 'var(--success)' };
      return { text: 'สูงเกินเกณฑ์', color: 'var(--danger)' };
    }
    if (fat < 6) return { text: 'ต่ำเกินไป', color: 'var(--warning)' };
    if (fat <= 13) return { text: 'ระดับนักกีฬา', color: 'var(--success)' };
    if (fat <= 17) return { text: 'หุ่นฟิต สมส่วน', color: 'var(--success)' };
    if (fat <= 24) return { text: 'สุขภาพดีมาตรฐาน', color: 'var(--success)' };
    return { text: 'สูงเกินเกณฑ์', color: 'var(--danger)' };
  };

  const getMuscleStatus = (muscleVal, g) => {
    const muscle = parseFloat(muscleVal);
    if (isNaN(muscle)) return { text: '', color: '' };
    if (g === 'female') {
      if (muscle < 27) return { text: 'กล้ามเนื้อต่ำ', color: 'var(--danger)' };
      if (muscle <= 35) return { text: 'มาตรฐานปกติ', color: 'var(--success)' };
      return { text: 'กล้ามเนื้อสูง/ฟิต', color: 'var(--secondary-light)' };
    }
    if (muscle < 33) return { text: 'กล้ามเนื้อต่ำ', color: 'var(--danger)' };
    if (muscle <= 40) return { text: 'มาตรฐานปกติ', color: 'var(--success)' };
    return { text: 'กล้ามเนื้อสูง/ฟิต', color: 'var(--secondary-light)' };
  };

  const goalProgress = tracker ? tracker.calculateGoalProgress(emp) : { hasGoals: false, items: [] };
  const logs = emp.months?.logs || [];
  const latestLog = logs.at(-1);
  const previousLog = logs.at(-2);
  const baselineLog = logs[0];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  const snapshotHtml = Object.entries(trendMetricConfigs).map(([key, metric]) => {
    const value = latestLog?.[key];
    const previous = previousLog?.[key];
    const delta = Number.isFinite(value) && Number.isFinite(previous) ? Number((value - previous).toFixed(2)) : null;
    const deltaUnit = metric.unit === '%' ? 'จุด' : metric.unit;
    return `<div class="health-snapshot-item">
      <dt><span class="health-metric-dot" style="background: ${metric.color}"></span>${metric.label}</dt>
      <dd class="health-snapshot-value">${Number.isFinite(value) ? `${value}${metric.unit ? ` <small>${metric.unit}</small>` : ''}` : '&ndash;'}</dd>
      <dd class="health-snapshot-delta">${delta === null ? (Number.isFinite(value) ? 'ยังไม่มีค่าครั้งก่อน' : 'ไม่ได้บันทึก') : delta === 0 ? 'ไม่เปลี่ยนจากครั้งก่อน' : `${delta > 0 ? '+' : ''}${delta}${deltaUnit ? ` ${deltaUnit}` : ''} จากครั้งก่อน`}</dd>
    </div>`;
  }).join('');

  // Healthy Weight Range Visualizer
  const heightM = parseFloat(emp.height) / 100;
  const minWeight = parseFloat((18.5 * heightM * heightM).toFixed(1));
  const maxWeight = parseFloat((22.9 * heightM * heightM).toFixed(1));
  const targetWeight = parseFloat((21.0 * heightM * heightM).toFixed(1));
  const latestWeight = latestLog?.weight || baselineLog?.weight || 0;
  const leftLimit = parseFloat(Math.min(minWeight - 5, latestWeight > 0 ? latestWeight - 3 : minWeight - 5).toFixed(1));
  const rightLimit = parseFloat(Math.max(maxWeight + 5, latestWeight > 0 ? latestWeight + 4 : maxWeight + 5).toFixed(1));
  const rangeWidth = Math.max(1, rightLimit - leftLimit);
  const healthyStartPct = ((minWeight - leftLimit) / rangeWidth) * 100;
  const healthyEndPct = ((maxWeight - leftLimit) / rangeWidth) * 100;
  const healthyWidthPct = healthyEndPct - healthyStartPct;
  const targetPct = ((targetWeight - leftLimit) / rangeWidth) * 100;
  const currentPct = Math.min(100, Math.max(0, ((latestWeight - leftLimit) / rangeWidth) * 100));
  const currentPinEdgeClass = currentPct <= 15 ? 'is-edge-left' : currentPct >= 85 ? 'is-edge-right' : '';

  // Render Personal Goals List
  const goalsListHtml = goalProgress.hasGoals
    ? goalProgress.items.map(g => `
        <div class="tracker-goal-item">
          <div class="tracker-goal-header">
            <span class="tracker-goal-title">${g.label}: <strong>${g.targetVal} ${g.unit}</strong></span>
            <span class="tracker-goal-status">${g.remainingText}</span>
          </div>
          <div class="personal-score-bar-bg">
            <div class="personal-score-bar-fill" style="width: ${g.progressPct}%; background: ${g.achieved ? 'var(--success)' : 'var(--primary)'};"></div>
          </div>
        </div>
      `).join('')
    : `
      <div class="tracker-goal-empty">
        <p>ยังไม่มีเป้าหมาย</p>
        ${canEditOwn ? `<button type="button" class="btn btn-secondary btn-sm" onclick="openGoalModal()">ตั้งเป้าหมายส่วนตัว</button>` : ''}
      </div>
    `;

  // Render Timeline History Cards (Newest first)
  const reversedLogs = [...logs].reverse();
  const timelineHtml = reversedLogs.length > 0
    ? reversedLogs.map((logItem, revIdx) => {
        const chronologicalIdx = logs.length - 1 - revIdx;
        const prevItem = chronologicalIdx > 0 ? logs[chronologicalIdx - 1] : null;
        const wDelta = prevItem && logItem.weight && prevItem.weight
          ? parseFloat((logItem.weight - prevItem.weight).toFixed(1))
          : null;
        const wDeltaBadge = wDelta !== null
          ? `<span class="tracker-log-delta neutral">${wDelta > 0 ? `+${wDelta}` : wDelta} kg</span>`
          : `<span class="tracker-log-delta neutral">ค่าเริ่มต้น</span>`;

        const bmiStatus = logItem.bmi ? getBmiStatus(logItem.bmi) : { text: '', color: '' };
        const fatStatus = logItem.fat && gender ? getFatStatus(logItem.fat, gender) : { text: '', color: '' };
        const muscleStatus = logItem.muscle && gender ? getMuscleStatus(logItem.muscle, gender) : { text: '', color: '' };

        return `
          <div class="tracker-timeline-card">
            <div class="tracker-timeline-top">
              <div class="tracker-timeline-date-group">
                <span class="tracker-timeline-date">${logItem.legacyRound ? 'บันทึกจากกิจกรรมเดิม' : escape(logItem.date)}</span>
                ${logItem.label ? `<span class="tracker-timeline-label">${escape(logItem.label)}</span>` : ''}
                ${wDeltaBadge}
              </div>
              ${canEditOwn ? `
                <div class="tracker-timeline-actions">
                  <button type="button" class="btn btn-secondary btn-sm" data-log-id="${escape(logItem.id)}" onclick="openCheckinModal(this.dataset.logId)">แก้ไข</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-log-id="${escape(logItem.id)}" onclick="handleDeleteLog(this.dataset.logId)">ลบ</button>
                </div>
              ` : ''}
            </div>
            <div class="tracker-timeline-metrics">
              <div class="tracker-metric-chip">
                <span class="chip-label">น้ำหนัก</span>
                <span class="chip-val">${logItem.weight != null ? `${logItem.weight} kg` : '-'}</span>
              </div>
              <div class="tracker-metric-chip">
                <span class="chip-label">BMI</span>
                <span class="chip-val" style="color: ${bmiStatus.color || 'var(--text-main)'};">
                  ${logItem.bmi != null ? logItem.bmi : '-'}
                  ${bmiStatus.text ? `<small>(${bmiStatus.text})</small>` : ''}
                </span>
              </div>
              <div class="tracker-metric-chip">
                <span class="chip-label">อายุร่างกาย</span>
                <span class="chip-val">${logItem.bodyage != null ? `${logItem.bodyage} ปี` : '-'}</span>
              </div>
              <div class="tracker-metric-chip">
                <span class="chip-label">กล้ามเนื้อ</span>
                <span class="chip-val" style="color: ${muscleStatus.color || 'var(--text-main)'};">
                  ${logItem.muscle != null ? `${logItem.muscle}%` : '-'}
                </span>
              </div>
              <div class="tracker-metric-chip">
                <span class="chip-label">อัตราไขมัน</span>
                <span class="chip-val" style="color: ${fatStatus.color || 'var(--text-main)'};">
                  ${logItem.fat != null ? `${logItem.fat}%` : '-'}
                </span>
              </div>
              ${logItem.visceralFat != null ? `
                <div class="tracker-metric-chip">
                  <span class="chip-label">ไขมันช่องท้อง</span>
                  <span class="chip-val">${logItem.visceralFat}</span>
                </div>
              ` : ''}
            </div>
            ${logItem.note ? `<div class="tracker-timeline-note">${escape(logItem.note)}</div>` : ''}
            ${logItem.photo ? `<div class="tracker-timeline-photo"><img src="${escape(logItem.photo)}" alt="รูปประกอบบันทึก" loading="lazy"></div>` : ''}
          </div>
        `;
      }).join('')
    : `
      <div class="empty-state">
        <p>ยังไม่มีประวัติการบันทึก</p>
      </div>
    `;

  const trendChartSvg = renderTrendChartSvg(logs, currentTrendMetric, currentTrendRange);
  const avatarInitials = String(emp.name || 'P').trim().slice(0, 2).toUpperCase();

  const isAdmin = Boolean(wellbeingSession?.identity?.canEdit);
  const signedInOid = String(wellbeingSession?.identity?.oid || '').trim().toLowerCase();
  const empOid = String(emp.entra_oid || '').trim().toLowerCase();
  const isSelf = Boolean(signedInOid && empOid && signedInOid === empOid);
  const isProxyMode = isAdmin && !isSelf;

  const adminProxyBannerHtml = isProxyMode ? `
    <div class="admin-proxy-banner">
      <div class="admin-proxy-info">
        <span class="admin-proxy-tag">โหมดผู้ดูแลระบบ</span>
        <span class="admin-proxy-text">คุณกำลังดูและบันทึกข้อมูลแทน: <strong>${escape(emp.name)}</strong> (${escape(emp.department || 'ไม่ระบุ')})</span>
      </div>
      <div class="admin-proxy-actions">
        <button type="button" class="btn btn-secondary btn-sm" onclick="switchToAdminView()">กลับทะเบียนพนักงาน</button>
      </div>
    </div>
  ` : '';

  elements.personalProfileDisplay.innerHTML = `
    <div class="health-dashboard">
      ${adminProxyBannerHtml}
      <div class="health-dashboard-heading">
        <div class="health-profile">
          <span class="personal-avatar" aria-hidden="true">${escape(avatarInitials)}</span>
          <div>
            <h2>${isProxyMode ? 'สุขภาพพนักงาน' : 'สุขภาพของฉัน'}</h2>
            <p class="health-profile-name">${escape(emp.name)}</p>
            <p class="health-profile-meta">${[emp.department, emp.age ? `อายุ ${emp.age} ปี` : '', emp.height ? `ส่วนสูง ${emp.height} ซม.` : ''].filter(Boolean).map(escape).join(' · ')}</p>
          </div>
        </div>
        ${canEditOwn ? `
          <button type="button" class="btn btn-primary health-checkin-action" onclick="openCheckinModal()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            บันทึกข้อมูลร่างกาย
          </button>
        ` : ''}
      </div>

      <section class="health-snapshot" aria-labelledby="health-snapshot-title">
        <div class="health-section-heading">
          <h3 id="health-snapshot-title">ค่าที่วัดล่าสุด</h3>
          <span>${latestLog ? (latestLog.legacyRound ? 'บันทึกจากกิจกรรมเดิม' : `บันทึกเมื่อ ${escape(latestLog.date)}`) : 'ยังไม่มีบันทึก'}</span>
        </div>
        <dl class="health-snapshot-grid">${snapshotHtml}</dl>
      </section>

      <div class="health-dashboard-workspace">
      <section class="tracker-trend-card health-dashboard-section" aria-labelledby="health-trend-title">
        <div class="tracker-trend-header">
          <div>
            <h3 id="health-trend-title">
              กราฟแนวโน้มพัฒนาการร่างกาย
            </h3>
          </div>
          <div class="tracker-trend-controls">
            <div class="tracker-metric-group" role="group" aria-label="ตัวชี้วัดในกราฟ">
              ${Object.entries(trendMetricConfigs).map(([key, metric]) => `<button type="button" id="tracker-metric-${key}" class="tracker-pill ${currentTrendMetric === key ? 'active' : ''}" aria-pressed="${currentTrendMetric === key}" onclick="setTrendMetric('${key}')">${metric.label}</button>`).join('')}
            </div>
            <div class="tracker-range-group" role="group" aria-label="ช่วงเวลา">
              ${Object.entries({ all: 'ทั้งหมด', '90d': '90 วัน', '30d': '30 วัน' }).map(([key, label]) => `<button type="button" id="tracker-range-${key}" class="tracker-pill ${currentTrendRange === key ? 'active' : ''}" aria-pressed="${currentTrendRange === key}" onclick="setTrendRange('${key}')">${label}</button>`).join('')}
            </div>
          </div>
        </div>
        ${trendChartSvg}
      </section>
      <aside class="health-dashboard-side" aria-label="เป้าหมายและช่วงอ้างอิง">
        <section class="health-dashboard-section tracker-goals-card" aria-labelledby="health-goals-title">
          <div class="personal-insight-title">
            <h3 id="health-goals-title">เป้าหมายของฉัน</h3>
            ${canEditOwn && goalProgress.hasGoals ? `<button type="button" class="btn btn-secondary btn-sm" onclick="openGoalModal()">แก้ไข</button>` : ''}
          </div>
          <div class="tracker-goals-list">
            ${goalsListHtml}
          </div>
        </section>

        <details class="health-dashboard-section health-weight-reference">
          <summary>ช่วงน้ำหนักอ้างอิง</summary>
          <div class="weight-range-visualizer">
            <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.5rem; display: flex; justify-content: space-between;">
              <span>เกณฑ์สมส่วน (BMI 18.5 - 22.9): <strong>${minWeight} - ${maxWeight} kg</strong></span>
            </div>
            <div class="weight-range-bar-wrapper">
              <div class="weight-range-bar"></div>
              <div class="weight-range-fill" style="left: ${healthyStartPct}%; width: ${healthyWidthPct}%;"></div>
              <div class="weight-range-target-marker" style="left: ${targetPct}%;"></div>
              ${latestWeight > 0 ? `<div class="weight-range-pin ${currentPinEdgeClass}" style="left: ${currentPct}%;"></div>` : ''}
              <div class="weight-range-scale-label" style="left: 0%;">${leftLimit}</div>
              <div class="weight-range-scale-label" style="left: ${healthyStartPct}%; color: var(--success); font-weight: 600;">${minWeight}</div>
              <div class="weight-range-scale-label" style="left: ${healthyEndPct}%; color: var(--success); font-weight: 600;">${maxWeight}</div>
              <div class="weight-range-scale-label" style="left: 100%; text-align: right; transform: translateX(-100%);">${rightLimit}</div>
            </div>
            <div style="background: var(--bg-item); border: 1px solid var(--border-item); border-radius: 8px; padding: 0.75rem; font-size: 0.78rem; line-height: 1.45; color: var(--text-muted);">
              <strong>ส่วนสูง ${escape(emp.height)} ซม.</strong> · คำนวณจากช่วง BMI 18.5–22.9
            </div>
          </div>
        </details>
        ${canEditOwn ? `
          <details class="health-dashboard-section health-profile-settings">
            <summary>ตั้งค่าโปรไฟล์</summary>
            <div class="tracker-metric-group" role="group" aria-label="เพศ">
              ${Object.entries({ male: 'ชาย', female: 'หญิง' }).map(([key, label]) => `<button type="button" class="tracker-pill ${gender === key ? 'active' : ''}" aria-pressed="${gender === key}" onclick="setProfileGender('${key}')">${label}</button>`).join('')}
            </div>
          </details>
        ` : ''}
      </aside>
      </div>

      <section class="health-history" aria-labelledby="health-history-title">
        <div class="health-section-heading">
          <h3 id="health-history-title">ประวัติการบันทึก</h3>
          <span>${logs.length} ครั้ง</span>
        </div>
        <div class="tracker-timeline-list">${timelineHtml}</div>
      </section>

      <!-- Health Reference Standards Guide -->
      <details class="personal-reference-guide collapsible-card health-reference-guide">
        <summary class="collapsible-summary">
          ตารางเกณฑ์มาตรฐานสุขภาพสำหรับอ้างอิง
        </summary>
        <div class="reference-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 1.5rem;">
          <!-- BMI Card -->
          <div class="reference-card" style="background: var(--bg-item); border: 1px solid var(--border-item); border-radius: 12px; padding: 1.25rem;">
            <div style="font-weight: 600; font-size: 0.92rem; margin-bottom: 0.75rem; color: var(--text-main);">
              ดัชนีมวลกาย (BMI) - เกณฑ์เอเชีย
            </div>
            <div style="display: flex; flex-direction: column; gap: 0.4rem; font-size: 0.8rem;">
              <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 0.4rem; color: var(--text-muted); font-weight: 600; gap: 0.5rem;">
                <span style="flex: 1.2; min-width: 80px;">ช่วงค่า BMI</span>
                <span style="flex: 2;">ความหมาย</span>
                <span style="flex: 1.5; text-align: right;">สถานะ</span>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 0.3rem 0; border-bottom: 1px dashed var(--border-color); gap: 0.5rem; align-items: center;">
                <span style="flex: 1.2; min-width: 80px;">น้อยกว่า 18.5</span>
                <span style="flex: 2; color: var(--text-muted);">น้ำหนักน้อยกว่าเกณฑ์</span>
                <span style="flex: 1.5; text-align: right; color: var(--warning);">บางเกินไป</span>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 0.3rem 0.4rem; border-bottom: 1px dashed var(--border-color); gap: 0.5rem; align-items: center; background: rgba(16, 185, 129, 0.05); margin: 0 -0.4rem; border-radius: 6px;">
                <span style="flex: 1.2; min-width: 80px; font-weight: 600; color: var(--primary-light);">18.5 - 22.9</span>
                <span style="flex: 2; font-weight: 600; color: var(--primary-light);">สมส่วน / น้ำหนักปกติ</span>
                <span style="flex: 1.5; text-align: right; color: var(--success); font-weight: 600;">สุขภาพดี</span>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 0.3rem 0; border-bottom: 1px dashed var(--border-color); gap: 0.5rem; align-items: center;">
                <span style="flex: 1.2; min-width: 80px;">23.0 - 24.9</span>
                <span style="flex: 2; color: var(--text-muted);">น้ำหนักเกินเกณฑ์มาตรฐาน</span>
                <span style="flex: 1.5; text-align: right; color: var(--warning);">น้ำหนักเกิน</span>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 0.3rem 0; border-bottom: 1px dashed var(--border-color); gap: 0.5rem; align-items: center;">
                <span style="flex: 1.2; min-width: 80px;">25.0 - 29.9</span>
                <span style="flex: 2; color: var(--text-muted);">ภาวะอ้วน ระดับ 1</span>
                <span style="flex: 1.5; text-align: right; color: var(--danger);">อ้วนระดับ 1</span>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 0.3rem 0; gap: 0.5rem; align-items: center;">
                <span style="flex: 1.2; min-width: 80px;">30.0 ขึ้นไป</span>
                <span style="flex: 2; color: var(--text-muted);">ภาวะอ้วน ระดับ 2</span>
                <span style="flex: 1.5; text-align: right; color: var(--danger); font-weight: 600;">อ้วนระดับ 2</span>
              </div>
            </div>
          </div>

          <!-- Muscle Card -->
          <div class="reference-card" style="background: var(--bg-item); border: 1px solid var(--border-item); border-radius: 12px; padding: 1.25rem;">
            <div style="font-weight: 600; font-size: 0.92rem; margin-bottom: 0.75rem; color: var(--text-main);">
              มวลกล้ามเนื้อในร่างกาย (Muscle %)
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 1rem;">
              <div>
                <div style="font-size: 0.8rem; font-weight: 600; color: var(--secondary-light); border-bottom: 1px solid var(--border-color); padding-bottom: 0.2rem; margin-bottom: 0.4rem;">ผู้ชาย (Men)</div>
                <ul style="list-style: none; font-size: 0.75rem; line-height: 1.6; color: var(--text-muted); padding: 0; margin: 0;">
                  <li><span style="color: var(--danger); font-weight: 600;">&lt; 33%:</span> มวลกล้ามเนื้อต่ำ</li>
                  <li style="color: var(--primary-light); font-weight: 600;"><span style="color: var(--primary-light);">33 - 40%:</span> มาตรฐานปกติ</li>
                  <li><span style="color: var(--secondary-light); font-weight: 600;">&gt; 40%:</span> มวลกล้ามเนื้อสูง</li>
                </ul>
              </div>
              <div>
                <div style="font-size: 0.8rem; font-weight: 600; color: var(--pink-female); border-bottom: 1px solid var(--border-color); padding-bottom: 0.2rem; margin-bottom: 0.4rem;">ผู้หญิง (Women)</div>
                <ul style="list-style: none; font-size: 0.75rem; line-height: 1.6; color: var(--text-muted); padding: 0; margin: 0;">
                  <li><span style="color: var(--danger); font-weight: 600;">&lt; 27%:</span> มวลกล้ามเนื้อต่ำ</li>
                  <li style="color: var(--primary-light); font-weight: 600;"><span style="color: var(--primary-light);">27 - 35%:</span> มาตรฐานปกติ</li>
                  <li><span style="color: var(--secondary-light); font-weight: 600;">&gt; 35%:</span> มวลกล้ามเนื้อสูง</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </details>
    </div>

    ${canEditOwn ? `
      <div class="tracker-mobile-bar">
        <button type="button" class="btn btn-primary" onclick="openCheckinModal()">+ บันทึกข้อมูลร่างกาย</button>
      </div>
    ` : ''}
  `;

  elements.personalProfileDisplay.style.display = 'block';

  const quickSelect = document.getElementById('personal-admin-quick-select');
  if (quickSelect && quickSelect.value !== emp.id) {
    quickSelect.value = emp.id;
  }
}

// 3D Health Score Calculator calculation engine
function runCalculatorCalculation() {
  if (!elements.calcHeight || !elements.calcM1Weight || !elements.calcLatestWeight) return;

  const gender = elements.calcGender ? elements.calcGender.value : 'male';
  const height = parseFloat(elements.calcHeight.value) || 0;
  const m1Weight = parseFloat(elements.calcM1Weight.value) || 0;
  const m1Muscle = parseFloat(elements.calcM1Muscle.value) || 0;
  const m1Fat = parseFloat(elements.calcM1Fat.value) || 0;
  const latestWeight = parseFloat(elements.calcLatestWeight.value) || 0;
  const latestMuscle = parseFloat(elements.calcLatestMuscle.value) || 0;
  const latestFat = parseFloat(elements.calcLatestFat.value) || 0;

  if (height <= 0 || m1Weight <= 0 || latestWeight <= 0) {
    if (elements.calcTotalScore) elements.calcTotalScore.textContent = '0.00';
    if (elements.calcStartBmi) elements.calcStartBmi.textContent = '0.00';
    if (elements.calcStartCategory) elements.calcStartCategory.textContent = '-';
    if (elements.calcLatestBmi) elements.calcLatestBmi.textContent = '0.00';
    
    if (elements.calcWeightScoreText) elements.calcWeightScoreText.textContent = '0.00 / 20.00 คะแนน';
    if (elements.calcWeightBar) elements.calcWeightBar.style.width = '0%';
    if (elements.calcMuscleScoreText) elements.calcMuscleScoreText.textContent = '0.00 / 40.00 คะแนน';
    if (elements.calcMuscleBar) elements.calcMuscleBar.style.width = '0%';
    if (elements.calcFatScoreText) elements.calcFatScoreText.textContent = '0.00 / 40.00 คะแนน';
    if (elements.calcFatBar) elements.calcFatBar.style.width = '0%';
    
    if (elements.calcExplanationText) {
      elements.calcExplanationText.innerHTML = 'กรุณากรอกข้อมูลส่วนสูงและน้ำหนักให้ครบถ้วนเพื่อคำนวณ...';
    }
    return;
  }

  // 1. BMI Calculations
  const heightM = height / 100;
  const m1Bmi = parseFloat((m1Weight / (heightM * heightM)).toFixed(2));
  const latestBmi = parseFloat((latestWeight / (heightM * heightM)).toFixed(2));

  if (elements.calcStartBmi) elements.calcStartBmi.textContent = m1Bmi.toFixed(2);
  if (elements.calcLatestBmi) elements.calcLatestBmi.textContent = latestBmi.toFixed(2);

  // Determine Category
  let category = '';
  if (m1Bmi < 18.5) {
    category = 'ต่ำกว่าเกณฑ์ (ผอม)';
  } else if (m1Bmi >= 22.9) {
    category = 'เกินเกณฑ์ (น้ำหนักเกิน/อ้วน)';
  } else {
    category = 'สมส่วน (น้ำหนักปกติ)';
  }
  if (elements.calcStartCategory) elements.calcStartCategory.textContent = category;

  // 2. BMI Score (20 points)
  let bmiScore = 0;
  let bmiExplanation = '';
  const isStartBmiStandard = (m1Bmi >= 18.5 && m1Bmi <= 22.9);
  
  if (isStartBmiStandard) {
    if (latestBmi >= 18.5 && latestBmi <= 22.9) {
      bmiScore = 20;
    } else {
      bmiScore = 0;
    }
    bmiExplanation = `
      <div class="calc-math-step">
        <strong>1) คะแนนมิติ BMI (เต็ม 20 คะแนน):</strong><br>
        สภาวะเริ่มต้นคือ <strong>"สมส่วน (น้ำหนักปกติ)"</strong> (BMI 18.5 - 22.9)<br>
        กติกา: รักษาระดับให้อยู่ในเกณฑ์มาตรฐานได้ในผลลัพธ์สุดท้าย รับ 20 คะแนนเต็ม<br>
        BMI ผลลัพธ์สุดท้ายของคุณคือ: <span class="calc-formula-inline">${latestBmi.toFixed(2)}</span> (ตกเกณฑ์มาตรฐานหรือไม่: ${latestBmi >= 18.5 && latestBmi <= 22.9 ? 'อยู่ในเกณฑ์ปกติ' : 'หลุดเกณฑ์ปกติ'})<br>
        คะแนน BMI ที่ได้: <strong>${bmiScore.toFixed(2)} / 20.00 คะแนน</strong>
      </div>
    `;
  } else {
    const startDistance = Math.abs(m1Bmi - 21.0);
    const latestDistance = Math.abs(latestBmi - 21.0);
    let explanationText = '';
    
    if (latestBmi >= 18.5 && latestBmi <= 22.9) {
      bmiScore = 20;
      explanationText = `ขยับเข้าสู่เกณฑ์มาตรฐานสำเร็จ (BMI 18.5 - 22.9) ได้รับ 20 คะแนนเต็ม`;
    } else if (latestDistance < startDistance) {
      const progressRatio = (startDistance - latestDistance) / startDistance;
      bmiScore = parseFloat((10 + (10 * progressRatio)).toFixed(2));
      explanationText = `ขยับเข้าใกล้ค่ามาตรฐาน 21.0 มากขึ้น (ระยะห่างเริ่มต้น ${startDistance.toFixed(2)} -> ล่าสุด ${latestDistance.toFixed(2)}) คิดเป็นพัฒนาการ ${(progressRatio * 100).toFixed(1)}% ได้คะแนนตามสัดส่วน 10 + (10 × ${progressRatio.toFixed(3)})`;
    } else {
      bmiScore = 0;
      explanationText = `ไม่ขยับเข้าใกล้ค่ามาตรฐาน 21.0 (หรือออกห่างไปมากกว่าเดิม)`;
    }
    
    bmiExplanation = `
      <div class="calc-math-step">
        <strong>1) คะแนนมิติ BMI (เต็ม 20 คะแนน):</strong><br>
        สภาวะเริ่มต้นคือ <strong>"${category}"</strong> (BMI ${m1Bmi.toFixed(2)})<br>
        กติกา: เป้าหมายคือการปรับค่าเข้าใกล้ค่าอุดมคติ 21.0<br>
        ผลลัพธ์: ${explanationText}<br>
        คะแนน BMI ที่ได้: <strong>${bmiScore.toFixed(2)} / 20.00 คะแนน</strong>
      </div>
    `;
  }

  // 3. Muscle Score (40 points)
  let muscleScore = 0;
  const muscleIncreasePct = parseFloat((latestMuscle - m1Muscle).toFixed(1));
  
  const isStartMuscleExcellent = (gender === 'female')
    ? (m1Muscle >= 27)
    : (m1Muscle >= 33);
  
  let muscleExplanation = '';
  if (isStartMuscleExcellent) {
    if (muscleIncreasePct >= 0) {
      muscleScore = 40;
    } else {
      muscleScore = 0;
    }
    muscleExplanation = `
      <div class="calc-math-step">
        <strong>2) คะแนนมิติมวลกล้ามเนื้อ (เต็ม 40 คะแนน):</strong><br>
        เพศ: <strong>${gender === 'female' ? 'หญิง' : 'ชาย'}</strong>, มวลกล้ามเนื้อเริ่มต้น: <strong>${m1Muscle}%</strong> (อยู่ในเกณฑ์ดี/ปกติ >= ${gender === 'female' ? '27%' : '33%'})<br>
        มวลกล้ามเนื้อล่าสุด: <strong>${latestMuscle}%</strong><br>
        สภาวะกล้ามเนื้อเปลี่ยนไป: <strong>${muscleIncreasePct >= 0 ? '+' : ''}${muscleIncreasePct.toFixed(1)}%</strong> (กติกา: รักษาไม่ให้กล้ามเนื้อลดลง รับ 40 คะแนนเต็ม)<br>
        คะแนนกล้ามเนื้อที่ได้: <strong>${muscleScore.toFixed(2)} / 40.00 คะแนน</strong>
      </div>
    `;
  } else {
    if (muscleIncreasePct > 0) {
      muscleScore = Math.min(40, Math.floor(muscleIncreasePct / 0.2) * 5);
    } else {
      muscleScore = 0;
    }
    muscleExplanation = `
      <div class="calc-math-step">
        <strong>2) คะแนนมิติมวลกล้ามเนื้อ (เต็ม 40 คะแนน):</strong><br>
        เพศ: <strong>${gender === 'female' ? 'หญิง' : 'ชาย'}</strong>, มวลกล้ามเนื้อเริ่มต้น: <strong>${m1Muscle}%</strong> (กล้ามเนื้อต่ำกว่าเกณฑ์ปกติ)<br>
        มวลกล้ามเนื้อล่าสุด: <strong>${latestMuscle}%</strong><br>
        สภาวะกล้ามเนื้อเพิ่มขึ้น: <strong>${muscleIncreasePct.toFixed(1)}%</strong> (กติกา: เพิ่มขึ้นทุกๆ 0.2% ได้ 5 คะแนน)<br>
        คะแนนกล้ามเนื้อที่ได้: <strong>${muscleScore.toFixed(2)} / 40.00 คะแนน</strong>
      </div>
    `;
  }

  // 4. Fat Score (40 points)
  let fatScore = 0;
  const fatDecrease = parseFloat((m1Fat - latestFat).toFixed(1));
  const isStartFatStandard = (gender === 'female')
    ? (m1Fat >= 14 && m1Fat <= 31)
    : (m1Fat >= 6 && m1Fat <= 24);
    
  let fatExplanation = '';
  if (isStartFatStandard) {
    if (fatDecrease >= -0.5) {
      fatScore = 40;
    } else {
      fatScore = 0;
    }
    fatExplanation = `
      <div class="calc-math-step">
        <strong>3) คะแนนมิติอัตราไขมันสะสม (เต็ม 40 คะแนน):</strong><br>
        เพศ: <strong>${gender === 'female' ? 'หญิง' : 'ชาย'}</strong>, ไขมันเริ่มต้น: <strong>${m1Fat}%</strong> (อยู่ในเกณฑ์มาตรฐาน: หญิง 14-31% / ชาย 6-24%)<br>
        ไขมันเปลี่ยนไปล่าสุด: <strong>${latestFat}%</strong> (ลดลง ${fatDecrease.toFixed(1)}%)<br>
        กติกา: รักษาให้คงที่ (บวก/ลบไม่เกิน 0.5% หรือไขมันลดลง/ไม่เพิ่มขึ้นเกิน 0.5%) รับ 40 คะแนนเต็ม<br>
        คะแนนไขมันที่ได้: <strong>${fatScore.toFixed(2)} / 40.00 คะแนน</strong>
      </div>
    `;
  } else {
    if (fatDecrease > 0) {
      fatScore = Math.min(40, Math.floor(fatDecrease / 0.5) * 5);
    } else {
      fatScore = 0;
    }
    fatExplanation = `
      <div class="calc-math-step">
        <strong>3) คะแนนมิติอัตราไขมันสะสม (เต็ม 40 คะแนน):</strong><br>
        เพศ: <strong>${gender === 'female' ? 'หญิง' : 'ชาย'}</strong>, ไขมันเริ่มต้น: <strong>${m1Fat}%</strong> (ไขมันสูงกว่าเกณฑ์ปกติ)<br>
        ไขมันสะสมลดลงได้: <strong>${fatDecrease.toFixed(1)}%</strong> (กติกา: ลดลงทุกๆ 0.5% ได้ 5 คะแนน)<br>
        คะแนนไขมันที่ได้: <strong>${fatScore.toFixed(2)} / 40.00 คะแนน</strong>
      </div>
    `;
  }

  // 5. Total Score
  const totalScore = bmiScore + muscleScore + fatScore;

  // Render elements
  if (elements.calcTotalScore) {
    elements.calcTotalScore.textContent = totalScore.toFixed(2);
    
    // Change score circle colors based on score range
    if (totalScore >= 70) {
      elements.calcTotalScore.parentElement.style.borderColor = 'var(--success)';
      elements.calcTotalScore.parentElement.style.background = 'radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0.03) 100%)';
    } else if (totalScore >= 40) {
      elements.calcTotalScore.parentElement.style.borderColor = 'var(--warning)';
      elements.calcTotalScore.parentElement.style.background = 'radial-gradient(circle, rgba(245, 158, 11, 0.15) 0%, rgba(245, 158, 11, 0.03) 100%)';
    } else {
      elements.calcTotalScore.parentElement.style.borderColor = 'var(--danger)';
      elements.calcTotalScore.parentElement.style.background = 'radial-gradient(circle, rgba(239, 68, 68, 0.15) 0%, rgba(239, 68, 68, 0.03) 100%)';
    }
  }
  
  if (elements.calcWeightScoreText) {
    elements.calcWeightScoreText.textContent = `${bmiScore.toFixed(2)} / 20.00 คะแนน`;
  }
  if (elements.calcWeightBar) {
    const weightBarPct = Math.min(100, Math.max(0, (bmiScore / 20.0) * 100));
    elements.calcWeightBar.style.width = `${weightBarPct}%`;
  }
  
  if (elements.calcMuscleScoreText) {
    elements.calcMuscleScoreText.textContent = `${muscleScore.toFixed(2)} / 40.00 คะแนน`;
  }
  if (elements.calcMuscleBar) {
    const muscleBarPct = Math.min(100, Math.max(0, (muscleScore / 40.0) * 100));
    elements.calcMuscleBar.style.width = `${muscleBarPct}%`;
  }
  
  if (elements.calcFatScoreText) {
    elements.calcFatScoreText.textContent = `${fatScore.toFixed(2)} / 40.00 คะแนน`;
  }
  if (elements.calcFatBar) {
    const fatBarPct = Math.min(100, Math.max(0, (fatScore / 40.0) * 100));
    elements.calcFatBar.style.width = `${fatBarPct}%`;
  }

  // Summary Math Explanation
  if (elements.calcExplanationText) {
    elements.calcExplanationText.innerHTML = `
      <div class="calc-explanation-title">📝 แสดงวิธีการคำนวณทีละขั้นตอน (100 คะแนนเต็ม)</div>
      <div class="calc-math-step">
        <strong>การวิเคราะห์ดัชนีมวลกายเริ่มต้น (BMI Step):</strong><br>
        สูตรคำนวณ: <span class="calc-formula-inline">น้ำหนักตัว (kg) / (ส่วนสูง (m))&sup2;</span><br>
        แทนค่า BMI เริ่มต้น: <span class="calc-formula-inline">${m1Weight} kg / (${heightM.toFixed(2)} m)&sup2; = ${m1Bmi.toFixed(2)}</span><br>
        ผลลัพธ์: ตกอยู่ในเกณฑ์ <strong>&ldquo;${category}&rdquo;</strong> (นำมาใช้เลือกสูตรคำนวณคะแนนในส่วนถัดไป)
      </div>
      ${bmiExplanation}
      ${muscleExplanation}
      ${fatExplanation}
      <div class="calc-math-step" style="border-bottom: none; margin-bottom: 0; padding-bottom: 0;">
        <strong>4) คะแนนสุขภาพรวม (Total Body Score):</strong><br>
        คำนวณจากผลรวมของทั้ง 3 มิติ (BMI 20 + กล้ามเนื้อ 40 + ไขมัน 40)<br>
        สูตรการคำนวณ: <span class="calc-formula-inline">คะแนน BMI + คะแนนกล้ามเนื้อ + คะแนนไขมัน</span><br>
        แทนค่า: <span class="calc-formula-inline">${bmiScore.toFixed(2)} + ${muscleScore.toFixed(2)} + ${fatScore.toFixed(2)} = ${totalScore.toFixed(2)} คะแนน</span><br>
        คะแนนสรุปทั้งหมดของคุณคือ: <strong style="font-size: 1.1rem; color: var(--primary-light);">${totalScore.toFixed(2)} / 100.00 คะแนน</strong>
      </div>
    `;
  }
}


