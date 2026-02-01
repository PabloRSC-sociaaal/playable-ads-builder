import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "./services/api";
import type { AiConfig, AiStep, Asset, MediaAsset, Project, SectionName } from "./types";

const Upload = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
  </svg>
);

const Save = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
  </svg>
);

const Download = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

const Sparkles = () => (
  <svg className="icon-md" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
);

const AlertCircle = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const AlertCircleSmall = () => (
  <svg className="icon-xs" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const CheckCircle = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const Plus = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const ImageIcon = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const Film = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
  </svg>
);

const Copy = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const Trash = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const TrashSmall = () => (
  <svg className="icon-xs" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const X = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const History = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const RefreshCw = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
);

const Star = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
  </svg>
);

const Smartphone = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
  </svg>
);

const MousePointer = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 13l6 6" />
  </svg>
);

const Tablet = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
  </svg>
);

const Monitor = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const RotateCcw = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
  </svg>
);

const Check = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const Paperclip = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
  </svg>
);

const Eye = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const EyeOff = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
  </svg>
);

const FolderOpen = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
  </svg>
);

const ChevronDown = () => (
  <svg className="icon-xs" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

const ChevronUp = () => (
  <svg className="icon-xs" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
  </svg>
);

const Trash2 = () => (
  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const formatBytes = (bytes: number) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

// Image compression settings
const MAX_IMAGE_SIZE_BYTES = 1 * 1024 * 1024; // 1MB - compress images larger than this
const TARGET_IMAGE_SIZE_BYTES = 800 * 1024; // Target ~800KB after compression
const MAX_IMAGE_DIMENSION = 1920; // Max width or height

interface CompressedImage {
  dataUrl: string;
  originalSize: number;
  compressedSize: number;
  wasCompressed: boolean;
  width: number;
  height: number;
}

const compressImage = (file: File): Promise<CompressedImage> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const originalSize = file.size;
      
      // If it's not an image or already small enough, return as-is
      if (!file.type.startsWith("image/") || originalSize <= MAX_IMAGE_SIZE_BYTES) {
        resolve({
          dataUrl,
          originalSize,
          compressedSize: originalSize,
          wasCompressed: false,
          width: 0,
          height: 0
        });
        return;
      }
      
      // Create image to get dimensions
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        
        // Calculate scale factor to fit within max dimensions
        let scale = 1;
        if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
          scale = Math.min(MAX_IMAGE_DIMENSION / width, MAX_IMAGE_DIMENSION / height);
        }
        
        // Also scale down based on file size if needed
        const sizeRatio = TARGET_IMAGE_SIZE_BYTES / originalSize;
        if (sizeRatio < 1) {
          // Use square root because dimensions affect size quadratically
          const sizeScale = Math.sqrt(sizeRatio);
          scale = Math.min(scale, sizeScale);
        }
        
        const newWidth = Math.round(width * scale);
        const newHeight = Math.round(height * scale);
        
        // Create canvas and draw scaled image
        const canvas = document.createElement("canvas");
        canvas.width = newWidth;
        canvas.height = newHeight;
        const ctx = canvas.getContext("2d");
        
        if (!ctx) {
          resolve({
            dataUrl,
            originalSize,
            compressedSize: originalSize,
            wasCompressed: false,
            width,
            height
          });
          return;
        }
        
        // Enable image smoothing for better quality
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, newWidth, newHeight);
        
        // Compress with quality based on original size
        let quality = 0.85;
        if (originalSize > 5 * 1024 * 1024) quality = 0.7; // > 5MB
        else if (originalSize > 3 * 1024 * 1024) quality = 0.75; // > 3MB
        else if (originalSize > 2 * 1024 * 1024) quality = 0.8; // > 2MB
        
        // Use JPEG for better compression (unless PNG with transparency needed)
        const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
        const compressedDataUrl = canvas.toDataURL(outputType, quality);
        
        // Calculate compressed size (base64 is ~33% larger than binary)
        const compressedSize = Math.round((compressedDataUrl.length - compressedDataUrl.indexOf(",") - 1) * 0.75);
        
        console.log(`🖼️ Image compressed: ${formatBytes(originalSize)} → ${formatBytes(compressedSize)} (${Math.round((1 - compressedSize/originalSize) * 100)}% reduction)`);
        console.log(`   Dimensions: ${width}x${height} → ${newWidth}x${newHeight}`);
        
        resolve({
          dataUrl: compressedDataUrl,
          originalSize,
          compressedSize,
          wasCompressed: true,
          width: newWidth,
          height: newHeight
        });
      };
      
      img.onerror = () => {
        // If we can't load the image, return original
        resolve({
          dataUrl,
          originalSize,
          compressedSize: originalSize,
          wasCompressed: false,
          width: 0,
          height: 0
        });
      };
      
      img.src = dataUrl;
    };
    
    reader.onerror = () => reject(new Error("Error reading file"));
    reader.readAsDataURL(file);
  });
};

const formatDate = (isoString: string) => {
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
};

