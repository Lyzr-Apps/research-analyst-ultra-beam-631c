'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import {
  FiSearch,
  FiClock,
  FiBookOpen,
  FiChevronDown,
  FiChevronRight,
  FiCopy,
  FiCheck,
  FiSave,
  FiDownload,
  FiTrash2,
  FiX,
  FiRefreshCw,
  FiExternalLink,
  FiFileText,
  FiUser,
  FiCalendar,
  FiTag,
  FiLayers,
  FiAlertCircle,
  FiZap,
  FiTrendingUp,
  FiAlertTriangle,
  FiCompass,
  FiTarget,
  FiActivity,
} from 'react-icons/fi'

// ─── Constants ─────────────────────────────────────────────────────────────────

const AGENT_ID = '6999606aceed43b6522c4563'

const ANALYSIS_SECTIONS = [
  { key: 'ultra_concise_summary', label: 'Ultra-Concise Summary', icon: FiZap },
  { key: 'executive_summary', label: 'Executive Summary', icon: FiFileText },
  { key: 'technical_breakdown', label: 'Technical Breakdown', icon: FiLayers },
  { key: 'key_contributions', label: 'Key Contributions', icon: FiTrendingUp },
  { key: 'critical_findings', label: 'Critical Findings', icon: FiTarget },
  { key: 'limitations_and_risks', label: 'Limitations & Risks', icon: FiAlertTriangle },
  { key: 'future_directions', label: 'Future Directions', icon: FiCompass },
  { key: 'practical_implications', label: 'Practical Implications', icon: FiActivity },
] as const

// ─── Types ─────────────────────────────────────────────────────────────────────

interface AnalysisResult {
  ultra_concise_summary: string
  executive_summary: string
  technical_breakdown: string
  key_contributions: string
  critical_findings: string
  limitations_and_risks: string
  future_directions: string
  practical_implications: string
  paper_title: string
  paper_authors: string
  publication_venue: string
  publication_year: string
  paper_url: string
  domain_tags: string
}

interface SavedAnalysis {
  id: string
  timestamp: string
  query: string
  data: AnalysisResult
}

// ─── Sample Data ───────────────────────────────────────────────────────────────

