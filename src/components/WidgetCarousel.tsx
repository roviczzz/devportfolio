import { useState, useEffect, useRef, useCallback } from 'react';

// ─── WORD POOL ───
const WORDS = [
  'const','function','async','await','return','import','export','interface',
  'useState','component','render','promise','callback','middleware','deploy',
  'docker','pipeline','boolean','string','number','typeof','null','undefined',
  'console','debug','fetch','response','request','server','client','socket',
  'query','schema','index','error','catch','throw','class','extends','static',
  'module','config','proxy','route','param','token','parse','build','lint',
  'test','mock','hook','ref','effect','memo','context','reducer','dispatch',
];

// ─── GALLERY IMAGES ───
const GALLERY_IMAGES = [
  '/gallery/IMG_7462.JPG',
  '/gallery/4383c48ac4464ac7dd230f60ed7031e2dbdc5885.jpg',
  '/gallery/a_man_riding_a_horse.jpg',
  '/gallery/f1102514704.png',
  '/gallery/i could take u there downloaded from SpotiSongDownloader.jpg',
  '/gallery/vv005ypibiy61.png',
];

// ─── TYPING TEST ───
function TypingTest() {
  const [duration, setDuration] = useState(30);
  const [timeLeft, setTimeLeft] = useState(30);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [wordList, setWordList] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [input, setInput] = useState('');
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [totalChars, setTotalChars] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const generateWords = useCallback(() => {
    const shuffled = [...WORDS].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 30);
  }, []);

  const reset = useCallback((dur: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setDuration(dur);
    setTimeLeft(dur);
    setStarted(false);
    setFinished(false);
    setIsFocused(false);
    setCurrentIdx(0);
    setInput('');
    setCorrect(0);
    setIncorrect(0);
    setTotalChars(0);
    setWordList(generateWords());
  }, [generateWords]);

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
      setCurrentIdx(i => i + 1);
      setInput('');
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
            <div className="wc-typing-title">Typing Test</div>
            <button className="wc-typing-start-btn">Start</button>
          </div>
        )}
        <div className="wc-typing-tabs">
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
      <div className="wc-typing-words">
        {wordList.slice(currentIdx, currentIdx + 8).map((w, i) => (
          <span key={currentIdx + i} className={`wc-word ${i === 0 ? 'current' : ''}`}>
            {i === 0 ? w.split('').map((ch, ci) => {
              let cls = '';
              if (ci < input.length) {
                cls = input[ci] === ch ? 'char-correct' : 'char-wrong';
              }
              return <span key={ci} className={cls}>{ch}</span>;
            }) : w}
            {' '}
          </span>
        ))}
      </div>
      <input
        ref={inputRef}
        className="wc-typing-input"
        value={input}
        onChange={handleInput}
        onBlur={() => setIsFocused(false)}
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

function SlidingPuzzle() {
  const [tiles, setTiles] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);

  const currentImage = GALLERY_IMAGES[imgIdx];

  const isSolvable = (arr: number[]) => {
    let inv = 0;
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        if (arr[i] && arr[j] && arr[i] > arr[j]) inv++;
      }
    }
    return inv % 2 === 0;
  };

  const shuffle = useCallback(() => {
    let arr: number[];
    do {
      arr = [1, 2, 3, 4, 5, 6, 7, 8, 0].sort(() => Math.random() - 0.5);
    } while (!isSolvable(arr) || arr.join('') === '123456780');
    setTiles(arr);
    setMoves(0);
    setWon(false);
  }, []);

  useEffect(() => { shuffle(); }, [shuffle]);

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
    setImgIdx((i) => (i + 1) % GALLERY_IMAGES.length);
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
function ShuffleGallery() {
  const [order, setOrder] = useState<number[]>([0, 1, 2, 3, 4, 5]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const shuffleOrder = useCallback(() => {
    setOrder(prev => [...prev].sort(() => Math.random() - 0.5));
  }, []);

  useEffect(() => {
    intervalRef.current = setInterval(shuffleOrder, 3000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [shuffleOrder]);

  const handleManualShuffle = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    shuffleOrder();
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = setInterval(shuffleOrder, 3000);
    }
  }, [shuffleOrder]);

  return (
    <div className="wc-gallery" onClick={handleManualShuffle}>
      <div className="wc-gallery-grid">
        {order.map((imgIdx, pos) => (
          <div
            key={imgIdx}
            className="wc-gallery-item"
            style={{
              backgroundImage: `url(${GALLERY_IMAGES[imgIdx]})`,
              order: pos,
            }}
          />
        ))}
      </div>
    </div>
  );
}

// ─── CAROUSEL ───
export default function WidgetCarousel() {
  const [active, setActive] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
      if (dx < 0 && active < 2) setActive(a => a + 1);
      if (dx > 0 && active > 0) setActive(a => a - 1);
    }
    touchStart.current = null;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') {
      touchStart.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && touchStart.current) {
      const dx = e.clientX - touchStart.current.x;
      if (Math.abs(dx) > 40) {
        if (dx < 0 && active < 2) setActive(a => a + 1);
        if (dx > 0 && active > 0) setActive(a => a - 1);
      }
      touchStart.current = null;
    }
  };

  return (
    <div
      className="wc-container"
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      <div className="wc-track" style={{ transform: `translateX(-${active * 100}%)` }}>
        <div className="wc-slide"><TypingTest /></div>
        <div className="wc-slide"><SlidingPuzzle /></div>
        <div className="wc-slide"><ShuffleGallery /></div>
      </div>
      <div className="page-control wc-dots">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className={`dot ${active === i ? 'active' : ''}`}
            onClick={() => setActive(i)}
            style={{ cursor: 'pointer' }}
          />
        ))}
      </div>
    </div>
  );
}
