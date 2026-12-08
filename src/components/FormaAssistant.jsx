import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Send, Trash2, X } from 'lucide-react';
import { STUDIO_SOCIAL_CONFIG, WALKTHROUGH_SCENES } from '../data/residenceData';
import { FlowerAILogo, InstagramIcon, WhatsAppIcon } from './ReviewsAndSocial';

const QUICK_PROMPTS = [
  'Estimate budget for 3,500 sq ft residence',
  'Show me The Kitchen & staircase',
  'What materials define FORMA?',
  'Book consultation via WhatsApp',
];

function buildWhatsAppUrl(customText) {
  const text = encodeURIComponent(customText || STUDIO_SOCIAL_CONFIG.whatsappDefaultMessage);
  return `https://wa.me/${STUDIO_SOCIAL_CONFIG.whatsappNumber}?text=${text}`;
}

function generateAssistantReply(rawInput) {
  const q = rawInput.toLowerCase().trim();

  // Check for specific room tour jumps
  const roomMatches = [
    { keys: ['entry', 'entrance', 'portal', 'hero'], idx: 0 },
    { keys: ['living', 'lounge', 'sofa'], idx: 1 },
    { keys: ['dining', 'table', 'dinner'], idx: 2 },
    { keys: ['kitchen', 'stair', 'island', 'cook'], idx: 3 },
    { keys: ['primary', 'suite', 'master', 'bedroom'], idx: 4 },
    { keys: ['garden', 'courtyard', 'green', 'patio'], idx: 5 },
    { keys: ['bath', 'tub', 'shower', 'vanity', 'bathroom'], idx: 6 },
    { keys: ['view', 'ocean', 'grand', 'pavilion'], idx: 7 },
  ];

  for (const m of roomMatches) {
    if (m.keys.some((k) => q.includes(k))) {
      const scene = WALKTHROUGH_SCENES[m.idx];
      return {
        text: `${scene.eyebrow} — ${scene.titleLines.join(' ')} (${scene.specs.area}).\nZone: ${scene.specs.zone}.\nMaterials: ${scene.specs.materials}. Would you like me to glide the walkthrough directly to this space?`,
        action: {
          type: 'scene',
          sceneIndex: m.idx,
          label: `JUMP TO ${scene.eyebrow}`,
        },
      };
    }
  }

  // Check for budget / sq ft / cost estimation
  if (
    q.includes('budget') ||
    q.includes('cost') ||
    q.includes('price') ||
    q.includes('estimate') ||
    q.includes('sq') ||
    q.includes('sqft') ||
    q.includes('kitna') ||
    q.includes('rate')
  ) {
    const numMatch = q.replace(/,/g, '').match(/(\d{3,5})/);
    const sqft = numMatch ? Math.max(800, Math.min(25000, parseInt(numMatch[1], 10))) : 3500;
    const minK = Math.round((sqft * 185) / 1000);
    const maxK = Math.round((sqft * 310) / 1000);
    return {
      text: `For a ${sqft.toLocaleString()} sq ft residential interior architecture & turnkey furnishing commission, typical FORMA investment ranges between $${minK}K – $${maxK}K depending on cast-in-place stone, custom rift oak millwork, and imported lighting schedules.\n\nTimeline: 16–24 weeks from schematic freeze to white-glove handover.`,
      action: {
        type: 'whatsapp',
        label: 'DISCUSS ESTIMATE ON WHATSAPP',
        message: `Hi FORMA Studio, I would like a tailored interior estimate for a ~${sqft.toLocaleString()} sq ft residence.`,
      },
    };
  }

  // Material palette & philosophy
  if (
    q.includes('material') ||
    q.includes('palette') ||
    q.includes('concrete') ||
    q.includes('wood') ||
    q.includes('stone') ||
    q.includes('style') ||
    q.includes('design')
  ) {
    return {
      text: `FORMA's signature palette pairs raw structural integrity with tactile warmth:\n• Board-formed architectural concrete & honed travertine\n• Rift-sawn white oak millwork & floating headboards\n• Thermally broken blackened steel framing\n• 2700K recessed cove lighting & unbleached Belgian linen.`,
      action: {
        type: 'section',
        sectionId: 'studio',
        label: 'EXPLORE STUDIO SCHEDULE',
      },
    };
  }

  // Reviews
  if (q.includes('review') || q.includes('rating') || q.includes('google') || q.includes('client')) {
    return {
      text: `FORMA holds a ${STUDIO_SOCIAL_CONFIG.googleRating} ★ rating across ${STUDIO_SOCIAL_CONFIG.googleReviewCount} verified Google Reviews for coastal residences, penthouses, and bespoke suites.`,
      action: {
        type: 'section',
        sectionId: 'reviews',
        label: 'READ GOOGLE REVIEWS',
      },
    };
  }

  // Contact / WhatsApp / Consultation
  if (
    q.includes('whatsapp') ||
    q.includes('book') ||
    q.includes('consult') ||
    q.includes('contact') ||
    q.includes('call') ||
    q.includes('meet') ||
    q.includes('instagram')
  ) {
    return {
      text: `You can connect instantly with our senior architectural desk on WhatsApp (${STUDIO_SOCIAL_CONFIG.whatsappDisplay}), browse recent site reels on Instagram (${STUDIO_SOCIAL_CONFIG.instagramHandle}), or submit your brief below.`,
      action: {
        type: 'whatsapp',
        label: 'OPEN WHATSAPP CHAT',
      },
    };
  }

  // Default welcoming studio guidance
  return {
    text: `Welcome to FORMA Architectural Concierge. I can help you:\n• Jump directly to any of the 8 rooms (Living, Dining, Kitchen, Primary Suite, Garden, Bath, Grand View)\n• Estimate timelines & budgets by square footage\n• Explore our concrete, oak & stone material specs\n• Start a direct WhatsApp consultation.`,
    action: {
      type: 'section',
      sectionId: 'contact',
      label: 'COMMISSION A RESIDENCE',
    },
  };
}

