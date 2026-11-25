import { useState, useEffect, useRef, useCallback } from 'react';
import { useSpring, useSprings, animated, to } from '@react-spring/web';
import { useDrag } from '@use-gesture/react';
import { getOptimizedUrl } from '../utils/images';
import type { FocalPositionMap } from '../utils/types';
import MorphingPageDots from '@/components/ui/morphing-page-dots';

// ─── WORD POOLS ───
const POOLS = {
  english: [
    'the','be','to','of','and','a','in','that','have','it','for','not','on','with','he','as','you','do','at','this','but','his','by','from','they','we','say','her','she','or','an','will','my','one','all','would','there','their','what','so','up','out','if','about','who','get','which','go','me','when','make','can','like','time','no','just','him','know','take','people','into','year','your','good','some','could','them','see','other','than','then','now','look','only','come','its','over','think','also','back','after','use','two','how','our','work','first','well','way','even','new','want','because','any','these','give','day','most','us'
  ],
  coding: [
    'const','function','async','await','return','import','export','interface',
    'useState','component','render','promise','callback','middleware','deploy',
    'docker','pipeline','boolean','string','number','typeof','null','undefined',
    'console','debug','fetch','response','request','server','client','socket',
    'query','schema','index','error','catch','throw','class','extends','static',
    'module','config','proxy','route','param','token','parse','build','lint',
    'test','mock','hook','ref','effect','memo','context','reducer','dispatch',
  ],
  animals: [
    'persian','maine','coon','siamese','ragdoll','sphynx','bengal','abyssinian',
    'birman','oriental','bulldog','beagle','poodle','rottweiler','dachshund',
    'corgi','husky','pug','boxer','chihuahua','dalmatian','spaniel','terrier',
    'mastiff','collie','greyhound','akita','shiba','malamute','setter','hound'
  ]
};