// Clean syntax highlighting corruption from AI responses
const cleanSyntaxHighlighting = (code: string): string => {
  if (!code || (!code.includes('token-') && !code.includes('token"'))) {
    return code;
  }
  
  console.warn("🧹 Cleaning syntax highlighting from code...");
  let cleaned = code;
  
  // Remove span tags with token classes
  cleaned = cleaned.replace(/<span[^>]*class=["'][^"']*token[^"']*["'][^>]*>([^<]*)<\/span>/g, '$1');
  
  // Remove "token-attr"> patterns
  cleaned = cleaned.replace(/"token-[a-zA-Z-]+">/g, '');
  cleaned = cleaned.replace(/'token-[a-zA-Z-]+'>/g, '');
  
  // Remove class="token-xxx" attributes
  cleaned = cleaned.replace(/\s*class=["']token-[^"']*["']/g, '');
  cleaned = cleaned.replace(/\s*class=["'][^"']*token[^"']*["']/g, '');
  
  // Clean empty spans
  cleaned = cleaned.replace(/<span\s*><\/span>/g, '');
  
  // Fix double quotes
  cleaned = cleaned.replace(/""/g, '"');
  
  // Multiple passes for nested
  for (let i = 0; i < 3; i++) {
    const prev = cleaned;
    cleaned = cleaned.replace(/<span[^>]*token[^>]*>([^<]*)<\/span>/g, '$1');
    if (cleaned === prev) break;
  }
  
  return cleaned;
};

const beautifyCode = (code: string, type: "html" | "css" | "javascript") => {
  if (!code) return "";
  
  // First, clean any syntax highlighting corruption
  const cleanedCode = cleanSyntaxHighlighting(code);
  
  try {
    if (type === "html") {
      let level = 0;
      return cleanedCode
        .replace(/>\s*</g, ">\n<")
        .split("\n")
        .map((line) => {
          const trimmed = line.trim();
          if (!trimmed) return "";
          if (trimmed.startsWith("</")) level = Math.max(0, level - 1);
          const indent = "  ".repeat(level);
          if (
            trimmed.startsWith("<") &&
            !trimmed.startsWith("</") &&
            !trimmed.startsWith("<!") &&
            !trimmed.endsWith("/>") &&
            !trimmed.includes("</")
          ) {
            level += 1;
          }
          return indent + trimmed;
        })
        .filter(Boolean)
        .join("\n");
    }
    if (type === "css") {
      return cleanedCode
        .replace(/\{/g, " {\n  ")
        .replace(/;(?!\s*\n)/g, ";\n  ")
        .replace(/\}/g, "\n}\n")
        .replace(/\n\s*\n\s*\n/g, "\n\n")
        .trim();
    }
    if (type === "javascript") {
      return cleanedCode
        .replace(/\{(?!\{)/g, " {\n  ")
        .replace(/;(?!\s*\n)/g, ";\n")
        .replace(/\}(?!\})/g, "\n}\n")
        .replace(/\n\s*\n\s*\n/g, "\n\n")
        .trim();
    }
    return code;
  } catch {
    return code;
  }
};

const CodeEditor: React.FC<{
  value: string;
  onChange: (value: string) => void;
  language: "html" | "css" | "javascript";
  placeholder?: string;
}> = ({ value, onChange, language, placeholder = "" }) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [lineNumbers, setLineNumbers] = useState([1]);

  useEffect(() => {
    const lines = (value || "").split("\n").length;
    setLineNumbers(Array.from({ length: Math.max(lines, 1) }, (_, i) => i + 1));
  }, [value]);

  const highlightCode = (code: string, lang: string) => {
    if (!code) return "";
    let highlighted = code;
    if (lang === "html") {
      highlighted = highlighted
        .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="token-comment">$1</span>')
        .replace(/(&lt;\/?[\w-]+)/g, '<span class="token-tag">$1</span>')
        .replace(/([\w-]+=)/g, '<span class="token-attr">$1</span>')
        .replace(/(".*?")/g, '<span class="token-string">$1</span>');
    } else if (lang === "css") {
      highlighted = highlighted
        .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="token-comment">$1</span>')
        .replace(/([.#][\w-]+)/g, '<span class="token-selector">$1</span>')
        .replace(/([\w-]+)(?=\s*:)/g, '<span class="token-attr">$1</span>')
        .replace(/(:\s*)([\w#%.-]+)/g, '$1<span class="token-string">$2</span>');
    } else if (lang === "javascript") {
      highlighted = highlighted
        .replace(/(\/\/.*$)/gm, '<span class="token-comment">$1</span>')
        .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="token-comment">$1</span>')
        .replace(
          /\b(const|let|var|function|return|if|else|for|while|class|new|this|async|await|import|export|from|default)\b/g,
          '<span class="token-tag">$1</span>'
        )
        .replace(/\b(true|false|null|undefined)\b/g, '<span class="token-tag">$1</span>')
        .replace(/('.*?'|".*?"|`.*?`)/g, '<span class="token-string">$1</span>');
    }
    return highlighted;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Tab") {
      event.preventDefault();
      const target = event.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = value.substring(0, start) + "  " + value.substring(end);
      onChange(next);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
    }
  };

  return (
    <div className="code-editor">
      <div className="code-lines">
        {lineNumbers.map((num) => (
          <div key={num} className="code-line">
            {num}
          </div>
        ))}
      </div>
      <div className="code-area">
        <textarea
          ref={textareaRef}
          value={value || ""}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="code-input"
          spellCheck={false}
        />
        <pre
          className="code-highlight"
          dangerouslySetInnerHTML={{
            __html:
              highlightCode((value || "").replace(/</g, "&lt;").replace(/>/g, "&gt;"), language) ||
              `<span class="token-placeholder">${placeholder}</span>`
          }}
        />
      </div>
    </div>
  );
};

type SectionState = {
  vibePrompt: string;
  vibeMode: string;
  vibeHistory: Array<{ prompt: string; improvedPrompt?: string; timestamp: string }>;
  isGenerating: boolean;
  generationResult: null | {
    html: string;
    css: string;
    js: string;
    explanation: string;
    assetsUsed: string[];
  };
  improvedPrompt: string;
  promptAttachments: Array<{ id: string; name: string; data_url: string; asset_type: string }>;
  codeDiff: null | {
    htmlChanged: boolean;
    cssChanged: boolean;
    jsChanged: boolean;
    htmlLines: number;
    cssLines: number;
    jsLines: number;
  };
};

type ProjectState = {
  id: string;
  appName: string;
  name: string;
  description: string;
  consistencyNotes: string;
  consistencyMedia: MediaAsset[];
  createdAt: string;
  lastModified: string;
  globalAssets: Asset[];
  hook: { name: string; html: string; css: string; js: string; safePoints: any[] };
  action: { name: string; html: string; css: string; js: string; safePoints: any[] };
  endCard: { name: string; html: string; css: string; js: string; safePoints: any[] };
  templates: any[];
};

const emptyConfig: AiConfig = {
  provider: "anthropic",
  endpoint: "https://api.anthropic.com/v1/messages",
  auth_header: "x-api-key",
  model: "claude-sonnet-4-5-20250929",
  api_key: ""
};

const emptySectionState: SectionState = {
  vibePrompt: "",
  vibeMode: "regenerate",
  vibeHistory: [],
  isGenerating: false,
  generationResult: null,
  improvedPrompt: "",
  promptAttachments: [],
  codeDiff: null
};

const App: React.FC = () => {
  const [project, setProject] = useState<ProjectState | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [currentAdId, setCurrentAdId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<SectionName>("hook");
  const [activeTab, setActiveTab] = useState<"html" | "css" | "js">("html");
  const [showGlobalAssetsModal, setShowGlobalAssetsModal] = useState(false);
  const [showHistoryPanel, setShowHistoryPanel] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "tablet" | "desktop" | "custom">("mobile");
  const [previewMode, setPreviewMode] = useState<"live" | "full">("live");
  const [customViewportSize, setCustomViewportSize] = useState({ width: 375, height: 667 });
  const [showPreview, setShowPreview] = useState(true);
  const [editorCollapsed, setEditorCollapsed] = useState(false);
  const [showDiffView, setShowDiffView] = useState(false);
  const [lastSavedCode, setLastSavedCode] = useState<{ html: string; css: string; js: string } | null>(null);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  
  // Element selector for targeted modifications
  const [elementSelectorMode, setElementSelectorMode] = useState(false);
  const [selectedElement, setSelectedElement] = useState<{
    selector: string;
    tagName: string;
    outerHTML: string;
    path: string;
  } | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [assetSearch, setAssetSearch] = useState("");
  const [templateSearch, setTemplateSearch] = useState("");
  const [safePointName, setSafePointName] = useState("");
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);
  const [showAiSettingsModal, setShowAiSettingsModal] = useState(false);
  const [showProjectsModal, setShowProjectsModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectAppName, setNewProjectAppName] = useState("");
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [uploadingAsset, setUploadingAsset] = useState(false);
  const [aiConfig, setAiConfig] = useState<AiConfig>(emptyConfig);
  
  // Generation progress tracking
  const [generationStartTime, setGenerationStartTime] = useState<number | null>(null);
  const [generationPhase, setGenerationPhase] = useState<string>("idle");
  const [generationElapsed, setGenerationElapsed] = useState<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  
  // Pipeline state
  // Pipeline is always enabled (legacy code removed)
  const [pipelineAnalysis, setPipelineAnalysis] = useState<{
    task_type: string;
    complexity: string;
    recommended_model: string;
    focus_areas: string[];
    reasoning: string;
    estimated_time_seconds: number;
    optimized_prompt: string;
    pipeline_steps: Array<{
      id: string;
      name: string;
      description: string;
      model: string;
      status: string;
      result?: string;
    }>;
    needs_planning: boolean;
    needs_validation: boolean;
    subtasks: string[];
  } | null>(null);
  const [streamingCode, setStreamingCode] = useState<string>("");
  const [streamingProgress, setStreamingProgress] = useState<number>(0);
  const [currentPipelineStep, setCurrentPipelineStep] = useState<string>("analyze");
  
  const [aiModels] = useState([
    "claude-sonnet-4-5-20250929",
    "claude-haiku-4-5-20251001",
    "claude-opus-4-5-20251101"
  ]);
  
  // Agent configuration
  const [agentConfig, setAgentConfig] = useState({
    analyzer: "haiku",      // Fast analysis
    planner: "haiku",       // Task decomposition
    generator: "sonnet",    // Main code generation
    validator: "haiku",     // Code validation
    autoSelect: true        // Let AI choose optimal model per step
  });
  
  const agentInfo = {
    analyzer: {
      name: "🔍 Analizador",
      description: "Analyzes your request and decides optimal strategy",
      recommended: "haiku",
      capabilities: {
        haiku: { speed: "⚡ Muy rápido (2-3s)", quality: "Bueno para análisis", cost: "💰 Bajo" },
        sonnet: { speed: "🚀 Rápido (5-8s)", quality: "Análisis más profundo", cost: "💰💰 Medio" },
        opus: { speed: "🐢 Lento (15-20s)", quality: "Análisis exhaustivo", cost: "💰💰💰 Alto" }
      }
    },
    planner: {
      name: "📋 Planificador", 
      description: "Divide tareas complejas en subtareas manejables",
      recommended: "haiku",
      capabilities: {
        haiku: { speed: "⚡ Muy rápido (2-3s)", quality: "Planificación básica", cost: "💰 Bajo" },
        sonnet: { speed: "🚀 Rápido (5-8s)", quality: "Planificación detallada", cost: "💰💰 Medio" },
        opus: { speed: "🐢 Lento (15-20s)", quality: "Planificación estratégica", cost: "💰💰💰 Alto" }
      }
    },
    generator: {
      name: "🎨 Generator",
      description: "Genera el código HTML, CSS y JavaScript",
      recommended: "sonnet",
      capabilities: {
        haiku: { speed: "⚡ Very fast (5-10s)", quality: "Basic code, simple changes", cost: "💰 Low" },
        sonnet: { speed: "🚀 Rápido (15-30s)", quality: "Código de alta calidad, animaciones", cost: "💰💰 Medio" },
        opus: { speed: "🐢 Lento (45-90s)", quality: "Código excepcional, lógica compleja", cost: "💰💰💰 Alto" }
      }
    },
    validator: {
      name: "✅ Validador",
      description: "Verifies generated code and suggests fixes",
      recommended: "haiku",
      capabilities: {
        haiku: { speed: "⚡ Muy rápido (2-3s)", quality: "Validación básica", cost: "💰 Bajo" },
        sonnet: { speed: "🚀 Rápido (5-8s)", quality: "Validación detallada", cost: "💰💰 Medio" },
        opus: { speed: "🐢 Lento (15-20s)", quality: "Validación exhaustiva", cost: "💰💰💰 Alto" }
      }
    }
  };
  const [loadError, setLoadError] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<"online" | "offline" | "checking">("checking");
  const [pendingAsset, setPendingAsset] = useState<{ name: string; data_url: string; asset_type: string; size: number } | null>(null);
  const [showAssetTypeModal, setShowAssetTypeModal] = useState(false);
  const [validation, setValidation] = useState({
    totalSize: 0,
    warnings: [] as string[],
    errors: [] as string[],
    performanceScore: 100
  });

  const [sectionStates, setSectionStates] = useState<Record<SectionName, SectionState>>({
    hook: { ...emptySectionState },
    action: { ...emptySectionState },
    endCard: { ...emptySectionState }
  });

  const [aiSteps, setAiSteps] = useState<Record<SectionName, AiStep[]>>({
    hook: [],
    action: [],
    endCard: []
  });
  const [currentStepLabel, setCurrentStepLabel] = useState<Record<SectionName, string | null>>({
    hook: null,
    action: null,
    endCard: null
  });
  const [showStepsPanel, setShowStepsPanel] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const assetInputRef = useRef<HTMLInputElement | null>(null);
  const promptAttachmentRef = useRef<HTMLInputElement | null>(null);
  const importCodeInputRef = useRef<HTMLInputElement | null>(null);
  const previewRef = useRef<HTMLIFrameElement | null>(null);

  const loadProjectFromApi = useCallback(async (apiProject: Project) => {
    const ad = apiProject.ads[0];
    if (!ad) return;
    const hook = ad.sections.find((item) => item.name === "hook");
    const action = ad.sections.find((item) => item.name === "action");
    const endCard = ad.sections.find((item) => item.name === "endCard");
    const hydrated: ProjectState = {
      id: apiProject.id,
      name: apiProject.name,
      appName: apiProject.app_name,
      description: apiProject.description,
      consistencyNotes: apiProject.consistency_notes,
      consistencyMedia: apiProject.consistency_media || [],
      createdAt: apiProject.created_at,
      lastModified: apiProject.updated_at,
      globalAssets: apiProject.global_assets || [],
      hook: { name: "Hook", html: hook?.html || "", css: hook?.css || "", js: hook?.js || "", safePoints: hook?.safe_points || [] },
      action: { name: "Action", html: action?.html || "", css: action?.css || "", js: action?.js || "", safePoints: action?.safe_points || [] },
      endCard: { name: "End Card", html: endCard?.html || "", css: endCard?.css || "", js: endCard?.js || "", safePoints: endCard?.safe_points || [] },
      templates: []
    };
    setProject(hydrated);
    setCurrentProjectId(apiProject.id);
    setCurrentAdId(ad.id);
    setUnsavedChanges(false);
    setActiveSection("hook");
    setActiveTab("html");
    
    // Load AI steps for each section
    try {
      console.log("📋 Loading AI Steps for sections...");
      
      if (hook?.id) {
        console.log("  - Loading Hook steps (section ID:", hook.id, ")");
        const hookSteps = await api.listAiSteps(hook.id);
        console.log("  ✅ Hook steps loaded:", hookSteps.length);
        setAiSteps(prev => ({ ...prev, hook: hookSteps }));
        if (hookSteps.length > 0) {
          setCurrentStepLabel(prev => ({ ...prev, hook: hookSteps[hookSteps.length - 1].step_label }));
        }
      }
      
      if (action?.id) {
        console.log("  - Loading Action steps (section ID:", action.id, ")");
        const actionSteps = await api.listAiSteps(action.id);
        console.log("  ✅ Action steps loaded:", actionSteps.length);
        setAiSteps(prev => ({ ...prev, action: actionSteps }));
        if (actionSteps.length > 0) {
          setCurrentStepLabel(prev => ({ ...prev, action: actionSteps[actionSteps.length - 1].step_label }));
        }
      }
      
      if (endCard?.id) {
        console.log("  - Loading End Card steps (section ID:", endCard.id, ")");
        const endCardSteps = await api.listAiSteps(endCard.id);
        console.log("  ✅ End Card steps loaded:", endCardSteps.length);
        setAiSteps(prev => ({ ...prev, endCard: endCardSteps }));
        if (endCardSteps.length > 0) {
          setCurrentStepLabel(prev => ({ ...prev, endCard: endCardSteps[endCardSteps.length - 1].step_label }));
        }
      }
      
      console.log("✅ All AI Steps loaded successfully");
    } catch (error: any) {
      console.error("❌ Error loading AI Steps:", error);
      console.error("   This is usually caused by backend being offline or database issues");
      // Don't block loading if steps fail to load
    }
  }, []);

  const checkBackendStatus = useCallback(async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
      
      const response = await fetch("http://localhost:5056/health", {
        signal: controller.signal,
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data.status === "ok") {
          setBackendStatus("online");
          console.log("✅ Backend online");
          return true;
        }
      }
      setBackendStatus("offline");
      console.warn("⚠️ Backend offline (bad response)");
      return false;
    } catch (error: any) {
      setBackendStatus("offline");
      console.warn("⚠️ Backend offline:", error.name === 'AbortError' ? 'Timeout' : error.message);
      return false;
    }
  }, []);

  const loadProjects = useCallback(async () => {
    try {
      setLoadError(null);
      const data = await api.listProjects();
      if (data.length === 0) {
        const created = await api.createProject({
          name: "New Project",
          app_name: "My App",
          description: ""
        });
        setProjects([created]);
        await loadProjectFromApi(created);
        return;
      }
      setProjects(data);
      await loadProjectFromApi(data[0]);
    } catch (error) {
      console.error(error);
      setLoadError("No se pudieron cargar los proyectos.");
    }
  }, [loadProjectFromApi]);

  useEffect(() => {
    checkBackendStatus().then((isOnline) => {
      if (isOnline) {
        loadProjects().catch(() => undefined);
        api.getAiConfig().then(setAiConfig).catch(() => setAiConfig(emptyConfig));
      }
    });
    
    // Check backend status every 10 seconds
    const interval = setInterval(checkBackendStatus, 10000);
    return () => clearInterval(interval);
  }, [loadProjects, checkBackendStatus]);

  // Timer for generation progress
  useEffect(() => {
    if (generationStartTime && generationPhase !== "idle") {
      const interval = setInterval(() => {
        setGenerationElapsed(Math.floor((Date.now() - generationStartTime) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setGenerationElapsed(0);
    }
  }, [generationStartTime, generationPhase]);

  // Generation messages based on phase and time
  const getGenerationMessage = useCallback(() => {
    const model = aiConfig.model.toLowerCase();
    const isOpus = model.includes("opus");
    const isSonnet = model.includes("sonnet");
    const isHaiku = model.includes("haiku");
    
    const phaseMessages: Record<string, string[]> = {
      improving: [
        "🔍 Analyzing your prompt...",
        "✨ Mejorando la descripción...",
        "🧠 Adding project context...",
        "📝 Optimizando instrucciones..."
      ],
      generating: isOpus ? [
        "🚀 Opus está pensando profundamente...",
        "🎨 Diseñando una solución elegante...",
        "⚡ Generating high quality code...",
        "🔧 Optimizando cada detalle...",
        "✨ Opus se toma su tiempo para la excelencia...",
        "🎯 Analyzing multiple approaches...",
        "💡 Buscando la mejor implementación...",
        "🌟 La paciencia tiene recompensa..."
      ] : isSonnet ? [
        "⚡ Sonnet is generating...",
        "🎨 Construyendo tu código...",
        "🔧 Optimizando la solución...",
        "✨ Casi listo...",
        "🚀 Finalizando detalles..."
      ] : [
        "⚡ Generating quickly...",
        "🎨 Construyendo código...",
        "✨ Procesando..."
      ],
      saving: [
        "💾 Guardando el paso...",
        "📋 Registrando en el historial..."
      ]
    };
    
    const messages = phaseMessages[generationPhase] || ["Procesando..."];
    const messageIndex = Math.floor(generationElapsed / 3) % messages.length;
    return messages[messageIndex];
  }, [generationPhase, generationElapsed, aiConfig.model]);

  // Estimated time based on model
  const getEstimatedTime = useCallback(() => {
    const model = aiConfig.model.toLowerCase();
    if (model.includes("opus")) return "30-90s";
    if (model.includes("sonnet")) return "15-45s";
    if (model.includes("haiku")) return "5-15s";
    return "15-60s";
  }, [aiConfig.model]);

  const getCurrentSection = useCallback(() => {
    if (!project) {
      return { name: "Hook", html: "", css: "", js: "", safePoints: [] };
    }
    return project[activeSection];
  }, [project, activeSection]);

  const getSectionState = useCallback(() => {
    return sectionStates[activeSection];
  }, [sectionStates, activeSection]);

  const updateSectionState = useCallback(
    (updates: Partial<SectionState>) => {
      setSectionStates((prev) => ({
        ...prev,
        [activeSection]: { ...prev[activeSection], ...updates }
      }));
    },
    [activeSection]
  );

  const updateSectionCode = useCallback(
    (field: "html" | "css" | "js", value: string) => {
      if (!project) return;
      setProject((prev) =>
        prev
          ? {
              ...prev,
              [activeSection]: { ...prev[activeSection], [field]: value }
            }
          : prev
      );
      setUnsavedChanges(true);
    },
    [project, activeSection]
  );

  useEffect(() => {
    if (!unsavedChanges) return;
    const timer = setTimeout(() => handleSaveProject(), 30000);
    return () => clearTimeout(timer);
  }, [unsavedChanges, project]);

  // Handle element selection from iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "elementSelected") {
        setSelectedElement({
          selector: event.data.selector,
          tagName: event.data.tagName,
          outerHTML: event.data.outerHTML,
          path: event.data.path
        });
        setElementSelectorMode(false); // Exit selector mode after selection
      }
    };
    
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);


  const handleSaveProject = useCallback(async () => {
    if (!project || !currentProjectId || !currentAdId) return;
    await api.updateProject(currentProjectId, {
      name: project.name,
      app_name: project.appName,
      description: project.description,
      consistency_notes: project.consistencyNotes,
      consistency_media: project.consistencyMedia
    });
    await Promise.all([
      api.updateSection(currentAdId, "hook", project.hook),
      api.updateSection(currentAdId, "action", project.action),
      api.updateSection(currentAdId, "endCard", project.endCard)
    ]);
    setProject((prev) => (prev ? { ...prev, lastModified: new Date().toISOString() } : prev));
    setUnsavedChanges(false);
  }, [project, currentProjectId, currentAdId]);

  const handleCreateNewProject = async () => {
    if (!newProjectName.trim()) {
      alert("Please enter a project name");
      return;
    }
    
    setIsCreatingProject(true);
    try {
      // Save current project first if there are unsaved changes
      if (unsavedChanges && currentProjectId && currentAdId && project) {
        await api.updateProject(currentProjectId, {
          name: project.name,
          app_name: project.appName,
          description: project.description,
          consistency_notes: project.consistencyNotes,
          consistency_media: project.consistencyMedia
        });
        await Promise.all([
          api.updateSection(currentAdId, "hook", project.hook),
          api.updateSection(currentAdId, "action", project.action),
          api.updateSection(currentAdId, "endCard", project.endCard)
        ]);
      }
      
      // Create new project
      const created = await api.createProject({
        name: newProjectName.trim(),
        app_name: newProjectAppName.trim() || "My App",
        description: ""
      });
      
      console.log("✅ New project created:", created);
      
      // Update projects list
      setProjects((prev) => [created, ...prev]);
      
      // Load the new project
      await loadProjectFromApi(created);
      
      // Reset AI steps for new project
      setAiSteps({ hook: [], action: [], endCard: [] });
      setCurrentStepLabel({ hook: null, action: null, endCard: null });
      
      // Close modal and reset form
      setShowProjectsModal(false);
      setNewProjectName("");
      setNewProjectAppName("");
      setUnsavedChanges(false);
      
    } catch (error: any) {
      console.error("❌ Error creating project:", error);
      alert(`Error creating project: ${error.message || "Unknown error"}`);
    } finally {
      setIsCreatingProject(false);
    }
  };

  const handleSwitchProject = async (projectId: number) => {
    // Save current project first if there are unsaved changes
    if (unsavedChanges && currentProjectId && currentAdId && project) {
      const shouldSave = window.confirm("There are unsaved changes. Do you want to save them before switching projects?");
      if (shouldSave) {
        await api.updateProject(currentProjectId, {
          name: project.name,
          app_name: project.appName,
          description: project.description,
          consistency_notes: project.consistencyNotes,
          consistency_media: project.consistencyMedia
        });
        await Promise.all([
          api.updateSection(currentAdId, "hook", project.hook),
          api.updateSection(currentAdId, "action", project.action),
          api.updateSection(currentAdId, "endCard", project.endCard)
        ]);
      }
    }
    
    const targetProject = projects.find(p => p.id === projectId);
    if (targetProject) {
      await loadProjectFromApi(targetProject);
      setShowProjectsModal(false);
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    const targetProject = projects.find(p => p.id === projectId);
    if (!targetProject) return;
    
    const confirmed = window.confirm(`Are you sure you want to delete the project "${targetProject.name}"?\n\nThis action cannot be undone.`);
    if (!confirmed) return;
    
    try {
      await api.deleteProject(projectId);
      console.log("✅ Project deleted:", projectId);
      
      // Remove from list
      const remainingProjects = projects.filter(p => p.id !== projectId);
      setProjects(remainingProjects);
      
      // If we deleted the current project, load another one
      if (currentProjectId === projectId) {
        if (remainingProjects.length > 0) {
          await loadProjectFromApi(remainingProjects[0]);
        } else {
          // Create a new empty project if no projects left
          const created = await api.createProject({
            name: "New Project",
            app_name: "My App",
            description: ""
          });
          setProjects([created]);
          await loadProjectFromApi(created);
        }
      }
    } catch (error: any) {
      console.error("❌ Error deleting project:", error);
      alert(`Error deleting project: ${error.message || "Unknown error"}`);
    }
  };

  const handleLoadProject = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const loaded = JSON.parse(e.target?.result as string);
        const created = await api.createProject({
          name: loaded.name || "Imported Project",
          app_name: loaded.appName || "App",
          description: ""
        });
        setProjects((prev) => [created, ...prev]);
        setCurrentProjectId(created.id);
        setCurrentAdId(created.ads[0]?.id || null);
        if (created.ads[0]?.id) {
          await api.updateSection(created.ads[0].id, "hook", {
            html: loaded.hook?.html || "",
            css: loaded.hook?.css || "",
            js: loaded.hook?.js || ""
          });
          await api.updateSection(created.ads[0].id, "action", {
            html: loaded.action?.html || "",
            css: loaded.action?.css || "",
            js: loaded.action?.js || ""
          });
          await api.updateSection(created.ads[0].id, "endCard", {
            html: loaded.endCard?.html || "",
            css: loaded.endCard?.css || "",
            js: loaded.endCard?.js || ""
          });
        }
        if (Array.isArray(loaded.globalAssets)) {
          await Promise.all(
            loaded.globalAssets.map((asset: any) =>
              api.createAsset(created.id, {
                name: asset.name,
                data_url: asset.data,
                asset_type: asset.type || "image/png",
                size: asset.size || 0
              })
            )
          );
        }
        const updated = await api.listProjects();
        setProjects(updated);
        await loadProjectFromApi(updated.find((item) => item.id === created.id) || created);
      } catch {
        alert("Error loading project: Invalid file format");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  const handleExportProject = () => {
    if (!project) return;
    setIsExporting(true);
    const projectJson = JSON.stringify(
      {
        id: project.id,
        name: project.name,
        appName: project.appName,
        createdAt: project.createdAt,
        lastModified: project.lastModified,
        globalAssets: project.globalAssets.map((asset) => ({
          id: asset.id,
          name: asset.name,
          data: asset.data_url,
          type: asset.asset_type,
          size: asset.size,
          tags: []
        })),
        hook: project.hook,
        action: project.action,
        endCard: project.endCard,
        templates: project.templates
      },
      null,
      2
    );
    const jsonBlob = new Blob([projectJson], { type: "application/json" });
    const jsonUrl = URL.createObjectURL(jsonBlob);
    const jsonLink = document.createElement("a");
    jsonLink.href = jsonUrl;
    jsonLink.download = `${project.name.replace(/\s+/g, "-")}.json`;
    jsonLink.click();
    URL.revokeObjectURL(jsonUrl);
    setTimeout(() => {
      const html = generateFinalHTML();
      const htmlBlob = new Blob([html], { type: "text/html" });
      const htmlUrl = URL.createObjectURL(htmlBlob);
      const htmlLink = document.createElement("a");
      htmlLink.href = htmlUrl;
      htmlLink.download = `${project.name.replace(/\s+/g, "-")}.html`;
      htmlLink.click();
      URL.revokeObjectURL(htmlUrl);
      setIsExporting(false);
    }, 500);
  };

  const generateFinalHTML = useCallback(() => {
    if (!project) return "";
    const sections = [project.hook, project.action, project.endCard];
    const allCSS = sections.map((s) => s.css).filter(Boolean).join("\n\n");
    const allJS = sections.map((s) => s.js).filter(Boolean).join("\n\n");
    const assetCSS = project.globalAssets
      .filter((asset) => asset.asset_type.startsWith("image/"))
      .map(
        (asset) =>
          `.asset-${asset.id.replace(/[^a-zA-Z0-9]/g, "")} { background-image: url(${asset.data_url}); }`
      )
      .join("\n");
    const assetsMap = project.globalAssets.reduce((acc, asset) => {
      acc[asset.name] = asset.data_url;
      return acc;
    }, {} as Record<string, string>);
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>${project.appName}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            overflow: hidden;
            touch-action: manipulation;
        }
        .section { 
            width: 100vw; 
            height: 100vh; 
            position: absolute; 
            top: 0; 
            left: 0;
            overflow: hidden;
        }
        .section.hidden { display: none; }
        ${assetCSS}
        ${allCSS}
    </style>
</head>
<body>
    <div id="hook-section" class="section">${project.hook.html}</div>
    <div id="action-section" class="section hidden">${project.action.html}</div>
    <div id="endcard-section" class="section hidden">${project.endCard.html}</div>
    <script>
        function showSection(sectionName) {
            document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
            const section = document.getElementById(sectionName + '-section');
            if (section) section.classList.remove('hidden');
        }
        const globalAssets = ${JSON.stringify(assetsMap)};
        ${allJS}
        window.addEventListener('load', () => { showSection('hook'); });
    </script>
</body>
</html>`;
  }, [project]);

  const handleAssetUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!project || !currentProjectId) return;
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    
    const file = files[0]; // For now, handle one file at a time
    
    // Show loading state
    setUploadingAsset(true);
    
    try {
      // Compress image if needed
      const compressed = await compressImage(file);
      
      // Notify user if image was compressed
      if (compressed.wasCompressed) {
        setToastMessage(
          `🖼️ Image compressed: ${formatBytes(compressed.originalSize)} → ${formatBytes(compressed.compressedSize)} ` +
          `(${Math.round((1 - compressed.compressedSize / compressed.originalSize) * 100)}% reducción)`
        );
        setTimeout(() => setToastMessage(null), 5000);
      }
      
      setPendingAsset({
        name: file.name,
        data_url: compressed.dataUrl,
        asset_type: file.type.startsWith("image/") && compressed.wasCompressed 
          ? (file.type === "image/png" ? "image/png" : "image/jpeg")
          : file.type,
        size: compressed.compressedSize
      });
      setShowAssetTypeModal(true);
    } catch (error) {
      console.error("Error processing image:", error);
      setToastMessage("❌ Error processing image");
      setTimeout(() => setToastMessage(null), 4000);
    }
    
    setUploadingAsset(false);
    event.target.value = "";
  };

  const confirmAssetUpload = async (usageType: string) => {
    if (!pendingAsset || !currentProjectId) return;
    setUploadingAsset(true);
    try {
      const created = await api.createAsset(currentProjectId, {
        ...pendingAsset,
        usage_type: usageType
      });
      setProject((prev) => (prev ? { ...prev, globalAssets: [created, ...prev.globalAssets] } : prev));
      setUnsavedChanges(true);
    } catch (error) {
      alert("Error uploading asset");
    }
    setUploadingAsset(false);
    setShowAssetTypeModal(false);
    setPendingAsset(null);
  };

  const deleteAsset = async (assetId: string) => {
    if (!project) return;
    if (!confirm("Delete this asset?")) return;
    await api.deleteAsset(assetId);
    setProject((prev) =>
      prev ? { ...prev, globalAssets: prev.globalAssets.filter((asset) => asset.id !== assetId) } : prev
    );
    setUnsavedChanges(true);
  };

  const copyAssetReference = (asset: Asset) => {
    const reference = `globalAssets['${asset.name}']`;
    navigator.clipboard.writeText(reference);
  };

  const handlePromptAttachment = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const currentState = getSectionState();
    let currentAttachments = [...(currentState.promptAttachments || [])];
    
    let totalCompressed = 0;
    let totalOriginal = 0;
    
    for (const file of files) {
      try {
        const compressed = await compressImage(file);
        
        if (compressed.wasCompressed) {
          totalCompressed++;
          totalOriginal += compressed.originalSize;
        }
        
        const newAttachment = {
          id: generateId(),
          name: file.name,
          data_url: compressed.dataUrl,
          asset_type: file.type.startsWith("image/") && compressed.wasCompressed 
            ? (file.type === "image/png" ? "image/png" : "image/jpeg")
            : file.type
        };
        
        currentAttachments = [...currentAttachments, newAttachment];
        updateSectionState({ promptAttachments: currentAttachments });
      } catch (error) {
        console.error("Error processing attachment:", error);
      }
    }
    
    // Notify if any images were compressed
    if (totalCompressed > 0) {
      setToastMessage(
        `🖼️ ${totalCompressed} image${totalCompressed > 1 ? 's' : ''} automatically compressed to optimize AI upload`
      );
      setTimeout(() => setToastMessage(null), 4000);
    }
    
    event.target.value = "";
  };

  const removeAttachment = (id: string) => {
    const currentState = getSectionState();
    updateSectionState({
      promptAttachments: (currentState.promptAttachments || []).filter((item) => item.id !== id)
    });
  };

  // Save a prompt attachment to the project's asset library
  const saveAttachmentToLibrary = async (attachment: { id: string; name: string; data_url: string; asset_type: string }) => {
    if (!project || !currentProjectId) return;
    
    // Check if already in library
    if (project.globalAssets.some(a => a.name === attachment.name)) {
      setToastMessage(`⚠️ "${attachment.name}" ya existe en la librería`);
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }
    
    try {
      const created = await api.createAsset(currentProjectId, {
        name: attachment.name,
        data_url: attachment.data_url,
        asset_type: attachment.asset_type,
        size: Math.round((attachment.data_url.length - attachment.data_url.indexOf(",") - 1) * 0.75),
        usage_type: "code_asset" // Default to code asset
      });
      
      setProject((prev) => (prev ? { ...prev, globalAssets: [created, ...prev.globalAssets] } : prev));
      setToastMessage(`✅ "${attachment.name}" guardado en la librería`);
      setTimeout(() => setToastMessage(null), 3000);
    } catch (error) {
      console.error("Error saving to library:", error);
      setToastMessage("❌ Error saving to library");
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  // Save current code as a new manual step
  const saveCodeAsNewStep = async () => {
    if (!project || !currentProjectId || !currentAdId) return;
    
    const currentSection = getCurrentSection();
    const stepName = prompt("Nombre para este paso:", `Edición manual - ${new Date().toLocaleTimeString()}`);
    if (!stepName) return;
    
    const apiProject = projects.find(p => p.id === currentProjectId);
    const sectionId = apiProject?.ads[0]?.sections.find(s => s.name === activeSection)?.id;
    
    if (!sectionId) {
      alert("Error: Section not found");
      return;
    }
    
    try {
      const savedStep = await api.createAiStep(sectionId, {
        parent_step_label: currentStepLabel[activeSection] || null,
        mode: "manual",
        prompt: `[Guardado manual] ${stepName}`,
        improved_prompt: stepName,
        html: currentSection.html,
        css: currentSection.css,
        js: currentSection.js,
        assets_used: [],
        reference_images: []
      });
      
      setAiSteps(prev => ({
        ...prev,
        [activeSection]: [...(prev[activeSection] || []), savedStep]
      }));
      setCurrentStepLabel(prev => ({
        ...prev,
        [activeSection]: savedStep.step_label
      }));
      
      // Update last saved code for diff tracking
      setLastSavedCode({
        html: currentSection.html,
        css: currentSection.css,
        js: currentSection.js
      });
      
      setToastMessage(`✅ Guardado como Step ${savedStep.step_label}`);
      setTimeout(() => setToastMessage(null), 3000);
    } catch (error: any) {
      console.error("Error saving step:", error);
      alert(`Error saving step: ${error.message || "Unknown error"}`);
    }
  };

  // Check if code has changed since last step
  const hasCodeChangedSinceLastStep = useCallback(() => {
    if (!lastSavedCode) return false;
    const currentSection = getCurrentSection();
    return (
      currentSection.html !== lastSavedCode.html ||
      currentSection.css !== lastSavedCode.css ||
      currentSection.js !== lastSavedCode.js
    );
  }, [lastSavedCode, getCurrentSection]);

  // Calculate diff between current code and last saved
  const getCodeDiff = useCallback(() => {
    if (!lastSavedCode) return { added: 0, removed: 0, lines: [] as Array<{type: 'add' | 'remove' | 'same'; content: string; lineNum: number}> };
    
    const currentSection = getCurrentSection();
    const currentCode = currentSection[activeTab] || "";
    const previousCode = lastSavedCode[activeTab] || "";
    
    const currentLines = currentCode.split('\n');
    const previousLines = previousCode.split('\n');
    
    const diffLines: Array<{type: 'add' | 'remove' | 'same'; content: string; lineNum: number}> = [];
    let added = 0;
    let removed = 0;
    
    // Simple line-by-line diff
    const maxLines = Math.max(currentLines.length, previousLines.length);
    for (let i = 0; i < maxLines; i++) {
      const currentLine = currentLines[i];
      const previousLine = previousLines[i];
      
      if (currentLine === previousLine) {
        if (currentLine !== undefined) {
          diffLines.push({ type: 'same', content: currentLine, lineNum: i + 1 });
        }
      } else {
        if (previousLine !== undefined && !currentLines.includes(previousLine)) {
          diffLines.push({ type: 'remove', content: previousLine, lineNum: i + 1 });
          removed++;
        }
        if (currentLine !== undefined && !previousLines.includes(currentLine)) {
          diffLines.push({ type: 'add', content: currentLine, lineNum: i + 1 });
          added++;
        }
      }
    }
    
    return { added, removed, lines: diffLines };
  }, [lastSavedCode, getCurrentSection, activeTab]);

  // Download section code as JSON file
  const downloadSectionCode = () => {
    if (!project) return;
    
    const section = getCurrentSection();
    const sectionData = {
      section: activeSection,
      html: section.html,
      css: section.css,
      js: section.js,
      exportedAt: new Date().toISOString(),
      projectName: project.name,
      appName: project.appName
    };
    
    const blob = new Blob([JSON.stringify(sectionData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.name.replace(/\s+/g, "_")}_${activeSection}_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setToastMessage(`✅ Código de ${activeSection} descargado`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Import code from file and create a manual step
  const importSectionCode = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        let importedData: { html?: string; css?: string; js?: string; section?: string };
        
        // Try to parse as JSON
        try {
          importedData = JSON.parse(content);
        } catch {
          // If not JSON, try to detect if it's an HTML file
          if (content.trim().startsWith("<!DOCTYPE") || content.trim().startsWith("<html") || content.includes("<style>")) {
            // Parse HTML file - extract style and script tags
            const htmlMatch = content.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
            const styleMatch = content.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
            const scriptMatch = content.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
            
            importedData = {
              html: htmlMatch ? htmlMatch[1].trim() : content,
              css: styleMatch ? styleMatch[1].trim() : "",
              js: scriptMatch ? scriptMatch[1].trim() : ""
            };
          } else {
            throw new Error("Formato no reconocido");
          }
        }
        
        // Validate the imported data
        const hasCode = (importedData.html && importedData.html.trim()) || 
                        (importedData.css && importedData.css.trim()) || 
                        (importedData.js && importedData.js.trim());
        
        if (!hasCode) {
          alert("❌ El archivo no contiene código válido.\n\nFormatos aceptados:\n• JSON con campos html, css, js\n• Archivo HTML con style y script tags");
          return;
        }
        
        // Confirm import
        const totalChars = (importedData.html?.length || 0) + (importedData.css?.length || 0) + (importedData.js?.length || 0);
        const confirmed = window.confirm(
          `📥 Importar código a ${activeSection.toUpperCase()}\n\n` +
          `Contenido detectado:\n` +
          `• HTML: ${importedData.html?.length || 0} caracteres\n` +
          `• CSS: ${importedData.css?.length || 0} caracteres\n` +
          `• JS: ${importedData.js?.length || 0} caracteres\n` +
          `• Total: ${totalChars} caracteres\n\n` +
          `This will replace current code and create a new Step.\n\n` +
          `¿Continuar?`
        );
        
        if (!confirmed) return;
        
        // Update the section code
        setProject((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            [activeSection]: {
              ...prev[activeSection],
              html: importedData.html || prev[activeSection].html,
              css: importedData.css || prev[activeSection].css,
              js: importedData.js || prev[activeSection].js
            }
          };
        });
        setUnsavedChanges(true);
        
        // Create a manual AI step
        const apiProject = projects.find(p => p.id === currentProjectId);
        const sectionId = apiProject?.ads[0]?.sections.find(s => s.name === activeSection)?.id;
        
        if (sectionId) {
          try {
            const savedStep = await api.createAiStep(sectionId, {
              parent_step_label: currentStepLabel[activeSection] || null,
              mode: "manual" as any, // Manual import mode
              prompt: `[Importación manual] ${file.name}`,
              improved_prompt: `Código importado manualmente desde archivo: ${file.name}`,
              html: importedData.html || "",
              css: importedData.css || "",
              js: importedData.js || "",
              assets_used: [],
              reference_images: []
            });
            
            setAiSteps(prev => ({
              ...prev,
              [activeSection]: [...(prev[activeSection] || []), savedStep]
            }));
            setCurrentStepLabel(prev => ({
              ...prev,
              [activeSection]: savedStep.step_label
            }));
            
            setToastMessage(`✅ Código importado como Step ${savedStep.step_label}`);
          } catch (error) {
            console.error("Error creating manual step:", error);
            setToastMessage(`⚠️ Code imported but could not create Step`);
          }
        } else {
          setToastMessage(`✅ Código importado correctamente`);
        }
        
        setTimeout(() => setToastMessage(null), 4000);
        
      } catch (error: any) {
        console.error("Error importing code:", error);
        alert(`❌ Error al importar: ${error.message || "Archivo inválido"}`);
      }
    };
    
    reader.readAsText(file);
    event.target.value = "";
  };

  // Add an asset from the library to the current prompt
  const addLibraryAssetToPrompt = (asset: Asset) => {
    const currentState = getSectionState();
    const currentAttachments = currentState.promptAttachments || [];
    
    // Check if already attached
    if (currentAttachments.some(a => a.name === asset.name)) {
      setToastMessage(`⚠️ "${asset.name}" ya está adjunto al prompt`);
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }
    
    const newAttachment = {
      id: generateId(),
      name: asset.name,
      data_url: asset.data_url,
      asset_type: asset.asset_type
    };
    
    updateSectionState({ promptAttachments: [...currentAttachments, newAttachment] });
    setToastMessage(`📎 "${asset.name}" añadido al prompt`);
    setTimeout(() => setToastMessage(null), 2000);
  };

  // Build project memory for context-aware prompt improvement
  const buildProjectMemory = useCallback(() => {
    if (!project) return undefined;
    
    const currentSection = getCurrentSection();
    const sectionSteps = aiSteps[activeSection] || [];
    
    // Build code summary
    const codeParts: string[] = [];
    if (currentSection.html?.trim()) {
      const htmlLines = currentSection.html.split('\n').slice(0, 10);
      codeParts.push(`HTML (${currentSection.html.length} chars): ${htmlLines.join(' ').substring(0, 100)}...`);
    }
    if (currentSection.css?.trim()) {
      // Extract class names and key styles
      const cssClasses = currentSection.css.match(/\.[\w-]+/g)?.slice(0, 10) || [];
      codeParts.push(`CSS classes: ${cssClasses.join(', ')}`);
    }
    if (currentSection.js?.trim()) {
      // Extract function names
      const jsFunctions = currentSection.js.match(/function\s+(\w+)|const\s+(\w+)\s*=/g)?.slice(0, 5) || [];
      codeParts.push(`JS: ${jsFunctions.join(', ')}`);
    }
    const currentCodeSummary = codeParts.length > 0 
      ? codeParts.join('\n') 
      : "No code yet - starting from scratch";
    
    // Extract key elements from history
    const keyElements: string[] = [];
    const elementKeywords = ['button', 'animation', 'logo', 'background', 'text', 'image', 'video', 
                             'sound', 'timer', 'score', 'character', 'particle', 'effect', 'modal',
                             'card', 'carousel', 'slider', 'form', 'input', 'cta', 'banner'];
    
    sectionSteps.forEach(step => {
      const promptLower = step.prompt.toLowerCase();
      elementKeywords.forEach(keyword => {
        if (promptLower.includes(keyword) && !keyElements.includes(keyword)) {
          keyElements.push(keyword);
        }
      });
      // Also extract action verbs with their targets
      const actionMatch = step.prompt.match(/(añad|add|creat|mak|chang|modif|remov|delet|updat|improv|enhanc|fix)\w*\s+(\w+)/gi);
      if (actionMatch) {
        actionMatch.slice(0, 3).forEach(match => {
          const simplified = match.toLowerCase().trim();
          if (!keyElements.some(e => e.includes(simplified.split(' ')[1]))) {
            keyElements.push(simplified);
          }
        });
      }
    });
    
    // Build recent steps summary
    const recentSteps = sectionSteps.slice(-5).map(step => ({
      step_label: step.step_label,
      mode: step.mode,
      prompt: step.prompt,
      timestamp: step.created_at
    }));
    
    return {
      project_name: project.name,
      app_name: project.appName,
      consistency_notes: project.consistencyNotes || "",
      section: activeSection,
      current_code_summary: currentCodeSummary,
      recent_steps: recentSteps,
      key_elements: keyElements.slice(0, 15)
    };
  }, [project, activeSection, aiSteps, getCurrentSection]);

  const handleVibeCoding = async () => {
    if (!project || !currentAdId) return;
    const sectionState = getSectionState();
    const { vibePrompt, vibeMode, promptAttachments } = sectionState;
    if (!vibePrompt.trim()) {
      alert("Please write a prompt");
      return;
    }
    
    // Check if regenerate mode with existing code AND existing steps - warn user
    const currentSection = getCurrentSection();
    const hasExistingCode = currentSection.html.trim() || currentSection.css.trim() || currentSection.js.trim();
    const hasExistingSteps = (aiSteps[activeSection] || []).length > 0;
    
    // Only show warning if there's code AND at least one AI step saved
    // (first generation doesn't need warning even if there's placeholder code)
    if (vibeMode === "regenerate" && hasExistingCode && hasExistingSteps) {
      const confirmed = window.confirm(
        "⚠️ ADVERTENCIA: Regenerate Complete\n\n" +
        "Esta acción REEMPLAZARÁ todo el código existente de esta sección.\n\n" +
        `Código actual:\n` +
        `• HTML: ${currentSection.html.length} caracteres\n` +
        `• CSS: ${currentSection.css.length} caracteres\n` +
        `• JS: ${currentSection.js.length} caracteres\n\n` +
        `AI Steps guardados: ${aiSteps[activeSection].length}\n\n` +
        "¿Estás seguro de que deseas continuar?\n\n" +
        "💡 Tip: Si solo quieres mejorar el código existente, usa 'Enhance Existing' en su lugar."
      );
      
      if (!confirmed) {
        return;
      }
    }
    
    // Start generation tracking
    setGenerationStartTime(Date.now());
    setGenerationPhase("analyzing");
    setGenerationElapsed(0);
    setPipelineAnalysis(null);
    setStreamingCode("");
    setStreamingProgress(0);
    
    updateSectionState({ isGenerating: true, generationResult: null, improvedPrompt: "", codeDiff: null });
    
    try {
      const previousCode = {
        html: currentSection.html,
        css: currentSection.css,
        js: currentSection.js
      };

      // ========== SMART PIPELINE ==========
      console.log("🔄 Using Smart Pipeline...");
        
        // Step 1: Analyze with Haiku (fast)
        setGenerationPhase("analyzing");
        const recentPrompts = (aiSteps[activeSection] || []).slice(-5).map(s => s.prompt);
        
        // Build prompt with element context if selected
        let effectivePrompt = vibePrompt.trim();
        if (selectedElement) {
          effectivePrompt = `[MODIFY SPECIFIC ELEMENT: <${selectedElement.tagName}> at "${selectedElement.path}"]\n\nElement HTML:\n${selectedElement.outerHTML}\n\nRequest: ${vibePrompt.trim()}\n\nIMPORTANT: Only modify this specific element, keep everything else unchanged.`;
        }
        
        // Determine effective mode - force enhance/addFeature for modifications
        // Only use "regenerate" if explicitly selected AND no existing code
        const hasExistingCode = currentSection.html.trim() || currentSection.css.trim() || currentSection.js.trim();
        let effectiveMode = vibeMode;
        
        if (selectedElement) {
          effectiveMode = "enhance"; // Always enhance when element selected
        } else if (vibeMode === "regenerate" && hasExistingCode && (aiSteps[activeSection] || []).length > 0) {
          // User explicitly chose regenerate with existing code - keep it
          effectiveMode = "regenerate";
        }
        
        console.log(`🎯 Mode: ${vibeMode} → Effective: ${effectiveMode} (hasCode: ${hasExistingCode})`);
        
        const analysis = await api.pipelineAnalyze({
          user_prompt: effectivePrompt,
          section: activeSection,
          mode: effectiveMode,
          current_html: currentSection.html,
          current_css: currentSection.css,
          current_js: currentSection.js,
          consistency_notes: project.consistencyNotes || "",
          recent_prompts: recentPrompts
        });
        
        console.log("📊 Pipeline Analysis:", analysis);
        setPipelineAnalysis(analysis);
        updateSectionState({ improvedPrompt: analysis.optimized_prompt });
        
        // Step 2: Generate with streaming - USE SAME MODE AS ANALYSIS
        setGenerationPhase("streaming");
        setCurrentPipelineStep("plan"); // Start with planning if exists
        
        const streamPayload = api.pipelineGenerateStream({
          optimized_prompt: analysis.optimized_prompt,
          section: activeSection,
          mode: effectiveMode, // ← FIXED: Use same mode as analysis
          task_type: analysis.task_type,
          focus_areas: analysis.focus_areas,
          current_html: currentSection.html,
          current_css: currentSection.css,
          current_js: currentSection.js,
          use_model: analysis.recommended_model,
          images: promptAttachments.map(item => ({
            id: item.id,
            name: item.name,
            data_url: item.data_url
          })),
          pipeline_steps: analysis.pipeline_steps
        });
        
        // Streaming fetch
        const response = await fetch(streamPayload.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: streamPayload.body
        });
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        
        const reader = response.body?.getReader();
        if (!reader) throw new Error("No reader available");
        
        const decoder = new TextDecoder();
        let accumulatedCode = "";
        let finalResult: { html: string; css: string; js: string } | null = null;
        
        // Helper to update pipeline step status
        const updateStepStatus = (stepId: string, status: string) => {
          setCurrentPipelineStep(stepId);
          setPipelineAnalysis(prev => {
            if (!prev) return prev;
            return {
              ...prev,
              pipeline_steps: prev.pipeline_steps.map(step => 
                step.id === stepId ? { ...step, status } : step
              )
            };
          });
        };
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");
          
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            
            try {
              const data = JSON.parse(line.slice(6));
              
              if (data.error) {
                throw new Error(data.error);
              }
              
              // Handle step progress updates from backend
              if (data.step_update) {
                const { step_id, status } = data.step_update;
                updateStepStatus(step_id, status);
                console.log(`📍 Pipeline step: ${step_id} → ${status}`);
              }
              
              if (data.chunk) {
                accumulatedCode += data.chunk;
                setStreamingCode(accumulatedCode);
                setStreamingProgress(data.accumulated_length || accumulatedCode.length);
              }
              
              if (data.complete && data.result) {
                finalResult = data.result;
                // Mark save step as done
                updateStepStatus("save", "done");
              }
            } catch (e) {
              // Ignore parse errors for incomplete chunks
            }
          }
        }
        
        if (!finalResult) {
          throw new Error("No se recibió resultado completo");
        }
        
        // Check for validation warnings (when AI changed too much)
        const validation = finalResult._validation;
        if (validation?.warning) {
          console.warn("⚠️ Validation warning:", validation);
          setToastMessage(`⚠️ ${validation.warning} (${validation.total_similarity}% similar)`);
          setTimeout(() => setToastMessage(null), 8000);
        }
        
        // Show changes made by AI if available
        if (finalResult.changes_made && Array.isArray(finalResult.changes_made)) {
          console.log("🔧 Changes made by AI:", finalResult.changes_made);
        }
        
        // DON'T apply code automatically - let user review first
        // The code will be applied when user clicks "Apply Code"
        
        const validationInfo = validation 
          ? ` | Similitud: ${validation.total_similarity}%` 
          : "";
        
        const result = {
          html: finalResult.html,
          css: finalResult.css,
          js: finalResult.js,
          explanation: `Generado con ${analysis.recommended_model} (${analysis.task_type})${validationInfo}`,
          assetsUsed: [],
          // Store metadata for later use when applying
          _metadata: {
            vibeMode: effectiveMode,
            vibePrompt,
            optimizedPrompt: analysis.optimized_prompt,
            promptAttachments: promptAttachments.map(img => img.name)
          }
        };
        
        const diff = {
          htmlChanged: result.html !== previousCode.html,
          cssChanged: result.css !== previousCode.css,
          jsChanged: result.js !== previousCode.js,
          htmlLines: result.html.split("\n").length - previousCode.html.split("\n").length,
          cssLines: result.css.split("\n").length - previousCode.css.split("\n").length,
          jsLines: result.js.split("\n").length - previousCode.js.split("\n").length
        };
        
        // DON'T save step automatically - will be saved when user applies
        setGenerationPhase("review"); // New phase for review
        
        const history = getSectionState().vibeHistory || [];
        const nextMode = vibeMode === "regenerate" ? "enhance" : vibeMode;
        
        updateSectionState({
          codeDiff: diff,
          generationResult: result,
          vibeHistory: [
            { prompt: vibePrompt, improvedPrompt: analysis.optimized_prompt, timestamp: new Date().toISOString() },
            ...history.slice(0, 4)
          ],
          promptAttachments: [],
          isGenerating: false,
          vibeMode: nextMode,
          vibePrompt: ""
        });
        
        setLastSavedCode({ html: result.html, css: result.css, js: result.js });
        setGenerationPhase("idle");
        setGenerationStartTime(null);
        
        setToastMessage(`✅ Generado con ${analysis.recommended_model.toUpperCase()} (${analysis.complexity})`);
        setTimeout(() => setToastMessage(null), 5000);
        
        // Pipeline flow complete
    } catch (error: any) {
      console.error("Vibe coding error:", error);
      
      // Determine the best error message based on the error type
      let errorMessage = "Error al generar código";
      let errorTitle = "❌ Error";
      
      const errorStr = error?.message || error?.toString() || "";
      const errorDetail = typeof error === 'object' && error !== null 
        ? JSON.stringify(error).substring(0, 200) 
        : errorStr;
      
      if (errorStr.includes("fetch") || errorStr.includes("Failed to fetch") || errorStr.includes("Load failed")) {
        // Network error - backend probably not running or connection lost
        errorTitle = "❌ Connection Error";
        errorMessage = "Cannot connect to backend.\n\n" +
          "Possible causes:\n" +
          "• Backend is not running\n" +
          "• Unstable internet connection\n" +
          "• Server took too long\n\n" +
          "Solution:\n" +
          "1. Make sure backend is running on port 5056\n" +
          "2. Restart the backend if needed";
        setBackendStatus("offline");
        
      } else if (errorStr.includes("504") || errorStr.includes("Timeout") || errorStr.includes("timeout")) {
        // Timeout error
        errorTitle = "⏱️ Timeout";
        errorMessage = "La IA tardó demasiado en responder.\n\n" +
          "Sugerencias:\n" +
          "• Usa un prompt más corto y específico\n" +
          "• Reduce el número de imágenes adjuntas\n" +
          "• Intenta de nuevo en unos segundos";
          
      } else if (errorStr.includes("503") || errorStr.includes("connection")) {
        // Connection error to AI
        errorTitle = "🌐 Network Error";
        errorMessage = "Connection error with AI API.\n\n" +
          "Check your internet connection and try again.";
          
      } else if (errorStr.includes("429") || errorStr.includes("rate")) {
        // Rate limit
        errorTitle = "⚠️ Límite de Uso";
        errorMessage = "Has alcanzado el límite de peticiones de la API.\n\n" +
          "Espera unos segundos e intenta de nuevo.";
          
      } else if (errorStr.includes("401") || errorStr.includes("403") || errorStr.includes("API key")) {
        // Auth error
        errorTitle = "🔑 Error de Autenticación";
        errorMessage = "API Key inválida o expirada.\n\n" +
          "Check configuration in AI Settings (⚙️)";
          
      } else if (errorStr.includes("model") || errorStr.includes("not_found")) {
        // Model not found
        errorTitle = "🤖 Modelo No Encontrado";
        errorMessage = "El modelo de IA configurado no existe.\n\n" +
          "Revisa la configuración en AI Settings (⚙️)\n" +
          "Modelo recomendado: claude-sonnet-4-5-20250929";
          
      } else if (errorStr.includes("JSON") || errorStr.includes("parse")) {
        // JSON parsing error
        errorTitle = "📄 Error de Respuesta";
        errorMessage = "La IA devolvió una respuesta inválida.\n\n" +
          "Intenta de nuevo con un prompt diferente.";
          
      } else if (errorStr) {
        // Generic error with message
        errorMessage = `${errorStr}\n\n(Intenta de nuevo)`;
      }
      
      console.error("Error details:", errorDetail);
      
      // Show toast for quick errors, alert for serious ones
      if (errorStr.includes("fetch") || errorStr.includes("Load failed")) {
        alert(`${errorTitle}\n\n${errorMessage}`);
      } else {
        setToastMessage(`${errorTitle}: ${errorMessage.split('\n')[0]}`);
        setTimeout(() => setToastMessage(null), 8000);
      }
      
      // Reset generation tracking on error
      setGenerationPhase("idle");
      setGenerationStartTime(null);
      setGenerationElapsed(0);
      
      updateSectionState({ isGenerating: false });
    }
  };

  const handleSaveAiConfig = async () => {
    try {
      const saved = await api.saveAiConfig(aiConfig);
      setAiConfig(saved);
      setUnsavedChanges(true);
    } catch (error) {
      alert("Could not save AI configuration.");
    }
  };

  const applyGenerationResult = async () => {
    const sectionState = getSectionState();
    const { generationResult } = sectionState;
    if (!generationResult) return;
    
    const beautifiedHTML = beautifyCode(generationResult.html || "", "html");
    const beautifiedCSS = beautifyCode(generationResult.css || "", "css");
    const beautifiedJS = beautifyCode(generationResult.js || "", "javascript");
    
    // Apply the code to the project
    setProject((prev) =>
      prev
        ? {
            ...prev,
            [activeSection]: {
              ...prev[activeSection],
              html: beautifiedHTML,
              css: beautifiedCSS,
              js: beautifiedJS
            }
          }
        : prev
    );
    
    // Save the AI step now that user has approved
    const metadata = (generationResult as any)._metadata;
    if (metadata) {
      const apiProject = projects.find(p => p.id === currentProjectId);
      const sectionId = apiProject?.ads[0]?.sections.find(s => s.name === activeSection)?.id;
      
      if (sectionId) {
        try {
          const savedStep = await api.createAiStep(sectionId, {
            parent_step_label: currentStepLabel[activeSection] || null,
            mode: metadata.vibeMode,
            prompt: metadata.vibePrompt,
            improved_prompt: metadata.optimizedPrompt,
            html: beautifiedHTML,
            css: beautifiedCSS,
            js: beautifiedJS,
            assets_used: [],
            reference_images: metadata.promptAttachments || []
          });
          
          setAiSteps(prev => ({
            ...prev,
            [activeSection]: [...(prev[activeSection] || []), savedStep]
          }));
          setCurrentStepLabel(prev => ({
            ...prev,
            [activeSection]: savedStep.step_label
          }));
          
          console.log("✅ AI Step saved after user approval:", savedStep.step_label);
        } catch (error) {
          console.error("Error saving step:", error);
        }
      }
    }
    
    // Switch to enhance mode for next iteration
    const nextMode = metadata?.vibeMode === "regenerate" ? "enhance" : (metadata?.vibeMode || "enhance");
    
    updateSectionState({
      generationResult: null,
      improvedPrompt: "",
      vibePrompt: "",
      codeDiff: null,
      vibeMode: nextMode
    });
    
    setLastSavedCode({ html: beautifiedHTML, css: beautifiedCSS, js: beautifiedJS });
    setUnsavedChanges(true);
    setGenerationPhase("idle");
    
    setToastMessage("✅ Changes applied successfully");
    setTimeout(() => setToastMessage(null), 3000);
  };

  const rejectGenerationResult = () => {
    // User rejected the changes - just clear the preview without applying
    updateSectionState({
      generationResult: null,
      improvedPrompt: "",
      codeDiff: null,
      isGenerating: false
    });
    setGenerationPhase("idle");
    setToastMessage("❌ Changes discarded");
    setTimeout(() => setToastMessage(null), 3000);
  };

  const createSafePoint = async () => {
    if (!project || !currentAdId) return;
    if (!safePointName.trim()) {
      alert("Please enter a name for the safe point");
      return;
    }
    
    try {
      // Save via API with add_safe_point flag
      const updatedSection = await api.updateSection(currentAdId, activeSection, {
        add_safe_point: true,
        safe_point_name: safePointName.trim()
      });
      
      // Update local state with the response from API
      setProject((prev) =>
        prev
          ? {
              ...prev,
              [activeSection]: {
                ...prev[activeSection],
                safePoints: updatedSection.safe_points || []
              }
            }
          : prev
      );
      
      setSafePointName("");
      setToastMessage("✅ Safe Point creado y guardado");
      setTimeout(() => setToastMessage(null), 3000);
    } catch (error: any) {
      console.error("Error creating safe point:", error);
      alert(`Error creating Safe Point: ${error.message || "Unknown error"}`);
    }
  };

  const loadSafePoint = (safePoint: any) => {
    if (!confirm(`Restore "${safePoint.name}"? Current code will be replaced.`)) return;
    setProject((prev) =>
      prev
        ? {
            ...prev,
            [activeSection]: {
              ...prev[activeSection],
              html: safePoint.html,
              css: safePoint.css,
              js: safePoint.js
            }
          }
        : prev
    );
    setUnsavedChanges(true);
  };

  const deleteSafePoint = async (safePointId: string) => {
    if (!project || !currentAdId) return;
    if (!confirm("Delete this safe point?")) return;
    
    try {
      const currentSection = getCurrentSection();
      const updatedSafePoints = currentSection.safePoints.filter((sp: any) => sp.id !== safePointId);
      
      // Update via API
      await api.updateSection(currentAdId, activeSection, {
        safe_points: updatedSafePoints
      } as any);
      
      setProject((prev) =>
        prev
          ? {
              ...prev,
              [activeSection]: {
                ...prev[activeSection],
                safePoints: updatedSafePoints
              }
            }
          : prev
      );
      
      setToastMessage("🗑️ Safe Point eliminado");
      setTimeout(() => setToastMessage(null), 2000);
    } catch (error: any) {
      console.error("Error deleting safe point:", error);
      alert(`Error deleting Safe Point: ${error.message || "Unknown error"}`);
    }
  };

  const toggleSafePointFavorite = async (safePointId: string) => {
    if (!project || !currentAdId) return;
    
    try {
      const currentSection = getCurrentSection();
      const updatedSafePoints = currentSection.safePoints.map((sp: any) =>
        sp.id === safePointId ? { ...sp, is_favorite: !sp.is_favorite } : sp
      );
      
      // Sort favorites first
      updatedSafePoints.sort((a: any, b: any) => {
        if (a.is_favorite && !b.is_favorite) return -1;
        if (!a.is_favorite && b.is_favorite) return 1;
        return 0;
      });
      
      // Update via API
      await api.updateSection(currentAdId, activeSection, {
        safe_points: updatedSafePoints
      } as any);
      
      setProject((prev) =>
        prev
          ? {
              ...prev,
              [activeSection]: {
                ...prev[activeSection],
                safePoints: updatedSafePoints
              }
            }
          : prev
      );
      
      const sp = updatedSafePoints.find((s: any) => s.id === safePointId);
      setToastMessage(sp?.is_favorite ? "⭐ Added to favorites" : "☆ Removed from favorites");
      setTimeout(() => setToastMessage(null), 2000);
    } catch (error: any) {
      console.error("Error toggling favorite:", error);
    }
  };

  const convertSafePointToTemplate = (safePoint: any) => {
    if (!project) return;
    const templateName = prompt("Template name:", safePoint.name);
    if (!templateName) return;
    const template = {
      id: generateId(),
      name: templateName,
      section: activeSection,
      html: safePoint.html,
      css: safePoint.css,
      js: safePoint.js,
      slots: [],
      tags: ["converted"]
    };
    setProject((prev) => (prev ? { ...prev, templates: [...prev.templates, template] } : prev));
    setUnsavedChanges(true);
  };

  const applyTemplate = (template: any) => {
    if (!project) return;
    if (!confirm(`Apply "${template.name}" template? Current code will be replaced.`)) return;
    setProject((prev) =>
      prev
        ? {
            ...prev,
            [activeSection]: {
              ...prev[activeSection],
              html: template.html,
              css: template.css,
              js: template.js
            }
          }
        : prev
    );
    setShowTemplatesModal(false);
    setUnsavedChanges(true);
  };

  const deleteTemplate = (templateId: string) => {
    if (!project) return;
    if (!confirm("Delete this template?")) return;
    setProject((prev) => (prev ? { ...prev, templates: prev.templates.filter((t: any) => t.id !== templateId) } : prev));
    setUnsavedChanges(true);
  };

  const validateProject = useCallback(() => {
    const currentSection = getCurrentSection();
    const totalSize =
      new Blob([currentSection.html || ""]).size +
      new Blob([currentSection.css || ""]).size +
      new Blob([currentSection.js || ""]).size;
    const warnings = [];
    const errors = [];
    if (totalSize > 50000) {
      errors.push(`Size exceeds limit: ${formatBytes(totalSize)} (max: 50KB)`);
    } else if (totalSize > 40000) {
      warnings.push(`Approaching size limit: ${formatBytes(totalSize)}`);
    }
    let performanceScore = 100;
    if (totalSize > 30000) performanceScore -= 20;
    if ((project?.globalAssets.length || 0) > 10) performanceScore -= 10;
    if ((currentSection.js || "").length > 5000) performanceScore -= 10;
    setValidation({ totalSize, warnings, errors, performanceScore: Math.max(0, performanceScore) });
  }, [getCurrentSection, project?.globalAssets.length]);

  useEffect(() => {
    validateProject();
  }, [validateProject, project, activeSection]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (unsavedChanges) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [unsavedChanges]);

  const getPreviewHTML = useCallback(() => {
    if (!project) return "";
    const currentSection = getCurrentSection();
    const assetsMap = project.globalAssets.reduce((acc, asset) => {
      acc[asset.name] = asset.data_url;
      return acc;
    }, {} as Record<string, string>);
    
    // Element selector script - Chrome DevTools style
    const selectorScript = elementSelectorMode ? `
      <style>
        ._hover_overlay {
          position: fixed;
          pointer-events: none;
          background: rgba(66, 133, 244, 0.1);
          border: 1px solid rgba(66, 133, 244, 0.6);
          z-index: 999999;
          transition: all 0.05s ease-out;
        }
        ._hover_label {
          position: fixed;
          background: #3b3b3b;
          color: #fff;
          font: 11px/1.4 SF Mono, Monaco, monospace;
          padding: 2px 6px;
          border-radius: 2px;
          z-index: 1000000;
          pointer-events: none;
          white-space: nowrap;
        }
        ._hover_label span { color: #9cdcfe; }
        body { cursor: crosshair !important; }
        * { cursor: crosshair !important; }
      </style>
      <script>
        (function() {
          const overlay = document.createElement('div');
          overlay.className = '_hover_overlay';
          const label = document.createElement('div');
          label.className = '_hover_label';
          document.body.appendChild(overlay);
          document.body.appendChild(label);
          
          function getSelector(el) {
            if (el.id) return el.tagName.toLowerCase() + '#' + el.id;
            if (el.className && typeof el.className === 'string') {
              const cls = el.className.split(' ').filter(c => c && !c.startsWith('_hover')).slice(0,2).join('.');
              if (cls) return el.tagName.toLowerCase() + '.' + cls;
            }
            return el.tagName.toLowerCase();
          }
          
          function getPath(el) {
            const parts = [];
            while (el && el !== document.body && parts.length < 3) {
              parts.unshift(getSelector(el));
              el = el.parentElement;
            }
            return parts.join(' > ');
          }
          
          document.addEventListener('mousemove', function(e) {
            const el = document.elementFromPoint(e.clientX, e.clientY);
            if (!el || el === document.body || el === overlay || el === label) {
              overlay.style.display = 'none';
              label.style.display = 'none';
              return;
            }
            const rect = el.getBoundingClientRect();
            overlay.style.display = 'block';
            overlay.style.left = rect.left + 'px';
            overlay.style.top = rect.top + 'px';
            overlay.style.width = rect.width + 'px';
            overlay.style.height = rect.height + 'px';
            
            label.style.display = 'block';
            label.innerHTML = '<span>' + getSelector(el) + '</span> ' + Math.round(rect.width) + ' × ' + Math.round(rect.height);
            label.style.left = Math.min(rect.left, window.innerWidth - 200) + 'px';
            label.style.top = Math.max(rect.top - 22, 4) + 'px';
          });
          
          document.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const el = document.elementFromPoint(e.clientX, e.clientY);
            if (!el || el === document.body || el === overlay || el === label) return;
            
            window.parent.postMessage({
              type: 'elementSelected',
              selector: getSelector(el),
              tagName: el.tagName.toLowerCase(),
              outerHTML: el.outerHTML,
              path: getPath(el)
            }, '*');
          }, true);
        })();
      </script>
    ` : "";
    
    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        ${currentSection.css || ""}
    </style>
    ${selectorScript}
</head>
<body>
    ${currentSection.html || ""}
    <script>
        const globalAssets = ${JSON.stringify(assetsMap)};
        function showSection(name) { console.log('Navigate to:', name); }
        ${currentSection.js || ""}
    </script>
</body>
</html>`;
  }, [project, getCurrentSection, elementSelectorMode]);

  const restartPreview = () => {
    if (previewRef.current) {
      previewRef.current.src = "about:blank";
      setTimeout(() => {
        if (previewRef.current) {
          previewRef.current.srcdoc = previewMode === "live" ? getPreviewHTML() : generateFinalHTML();
        }
      }, 50);
    }
  };

  // Refresh preview when selector mode changes
  useEffect(() => {
    if (elementSelectorMode !== undefined) {
      restartPreview();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elementSelectorMode]);

  const copyPreviewCode = () => {
    const html = previewMode === "live" ? getPreviewHTML() : generateFinalHTML();
    navigator.clipboard.writeText(html);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const deviceSizes: Record<string, { width: number; height: number }> = {
    mobile: { width: 375, height: 667 },
    tablet: { width: 768, height: 1024 },
    desktop: { width: 1024, height: 768 },
    custom: customViewportSize
  };
  
  const currentViewportSize = deviceSizes[previewDevice];

  const filteredAssets = project?.globalAssets.filter((asset) => asset.name.toLowerCase().includes(assetSearch.toLowerCase())) || [];
  const filteredTemplates = project?.templates.filter((template: any) => template.name.toLowerCase().includes(templateSearch.toLowerCase())) || [];
  const currentSection = getCurrentSection();
  const sectionState = getSectionState();

  if (!project) {
    return (
      <div className="lite-root">
        <div className="loading-screen">{loadError || "Loading projects..."}</div>
      </div>
    );
  }

  return (
    <div className="lite-root">
      <div className="lite-header">
        <div className="header-left">
          <div className="brand">
            <span className="brand-icon"><Sparkles /></span>
            <h1>Playable Ads Lite</h1>
          </div>
          <div className="project-selector">
            <button 
              className="project-dropdown-button"
              onClick={() => setShowProjectsModal(true)}
              title="Manage projects"
            >
              <FolderOpen />
              <span className="project-name-display">{project.name}</span>
              <ChevronDown />
            </button>
            {unsavedChanges && <span className="unsaved-indicator" title="Unsaved changes">●</span>}
          </div>
          
          <button 
            className="global-assets-btn"
            onClick={() => setShowGlobalAssetsModal(true)}
            title="Global project assets"
          >
            <ImageIcon />
            <span>Assets ({project.globalAssets?.length || 0})</span>
          </button>
        </div>

        <div className="header-actions">
          <div className={`backend-status-pill ${backendStatus}`} title={
            backendStatus === "online" ? "Backend connected" :
            backendStatus === "offline" ? "Backend disconnected - Start backend on port 5056" :
            "Checking connection..."
          }>
            <span className="status-dot"></span>
            <span>{backendStatus === "online" ? "Backend" : backendStatus === "offline" ? "Offline" : "..."}</span>
          </div>

          <div className="validation-pill">
            <span>{formatBytes(validation.totalSize)}</span>
            {validation.errors.length > 0 && <span className="status-error"><AlertCircle /></span>}
            {validation.warnings.length > 0 && validation.errors.length === 0 && <span className="status-warning"><AlertCircle /></span>}
            {validation.errors.length === 0 && validation.warnings.length === 0 && <span className="status-ok"><CheckCircle /></span>}
          </div>

          <button className="icon-button" onClick={() => setShowAiSettingsModal(true)} title="AI Settings">
            ⚙️
          </button>

          <button className={`icon-button ${showPreview ? "active" : ""}`} onClick={() => setShowPreview(!showPreview)}>
            {showPreview ? <Eye /> : <EyeOff />}
          </button>

          <input ref={fileInputRef} type="file" accept=".json" onChange={handleLoadProject} className="hidden" />
          <button className="ghost-button" onClick={() => fileInputRef.current?.click()}>
            <Upload />
            Load
          </button>
          <button className="ghost-button" onClick={handleSaveProject}>
            <Save />
            Save
          </button>
          <button className="primary-button" onClick={handleExportProject} disabled={isExporting}>
            <Download />
            {isExporting ? "Exporting..." : "Export"}
          </button>
        </div>
      </div>

      <div className="lite-body">
        <div className="left-panel">
          <div className="section-tabs">
            {(["hook", "action", "endCard"] as SectionName[]).map((section) => (
              <button
                key={section}
                onClick={() => setActiveSection(section)}
                className={activeSection === section ? "tab active" : "tab"}
              >
                {section === "hook" && "🎣 Hook"}
                {section === "action" && "🎮 Action"}
                {section === "endCard" && "🎯 End Card"}
              </button>
            ))}
          </div>

          <div className="panel-header-simple">
            <Sparkles />
            <span>Vibe Code</span>
            <span className="section-badge">{activeSection.toUpperCase()}</span>
          </div>

          <div className="panel-content">
            {/* Assets section removed - now global */}
            {false && (
              <div className="panel-section">
                <div className="asset-search">
                  <input
                    type="text"
                    value={assetSearch}
                    onChange={(event) => setAssetSearch(event.target.value)}
                    placeholder="Search assets..."
                  />
                  <input
                    ref={assetInputRef}
                    type="file"
                    multiple
                    accept="image/*,video/*,audio/*"
                    onChange={handleAssetUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => assetInputRef.current?.click()}
                    disabled={uploadingAsset}
                    className="icon-button primary"
                  >
                    <Plus />
                  </button>
                </div>

                <div className="asset-grid">
                  {filteredAssets.map((asset) => (
                    <div key={asset.id} className="asset-card">
                      {asset.asset_type.startsWith("image/") && <img src={asset.data_url} alt={asset.name} />}
                      {asset.asset_type.startsWith("video/") && (
                        <div className="asset-placeholder">
                          <Film />
                        </div>
                      )}
                      {asset.asset_type.startsWith("audio/") && <div className="asset-placeholder">🎵</div>}
                      <div className="asset-meta">
                        <p title={asset.name}>
                          {asset.name}
                          <span className={`asset-badge ${asset.usage_type}`}>
                            {asset.usage_type === "style_reference" && "🎨 Estilo"}
                            {asset.usage_type === "layout_reference" && "📐 Layout"}
                            {asset.usage_type === "code_asset" && "💾 Código"}
                            {asset.usage_type === "concept" && "💡 Concepto"}
                          </span>
                        </p>
                        <span>{formatBytes(asset.size)}</span>
                      </div>
                      <div className="asset-actions">
                        <button onClick={() => copyAssetReference(asset)} title="Copy reference">
                          <Copy />
                        </button>
                        <button onClick={() => deleteAsset(asset.id)} title="Delete">
                          <Trash />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {filteredAssets.length === 0 && (
                  <div className="empty-state">{assetSearch ? "No assets found" : "No assets yet. Click + to upload."}</div>
                )}
              </div>
            )}

            {/* Vibe Code - always visible */}
            {true && (
              <div className="panel-section">
                {backendStatus === "offline" && (
                  <div className="backend-offline-warning">
                    <AlertCircle />
                    <div>
                      <strong>Backend disconnected</strong>
                      <p>Start the backend to use AI:</p>
                      <code>cd playable-ads-lite/backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 5056</code>
                    </div>
                  </div>
                )}

                <select value={sectionState.vibeMode} onChange={(event) => updateSectionState({ vibeMode: event.target.value })}>
                  <option value="regenerate">🔄 Regenerate Complete</option>
                  <option value="enhance">✨ Enhance Existing</option>
                  <option value="addFeature">➕ Add Feature</option>
                </select>

                {/* Selected Element - Compact Badge */}
                {selectedElement && (
                  <div className="element-target-badge">
                    <span className="target-icon">⊙</span>
                    <code>{selectedElement.selector}</code>
                    <button onClick={() => setSelectedElement(null)} className="target-clear">✕</button>
                  </div>
                )}

                <div className="prompt-block">
                  <textarea
                    value={sectionState.vibePrompt}
                    onChange={(event) => updateSectionState({ vibePrompt: event.target.value })}
                    placeholder={selectedElement 
                      ? `Describe what changes to make to the <${selectedElement.tagName}> element...` 
                      : "Describe what you want to create..."
                    }
                    rows={8}
                    className="prompt-textarea"
                  />
                  <p className="muted">{sectionState.vibePrompt.length} characters</p>
                </div>

                <div className="attachments">
                  <div className="attachments-header">
                    <span>📎 Assets para este prompt ({sectionState.promptAttachments.length})</span>
                    <div className="attachments-actions">
                      <input
                        ref={promptAttachmentRef}
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handlePromptAttachment}
                        className="hidden"
                      />
                      <button onClick={() => promptAttachmentRef.current?.click()} className="link-button" title="Upload new file">
                        <Paperclip />Upload
                      </button>
                    </div>
                  </div>
                  
                  {/* Quick add from library */}
                  {project.globalAssets.filter(a => a.asset_type.startsWith("image/")).length > 0 && (
                    <div className="library-quick-add">
                      <span className="quick-add-label">Add from library:</span>
                      <div className="library-thumbnails">
                        {project.globalAssets
                          .filter(a => a.asset_type.startsWith("image/"))
                          .slice(0, 8)
                          .map((asset) => (
                            <button
                              key={asset.id}
                              className={`library-thumb ${sectionState.promptAttachments.some(att => att.name === asset.name) ? "added" : ""}`}
                              onClick={() => addLibraryAssetToPrompt(asset)}
                              title={`${asset.name}${sectionState.promptAttachments.some(att => att.name === asset.name) ? " (ya añadido)" : ""}`}
                              disabled={sectionState.promptAttachments.some(att => att.name === asset.name)}
                            >
                              <img src={asset.data_url} alt={asset.name} />
                              {sectionState.promptAttachments.some(att => att.name === asset.name) && (
                                <span className="added-check">✓</span>
                              )}
                            </button>
                          ))}
                        {project.globalAssets.filter(a => a.asset_type.startsWith("image/")).length > 8 && (
                          <span className="more-assets">+{project.globalAssets.filter(a => a.asset_type.startsWith("image/")).length - 8}</span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Current prompt attachments */}
                  {sectionState.promptAttachments.length > 0 && (
                    <div className="attachment-list">
                      {sectionState.promptAttachments.map((att) => (
                        <div key={att.id} className="attachment-item">
                          <img src={att.data_url} alt={att.name} />
                          <span className="attachment-name">{att.name}</span>
                          <div className="attachment-actions">
                            {!project.globalAssets.some(a => a.name === att.name) && (
                              <button 
                                onClick={() => saveAttachmentToLibrary(att)} 
                                className="save-to-library"
                                title="Save to library"
                              >
                                <Save />
                              </button>
                            )}
                            <button onClick={() => removeAttachment(att.id)} title="Remove from prompt">
                              <X />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {sectionState.promptAttachments.length === 0 && project.globalAssets.filter(a => a.asset_type.startsWith("image/")).length === 0 && (
                    <p className="no-attachments">No attached images. Upload files or add assets from library.</p>
                  )}
                </div>

                <button
                  onClick={handleVibeCoding}
                  disabled={sectionState.isGenerating || !sectionState.vibePrompt.trim() || backendStatus !== "online"}
                  className="primary-button full"
                  title={backendStatus !== "online" ? "Backend disconnected - Start the backend first" : ""}
                >
                  {sectionState.isGenerating ? (
                    <>
                      <span className="spin"><RefreshCw /></span>
                      Generating...
                    </>
                  ) : backendStatus !== "online" ? (
                    <>
                      <AlertCircle />Backend Offline
                    </>
                  ) : (
                    <>
                      <Sparkles />Generate Code
                    </>
                  )}
                </button>

                {/* Smart Pipeline Progress */}
                {sectionState.isGenerating && (
                  <div className="pipeline-progress">
                    <div className="pipeline-header">
                      <span className="pipeline-badge">🧠 Smart Pipeline</span>
                      <span className="elapsed-time">
                        ⏱️ {Math.floor(generationElapsed / 60)}:{(generationElapsed % 60).toString().padStart(2, '0')}
                      </span>
                      {pipelineAnalysis?.pipeline_steps && (
                        <span className="steps-count">
                          {pipelineAnalysis.pipeline_steps.filter(s => s.status === "done").length}/{pipelineAnalysis.pipeline_steps.length} pasos
                        </span>
                      )}
                    </div>
                    
                    {/* Analysis Results Summary */}
                    {pipelineAnalysis && generationPhase !== "analyzing" && (
                      <div className="analysis-results">
                        <div className="analysis-tags">
                          <span className="tag task-type">{pipelineAnalysis.task_type}</span>
                          <span className={`tag complexity ${pipelineAnalysis.complexity}`}>{pipelineAnalysis.complexity}</span>
                          <span className="tag model">🤖 {pipelineAnalysis.recommended_model}</span>
                          <span className="tag time">~{pipelineAnalysis.estimated_time_seconds}s</span>
                          {pipelineAnalysis.needs_planning && <span className="tag planning">📋 Planificado</span>}
                          {pipelineAnalysis.needs_validation && <span className="tag validation">✓ Validación</span>}
                        </div>
                        {pipelineAnalysis.focus_areas.length > 0 && (
                          <p className="focus-areas">Enfoque: {pipelineAnalysis.focus_areas.join(", ")}</p>
                        )}
                        {pipelineAnalysis.subtasks.length > 0 && (
                          <div className="subtasks-list">
                            <p className="subtasks-title">📋 Subtareas planificadas:</p>
                            <ul>
                              {pipelineAnalysis.subtasks.map((subtask, idx) => (
                                <li key={idx} className={currentPipelineStep === `subtask_${idx}` ? "active" : ""}>
                                  {subtask}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                    
                    <div className="pipeline-steps">
                      {/* Dynamic Pipeline Steps */}
                      {pipelineAnalysis?.pipeline_steps ? (
                        pipelineAnalysis.pipeline_steps.map((step, idx) => {
                          // Determine step state from status field (updated via streaming)
                          const isDone = step.status === "done";
                          const isActive = step.status === "active" || currentPipelineStep === step.id;
                          const isPending = !isDone && !isActive;
                          
                          // Get description based on state
                          const getStepDescription = () => {
                            if (isDone) return "✓ Completado";
                            if (isActive) {
                              if (step.id === "analyze") return "Analyzing request...";
                              if (step.id === "plan") return "Dividiendo en subtareas...";
                              if (step.id === "validate") return "Verificando código...";
                              if (step.id === "save") return "Saving changes...";
                              if (step.id.startsWith("subtask_")) return `Ejecutando: ${step.description}`;
                              if (step.id === "generate") return `Generating... ${streamingProgress.toLocaleString()} chars`;
                              return step.description;
                            }
                            return step.description;
                          };
                          
                          return (
                            <div key={step.id} className={`pipeline-step ${isActive ? "active" : isDone ? "done" : "pending"}`}>
                              <div className="step-indicator">
                                {isDone ? (
                                  <span className="step-check">✓</span>
                                ) : isActive ? (
                                  <span className="step-spinner">⟳</span>
                                ) : (
                                  <span className="step-number">{idx + 1}</span>
                                )}
                              </div>
                              <div className="step-content">
                                <p className="step-title">
                                  {step.name}
                                  {step.model !== "none" && <span className="step-model">({step.model})</span>}
                                </p>
                                <p className="step-desc">{getStepDescription()}</p>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        /* Fallback: Simple analyzing step */
                        <div className={`pipeline-step ${generationPhase === "analyzing" ? "active" : ""}`}>
                          <div className="step-indicator">
                            <span className="step-spinner">⟳</span>
                          </div>
                          <div className="step-content">
                            <p className="step-title">Análisis (Haiku)</p>
                            <p className="step-desc">Analyzing your request and planning...</p>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Streaming Preview */}
                    {generationPhase === "streaming" && streamingCode && (
                      <div className="streaming-preview">
                        <pre>{streamingCode.slice(-500)}</pre>
                        <div className="streaming-indicator">
                          <span className="dot"></span>
                          <span className="dot"></span>
                          <span className="dot"></span>
                        </div>
                      </div>
                    )}
                    
                    {/* Progress Tip */}
                    <p className="pipeline-tip">
                      {pipelineAnalysis?.reasoning || "Analyzing the best strategy..."}
                    </p>
                  </div>
                )}
                

                {sectionState.improvedPrompt && !sectionState.generationResult && !sectionState.isGenerating && (
                  <div className="info-box">
                    <p className="info-title">Improved prompt:</p>
                    <p>{sectionState.improvedPrompt}</p>
                  </div>
                )}

                {sectionState.generationResult && (
                  <div className="result-box">
                    <p className="result-title">✓ Code generated successfully</p>
                    <p className="muted">{sectionState.generationResult.explanation}</p>
                    {sectionState.codeDiff && (
                      <div className="diff-box">
                        <p>Changes:</p>
                        {sectionState.codeDiff.htmlChanged && <p>• HTML: {sectionState.codeDiff.htmlLines > 0 ? "+" : ""}{sectionState.codeDiff.htmlLines} lines</p>}
                        {sectionState.codeDiff.cssChanged && <p>• CSS: {sectionState.codeDiff.cssLines > 0 ? "+" : ""}{sectionState.codeDiff.cssLines} lines</p>}
                        {sectionState.codeDiff.jsChanged && <p>• JS: {sectionState.codeDiff.jsLines > 0 ? "+" : ""}{sectionState.codeDiff.jsLines} lines</p>}
                      </div>
                    )}
                    <div className="result-actions">
                      <button onClick={applyGenerationResult} className="primary-button">
                        ✓ Apply Changes
                      </button>
                      <button onClick={rejectGenerationResult} className="ghost-button danger">
                        ✕ Discard
                      </button>
                    </div>
                  </div>
                )}

                {sectionState.vibeHistory.length > 0 && (
                  <div className="history-block">
                    <p className="muted">Recent prompts ({activeSection})</p>
                    {sectionState.vibeHistory.map((item, idx) => (
                      <button
                        key={idx}
                        className="history-item"
                        onClick={() => updateSectionState({ vibePrompt: item.prompt })}
                      >
                        <span>{item.prompt}</span>
                        {item.improvedPrompt && <small>→ {item.improvedPrompt}</small>}
                      </button>
                    ))}
                  </div>
                )}

                {/* AI Steps */}
                <div className="steps-section">
                  <div className="steps-header">
                    <h3>🔄 AI Steps</h3>
                    <span className="steps-count">{aiSteps[activeSection].length}</span>
                  </div>
                  <div className="steps-list">
                    {aiSteps[activeSection].length === 0 ? (
                      <div className="empty-state">No steps yet. Generate code to create your first step.</div>
                    ) : (
                      [...aiSteps[activeSection]].reverse().map((step) => (
                        <div 
                          key={step.id} 
                          className={`step-item ${step.step_label === currentStepLabel[activeSection] ? 'active' : ''}`}
                          onClick={() => {
                            if (confirm(`Restore code from step ${step.step_label}?\n\nThis will replace your current code.`)) {
                              // Restore code
                              setProject(prev => prev ? {
                                ...prev,
                                [activeSection]: {
                                  ...prev[activeSection],
                                  html: step.html,
                                  css: step.css,
                                  js: step.js
                                }
                              } : prev);
                              // Update current step label
                              setCurrentStepLabel(prev => ({ ...prev, [activeSection]: step.step_label }));
                              // Update last saved code for diff tracking
                              setLastSavedCode({ html: step.html, css: step.css, js: step.js });
                              setUnsavedChanges(true);
                            }
                          }}
                        >
                          <div className="step-label">
                            <span className="step-badge">{step.step_label}</span>
                            <span className={`step-mode ${step.mode}`}>
                              {step.mode === "regenerate" && "🔄"}
                              {step.mode === "enhance" && "✨"}
                              {step.mode === "addFeature" && "➕"}
                              {step.mode === "manual" && "📥"}
                            </span>
                          </div>
                          <div className="step-info">
                            <p className="step-prompt">{step.prompt}</p>
                            <span className="step-time">{new Date(step.created_at).toLocaleString()}</span>
                          </div>
                          {step.assets_used.length > 0 && (
                            <div className="step-meta">
                              <span>🎨 {step.assets_used.length} assets</span>
                            </div>
                          )}
                          {step.reference_images.length > 0 && (
                            <div className="step-meta">
                              <span>📷 {step.reference_images.length} refs</span>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Templates section - kept for future use */}
          </div>
        </div>

        <div className={`editor-panel ${editorCollapsed ? "collapsed" : ""}`}>
          <div className="editor-header">
            <button 
              className="collapse-btn"
              onClick={() => setEditorCollapsed(!editorCollapsed)}
              title={editorCollapsed ? "Expandir editor" : "Colapsar editor"}
            >
              {editorCollapsed ? <ChevronDown /> : <ChevronUp />}
              <span>Editor de Código</span>
            </button>
            
            {!editorCollapsed && (
              <>
                <div className="editor-tabs">
                  {(["html", "css", "js"] as const).map((tab) => (
                    <button key={tab} onClick={() => setActiveTab(tab)} className={activeTab === tab ? "active" : ""}>
                      {tab.toUpperCase()}
                    </button>
                  ))}
                </div>
                
                <div className="editor-stats">
                  <span>📄 {(currentSection[activeTab] || "").split("\n").length} líneas</span>
                  <span>📝 {(currentSection[activeTab] || "").length.toLocaleString()} chars</span>
                  {hasCodeChangedSinceLastStep() && (
                    <span className="unsaved-indicator">● Unsaved</span>
                  )}
                </div>
              </>
            )}
            
            <div className="editor-actions">
              {!editorCollapsed && (
                <>
                  <button 
                    className={`editor-action-btn ${showDiffView ? "active" : ""}`}
                    onClick={() => setShowDiffView(!showDiffView)}
                    title="View changes (diff)"
                    disabled={!lastSavedCode}
                  >
                    <Eye /> Diff
                  </button>
                  <button 
                    className="editor-action-btn save-step"
                    onClick={saveCodeAsNewStep}
                    title="Save current code as new step"
                  >
                    <Save /> Save Step
                  </button>
                  <input
                    ref={importCodeInputRef}
                    type="file"
                    accept=".json,.html,.htm"
                    onChange={importSectionCode}
                    className="hidden"
                  />
                  <button 
                    className="editor-action-btn" 
                    onClick={() => importCodeInputRef.current?.click()}
                    title="Importar código"
                  >
                    <Upload />
                  </button>
                  <button 
                    className="editor-action-btn" 
                    onClick={downloadSectionCode}
                    title="Descargar código"
                  >
                    <Download />
                  </button>
                </>
              )}
            </div>
          </div>
          
          {!editorCollapsed && (
            <>
              {/* Diff Summary Bar */}
              {showDiffView && lastSavedCode && (
                <div className="diff-summary-bar">
                  <span className="diff-stat added">+{getCodeDiff().added} añadidas</span>
                  <span className="diff-stat removed">-{getCodeDiff().removed} eliminadas</span>
                  <button className="diff-close" onClick={() => setShowDiffView(false)}>✕</button>
                </div>
              )}
              
              <div className={`editor-body ${showDiffView ? "with-diff" : ""}`}>
                {showDiffView && lastSavedCode ? (
                  <div className="diff-view">
                    {getCodeDiff().lines.map((line, idx) => (
                      <div key={idx} className={`diff-line ${line.type}`}>
                        <span className="line-num">{line.lineNum}</span>
                        <span className="line-prefix">
                          {line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}
                        </span>
                        <span className="line-content">{line.content || ' '}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <CodeEditor
                    value={currentSection[activeTab] || ""}
                    onChange={(value) => updateSectionCode(activeTab, value)}
                    language={activeTab === "js" ? "javascript" : activeTab}
                    placeholder={`Enter ${activeTab.toUpperCase()} code here...`}
                  />
                )}
              </div>
            </>
          )}
          
          {editorCollapsed && (
            <div className="editor-collapsed-preview">
              <span>{activeSection.toUpperCase()}: {(currentSection.html?.length || 0) + (currentSection.css?.length || 0) + (currentSection.js?.length || 0)} chars total</span>
              <button onClick={() => setEditorCollapsed(false)} className="expand-btn">
                Ver Código <ChevronDown />
              </button>
            </div>
          )}
          {(validation.errors.length > 0 || validation.warnings.length > 0) && (
            <div className="validation-box">
              {validation.errors.map((error, idx) => (
                <div key={`e${idx}`} className="validation-item error">
                  <AlertCircleSmall />
                  <span>{error}</span>
                </div>
              ))}
              {validation.warnings.map((warning, idx) => (
                <div key={`w${idx}`} className="validation-item warn">
                  <AlertCircleSmall />
                  <span>{warning}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {showPreview && (
          <div className="preview-panel">
            <div className="preview-controls">
              <div className="device-switch">
                <button onClick={() => setPreviewDevice("mobile")} className={previewDevice === "mobile" ? "active" : ""} title="Mobile 375×667">
                  <Smartphone />
                </button>
                <button onClick={() => setPreviewDevice("tablet")} className={previewDevice === "tablet" ? "active" : ""} title="Tablet 768×1024">
                  <Tablet />
                </button>
                <button onClick={() => setPreviewDevice("desktop")} className={previewDevice === "desktop" ? "active" : ""} title="Desktop 1024×768">
                  <Monitor />
                </button>
                <div className="separator" />
                <div className="viewport-size-inputs">
                  <input
                    type="number"
                    value={currentViewportSize.width}
                    onChange={(e) => {
                      const width = Math.max(100, Math.min(1920, parseInt(e.target.value) || 375));
                      setCustomViewportSize({ ...customViewportSize, width });
                      setPreviewDevice("custom");
                    }}
                    title="Ancho del viewport"
                    min="100"
                    max="1920"
                  />
                  <span>×</span>
                  <input
                    type="number"
                    value={currentViewportSize.height}
                    onChange={(e) => {
                      const height = Math.max(100, Math.min(1920, parseInt(e.target.value) || 667));
                      setCustomViewportSize({ ...customViewportSize, height });
                      setPreviewDevice("custom");
                    }}
                    title="Alto del viewport"
                    min="100"
                    max="1920"
                  />
                </div>
                <div className="separator" />
                <button 
                  onClick={() => {
                    if (previewMode !== "live") {
                      alert("El selector solo funciona en modo 'Current Section'");
                      return;
                    }
                    setElementSelectorMode(!elementSelectorMode);
                    if (!elementSelectorMode) setSelectedElement(null);
                  }} 
                  className={`inspector-btn ${elementSelectorMode ? "active" : ""}`}
                  title={elementSelectorMode ? "Click on an element in the preview" : "Select element to modify"}
                >
                  <MousePointer />
                  {elementSelectorMode && <span className="inspector-label">Select...</span>}
                </button>
              </div>
              <div className="mode-switch">
                <button onClick={() => setPreviewMode("live")} className={previewMode === "live" ? "active" : ""}>
                  Current Section
                </button>
                <button onClick={() => setPreviewMode("full")} className={previewMode === "full" ? "active" : ""}>
                  Full Preview
                </button>
              </div>
              <div className="preview-actions">
                <button onClick={restartPreview}>
                  <RotateCcw />Restart
                </button>
                <button onClick={copyPreviewCode}>
                  {copiedCode ? <Check /> : <Copy />}
                  {copiedCode ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            <div className="preview-frame">
              <div
                className="preview-device"
                style={{
                  width: Math.min(currentViewportSize.width, 500),
                  height: Math.min(currentViewportSize.height, 700)
                }}
              >
                <iframe
                  ref={previewRef}
                  srcDoc={previewMode === "live" ? getPreviewHTML() : generateFinalHTML()}
                  className={`preview-iframe ${elementSelectorMode ? "selector-active" : ""}`}
                  sandbox="allow-scripts allow-same-origin"
                  title="Preview"
                />
              </div>
            </div>

            <div className="performance-panel">
              <div className="performance-row">
                <span>Performance Score</span>
                <strong className={validation.performanceScore >= 80 ? "good" : validation.performanceScore >= 60 ? "warn" : "bad"}>
                  {validation.performanceScore}/100
                </strong>
              </div>
              <div className="performance-bar">
                <span style={{ width: `${validation.performanceScore}%` }} />
              </div>
              <div className="performance-meta">
                <span>Assets: {project.globalAssets.length}</span>
                <span>Size: {formatBytes(validation.totalSize)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {showTemplatesModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Templates</h2>
              <button onClick={() => setShowTemplatesModal(false)}>
                <X />
              </button>
            </div>
            <div className="modal-search">
              <input
                type="text"
                value={templateSearch}
                onChange={(event) => setTemplateSearch(event.target.value)}
                placeholder="Search templates..."
              />
            </div>
            <div className="modal-body">
              <div className="template-grid">
                {filteredTemplates.map((template: any) => (
                  <div key={template.id} className="template-item">
                    <div>
                      <h3>{template.name}</h3>
                      <span>{template.section}</span>
                    </div>
                    <button onClick={() => applyTemplate(template)}>Apply Template</button>
                    <button onClick={() => deleteTemplate(template.id)} className="danger">
                      <TrashSmall />
                    </button>
                  </div>
                ))}
              </div>
              {filteredTemplates.length === 0 && (
                <div className="empty-state">{templateSearch ? "No templates found" : "No templates yet. Save a safe point as template to get started."}</div>
              )}
            </div>
          </div>
        </div>
      )}

      {showAssetTypeModal && pendingAsset && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2>¿Cómo se usará este asset?</h2>
              <button onClick={() => { setShowAssetTypeModal(false); setPendingAsset(null); }}>
                <X />
              </button>
            </div>
            <div className="modal-body">
              <div className="asset-type-preview">
                {pendingAsset.asset_type.startsWith("image/") && (
                  <img src={pendingAsset.data_url} alt={pendingAsset.name} style={{maxWidth: "200px", maxHeight: "200px", objectFit: "contain"}} />
                )}
                <p><strong>{pendingAsset.name}</strong></p>
              </div>
              <div className="asset-type-options">
                <button 
                  className="asset-type-button"
                  onClick={() => confirmAssetUpload("style_reference")}
                >
                  <div className="asset-type-icon">🎨</div>
                  <div className="asset-type-content">
                    <h3>Referencia de Estilo</h3>
                    <p>The AI will see this image and use its colors, typography and design as visual inspiration.</p>
                  </div>
                </button>
                <button 
                  className="asset-type-button"
                  onClick={() => confirmAssetUpload("layout_reference")}
                >
                  <div className="asset-type-icon">📐</div>
                  <div className="asset-type-content">
                    <h3>Referencia de Layout</h3>
                    <p>La IA analizará la estructura, posición de elementos y distribución espacial para replicarla.</p>
                  </div>
                </button>
                <button 
                  className="asset-type-button"
                  onClick={() => confirmAssetUpload("code_asset")}
                >
                  <div className="asset-type-icon">💾</div>
                  <div className="asset-type-content">
                    <h3>Asset para Código</h3>
                    <p>Este archivo será usado directamente en el código del playable (logo, background, sprite, etc.).</p>
                  </div>
                </button>
                <button 
                  className="asset-type-button"
                  onClick={() => confirmAssetUpload("concept")}
                >
                  <div className="asset-type-icon">💡</div>
                  <div className="asset-type-content">
                    <h3>Concepto / Idea</h3>
                    <p>The AI will see this image to understand the general concept or creative direction of the project.</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Assets Modal */}
      {showGlobalAssetsModal && (
        <div className="modal-overlay">
          <div className="modal-card modal-large">
            <div className="modal-header">
              <h2>🎨 Project Assets</h2>
              <button onClick={() => setShowGlobalAssetsModal(false)}>
                <X />
              </button>
            </div>
            <div className="modal-body">
              <p className="modal-description">
                Assets are images, icons and visual resources available for all project sections.
              </p>
              
              <div className="asset-upload-area">
                <input
                  ref={assetInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleAssetUpload}
                  className="hidden"
                />
                <button onClick={() => assetInputRef.current?.click()} className="primary-button">
                  <Upload /> Upload Assets
                </button>
              </div>

              <div className="assets-grid-modal">
                {project.globalAssets.length === 0 ? (
                  <div className="empty-state">
                    <ImageIcon />
                    <p>No assets in this project</p>
                    <p className="muted">Upload images to use in your sections</p>
                  </div>
                ) : (
                  project.globalAssets.map((asset) => (
                    <div key={asset.id} className="asset-card-modal">
                      <img src={asset.data_url} alt={asset.name} />
                      <div className="asset-info">
                        <span className="asset-name">{asset.name}</span>
                        <span className="asset-size">{formatBytes(asset.data_url.length * 0.75)}</span>
                      </div>
                      <button 
                        className="asset-delete"
                        onClick={() => handleAssetDelete(asset.id)}
                        title="Delete asset"
                      >
                        <TrashSmall />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showAiSettingsModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2>⚙️ AI Settings</h2>
              <button onClick={() => setShowAiSettingsModal(false)}>
                <X />
              </button>
            </div>
            <div className="modal-body">
              <div className="ai-settings-content">
                <div className="setting-group">
                  <label className="setting-label">Modelo</label>
                  <select
                    value={aiConfig.model}
                    onChange={(event) => setAiConfig({ ...aiConfig, model: event.target.value })}
                    className="setting-select"
                  >
                    {aiModels.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                  <p className="setting-hint">Elige el modelo de Claude a usar</p>
                </div>

                <div className="setting-group">
                  <label className="setting-label">API Key</label>
                  <input
                    type="password"
                    placeholder="sk-ant-..."
                    value={aiConfig.api_key}
                    onChange={(event) => setAiConfig({ ...aiConfig, api_key: event.target.value })}
                    className="setting-input"
                  />
                  <p className="setting-hint">Saved in local backend (not shared)</p>
                </div>

                <div className="setting-group">
                  <label className="setting-label">Endpoint</label>
                  <input
                    type="text"
                    value={aiConfig.endpoint}
                    onChange={(event) => setAiConfig({ ...aiConfig, endpoint: event.target.value })}
                    className="setting-input"
                    disabled
                  />
                  <p className="setting-hint">URL de la API de Anthropic</p>
                </div>

                {/* Agents Configuration Section */}
                <div className="agents-section">
                  <h3>🤖 Agent Configuration</h3>
                  <p className="agents-intro">
                    El pipeline utiliza diferentes agentes especializados. Puedes configurar 
                    qué modelo usa cada uno según tus necesidades de velocidad, calidad y coste.
                  </p>
                  
                  <div className="agent-auto-toggle">
                    <label className="toggle-label">
                      <input
                        type="checkbox"
                        checked={agentConfig.autoSelect}
                        onChange={(e) => setAgentConfig({ ...agentConfig, autoSelect: e.target.checked })}
                      />
                      <span className="toggle-slider"></span>
                      <span className="toggle-text">
                        🧠 Selección automática (recomendado)
                      </span>
                    </label>
                    <p className="setting-hint">
                      Deja que la IA elija el modelo óptimo para cada paso según la complejidad
                    </p>
                  </div>

                  {!agentConfig.autoSelect && (
                    <div className="agents-grid">
                      {(Object.keys(agentInfo) as Array<keyof typeof agentInfo>).map((agentKey) => {
                        const agent = agentInfo[agentKey];
                        const currentModel = agentConfig[agentKey as keyof typeof agentConfig] as string;
                        
                        return (
                          <div key={agentKey} className="agent-card">
                            <div className="agent-header">
                              <span className="agent-name">{agent.name}</span>
                              {currentModel === agent.recommended && (
                                <span className="recommended-badge">✓ Recomendado</span>
                              )}
                            </div>
                            <p className="agent-desc">{agent.description}</p>
                            
                            <div className="agent-model-select">
                              <select
                                value={currentModel}
                                onChange={(e) => setAgentConfig({ 
                                  ...agentConfig, 
                                  [agentKey]: e.target.value 
                                })}
                                className="agent-select"
                              >
                                <option value="haiku">🐇 Haiku (Rápido)</option>
                                <option value="sonnet">🎵 Sonnet (Equilibrado)</option>
                                <option value="opus">🎼 Opus (Potente)</option>
                              </select>
                            </div>
                            
                            <div className="agent-capabilities">
                              {agent.capabilities[currentModel as keyof typeof agent.capabilities] && (
                                <>
                                  <span className="cap-item speed">
                                    {agent.capabilities[currentModel as keyof typeof agent.capabilities].speed}
                                  </span>
                                  <span className="cap-item quality">
                                    {agent.capabilities[currentModel as keyof typeof agent.capabilities].quality}
                                  </span>
                                  <span className="cap-item cost">
                                    {agent.capabilities[currentModel as keyof typeof agent.capabilities].cost}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Recommendations */}
                  <div className="agents-recommendations">
                    <h4>💡 Recomendaciones</h4>
                    <ul>
                      <li>
                        <strong>Para desarrollo rápido:</strong> Usa Haiku para todos los agentes. 
                        Más rápido y económico, ideal para prototipos.
                      </li>
                      <li>
                        <strong>Para producción:</strong> Analizador/Planificador/Validador en Haiku, 
                        Generator on Sonnet. Optimal balance.
                      </li>
                      <li>
                        <strong>For maximum quality:</strong> Generator on Opus for game logic 
                        compleja o animaciones avanzadas.
                      </li>
                      <li>
                        <strong>Mejor opción:</strong> Deja la selección automática activada. 
                        La IA elige el modelo según la complejidad de cada tarea.
                      </li>
                    </ul>
                  </div>

                  {/* Quick Presets */}
                  <div className="agents-presets">
                    <span className="presets-label">Presets rápidos:</span>
                    <button 
                      className="preset-btn"
                      onClick={() => setAgentConfig({
                        analyzer: "haiku", planner: "haiku", generator: "haiku", validator: "haiku", autoSelect: false
                      })}
                    >
                      ⚡ Todo Rápido
                    </button>
                    <button 
                      className="preset-btn"
                      onClick={() => setAgentConfig({
                        analyzer: "haiku", planner: "haiku", generator: "sonnet", validator: "haiku", autoSelect: false
                      })}
                    >
                      ⚖️ Equilibrado
                    </button>
                    <button 
                      className="preset-btn"
                      onClick={() => setAgentConfig({
                        analyzer: "sonnet", planner: "sonnet", generator: "opus", validator: "sonnet", autoSelect: false
                      })}
                    >
                      🏆 Máxima Calidad
                    </button>
                    <button 
                      className="preset-btn auto"
                      onClick={() => setAgentConfig({ ...agentConfig, autoSelect: true })}
                    >
                      🧠 Auto
                    </button>
                  </div>
                </div>

                <button className="primary-button full" onClick={() => {
                  handleSaveAiConfig();
                  setShowAiSettingsModal(false);
                }}>
                  Save configuration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showProjectsModal && (
        <div className="modal-overlay">
          <div className="modal-card modal-projects">
            <div className="modal-header">
              <h2>📁 Project Management</h2>
              <button onClick={() => setShowProjectsModal(false)}>
                <X />
              </button>
            </div>
            <div className="modal-body">
              {/* Create New Project Section */}
              <div className="new-project-section">
                <h3>➕ Create New Project</h3>
                <div className="new-project-form">
                  <div className="form-row">
                    <input
                      type="text"
                      placeholder="Project name"
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      className="form-input"
                    />
                    <input
                      type="text"
                      placeholder="Nombre de la App (opcional)"
                      value={newProjectAppName}
                      onChange={(e) => setNewProjectAppName(e.target.value)}
                      className="form-input"
                    />
                    <button 
                      className="primary-button"
                      onClick={handleCreateNewProject}
                      disabled={isCreatingProject || !newProjectName.trim()}
                    >
                      {isCreatingProject ? "Creating..." : "Create"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Projects List */}
              <div className="projects-list-section">
                <h3>📋 Existing Projects ({projects.length})</h3>
                <div className="projects-list">
                  {projects.map((proj) => (
                    <div 
                      key={proj.id} 
                      className={`project-list-item ${proj.id === currentProjectId ? "active" : ""}`}
                    >
                      <div className="project-list-info" onClick={() => handleSwitchProject(proj.id)}>
                        <div className="project-list-name">
                          {proj.id === currentProjectId && <span className="current-badge">●</span>}
                          {proj.name}
                        </div>
                        <div className="project-list-meta">
                          <span>App: {proj.app_name}</span>
                          <span>·</span>
                          <span>{formatDate(proj.updated_at)}</span>
                        </div>
                      </div>
                      <div className="project-list-actions">
                        {proj.id !== currentProjectId && (
                          <button 
                            className="ghost-button small"
                            onClick={() => handleSwitchProject(proj.id)}
                          >
                            Abrir
                          </button>
                        )}
                        <button 
                          className="danger-button small"
                          onClick={() => handleDeleteProject(proj.id)}
                          title="Delete project"
                        >
                          <Trash2 />
                        </button>
                      </div>
                    </div>
                  ))}
                  {projects.length === 0 && (
                    <div className="empty-state">
                      No projects yet. Create a new one above!
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="toast-notification">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)}>
            <X />
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
