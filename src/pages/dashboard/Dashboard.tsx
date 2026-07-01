import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Shield, 
  Search, 
  FileText, 
  Layers, 
  Trash2, 
  ArrowRight, 
  Loader2, 
  Globe, 
  CheckCircle2, 
  AlertCircle 
} from "lucide-react";
import { getScanStats, getScanHistory, searchScans, deleteScan } from "@/services/scanService";
import ConfirmDialog from "@/components/ConfirmDialog";

interface ScanStats {
  totalScans: number;
  totalFiles: number;
  pdfCount: number;
  pptCount: number;
  docCount: number;
}

export default function Dashboard() {
  const navigate = useNavigate();

  // Stats States
  const [stats, setStats] = useState<ScanStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // History States
  const [historyScans, setHistoryScans] = useState<any[]>([]);
  const [historyPage, setHistoryPage] = useState(0);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [historyTotalElements, setHistoryTotalElements] = useState(0);
  const [historySearchQuery, setHistorySearchQuery] = useState("");
  const [historyLoading, setHistoryLoading] = useState(true);

  // New Scan State
  const [newScanUrl, setNewScanUrl] = useState("");

  // Reusable Dialog States
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedScanId, setSelectedScanId] = useState<number | null>(null);

  // Load overall dashboard metrics
  const fetchStats = async () => {
    try {
      const response = await getScanStats();
      if (response && response.success && response.data) {
        setStats(response.data);
      }
    } catch (err) {
      console.error("Failed to load dashboard statistics:", err);
    } finally {
      setStatsLoading(false);
    }
  };

  // Fetch paginated history
  const fetchHistory = async (page: number, query: string) => {
    setHistoryLoading(true);
    try {
      let data;
      if (query.trim()) {
        const response = await searchScans(query.trim(), page, 8);
        data = response.data;
      } else {
        const response = await getScanHistory(page, 8);
        data = response.data;
      }
      if (data) {
        setHistoryScans(data.content || []);
        setHistoryTotalPages(data.totalPages || 1);
        setHistoryTotalElements(data.totalElements || 0);
        setHistoryPage(page);
      }
    } catch (err) {
      console.error("Failed to fetch scan history:", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchHistory(0, "");
  }, []);

  // Debounced scan history search when typing
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchHistory(0, historySearchQuery);
    }, 400);
    return () => clearTimeout(handler);
  }, [historySearchQuery]);

  const handleDeleteClick = (scanId: number) => {
    setSelectedScanId(scanId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedScanId === null) return;
    try {
      await deleteScan(selectedScanId);
      // Reload stats and current page
      fetchStats();
      const targetPage = (historyScans.length === 1 && historyPage > 0) ? historyPage - 1 : historyPage;
      fetchHistory(targetPage, historySearchQuery);
    } catch (err) {
      console.error("Failed to delete scan:", err);
    } finally {
      setDeleteDialogOpen(false);
      setSelectedScanId(null);
    }
  };

  const handleLoadScan = (scanUrl: string) => {
    let formattedUrl = scanUrl.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }
    // Add timestamp to force re-scan even for the same URL
    navigate(`/results?url=${encodeURIComponent(formattedUrl)}&t=${Date.now()}`);
  };

  const handleNewScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScanUrl.trim()) return;
    handleLoadScan(newScanUrl);
    setNewScanUrl(""); // Clear input after submitting
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-8 relative z-10 font-display" id="dashboard-viewport">
      {/* Glow decorative circles */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[80vw] max-w-[900px] h-[300px] rounded-full bg-blue-500/5 blur-[100px] -z-10 pointer-events-none" />

      {/* Header and Title */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center justify-center gap-2">
          <Shield className="w-6 h-6 text-blue-600" />
          Dashboard
        </h1>
        <p className="text-xs text-slate-500 mt-1 font-sans">
          Your scans, stats, and history at a glance.
        </p>
      </div>

      {/* Centered Scan Input Section */}
      <div className="flex justify-center mb-10">
        <form onSubmit={handleNewScanSubmit} className="flex items-center rounded-2xl bg-white border border-slate-200 p-1.5 pl-5 shadow-sm focus-within:border-blue-500/50 focus-within:shadow-[0_0_20px_rgba(59,130,246,0.08)] transition-all w-full max-w-xl">
          <Search className="w-4 h-4 text-slate-400 mr-3 flex-shrink-0" />
          <input
            type="text"
            value={newScanUrl}
            onChange={(e) => setNewScanUrl(e.target.value)}
            className="w-full bg-transparent border-none outline-none text-sm text-slate-800 placeholder-slate-400 focus:ring-0 font-sans"
            placeholder="Enter a website URL to scan..."
            id="dashboard-scan-input"
          />
          <button
            type="submit"
            disabled={!newScanUrl.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition-colors cursor-pointer disabled:opacity-50 flex-shrink-0"
            id="dashboard-scan-btn"
          >
            Scan
          </button>
        </form>
      </div>

      {/* Statistics Row */}
      {statsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-white border border-slate-200/60 p-5 flex flex-col justify-between animate-pulse">
              <div className="h-3 bg-slate-100 rounded w-1/2" />
              <div className="h-6 bg-slate-100 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-10" id="stats-summary-row">
          {/* Card 1: Total Scans */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-450 font-bold group-hover:text-blue-600 transition-colors">
              Total Scans
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-bold font-mono text-slate-800">{stats?.totalScans || 0}</span>
              <span className="text-[10px] text-slate-400">websites</span>
            </div>
          </div>

          {/* Card 2: Total Files */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-450 font-bold group-hover:text-indigo-600 transition-colors">
              Total Files
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-bold font-mono text-slate-800">{stats?.totalFiles || 0}</span>
              <span className="text-[10px] text-slate-400">files</span>
            </div>
          </div>

          {/* Card 3: PDF Count */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-450 font-bold group-hover:text-red-500 transition-colors">
                PDF Files
              </span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-500/10 text-red-500 uppercase">PDF</span>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-bold font-mono text-slate-800">{stats?.pdfCount || 0}</span>
              <span className="text-[10px] text-slate-400">
                ({stats?.totalFiles ? Math.round(((stats.pdfCount || 0) / stats.totalFiles) * 100) : 0}%)
              </span>
            </div>
          </div>

          {/* Card 4: Word Count */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-450 font-bold group-hover:text-blue-500 transition-colors">
                Word Files
              </span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500 uppercase">DOC</span>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-bold font-mono text-slate-800">{stats?.docCount || 0}</span>
              <span className="text-[10px] text-slate-400">
                ({stats?.totalFiles ? Math.round(((stats.docCount || 0) / stats.totalFiles) * 100) : 0}%)
              </span>
            </div>
          </div>

          {/* Card 5: Slides Count */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group">
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-450 font-bold group-hover:text-amber-500 transition-colors">
                Slides / PPT
              </span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 uppercase">PPT</span>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-bold font-mono text-slate-800">{stats?.pptCount || 0}</span>
              <span className="text-[10px] text-slate-400">
                ({stats?.totalFiles ? Math.round(((stats.pptCount || 0) / stats.totalFiles) * 100) : 0}%)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Scan History Section */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm" id="dashboard-scans-panel">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-6">
          <div>
            <h2 className="text-base font-bold text-slate-800">Scan History</h2>
            <p className="text-[11px] text-slate-450 mt-0.5 font-sans">
              All your scanned websites and their discovered files.
            </p>
          </div>

          {/* Table Search Input */}
          <div className="w-full sm:max-w-xs bg-slate-50 border border-slate-200 rounded-xl p-1.5 flex items-center focus-within:bg-white focus-within:border-blue-500/40 transition-all">
            <Search className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1" />
            <input
              type="text"
              value={historySearchQuery}
              onChange={(e) => setHistorySearchQuery(e.target.value)}
              placeholder="Search scans..."
              className="w-full bg-transparent border-none outline-none px-1 text-xs text-slate-800 placeholder-slate-400 font-sans"
            />
            {historySearchQuery && (
              <button
                onClick={() => setHistorySearchQuery("")}
                className="text-slate-400 hover:text-slate-700 text-xs px-2 cursor-pointer font-sans"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* History Table */}
        {historyLoading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 className="w-7 h-7 text-blue-600 animate-spin mb-3" />
            <span className="text-xs text-slate-550">Loading scans...</span>
          </div>
        ) : historyScans.length === 0 ? (
          <div className="text-center py-20 px-4">
            <Globe className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-sm font-bold text-slate-800">No scans found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed font-sans">
              You haven't scanned any websites yet. Use the search bar above to scan your first website.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-[10px] uppercase font-mono tracking-wider text-slate-450">
                  <th className="py-4 px-6 font-semibold">Website</th>
                  <th className="py-4 px-6 font-semibold">Title</th>
                  <th className="py-4 px-6 font-semibold">Scanned At</th>
                  <th className="py-4 px-6 font-semibold text-center">Files Found</th>
                  <th className="py-4 px-6 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {historyScans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6 font-mono font-medium text-blue-600 break-all max-w-[200px]">
                      {scan.url}
                    </td>
                    <td className="py-4 px-6 text-slate-700 font-medium truncate max-w-[200px]" title={scan.title}>
                      {scan.title || "No Title"}
                    </td>
                    <td className="py-4 px-6 text-slate-550 font-mono">
                      {new Date(scan.scannedAt).toLocaleString()}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-blue-50 border border-blue-100 text-[10px] font-bold text-blue-600 font-mono">
                        {scan.filesFound}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => handleLoadScan(scan.url)}
                        className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-100 text-[10px] font-semibold text-blue-600 cursor-pointer transition-colors"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleDeleteClick(scan.id)}
                        className="p-1.5 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Delete scan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination controls */}
            {historyTotalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 pt-5 mt-5">
                <span className="text-[10px] font-mono text-slate-500">
                  Page {historyPage + 1} of {historyTotalPages} (Total: {historyTotalElements})
                </span>
                <div className="flex gap-2">
                  <button
                    disabled={historyPage === 0}
                    onClick={() => fetchHistory(historyPage - 1, historySearchQuery)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[10px] font-semibold text-slate-650 hover:bg-slate-50 disabled:opacity-50 cursor-pointer transition-colors"
                  >
                    Prev
                  </button>
                  <button
                    disabled={historyPage >= historyTotalPages - 1}
                    onClick={() => fetchHistory(historyPage + 1, historySearchQuery)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[10px] font-semibold text-slate-650 hover:bg-slate-50 disabled:opacity-50 cursor-pointer transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        title="Delete Scan"
        message="Are you sure you want to delete this scan? This will remove all files and history for this website."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setSelectedScanId(null);
        }}
      />
    </div>
  );
}