// ─── GALLERY IMAGES ───
const BASE = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/portfolio-assets/gallery/`;

const GALLERY_IMAGES = [
  `${BASE}IMG_7462.JPG`,
  `${BASE}4383c48ac4464ac7dd230f60ed7031e2dbdc5885.jpg`,
  `${BASE}a_man_riding_a_horse.jpg`,
  `${BASE}f1102514704.png`,
  `${BASE}car.jpg`,
  `${BASE}vv005ypibiy61.png`,
];

interface WidgetCarouselProps {
  galleryImages?: string[];
  galleryPositions?: FocalPositionMap;
  slides?: string[];
}

// ─── TYPING TEST ───
function TypingTest() {
  const [duration, setDuration] = useState(30);
  const [mode, setMode] = useState<keyof typeof POOLS>('english');
  const [timeLeft, setTimeLeft] = useState(30);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [wordList, setWordList] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [totalChars, setTotalChars] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const generateWords = useCallback((currentMode: keyof typeof POOLS = mode) => {
    const shuffled = [...POOLS[currentMode]].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 30);
  }, [mode]);

  const reset = useCallback((dur: number, newMode?: keyof typeof POOLS) => {
    if (timerRef.current) clearInterval(timerRef.current);
    const m = newMode || mode;
    if (newMode) setMode(newMode);
    setDuration(dur);
    setTimeLeft(dur);
    setStarted(false);
    setFinished(false);
    setIsRestarting(false);
    setCurrentIdx(0);
    setInput('');
    setHistory([]);
    setCorrect(0);
    setIncorrect(0);
    setTotalChars(0);
    setWordList(generateWords(m));
  }, [generateWords, mode]);

  useEffect(() => { setWordList(generateWords()); }, [generateWords]);

  useEffect(() => {
    if (started && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current!);
            setFinished(true);
            setStarted(false);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }
  }, [started, timeLeft]);

  useEffect(() => {
    const handleScroll = () => {
      if (isFocused) {
        setIsFocused(false);
        inputRef.current?.blur();
      }
    };
    if (isFocused) {
      window.addEventListener('scroll', handleScroll, { passive: true });
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, [isFocused]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!started && !finished) {
      setStarted(true);
    }
    if (val.endsWith(' ')) {
      const typed = val.trim();
      if (typed === wordList[currentIdx]) {
        setCorrect(c => c + 1);
      } else {
        setIncorrect(c => c + 1);
      }
      setTotalChars(c => c + wordList[currentIdx].length);
      setHistory(h => [...h, typed]);
      
      if (currentIdx >= wordList.length - 1) {
        setFinished(true);
        setStarted(false);
        if (timerRef.current) clearInterval(timerRef.current);
      } else {
        setCurrentIdx(i => i + 1);
        setInput('');
      }
    } else {
      setInput(val);
    }
  };

  const wpm = duration !== timeLeft
    ? Math.round((totalChars / 5) / ((duration - timeLeft) / 60)) || 0
    : 0;
  const acc = correct + incorrect > 0
    ? Math.round((correct / (correct + incorrect)) * 100)
    : 100;

    if (finished) {
      return (
        <div className="wc-typing" onClick={() => reset(duration)}>
          <div className="wc-typing-result">
            <div className="wc-typing-wpm">{wpm}</div>
            <div className="wc-typing-wpm-label">wpm</div>
            <div className="wc-typing-acc">{acc}% acc</div>
            <div className="wc-typing-restart">click to restart</div>
          </div>
        </div>
      );
    }
  
    const handleStartClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      setIsFocused(true);
      setTimeout(() => inputRef.current?.focus(), 50);
    };

    return (
      <div className="wc-typing" onClick={() => inputRef.current?.focus()}>
        {!isFocused && (
          <div className="wc-typing-overlay" onClick={handleStartClick}>
            <img src="/logo-800x800.png" alt="Logo" className="wc-typing-logo" />
            <div className="wc-typing-title">Typing Test</div>
            <p className="wc-typing-start-text">Click to start</p>
          </div>
        )}
        <div className="wc-typing-tabs">
          <div className="wc-typing-tab-group">
            {(['english', 'coding', 'animals'] as const).map(m => (
              <button
                key={m}
                className={`wc-typing-tab ${mode === m ? 'active' : ''}`}
                onClick={(e) => { e.stopPropagation(); reset(duration, m); }}
              >
                {m === 'animals' ? 'cats & dogs' : m}
              </button>
            ))}
          </div>
          <div className="wc-typing-tab-group">
            {[15, 30, 60].map(d => (
              <button
                key={d}
                className={`wc-typing-tab ${duration === d ? 'active' : ''}`}
                onClick={(e) => { e.stopPropagation(); reset(d); }}
              >
                {d === 60 ? '1m' : `${d}s`}
              </button>
            ))}
          </div>
        </div>
      <div className="wc-typing-words">
        {isRestarting ? (
          <div style={{ color: '#dcd7ba', textAlign: 'center', margin: 'auto' }}>Press Enter to confirm restart</div>
        ) : (
          (() => {
            const startIndex = Math.max(0, currentIdx - 3);
            const endIndex = startIndex + 8;
            return wordList.slice(startIndex, endIndex).map((w, i) => {
              const actualIdx = startIndex + i;
              const isCurrent = actualIdx === currentIdx;
              const isCompleted = actualIdx < currentIdx;
              
              let wordClass = `wc-word ${isCurrent ? 'current' : ''}`;
              let content: React.ReactNode;

              if (isCompleted) {
                const wasCorrect = history[actualIdx] === w;
                wordClass += wasCorrect ? ' completed-correct' : ' completed-wrong';
                content = w;
              } else if (isCurrent && w) {
                content = w.split('').map((ch, ci) => {
                  let cls = '';
                  if (ci < input.length) {
                    cls = input[ci] === ch ? 'char-correct' : 'char-wrong';
                  } else if (ci === input.length) {
                    cls = 'char-next';
                  }
                  return <span key={ci} className={cls}>{ch === ' ' ? '\u00A0' : ch}</span>;
                });
              } else {
                content = w || '';
              }

              return (
                <span key={actualIdx} className={wordClass}>
                  {content}
                  {' '}
                </span>
              );
            });
          })()
        )}
      </div>
      <input
        ref={inputRef}
        className="wc-typing-input"
        aria-label="Typing test input"
        value={input}
        onChange={handleInput}
        onKeyDown={(e) => {
          if (e.key === 'Tab') {
            e.preventDefault();
            setIsRestarting(true);
          } else if (e.key === 'Enter' && isRestarting) {
            e.preventDefault();
            reset(duration);
          } else {
            setIsRestarting(false);
          }
        }}
        autoComplete="off"
        spellCheck={false}
      />
      <div className="wc-typing-bar">
        <div className="wc-typing-stats">
          <span>{wpm} wpm</span>
          <span>{acc}%</span>
        </div>
        <div className="wc-typing-timer">
          <div
            className="wc-typing-timer-fill"
            style={{ width: `${(timeLeft / duration) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}

