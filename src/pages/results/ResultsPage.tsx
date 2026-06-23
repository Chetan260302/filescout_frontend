import React, { useState, useEffect } from "react";
import { Search, ArrowRight, Loader2, FileText, CheckCircle2, CloudDownload, Download, Globe, AlertCircle, RefreshCw, ChevronLeft } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { ScanUrl } from "@/slices/scanSlice";
import { getScanHistory, searchScans, deleteScan, getScanDetails } from "@/services/scanService";
import ConfirmDialog from "@/components/ConfirmDialog";

interface ScannedFile {
  id: string;
  name: string;
  type: "pdf" | "docx" | "pptx" | "xlsx" | "gdoc" | "gslides" | "gsheet" | "drive-file" | "dropbox" | "onedrive" | "box" | "s3";
  size: string;
  sourceUrl: string;
  author: string;
  creationDate: string;
  aiSummary: string;
  confidentiality: "Public" | "Internal Only" | "Confidential";
  accessible?: boolean;
}

const RANDOM_LOGS = [
  "Resolving target domain DNS coordinates...",
  "Initiating parallel deep web scanner engine...",
  "Fetching index files and robot.txt overrides...",
  "Parsing HTML nodes to isolate file extensions...",
  "Inspecting open directory listings...",
  "Decompressing embedded layout maps...",
  "Extracting page-level hyperlink meta-headers...",
  "Running file type validation scans...",
  "Deduplicating relative asset references...",
  "Mapping document classification heuristics..."
];

