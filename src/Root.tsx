import "./index.css";
import { Composition } from "remotion";
import { HelloWorld, myCompSchema } from "./HelloWorld";
import { Logo, myCompSchema2 } from "./HelloWorld/Logo";
import { KubernetesHpaScaling } from "./compositions/KubernetesHpaScaling";
import { GcpNetworkLoadBalancer } from "./compositions/GcpNetworkLoadBalancer";
import { NlbCoreConcept } from "./compositions/NlbCoreConcept";
import { NlbLayer4Routing } from "./compositions/NlbLayer4Routing";
import { NlbSslHandling } from "./compositions/NlbSslHandling";
import { NlbFailoverFlow } from "./compositions/NlbFailoverFlow";
import { NlbAlgorithms } from "./compositions/NlbAlgorithms";
import { GslbGeographicDistribution } from "./compositions/GslbGeographicDistribution";
import { AIBrandingQuestion } from "./compositions/AIBrandingQuestion";
import { AIComparisonTable, AI_COMPARISON_TOTAL_FRAMES } from "./compositions/AIComparisonTable";
import { AIRoutingMap, AI_ROUTING_MAP_TOTAL_FRAMES } from "./compositions/AIRoutingMap";
import { ClaudeContextWindow, CLAUDE_CONTEXT_TOTAL_FRAMES } from "./compositions/ClaudeContextWindow";
import { ChatGPTContextWindow, CHATGPT_CONTEXT_TOTAL_FRAMES } from "./compositions/ChatGPTContextWindow";
import { GeminiContextWindow, GEMINI_CONTEXT_TOTAL_FRAMES } from "./compositions/GeminiContextWindow";
import { ProseQualityShowdown, PROSE_QUALITY_TOTAL_FRAMES } from "./compositions/ProseQualityShowdown";
import { ChapterContextWindow, CHAPTER_CONTEXT_WINDOW_TOTAL_FRAMES } from "./compositions/ChapterContextWindow";
import { LongContextDockChoice, LONG_CONTEXT_DOCK_TOTAL_FRAMES } from "./compositions/LongContextDockChoice";
import { ChapterWritingQuality, CHAPTER_WRITING_QUALITY_TOTAL_FRAMES } from "./compositions/ChapterWritingQuality";
import { ChapterWritingTest, CHAPTER_WRITING_TEST_TOTAL_FRAMES } from "./compositions/ChapterWritingTest";
import { WritingTestPrompt, WRITING_TEST_PROMPT_TOTAL_FRAMES } from "./compositions/WritingTestPrompt";
import { CodingTestPrompt, CODING_TEST_PROMPT_TOTAL_FRAMES } from "./compositions/CodingTestPrompt";
import { ChatGPTIntegrationsHub, CHATGPT_INTEGRATIONS_TOTAL_FRAMES } from "./compositions/ChatGPTIntegrationsHub";
import { ChapterEcosystem, CHAPTER_ECOSYSTEM_TOTAL_FRAMES } from "./compositions/ChapterEcosystem";
import { GeminiGoogleHub, GEMINI_GOOGLE_HUB_TOTAL_FRAMES } from "./compositions/GeminiGoogleHub";
import { ClaudeIntegrationsLimited, CLAUDE_INTEGRATIONS_LIMITED_TOTAL_FRAMES } from "./compositions/ClaudeIntegrationsLimited";
import { ChapterReliabilityHonesty, CHAPTER_RELIABILITY_HONESTY_TOTAL_FRAMES } from "./compositions/ChapterReliabilityHonesty";
import { ChapterAttentionSpan, CHAPTER_ATTENTION_SPAN_TOTAL_FRAMES } from "./compositions/ChapterAttentionSpan";
import { WritingPromptHighlight, WRITING_PROMPT_HIGHLIGHT_TOTAL_FRAMES } from "./compositions/WritingPromptHighlight";
import { AttentionSpanTestIntro, ATTENTION_SPAN_TEST_INTRO_TOTAL_FRAMES } from "./compositions/AttentionSpanTestIntro";
import { ComparisonThumbnail, COMPARISON_THUMBNAIL_TOTAL_FRAMES } from "./compositions/ComparisonThumbnail";
import { ComparisonThumbnailVs, COMPARISON_THUMBNAIL_VS_TOTAL_FRAMES } from "./compositions/ComparisonThumbnailVs";
import { ComparisonThumbnailMinimal, COMPARISON_THUMBNAIL_MINIMAL_TOTAL_FRAMES } from "./compositions/ComparisonThumbnailMinimal";
import { ComparisonThumbnailDomino, COMPARISON_THUMBNAIL_DOMINO_TOTAL_FRAMES } from "./compositions/ComparisonThumbnailDomino";
import { ComparisonThumbnailArc, COMPARISON_THUMBNAIL_ARC_TOTAL_FRAMES } from "./compositions/ComparisonThumbnailArc";
import { NlbAirportAnalogy, NLB_AIRPORT_ANALOGY_TOTAL_FRAMES } from "./compositions/NlbAirportAnalogy";
import { NlbVsAlbMallAnalogy, NLB_VS_ALB_MALL_TOTAL_FRAMES } from "./compositions/NlbVsAlbMallAnalogy";
import { OsiAlbNlbStory, OSI_ALB_NLB_STORY_TOTAL_FRAMES } from "./compositions/OsiAlbNlbStory";
import { CloudDnsIntro, CLOUD_DNS_INTRO_TOTAL_FRAMES } from "./compositions/CloudDnsIntro";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        // You can take the "id" to render a video:
        // npx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        schema={myCompSchema}
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
          logoColor1: "#91EAE4",
          logoColor2: "#86A8E7",
        }}
      />

      {/* Mount any React component to make it show up in the sidebar and work on it individually! */}
      <Composition
        id="OnlyLogo"
        component={Logo}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        schema={myCompSchema2}
        defaultProps={{
          logoColor1: "#91dAE2" as const,
          logoColor2: "#86A8E7" as const,
        }}
      />

      {/* 6 nodes × 25 frames stagger + 90 frames hold = 240 frames (8s at 30fps) */}
      <Composition
        id="KubernetesHpaScaling"
        component={KubernetesHpaScaling}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 6 nodes × 25 frames stagger + 90 frames hold = 240 frames (8s at 30fps) */}
      <Composition
        id="GcpNetworkLoadBalancer"
        component={GcpNetworkLoadBalancer}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* VMware NLB Article — 6 separate flows */}
      <Composition
        id="NlbCoreConcept"
        component={NlbCoreConcept}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NlbLayer4Routing"
        component={NlbLayer4Routing}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NlbSslHandling"
        component={NlbSslHandling}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NlbFailoverFlow"
        component={NlbFailoverFlow}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="NlbAlgorithms"
        component={NlbAlgorithms}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="GslbGeographicDistribution"
        component={GslbGeographicDistribution}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Claude Course — Module 1 */}
      {/* 4 logos stagger in → Q1 fades → Q2 fades → logos desaturate with "?" */}
      <Composition
        id="AIBrandingQuestion"
        component={AIBrandingQuestion}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Claude Course — Module 1 — Comparison Table */}
      {/* Title → table card → header logos → 5 rows reveal one by one */}
      <Composition
        id="AIComparisonTable"
        component={AIComparisonTable}
        durationInFrames={AI_COMPARISON_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Claude Course — Module 1 — Routing Map */}
      {/* User → milestone nodes → AI tool logos via animated bezier routes */}
      <Composition
        id="AIRoutingMap"
        component={AIRoutingMap}
        durationInFrames={AI_ROUTING_MAP_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Claude Course — Context Window */}
      {/* Claude → 200K tokens → 150K words → 3 use-case branches */}
      <Composition
        id="ClaudeContextWindow"
        component={ClaudeContextWindow}
        durationInFrames={CLAUDE_CONTEXT_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* ChatGPT — Context Window */}
      {/* ChatGPT → 128K tokens → 96K words → 3 use-case branches */}
      <Composition
        id="ChatGPTContextWindow"
        component={ChatGPTContextWindow}
        durationInFrames={CHATGPT_CONTEXT_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Gemini — Context Window */}
      {/* Gemini → 1M tokens → 750K words → 3 coherence-caveat branches */}
      <Composition
        id="GeminiContextWindow"
        component={GeminiContextWindow}
        durationInFrames={GEMINI_CONTEXT_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Prose Quality Showdown — Claude vs Gemini vs ChatGPT */}
      {/* 3 columns with logo, verdict, merits, and editing-required gauge */}
      <Composition
        id="ProseQualityShowdown"
        component={ProseQualityShowdown}
        durationInFrames={PROSE_QUALITY_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Chapter slide — Context Window */}
      {/* Movie-style chapter card with title, rule, subtitle, and 3 logos */}
      <Composition
        id="ChapterContextWindow"
        component={ChapterContextWindow}
        durationInFrames={CHAPTER_CONTEXT_WINDOW_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Long-context verdict — macOS dock with Claude magnified + arrow */}
      {/* Three icons in a dock, Claude pops out, hand-drawn poppy arrow */}
      <Composition
        id="LongContextDockChoice"
        component={LongContextDockChoice}
        durationInFrames={LONG_CONTEXT_DOCK_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Chapter slide — Writing Quality */}
      {/* Movie-style chapter card with title, rule, subtitle, and 3 logos */}
      <Composition
        id="ChapterWritingQuality"
        component={ChapterWritingQuality}
        durationInFrames={CHAPTER_WRITING_QUALITY_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Chapter slide — Writing Test */}
      {/* Chapter card with quick brand-colored arrows pointing at each logo */}
      <Composition
        id="ChapterWritingTest"
        component={ChapterWritingTest}
        durationInFrames={CHAPTER_WRITING_TEST_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Writing Test Prompt — quote-card slide */}
      {/* Big serif quote mark + italic prompt + rule + attribution */}
      <Composition
        id="WritingTestPrompt"
        component={WritingTestPrompt}
        durationInFrames={WRITING_TEST_PROMPT_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Coding Test Prompt — quote-card slide */}
      {/* Big serif quote mark + italic coding prompt + rule + attribution */}
      <Composition
        id="CodingTestPrompt"
        component={CodingTestPrompt}
        durationInFrames={CODING_TEST_PROMPT_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* ChatGPT Integrations Hub — VERTICAL 1080×1920 */}
      {/* Spider-web flow: 5 top integrations + ChatGPT center + 5 bottom */}
      <Composition
        id="ChatGPTIntegrationsHub"
        component={ChatGPTIntegrationsHub}
        durationInFrames={CHATGPT_INTEGRATIONS_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* Chapter slide — Ecosystem & Third-Party Integration */}
      {/* Two-line title at 96px, center-out rule, 3 logo row */}
      <Composition
        id="ChapterEcosystem"
        component={ChapterEcosystem}
        durationInFrames={CHAPTER_ECOSYSTEM_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Gemini × Google Workspace — VERTICAL 1080×1920 fidget-spinner */}
      {/* Gemini at center, 8 Google product icons orbiting in a slow ring */}
      <Composition
        id="GeminiGoogleHub"
        component={GeminiGoogleHub}
        durationInFrames={GEMINI_GOOGLE_HUB_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* Claude Integrations Limited — VERTICAL 1080×1920 (3-beat blueprint) */}
      {/* Sparse → blueprint draft → illuminated API line with data packets */}
      <Composition
        id="ClaudeIntegrationsLimited"
        component={ClaudeIntegrationsLimited}
        durationInFrames={CLAUDE_INTEGRATIONS_LIMITED_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* Chapter slide — Reliability & Honesty */}
      {/* Default 124px 2-word title, center-out rule, 3 logo row */}
      <Composition
        id="ChapterReliabilityHonesty"
        component={ChapterReliabilityHonesty}
        durationInFrames={CHAPTER_RELIABILITY_HONESTY_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Chapter slide — Attention Span */}
      {/* Default 124px 2-word title, snappy + silent */}
      <Composition
        id="ChapterAttentionSpan"
        component={ChapterAttentionSpan}
        durationInFrames={CHAPTER_ATTENTION_SPAN_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Writing prompt highlight — fast marker oval drawn around the prompt */}
      {/* Hand-drawn red ellipse circles the highlighted text — intro accent */}
      <Composition
        id="WritingPromptHighlight"
        component={WritingPromptHighlight}
        durationInFrames={WRITING_PROMPT_HIGHLIGHT_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Attention Span Test intro — left-half memory test machine */}
      {/* Test tube fills with falling tokens; right half empty for host */}
      <Composition
        id="AttentionSpanTestIntro"
        component={AttentionSpanTestIntro}
        durationInFrames={ATTENTION_SPAN_TEST_INTRO_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* YouTube thumbnail — Claude vs Gemini vs ChatGPT */}
      {/* Static still: host photo + right-side dark gradient + headline + 3 logos */}
      <Composition
        id="ComparisonThumbnail"
        component={ComparisonThumbnail}
        durationInFrames={COMPARISON_THUMBNAIL_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* YouTube thumbnail (variant) — VS battle layout, red accent */}
      {/* "I picked one." headline + 3 logos with VS separators */}
      <Composition
        id="ComparisonThumbnailVs"
        component={ComparisonThumbnailVs}
        durationInFrames={COMPARISON_THUMBNAIL_VS_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* YouTube thumbnail (minimal) — pure logos, no text */}
      {/* 3 oversized logo discs on the right; comparison implied by layout */}
      <Composition
        id="ComparisonThumbnailMinimal"
        component={ComparisonThumbnailMinimal}
        durationInFrames={COMPARISON_THUMBNAIL_MINIMAL_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* YouTube thumbnail (domino) — vertical stack of squircle AI blocks */}
      {/* No text, no tier letters — just elegant app-icon style squircles */}
      <Composition
        id="ComparisonThumbnailDomino"
        component={ComparisonThumbnailDomino}
        durationInFrames={COMPARISON_THUMBNAIL_DOMINO_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* YouTube thumbnail (arc) — parabolic arc of AI icons above host */}
      {/* 5 squircle icons curving across the top, tilted along the arc */}
      <Composition
        id="ComparisonThumbnailArc"
        component={ComparisonThumbnailArc}
        durationInFrames={COMPARISON_THUMBNAIL_ARC_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* NLB Airport Analogy — Passthrough (Direct Flight) vs Proxy (Connecting Flight via Hub) */}
      {/* Two sequential scenes on a faint world-map grid: planes fly between airports */}
      <Composition
        id="NlbAirportAnalogy"
        component={NlbAirportAnalogy}
        durationInFrames={NLB_AIRPORT_ANALOGY_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* NLB vs ALB — Shopping Mall analogy (Parking Attendant vs Info Desk) */}
      <Composition
        id="NlbVsAlbMallAnalogy"
        component={NlbVsAlbMallAnalogy}
        durationInFrames={NLB_VS_ALB_MALL_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* OSI 7-Layer → ALB (L7 routing) → NLB fails on routes → NLB fix (IP:Port) */}
      {/* 4-scene storytelling: stack reveal, ALB success, NLB failure, NLB solution */}
      <Composition
        id="OsiAlbNlbStory"
        component={OsiAlbNlbStory}
        durationInFrames={OSI_ALB_NLB_STORY_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Google Cloud DNS Intro — What, Why, Features, Pricing */}
      {/* 5-scene storytelling: problem → DNS phone book → why Cloud DNS → features → pricing */}
      <Composition
        id="CloudDnsIntro"
        component={CloudDnsIntro}
        durationInFrames={CLOUD_DNS_INTRO_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