// ─── SLIDING PUZZLE ───
import { RefreshCw, Image as ImageIcon } from 'lucide-react';

function isSolvable(arr: number[]) {
  let inv = 0;
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (arr[i] && arr[j] && arr[i] > arr[j]) inv++;
    }
  }
  return inv % 2 === 0;
}

function makeInitialTiles() {
  let arr: number[];
  do {
    arr = [1, 2, 3, 4, 5, 6, 7, 8, 0].sort(() => Math.random() - 0.5);
  } while (!isSolvable(arr) || arr.join('') === '123456780');
  return arr;
}

function SlidingPuzzle({ images }: { images: string[] }) {
  const [tiles, setTiles] = useState<number[]>(() => makeInitialTiles());
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const currentImage = getOptimizedUrl(images[imgIdx], 320, 320);

  const shuffle = useCallback(() => {
    setTiles(makeInitialTiles());
    setMoves(0);
    setWon(false);
  }, []);

  const clickTile = (idx: number) => {
    if (won) return;
    const empty = tiles.indexOf(0);
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    const eRow = Math.floor(empty / 3);
    const eCol = empty % 3;
    if ((Math.abs(row - eRow) === 1 && col === eCol) || (Math.abs(col - eCol) === 1 && row === eRow)) {
      const next = [...tiles];
      [next[idx], next[empty]] = [next[empty], next[idx]];
      setTiles(next);
      setMoves(m => m + 1);
      if (next.join('') === '123456780') setWon(true);
    }
  };

  const cycleImage = () => {
    setImgIdx((i) => (i + 1) % images.length);
    shuffle();
  };

  const tileSize = 52;

  return (
    <div className="wc-puzzle">
      <div className="wc-puzzle-controls">
        <button className="wc-puzzle-btn" onClick={shuffle} title="Restart">
          <RefreshCw size={14} />
        </button>
        <button className="wc-puzzle-btn" onClick={cycleImage} title="Change Photo">
          <ImageIcon size={14} />
        </button>
      </div>
      <div className="wc-puzzle-grid">
        {tiles.map((t, i) => {
          if (t === 0) return <div key={i} className="wc-puzzle-tile empty" />;
          const srcRow = Math.floor((t - 1) / 3);
          const srcCol = (t - 1) % 3;
          return (
            <div
              key={i}
              className="wc-puzzle-tile"
              onClick={() => clickTile(i)}
              style={{
                backgroundImage: `url("${currentImage}")`,
                backgroundSize: `${tileSize * 3}px ${tileSize * 3}px`,
                backgroundPosition: `-${srcCol * tileSize}px -${srcRow * tileSize}px`,
              }}
            />
          );
        })}
      </div>
      <div className="wc-puzzle-info">
        {won ? (
          <span className="wc-puzzle-won" onClick={shuffle}>Solved! Tap to replay</span>
        ) : (
          <span>{moves} moves</span>
        )}
      </div>
    </div>
  );
}

// ─── SHUFFLE GALLERY ───
function ShuffleGallery({
  images: rawImages,
  positionsMap,
  isActive = true,
}: {
  images: string[];
  positionsMap?: FocalPositionMap;
  isActive?: boolean;
}) {
  const images = rawImages.slice(0, 6).map(u => getOptimizedUrl(u, 200, 200));
  const [positions, setPositions] = useState<number[]>(images.map((_, i) => i));
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const shuffleOrder = useCallback(() => {
    setPositions(prev => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(shuffleOrder, 3000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [shuffleOrder, isActive]);

  const handleManualShuffle = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isActive) return;
    shuffleOrder();
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = setInterval(shuffleOrder, 3000);
    }
  }, [shuffleOrder, isActive]);

  // Map each grid index (0-5) to its animated physical position in a 3x2 grid
  const [springs] = useSprings(
    images.length,
    (i) => {
      // Find where image 'i' currently sits in the randomized positions array
      const pos = positions.indexOf(i);
      const col = pos % 3;
      const row = Math.floor(pos / 3);
      return {
        x: col * 100, // Percentage base
        y: row * 100, // Percentage base
        config: { tension: 220, friction: 24 }
      };
    },
    [positions]
  );

  return (
    <div className="wc-gallery" onClick={handleManualShuffle}>
      <div className="wc-gallery-grid" style={{ display: 'block', position: 'relative' }}>
        {springs.map(({ x, y }, i) => {
          const pos = positionsMap?.[rawImages[i]] ?? { x: 50, y: 50 };
          return (
            <animated.img
              key={i}
              className="wc-gallery-item"
              src={images[i]}
              alt=""
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: 'calc(33.333% - 2.66px)', // Accounts for 2 gaps of 4px across 3 items
                height: 'calc(50% - 2px)', // Accounts for 1 gap of 4px across 2 items
                objectPosition: `${pos.x}% ${pos.y}%`,
                transform: to([x, y], (px, py) => `translate3d(calc(${px}% + ${(px / 100) * 4}px), calc(${py}% + ${(py / 100) * 4}px), 0)`),
              }}
            />
          );
        })}
      </div>
      <div style={{ display: 'none' }} aria-hidden="true">
        {images.map((url, i) => <img key={i} src={url} alt="" />)}
      </div>
    </div>
  );
}