const INITIAL_MESSAGES = [
  {
    id: 'msg-welcome',
    role: 'assistant',
    text: 'Welcome to FORMA. Ask me about any room in this walkthrough, material specifications, sq-ft budget estimates, or schedule a private WhatsApp consultation.',
    action: null,
  },
];

export default function FormaAssistant({ onSelectScene, onNavigateSection }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [isThinking, setIsThinking] = useState(false);
  const scrollEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && scrollEndRef.current) {
      scrollEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isThinking]);

  const sendMessage = (textToSend) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isThinking) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    window.setTimeout(() => {
      const reply = generateAssistantReply(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: reply.text,
          action: reply.action,
        },
      ]);
      setIsThinking(false);
    }, 320);
  };

  const handleActionClick = (action) => {
    if (!action) return;
    if (action.type === 'scene') {
      onSelectScene(action.sceneIndex);
    } else if (action.type === 'section') {
      onNavigateSection(action.sectionId);
    } else if (action.type === 'whatsapp') {
      window.open(buildWhatsAppUrl(action.message), '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="forma-dock-root">
      {isOpen && (
        <aside className="ai-drawer" role="dialog" aria-label="FORMA AI Design Concierge">
          <div className="ai-drawer__header">
            <div>
              <div className="ai-drawer__title">
                <FlowerAILogo size={18} /> FORMA AI · CONCIERGE
              </div>
              <div className="ai-drawer__status">
                <span className="ai-status-dot" /> ARCHITECTURAL ASSISTANT
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                className="ai-icon-btn"
                onClick={() => setMessages(INITIAL_MESSAGES)}
                title="Reset conversation"
                aria-label="Reset conversation"
              >
                <Trash2 size={13} />
              </button>
              <button
                type="button"
                className="ai-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Close assistant"
                aria-label="Close assistant"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="ai-drawer__messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`ai-msg ${msg.role === 'user' ? 'ai-msg--user' : 'ai-msg--bot'}`}
              >
                {msg.role === 'assistant' && (
                  <span className="ai-msg__avatar" aria-hidden="true">
                    <FlowerAILogo size={16} />
                  </span>
                )}
                <div className="ai-msg__bubble">
                  {msg.text.split('\n').map((line, i, arr) => (
                    <React.Fragment key={i}>
                      {line}
                      {i < arr.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                  {msg.action && (
                    <button
                      type="button"
                      className="ai-msg__action"
                      onClick={() => handleActionClick(msg.action)}
                    >
                      {msg.action.label} <ArrowUpRight size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {isThinking && (
              <div className="ai-msg ai-msg--bot">
                <div className="ai-msg__bubble ai-msg__thinking">ANALYZING BRIEF...</div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          <div className="ai-drawer__chips">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="ai-chip"
                onClick={() => sendMessage(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            className="ai-drawer__input-row"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              type="text"
              className="ai-input"
              placeholder="Ask about rooms, budget, materials..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="ai-send-btn" aria-label="Send message">
              <Send size={14} />
            </button>
          </form>
        </aside>
      )}

      <div className="forma-floating-dock" aria-label="Studio quick actions">
        <a
          href={STUDIO_SOCIAL_CONFIG.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="dock-btn dock-btn--circle"
          title={`Instagram ${STUDIO_SOCIAL_CONFIG.instagramHandle}`}
          aria-label="Open Instagram"
        >
          <InstagramIcon size={19} />
        </a>

        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="dock-btn dock-btn--circle"
          title="Chat on WhatsApp"
          aria-label="Chat on WhatsApp"
        >
          <WhatsAppIcon size={19} />
        </a>

        <button
          type="button"
          className={`dock-btn dock-btn--ai ${isOpen ? 'dock-btn--active' : ''}`}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label="Toggle FORMA AI Assistant"
        >
          <FlowerAILogo size={19} />
          <span>FORMA AI</span>
        </button>
      </div>
    </div>
  );
}
