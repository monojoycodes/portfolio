import React, { useEffect, useMemo, useState } from 'react';

import { SiGithub, SiLeetcode } from 'react-icons/si';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildGrid(calendar, offset) {
  const byDay = new Map();
  for (const [ts, count] of Object.entries(calendar || {})) {
    const d = new Date(Number(ts) * 1000);
    const key = d.toISOString().slice(0, 10);
    byDay.set(key, (byDay.get(key) || 0) + Number(count));
  }

  const today = new Date();
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth() - offset;
  const first = new Date(Date.UTC(year, month - 4, 1));
  const end = new Date(Date.UTC(year, month + 1, 0));
  const start = new Date(first);
  start.setUTCDate(1 - first.getUTCDay());

  const weeks = [];
  const monthLabels = [];
  let cursor = new Date(start);
  while (cursor <= end) {
    const week = [];
    for (let i = 0; i < 7; i++) {
      const key = cursor.toISOString().slice(0, 10);
      if (cursor.getUTCDate() === 1 && cursor <= end) {
        monthLabels.push({index:weeks.length, label:MONTHS[cursor.getUTCMonth()]});
      }
      const inRange = cursor >= first && cursor <= end && cursor <= today;
      const count = inRange ? (byDay.get(key) || 0) : -1;
      week.push({ key, count });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    weeks.push(week);
  }
  return { weeks, monthLabels };
}

function level(count) {
  if (count < 0) return 'empty';
  if (count === 0) return 'l0';
  if (count <= 2) return 'l1';
  if (count <= 5) return 'l2';
  if (count <= 9) return 'l3';
  return 'l4';
}

function Calendar({name, icon, href, offset}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const card = React.useRef(null);
  const github = name === 'GitHub';
  useEffect(() => {
    const controller = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      card.current.classList.add('seen');
      observer.disconnect();
    }, {threshold: .25});
    observer.observe(card.current);
    fetch('/api/leetcode?source=' + name.toLowerCase(), {signal:controller.signal})
      .then(response => response.json())
      .then(result => {
        if (!result.calendar) throw Error();
        setData(result);
      }).catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => { controller.abort(); observer.disconnect(); };
  }, [name]);
  const {weeks,monthLabels} = useMemo(() => buildGrid(data?.calendar,offset),[data,offset]);
  return <article ref={card} className={'calendar '+name.toLowerCase()}>
    <div className="calendar-title">
      <a href={href}>{icon}{name}</a>
      <span>{data ? (github ? data.contributions.toLocaleString()+' total contributions' : data.solved.All.toLocaleString()+' problems solved') :
        error ? 'Activity unavailable' : 'Loading…'}</span>
    </div>
    {data && <div className="year" style={{'--weeks':weeks.length}}>
      <div className="months">{monthLabels.map(m=>
        <span key={m.index} style={{gridColumn:m.index+1}}>{m.label}</span>)}</div>
      <div className="weeks" key={offset}>{weeks.map((week,index)=>
        <div className="week" key={index} style={{'--column':index}}>
          {week.map(({key,count})=><span key={key} className={level(count)}
             title={count<0?'':key+' · '+count+(github?' contributions':' submissions')}/>)}
        </div>)}</div>
      <div className="legend">Less {['l0','l1','l2','l3','l4'].map(level=><span key={level} className={level}/>)} More</div>
    </div>}
  </article>;
}

export default function Activity(){
  const [offset,setOffset]=useState(0);
  const now=new Date();
  const period=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-offset,1));

  return <section className="activity" aria-label="Coding activity">
    <div className="profiles"><p className="kicker">Coding activity</p>
      <a href="https://codolio.com/profile/monojoycodes"><img width="18" height="18" alt="" src="https://codolio.com/favicon.ico"/>Codolio</a>
    </div>
    <div className="period">
      <button aria-label="Previous month" disabled={offset>=7} onClick={()=>setOffset(offset+1)}>‹</button>
      <span aria-live="polite">{MONTHS[(period.getUTCMonth()+8)%12]} – {MONTHS[period.getUTCMonth()]} {period.getUTCFullYear()}</span>
      <button aria-label="Next month" disabled={!offset} onClick={()=>setOffset(offset-1)}>›</button>
    </div>
    <div className="calendars">
      <Calendar offset={offset} name="GitHub" icon={<SiGithub/>} href="https://github.com/monojoycodes"/>
      <Calendar offset={offset} name="LeetCode" icon={<SiLeetcode/>} href="https://leetcode.com/u/monojoycodes/"/>
    </div>
  </section>;
}
