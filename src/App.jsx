import { useEffect, useMemo, useState } from 'react';
import { DEMO_REPORTS } from './data/demoReports';
import {
  firebaseConfig,
  firebaseInitError,
  isFirebaseConfigured,
} from './firebase';
import { subscribeToReports } from './services/reportsService';
import {
  computeAreaMetrics,
  computeAreaOperatorMatrix,
  computeDashboardSummary,
  computeIssueDistribution,
  computeOperatorMetrics,
} from './utils/analytics';
import { generateRuleBasedBanglaInsights } from './utils/banglaSummary';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { NetworkInsightsPage } from './pages/NetworkInsightsPage';
import { ReportProblemPage } from './pages/ReportProblemPage';
import { OperatorComparisonPage } from './pages/OperatorComparisonPage';
import { AboutPage } from './pages/AboutPage';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [preselectedArea, setPreselectedArea] = useState('');
  const [preselectedOperator, setPreselectedOperator] = useState('');
  const [liveReports, setLiveReports] = useState([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [firestoreError, setFirestoreError] = useState(firebaseInitError);
  const [isDemoMode, setIsDemoMode] = useState(!isFirebaseConfigured);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    setFirestoreError(null);

    const unsubscribe = subscribeToReports({
      onData: (items) => {
        setLiveReports(items);
        setLoading(false);
        setFirestoreError(null);
      },
      onError: (error) => {
        setFirestoreError(
          error?.message ||
            'Unable to read reports from Cloud Firestore. Check Firestore rules and network connectivity.'
        );
        setLoading(false);
      },
    });

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [retryToken]);

  const activeReports = isDemoMode ? DEMO_REPORTS : liveReports;

  const areaMetrics = useMemo(
    () => computeAreaMetrics(activeReports),
    [activeReports]
  );

  const operatorMetrics = useMemo(
    () => computeOperatorMetrics(activeReports),
    [activeReports]
  );

  const issueDistribution = useMemo(
    () => computeIssueDistribution(activeReports),
    [activeReports]
  );

  const areaOperatorMatrix = useMemo(
    () => computeAreaOperatorMatrix(activeReports),
    [activeReports]
  );

  const summary = useMemo(
    () => computeDashboardSummary(activeReports, areaMetrics, operatorMetrics),
    [activeReports, areaMetrics, operatorMetrics]
  );

  const banglaInsights = useMemo(
    () => generateRuleBasedBanglaInsights(activeReports, areaMetrics),
    [activeReports, areaMetrics]
  );

  const handlePreselectAreaForReport = (areaId, operatorId = '') => {
    setPreselectedArea(areaId);
    setPreselectedOperator(operatorId);
    setActiveTab('report');
  };

  const handleReportSubmitted = () => {
    if (isFirebaseConfigured && isDemoMode) {
      setIsDemoMode(false);
    }
  };

  return (
    <Layout
      activeTab={activeTab}
      onNavigate={setActiveTab}
      isFirebaseConfigured={isFirebaseConfigured}
      projectId={firebaseConfig.projectId}
      isDemoMode={isDemoMode}
      onToggleDemoMode={() => setIsDemoMode((prev) => !prev)}
      totalActiveReports={activeReports.length}
    >
      {activeTab === 'dashboard' && (
        <DashboardPage
          reports={activeReports}
          areaMetrics={areaMetrics}
          summary={summary}
          banglaInsights={banglaInsights}
          loading={loading}
          error={firestoreError}
          onRetry={() => setRetryToken((t) => t + 1)}
          isDemoMode={isDemoMode}
          onNavigate={setActiveTab}
          onPreselectAreaForReport={handlePreselectAreaForReport}
          onEnableDemoMode={() => setIsDemoMode(true)}
        />
      )}

      {activeTab === 'insights' && (
        <NetworkInsightsPage
          reports={activeReports}
          areaMetrics={areaMetrics}
          areaOperatorMatrix={areaOperatorMatrix}
          issueDistribution={issueDistribution}
          banglaInsights={banglaInsights}
          loading={loading}
          error={firestoreError}
          onRetry={() => setRetryToken((t) => t + 1)}
          isDemoMode={isDemoMode}
          onNavigate={setActiveTab}
          onEnableDemoMode={() => setIsDemoMode(true)}
        />
      )}

      {activeTab === 'report' && (
        <ReportProblemPage
          preselectedArea={preselectedArea}
          preselectedOperator={preselectedOperator}
          isFirebaseConfigured={isFirebaseConfigured}
          onNavigate={setActiveTab}
          onReportSubmitted={handleReportSubmitted}
        />
      )}

      {activeTab === 'comparison' && (
        <OperatorComparisonPage
          reports={activeReports}
          loading={loading}
          error={firestoreError}
          onRetry={() => setRetryToken((t) => t + 1)}
          isDemoMode={isDemoMode}
          onNavigate={setActiveTab}
          onEnableDemoMode={() => setIsDemoMode(true)}
        />
      )}

      {activeTab === 'about' && (
        <AboutPage
          isFirebaseConfigured={isFirebaseConfigured}
          projectId={firebaseConfig.projectId}
          onNavigate={setActiveTab}
        />
      )}
    </Layout>
  );
}