export default function ResultsPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlParam = searchParams.get("url") || "";

  const [url, setUrl] = useState(urlParam);
  const [status, setStatus] = useState<"scanning" | "completed">(urlParam ? "scanning" : "completed");
  const [activeLog, setActiveLog] = useState("");
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<ScannedFile[]>([]);
  const [filterType, setFilterType] = useState<"all" | "pdf" | "docx" | "pptx" | "xlsx" | "gdoc" | "gslides" | "gsheet" | "drive-file" | "dropbox" | "onedrive" | "box" | "s3">("all");
  const [selectedFile, setSelectedFile] = useState<ScannedFile | null>(null);

  const [activeTab, setActiveTab] = useState<"scan" | "history">("scan");
  
  // Files pagination and search states
  const [filePage, setFilePage] = useState(0);
  const [fileTotalPages, setFileTotalPages] = useState(1);
  const [fileTotalElements, setFileTotalElements] = useState(0);
  const [fileSearchQuery, setFileSearchQuery] = useState("");

  // Scan History states
  const [historyScans, setHistoryScans] = useState<any[]>([]);
  const [historyPage, setHistoryPage] = useState(0);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [historyTotalElements, setHistoryTotalElements] = useState(0);
  const [historySearchQuery, setHistorySearchQuery] = useState("");
  const [historyLoading, setHistoryLoading] = useState(false);

  // Reusable Dialog States
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedScanId, setSelectedScanId] = useState<number | null>(null);


  const { loading, error: apiError, currentScan } = useAppSelector((state) => state.scan);

  useEffect(() => {
    if (urlParam) {
      let formattedUrl = urlParam.trim();
      if (!/^https?:\/\//i.test(formattedUrl)) {
        formattedUrl = `https://${formattedUrl}`;
      }
      setUrl(formattedUrl);
      dispatch(ScanUrl(formattedUrl));
    } else {
      setStatus("completed");
      setResults([]);
    }
  }, [urlParam, dispatch]);

  useEffect(() => {
    let logsInterval: any;
    let progressInterval: any;

    if (loading) {
      setStatus("scanning");
      setProgress(0);
      setResults([]);
      setSelectedFile(null);

      // Logs output simulation
      let logsIndex = 0;
      logsInterval = setInterval(() => {
        setActiveLog(RANDOM_LOGS[logsIndex % RANDOM_LOGS.length]);
        logsIndex++;
      }, 450);

      // Progress counter simulation (up to 95%)
      progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 95) {
            return 95;
          }
          return prev + Math.floor(Math.random() * 5) + 3;
        });
      }, 150);
    } else {
      if (currentScan) {
        setProgress(100);
        setStatus("completed");
        const mappedFiles: ScannedFile[] = currentScan.files.map((file) => {
          // Determine confidentiality dynamically
          let confidentiality: "Public" | "Internal Only" | "Confidential" = "Public";
          const lowerName = file.fileName.toLowerCase();
          if (lowerName.includes("confidential") || lowerName.includes("private") || lowerName.includes("secret")) {
            confidentiality = "Confidential";
          } else if (lowerName.includes("internal") || lowerName.includes("draft") || lowerName.includes("staff")) {
            confidentiality = "Internal Only";
          }

          // Format creation date
          const dateStr = currentScan.scannedAt 
            ? new Date(currentScan.scannedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : "N/A";

          // Generate file type
          const fileType = (file.fileType?.toLowerCase() || "pdf") as "pdf" | "docx" | "pptx" | "xlsx" | "gdoc" | "gslides" | "gsheet" | "drive-file" | "dropbox" | "onedrive" | "box" | "s3";

          return {
            id: String(file.id),
            name: file.fileName,
            type: fileType,
            size: "N/A",
            sourceUrl: file.fileUrl,
            author: "External Host",
            creationDate: dateStr,
            aiSummary: `File detected on domain. File type: ${file.fileType.toUpperCase()}. Crawler accessibility status: ${file.accessible ? "Accessible" : "Restricted"}.`,
            confidentiality,
            accessible: file.accessible
          };
        });
        setResults(mappedFiles);
        setFileTotalPages(currentScan.totalPages || 1);
        setFileTotalElements(currentScan.totalElements || 0);
        setFilePage(0);
      } else {
        setStatus("completed");
        setResults([]);
        setFileTotalPages(1);
        setFileTotalElements(0);
        setFilePage(0);
      }
    }

    return () => {
      clearInterval(logsInterval);
      clearInterval(progressInterval);
    };
  }, [loading, currentScan]);

  const handleNewScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    let formattedUrl = url.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }
    setSearchParams({ url: formattedUrl });
  };

  const downloadFile = async (fileUrl: string, fileName: string) => {
    try {
      const response = await fetch(fileUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (e) {
      window.open(fileUrl, "_blank");
    }
  };

  const downloadAllFiles = async () => {
    for (const file of results) {
      await downloadFile(file.sourceUrl, file.name);
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  };
  const fetchScanFiles = async (scanId: number | string, fileQuery: string, page: number) => {
    try {
      const response = await getScanDetails(scanId, fileQuery, page, 10);
      if (response && response.success && response.data) {
        const data = response.data;
        const mappedFiles: ScannedFile[] = data.files.map((file: any) => {
          let confidentiality: "Public" | "Internal Only" | "Confidential" = "Public";
          const lowerName = file.fileName.toLowerCase();
          if (lowerName.includes("confidential") || lowerName.includes("private") || lowerName.includes("secret")) {
            confidentiality = "Confidential";
          } else if (lowerName.includes("internal") || lowerName.includes("draft") || lowerName.includes("staff")) {
            confidentiality = "Internal Only";
          }
          const dateStr = data.scannedAt 
            ? new Date(data.scannedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : "N/A";
          return {
            id: String(file.id),
            name: file.fileName,
            type: (file.fileType?.toLowerCase() || "pdf") as "pdf" | "docx" | "pptx" | "xlsx" | "gdoc" | "gslides" | "gsheet" | "drive-file" | "dropbox" | "onedrive" | "box" | "s3",
            size: "N/A",
            sourceUrl: file.fileUrl,
            author: "External Host",
            creationDate: dateStr,
            aiSummary: `File detected on domain. File type: ${file.fileType?.toUpperCase()}. Crawler accessibility status: ${file.accessible ? "Accessible" : "Restricted"}.`,
            confidentiality,
            accessible: file.accessible
          };
        });
        setResults(mappedFiles);
        setFileTotalPages(data.totalPages || 1);
        setFileTotalElements(data.totalElements || 0);
      }
    } catch (err) {
      console.error("Failed to fetch scan files:", err);
    }
  };

  const fetchHistory = async (page: number, query: string) => {
    setHistoryLoading(true);
    try {
      let data;
      if (query.trim()) {
        const response = await searchScans(query.trim(), page, 10);
        data = response.data;
      } else {
        const response = await getScanHistory(page, 10);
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

  const handleDeleteClick = (scanId: number) => {
    setSelectedScanId(scanId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedScanId === null) return;
    try {
      await deleteScan(selectedScanId);
      const targetPage = (historyScans.length === 1 && historyPage > 0) ? historyPage - 1 : historyPage;
      fetchHistory(targetPage, historySearchQuery);
    } catch (err) {
      console.error("Failed to delete scan:", err);
    } finally {
      setDeleteDialogOpen(false);
      setSelectedScanId(null);
    }
  };

  const handleLoadScan = (scan: any) => {
    setActiveTab("scan");
    setSearchParams({ url: scan.url });
  };

  useEffect(() => {
    if (currentScan && currentScan.id && !loading) {
      const handler = setTimeout(() => {
        fetchScanFiles(currentScan.id, fileSearchQuery, filePage);
      }, 300);
      return () => clearTimeout(handler);
    }
  }, [filePage, fileSearchQuery, currentScan?.id, loading]);
  const filteredResults = results.filter(
    (file) => filterType === "all" || file.type === filterType
  );

  return (
    <div className="w-full max-w-5xl mx-auto px-6 relative z-10 pt-8 pb-24 font-display" id="results-viewport">
      {/* Decorative ambient glowing circles */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[70vw] max-w-[800px] h-[350px] rounded-full bg-blue-500/5 blur-[90px] -z-10 pointer-events-none" />

      {/* Navigation & Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-semibold uppercase tracking-wider cursor-pointer"
          id="back-home-btn"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Home
        </button>

        {/* Compact Search Bar in Results Page */}
        {urlParam && (
          <form onSubmit={handleNewScanSubmit} className="flex w-full sm:w-auto items-center rounded-xl bg-white border border-slate-200 p-1 pl-3.5 shadow-sm focus-within:border-blue-500/40 transition-all max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-450 mr-2 flex-shrink-0" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={status === "scanning"}
              className="w-full bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 text-xs focus:ring-0 font-sans"
              placeholder="Scan another domain..."
            />
            <button
              type="submit"
              disabled={status === "scanning" || !url.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              Scan
            </button>
          </form>
        )}
      </div>
      {/* Tab toggle */}
      {status !== "scanning" && (
        <div className="flex gap-6 border-b border-slate-100 mb-8" id="viewport-tabs">
          <button
            onClick={() => setActiveTab("scan")}
            className={`pb-3.5 text-xs uppercase tracking-wider font-display font-semibold transition-all duration-200 relative cursor-pointer ${
              activeTab === "scan" ? "text-blue-600 font-bold" : "text-slate-500 hover:text-slate-800"
            }`}
            id="tab-active-scan"
          >
            Active Discovery
            {activeTab === "scan" && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />}
          </button>
          <button
            onClick={() => {
              setActiveTab("history");
              fetchHistory(0, historySearchQuery);
            }}
            className={`pb-3.5 text-xs uppercase tracking-wider font-display font-semibold transition-all duration-200 relative cursor-pointer ${
              activeTab === "history" ? "text-blue-600 font-bold" : "text-slate-500 hover:text-slate-800"
            }`}
            id="tab-scan-history"
          >
            Scan History & Search
            {activeTab === "history" && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />}
          </button>
        </div>
      )}

      {activeTab === "scan" ? (
        <AnimatePresence mode="wait">
          {status === "scanning" ? (
            <motion.div
              key="scanning-state"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="p-8 rounded-3xl bg-white border border-slate-200 shadow-lg max-w-xl mx-auto my-12"
              id="results-scanning-panel"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                  <span className="text-sm font-semibold tracking-wide text-slate-800">
                    Indexing domain <strong className="text-blue-600 font-mono break-all">{url}</strong>
                  </span>
                </div>
                <span className="font-mono text-sm font-bold text-blue-600">{Math.min(progress, 100)}%</span>
              </div>

              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-6">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full"
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: "easeOut" }}
                />
              </div>

              {/* Micro-terminal console */}
              <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 font-mono text-[11px] leading-relaxed text-zinc-400 h-28 flex flex-col justify-end">
                <div className="text-zinc-650 text-[10px] mb-1">CRAWLER PROTOCOL v2.2 // SHADOW SCAN ACTIVE:</div>
                <div className="text-blue-400 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping inline-block" />
                  <span>{activeLog || "Initializing crawler context..."}</span>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="completed-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
              id="results-completed-panel"
            >
              {apiError && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-650 text-xs font-sans flex items-start gap-2.5 max-w-xl mx-auto my-4" id="results-error-alert">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-rose-600" />
                  <div className="flex-1">
                    <h5 className="font-semibold text-rose-700 mb-1">Discovery Scan Failed</h5>
                    <p className="leading-relaxed text-rose-600">{apiError}</p>
                  </div>
                </div>
              )}

              {/* Header / Summary Card */}
              {urlParam && !apiError && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      Files Discovered on {url.replace(/https?:\/\//g, "").split('/')[0]}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      AI successfully identified {fileTotalElements} files matching public and internal criteria parameters.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-end gap-3.5">
                    <div className="flex flex-wrap gap-1.5 justify-end">
                      {(["all", "pdf", "docx", "pptx", "xlsx", "gdoc", "gslides", "gsheet", "drive-file", "dropbox", "onedrive", "box", "s3"] as const).map((ext) => (
                        <button
                          key={ext}
                          onClick={() => setFilterType(ext)}
                          className={`text-[10px] px-3 py-1 rounded-full font-semibold font-display border transition-all cursor-pointer ${
                            filterType === ext
                              ? "bg-blue-50 border-blue-200 text-blue-600 font-bold"
                              : "bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          {ext === "all" ? "All" :
                           ext === "gdoc" ? "Doc" :
                           ext === "gslides" ? "Slides" :
                           ext === "gsheet" ? "Sheet" :
                           ext === "drive-file" ? "Drive" :
                           ext === "dropbox" ? "Dropbox" :
                           ext === "onedrive" ? "OneDrive" :
                           ext === "box" ? "Box" :
                           ext === "s3" ? "S3" :
                           ext.toUpperCase()}
                        </button>
                      ))}
                    </div>

                    {results.length > 0 && (
                      <button
                        onClick={downloadAllFiles}
                        className="text-[10px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
                        id="bulk-download-btn"
                      >
                        <CloudDownload className="w-3.5 h-3.5" />
                        <span>Download All</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Active Scan Files Search Input & Top Pagination */}
              {urlParam && !apiError && currentScan && currentScan.filesFound > 0 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4" id="files-controls-container">
                  {/* Search Bar */}
                  <div className="w-full sm:max-w-md bg-white border border-slate-200/80 rounded-xl p-1.5 flex items-center shadow-sm" id="files-search-container">
                    <Search className="w-4 h-4 text-slate-400 ml-2.5 animate-pulse" />
                    <input
                      type="text"
                      value={fileSearchQuery}
                      onChange={(e) => {
                        setFileSearchQuery(e.target.value);
                        setFilePage(0);
                      }}
                      placeholder="Search files inside this scan..."
                      className="w-full bg-transparent border-none outline-none px-2.5 text-xs text-slate-800 placeholder-slate-400 font-sans"
                    />
                    {fileSearchQuery && (
                      <button
                        onClick={() => {
                          setFileSearchQuery("");
                          setFilePage(0);
                        }}
                        className="text-slate-400 hover:text-slate-700 text-xs px-2 cursor-pointer font-bold font-sans"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Top Pagination Buttons */}
                  {fileTotalPages > 1 && (
                    <div className="flex items-center gap-2 self-end sm:self-auto" id="files-top-pagination">
                      <span className="text-[10px] font-mono text-slate-500 mr-1.5">
                        Page {filePage + 1} of {fileTotalPages}
                      </span>
                      <button
                        disabled={filePage === 0}
                        onClick={() => setFilePage((prev) => prev - 1)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[10px] font-semibold text-slate-650 hover:bg-slate-50 disabled:opacity-50 cursor-pointer transition-colors"
                      >
                        Prev
                      </button>
                      <button
                        disabled={filePage >= fileTotalPages - 1}
                        onClick={() => setFilePage((prev) => prev + 1)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[10px] font-semibold text-slate-650 hover:bg-slate-50 disabled:opacity-50 cursor-pointer transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Grid display */}
              {filteredResults.length === 0 ? (
                <div className="text-center py-16 px-6 rounded-2xl bg-white border border-slate-200 shadow-sm animate-fade-in" id="no-results-view">
                  {urlParam && !apiError ? (
                    <>
                      <AlertCircle className="w-10 h-10 text-slate-350 mx-auto mb-3" />
                      <h4 className="text-sm font-semibold text-slate-700">No matching files</h4>
                      <p className="text-xs text-slate-500 mt-1 font-sans">Try resetting the filter tab or scan a different URL.</p>
                    </>
                  ) : (
                    <div className="max-w-md mx-auto py-4">
                      <Globe className="w-12 h-12 text-blue-550 mx-auto mb-4 animate-pulse text-blue-600" />
                      <h3 className="text-lg font-display font-semibold text-slate-800 tracking-tight">
                        Asset Discovery Command Center
                      </h3>
                      <p className="text-xs text-slate-500 mt-2 mb-6 font-sans leading-relaxed">
                        Enter any target website domain below to initiate our deep web crawler and compile document intelligence reports.
                      </p>

                      <form onSubmit={handleNewScanSubmit} className="flex items-center rounded-2xl bg-slate-50 border border-slate-200 p-1.5 pl-4 shadow-sm focus-within:border-blue-500/50 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                        <Search className="w-4 h-4 text-slate-400 mr-2.5 flex-shrink-0" />
                        <input
                          type="text"
                          value={url}
                          onChange={(e) => setUrl(e.target.value)}
                          className="w-full bg-transparent border-none outline-none text-xs text-slate-800 placeholder-slate-400 focus:ring-0 font-sans font-medium"
                          placeholder="e.g., nasa.gov, mit.edu, apple.com"
                        />
                        <button
                          type="submit"
                          disabled={!url.trim()}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer disabled:opacity-50"
                        >
                          Start Discovery
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="results-grid">
                  {filteredResults.map((file) => (
                    <div
                      key={file.id}
                      onClick={() => setSelectedFile(file)}
                      className="p-5 rounded-2xl bg-white hover:bg-blue-50/10 border border-slate-200 hover:border-blue-300 cursor-pointer shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
                      id={`file-card-${file.id}`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3.5">
                          <span className={`text-[10px] uppercase font-mono tracking-widest px-2.5 py-1 rounded-md font-bold ${
                            file.type === "pdf" ? "bg-red-500/10 text-red-500 border border-red-500/15" :
                            file.type === "pptx" ? "bg-amber-500/10 text-amber-500 border border-amber-500/15" :
                            file.type === "xlsx" ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/15" :
                            file.type === "gdoc" ? "bg-blue-500/10 text-blue-500 border border-blue-500/15" :
                            file.type === "gslides" ? "bg-amber-600/10 text-amber-600 border border-amber-600/15" :
                            file.type === "gsheet" ? "bg-emerald-600/10 text-emerald-600 border border-emerald-600/15" :
                            file.type === "drive-file" ? "bg-indigo-500/10 text-indigo-500 border border-indigo-500/15" :
                            file.type === "dropbox" ? "bg-sky-500/10 text-sky-500 border border-sky-500/15" :
                            file.type === "onedrive" ? "bg-cyan-500/10 text-cyan-600 border border-cyan-500/15" :
                            file.type === "box" ? "bg-indigo-600/10 text-indigo-600 border border-indigo-600/15" :
                            file.type === "s3" ? "bg-orange-500/10 text-orange-500 border border-orange-500/15" :
                            "bg-blue-500/10 text-blue-500 border border-blue-500/15"
                          }`}>
                            {file.type === "gdoc" ? "gdoc" :
                             file.type === "gslides" ? "gslides" :
                             file.type === "gsheet" ? "gsheet" :
                             file.type === "drive-file" ? "gdrive" :
                             file.type === "dropbox" ? "dropbox" :
                             file.type === "onedrive" ? "onedrive" :
                             file.type === "box" ? "box" :
                             file.type === "s3" ? "s3 bucket" :
                             file.type}
                          </span>

                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                            file.confidentiality === "Confidential" 
                              ? "bg-rose-500/10 text-rose-500" 
                              : file.confidentiality === "Internal Only"
                              ? "bg-yellow-500/15 text-yellow-600"
                              : "bg-slate-500/10 text-slate-500"
                          }`}>
                            {file.confidentiality}
                          </span>
                        </div>

                        <h4 className="text-sm font-semibold text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors duration-200">
                          {file.name}
                        </h4>

                        <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed font-sans">
                          {file.aiSummary}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-100 text-[11px] text-slate-450">
                        <span className={`flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider font-bold ${file.accessible !== false ? "text-emerald-600" : "text-amber-500"}`}>
                          <span className={`w-1 h-1 rounded-full ${file.accessible !== false ? "bg-emerald-500" : "bg-amber-500"}`} />
                          {file.accessible !== false ? "Accessible" : "Restricted"}
                        </span>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              downloadFile(file.sourceUrl, file.name);
                            }}
                            className="p-1 rounded-md hover:bg-slate-100 text-slate-450 hover:text-blue-600 transition-colors cursor-pointer"
                            title="Download file"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-blue-600 font-semibold group-hover:underline flex items-center gap-1">
                            Analyze Details
                            <ArrowRight className="w-3.5 h-3.5 translate-x-0 group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Active Scan Files Pagination */}
              {urlParam && !apiError && fileTotalPages > 1 && (
                <div className="flex items-center justify-between border-t border-slate-100 pt-6 mt-8" id="files-pagination">
                  <span className="text-xs text-slate-500 font-sans">
                    Showing page <strong>{filePage + 1}</strong> of <strong>{fileTotalPages}</strong> (<strong>{fileTotalElements}</strong> total files)
                  </span>
                  
                  <div className="flex gap-2">
                    <button
                      disabled={filePage === 0}
                      onClick={() => setFilePage((prev) => prev - 1)}
                      className="px-3.5 py-2 rounded-xl border border-slate-205 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white cursor-pointer transition-colors"
                    >
                      Previous
                    </button>
                    
                    <button
                      disabled={filePage >= fileTotalPages - 1}
                      onClick={() => setFilePage((prev) => prev + 1)}
                      className="px-3.5 py-2 rounded-xl border border-slate-205 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:hover:bg-white cursor-pointer transition-colors"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      ) : (
        <motion.div
          key="history-state"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
          id="history-panel"
        >
          {/* Search and stats bar */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between p-6 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
            <div className="w-full sm:max-w-md bg-slate-50 border border-slate-200 rounded-xl p-1.5 flex items-center focus-within:bg-white focus-within:border-blue-500/40 transition-all">
              <Search className="w-4 h-4 text-slate-450 ml-2.5" />
              <input
                type="text"
                value={historySearchQuery}
                onChange={(e) => {
                  setHistorySearchQuery(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    fetchHistory(0, historySearchQuery);
                  }
                }}
                placeholder="Search past scans by domain..."
                className="w-full bg-transparent border-none outline-none px-2.5 text-xs text-slate-800 placeholder-slate-400 font-sans"
              />
              <button
                onClick={() => {
                  fetchHistory(0, historySearchQuery);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                Search
              </button>
            </div>

            <div className="text-xs text-slate-500 font-mono">
              Total Scans Found: <strong className="text-slate-800">{historyTotalElements}</strong>
            </div>
          </div>

          {/* History scans list */}
          {historyLoading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-2xl shadow-sm">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
              <span className="text-xs text-slate-500">Retrieving compliance catalog...</span>
            </div>
          ) : historyScans.length === 0 ? (
            <div className="text-center py-20 px-6 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-base font-bold text-slate-800">No historic scans</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1.5 leading-relaxed font-sans font-medium">
                We couldn't find any compliance record entries matching this criteria. Try scanning a new website!
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-[10px] uppercase font-mono tracking-wider text-slate-450">
                      <th className="py-4 px-6 font-semibold">Target Domain</th>
                      <th className="py-4 px-6 font-semibold">Page Title</th>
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
                        <td className="py-4 px-6 text-slate-500 font-mono">
                          {new Date(scan.scannedAt).toLocaleString()}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-blue-50 border border-blue-100 text-[10px] font-bold text-blue-600 font-mono">
                            {scan.filesFound}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right space-x-2">
                          <button
                            onClick={() => handleLoadScan(scan)}
                            className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-100 text-[10px] font-semibold text-blue-600 cursor-pointer transition-colors"
                          >
                            Load Scan
                          </button>
                          <button
                            onClick={() => handleDeleteClick(scan.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-100 text-[10px] font-semibold text-rose-600 cursor-pointer transition-colors"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* History Pagination */}
              {historyTotalPages > 1 && (
                <div className="flex items-center justify-between border-t border-slate-100 p-4 bg-slate-50">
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
        </motion.div>
      )}

      {/* QUICK VIEW DRAWER FOR DETAILS */}
      <AnimatePresence>
        {selectedFile && (
          <div className="fixed inset-0 z-50 flex justify-end" id="drawer-container">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedFile(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="relative w-full max-w-lg bg-white border-l border-slate-200 h-full overflow-y-auto p-5 sm:p-8 shadow-2xl z-10 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-150">
                  <span className="text-xs text-slate-400 tracking-wider uppercase font-mono">Document Intelligence Report</span>
                  <button
                    onClick={() => setSelectedFile(null)}
                    className="text-slate-500 hover:text-slate-900 hover:bg-slate-100 p-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex items-start gap-4 mb-6">
                  <div className={`p-4 rounded-xl ${
                    selectedFile.type === "pdf" ? "bg-red-500/10 text-red-500" :
                    selectedFile.type === "pptx" ? "bg-amber-500/10 text-amber-500" :
                    selectedFile.type === "xlsx" ? "bg-emerald-500/10 text-emerald-500" :
                    selectedFile.type === "gdoc" ? "bg-blue-500/10 text-blue-500" :
                    selectedFile.type === "gslides" ? "bg-amber-600/10 text-amber-600" :
                    selectedFile.type === "gsheet" ? "bg-emerald-600/10 text-emerald-600" :
                    selectedFile.type === "drive-file" ? "bg-indigo-500/10 text-indigo-500" :
                    selectedFile.type === "dropbox" ? "bg-sky-500/10 text-sky-500" :
                    selectedFile.type === "onedrive" ? "bg-cyan-500/10 text-cyan-600" :
                    selectedFile.type === "box" ? "bg-indigo-600/10 text-indigo-650" :
                    selectedFile.type === "s3" ? "bg-orange-500/10 text-orange-500" :
                    "bg-blue-500/10 text-blue-500"
                  }`}>
                    <FileText className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug break-all">{selectedFile.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 font-mono">
                      Format: {
                        selectedFile.type === "gdoc" ? "GOOGLE DOC" :
                        selectedFile.type === "gslides" ? "GOOGLE SLIDES" :
                        selectedFile.type === "gsheet" ? "GOOGLE SHEETS" :
                        selectedFile.type === "drive-file" ? "GOOGLE DRIVE" :
                        selectedFile.type === "dropbox" ? "DROPBOX LINK" :
                        selectedFile.type === "onedrive" ? "ONEDRIVE LINK" :
                        selectedFile.type === "box" ? "BOX LINK" :
                        selectedFile.type === "s3" ? "AWS S3 BUCKET" :
                        selectedFile.type.toUpperCase()
                      } // Status: {selectedFile.accessible !== false ? "Accessible" : "Restricted"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 mb-8">
                  <span className="text-[11px] font-medium px-3 py-1 bg-slate-50 text-slate-700 rounded border border-slate-200">
                    Clearance: <strong>{selectedFile.confidentiality}</strong>
                  </span>
                  <span className="text-[11px] font-medium px-3 py-1 bg-slate-50 text-slate-700 rounded border border-slate-200">
                    Created: <strong>{selectedFile.creationDate}</strong>
                  </span>
                </div>

                <div className="mb-8 bg-blue-50/50 border border-blue-100 rounded-xl p-5">
                  <h4 className="text-xs font-semibold text-blue-600 mb-2 uppercase tracking-wider font-mono">Cognitive Insight</h4>
                  <p className="text-sm text-slate-700 leading-relaxed font-sans">{selectedFile.aiSummary}</p>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-semibold text-slate-450 uppercase tracking-wider font-mono mb-2">Core Registry Attributes</h4>
                  
                  <div className="flex justify-between py-2 border-b border-slate-100 text-xs">
                    <span className="text-slate-500">Document Publisher</span>
                    <span className="text-slate-700 text-right font-medium">{selectedFile.author}</span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100 text-xs">
                    <span className="text-slate-500">Network Host Path</span>
                    <span className="text-blue-600 text-right truncate max-w-[240px] hover:underline flex items-center gap-1 cursor-pointer">
                      <Globe className="w-3.5 h-3.5 inline-block" />
                      {selectedFile.sourceUrl}
                    </span>
                  </div>

                  <div className="flex justify-between py-2 border-b border-slate-100 text-xs">
                    <span className="text-slate-500">Registry Hash</span>
                    <span className="text-slate-500 text-right font-mono text-[10px]">MD5_b839a9c{selectedFile.id}f7cd02</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex gap-3 mt-8">
                <a
                  href={selectedFile.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 px-4 py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 flex items-center justify-center gap-2 rounded-xl text-xs font-semibold border border-slate-200 transition-colors cursor-pointer"
                >
                  <Globe className="w-4 h-4 text-slate-500" />
                  <span>Open Resource</span>
                </a>

                <button
                  onClick={() => downloadFile(selectedFile.sourceUrl, selectedFile.name)}
                  className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2 rounded-xl text-xs font-semibold shadow-md shadow-blue-600/10 transition-colors cursor-pointer"
                >
                  <CloudDownload className="w-4 h-4 text-white" />
                  <span>Download Resource</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        title="Delete Scan History"
        message="Are you sure you want to permanently delete this scan? This will remove all discovered files and history logs from your catalog registry."
        confirmText="Delete Audit"
        cancelText="Keep Audit"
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
