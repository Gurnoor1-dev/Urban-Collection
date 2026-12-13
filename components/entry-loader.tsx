'use client';

import { useEffect, useState, type ReactNode } from 'react';

export function EntryLoader({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 4000);
    return () => window.clearTimeout(timer);
  }, []);

  if (ready) return <>{children}</>;

  return (
    <main className="entry-loader" role="status" aria-label="Preparing your Urban Collection experience">
      <div className="entry-loader__grain" />
      <div className="entry-loader__content">
        <div className="entry-loader__mark"><span>UC</span></div>
        <div className="entry-loader__wordmark">URBAN<span>COLLECTION</span></div>
        <div className="entry-loader__orbit"><i /><i /><i /><b /></div>
        <p>MADE FOR EVERYDAY MOVEMENT</p>
        <div className="entry-loader__track"><span /></div>
      </div>
      <style jsx>{`
        .entry-loader{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;overflow:hidden;background:#171713;color:#f5f3ee}
        .entry-loader__grain{position:absolute;inset:-50%;opacity:.12;pointer-events:none;background-image:radial-gradient(#f5f3ee 0.55px,transparent .55px);background-size:5px 5px;mask-image:linear-gradient(transparent,#000,transparent);animation:grain-drift 7s linear infinite}
        .entry-loader__content{position:relative;display:flex;flex-direction:column;align-items:center;animation:loader-arrive .7s cubic-bezier(.2,.8,.2,1) both}
        .entry-loader__mark{width:62px;height:62px;display:grid;place-items:center;border:1px solid rgba(245,243,238,.35);border-radius:18px;transform:rotate(-8deg);box-shadow:0 0 50px rgba(245,243,238,.09);animation:mark-float 2s ease-in-out infinite}
        .entry-loader__mark span{font:700 19px Manrope,sans-serif;letter-spacing:-.08em;transform:rotate(8deg)}
        .entry-loader__wordmark{display:flex;gap:7px;margin-top:21px;font:700 14px Manrope,sans-serif;letter-spacing:.16em}
        .entry-loader__wordmark span{font-weight:400;opacity:.58}
        .entry-loader__orbit{position:relative;width:74px;height:24px;margin-top:28px}
        .entry-loader__orbit i{position:absolute;top:8px;width:7px;height:7px;border-radius:50%;background:#b97858;animation:orbit-dot 1s ease-in-out infinite}
        .entry-loader__orbit i:nth-child(1){left:13px;animation-delay:0s}.entry-loader__orbit i:nth-child(2){left:33px;animation-delay:.14s}.entry-loader__orbit i:nth-child(3){left:53px;animation-delay:.28s}
        .entry-loader__orbit b{position:absolute;left:31px;top:6px;width:11px;height:11px;border:1px solid rgba(245,243,238,.65);border-radius:50%;animation:orbit-core 1.2s ease-in-out infinite}
        .entry-loader__content p{margin:17px 0 0;font:600 8px 'DM Sans',sans-serif;letter-spacing:.24em;color:rgba(245,243,238,.54)}
        .entry-loader__track{width:154px;height:1px;margin-top:24px;background:rgba(245,243,238,.16);overflow:hidden}
        .entry-loader__track span{display:block;width:38%;height:100%;background:#b97858;animation:track-sweep 1.1s cubic-bezier(.65,0,.35,1) infinite}
        @keyframes loader-arrive{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes mark-float{0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-5px) rotate(0)}}
        @keyframes orbit-dot{0%,100%{transform:translateY(0);opacity:.35}50%{transform:translateY(-5px);opacity:1}}
        @keyframes orbit-core{0%,100%{transform:scale(.75);opacity:.5}50%{transform:scale(1.2);opacity:1}}
        @keyframes track-sweep{from{transform:translateX(-110%)}to{transform:translateX(270%)}}
        @keyframes grain-drift{from{transform:translate3d(0,0,0)}to{transform:translate3d(5%,3%,0)}}
        @media(prefers-reduced-motion:reduce){.entry-loader *{animation:none!important}}
      `}</style>
    </main>
  );
}
