const RUNTIME_BASE = "https://erseco.github.io/libreoffice-document-converter";
const MODULE_URL = "https://esm.sh/@matbee/libreoffice-converter@2.6.0/browser";
const ENGINE_URL = `${RUNTIME_BASE}/wasm`;
const RELOAD_KEY = "pptx-tool-coi-refresh";

const $ = (selector) => document.querySelector(selector);
const elements = {
  input: $("#file-input"),
  dropzone: $("#dropzone"),
  dropTitle: $("#drop-title"),
  dropSubtitle: $("#drop-subtitle"),
  selectedFile: $("#selected-file"),
  fileName: $("#file-name"),
  fileSize: $("#file-size"),
  removeFile: $("#remove-file"),
  status: $("#engine-status"),
  statusText: $("#status-text"),
  convert: $("#convert-button"),
  download: $("#download-button"),
  progressWrap: $("#progress-wrap"),
  progress: $(".progress-track"),
  progressFill: $("#progress-fill"),
  progressText: $("#progress-text"),
  progressValue: $("#progress-value"),
  error: $("#error-message")
};

let selectedFile = null;
let converterPromise = null;
let converter = null;
let resultUrl = null;
let isConverting = false;
const engineBlobUrls = [];

function setStatus(message, state = "idle") {
  elements.statusText.textContent = message;
  elements.status.dataset.state = state;
}

function showError(message) {
  elements.error.textContent = message;
  elements.error.hidden = false;
  setStatus("Conversion needs attention", "error");
}

