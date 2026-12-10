'use client';
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowRight, Box, CircleHelp, GitBranch, Hand, QrCode, Radio, ShieldCheck, Sparkles, Users, Waves } from 'lucide-react';
import { deck, polls, pad, type DeckVisual, type Language, type PollResult, type RoomState } from '@/lib/content';

export function AudienceQR({ state, compact = false }: { state: RoomState; compact?: boolean }) {
  const [src, setSrc] = useState(''), [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true; setSrc(''); setFailed(false);
    if (state.audienceUrl) {
      QRCode.toDataURL(state.audienceUrl, { errorCorrectionLevel: 'M', margin: 4, width: 640, color: { dark: '#080a0fff', light: '#ffffffff' } })
        .then(data => { if (active) setSrc(data); }).catch(() => { if (active) setFailed(true); });
    }
    return () => { active = false; };
  }, [state.audienceUrl]);
  return (
    <aside className={`qr-card ${compact ? 'compact' : ''}`}>
      {src ? <><img src={src} alt="Scan to join this event’s audience page"/><strong>{state.language === 'ta' ? 'ஒருமுறை ஸ்கேன் செய்யுங்கள்' : 'Scan once. Stay connected.'}</strong></>
        : <><QrCode className="qr-symbol"/><strong>{state.audienceUrl && !failed ? 'Preparing your QR…' : 'Join with the event code'}</strong><p>{failed ? 'QR unavailable. ' : ''}Open <b>/audience</b> on the public site.</p></>}
      <span className="qr-code-label">EVENT CODE</span><b className="room-code">{state.code}</b>
      {!state.audienceUrl && <small>Set the public HTTPS origin in the console</small>}
    </aside>
  );
}

/** Renders one topic-neutral diagram. Add a new `type` here to add a new visual. */
function VisualBlock({ visual, ta }: { visual: DeckVisual; ta: boolean }) {
  const t = (en: string, tamil?: string) => (ta && tamil ? tamil : en);
  switch (visual.type) {
    case 'statement':
      return <span className="hypothesis">{t(visual.text, visual.textTa)}</span>;
    case 'timeline':
      return <div className="scene-timeline"><span>{t(visual.from, visual.fromTa)}</span><i/><span>{t(visual.to, visual.toTa)}</span></div>;
    case 'history':
      return <div className="history-track"><b>{visual.year}</b>{visual.steps.map((step, i) => <span key={i} style={{ display: 'contents' }}><i/><span>{t(step, visual.stepsTa?.[i])}</span></span>)}</div>;
    case 'flow':
      return <div className="concept-flow"><span>{t(visual.from, visual.fromTa)}</span><ArrowRight/><span>{t(visual.to, visual.toTa)}</span></div>;
    case 'choices':
      return <div className="choice-paths">{visual.items.map((item, i) => <div key={item.label}>{item.icon === 'hand' ? <Hand/> : item.icon === 'shield' ? <ShieldCheck/> : <CircleHelp/>}<small>PATH 0{i + 1}</small><strong>{t(item.label, item.labelTa)}</strong></div>)}</div>;
    case 'boxes':
      return <>
        <div className="newcomb-boxes">
          <div className="transparent-box"><Box/><small>{t(visual.left.tag, visual.left.tagTa)}</small><strong>{visual.left.amount}</strong><span>{t(visual.left.note, visual.left.noteTa)}</span></div>
          <div className="opaque-box"><Box/><small>{t(visual.right.tag, visual.right.tagTa)}</small><strong>{visual.right.amount}{visual.right.alt && <em> / {visual.right.alt}</em>}</strong><span>{t(visual.right.note, visual.right.noteTa)}</span></div>
        </div>
        <div className="box-arguments">{visual.arguments.map((argument, i) => <span key={i}>{t(argument, visual.argumentsTa?.[i])}</span>)}</div>
      </>;
    case 'tree':
      return <div className="decision-tree"><GitBranch/>{visual.items.map(item => <div key={item.title}><span>{t(item.title, item.titleTa)}</span><small>{t(item.note, item.noteTa)}</small></div>)}</div>;
    case 'pair':
      return <div className="value-pair"><span><Sparkles/>{t(visual.left, visual.leftTa)}</span><b>≠</b><span><Users/>{t(visual.right, visual.rightTa)}</span></div>;
    default:
      return null;
  }
}

export function SceneView({ id, language = 'en', discussion = false, room }: { id: number; language?: Language; discussion?: boolean; room?: RoomState }) {
  const s = deck.scenes[id - 1];
  if (!s) return null;
  const a = deck.acts[s.act] ?? deck.acts[0];
  const ta = language === 'ta';
  const p = s.poll ? polls[s.poll - 1] : null;
  const image = s.opening ? deck.meta.openingImage : a.image;
  const visual = s.visual ?? { type: 'none' as const };
  const classes = [
    'scene-stage', `scene-${id}`,
    visual.type !== 'none' ? 'has-diagram' : '',
    s.tone && s.tone !== 'default' ? `tone-${s.tone}` : '',
    s.layout && s.layout !== 'default' ? `layout-${s.layout}` : '',
    ta ? 'tamil-scene' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} lang={language} key={`${id}-${language}`}>
      <div className="scene-backdrop" style={{ backgroundImage: `url(${image})` }}/>
      <div className="scene-shade"/>
      <div className="scene-topline">
        <span><i style={{ background: a.color }}/> ACT {a.roman} <b>/</b> {a.name.toUpperCase()}</span>
        <span>{pad(id)} <b>/</b> {pad(deck.scenes.length)}</span>
      </div>
      <div className="scene-body">
        <div className="scene-kicker">{s.poll ? `AUDIENCE REFLECTION ${pad(s.poll)}` : s.kind.toUpperCase()}</div>
        {s.opening && !ta
          ? <h1 className="opening-title">{deck.meta.heroLine1}<br/><em>{deck.meta.heroLine2}</em></h1>
          : <h1>{ta ? s.ta : s.title}</h1>}
        <p className="scene-line">{ta ? s.taLine : s.line}</p>
        <VisualBlock visual={visual} ta={ta}/>
        {p && (
          <div className="reflection-prompt">
            <span className="reflection-label"><Waves/> {discussion ? (ta ? 'கலந்துரையாடல்' : 'DISCUSSION MODE') : (ta ? 'உங்கள் கருத்து' : 'CONSIDER THE QUESTION')}</span>
            <p>{ta ? p.ta : p.question}</p>
            {discussion && <div className="discussion-options">{(ta ? p.taOptions : p.options).map(v => <span key={v}>{v}</span>)}</div>}
          </div>
        )}
      </div>
      {s.opening && room && <div className="opening-join"><AudienceQR state={room} compact/></div>}
      <div className="scene-bottomline">
        <span>PARALLAX <b>/</b> LIVE SESSION</span>
        <div>{deck.scenes.map(x => <i key={x.id} className={x.id <= id ? 'lit' : ''}/>)}</div>
      </div>
    </div>
  );
}

