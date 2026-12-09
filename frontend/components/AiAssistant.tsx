'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { api } from '@/lib/api';

type Msg = { role: 'user' | 'assistant'; content: string };
let saved: Msg[] = []; // keeps the chat while moving between pages

function sessionId() {
  let id = localStorage.getItem('rr-ai-session');
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('rr-ai-session', id); }
  return id;
}

const linkify = (text: string) =>
  text.split(/(\/books\/[a-z0-9-]+)/gi).map((p, i) =>
    i % 2 ? <Link key={i} href={p}>View book</Link> : p);

export default function AiAssistant() {
  const path = usePathname();
  const slug = /^\/books\/([^/]+)/.exec(path)?.[1];
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>(saved);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  // Load saved chat from MongoDB.
  useEffect(() => {
    if (!open || saved.length) return;
    api(`/ai/history/${sessionId()}`)
      .then(d => {
        if (saved.length) return;
        update(d.chats.flatMap((c: any) => [{ role: 'user', content: c.question }, { role: 'assistant', content: c.answer }]));
      })
      .catch(() => {});
  }, [open]);

  if (path.startsWith('/admin')) return null;

  const update = (m: Msg[]) => { saved = m; setMsgs(m); };

  async function send(q: string) {
    if (!q.trim() || busy) return;
    const next: Msg[] = [...msgs, { role: 'user', content: q.trim() }];
    update(next); setText(''); setBusy(true);
    let answer: string;
    try {
      answer = (await api('/ai/chat', { method: 'POST', body: { question: q.trim(), sessionId: sessionId(), slug } })).answer;
    } catch (e: any) {
      answer = e.message;
    }
    update([...next, { role: 'assistant', content: answer }]); setBusy(false);
  }

  // Works on the typed text, else the last answer, else the open book.
  function tool(label: string) {
    const typed = text.trim();
    const target = typed ? ` this text:\n${typed}` : msgs.length ? ' your last answer' : slug ? ' this book' : '';
    if (target) send(label + target);
    else update([{ role: 'assistant', content: 'Type or paste some text first.' }]);
  }

  const chips = slug
    ? ['Summarise this book', 'Who would enjoy it?', 'Similar books']
    : ['Recommend a book', 'Something short to read', 'Classic mystery novels'];

  return (
    <div style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 1050 }}>
      {open && (
        <div className="card shadow mb-2" style={{ width: 'min(360px, calc(100vw - 32px))', height: 'min(480px, 70vh)' }}>
          <div className="card-header fw-semibold">AI Librarian</div>
          <div className="card-body overflow-auto small">
            <p className="text-muted">Ask for a recommendation or about a book. AI answers can be wrong. Chats are saved.</p>
            {msgs.map((m, i) => (
              <div key={i} className={`p-2 mb-2 rounded ${m.role === 'user' ? 'bg-primary text-white ms-4' : 'bg-light me-4'}`} style={{ whiteSpace: 'pre-wrap' }}>
                {linkify(m.content)}
              </div>
            ))}
            {busy && <div className="text-muted">Thinking…</div>}
            <div className="d-flex flex-wrap gap-1">
              {chips.map(c => <button key={c} type="button" className="btn btn-sm btn-outline-primary" disabled={busy} onClick={() => send(c)}>{c}</button>)}
            </div>
          </div>
          <div className="d-flex gap-1 px-2 py-1 border-top">
            {([['Summarise', 'Summarise'], ['Paraphrase', 'Paraphrase'], ['Bullet points', 'Convert into bullet points']] as const).map(([name, label]) => (
              <button key={name} type="button" className="btn btn-sm btn-outline-secondary flex-fill" disabled={busy} onClick={() => tool(label)}>{name}</button>
            ))}
          </div>
          <form className="card-footer d-flex gap-2" onSubmit={e => { e.preventDefault(); send(text); }}>
            <textarea className="form-control form-control-sm" rows={2} aria-label="Your question" placeholder="Ask, or paste text" maxLength={4000} value={text} onChange={e => setText(e.target.value)} />
            <button className="btn btn-sm btn-primary" disabled={busy}>Send</button>
          </form>
        </div>
      )}
      <div className="text-end">
        <button type="button" className="btn btn-primary rounded-pill shadow" onClick={() => setOpen(!open)}>{open ? 'Close' : '✨ Ask AI'}</button>
      </div>
    </div>
  );
}
