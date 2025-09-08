"use client";
import React, { useMemo, useState } from "react";

type Client = { id: string; name: string; cuit: string; tax: string; contact: string };
type Deadline = { id: string; date: string; clientId: string; type: string; channel: "Email" | "WhatsApp"; notes: string };

const initialClients: Client[] = [
  { id: "c1", name: "Panadería San Martín SRL", cuit: "30-71234567-8", tax: "Responsable Inscripto", contact: "ventas@panes.com" },
  { id: "c2", name: "Estudio Creativo Norte", cuit: "30-70123456-3", tax: "Monotributo", contact: "hola@ecnorte.com" },
  { id: "c3", name: "Logística Sur S.A.", cuit: "30-70987654-9", tax: "Responsable Inscripto", contact: "admin@logsursa.com" },
];

const initialDeadlines: Deadline[] = [
  { id: "d1", date: "2025-09-20", clientId: "c1", type: "IVA", channel: "Email", notes: "Periodo 08/2025" },
  { id: "d2", date: "2025-09-25", clientId: "c2", type: "Monotributo", channel: "WhatsApp", notes: "Categoría C" },
  { id: "d3", date: "2025-10-10", clientId: "c3", type: "IGJ", channel: "Email", notes: "Presentación EECC" },
];

const typeBadge = (t: string) => {
  const map: Record<string, string> = {
    IVA: "bg-blue-100 text-blue-800 border-blue-200",
    Monotributo: "bg-green-100 text-green-800 border-green-200",
    IGJ: "bg-amber-100 text-amber-800 border-amber-200",
    Ganancias: "bg-purple-100 text-purple-800 border-purple-200",
  };
  return map[t] ?? "bg-slate-100 text-slate-800 border-slate-200";
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export default function Page() {
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [deadlines, setDeadlines] = useState<Deadline[]>(initialDeadlines);
  const [search, setSearch] = useState("");
  const [alertsEmail, setAlertsEmail] = useState(true);
  const [alertsWhats, setAlertsWhats] = useState(true);
  const [daysBefore, setDaysBefore] = useState(5);
  const [aiMessages, setAiMessages] = useState<{ role: "user" | "assistant"; content: string }[]>([
    { role: "assistant", content: "¡Hola! Soy tu asistente contable CANONIER. Preguntame sobre AFIP, RT o IGJ y te respondo claro y al toque." },
  ]);

  const clientsById = useMemo(() => Object.fromEntries(clients.map(c => [c.id, c])), [clients]);
  const filteredClients = useMemo(() => {
    const q = search.toLowerCase();
    return clients.filter(c => [c.name, c.cuit, c.tax, c.contact].some(v => v.toLowerCase().includes(q)));
  }, [search, clients]);

  function addClient(c: Omit<Client, "id">) {
    setClients(prev => [...prev, { ...c, id: `c${prev.length + 1}` }]);
  }
  function addDeadline(d: Omit<Deadline, "id">) {
    setDeadlines(prev => [...prev, { ...d, id: `d${prev.length + 1}` }]);
  }
  function sendAI(prompt: string) {
    setAiMessages(prev => [...prev, { role: "user", content: prompt }]);
    setTimeout(() => setAiMessages(prev => [...prev, { role: "assistant", content: mockAI(prompt) }]), 400);
  }

  return (
    <div>
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="CANONIER" className="w-10 h-10 rounded-xl" />
            <div>
              <h1 className="text-lg font-semibold text-brand-primary">CANONIER</h1>
              <p className="text-xs text-gray-500 -mt-0.5">Agenda inteligente + IA para estudios contables</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a href="#login" className="px-3 py-2 rounded-xl border text-sm">Login</a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 grid gap-6 md:grid-cols-[240px_1fr]">
        {/* Sidebar */}
        <aside className="hidden md:block">
          <nav className="sticky top-[68px] space-y-2">
            <a className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-100 text-sm" href="#dashboard">Dashboard</a>
            <a className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-100 text-sm" href="#agenda">Agenda</a>
            <a className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-100 text-sm" href="#clientes">Clientes</a>
            <a className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-100 text-sm" href="#alertas">Alertas</a>
            <a className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-100 text-sm" href="#ia">IA</a>
          </nav>
        </aside>

        {/* Content */}
        <section className="space-y-6">
          {/* Dashboard */}
          <section id="dashboard" className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl border shadow-sm p-4">
              <h3 className="font-semibold mb-3">Próximos vencimientos</h3>
              <ul className="space-y-3">
                {[...deadlines].sort((a,b)=>+new Date(a.date)-+new Date(b.date)).slice(0,5).map(d => (
                  <li key={d.id} className="flex items-center justify-between border rounded-xl p-3 bg-white">
                    <div>
                      <p className="text-sm font-medium">{clientsById[d.clientId]?.name}</p>
                      <p className="text-xs text-gray-500">{d.type} • {formatDate(d.date)}</p>
                    </div>
                    <span className={"px-2 py-1 rounded-full text-xs border " + typeBadge(d.type)}>{d.type}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex gap-2">
                <NewDeadlineForm clients={clients} onSubmit={addDeadline} />
                <button className="px-3 py-2 rounded-xl border text-sm">Ver agenda completa</button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border shadow-sm p-4">
              <h3 className="font-semibold mb-3">Clientes activos</h3>
              <p className="text-3xl font-bold">{clients.length}</p>
              <p className="text-xs text-gray-500 mt-1">Total cargados en la plataforma</p>
              <div className="mt-4"><NewClientForm onSubmit={addClient} /></div>
            </div>

            <div className="bg-white rounded-2xl border shadow-sm p-4">
              <h3 className="font-semibold mb-3">Estado de alertas</h3>
              <div className="flex items-center justify-between mb-2"><span className="text-sm">Email</span><input type="checkbox" checked={alertsEmail} onChange={e=>setAlertsEmail(e.target.checked)} /></div>
              <div className="flex items-center justify-between mb-2"><span className="text-sm">WhatsApp</span><input type="checkbox" checked={alertsWhats} onChange={e=>setAlertsWhats(e.target.checked)} /></div>
              <div className="flex items-center justify-between"><span className="text-sm">Días de anticipación</span>                  <div className="flex items-center gap-2">
                  <button className="px-2 py-1 border rounded" onClick={()=>setDaysBefore(Math.max(1, daysBefore-1))}>-</button>
                  <span className="text-sm w-6 text-center">{daysBefore}</span>
                  <button className="px-2 py-1 border rounded" onClick={()=>setDaysBefore(daysBefore+1)}>+</button>
                </div>                </div>
              <p className="text-xs text-gray-500 mt-2">Se enviarán recordatorios {daysBefore} días antes del vencimiento por los canales activos.</p>
            </div>
          </section>

          {/* Agenda */}
          <section id="agenda" className="bg-white rounded-2xl border shadow-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Agenda de vencimientos</h3>
              <NewDeadlineForm clients={clients} onSubmit={addDeadline} />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500">
                    <th className="py-2">Fecha</th>
                    <th>Cliente</th>
                    <th>Tipo</th>
                    <th>Canal</th>
                    <th>Notas</th>
                  </tr>
                </thead>
                <tbody>
                  {[...deadlines].sort((a,b)=>+new Date(a.date)-+new Date(b.date)).map(d => (
                    <tr key={d.id} className="border-t">
                      <td className="py-2">{formatDate(d.date)}</td>
                      <td>{clientsById[d.clientId]?.name}</td>
                      <td><span className={"px-2 py-1 rounded-full text-xs border " + typeBadge(d.type)}>{d.type}</span></td>
                      <td>{d.channel}</td>
                      <td>{d.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Clientes */}
          <section id="clientes" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="relative w-full max-w-md">
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar clientes por nombre, CUIT, impuesto o contacto" className="pl-3 pr-3 py-2 w-full border rounded-xl text-sm"/>
              </div>
              <NewClientForm onSubmit={addClient} />
            </div>
            <div className="bg-white rounded-2xl border shadow-sm">
              <div className="p-0 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500">
                      <th className="py-2 pl-4">Cliente</th>
                      <th>CUIT</th>
                      <th>Impositivo</th>
                      <th>Contacto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredClients.map(c => (
                      <tr key={c.id} className="border-t hover:bg-gray-50">
                        <td className="py-2 pl-4 font-medium">{c.name}</td>
                        <td>{c.cuit}</td>
                        <td>{c.tax}</td>
                        <td>{c.contact}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Alertas */}
          <section id="alertas" className="bg-white rounded-2xl border shadow-sm p-4">
            <h3 className="font-semibold mb-3">Configuración de alertas</h3>
            <p className="text-sm text-gray-600">Próximamente: envío automático por Email y WhatsApp Business API.</p>
          </section>

          {/* IA */}
          <section id="ia" className="bg-white rounded-2xl border shadow-sm p-4">
            <h3 className="font-semibold mb-3">Asistente IA contable (beta)</h3>
            <div className="h-72 border rounded-2xl p-3 bg-white overflow-y-auto space-y-3">
              {aiMessages.map((m, i) => (
                <div key={i} className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.role === "assistant" ? "bg-gray-100" : "bg-blue-100 ml-auto"}`}>
                  {m.content}
                </div>
              ))}
            </div>
            <AIComposer onSend={sendAI} />
            <p className="text-xs text-gray-500 mt-2">Respuestas de uso orientativo. Validá normativa vigente antes de presentar.</p>
          </section>

          {/* Login preview anchor */}
          <section id="login" className="min-h-[40vh] grid place-items-center">
            <div className="bg-white rounded-2xl border shadow-sm p-6 w-full max-w-md text-center">
              <img src="/logo.svg" alt="CANONIER" className="w-16 h-16 rounded-2xl mx-auto" />
              <h2 className="mt-2 text-xl font-semibold text-brand-primary">CANONIER</h2>
              <p className="text-xs text-gray-500">Agenda inteligente + IA para estudios contables</p>
              <div className="mt-4 grid gap-3">
                <input placeholder="Email" className="border rounded-xl px-3 py-2" />
                <input placeholder="Contraseña" type="password" className="border rounded-xl px-3 py-2" />
                <button className="w-full py-2 rounded-xl text-white" style={{ backgroundColor: "#0A2A66" }}>Ingresar</button>
              </div>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}

function AIComposer({ onSend }: { onSend: (t: string) => void }) {
  const [text, setText] = useState("");
  return (
    <div className="mt-3 flex items-start gap-2">
      <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Ej: ¿Qué pide la RT 8 para notas a los estados contables?" className="border rounded-xl p-2 w-full h-20"></textarea>
      <button onClick={()=>{ if(text.trim()){ onSend(text.trim()); setText(""); } }} className="px-4 py-2 rounded-xl text-white" style={{ backgroundColor: "#2F66C7" }}>Enviar</button>
    </div>
  );
}

function NewClientForm({ onSubmit }: { onSubmit: (c: Omit<Client, "id">) => void }) {
  const [form, setForm] = useState({ name: "", cuit: "", tax: "Responsable Inscripto", contact: "" });
  return (
    <details className="px-3 py-2 rounded-xl border text-sm">
      <summary>Nuevo cliente</summary>
      <div className="grid gap-2 mt-2">
        <input placeholder="Razón social" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} className="border rounded-xl px-3 py-2"/>
        <div className="grid md:grid-cols-2 gap-2">
          <input placeholder="CUIT" value={form.cuit} onChange={e=>setForm({...form, cuit: e.target.value})} className="border rounded-xl px-3 py-2"/>
          <input placeholder="Condición impositiva" value={form.tax} onChange={e=>setForm({...form, tax: e.target.value})} className="border rounded-xl px-3 py-2"/>
        </div>
        <input placeholder="Correo de contacto" value={form.contact} onChange={e=>setForm({...form, contact: e.target.value})} className="border rounded-xl px-3 py-2"/>
        <button onClick={()=>onSubmit(form)} className="px-3 py-2 rounded-xl text-white w-fit" style={{ backgroundColor: "#2F66C7" }}>Guardar</button>
      </div>
    </details>
  );
}

function NewDeadlineForm({ clients, onSubmit }: { clients: Client[]; onSubmit: (d: Omit<Deadline, "id">) => void }) {
  const [form, setForm] = useState<Omit<Deadline, "id">>({ date: "", clientId: clients[0]?.id || "", type: "IVA", channel: "Email", notes: "" });
  return (
    <details className="px-3 py-2 rounded-xl border text-sm">
      <summary>Nuevo vencimiento</summary>
      <div className="grid gap-2 mt-2">
        <input type="date" value={form.date} onChange={e=>setForm({...form, date: e.target.value})} className="border rounded-xl px-3 py-2"/>
        <div className="grid md:grid-cols-2 gap-2">
          <select value={form.clientId} onChange={e=>setForm({...form, clientId: e.target.value})} className="border rounded-xl px-3 py-2">
            {clients.map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
          </select>
          <select value={form.type} onChange={e=>setForm({...form, type: e.target.value})} className="border rounded-xl px-3 py-2">
            {["IVA","Monotributo","IGJ","Ganancias"].map(t => (<option key={t} value={t}>{t}</option>))}
          </select>
        </div>
        <div className="grid md:grid-cols-2 gap-2">
          <select value={form.channel} onChange={e=>setForm({...form, channel: e.target.value as any})} className="border rounded-xl px-3 py-2">
            <option>Email</option>
            <option>WhatsApp</option>
          </select>
          <input placeholder="Notas" value={form.notes} onChange={e=>setForm({...form, notes: e.target.value})} className="border rounded-xl px-3 py-2"/>
        </div>
        <button onClick={()=>onSubmit(form)} className="px-3 py-2 rounded-xl text-white w-fit" style={{ backgroundColor: "#0A2A66" }}>Guardar</button>
      </div>
    </details>
  );
}

function mockAI(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes("rt 8")) return "La RT 8 regula la presentación de estados contables para entes pequeños y medianos. Incluye normas sobre exposición, notas y anexos.";
  if (p.includes("ajuste por inflación") || p.includes("rt 6")) return "El ajuste por inflación contable (RT 6 y modificaciones) requiere reexpresar partidas no monetarias con coeficientes IPC. RECPAM surge de partidas monetarias.";
  if (p.includes("igj")) return "Para IGJ, usualmente: EECC firmados, informe de auditor, acta de directorio/asamblea, memoria y notas.";
  return "Estoy procesando tu consulta con normativa local. Indicame detalle y te guío paso a paso.";
}