function NumberTween({ n, decimals = 0 }: { n: number; decimals?: number }) {
  const [value, setValue] = useState(n);
  const previous = useRef(n);
  useEffect(() => {
    const start = previous.current, at = performance.now(); let raf = 0;
    const draw = (now: number) => {
      const t = Math.min(1, (now - at) / 360);
      const v = start + (n - start) * (1 - Math.pow(1 - t, 3));
      setValue(v); previous.current = v;
      if (t < 1) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [n]);
  return <>{value.toFixed(decimals)}</>;
}

export function ResultBars({ result, language = 'en', hidden = false }: { result: PollResult; language?: Language; hidden?: boolean }) {
  const p = polls[result.id - 1], max = Math.max(...result.counts);
  return (
    <div className="results-list">
      {(language === 'ta' ? p.taOptions : p.options).map((v, i) => {
        const n = result.counts[i], pct = result.total ? 100 * n / result.total : 0;
        return (
          <div className={`result-option ${max > 0 && n === max && !hidden ? 'leading' : ''}`} key={i}>
            <div className="result-label">
              <span className="option-letter">{String.fromCharCode(65 + i)}</span><span>{v}</span>
              {!hidden && <b><NumberTween n={pct} decimals={pct % 1 ? 1 : 0}/>%</b>}
            </div>
            {!hidden && <div className="bar-line"><div className="bar-track"><i style={{ width: `${pct}%` }}/></div><span><NumberTween n={n}/> {n === 1 ? 'vote' : 'votes'}</span></div>}
          </div>
        );
      })}
    </div>
  );
}

export function PollScreen({ state }: { state: RoomState }) {
  const id = state.activePoll!, p = polls[id - 1], result = state.polls[id - 1];
  const ta = state.language === 'ta', closed = state.phase === 'POLL_CLOSED';
  const firstPoll = polls[0], lastPoll = polls[polls.length - 1];
  const compare = polls.length > 1 && id === lastPoll.id && closed && state.resultsVisible;

  return (
    <div className={`poll-stage ${compare ? 'comparison-stage' : ''}`} lang={state.language}>
      <div className="poll-topline">
        <span><Radio/> {closed ? 'POLL CLOSED' : 'LIVE AUDIENCE POLL'} <b>/</b> {pad(id)} OF {pad(polls.length)}</span>
        <span><Users/> <NumberTween n={result.total}/> {ta ? 'பதில்கள்' : 'responses'}</span>
      </div>
      {compare ? (
        <>
          <h1>{ta ? 'இரு பார்வைகள். ஒரு பயணம்.' : 'Two reflections. One journey.'}</h1>
          <div className="comparison-grid">
            {[{ poll: firstPoll, label: 'OPENING' }, { poll: lastPoll, label: 'CLOSING' }].map(({ poll, label }) => (
              <div key={poll.id}>
                <div className="eyebrow">POLL {pad(poll.id)} · {label}</div>
                <h3>{ta ? poll.ta : poll.question}</h3>
                <ResultBars result={state.polls[poll.id - 1]} language={state.language}/>
                <small>{state.polls[poll.id - 1].total} {ta ? 'பதில்கள்' : 'responses'}</small>
              </div>
            ))}
          </div>
          <p className="comparison-note">{ta ? 'மொத்தப் பதில்கள் மட்டுமே. தனிநபர் கருத்து மாற்றங்கள் கண்காணிக்கப்படவில்லை.' : 'Aggregate responses to different questions. Individual opinion changes are not tracked.'}</p>
        </>
      ) : (
        <>
          <h1>{ta ? p.ta : p.question}</h1>
          <div className="poll-stage-layout">
            <div>
              <ResultBars result={result} language={state.language} hidden={!state.resultsVisible}/>
              <p className="poll-caption">
                {!result.total
                  ? (closed ? 'Poll closed · No responses received.' : (ta ? 'பார்வையாளர்களின் பதில்களுக்காகக் காத்திருக்கிறோம்…' : 'Waiting for the audience to participate…'))
                  : !state.resultsVisible ? 'Results are hidden until the presenter reveals them.'
                    : closed ? 'Voting complete · Final results' : 'Live results · Updated from audience responses'}
              </p>
            </div>
            <AudienceQR state={state}/>
          </div>
        </>
      )}
      <div className="poll-bottomline"><span>PARALLAX / LIVE SESSION</span><span>{state.code}</span></div>
    </div>
  );
}
