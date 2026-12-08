import { useEffect, useRef, useState } from "react";
import {
    ArrowRight, Braces, Move, Boxes, RefreshCcw, Undo2, ImageDown,
} from "lucide-react";

const SAMPLES = [
    { theme: "t-apple", file: "business-card.json", obj: { name: "Aruman Salik", role: "Developer", age: 22, skills: ["React", "Java"] } },
    { theme: "t-vscode", file: "package.json", obj: { framework: "React", version: 19, strict: true } },
    { theme: "t-github", file: "status.json", obj: { project: "JSON Card", status: "active", stars: 1280 } },
    { theme: "t-terminal", file: "build.json", obj: { build: "success", ready: true, ms: 412 } },
];
const THEME_NAMES = ["Apple", "VS Code", "GitHub", "Terminal"];
const KEYS = ["name", "role", "skills", "version", "nested", "arrays", "themes", "export.png", "drag", "drop", "undo", "redo", "auto-save"];

const FEATURES = [
    { icon: Braces, title: "Visual JSON builder", text: "Add properties, pick a type, and see valid JSON appear. No brackets or commas to type.", wide: true },
    { icon: Move, title: "Drag & drop", text: "Reorder properties by dragging them." },
    { icon: Boxes, title: "Nested objects", text: "Put objects and arrays inside each other, as deep as you need." },
    { icon: RefreshCcw, title: "Auto-save", text: "Your work stays in the browser while you build." },
    { icon: Undo2, title: "Undo & redo", text: "Try things freely. Step back or forward any time." },
    { icon: ImageDown, title: "PNG export", text: "Choose ratio, background and padding, then download a sharp 2× image.", wide: true },
];

const STEPS = [
    ["Build", "Add properties, choose types and nest them into objects and arrays."],
    ["Style", "Pick a theme, background and padding. The preview updates as you click."],
    ["Export", "Download a PNG that is ready for docs, posts and READMEs."],
];

const USES = [
    ["Developers", "Show API responses and config objects in a cleaner format."],
    ["Documentation", "Make clear JSON examples for docs and README files."],
    ["Technical content", "Turn data into images for blogs, tutorials and social posts."],
    ["Portfolios", "Present your projects and details with a style of your own."],
];

/* ---------- helpers ---------- */
function highlight(text) {
    return text.split(/("(?:[^"\\]|\\.)*"\s*:?|\b\d+\b|\btrue\b|\bfalse\b)/g).map((p, i) => {
        if (!p) return null;
        if (p.startsWith('"')) return <span key={i} className={p.trimEnd().endsWith(":") ? "k" : "s"}>{p}</span>;
        if (/^(\d+|true|false)$/.test(p)) return <span key={i} className="n">{p}</span>;
        return p;
    });
}

function Letters({ text, start = 0 }) {
    return [...text].map((c, i) => (
        <span key={i} className="lx-ch" style={{ "--i": start + i }}>{c === " " ? "\u00A0" : c}</span>
    ));
}

function Count({ to, suffix = "" }) {
    const ref = useRef(null);
    const [v, setV] = useState(0);
    useEffect(() => {
        const io = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting) return;
            io.disconnect();
            const t0 = performance.now();
            const tick = (t) => {
                const p = Math.min((t - t0) / 1600, 1);
                setV(Math.round(to * (1 - Math.pow(1 - p, 4))));
                if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        });
        io.observe(ref.current);
        return () => io.disconnect();
    }, [to]);
    return <b ref={ref}>{v}{suffix}</b>;
}

