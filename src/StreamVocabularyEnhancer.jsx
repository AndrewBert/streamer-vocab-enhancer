import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Star, MessageSquare, Volume2, ArrowRight, Users, Sparkles, RefreshCw, Save, X } from 'lucide-react';

// Animation manager outside of React
class ScrollManager {
  constructor() {
    this.animations = new Map();
  }

  startAnimation(id, element, speed) {
    if (this.animations.has(id)) {
      this.stopAnimation(id);
    }

    let position = 0;
    let lastTime = Date.now();
    
    const animate = () => {
      const now = Date.now();
      const deltaTime = now - lastTime;
      lastTime = now;
      
      position += (speed * deltaTime / 1000);
      
      if (element) {
        const scrollHeight = element.scrollHeight / 2;
        if (position >= scrollHeight) {
          position -= scrollHeight;
        }
        element.style.transform = `translateY(-${position}px)`;
      }
      
      const animationId = requestAnimationFrame(animate);
      this.animations.set(id, { animationId, element });
    };
    
    animate();
  }

  stopAnimation(id) {
    const animation = this.animations.get(id);
    if (animation) {
      cancelAnimationFrame(animation.animationId);
      this.animations.delete(id);
    }
  }

  updateSpeed(id, speed) {
    const animation = this.animations.get(id);
    if (animation) {
      this.startAnimation(id, animation.element, speed);
    }
  }
}

const scrollManager = new ScrollManager();

