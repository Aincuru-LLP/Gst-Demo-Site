import React, { useEffect, useState } from 'react';

type PortalView =
  | 'home'
  | 'new_registration'
  | 'existing_pan'
  | 'verify_otp'
  | 'trn_generated'
  | 'dashboard';

type RegistrationRadioMode = 'new' | 'trn';

interface ExistingPanRecord {
  state: string;
  arn: string;
  dateOfArn: string;
  assignedTo: string;
  applicationType: string;
  gstin: string;
  gstinStatus: string;
  statusReason: string;
  tone: 'amber' | 'green' | 'red';
}

const DISTRICTS_BY_STATE: Record<string, string[]> = {
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli'],
  'Karnataka': ['Bengaluru Urban', 'Mysuru', 'Mangaluru'],
  'Maharashtra': ['Mumbai Suburban', 'Pune', 'Nagpur'],
  'Telangana': ['Hyderabad', 'Rangareddy'],
  'Kerala': ['Ernakulam', 'Thiruvananthapuram'],
  'Madhya Pradesh': ['Indore', 'Bhopal'],
  'Chandigarh': ['Chandigarh'],
};

const EXISTING_PAN_RECORDS: ExistingPanRecord[] = [
  {
    state: 'Madhya Pradesh',
    arn: 'AA231020000040R',
    dateOfArn: '13-10-2020',
    assignedTo: 'CENTER',
    applicationType: 'Normal',
    gstin: 'NA',
    gstinStatus: 'NA',
    statusReason:
      'Pending for Processing - Task is pending with the Tax Officer. Tax Officer is yet to act on the ARN.',
    tone: 'amber',
  },
  {
    state: 'Madhya Pradesh',
    arn: 'AA231020000043L',
    dateOfArn: '13-10-2020',
    assignedTo: 'STATE',
    applicationType: 'Normal',
    gstin: 'NA',
    gstinStatus: 'NA',
    statusReason: 'Approved',
    tone: 'green',
  },
  {
    state: 'Chandigarh',
    arn: 'AA041020000022P',
    dateOfArn: '13-10-2020',
    assignedTo: 'STATE',
    applicationType: 'Normal',
    gstin: 'NA',
    gstinStatus: 'NA',
    statusReason:
      'Pending for Processing - Task is pending with the Tax Officer. Tax Officer is yet to act on the ARN.',
    tone: 'amber',
  },
  {
    state: 'Telangana',
    arn: 'AA360820000087V',
    dateOfArn: '25-08-2020',
    assignedTo: 'STATE',
    applicationType: 'Normal',
    gstin: 'NA',
    gstinStatus: 'NA',
    statusReason: 'Rejected',
    tone: 'red',
  },
  {
    state: 'Madhya Pradesh',
    arn: 'AA231020000027F',
    dateOfArn: '12-10-2020',
    assignedTo: 'STATE',
    applicationType: 'Normal',
    gstin: 'NA',
    gstinStatus: 'NA',
    statusReason: 'Approved',
    tone: 'green',
  },
];

const STANDARD_NAV_ITEMS: Array<{ label: string; hasCaret?: boolean; active?: boolean }> = [
  { label: 'Home' },
  { label: 'Services', hasCaret: true, active: true },
  { label: 'GST Law' },
  { label: 'Downloads', hasCaret: true },
  { label: 'Search Taxpayer', hasCaret: true },
  { label: 'Help and Taxpayer Facilities' },
  { label: 'e-Invoice' },
  { label: 'News and Updates' },
];

const DASHBOARD_NAV_ITEMS: Array<{ label: string; hasCaret?: boolean; active?: boolean }> = [
  { label: 'Dashboard' },
  { label: 'Services', hasCaret: true, active: true },
  { label: 'GST Law' },
  { label: 'Downloads', hasCaret: true },
  { label: 'Search Taxpayer', hasCaret: true },
  { label: 'Help and Taxpayer Facilities' },
  { label: 'e-Invoice' },
  { label: 'News and Updates' },
];

function randomCaptcha(): string {
  const pool = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i += 1) {
    result += pool[Math.floor(Math.random() * pool.length)];
  }
  return result;
}