/* hero: types JSON on the left, renders a themed card on the right */
function LiveDemo() {
    const [idx, setIdx] = useState(0);
    const [n, setN] = useState(0);
    const full = JSON.stringify(SAMPLES[idx].obj, null, 2);

    useEffect(() => {
        const id = setInterval(() => {
            setN((c) => {
                if (c < full.length) return c + 1;
                if (c > full.length + 38) { setIdx((i) => (i + 1) % SAMPLES.length); return 0; }
                return c + 1;
            });
        }, 38);
        return () => clearInterval(id);
    }, [full]);

    const typed = full.slice(0, Math.min(n, full.length));
    const s = SAMPLES[idx];

    return (
        <>
            <div className="lx-stage" id="lx-stage">
                <div className="lx-pane lx-src">
                    <div className="lx-bar"><i /><i /><i /><span className="lx-mono">builder · typing</span></div>
                    <pre>{typed}<span className="lx-caret" /></pre>
                </div>
                <div className={`lx-pane lx-card ${s.theme}`}>
                    <div className="lx-bar"><i /><i /><i /><span className="lx-mono">{s.file}</span></div>
                    <pre>{highlight(typed)}</pre>
                </div>
            </div>
            <div className="lx-chips">
                {THEME_NAMES.map((t, i) => (
                    <button key={t} className={`lx-chip ${i === idx ? "on" : ""}`} onClick={() => { setIdx(i); setN(0); }}>{t}</button>
                ))}
            </div>
        </>
    );
}

