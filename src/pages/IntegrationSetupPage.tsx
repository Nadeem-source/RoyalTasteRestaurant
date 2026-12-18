import { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  RefreshCw,
  Unplug,
  AlertCircle,
} from 'lucide-react';
import codeGsSource from '../../google-apps-script/Code.gs?raw';
import { SHEET_SCHEMAS } from '../data/appsScriptSource';
import {
  getAppsScriptUrl,
  setAppsScriptUrl,
  testAppsScriptConnection,
} from '../services/api';

interface IntegrationSetupPageProps {
  embedded?: boolean;
  onDataRefresh: () => Promise<void>;
  onNotify: (
    type: 'success' | 'error' | 'info',
    title: string,
    message?: string
  ) => void;
}

export function IntegrationSetupPage({
  embedded = false,
  onDataRefresh,
  onNotify,
}: IntegrationSetupPageProps) {
  const [urlInput, setUrlInput] = useState(getAppsScriptUrl());
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const handleTestAndSave = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testAppsScriptConnection(urlInput);
      setTestResult(res);
      if (res.ok) {
        setAppsScriptUrl(urlInput);
        await onDataRefresh();
        onNotify('success', 'Google Sheets Connected', res.message);
      } else {
        onNotify('error', 'Connection Failed', res.message);
      }
    } finally {
      setTesting(false);
    }
  };

  const handleDisconnect = async () => {
    setAppsScriptUrl('');
    setUrlInput('');
    setTestResult(null);
    await onDataRefresh();
    onNotify(
      'info',
      'Switched to Local Demo Storage',
      'Orders and menu edits are stored locally in this browser until you reconnect.'
    );
  };

  const copyAppsScript = () => {
    navigator.clipboard?.writeText(codeGsSource);
    onNotify(
      'success',
      'Copied Complete Code.gs',
      'Paste this into Extensions -> Apps Script in your Google Sheet.'
    );
  };

  const downloadCsvHeaders = (sheetName: string, headers: string[]) => {
    const csv = headers.join(',') + '\n';
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sheetName}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeUrl = getAppsScriptUrl();

  const content = (
    <div className="space-y-8">
      {/* Live Connector Card */}
      <div className="rounded-2xl border border-[#402819]/20 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9A7009]">
              <Database className="h-4 w-4" />
              <span>Google Apps Script Web App Connector</span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#151515]">
              Connect Your Google Sheets Database
            </h2>
            <p className="mt-1 text-sm text-[#402819]/80">
              Current Status:{' '}
              <span className="font-semibold text-[#151515]">
                {activeUrl
                  ? 'Connected to Google Apps Script'
                  : 'Local Demo Storage (No external Apps Script URL configured yet)'}
              </span>
            </p>
          </div>
          {activeUrl && (
            <button
              type="button"
              onClick={handleDisconnect}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-300 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              <Unplug className="h-3.5 w-3.5" />
              Disconnect URL
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"
            aria-label="Google Apps Script Web App URL"
            className="flex-1 rounded-lg border border-[#402819]/25 px-3.5 py-2.5 font-mono text-xs text-[#151515] focus:border-[#D4A017] focus:outline-none"
          />
          <button
            type="button"
            disabled={testing || !urlInput.trim()}
            onClick={handleTestAndSave}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#D4A017] px-5 py-2.5 text-xs font-bold text-[#151515] hover:bg-[#E2B128] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-4 w-4 ${testing ? 'animate-spin' : ''}`} />
            {testing ? 'Testing...' : 'Test & Connect'}
          </button>
        </div>

        {testResult && (
          <div
            className={`mt-4 flex items-start gap-2.5 rounded-xl border p-4 text-xs ${
              testResult.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {testResult.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{testResult.message}</span>
          </div>
        )}
      </div>

      {/* Step-by-Step Deployment Guide */}
      <div className="rounded-2xl border border-[#402819]/20 bg-white p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-[#151515]">
          Required Credentials &amp; 5-Minute Setup Guide
        </h2>
        <ol className="mt-5 space-y-4 text-sm text-[#402819]">
          <li className="rounded-xl border border-[#402819]/10 bg-[#FFF8E7]/60 p-4">
            <span className="font-bold text-[#151515]">
              1. Create a Google Sheet:
            </span>{' '}
            Open{' '}
            <a
              href="https://sheets.new"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#9A7009] underline"
            >
              sheets.new <ExternalLink className="h-3 w-3" />
            </a>{' '}
            and name it <strong>ROYAL TASTE Database</strong>. Copy the
            Spreadsheet ID from the URL between <code>/d/</code> and{' '}
            <code>/edit</code>.
          </li>
          <li className="rounded-xl border border-[#402819]/10 bg-[#FFF8E7]/60 p-4">
            <span className="font-bold text-[#151515]">
              2. Paste the Apps Script Backend:
            </span>{' '}
            In your Google Sheet, click{' '}
            <strong>Extensions → Apps Script</strong>, replace everything in{' '}
            <code>Code.gs</code> with the script below, and save.
          </li>
          <li className="rounded-xl border border-[#402819]/10 bg-[#FFF8E7]/60 p-4">
            <span className="font-bold text-[#151515]">
              3. Initialize All 9 Sheets &amp; Admin Password:
            </span>{' '}
            In the Apps Script editor, select <code>setupDatabase</code> from
            the function dropdown and click <strong>Run</strong> (grant
            permission when prompted). Then run{' '}
            <code>
              setAdminCredentials(&apos;your-admin@email.com&apos;,
              &apos;StrongPasscode123&apos;)
            </code>{' '}
            once—this stores your salted SHA-256 admin hash in{' '}
            <strong>Script Properties</strong> without hardcoding secrets.
          </li>
          <li className="rounded-xl border border-[#402819]/10 bg-[#FFF8E7]/60 p-4">
            <span className="font-bold text-[#151515]">
              4. Deploy as Web App:
            </span>{' '}
            Click <strong>Deploy → New deployment</strong>, choose{' '}
            <strong>Web app</strong>, set <em>Execute as</em> to{' '}
            <strong>Me</strong> and <em>Who has access</em> to{' '}
            <strong>Anyone</strong>, then copy the generated{' '}
            <code>/exec</code> URL and paste it above.
          </li>
        </ol>

        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-[#151515]">
              Complete Google Apps Script Code (<code>Code.gs</code>)
            </h3>
            <button
              type="button"
              onClick={copyAppsScript}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#151515] px-4 py-2 text-xs font-semibold text-[#FFF8E7] hover:bg-[#402819]"
            >
              <Copy className="h-3.5 w-3.5 text-[#D4A017]" />
              Copy Complete Code.gs
            </button>
          </div>
          <pre className="mt-3 max-h-80 overflow-auto rounded-xl border border-[#402819] bg-[#151515] p-4 font-mono text-xs leading-relaxed text-[#FFF8E7]/90">
            {codeGsSource}
          </pre>
        </div>
      </div>

      {/* 9-Sheet Database Schemas */}
      <div className="rounded-2xl border border-[#402819]/20 bg-white p-6 sm:p-8">
        <h2 className="font-display text-2xl font-bold text-[#151515]">
          9 Google Sheets Table Headers
        </h2>
        <p className="mt-1 text-sm text-[#402819]/80">
          Created automatically by <code>setupDatabase()</code>, or download
          individual CSV header templates below.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SHEET_SCHEMAS.map((sheet) => (
            <div
              key={sheet.name}
              className="flex flex-col justify-between rounded-xl border border-[#402819]/15 bg-[#FFF8E7]/50 p-4"
            >
              <div>
                <h3 className="font-mono text-sm font-bold text-[#151515]">
                  {sheet.name}
                </h3>
                <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#402819]/85">
                  {sheet.headers.join(', ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadCsvHeaders(sheet.name, sheet.headers)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A7009] hover:underline"
              >
                <Download className="h-3.5 w-3.5" />
                Download {sheet.name}.csv
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen bg-[#FFF8E7] text-[#151515]">
      <section className="border-b border-[#402819] bg-[#151515] py-12 text-[#FFF8E7]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#D4A017]">
            Database &amp; Backend Configuration
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-5xl">
            Google Sheets &amp; Apps Script Integration
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#FFF8E7]/80">
            Connect your Google Sheet via a deployed Google Apps Script Web App
            URL. Until connected, all menus, cart, accounts, and orders run on
            local browser storage.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
        {content}
      </div>
    </div>
  );
}