export const GstPortalTutorialPartA: React.FC = () => {
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlHeight = document.documentElement.style.height;
    const prevBodyHeight = document.body.style.height;

    document.documentElement.style.overflow = 'auto';
    document.body.style.overflow = 'auto';
    document.documentElement.style.height = 'auto';
    document.body.style.height = 'auto';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.height = prevHtmlHeight;
      document.body.style.height = prevBodyHeight;
    };
  }, []);

  const [view, setView] = useState<PortalView>('new_registration');
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false);
  const [registrationMenuOpen, setRegistrationMenuOpen] = useState(true);
  const [mode, setMode] = useState<RegistrationRadioMode>('new');

  // New Registration fields
  const [role, setRole] = useState('Taxpayer');
  const [stateName, setStateName] = useState('');
  const [district, setDistrict] = useState('');
  const [legalName, setLegalName] = useState('');
  const [pan, setPan] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [captchaText, setCaptchaText] = useState('972248');
  const [captchaInput, setCaptchaInput] = useState('');

  // TRN mode fields
  const [trnInput, setTrnInput] = useState('');
  const [trnEmail, setTrnEmail] = useState('');
  const [trnCaptchaText, setTrnCaptchaText] = useState('151126');
  const [trnCaptchaInput, setTrnCaptchaInput] = useState('');

  // OTP Verification & TRN fields
  const [mobileOtp, setMobileOtp] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(600);
  const [otpNotice, setOtpNotice] = useState('');
  const [generatedTrn, setGeneratedTrn] = useState('TRN267399525507');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoBanner, setInfoBanner] = useState('');

  const districts = stateName ? DISTRICTS_BY_STATE[stateName] ?? [] : [];
  const panChars = pan.padEnd(10, ' ').split('');
  const navItems = view === 'dashboard' ? DASHBOARD_NAV_ITEMS : STANDARD_NAV_ITEMS;

  const speakCaptcha = (value: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(value.split('').join(' '));
      utter.rate = 0.85;
      window.speechSynthesis.speak(utter);
    }
  };

  const handleStep10Proceed = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (mode === 'trn') {
      if (!trnInput.trim() || !trnEmail.trim() || !trnCaptchaInput.trim()) {
        setErrorMsg('Please fill all mandatory (*) fields before clicking PROCEED.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trnEmail.trim())) {
        setErrorMsg('Please enter a valid Email Address.');
        return;
      }
      if (trnCaptchaInput.trim().toUpperCase() !== trnCaptchaText.toUpperCase()) {
        setErrorMsg('Characters do not match the image below.');
        return;
      }
      setOtpSecondsLeft(600);
      setOtpNotice(
        'OTP sent to your mobile number and email address (valid for 10 minutes). OTP sent to mobile number and email address are different.'
      );
      setView('verify_otp');
      return;
    }

    if (
      !role ||
      !stateName ||
      !district ||
      !legalName.trim() ||
      !pan.trim() ||
      !email.trim() ||
      !mobile.trim() ||
      !captchaInput.trim()
    ) {
      setErrorMsg('Please fill all mandatory (*) fields before clicking PROCEED.');
      return;
    }

    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan.trim().toUpperCase())) {
      setErrorMsg('Enter a valid 10-character PAN (e.g., ABCDE1234X).');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Enter a valid Email Address of the Primary Authorized Signatory.');
      return;
    }

    if (!/^[6-9][0-9]{9}$/.test(mobile.trim())) {
      setErrorMsg('Enter a valid 10-digit Indian mobile number of the Primary Authorized Signatory.');
      return;
    }

    if (captchaInput.trim().toUpperCase() !== captchaText.toUpperCase()) {
      setErrorMsg('Characters do not match the image below.');
      return;
    }

    setView('existing_pan');
  };

  const handleStep11Proceed = () => {
    setErrorMsg('');
    setOtpSecondsLeft(600);
    setOtpNotice(
      'OTP sent to your mobile number and email address (valid for 10 minutes). OTP sent to mobile number and email address are different.'
    );
    setView('verify_otp');
  };

  const handleStep14Proceed = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!/^\d{6}$/.test(mobileOtp.trim()) || !/^\d{6}$/.test(emailOtp.trim())) {
      setErrorMsg('Enter valid 6-digit Mobile OTP and Email OTP (each valid for 10 minutes).');
      return;
    }

    const trnValue =
      mode === 'trn' && trnInput.trim()
        ? trnInput.trim().toUpperCase()
        : `TRN${Math.floor(100000000000 + Math.random() * 900000000000)}`;

    setGeneratedTrn(trnValue);
    setView('trn_generated');
  };

  const handleStep15ProceedToDashboard = () => {
    setErrorMsg('');
    const activeTrn = generatedTrn || 'TRN267399525507';
    const activeEmail = mode === 'trn' ? trnEmail : email;
    const activeMobile = mobile;
    setInfoBanner(
      `TRN acknowledgment sent for ${activeTrn}${activeEmail ? ` to ${activeEmail}` : ''}${activeMobile ? ` and +91 ${activeMobile}` : ''}.`
    );
    setView('dashboard');
  };

  const handleDownloadExisting = () => {
    const activePan = pan.trim() || 'AJIPA1572E';
    const lines = EXISTING_PAN_RECORDS.map(
      (r) =>
        `${r.state} | ARN: ${r.arn} | Date: ${r.dateOfArn} | Assigned: ${r.assignedTo} | Type: ${r.applicationType} | GSTIN: ${r.gstin} | Status: ${r.gstinStatus} | Remarks: ${r.statusReason}`
    ).join('\n');
    const content = `Existing Registrations / Pending Application for Registration on PAN - ${activePan}\n\n${lines}`;
    const blob = new Blob([content], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Existing_Registrations_${activePan}.pdf`;
    link.click();
    URL.revokeObjectURL(url);
    setInfoBanner(`Downloaded Existing Registrations summary for PAN ${activePan}.`);
  };

  const getRowBackground = (tone: ExistingPanRecord['tone']) => {
    if (tone === 'green') return '#86efac';
    if (tone === 'red') return '#ef4444';
    return '#f59e0b';
  };

  const activeStepNumber = view === 'verify_otp' ? 2 : 1;

  return (
    <div
      style={{
        minHeight: '100vh',
        height: 'auto',
        overflowY: 'auto',
        background: '#ffffff',
        fontFamily: '"Segoe UI", Arial, sans-serif',
        color: '#1f2937',
      }}
    >
      {/* Top Dark Navy Government Header */}
      <header
        style={{
          background: '#162447',
          color: '#ffffff',
          padding: '10px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 42,
              height: 46,
              background: '#ffffff',
              color: '#162447',
              borderRadius: 4,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 9,
              fontWeight: 800,
              lineHeight: 1.1,
              padding: 3,
            }}
            aria-label="Government of India Emblem"
          >
            <span style={{ fontSize: 13 }}>🏛️</span>
            <span style={{ fontSize: 7, marginTop: 1 }}>सत्यमेव जयते</span>
          </div>
          <div style={{ fontSize: 20, fontWeight: 500 }}>
            Government of India, States and Union Territories
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              setView('new_registration');
              setMode('new');
              setErrorMsg('');
            }}
            style={{
              background: '#ffffff',
              color: '#162447',
              border: 'none',
              padding: '7px 16px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              letterSpacing: 0.4,
            }}
          >
            REGISTER
          </button>
          <button
            type="button"
            onClick={() => {
              setView('new_registration');
              setMode('new');
              setErrorMsg('');
              setInfoBanner('Multi-State Registration mode selected under New Registration.');
            }}
            style={{
              background: '#ffffff',
              color: '#162447',
              border: 'none',
              padding: '7px 14px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              letterSpacing: 0.4,
            }}
          >
            MULTI-STATE REGISTRATION
          </button>
          <button
            type="button"
            onClick={() => {
              setView('new_registration');
              setMode('trn');
              setErrorMsg('');
            }}
            style={{
              background: '#ffffff',
              color: '#162447',
              border: 'none',
              padding: '7px 16px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              letterSpacing: 0.4,
            }}
          >
            LOGIN
          </button>
        </div>
      </header>

      {/* Primary Navigation Bar */}
      <nav
        style={{
          background: '#223666',
          color: '#ffffff',
          padding: '0 28px',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          flexWrap: 'wrap',
          fontSize: 13,
          position: 'relative',
        }}
      >
        {navItems.map((item) => {
          const isServices = item.label === 'Services';
          return (
            <div key={item.label} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  if (item.label === 'Home') {
                    setServicesMenuOpen(false);
                    setView('home');
                  } else if (item.label === 'Dashboard') {
                    setServicesMenuOpen(false);
                    setView('dashboard');
                  } else if (isServices) {
                    setServicesMenuOpen((prev) => !prev);
                  } else {
                    setServicesMenuOpen(false);
                    setView('new_registration');
                  }
                }}
                style={{
                  background: item.active ? '#109c8a' : 'transparent',
                  color: '#ffffff',
                  border: 'none',
                  padding: '11px 14px',
                  fontSize: 13,
                  fontWeight: item.active ? 600 : 400,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <span>{item.label}</span>
                {item.hasCaret && <span style={{ fontSize: 10 }}>▾</span>}
              </button>

              {isServices && servicesMenuOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    minWidth: 215,
                    background: '#ffffff',
                    color: '#1f2937',
                    border: '1px solid #cbd5e1',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                    zIndex: 30,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setRegistrationMenuOpen((prev) => !prev)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '9px 12px',
                      background: registrationMenuOpen ? '#f1f5f9' : '#ffffff',
                      color: '#0f172a',
                      border: 'none',
                      borderBottom: '1px solid #e2e8f0',
                      fontWeight: 600,
                      fontSize: 13,
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Registration</span>
                    <span>▸</span>
                  </button>

                  {registrationMenuOpen && (
                    <div style={{ padding: '6px 0', background: '#ffffff' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('new');
                          setView('new_registration');
                          setServicesMenuOpen(false);
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 14px',
                          background: '#ffffff',
                          color: '#0f172a',
                          border: '2px solid #dc2626',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          display: 'block',
                        }}
                      >
                        New Registration
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTrnInput(generatedTrn);
                          setMode('trn');
                          setView('new_registration');
                          setServicesMenuOpen(false);
                          setInfoBanner(
                            `Temporary Reference Number (TRN) login mode opened with ${generatedTrn}.`
                          );
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '7px 14px',
                          background: '#ffffff',
                          color: '#1f2937',
                          border: 'none',
                          fontSize: 12,
                          cursor: 'pointer',
                          display: 'block',
                        }}
                      >
                        Track Application Status
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Breadcrumb & Language Bar */}
      <div
        style={{
          padding: '10px 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 12,
          borderBottom: '1px solid #f1f5f9',
        }}
      >
        <div>
          {view === 'dashboard' ? (
            <span style={{ color: '#374151', fontSize: 13 }}>Dashboard</span>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setView('home')}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#2563eb',
                  cursor: 'pointer',
                  fontSize: 12,
                }}
              >
                Home
              </button>{' '}
              <span style={{ color: '#6b7280' }}>&gt;</span>{' '}
              <button
                type="button"
                onClick={() => setView('new_registration')}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#4b5563',
                  cursor: 'pointer',
                  fontSize: 12,
                }}
              >
                Registration
              </button>
              {view === 'verify_otp' && (
                <>
                  {' '}
                  <span style={{ color: '#6b7280' }}>&gt;</span>{' '}
                  <span style={{ color: '#4b5563' }}>Verify</span>
                </>
              )}
            </>
          )}
        </div>

        <div style={{ color: '#374151', fontSize: 12 }}>🌐 English</div>
      </div>

      {/* Full-Width Portal Content */}
      <main style={{ maxWidth: 980, margin: '0 auto', padding: '16px 32px 64px' }}>
        {view !== 'home' && view !== 'dashboard' && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-start',
              padding: '6px 16px 18px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 125 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: activeStepNumber === 1 ? '#f59e0b' : '#16a34a',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                {activeStepNumber === 2 ? '✓' : '1'}
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: activeStepNumber === 1 ? '#d97706' : '#15803d',
                  textAlign: 'center',
                }}
              >
                User Credentials
              </div>
            </div>

            <div style={{ width: 110, height: 1, background: '#9ca3af', marginTop: 18 }} />

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 125 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: activeStepNumber === 2 ? '#f59e0b' : '#6b7280',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                2
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontSize: 12,
                  fontWeight: 500,
                  color: activeStepNumber === 2 ? '#d97706' : '#4b5563',
                  textAlign: 'center',
                }}
              >
                OTP Verification
              </div>
            </div>
          </div>
        )}

        {infoBanner && (
          <div
            style={{
              marginBottom: 14,
              padding: '8px 12px',
              background: '#eff6ff',
              border: '1px solid #93c5fd',
              color: '#1e3a8a',
              fontSize: 12,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>{infoBanner}</span>
            <button
              type="button"
              onClick={() => setInfoBanner('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700 }}
            >
              ×
            </button>
          </div>
        )}

        {errorMsg && (
          <div
            style={{
              marginBottom: 14,
              padding: '9px 12px',
              background: '#fef2f2',
              border: '1px solid #ef4444',
              color: '#991b1b',
              fontSize: 12,
            }}
          >
            {errorMsg}
          </div>
        )}

        {view === 'home' && (
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 500, margin: '0 0 10px' }}>
              GST Home Page (https://www.gst.gov.in/)
            </h1>
            <p style={{ fontSize: 13, color: '#374151', marginBottom: 14 }}>
              Select <strong>Services &gt; Registration &gt; New Registration</strong> or click{' '}
              <strong>REGISTER NOW</strong> to begin Part A.
            </p>
            <button
              type="button"
              onClick={() => setView('new_registration')}
              style={{
                background: '#1e3a8a',
                color: '#ffffff',
                border: 'none',
                padding: '9px 20px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              REGISTER NOW
            </button>
          </div>
        )}

        {view === 'new_registration' && (
          <>
            <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 400, color: '#222222' }}>
              New Registration
            </h1>
            <div style={{ textAlign: 'right', fontSize: 12, color: '#374151', marginBottom: 14 }}>
              <span style={{ color: '#dc2626', fontWeight: 700 }}>•</span> indicates mandatory fields
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginBottom: 22, fontSize: 14 }}>
              <label
                onClick={() => {
                  setMode('new');
                  setErrorMsg('');
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    border: mode === 'new' ? '2px solid #22c55e' : '1.5px solid #9ca3af',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#ffffff',
                  }}
                >
                  {mode === 'new' && (
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} />
                  )}
                </span>
                <span>New Registration</span>
              </label>

              <label
                onClick={() => {
                  setMode('trn');
                  setErrorMsg('');
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}
              >
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    border: mode === 'trn' ? '2px solid #22c55e' : '1.5px solid #9ca3af',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#ffffff',
                  }}
                >
                  {mode === 'trn' && (
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} />
                  )}
                </span>
                <span>Temporary Reference Number (TRN)</span>
              </label>
            </div>

            {mode === 'new' ? (
              <form onSubmit={handleStep10Proceed} noValidate style={{ maxWidth: 460 }}>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
                    I am a<span style={{ color: '#dc2626' }}>*</span> ⓘ
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: '1px solid #d1d5db',
                      fontSize: 13,
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="Taxpayer">Taxpayer</option>
                    <option value="Tax Deductor">Tax Deductor</option>
                    <option value="Tax Collector (e-Commerce)">Tax Collector (e-Commerce)</option>
                    <option value="GST Practitioner">GST Practitioner</option>
                  </select>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
                    State / UT<span style={{ color: '#dc2626' }}>*</span> ⓘ
                  </label>
                  <select
                    value={stateName}
                    onChange={(e) => {
                      setStateName(e.target.value);
                      setDistrict('');
                    }}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: '1px solid #d1d5db',
                      fontSize: 13,
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="">Select</option>
                    {Object.keys(DISTRICTS_BY_STATE).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
                    District<span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <select
                    value={district}
                    disabled={!stateName}
                    onChange={(e) => setDistrict(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: '1px solid #d1d5db',
                      fontSize: 13,
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="">Select</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
                    Legal Name of the Business<span style={{ color: '#dc2626' }}>*</span> ⓘ
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Legal Name of the Business"
                    value={legalName}
                    onChange={(e) => setLegalName(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: '1px solid #d1d5db',
                      fontSize: 13,
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
                    Permanent Account Number (PAN)<span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="Enter Permanent Account Number (PAN)"
                    value={pan}
                    onChange={(e) =>
                      setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))
                    }
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: '1px solid #d1d5db',
                      fontSize: 13,
                      boxSizing: 'border-box',
                    }}
                  />
                  <div style={{ fontSize: 12, marginTop: 6, color: '#374151' }}>
                    ⓘ If you don&apos;t have PAN, Click{' '}
                    <button
                      type="button"
                      onClick={() =>
                        setInfoBanner(
                          'PAN is mandatory for registration with GST. In case you don’t have PAN, apply via PAN portal.'
                        )
                      }
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        color: '#2563eb',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                        fontSize: 12,
                      }}
                    >
                      here
                    </button>{' '}
                    to apply
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, fontSize: 11 }}>
                    <span style={{ fontWeight: 700 }}>Eg:</span>
                    {['A', 'B', 'C', 'D', 'E', '1', '2', '3', '4', 'X'].map((sampleChar, idx) => {
                      const typedChar = panChars[idx];
                      return (
                        <span
                          key={idx}
                          style={{
                            width: 18,
                            height: 20,
                            border: '1px solid #f472b6',
                            color: '#be185d',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                          }}
                        >
                          {typedChar && typedChar !== ' ' ? typedChar : sampleChar}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
                    Email Address<span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <div style={{ display: 'flex', border: '1px solid #d1d5db' }}>
                    <span style={{ background: '#e5e7eb', padding: '8px 10px', fontSize: 13 }}>✉</span>
                    <input
                      type="email"
                      placeholder="Enter Email Address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{ flex: 1, padding: '8px 10px', border: 'none', fontSize: 13 }}
                    />
                  </div>
                  <div style={{ fontSize: 12, marginTop: 4, color: '#374151' }}>
                    ⓘ OTP will be sent to this Email Address
                  </div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
                    Mobile Number<span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <div style={{ display: 'flex', border: '1px solid #d1d5db' }}>
                    <span
                      style={{
                        background: '#e5e7eb',
                        padding: '8px 10px',
                        fontSize: 13,
                        fontWeight: 700,
                      }}
                    >
                      +91
                    </span>
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="Enter Mobile Number"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      style={{ flex: 1, padding: '8px 10px', border: 'none', fontSize: 13 }}
                    />
                  </div>
                  <div style={{ fontSize: 12, marginTop: 4, color: '#374151' }}>
                    ⓘ Separate OTP will be sent to this mobile number
                  </div>
                </div>

                <div style={{ marginBottom: 18 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
                    Type the characters you see in the image below
                    <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter characters as displayed in the CAPTCHA image"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: '1px solid #d1d5db',
                      fontSize: 13,
                      marginBottom: 8,
                      boxSizing: 'border-box',
                    }}
                  />

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div
                      style={{
                        width: 170,
                        height: 44,
                        background: '#222222',
                        color: '#d4d4d8',
                        border: '1px solid #374151',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 22,
                        fontWeight: 700,
                        letterSpacing: 5,
                        position: 'relative',
                        overflow: 'hidden',
                        userSelect: 'none',
                        backgroundImage:
                          'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 5px), repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 6px)',
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 7,
                          height: 2,
                          background: '#ef4444',
                          transform: 'rotate(-2deg)',
                        }}
                      />
                      <span style={{ position: 'relative', zIndex: 1 }}>{captchaText}</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <button
                        type="button"
                        title="Play Captcha Audio"
                        onClick={() => speakCaptcha(captchaText)}
                        style={{
                          width: 24,
                          height: 20,
                          background: '#f3f4f6',
                          border: '1px solid #9ca3af',
                          cursor: 'pointer',
                          fontSize: 11,
                          lineHeight: 1,
                          padding: 0,
                        }}
                      >
                        🔊
                      </button>
                      <button
                        type="button"
                        title="Refresh Captcha"
                        onClick={() => {
                          setCaptchaText(randomCaptcha());
                          setCaptchaInput('');
                        }}
                        style={{
                          width: 24,
                          height: 20,
                          background: '#f3f4f6',
                          border: '1px solid #9ca3af',
                          cursor: 'pointer',
                          fontSize: 12,
                          lineHeight: 1,
                          padding: 0,
                        }}
                      >
                        ↻
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  style={{
                    background: '#1e3a8a',
                    color: '#ffffff',
                    border: 'none',
                    padding: '9px 22px',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    letterSpacing: 0.5,
                  }}
                >
                  PROCEED
                </button>
              </form>
            ) : (
              <form onSubmit={handleStep10Proceed} noValidate style={{ maxWidth: 460 }}>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                    Temporary Reference Number (TRN)<span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Temporary Reference Number (TRN)"
                    value={trnInput}
                    onChange={(e) => setTrnInput(e.target.value.toUpperCase())}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: '1px solid #d1d5db',
                      fontSize: 13,
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                    Email Address<span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="email"
                    placeholder="Enter Email Address"
                    value={trnEmail}
                    onChange={(e) => setTrnEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: '1px solid #d1d5db',
                      fontSize: 13,
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div style={{ marginBottom: 18 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                    Type the characters you see in the image below
                    <span style={{ color: '#dc2626' }}>*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter characters as displayed in the CAPTCHA image"
                    value={trnCaptchaInput}
                    onChange={(e) => setTrnCaptchaInput(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      border: '1px solid #d1d5db',
                      fontSize: 13,
                      marginBottom: 8,
                      boxSizing: 'border-box',
                    }}
                  />

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div
                      style={{
                        width: 170,
                        height: 44,
                        background: '#222222',
                        color: '#d4d4d8',
                        border: '1px solid #374151',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 22,
                        fontWeight: 700,
                        letterSpacing: 5,
                        position: 'relative',
                        overflow: 'hidden',
                        userSelect: 'none',
                        backgroundImage:
                          'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 5px), repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 6px)',
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 7,
                          height: 2,
                          background: '#ef4444',
                          transform: 'rotate(-2deg)',
                        }}
                      />
                      <span style={{ position: 'relative', zIndex: 1 }}>{trnCaptchaText}</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <button
                        type="button"
                        title="Play Captcha Audio"
                        onClick={() => speakCaptcha(trnCaptchaText)}
                        style={{
                          width: 24,
                          height: 20,
                          background: '#f3f4f6',
                          border: '1px solid #9ca3af',
                          cursor: 'pointer',
                          fontSize: 11,
                          lineHeight: 1,
                          padding: 0,
                        }}
                      >
                        🔊
                      </button>
                      <button
                        type="button"
                        title="Refresh Captcha"
                        onClick={() => {
                          setTrnCaptchaText(randomCaptcha());
                          setTrnCaptchaInput('');
                        }}
                        style={{
                          width: 24,
                          height: 20,
                          background: '#f3f4f6',
                          border: '1px solid #9ca3af',
                          cursor: 'pointer',
                          fontSize: 12,
                          lineHeight: 1,
                          padding: 0,
                        }}
                      >
                        ↻
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  style={{
                    background: '#1e3a8a',
                    color: '#ffffff',
                    border: 'none',
                    padding: '9px 22px',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    letterSpacing: 0.5,
                  }}
                >
                  PROCEED
                </button>
              </form>
            )}
          </>
        )}

        {view === 'existing_pan' && (
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
              Existing Registrations / Pending Application for Registration on PAN - {pan || 'AJIPA1572E'}
            </div>

            <div style={{ overflowX: 'auto', border: '1px solid #9ca3af' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: '#cbd5e1', textAlign: 'left' }}>
                    <th style={{ padding: 8, border: '1px solid #9ca3af' }}>State</th>
                    <th style={{ padding: 8, border: '1px solid #9ca3af' }}>ARN</th>
                    <th style={{ padding: 8, border: '1px solid #9ca3af' }}>Date of ARN</th>
                    <th style={{ padding: 8, border: '1px solid #9ca3af' }}>Assigned to</th>
                    <th style={{ padding: 8, border: '1px solid #9ca3af' }}>Application Type</th>
                    <th style={{ padding: 8, border: '1px solid #9ca3af' }}>GSTIN</th>
                    <th style={{ padding: 8, border: '1px solid #9ca3af' }}>GSTIN Status</th>
                    <th style={{ padding: 8, border: '1px solid #9ca3af' }}>
                      ARN Status and reason if applicable
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {EXISTING_PAN_RECORDS.map((row) => (
                    <tr key={row.arn} style={{ background: getRowBackground(row.tone) }}>
                      <td style={{ padding: 8, border: '1px solid #9ca3af' }}>{row.state}</td>
                      <td style={{ padding: 8, border: '1px solid #9ca3af' }}>{row.arn}</td>
                      <td style={{ padding: 8, border: '1px solid #9ca3af' }}>{row.dateOfArn}</td>
                      <td style={{ padding: 8, border: '1px solid #9ca3af' }}>{row.assignedTo}</td>
                      <td style={{ padding: 8, border: '1px solid #9ca3af' }}>{row.applicationType}</td>
                      <td style={{ padding: 8, border: '1px solid #9ca3af' }}>{row.gstin}</td>
                      <td style={{ padding: 8, border: '1px solid #9ca3af' }}>{row.gstinStatus}</td>
                      <td style={{ padding: 8, border: '1px solid #9ca3af' }}>{row.statusReason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: 12, fontSize: 13 }}>
              You already have above registrations under GST mapped against PAN. Do you wish to proceed?
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 14 }}>
              <button
                type="button"
                onClick={() => setView('new_registration')}
                style={{
                  padding: '7px 18px',
                  border: '1px solid #6b7280',
                  background: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                CANCEL
              </button>
              <button
                type="button"
                onClick={handleStep11Proceed}
                style={{
                  padding: '7px 20px',
                  border: 'none',
                  background: '#1e3a8a',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                PROCEED
              </button>
              <button
                type="button"
                onClick={handleDownloadExisting}
                style={{
                  padding: '7px 18px',
                  border: '1px solid #6b7280',
                  background: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                DOWNLOAD
              </button>
            </div>
          </div>
        )}

        {view === 'verify_otp' && (
          <form onSubmit={handleStep14Proceed} noValidate style={{ maxWidth: 460 }}>
            <h1 style={{ margin: '0 0 12px', fontSize: 20, fontWeight: 500, color: '#222222' }}>
              Verify OTP
            </h1>

            {otpNotice && (
              <div
                style={{
                  background: '#eff6ff',
                  border: '1px solid #93c5fd',
                  padding: 8,
                  fontSize: 12,
                  marginBottom: 14,
                  color: '#1e3a8a',
                }}
              >
                {otpNotice} ({Math.floor(otpSecondsLeft / 60)}m{' '}
                {String(otpSecondsLeft % 60).padStart(2, '0')}s validity)
              </div>
            )}

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
                Mobile OTP<span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="text"
                maxLength={6}
                placeholder="Enter Mobile OTP"
                value={mobileOtp}
                onChange={(e) => setMobileOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  border: '1px solid #d1d5db',
                  fontSize: 13,
                  boxSizing: 'border-box',
                }}
              />
              <div style={{ fontSize: 12, marginTop: 4, color: '#374151' }}>
                ⓘ Enter OTP sent to your mobile number
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 5 }}>
                Email OTP<span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                type="text"
                maxLength={6}
                placeholder="Enter Email OTP"
                value={emailOtp}
                onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  border: '1px solid #d1d5db',
                  fontSize: 13,
                  boxSizing: 'border-box',
                }}
              />
              <div style={{ fontSize: 12, marginTop: 4, color: '#374151' }}>
                ⓘ Enter OTP sent to your Email Address
              </div>
            </div>

            <div style={{ marginBottom: 16, fontSize: 12 }}>
              <button
                type="button"
                onClick={() => {
                  setOtpSecondsLeft(600);
                  setMobileOtp('');
                  setEmailOtp('');
                  setErrorMsg('');
                  setOtpNotice(
                    'Fresh OTPs resent to your registered mobile number and email address (valid for 10 minutes).'
                  );
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  padding: 0,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                }}
              >
                Need OTP to be resent? Click here
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                onClick={() => setView(mode === 'trn' ? 'new_registration' : 'existing_pan')}
                style={{
                  padding: '8px 18px',
                  border: '1px solid #6b7280',
                  background: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                BACK
              </button>
              <button
                type="submit"
                style={{
                  padding: '8px 22px',
                  border: 'none',
                  background: '#1e3a8a',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                PROCEED
              </button>
            </div>
          </form>
        )}

        {view === 'trn_generated' && (
          <div>
            <h1 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 500, color: '#15803d' }}>
              Temporary Reference Number (TRN) Generated
            </h1>
            <div style={{ fontSize: 14, marginBottom: 10 }}>
              <strong>TRN:</strong> {generatedTrn}
            </div>
            <div style={{ fontSize: 13, marginBottom: 14, color: '#374151' }}>
              {mode === 'trn'
                ? `TRN OTP verification completed for ${trnEmail}.`
                : `Part A completed for ${legalName} (${pan}) — ${district}, ${stateName}.`}
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleStep15ProceedToDashboard}
                style={{
                  padding: '8px 22px',
                  background: '#1e3a8a',
                  color: '#ffffff',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                PROCEED
              </button>
              <button
                type="button"
                onClick={() => {
                  setView('new_registration');
                  setCaptchaInput('');
                  setTrnCaptchaInput('');
                  setMobileOtp('');
                  setEmailOtp('');
                }}
                style={{
                  padding: '8px 18px',
                  background: '#ffffff',
                  color: '#1e3a8a',
                  border: '1px solid #1e3a8a',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: 12,
                }}
              >
                Start Another Registration (Part A)
              </button>
            </div>
          </div>
        )}

        {view === 'dashboard' && (
          <div>
            <h1 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 500, color: '#222222' }}>
              My Saved Applications
            </h1>

            <div style={{ overflowX: 'auto', border: '1px solid #9ca3af', marginBottom: 22 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: '#e5e7eb', textAlign: 'left', color: '#111827' }}>
                    <th style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>Creation Date</th>
                    <th style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>Form No.</th>
                    <th style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>
                      Form Description
                    </th>
                    <th style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>Expiry Date</th>
                    <th style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>Status</th>
                    <th style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'center' }}>
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>23/11/2023</td>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>GST REG-01</td>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>
                      Application for New Registration
                    </td>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>08/12/2023</td>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1' }}>
                      Draft <span style={{ color: '#2563eb' }}>ⓘ</span>
                    </td>
                    <td style={{ padding: '8px 10px', border: '1px solid #cbd5e1', textAlign: 'center' }}>
                      <button
                        type="button"
                        title="Continue Part B (Form GST REG-01)"
                        onClick={() => {
                          setTrnInput(generatedTrn);
                          setMode('trn');
                          setView('new_registration');
                          setInfoBanner(
                            `Enter TRN ${generatedTrn}, Email Address, and CAPTCHA, then click PROCEED.`
                          );
                        }}
                        style={{
                          background: '#1e3a8a',
                          color: '#ffffff',
                          border: 'none',
                          padding: '4px 8px',
                          cursor: 'pointer',
                          fontSize: 12,
                        }}
                      >
                        ✎
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h2 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 500, color: '#222222' }}>
              Track Application Status
            </h2>
            <div style={{ fontSize: 13, color: '#374151', marginBottom: 18 }}>
              You do not have any submitted applications
            </div>

            <button
              type="button"
              onClick={() => {
                setTrnInput(generatedTrn);
                setMode('trn');
                setView('new_registration');
                setInfoBanner(
                  `Enter TRN ${generatedTrn}, Email Address, and CAPTCHA, then click PROCEED.`
                );
              }}
              style={{
                background: '#1e3a8a',
                color: '#ffffff',
                border: 'none',
                padding: '8px 18px',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Continue with TRN
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default GstPortalTutorialPartA;