/* ---------- page ---------- */
export default function Landing({ onStart }) {
    const root = useRef(null);
    const [theme, setTheme] = useState(0);

    const start = () => {
        if (onStart) return onStart();
        window.location.hash = "builder";
    };

    useEffect(() => {
        const el = root.current;

        // scroll reveal
        const io = new IntersectionObserver(
            (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
            { threshold: 0.15 }
        );
        el.querySelectorAll("[data-r]").forEach((n) => io.observe(n));

        // scroll progress + parallax, cursor spotlight, hero tilt
        const onScroll = () => {
            const max = document.documentElement.scrollHeight - innerHeight;
            el.style.setProperty("--p", max > 0 ? scrollY / max : 0);
            el.style.setProperty("--sy", scrollY);
        };
        const onMove = (e) => {
            el.style.setProperty("--mx", e.clientX + "px");
            el.style.setProperty("--my", e.clientY + "px");
            const st = el.querySelector("#lx-stage");
            if (st) {
                st.style.setProperty("--ry", ((e.clientX / innerWidth - 0.5) * 10).toFixed(2) + "deg");
                st.style.setProperty("--rx", ((0.5 - e.clientY / innerHeight) * 8).toFixed(2) + "deg");
            }
        };
        addEventListener("scroll", onScroll, { passive: true });
        addEventListener("mousemove", onMove);
        onScroll();
        return () => {
            io.disconnect();
            removeEventListener("scroll", onScroll);
            removeEventListener("mousemove", onMove);
        };
    }, []);

    const cardGlow = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--fx", e.clientX - r.left + "px");
        e.currentTarget.style.setProperty("--fy", e.clientY - r.top + "px");
    };

    const big = SAMPLES[theme];
    const bigText = JSON.stringify(big.obj, null, 2);

    return (
        <div className="lx" ref={root}>
            <style>{`
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
/* Base app reset */
#root{width:100%;max-width:none;margin:0;padding:0;text-align:left}
html,body{margin:0;width:100%;overflow-x:hidden}
.lx{width:100%;min-height:100vh;--ink:#0c0a1d;--ink2:#15122e;--paper:#f4f0ff;--pink:#ff3d81;--cyan:#3de8ff;--amber:#ffc857;--mut:#9b95c4;
    font-family:"Bricolage Grotesque",system-ui,sans-serif;background:var(--ink);color:var(--paper);overflow-x:hidden;position:relative}
.lx *{box-sizing:border-box}
.lx a{color:inherit;text-decoration:none}
.lx button{font:inherit;cursor:pointer;border:0;color:inherit;background:none}
.lx :focus-visible{outline:2px solid var(--cyan);outline-offset:3px}
.lx-mono{font-family:"JetBrains Mono",monospace}
.lx-wrap{max-width:1200px;margin:0 auto;padding:0 24px}

/* progress + spotlight */
.lx-prog{position:fixed;top:0;left:0;height:3px;width:calc(var(--p,0)*100%);background:linear-gradient(90deg,var(--pink),var(--amber),var(--cyan));z-index:90}
.lx-spot{position:fixed;inset:0;pointer-events:none;z-index:1;background:radial-gradient(500px circle at var(--mx,50%) var(--my,30%),rgba(255,61,129,.13),transparent 60%)}

/* nav */
.lx-nav{position:fixed;top:16px;left:50%;transform:translateX(-50%);width:calc(100% - 32px);max-width:1100px;z-index:80;display:flex;align-items:center;justify-content:space-between;padding:10px 12px 10px 18px;border-radius:99px;background:rgba(21,18,46,.65);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.1);animation:lx-drop .9s .2s both cubic-bezier(.2,.9,.2,1)}
.lx-nav nav{display:flex;gap:28px;color:var(--mut);font-size:15px}
.lx-nav nav a:hover{color:#fff}
.lx-logo{font-weight:800;font-size:18px;display:flex;gap:10px;align-items:center}
.lx-logo i{font-style:normal;width:30px;height:30px;border-radius:9px;background:var(--pink);display:grid;place-items:center;color:#fff}
.lx-btn{display:inline-flex;align-items:center;gap:10px;padding:12px 22px;border-radius:99px;background:var(--paper);color:var(--ink)!important;font-weight:800;position:relative;transition:transform .3s,box-shadow .3s}
.lx-btn:hover{transform:translateY(-3px) scale(1.03);box-shadow:0 12px 40px rgba(255,61,129,.45)}
.lx-btn.big{padding:16px 30px;font-size:18px;background:var(--pink);color:#fff!important;animation:lx-pulse 2.4s infinite}
.lx-btn.ghost{background:transparent;color:var(--paper)!important;border:1px solid rgba(255,255,255,.25)}
@media(max-width:760px){.lx-nav nav{display:none}}

/* hero */
.lx-hero{min-height:100vh;padding:120px 0 60px;position:relative;text-align:center}
.lx-blob{position:absolute;border-radius:50%;filter:blur(110px);opacity:.5;will-change:transform}
.b1{width:560px;height:560px;background:var(--pink);left:-10%;top:0;animation:lx-float 14s infinite alternate ease-in-out;transform:translateY(calc(var(--sy,0)*.25px))}
.b2{width:520px;height:520px;background:#6a4cff;right:-8%;top:20%;animation:lx-float 11s infinite alternate-reverse ease-in-out}
.b3{width:380px;height:380px;background:var(--cyan);left:40%;bottom:-10%;opacity:.28;animation:lx-float 17s infinite alternate ease-in-out}
.lx-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:64px 64px;mask-image:radial-gradient(ellipse at center,#000 20%,transparent 70%);animation:lx-grid 20s linear infinite}
.lx-pill{display:inline-flex;gap:10px;align-items:center;padding:8px 18px;border-radius:99px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);font-size:15px;animation:lx-up .8s .3s both}
.lx-pill b{width:8px;height:8px;border-radius:50%;background:#4dff9d;box-shadow:0 0 0 0 #4dff9d;animation:lx-ping 1.8s infinite}
.lx-h1{font-size:clamp(44px,9vw,140px);line-height:.86;letter-spacing:-.06em;font-weight:800;margin:34px 0 0;position:relative}
.lx-line{display:block;overflow:hidden;padding:.04em 0}
.lx-ch{display:inline-block;transform:translateY(110%) rotate(8deg);animation:lx-ch 1s calc(.5s + var(--i)*.045s) both cubic-bezier(.2,.9,.1,1)}
.lx-grad{background:linear-gradient(100deg,var(--pink),var(--amber),var(--cyan),var(--pink));background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:lx-shift 6s linear infinite}
.lx-sub{max-width:640px;margin:28px auto 0;font-size:19px;line-height:1.55;color:var(--mut);animation:lx-up .9s 1.5s both}
.lx-cta{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin-top:40px;animation:lx-up .9s 1.7s both}
.lx-scroll{margin:60px auto 0;width:26px;height:44px;border:2px solid rgba(255,255,255,.3);border-radius:14px;position:relative;animation:lx-up 1s 2s both}
.lx-scroll::after{content:"";position:absolute;left:50%;top:8px;width:4px;height:8px;margin-left:-2px;border-radius:4px;background:#fff;animation:lx-wheel 1.6s infinite}

/* live demo */
.lx-demo{margin-top:48px;perspective:1400px;animation:lx-rise 1.4s 1.9s both cubic-bezier(.2,.9,.2,1)}
.lx-stage{display:grid;grid-template-columns:1fr 1fr;gap:20px;text-align:left;transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .15s;transform-style:preserve-3d}
@media(max-width:860px){.lx-stage{grid-template-columns:1fr}}
.lx-pane{border-radius:22px;overflow:hidden;border:1px solid rgba(255,255,255,.12);box-shadow:0 40px 100px rgba(0,0,0,.5);min-height:300px}
.lx-bar{display:flex;gap:7px;align-items:center;padding:14px 18px;font-size:12px;border-bottom:1px solid rgba(255,255,255,.08)}
.lx-bar i{width:11px;height:11px;border-radius:50%;background:#ff6058}.lx-bar i:nth-child(2){background:#ffbd2e}.lx-bar i:nth-child(3){background:#28c940}
.lx-bar span{margin-left:12px;opacity:.6}
.lx-pane pre{margin:0;padding:24px;font:400 14px/1.7 "JetBrains Mono",monospace;white-space:pre-wrap;min-height:230px}
.lx-src{background:#100d26;color:#cfc9f5}
.lx-caret{display:inline-block;width:8px;height:1.1em;background:var(--pink);vertical-align:text-bottom;animation:lx-blink 1s steps(1) infinite}
.lx-card{background:var(--bg);color:var(--fg);transition:background .6s,color .6s;animation:lx-glow 4s infinite alternate}
.lx-card .k{color:var(--k)}.lx-card .s{color:var(--s)}.lx-card .n{color:var(--n)}
.t-apple{--bg:#232323;--fg:#e8e8e8;--k:#8ec5ff;--s:#9be7a6;--n:#ffb870}
.t-vscode{--bg:#1e1e1e;--fg:#d4d4d4;--k:#9cdcfe;--s:#ce9178;--n:#b5cea8}
.t-github{--bg:#0d1117;--fg:#c9d1d9;--k:#79c0ff;--s:#a5d6ff;--n:#ff7b72}
.t-terminal{--bg:#001a0a;--fg:#33ff77;--k:#7dffae;--s:#b6ffd0;--n:#e8ff7a}
.lx-chips{display:flex;gap:8px;justify-content:center;margin-top:22px;flex-wrap:wrap}
.lx-chip{padding:8px 16px;border-radius:99px;border:1px solid rgba(255,255,255,.2);font-size:14px;transition:.3s}
.lx-chip.on{background:var(--paper);color:var(--ink);transform:scale(1.08)}

/* marquee */
.lx-mq{border-block:1px solid rgba(255,255,255,.1);overflow:hidden;padding:26px 0;background:var(--ink2);transform:skewY(-1.5deg);margin:60px 0}
.lx-track{display:flex;gap:48px;width:max-content;animation:lx-mq 28s linear infinite}
.lx-mq:hover .lx-track{animation-play-state:paused}
.lx-track span{font-size:clamp(26px,3.5vw,44px);font-weight:800;letter-spacing:-.03em;white-space:nowrap;-webkit-text-stroke:1.5px rgba(255,255,255,.55);color:transparent;transition:.3s}
.lx-track span:nth-child(3n){color:var(--pink);-webkit-text-stroke:0}
.lx-track span:hover{color:var(--cyan);-webkit-text-stroke:0}

/* sections */
.lx-sec{padding:90px 0;position:relative;z-index:2}
.lx-h2{font-size:clamp(32px,5.5vw,76px);line-height:.95;letter-spacing:-.05em;font-weight:800;margin:0 0 48px;max-width:1000px}
.lx-h2 em{font-style:normal;color:var(--mut)}
[data-r]{opacity:0;transform:translateY(60px) scale(.96);filter:blur(8px);transition:opacity .9s,transform .9s cubic-bezier(.2,.9,.2,1),filter .9s;transition-delay:calc(var(--d,0)*90ms)}
[data-r].in{opacity:1;transform:none;filter:none}
[data-r=left]{transform:translateX(-80px)}[data-r=right]{transform:translateX(80px)}

/* stats */
.lx-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
@media(max-width:760px){.lx-stats{grid-template-columns:1fr 1fr}}
.lx-stat b{display:block;font-size:clamp(44px,6vw,84px);line-height:1;letter-spacing:-.06em;font-weight:800}
.lx-stat span{color:var(--mut);font-size:17px}

/* feature grid */
.lx-feat{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
@media(max-width:900px){.lx-feat{grid-template-columns:1fr}}
.lx-f{padding:34px;border-radius:28px;background:var(--ink2);border:1px solid rgba(255,255,255,.08);position:relative;overflow:hidden;transition:transform .4s,border-color .4s;min-height:260px}
.lx-f.wide{grid-column:span 2}
@media(max-width:900px){.lx-f.wide{grid-column:auto}}
.lx-f::before{content:"";position:absolute;inset:0;background:radial-gradient(300px circle at var(--fx,50%) var(--fy,0%),rgba(255,61,129,.28),transparent 70%);opacity:0;transition:opacity .4s}
.lx-f:hover{transform:translateY(-8px) rotate(-.6deg);border-color:rgba(255,61,129,.6)}
.lx-f:hover::before{opacity:1}
.lx-f svg{width:44px;height:44px;padding:10px;border-radius:14px;background:var(--pink);color:#fff;position:relative;transition:transform .5s}
.lx-f:hover svg{transform:rotate(360deg) scale(1.15)}
.lx-f h3{font-size:30px;letter-spacing:-.03em;margin:44px 0 10px;position:relative}
.lx-f p{color:var(--mut);line-height:1.6;margin:0;position:relative;max-width:460px}

/* themes */
.lx-tabs{display:flex;gap:10px;margin-bottom:24px;flex-wrap:wrap}
.lx-tab{padding:12px 24px;border-radius:99px;border:1px solid rgba(255,255,255,.2);font-weight:800;font-size:17px;transition:.3s}
.lx-tab.on{background:var(--cyan);color:var(--ink);border-color:var(--cyan);transform:translateY(-3px)}
.lx-big{max-width:820px}
.lx-big pre{font-size:16px;min-height:260px}

/* steps */
.lx-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;counter-reset:s}
@media(max-width:900px){.lx-steps{grid-template-columns:1fr}}
.lx-step{padding:36px;border-radius:28px;border:1px solid rgba(255,255,255,.12);position:relative;overflow:hidden}
.lx-step::after{counter-increment:s;content:counter(s);position:absolute;right:14px;bottom:-40px;font-size:160px;font-weight:800;color:rgba(255,255,255,.05);line-height:1}
.lx-step h3{font-size:36px;letter-spacing:-.04em;margin:0 0 10px}
.lx-step p{color:var(--mut);line-height:1.6;margin:0}

/* use cases */
.lx-use{display:grid;grid-template-columns:1fr 1fr;gap:0;border-top:1px solid rgba(255,255,255,.15)}
@media(max-width:760px){.lx-use{grid-template-columns:1fr}}
.lx-u{padding:36px 28px 36px 0;border-bottom:1px solid rgba(255,255,255,.15);transition:padding .4s,background .4s}
.lx-u:hover{padding-left:24px;background:linear-gradient(90deg,rgba(255,61,129,.12),transparent)}
.lx-u h3{font-size:30px;letter-spacing:-.04em;margin:0 0 8px}
.lx-u p{margin:0;color:var(--mut);line-height:1.6}

/* CTA */
.lx-end{text-align:center;padding:110px 0;position:relative;overflow:hidden}
.lx-end h2{font-size:clamp(40px,8vw,120px);line-height:.88;letter-spacing:-.06em;margin:0 0 50px;font-weight:800}
.lx-ring{position:absolute;left:50%;top:50%;width:700px;height:700px;margin:-350px;border-radius:50%;border:1px solid rgba(255,61,129,.35);animation:lx-ring 6s infinite}
.lx-ring:nth-of-type(2){animation-delay:2s}.lx-ring:nth-of-type(3){animation-delay:4s}
.lx-foot{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:30px 24px;border-top:1px solid rgba(255,255,255,.1);color:var(--mut);font-size:14px;position:relative;z-index:2}

@keyframes lx-ch{to{transform:none}}
@keyframes lx-up{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}
@keyframes lx-rise{from{opacity:0;transform:translateY(140px) rotateX(25deg)}to{opacity:1;transform:none}}
@keyframes lx-drop{from{opacity:0;transform:translate(-50%,-80px)}to{opacity:1;transform:translate(-50%,0)}}
@keyframes lx-float{to{transform:translate(70px,-60px) scale(1.2)}}
@keyframes lx-grid{to{background-position:64px 64px}}
@keyframes lx-shift{to{background-position:300% 0}}
@keyframes lx-blink{50%{opacity:0}}
@keyframes lx-ping{70%{box-shadow:0 0 0 10px transparent}}
@keyframes lx-wheel{to{transform:translateY(16px);opacity:0}}
@keyframes lx-mq{to{transform:translateX(-50%)}}
@keyframes lx-pulse{0%,100%{box-shadow:0 0 0 0 rgba(255,61,129,.6)}50%{box-shadow:0 0 0 22px rgba(255,61,129,0)}}
@keyframes lx-glow{to{box-shadow:0 0 80px rgba(61,232,255,.25)}}
@keyframes lx-ring{from{transform:scale(.2);opacity:1}to{transform:scale(1.6);opacity:0}}

@media(prefers-reduced-motion:reduce){
    .lx *,.lx *::before,.lx *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
    [data-r]{opacity:1;transform:none;filter:none}.lx-ch{transform:none}
}

/* ---------- hero visibility + alignment fixes ---------- */
.lx-hero{isolation:isolate;padding-top:150px;}
.lx-hero .lx-wrap{width:100%;max-width:1200px;margin-inline:auto;}
.lx-hero .lx-h1{display:block;position:relative;z-index:3;color:var(--paper);opacity:1;visibility:visible;}
.lx-hero .lx-line{display:block;min-height:1em;overflow:visible;}
.lx-hero .lx-ch{display:inline-block;opacity:1;visibility:visible;will-change:transform;}
.lx-hero .lx-grad .lx-ch{background:linear-gradient(100deg,var(--pink),var(--amber),var(--cyan),var(--pink));background-size:300% 100%;background-clip:text;-webkit-background-clip:text;color:transparent;}
.lx-hero .lx-sub{position:relative;z-index:3;max-width:680px;margin-inline:auto;}
.lx-hero .lx-cta{position:relative;z-index:3;}
.lx-demo{position:relative;z-index:3;}
.lx-blob,.lx-grid{pointer-events:none;}
@media(max-width:760px){.lx-hero{padding-top:120px;}.lx-h1{font-size:clamp(42px,12vw,76px);}.lx-sub{font-size:16px!important;}.lx-btn.big{font-size:15px;padding:14px 22px;}}
@media(prefers-reduced-motion:reduce){.lx-hero .lx-ch{transform:none!important;}}

`}</style>
            <div className="lx-prog" />
            <div className="lx-spot" />

            <header className="lx-nav">
                <button className="lx-logo" onClick={start}><i>{"{}"}</i>JSON Card Studio</button>
                <nav>
                    <a href="#features">Features</a>
                    <a href="#themes">Themes</a>
                    <a href="#how">How it works</a>
                </nav>
                <button className="lx-btn" onClick={start}>Start building <ArrowRight size={16} /></button>
            </header>

            {/* HERO */}
            <section className="lx-hero">
                <div className="lx-blob b1" /><div className="lx-blob b2" /><div className="lx-blob b3" /><div className="lx-grid" />
                <div className="lx-wrap" style={{ position: "relative", zIndex: 2 }}>
                    <span className="lx-pill"><b />Free, in your browser, no signup</span>
                    <h1 className="lx-h1">
                        <span className="lx-line"><Letters text="Build JSON." /></span>
                        <span className="lx-line lx-grad"><Letters text="Style it." start={11} /></span>
                        <span className="lx-line"><Letters text="Export it." start={19} /></span>
                    </h1>
                    <p className="lx-sub">
                        Create JSON with a visual builder, choose a developer theme, and download a clean PNG card to share.
                    </p>
                    <div className="lx-cta">
                        <button className="lx-btn big" onClick={start}>Start building <ArrowRight size={22} /></button>
                        <a className="lx-btn big ghost" style={{ animation: "none" }} href="#features">See features</a>
                    </div>
                    <div className="lx-demo"><LiveDemo /></div>
                    <div className="lx-scroll" aria-hidden="true" />
                </div>
            </section>

            {/* MARQUEE */}
            <div className="lx-mq" aria-hidden="true">
                <div className="lx-track">
                    {[...KEYS, ...KEYS].map((k, i) => <span key={i} className="lx-mono">"{k}"</span>)}
                </div>
            </div>

            {/* STATS */}
            <section className="lx-sec" style={{ paddingTop: 40 }}>
                <div className="lx-wrap lx-stats">
                    {[[4, "", "themes"], [6, "", "export ratios"], [2, "×", "PNG quality"], [0, "", "signups needed"]].map(([n, suf, label], i) => (
                        <div className="lx-stat" data-r style={{ "--d": i }} key={label}>
                            <Count to={n} suffix={suf} /><span>{label}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* FEATURES */}
            <section className="lx-sec" id="features">
                <div className="lx-wrap">
                    <h2 className="lx-h2" data-r>Everything you need to shape your data. <em>Nothing in the way.</em></h2>
                    <div className="lx-feat">
                        {FEATURES.map(({ icon: Icon, title, text, wide }, i) => (
                            <div key={title} className={`lx-f ${wide ? "wide" : ""}`} data-r style={{ "--d": i % 3 }} onMouseMove={cardGlow}>
                                <Icon />
                                <h3>{title}</h3>
                                <p>{text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* THEMES */}
            <section className="lx-sec" id="themes">
                <div className="lx-wrap">
                    <h2 className="lx-h2" data-r>Four themes. <em>Pick the one that fits where you post.</em></h2>
                    <div className="lx-tabs" data-r="left">
                        {THEME_NAMES.map((t, i) => (
                            <button key={t} className={`lx-tab ${i === theme ? "on" : ""}`} onClick={() => setTheme(i)}>{t}</button>
                        ))}
                    </div>
                    <div className={`lx-pane lx-card lx-big ${big.theme}`} data-r="right">
                        <div className="lx-bar"><i /><i /><i /><span className="lx-mono">{big.file}</span></div>
                        <pre>{highlight(bigText)}</pre>
                    </div>
                </div>
            </section>

            {/* STEPS */}
            <section className="lx-sec" id="how">
                <div className="lx-wrap">
                    <h2 className="lx-h2" data-r>Three steps. <em>One finished card.</em></h2>
                    <div className="lx-steps">
                        {STEPS.map(([t, p], i) => (
                            <div className="lx-step" key={t} data-r style={{ "--d": i }}>
                                <h3>{t}</h3><p>{p}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* USE CASES */}
            <section className="lx-sec">
                <div className="lx-wrap">
                    <h2 className="lx-h2" data-r>Made for people who show data.</h2>
                    <div className="lx-use">
                        {USES.map(([t, p], i) => (
                            <div className="lx-u" key={t} data-r style={{ "--d": i }}>
                                <h3>{t}</h3><p>{p}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="lx-end">
                <div className="lx-ring" /><div className="lx-ring" /><div className="lx-ring" />
                <div className="lx-wrap" style={{ position: "relative", zIndex: 2 }}>
                    <h2 data-r>Make your JSON <span className="lx-grad">look good.</span></h2>
                    <button className="lx-btn big" data-r onClick={start}>Start building <ArrowRight size={22} /></button>
                </div>
            </section>

            <footer className="lx-foot">
                <span>JSON Card Studio</span>
                <span>React · Vite · Tailwind · @dnd-kit · html-to-image</span>
                <a href="https://github.com/arumansalik" target="_blank" rel="noopener noreferrer">
                    © Aruman Salik
                </a>
            </footer>
        </div>
    );
}