function hideError() {
  elements.error.hidden = true;
  elements.error.textContent = "";
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 bytes";
  const units = ["bytes", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / (1024 ** index);
  return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

function setProgress(percent, message, label = "") {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  elements.progressWrap.hidden = false;
  elements.progressFill.style.width = `${value}%`;
  elements.progress.setAttribute("aria-valuenow", String(value));
  elements.progressText.textContent = message;
  elements.progressValue.textContent = label;
}

function resetProgress() {
  elements.progressWrap.hidden = true;
  elements.progressFill.style.width = "0%";
  elements.progress.setAttribute("aria-valuenow", "0");
  elements.progressText.textContent = "Preparing the local converter…";
  elements.progressValue.textContent = "";
}

function updateConvertButton() {
  elements.convert.disabled = !selectedFile || isConverting || !window.crossOriginIsolated;
}

function clearResult() {
  if (resultUrl) URL.revokeObjectURL(resultUrl);
  resultUrl = null;
  elements.download.hidden = true;
  elements.convert.hidden = false;
}

function acceptFile(file) {
  if (!file || isConverting) return;
  hideError();
  clearResult();
  resetProgress();
  if (!file.name.toLowerCase().endsWith(".pptx")) {
    selectedFile = null;
    elements.selectedFile.hidden = true;
    elements.dropTitle.textContent = "Drop your PPTX file here";
    elements.dropSubtitle.innerHTML = 'or <span class="browse-link">browse files</span> on your device';
    elements.input.value = "";
    showError("Choose a .pptx presentation. This tool converts PPTX files to the older PPT format.");
    updateConvertButton();
    return;
  }
  selectedFile = file;
  elements.fileName.textContent = file.name;
  elements.fileSize.textContent = formatBytes(file.size);
  elements.selectedFile.hidden = false;
  elements.dropTitle.textContent = "File ready to convert";
  elements.dropSubtitle.textContent = "Choose a different file any time";
  updateConvertButton();
}

function clearFile() {
  if (isConverting) return;
  selectedFile = null;
  elements.input.value = "";
  elements.selectedFile.hidden = true;
  elements.dropTitle.textContent = "Drop your PPTX file here";
  elements.dropSubtitle.innerHTML = 'or <span class="browse-link">browse files</span> on your device';
  clearResult();
  resetProgress();
  hideError();
  updateConvertButton();
}

async function fetchAsBlobUrl(url, label) {
  const response = await fetch(url, { mode: "cors", cache: "force-cache" });
  if (!response.ok) throw new Error(`Could not load ${label} (HTTP ${response.status}).`);
  const source = await response.arrayBuffer();
  const blobUrl = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  engineBlobUrls.push(blobUrl);
  return blobUrl;
}

async function initializeConverter() {
  if (converter) return converter;
  if (converterPromise) return converterPromise;
  if (!window.crossOriginIsolated) throw new Error("The browser's private conversion mode is not ready. Host this page over HTTPS and reload it.");

  converterPromise = (async () => {
    setStatus("Loading the local conversion engine…", "loading");
    setProgress(2, "Loading browser converter…", "");

    const [module, mainWorker, sofficeLoader, sofficeThreadWorker] = await Promise.all([
      import(MODULE_URL),
      fetchAsBlobUrl(`${RUNTIME_BASE}/dist/browser.worker.global.js`, "browser worker"),
      fetchAsBlobUrl(`${ENGINE_URL}/soffice.js`, "LibreOffice loader"),
      fetchAsBlobUrl(`${ENGINE_URL}/soffice.worker.js`, "LibreOffice worker")
    ]);

    const { WorkerBrowserConverter, createWasmPaths } = module;
    if (!WorkerBrowserConverter || !createWasmPaths) throw new Error("The browser converter module did not load correctly.");
    const paths = createWasmPaths(`${ENGINE_URL}/`);
    converter = new WorkerBrowserConverter({
      ...paths,
      browserWorkerJs: mainWorker,
      sofficeJs: sofficeLoader,
      sofficeWorkerJs: sofficeThreadWorker,
      sofficeWasm: `${ENGINE_URL}/soffice.wasm`,
      sofficeData: `${ENGINE_URL}/soffice.data`,
      onProgress: (info) => {
        const message = info.message || "Preparing the local conversion engine…";
        const percent = info.percent == null ? 8 : 8 + (Math.max(0, Math.min(100, info.percent)) * 0.72);
        const label = info.bytesLoaded && info.bytesTotal
          ? `${formatBytes(info.bytesLoaded)} / ${formatBytes(info.bytesTotal)}`
          : `${Math.round(info.percent || 0)}%`;
        setProgress(percent, message, label);
      }
    });
    await converter.initialize();
    setProgress(82, "Converter ready. Converting your presentation…", "");
    setStatus("Ready for local conversion", "ready");
    return converter;
  })().catch((error) => {
    converterPromise = null;
    converter = null;
    throw error;
  });
  return converterPromise;
}

function saveResult(blob, filename) {
  clearResult();
  resultUrl = URL.createObjectURL(blob);
  elements.download.dataset.filename = filename;
  elements.download.hidden = false;
  elements.convert.hidden = true;
  elements.download.focus({ preventScroll: true });
}

async function convertFile() {
  if (!selectedFile || isConverting) return;
  const file = selectedFile;
  hideError();
  isConverting = true;
  elements.input.disabled = true;
  elements.removeFile.disabled = true;
  elements.dropzone.classList.add("is-busy");
  elements.convert.setAttribute("aria-busy", "true");
  elements.convert.querySelector("span").textContent = "Converting…";
  updateConvertButton();
  try {
    const engine = await initializeConverter();
    setProgress(84, "Reading your presentation in this browser…", "");
    const bytes = new Uint8Array(await file.arrayBuffer());
    setProgress(90, "Saving as the classic PowerPoint format…", "");
    const result = await engine.convert(bytes, { outputFormat: "ppt" }, file.name);
    const outputName = file.name.replace(/\.pptx$/i, ".ppt");
    const output = new Blob([result.data], { type: result.mimeType || "application/vnd.ms-powerpoint" });
    setProgress(100, "Your PPT file is ready.", formatBytes(output.size));
    setStatus("Conversion complete", "ready");
    saveResult(output, outputName);
  } catch (error) {
    console.error("PPTX to PPT conversion failed", error);
    const detail = error && error.message ? error.message : "The presentation could not be converted.";
    showError(`${detail} If this is your first conversion, check your connection and try again. Your presentation was not uploaded.`);
  } finally {
    isConverting = false;
    elements.input.disabled = false;
    elements.removeFile.disabled = false;
    elements.dropzone.classList.remove("is-busy");
    elements.convert.removeAttribute("aria-busy");
    elements.convert.querySelector("span").textContent = "Convert to PPT";
    updateConvertButton();
  }
}

async function prepareBrowserIsolation() {
  if (window.crossOriginIsolated) {
    sessionStorage.removeItem(RELOAD_KEY);
    setStatus("Secure browser mode ready", "ready");
    updateConvertButton();
    return;
  }
  if (!window.isSecureContext || !("serviceWorker" in navigator)) {
    setStatus("Host this page on HTTPS to enable local conversion", "error");
    return;
  }

  try {
    setStatus("Preparing secure browser mode…", "loading");
    const scope = new URL("./", window.location.href);
    await navigator.serviceWorker.register(new URL("./coi-serviceworker.js", window.location.href), { scope: scope.pathname });
    await navigator.serviceWorker.ready;
    if (sessionStorage.getItem(RELOAD_KEY) !== "done") {
      sessionStorage.setItem(RELOAD_KEY, "done");
      setStatus("Refreshing once to enable private conversion…", "loading");
      window.location.reload();
      return;
    }
    setStatus("Private mode is unavailable on this host. Check its isolation support, then reload.", "error");
  } catch (error) {
    console.error("Could not prepare browser isolation", error);
    setStatus("Could not prepare local conversion. Open this page on an HTTPS static host.", "error");
  }
}

elements.input.addEventListener("change", (event) => acceptFile(event.target.files?.[0]));
elements.dropzone.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    elements.input.click();
  }
});
elements.removeFile.addEventListener("click", clearFile);
elements.convert.addEventListener("click", convertFile);
elements.download.addEventListener("click", () => {
  if (!resultUrl) return;
  const link = document.createElement("a");
  link.href = resultUrl;
  link.download = elements.download.dataset.filename || "presentation.ppt";
  document.body.append(link);
  link.click();
  link.remove();
});

for (const eventName of ["dragenter", "dragover"]) {
  elements.dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    elements.dropzone.classList.add("is-dragging");
  });
}
for (const eventName of ["dragleave", "drop"]) {
  elements.dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    elements.dropzone.classList.remove("is-dragging");
  });
}
elements.dropzone.addEventListener("drop", (event) => acceptFile(event.dataTransfer?.files?.[0]));

window.addEventListener("beforeunload", () => {
  if (resultUrl) URL.revokeObjectURL(resultUrl);
  for (const blobUrl of engineBlobUrls) URL.revokeObjectURL(blobUrl);
  if (converter) converter.destroy?.();
});

prepareBrowserIsolation();