// ─── CAROUSEL ───
export default function WidgetCarousel({
  galleryImages,
  galleryPositions,
  slides = ['typing-test', 'sliding-puzzle', 'shuffle-gallery'],
}: WidgetCarouselProps) {
  const images = galleryImages?.length ? galleryImages : GALLERY_IMAGES;
  
  // Filter the slides to maintain order and only include valid ones
  const allSlides = ['typing-test', 'sliding-puzzle', 'shuffle-gallery'];
  const activeSlides = allSlides.filter(s => slides.includes(s));
  // If nothing is selected, default to the first one so it's not empty, or just use the filtered ones.
  const displaySlides = activeSlides.length > 0 ? activeSlides : ['typing-test'];
  
  const [active, setActive] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Make sure active isn't out of bounds if slides prop changed
  const clampedActive = active >= displaySlides.length ? 0 : active;

  const [{ x }, api] = useSpring(() => ({ x: 0 }));

  useEffect(() => {
    api.start({ x: -clampedActive * 100 });
  }, [api, clampedActive]);

  const bind = useDrag(({ active: isDragging, movement: [mx], velocity: [vx], distance: [distX] }) => {
    const width = containerRef.current?.offsetWidth || 280;
    
    if (!isDragging) {
      let pages = Math.round(-mx / width);
      if (pages === 0 && vx > 0.5 && distX > 20) {
        pages = mx < 0 ? 1 : -1;
      }
      
      let nextActive = active + pages;
      if (nextActive < 0) nextActive = 0;
      if (nextActive > displaySlides.length - 1) nextActive = displaySlides.length - 1;
      
      setActive(nextActive);
      api.start({ x: -nextActive * 100, immediate: false });
    } else {
      const rawX = -active * 100 + (mx / width) * 100;
      const clampedX = Math.max(-(displaySlides.length - 1) * 100, Math.min(0, rawX));
      api.start({
        x: clampedX,
        immediate: true,
      });
    }
  }, { axis: 'x', filterTaps: true, preventScroll: true });

  return (
    <div
      className="wc-container"
      ref={containerRef}
      onScroll={(e) => {
        e.currentTarget.scrollLeft = 0;
        e.currentTarget.scrollTop = 0;
      }}
    >
      <div {...bind()} style={{ width: '100%', height: '100%', touchAction: 'pan-y' }}>
        <animated.div className="wc-track" style={{ transform: x.to(val => `translateX(${val}%)`) }}>
          {displaySlides.map((slide, idx) => (
            <div className="wc-slide" key={slide}>
              {slide === 'typing-test' && <TypingTest />}
              {slide === 'sliding-puzzle' && <SlidingPuzzle images={images} />}
              {slide === 'shuffle-gallery' && <ShuffleGallery images={images} positionsMap={galleryPositions} isActive={clampedActive === idx} />}
            </div>
          ))}
        </animated.div>
      </div>
      {displaySlides.length > 1 && (
        <div
          className="page-control wc-dots"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <MorphingPageDots
            total={displaySlides.length}
            activeIndex={clampedActive}
            onChange={setActive}
            showArrows={true}
            size="sm"
            className="widget-morphing-dots"
          />
        </div>
      )}
    </div>
  );
}