const SAMPLE_DATA: AnalysisResult = {
  paper_title: 'Attention Is All You Need',
  paper_authors: 'Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Lukasz Kaiser, Illia Polosukhin',
  publication_venue: 'NeurIPS 2017',
  publication_year: '2017',
  paper_url: 'https://arxiv.org/abs/1706.03762',
  domain_tags: 'Natural Language Processing, Deep Learning, Transformers, Self-Attention, Sequence-to-Sequence',
  ultra_concise_summary: '- Introduces the Transformer architecture based entirely on attention mechanisms\n- Eliminates recurrence and convolutions for sequence transduction\n- Achieves state-of-the-art results on WMT 2014 English-to-German and English-to-French translation\n- Multi-head self-attention allows the model to attend to information from different positions simultaneously\n- Training is significantly more parallelizable than recurrent architectures',
  executive_summary: '## Overview\n\nThis seminal paper introduces the **Transformer** model, a novel architecture that relies entirely on self-attention mechanisms, dispensing with recurrence and convolutions. The architecture achieves superior quality on machine translation tasks while being more parallelizable and requiring significantly less time to train.\n\n## Key Results\n\nThe Transformer achieved **28.4 BLEU** on the WMT 2014 English-to-German translation task, improving over the best existing results by over 2 BLEU. On the WMT 2014 English-to-French translation task, it achieved a new single-model state-of-the-art BLEU score of **41.0** after training for 3.5 days on eight GPUs.\n\n## Significance\n\nThis work fundamentally changed the landscape of deep learning for NLP and beyond, becoming the foundation for models like BERT, GPT, and virtually all modern large language models.',
  technical_breakdown: '## Architecture\n\nThe Transformer follows an **encoder-decoder** structure using stacked self-attention and point-wise, fully connected layers.\n\n### Encoder\n- Stack of N=6 identical layers\n- Each layer has two sub-layers: multi-head self-attention and position-wise feed-forward network\n- Residual connections around each sub-layer, followed by layer normalization\n\n### Decoder\n- Stack of N=6 identical layers\n- Three sub-layers: masked multi-head self-attention, encoder-decoder attention, and feed-forward network\n- Masking ensures predictions for position i depend only on known outputs at positions less than i\n\n### Multi-Head Attention\n- **Scaled Dot-Product Attention**: Attention(Q,K,V) = softmax(QK^T / sqrt(d_k))V\n- Multiple attention heads allow the model to jointly attend to information from different representation subspaces\n- h=8 heads with d_k = d_v = d_model/h = 64\n\n### Positional Encoding\n- Sinusoidal positional encodings added to input embeddings\n- Allows the model to learn relative positions',
  key_contributions: '## Novel Contributions\n\n1. **Pure Attention Architecture**: First sequence transduction model based entirely on attention, replacing recurrent layers\n2. **Multi-Head Attention Mechanism**: Allows attending to information from different representation subspaces at different positions\n3. **Scaled Dot-Product Attention**: Efficient attention computation with scaling factor to prevent vanishing gradients\n4. **Positional Encodings**: Sinusoidal functions to inject sequence order information without recurrence\n5. **Parallelizable Training**: Dramatically reduced training time compared to RNNs and LSTMs',
  critical_findings: '## Key Findings\n\n- Self-attention layers are faster than recurrent layers when the sequence length is smaller than the representation dimensionality\n- The model achieves new state-of-the-art on both En-De (28.4 BLEU) and En-Fr (41.0 BLEU) translation\n- Multi-head attention outperforms single-head attention with equivalent computational cost\n- The model generalizes well to English constituency parsing, achieving competitive results with task-specific models\n- **Training efficiency**: The base model requires only 12 hours on 8 P100 GPUs',
  limitations_and_risks: '## Limitations\n\n- **Quadratic complexity**: Self-attention has O(n^2) complexity with respect to sequence length, limiting applicability to very long sequences\n- **No inherent notion of position**: Relies on positional encodings rather than learning positional information intrinsically\n- **Fixed context window**: Cannot process sequences longer than the maximum position encoding length\n- **Memory requirements**: Memory usage scales quadratically with sequence length\n\n## Risks\n\n- Potential for misuse in generating misleading text at scale\n- Environmental concerns due to computational requirements for training large models',
  future_directions: '## Suggested Future Work\n\n1. **Efficient Attention**: Developing sub-quadratic attention mechanisms (later realized in Linformer, Performer, etc.)\n2. **Local Attention Patterns**: Restricting attention to local neighborhoods for efficiency\n3. **Multi-Modal Applications**: Extending the architecture to images, audio, and video (later realized in Vision Transformer, etc.)\n4. **Sparse Attention**: Investigating attention patterns that attend to only a subset of positions\n5. **Pre-training**: Large-scale unsupervised pre-training (later realized in BERT, GPT series)',
  practical_implications: '## Industry Impact\n\n- **Foundation for Modern NLP**: Virtually all state-of-the-art language models (GPT-4, Claude, Gemini) are based on the Transformer architecture\n- **Transfer Learning Revolution**: Enabled pre-train-then-fine-tune paradigm that democratized NLP\n- **Beyond NLP**: Architecture has been successfully applied to computer vision (ViT), protein structure prediction (AlphaFold), and more\n\n## Practical Considerations\n\n- Training requires significant computational resources\n- Model size and inference latency must be balanced for production deployment\n- Fine-tuning pre-trained Transformers is more practical than training from scratch for most applications',
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

function formatInline(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) {
    // Handle inline code
    const codeParts = text.split(/`(.*?)`/g)
    if (codeParts.length === 1) return text
    return codeParts.map((part, i) =>
      i % 2 === 1 ? (
        <code key={i} className="px-1.5 py-0.5 rounded bg-muted text-sm font-mono text-foreground">
          {part}
        </code>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    )
  }
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string): React.ReactNode {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-foreground">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-foreground">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-foreground">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm text-muted-foreground">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm text-muted-foreground">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm text-muted-foreground leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

function getFirstLine(text: string): string {
  if (!text) return ''
  const cleaned = text.replace(/^#+\s*/gm, '').replace(/\*\*/g, '').trim()
  const firstLine = cleaned.split('\n').find((l) => l.trim().length > 0) ?? ''
  return firstLine.length > 120 ? firstLine.slice(0, 120) + '...' : firstLine
}

function exportAsMarkdown(data: AnalysisResult): void {
  const lines: string[] = []
  lines.push(`# ${data.paper_title || 'Research Analysis'}`)
  lines.push('')
  if (data.paper_authors) lines.push(`**Authors:** ${data.paper_authors}`)
  if (data.publication_venue) lines.push(`**Venue:** ${data.publication_venue}`)
  if (data.publication_year) lines.push(`**Year:** ${data.publication_year}`)
  if (data.paper_url) lines.push(`**URL:** ${data.paper_url}`)
  if (data.domain_tags) lines.push(`**Tags:** ${data.domain_tags}`)
  lines.push('')
  lines.push('---')
  lines.push('')
  for (const section of ANALYSIS_SECTIONS) {
    const value = data[section.key as keyof AnalysisResult]
    if (value) {
      lines.push(`## ${section.label}`)
      lines.push('')
      lines.push(value)
      lines.push('')
    }
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${(data.paper_title || 'analysis').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 50)}.md`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// ─── ErrorBoundary ─────────────────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Inline Components ─────────────────────────────────────────────────────────

function SkeletonLoader() {
  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-3 w-3 rounded-full bg-primary animate-pulse" />
        <span className="text-sm text-muted-foreground animate-pulse">Analyzing paper...</span>
      </div>
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Separator className="my-4" />
      {[1, 2, 3, 4, 5].map((n) => (
        <div key={n} className="space-y-2">
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      ))}
    </div>
  )
}

function AccordionSection({
  sectionKey,
  label,
  icon: Icon,
  content,
  isExpanded,
  onToggle,
}: {
  sectionKey: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  content: string
  isExpanded: boolean
  onToggle: () => void
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    const success = await copyToClipboard(content)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!content) return null

  return (
    <div className="rounded-xl border border-border bg-card/50 overflow-hidden transition-all duration-200 hover:border-primary/30">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 text-left transition-colors hover:bg-muted/30"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary shrink-0">
            <Icon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-sm font-medium text-foreground">{label}</span>
            {!isExpanded && (
              <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-md">
                {getFirstLine(content)}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-2">
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-md hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
            title="Copy to clipboard"
          >
            {copied ? <FiCheck className="w-3.5 h-3.5 text-green-400" /> : <FiCopy className="w-3.5 h-3.5" />}
          </button>
          {isExpanded ? (
            <FiChevronDown className="w-4 h-4 text-muted-foreground" />
          ) : (
            <FiChevronRight className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </button>
      {isExpanded && (
        <div className="px-4 pb-4 pt-0">
          <Separator className="mb-3" />
          <div className="pl-11">{renderMarkdown(content)}</div>
        </div>
      )}
    </div>
  )
}

function PaperMetadata({ data }: { data: AnalysisResult }) {
  const title = typeof data?.paper_title === 'string' ? data.paper_title : ''
  const authors = typeof data?.paper_authors === 'string' ? data.paper_authors : ''
  const venue = typeof data?.publication_venue === 'string' ? data.publication_venue : ''
  const year = typeof data?.publication_year === 'string' ? data.publication_year : ''
  const url = typeof data?.paper_url === 'string' ? data.paper_url : ''
  const tags = typeof data?.domain_tags === 'string'
    ? data.domain_tags.split(',').map((t) => t.trim()).filter(Boolean)
    : []

  if (!title && !authors && !venue && !year) return null

  return (
    <Card className="border-primary/20 bg-card shadow-lg shadow-primary/5">
      <CardContent className="p-5">
        {title && (
          <h2 className="text-lg font-bold tracking-tight text-foreground mb-2 leading-snug">
            {title}
          </h2>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground mb-3">
          {authors && (
            <span className="flex items-center gap-1.5">
              <FiUser className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-xs">{authors}</span>
            </span>
          )}
          {venue && (
            <span className="flex items-center gap-1.5">
              <FiBookOpen className="w-3.5 h-3.5 shrink-0" />
              {venue}
            </span>
          )}
          {year && (
            <span className="flex items-center gap-1.5">
              <FiCalendar className="w-3.5 h-3.5 shrink-0" />
              {year}
            </span>
          )}
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-primary hover:underline"
            >
              <FiExternalLink className="w-3.5 h-3.5 shrink-0" />
              View Paper
            </a>
          )}
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag, i) => (
              <Badge key={i} variant="secondary" className="text-xs font-normal px-2 py-0.5">
                <FiTag className="w-3 h-3 mr-1" />
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function HistoryCard({
  analysis,
  onSelect,
  onDelete,
  onExport,
}: {
  analysis: SavedAnalysis
  onSelect: () => void
  onDelete: (e: React.MouseEvent) => void
  onExport: (e: React.MouseEvent) => void
}) {
  const title = typeof analysis.data?.paper_title === 'string' ? analysis.data.paper_title : 'Untitled Analysis'
  const summary = typeof analysis.data?.ultra_concise_summary === 'string'
    ? getFirstLine(analysis.data.ultra_concise_summary)
    : ''
  const tags = typeof analysis.data?.domain_tags === 'string'
    ? analysis.data.domain_tags.split(',').map((t) => t.trim()).filter(Boolean)
    : []
  const dateStr = analysis.timestamp
    ? new Date(analysis.timestamp).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : ''

  return (
    <Card className="group cursor-pointer transition-all duration-200 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5" onClick={onSelect}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-foreground truncate">{title}</h3>
            {dateStr && (
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <FiClock className="w-3 h-3" />
                {dateStr}
              </p>
            )}
            {summary && (
              <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{summary}</p>
            )}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {tags.slice(0, 3).map((tag, i) => (
                  <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0">
                    {tag}
                  </Badge>
                ))}
                {tags.length > 3 && (
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                    +{tags.length - 3}
                  </Badge>
                )}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={onExport}
              className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              title="Export as Markdown"
            >
              <FiDownload className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
              title="Delete"
            >
              <FiTrash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function SlideOverPanel({
  analysis,
  onClose,
}: {
  analysis: SavedAnalysis
  onClose: () => void
}) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['ultra_concise_summary', 'executive_summary']))

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-background border-l border-border shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Analysis Details</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <FiX className="w-4 h-4" />
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-3">
            <PaperMetadata data={analysis.data} />
            {ANALYSIS_SECTIONS.map((section) => {
              const val = analysis.data?.[section.key as keyof AnalysisResult]
              if (typeof val !== 'string' || !val) return null
              return (
                <AccordionSection
                  key={section.key}
                  sectionKey={section.key}
                  label={section.label}
                  icon={section.icon}
                  content={val}
                  isExpanded={expandedSections.has(section.key)}
                  onToggle={() => toggleSection(section.key)}
                />
              )
            })}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}

function AgentStatusBar({ activeAgentId, isLoading }: { activeAgentId: string | null; isLoading: boolean }) {
  return (
    <div className="border-t border-border p-3">
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full shrink-0 ${isLoading ? 'bg-primary animate-pulse' : 'bg-muted-foreground/40'}`} />
        <span className="text-[11px] text-muted-foreground truncate">
          Research Analysis Coordinator
        </span>
      </div>
      {isLoading && activeAgentId && (
        <p className="text-[10px] text-primary mt-1 ml-4">Processing...</p>
      )}
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function Page() {
  // Navigation
  const [activeScreen, setActiveScreen] = useState<'analysis' | 'history'>('analysis')

  // Analysis state
  const [query, setQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['ultra_concise_summary', 'executive_summary']))
  const [errorMessage, setErrorMessage] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState('')

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // Recent queries
  const [recentQueries, setRecentQueries] = useState<string[]>([])

  // History state
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedHistory, setSelectedHistory] = useState<SavedAnalysis | null>(null)

  // Textarea ref
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Load from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('researchlens_history')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setSavedAnalyses(parsed)
        }
      }
    } catch {
      // ignore
    }
    try {
      const storedQueries = localStorage.getItem('researchlens_recent')
      if (storedQueries) {
        const parsed = JSON.parse(storedQueries)
        if (Array.isArray(parsed)) {
          setRecentQueries(parsed)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  // Save history to localStorage
  const saveToStorage = useCallback((analyses: SavedAnalysis[]) => {
    try {
      localStorage.setItem('researchlens_history', JSON.stringify(analyses))
    } catch {
      // ignore
    }
  }, [])

  // Save recent queries
  const addRecentQuery = useCallback((q: string) => {
    setRecentQueries((prev) => {
      const filtered = prev.filter((item) => item !== q)
      const updated = [q, ...filtered].slice(0, 5)
      try {
        localStorage.setItem('researchlens_recent', JSON.stringify(updated))
      } catch {
        // ignore
      }
      return updated
    })
  }, [])

  // Sample data effect
  useEffect(() => {
    if (showSample) {
      setAnalysisResult(SAMPLE_DATA)
      setQuery('Attention Is All You Need - Transformer architecture paper')
      setExpandedSections(new Set(['ultra_concise_summary', 'executive_summary']))
    } else {
      if (analysisResult === SAMPLE_DATA) {
        setAnalysisResult(null)
        setQuery('')
      }
    }
  }, [showSample])

  // Analyze paper
  const handleAnalyze = async () => {
    if (!query.trim() || isLoading) return
    setIsLoading(true)
    setErrorMessage('')
    setStatusMessage('')
    setActiveAgentId(AGENT_ID)
    setAnalysisResult(null)
    setExpandedSections(new Set(['ultra_concise_summary', 'executive_summary']))

    addRecentQuery(query.trim())

    try {
      const result = await callAIAgent(query.trim(), AGENT_ID)
      if (result.success && result?.response?.result) {
        const data = result.response.result as AnalysisResult
        setAnalysisResult(data)
        setStatusMessage('Analysis complete')
      } else {
        const msg = result?.error || result?.response?.message || 'Analysis failed. Please try again.'
        setErrorMessage(typeof msg === 'string' ? msg : 'Analysis failed. Please try again.')
      }
    } catch (err) {
      setErrorMessage('Network error. Please check your connection and try again.')
    } finally {
      setIsLoading(false)
      setActiveAgentId(null)
    }
  }

  // Save analysis
  const handleSave = () => {
    if (!analysisResult) return
    const newAnalysis: SavedAnalysis = {
      id: generateId(),
      timestamp: new Date().toISOString(),
      query: query,
      data: analysisResult,
    }
    const updated = [newAnalysis, ...savedAnalyses]
    setSavedAnalyses(updated)
    saveToStorage(updated)
    setStatusMessage('Analysis saved')
    setTimeout(() => setStatusMessage(''), 3000)
  }

  // Delete from history
  const handleDelete = (id: string) => {
    const updated = savedAnalyses.filter((a) => a.id !== id)
    setSavedAnalyses(updated)
    saveToStorage(updated)
    if (selectedHistory?.id === id) {
      setSelectedHistory(null)
    }
  }

  // Reset analysis
  const handleNewAnalysis = () => {
    setAnalysisResult(null)
    setQuery('')
    setErrorMessage('')
    setStatusMessage('')
    setShowSample(false)
    if (textareaRef.current) {
      textareaRef.current.focus()
    }
  }

  // Toggle section
  const toggleSection = (key: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }

  // Filtered history
  const filteredHistory = savedAnalyses.filter((a) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    const title = typeof a.data?.paper_title === 'string' ? a.data.paper_title.toLowerCase() : ''
    const tags = typeof a.data?.domain_tags === 'string' ? a.data.domain_tags.toLowerCase() : ''
    const queryText = typeof a.query === 'string' ? a.query.toLowerCase() : ''
    return title.includes(q) || tags.includes(q) || queryText.includes(q)
  })

  // Display data (sample or real)
  const displayData = analysisResult

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex font-sans">
        {/* ─── Sidebar ─────────────────────────────────────────────────── */}
        <aside className="w-56 shrink-0 bg-[hsl(231,18%,12%)] border-r border-[hsl(232,16%,22%)] flex flex-col h-screen sticky top-0">
          {/* Logo */}
          <div className="p-5 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/15 text-primary">
                <FiBookOpen className="w-4.5 h-4.5" />
              </div>
              <span className="text-base font-bold tracking-tight text-foreground">ResearchLens</span>
            </div>
          </div>

          <Separator className="bg-[hsl(232,16%,22%)]" />

          {/* Nav Items */}
          <nav className="flex-1 p-3 space-y-1">
            <button
              onClick={() => setActiveScreen('analysis')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${activeScreen === 'analysis' ? 'bg-primary/15 text-primary shadow-sm' : 'text-muted-foreground hover:bg-[hsl(232,16%,20%)] hover:text-foreground'}`}
            >
              <FiSearch className="w-4 h-4 shrink-0" />
              Analysis
            </button>
            <button
              onClick={() => setActiveScreen('history')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${activeScreen === 'history' ? 'bg-primary/15 text-primary shadow-sm' : 'text-muted-foreground hover:bg-[hsl(232,16%,20%)] hover:text-foreground'}`}
            >
              <FiClock className="w-4 h-4 shrink-0" />
              History
              {savedAnalyses.length > 0 && (
                <Badge variant="secondary" className="ml-auto text-[10px] px-1.5 py-0 h-5">
                  {savedAnalyses.length}
                </Badge>
              )}
            </button>
          </nav>

          {/* Agent Status */}
          <AgentStatusBar activeAgentId={activeAgentId} isLoading={isLoading} />
        </aside>

        {/* ─── Main Content ────────────────────────────────────────────── */}
        <main className="flex-1 min-h-screen overflow-hidden">
          {activeScreen === 'analysis' ? (
            <div className="flex h-screen">
              {/* ─── Left: Input Panel (35%) ──────────────────────────── */}
              <div className="w-[35%] shrink-0 border-r border-border flex flex-col h-screen">
                <div className="p-5 border-b border-border">
                  <div className="flex items-center justify-between">
                    <h1 className="text-base font-semibold tracking-tight text-foreground">Paper Analysis</h1>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Sample Data</span>
                      <Switch checked={showSample} onCheckedChange={setShowSample} />
                    </div>
                  </div>
                </div>

                <ScrollArea className="flex-1">
                  <div className="p-5 space-y-4">
                    {/* Textarea */}
                    <div className="space-y-2">
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Research Query
                      </label>
                      <div className="relative">
                        <textarea
                          ref={textareaRef}
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder="Enter paper title, topic, or URL..."
                          rows={5}
                          className="w-full rounded-xl border border-border bg-card p-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 resize-none transition-all"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                              handleAnalyze()
                            }
                          }}
                        />
                        <span className="absolute bottom-2 right-3 text-[10px] text-muted-foreground">
                          {query.length} chars
                        </span>
                      </div>
                    </div>

                    {/* CTA Button */}
                    <Button
                      onClick={handleAnalyze}
                      disabled={!query.trim() || isLoading}
                      className="w-full h-11 rounded-xl text-sm font-medium shadow-lg shadow-primary/20"
                    >
                      {isLoading ? (
                        <>
                          <FiRefreshCw className="w-4 h-4 animate-spin mr-2" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <FiSearch className="w-4 h-4 mr-2" />
                          Analyze Paper
                        </>
                      )}
                    </Button>

                    <p className="text-[11px] text-muted-foreground text-center">
                      Press Ctrl+Enter to analyze
                    </p>

                    {/* Error Message */}
                    {errorMessage && (
                      <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20">
                        <FiAlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                        <p className="text-xs text-destructive">{errorMessage}</p>
                      </div>
                    )}

                    {/* Status Message */}
                    {statusMessage && (
                      <div className="flex items-center gap-2 p-3 rounded-xl bg-green-500/10 border border-green-500/20">
                        <FiCheck className="w-4 h-4 text-green-400 shrink-0" />
                        <p className="text-xs text-green-400">{statusMessage}</p>
                      </div>
                    )}

                    {/* Recent Queries */}
                    {recentQueries.length > 0 && (
                      <div className="space-y-2">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          Recent Queries
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {recentQueries.map((rq, i) => (
                            <button
                              key={i}
                              onClick={() => setQuery(rq)}
                              className="px-2.5 py-1 rounded-lg bg-muted/50 border border-border text-xs text-muted-foreground hover:text-foreground hover:bg-muted hover:border-primary/30 transition-all truncate max-w-[200px]"
                              title={rq}
                            >
                              {rq}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Instructions when no result */}
                    {!displayData && !isLoading && (
                      <Card className="border-dashed border-muted">
                        <CardContent className="p-4 text-center">
                          <FiFileText className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                          <p className="text-xs text-muted-foreground">
                            Enter a paper title, research topic, or arXiv URL to receive a structured AI analysis with summaries, technical breakdowns, and critical insights.
                          </p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </ScrollArea>
              </div>

              {/* ─── Right: Output Panel (65%) ─────────────────────────── */}
              <div className="flex-1 flex flex-col h-screen">
                {/* Toolbar */}
                {displayData && (
                  <div className="p-3 px-5 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={handleNewAnalysis} className="text-xs h-8">
                        <FiRefreshCw className="w-3.5 h-3.5 mr-1.5" />
                        New Analysis
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={handleSave} className="text-xs h-8">
                        <FiSave className="w-3.5 h-3.5 mr-1.5" />
                        Save
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => displayData && exportAsMarkdown(displayData)}
                        className="text-xs h-8"
                      >
                        <FiDownload className="w-3.5 h-3.5 mr-1.5" />
                        Export MD
                      </Button>
                    </div>
                  </div>
                )}

                {/* Content */}
                <ScrollArea className="flex-1">
                  {isLoading ? (
                    <SkeletonLoader />
                  ) : displayData ? (
                    <div className="p-5 space-y-3">
                      {/* Paper Metadata */}
                      <PaperMetadata data={displayData} />

                      {/* Analysis Sections */}
                      {ANALYSIS_SECTIONS.map((section) => {
                        const val = displayData[section.key as keyof AnalysisResult]
                        if (typeof val !== 'string' || !val) return null
                        return (
                          <AccordionSection
                            key={section.key}
                            sectionKey={section.key}
                            label={section.label}
                            icon={section.icon}
                            content={val}
                            isExpanded={expandedSections.has(section.key)}
                            onToggle={() => toggleSection(section.key)}
                          />
                        )
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full min-h-[400px] p-8">
                      <div className="w-16 h-16 rounded-2xl bg-muted/30 flex items-center justify-center mb-4">
                        <FiLayers className="w-7 h-7 text-muted-foreground/30" />
                      </div>
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">No Analysis Yet</h3>
                      <p className="text-xs text-muted-foreground/60 text-center max-w-xs">
                        Enter a paper reference in the input panel and click Analyze to get a comprehensive AI-powered breakdown.
                      </p>
                    </div>
                  )}
                </ScrollArea>
              </div>
            </div>
          ) : (
            /* ─── History Screen ──────────────────────────────────────── */
            <div className="flex flex-col h-screen">
              <div className="p-5 border-b border-border">
                <div className="flex items-center justify-between mb-4">
                  <h1 className="text-base font-semibold tracking-tight text-foreground">Analysis History</h1>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Sample Data</span>
                    <Switch checked={showSample} onCheckedChange={setShowSample} />
                  </div>
                </div>
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by title, topic, or tags..."
                    className="pl-9 h-10 rounded-xl bg-card"
                  />
                </div>
              </div>

              <ScrollArea className="flex-1">
                <div className="p-5">
                  {filteredHistory.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16">
                      <div className="w-14 h-14 rounded-2xl bg-muted/30 flex items-center justify-center mb-4">
                        <FiClock className="w-6 h-6 text-muted-foreground/30" />
                      </div>
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">
                        {savedAnalyses.length === 0 ? 'No Saved Analyses' : 'No Results Found'}
                      </h3>
                      <p className="text-xs text-muted-foreground/60 text-center max-w-xs">
                        {savedAnalyses.length === 0
                          ? 'Analyze a paper and click Save to build your research library.'
                          : 'Try adjusting your search terms.'}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {filteredHistory.map((analysis) => (
                        <HistoryCard
                          key={analysis.id}
                          analysis={analysis}
                          onSelect={() => setSelectedHistory(analysis)}
                          onDelete={(e) => {
                            e.stopPropagation()
                            handleDelete(analysis.id)
                          }}
                          onExport={(e) => {
                            e.stopPropagation()
                            exportAsMarkdown(analysis.data)
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          )}
        </main>

        {/* ─── Slide-Over Panel ───────────────────────────────────────── */}
        {selectedHistory && (
          <SlideOverPanel
            analysis={selectedHistory}
            onClose={() => setSelectedHistory(null)}
          />
        )}
      </div>
    </ErrorBoundary>
  )
}