const StreamVocabularyEnhancer = () => {
  const [textSize, setTextSize] = useState('medium');
  const [scrollSpeed, setScrollSpeed] = useState(30);
  const [favorites, setFavorites] = useState([]);
  const [contentMode, setContentMode] = useState('mixed'); // 'words', 'phrases', 'mixed'
  const [enabledContent, setEnabledContent] = useState({
    words: true,
    phrases: true,
    sounds: true,
    transitions: true,
    engagement: true
  });
  const [showVibeCreator, setShowVibeCreator] = useState(false);
  const [currentVibe, setCurrentVibe] = useState('default');
  const [customVibes, setCustomVibes] = useState({});
  const containerRefs = useRef({});
  
  const vocabularyData = {
    victory: {
      icon: '🏆',
      common: 'good/great',
      color: 'bg-green-900',
      words: [
        'exhilarating', 'phenomenal', 'legendary', 'masterful', 'pristine', 'immaculate', 'clutch', 'godlike',
        'spectacular', 'flawless', 'sublime', 'epic', 'unmatched', 'supreme', 'magnificent', 'triumphant'
      ],
      phrases: [
        "Let's get it!", "We take those!", "EZ Clap", "Built different", "On a heater right now",
        "Absolutely cracked out of my mind", "That's what I'm talking about!", "We're cooking now"
      ],
      sounds: [
        "LET'S GOOOOO", "YESSIR", "BOOM", "GG EZ", "*chef's kiss*", "SHEEEESH"
      ],
      transitions: [
        "Speaking of wins...", "On that positive note...", "While we're winning..."
      ],
      engagement: [
        "Drop a W in chat!", "Let's see those hype emotes!", "Chat, we did it!"
      ]
    },
    defeat: {
      icon: '💀',
      common: 'bad/terrible',
      color: 'bg-red-900',
      words: [
        'devastating', 'brutal', 'heartbreaking', 'crushing', 'tragic', 'catastrophic', 'disastrous', 'demoralizing',
        'soul-crushing', 'abysmal', 'harrowing', 'pitiful', 'wretched', 'miserable', 'agonizing', 'humiliating'
      ],
      phrases: [
        "It is what it is", "We'll get 'em next time", "That's a learning experience", 
        "Back to the drawing board", "Shake it off", "We go again", "Not like this"
      ],
      sounds: [
        "*sad trombone*", "*windows shutdown*", "F in chat", "*pain*", "oof", "bruh moment"
      ],
      transitions: [
        "Moving on from that...", "Let's forget that happened...", "Anyway..."
      ],
      engagement: [
        "F's in the chat", "Chat, hold me", "Someone clip that for the lowlight reel"
      ]
    },
    surprise: {
      icon: '😱',
      common: 'wow/whoa',
      color: 'bg-purple-900',
      words: [
        'mind-blowing', 'unreal', 'jaw-dropping', 'astonishing', 'staggering', 'bewildering', 'shocking', 'unbelievable',
        'stupefying', 'flabbergasting', 'astounding', 'dumbfounding', 'breathtaking', 'incredible', 'outrageous', 'surreal'
      ],
      phrases: [
        "Did that just happen?", "No shot!", "You can't script this", "Plot twist!", 
        "I can't even right now", "What in the world?", "Are you seeing this?"
      ],
      sounds: [
        "*mind blown*", "YOOOOO", "WAIT WHAT", "*record scratch*", "HUH?!"
      ],
      transitions: [
        "Okay but seriously...", "I need a moment...", "Let me process this..."
      ],
      engagement: [
        "Chat, did you see that?!", "Clip it! CLIP IT!", "Anyone else's mind blown?"
      ]
    },
    funny: {
      icon: '😂',
      common: 'funny/lol',
      color: 'bg-yellow-900',
      words: [
        'hilarious', 'absurd', 'comedic gold', 'hysterical', 'ridiculous', 'ludicrous', 'comical', 'priceless',
        'side-splitting', 'uproarious', 'farcical', 'zany', 'wacky', 'bonkers', 'goofy', 'entertaining'
      ],
      phrases: [
        "I'm actually dying", "You can't make this up", "Comedy writes itself", 
        "I'm weak", "Stop, I can't breathe", "This is peak content"
      ],
      sounds: [
        "*wheeze*", "KEKW", "*nervous laughter*", "HA!", "*snort laugh*"
      ],
      transitions: [
        "On a lighter note...", "Speaking of funny...", "That reminds me..."
      ],
      engagement: [
        "Chat's got jokes today", "Spam KEKW", "You guys are killing me"
      ]
    },
    intense: {
      icon: '🔥',
      common: 'crazy/intense',
      color: 'bg-orange-900',
      words: [
        'chaotic', 'insane', 'bonkers', 'frantic', 'hectic', 'wild', 'mayhem', 'pandemonium',
        'bedlam', 'frenetic', 'turbulent', 'explosive', 'berserk', 'unhinged', 'manic', 'ballistic'
      ],
      phrases: [
        "It's getting spicy", "Things are heating up", "This is pure chaos", 
        "My heart can't take this", "Edge of my seat right now", "Maximum overdrive"
      ],
      sounds: [
        "*heavy breathing*", "AHHHHH", "*sweating*", "OH NO NO NO"
      ],
      transitions: [
        "Things are escalating...", "It's about to get real...", "Buckle up because..."
      ],
      engagement: [
        "Chat, I'm stressed", "Spam monkaS", "Everyone stay calm!"
      ]
    },
    skill: {
      icon: '⭐',
      common: 'skilled/pro',
      color: 'bg-blue-900',
      words: [
        'cracked', 'goated', 'exceptional', 'prodigious', 'elite', 'unparalleled', 'formidable', 'dominant',
        'unstoppable', 'untouchable', 'invincible', 'overpowered', 'broken', 'nasty', 'filthy', 'disgusting'
      ],
      phrases: [
        "That player is different", "Absolutely gaming", "They're in the zone", 
        "Making it look easy", "That's textbook", "Frame perfect execution"
      ],
      sounds: [
        "NASTY", "FILTHY", "SHEEEESH", "*applause*"
      ],
      transitions: [
        "Watch and learn...", "Take notes because...", "This is how it's done..."
      ],
      engagement: [
        "Chat, are you learning?", "That's why they're the GOAT", "Respect in chat"
      ]
    }
  };

  useEffect(() => {
    const savedSize = localStorage.getItem('streamVocabTextSize');
    if (savedSize) setTextSize(savedSize);
    
    const savedSpeed = localStorage.getItem('streamVocabScrollSpeed');
    if (savedSpeed) setScrollSpeed(parseInt(savedSpeed));
    
    const savedFavorites = localStorage.getItem('streamVocabFavorites');
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
    
    const savedContentMode = localStorage.getItem('streamVocabContentMode');
    if (savedContentMode) setContentMode(savedContentMode);
    
    const savedEnabledContent = localStorage.getItem('streamVocabEnabledContent');
    if (savedEnabledContent) setEnabledContent(JSON.parse(savedEnabledContent));
  }, []);

  // Start animations when component mounts
  useEffect(() => {
    Object.entries(vocabularyData).forEach(([category], index) => {
      const element = containerRefs.current[category];
      if (element) {
        const speedMultiplier = 1 + (index * 0.1);
        scrollManager.startAnimation(category, element, scrollSpeed * speedMultiplier);
      }
    });

    return () => {
      Object.keys(vocabularyData).forEach(category => {
        scrollManager.stopAnimation(category);
      });
    };
  }, []);

  // Update animation speeds when scrollSpeed changes
  useEffect(() => {
    Object.entries(vocabularyData).forEach(([category], index) => {
      const speedMultiplier = 1 + (index * 0.1);
      scrollManager.updateSpeed(category, scrollSpeed * speedMultiplier);
    });
  }, [scrollSpeed]);

  const updateTextSize = (size) => {
    setTextSize(size);
    localStorage.setItem('streamVocabTextSize', size);
  };

  const updateScrollSpeed = (speed) => {
    setScrollSpeed(parseInt(speed));
    localStorage.setItem('streamVocabScrollSpeed', speed);
  };

  const updateContentMode = (mode) => {
    setContentMode(mode);
    localStorage.setItem('streamVocabContentMode', mode);
  };

  const toggleContentType = (type) => {
    const newEnabled = { ...enabledContent, [type]: !enabledContent[type] };
    setEnabledContent(newEnabled);
    localStorage.setItem('streamVocabEnabledContent', JSON.stringify(newEnabled));
  };

  const toggleFavorite = useCallback((item) => {
    setFavorites(prev => {
      const newFavorites = prev.includes(item)
        ? prev.filter(f => f !== item)
        : [...prev, item];
      localStorage.setItem('streamVocabFavorites', JSON.stringify(newFavorites));
      return newFavorites;
    });
  }, []);

  const textSizeClasses = {
    small: 'text-xs',
    medium: 'text-sm',
    large: 'text-base',
    xlarge: 'text-lg'
  };

  // Get icon for content type
  const getContentIcon = (type) => {
    switch(type) {
      case 'phrase': return <MessageSquare className="w-3 h-3" />;
      case 'sound': return <Volume2 className="w-3 h-3" />;
      case 'transition': return <ArrowRight className="w-3 h-3" />;
      case 'engagement': return <Users className="w-3 h-3" />;
      default: return null;
    }
  };

  // Content item component
  const ContentItem = React.memo(({ item, type, textSizeClass, isFavorite, onToggle }) => {
    const [isHovered, setIsHovered] = useState(false);
    
    const getItemStyle = () => {
      switch(type) {
        case 'phrase': return 'text-blue-200';
        case 'sound': return 'text-purple-200 italic';
        case 'transition': return 'text-green-200';
        case 'engagement': return 'text-yellow-200';
        default: return '';
      }
    };
    
    return (
      <div
        className={`bg-black/30 rounded px-2 py-2 mb-1 mx-1 relative group cursor-pointer transition-all ${
          isFavorite ? 'ring-2 ring-yellow-400/50 bg-black/40' : ''
        }`}
        onClick={() => onToggle(item)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex items-center gap-2">
          {type !== 'word' && <span className="opacity-60">{getContentIcon(type)}</span>}
          <span className={`font-bold ${textSizeClass} ${getItemStyle()} ${
            isFavorite ? 'text-yellow-100' : ''
          }`}>
            {item}
          </span>
        </div>
        
        {isHovered && (
          <Star 
            className={`absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none ${
              isFavorite 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-400'
            }`}
          />
        )}
      </div>
    );
  }, (prevProps, nextProps) => {
    return prevProps.item === nextProps.item && 
           prevProps.isFavorite === nextProps.isFavorite &&
           prevProps.textSizeClass === nextProps.textSizeClass;
  });

  // Get mixed content for a category
  const getMixedContent = (categoryData) => {
    const content = [];
    
    if (enabledContent.words) {
      categoryData.words.forEach(word => content.push({ text: word, type: 'word' }));
    }
    if (enabledContent.phrases) {
      categoryData.phrases.forEach(phrase => content.push({ text: phrase, type: 'phrase' }));
    }
    if (enabledContent.sounds) {
      categoryData.sounds.forEach(sound => content.push({ text: sound, type: 'sound' }));
    }
    if (enabledContent.transitions) {
      categoryData.transitions.forEach(trans => content.push({ text: trans, type: 'transition' }));
    }
    if (enabledContent.engagement) {
      categoryData.engagement.forEach(eng => content.push({ text: eng, type: 'engagement' }));
    }
    
    // Shuffle content for variety
    return content.sort(() => Math.random() - 0.5);
  };

  return (
    <div className="h-screen bg-gray-950 text-white p-2 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-2 px-2">
        <h1 className="text-lg font-bold">Word Wall</h1>
        <div className="flex gap-2">
          <select
            value={textSize}
            onChange={(e) => updateTextSize(e.target.value)}
            className="px-2 py-1 bg-gray-800 rounded text-xs"
          >
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
            <option value="xlarge">XL</option>
          </select>
          <select
            value={scrollSpeed}
            onChange={(e) => updateScrollSpeed(e.target.value)}
            className="px-2 py-1 bg-gray-800 rounded text-xs"
          >
            <option value="20">Slow</option>
            <option value="30">Medium</option>
            <option value="40">Fast</option>
            <option value="60">Faster</option>
          </select>
        </div>
      </div>

      {/* Content Type Toggles */}
      <div className="flex items-center gap-2 mb-2 px-2 flex-wrap">
        <span className="text-xs text-gray-400">Show:</span>
        {Object.entries(enabledContent).map(([type, enabled]) => (
          <button
            key={type}
            onClick={() => toggleContentType(type)}
            className={`px-2 py-1 text-xs rounded flex items-center gap-1 transition-all ${
              enabled ? 'bg-blue-800 text-white' : 'bg-gray-800 text-gray-400'
            }`}
          >
            {type === 'words' && 'Words'}
            {type === 'phrases' && <><MessageSquare className="w-3 h-3" /> Phrases</>}
            {type === 'sounds' && <><Volume2 className="w-3 h-3" /> Sounds</>}
            {type === 'transitions' && <><ArrowRight className="w-3 h-3" /> Transitions</>}
            {type === 'engagement' && <><Users className="w-3 h-3" /> Chat</>}
          </button>
        ))}
      </div>

      {/* Favorites Section */}
      {favorites.length > 0 && (
        <div className="mb-2 p-2 bg-yellow-900/30 rounded-lg border border-yellow-700">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-yellow-300 font-bold text-sm flex items-center gap-1">
              <Star className="w-4 h-4 fill-current" />
              FAVORITES:
            </span>
            {favorites.map(item => (
              <div
                key={`fav-${item}`}
                className={`px-3 py-1 bg-black/40 rounded-lg font-bold ${textSizeClasses[textSize]} text-yellow-100 hover:bg-black/60 transition-colors cursor-pointer`}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scrolling Grid */}
      <div className="grid grid-cols-3 gap-2 flex-1">
        {Object.entries(vocabularyData).map(([category, data]) => {
          const mixedContent = getMixedContent(data);
          
          return (
            <div
              key={category}
              className={`${data.color} rounded-lg p-2 border border-gray-700 flex flex-col h-full`}
            >
              {/* Category Header */}
              <div className="mb-1 pb-1 border-b border-gray-600">
                <div className="flex items-center gap-1">
                  <span className="text-xl">{data.icon}</span>
                  <span className={`font-bold uppercase ${textSizeClasses[textSize]}`}>{category}</span>
                </div>
                <p className="text-xs text-gray-300">({data.common})</p>
              </div>

              {/* Scrolling Content Container */}
              <div className="flex-1 relative overflow-hidden">
                <div 
                  ref={el => containerRefs.current[category] = el}
                  className="absolute inset-0"
                >
                  {/* Duplicate content for seamless loop */}
                  {[...mixedContent, ...mixedContent].map((content, idx) => (
                    <ContentItem
                      key={`${content.text}-${idx}`}
                      item={content.text}
                      type={content.type}
                      textSizeClass={textSizeClasses[textSize]}
                      isFavorite={favorites.includes(content.text)}
                      onToggle={toggleFavorite}
                    />
                  ))}
                </div>
                
                {/* Gradient masks */}
                <div className="absolute top-0 left-0 right-0 h-4 bg-gradient-to-b from-gray-950 to-transparent pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-gray-950 to-transparent pointer-events-none"></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StreamVocabularyEnhancer;