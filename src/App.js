import React, { useState, useReducer } from "react";

var TYPES = [
  { id: "running", label: "Correr", icon: "🏃", color: "#10B981" },
  { id: "cycling", label: "Ciclismo", icon: "🚴", color: "#3B82F6" },
  { id: "swimming", label: "Natacion", icon: "🏊", color: "#06B6D4" },
  { id: "weights", label: "Pesas", icon: "🏋", color: "#F59E0B" },
  { id: "yoga", label: "Yoga", icon: "🧘", color: "#8B5CF6" },
  { id: "walking", label: "Caminata", icon: "🚶", color: "#6366F1" },
  { id: "hiit", label: "HIIT", icon: "⚡", color: "#EF4444" },
  { id: "stretch", label: "Estiramiento", icon: "🤸", color: "#EC4899" }
];

var INTENSITY = [
  { id: "low", label: "Baja", color: "#10B981" },
  { id: "medium", label: "Media", color: "#F59E0B" },
  { id: "high", label: "Alta", color: "#EF4444" }
];

var DAYS_SHORT = ["L", "M", "X", "J", "V", "S", "D"];

var typeMap = {};
TYPES.forEach(function(t) { typeMap[t.id] = t; });

var intMap = {};
INTENSITY.forEach(function(i) { intMap[i.id] = i; });

var seed = [
  { id: 1, type: "running", dur: 30, intensity: "medium", date: "2026-03-23", note: "Trote matutino" },
  { id: 2, type: "weights", dur: 45, intensity: "high", date: "2026-03-22", note: "Dia de piernas" },
  { id: 3, type: "yoga", dur: 60, intensity: "low", date: "2026-03-21", note: "Relajacion" },
  { id: 4, type: "cycling", dur: 40, intensity: "medium", date: "2026-03-20", note: "" },
  { id: 5, type: "swimming", dur: 35, intensity: "high", date: "2026-03-19", note: "Intervalos" },
  { id: 6, type: "running", dur: 25, intensity: "low", date: "2026-03-18", note: "" },
  { id: 7, type: "hiit", dur: 20, intensity: "high", date: "2026-03-17", note: "Circuito" }
];

var seedRem = [
  { id: 1, time: "07:00", days: [0, 2, 4], type: "running", active: true },
  { id: 2, time: "18:00", days: [1, 3], type: "weights", active: true }
];

function reducer(s, a) {
  switch (a.type) {
    case "ADD":
      return {
        acts: [Object.assign({}, a.p, { id: s.nid }), ...s.acts],
        rems: s.rems,
        nid: s.nid + 1,
        nrid: s.nrid
      };
    case "DEL":
      return {
        acts: s.acts.filter(function(x) { return x.id !== a.p; }),
        rems: s.rems,
        nid: s.nid,
        nrid: s.nrid
      };
    case "ADD_REM":
      return {
        acts: s.acts,
        rems: s.rems.concat([Object.assign({}, a.p, { id: s.nrid })]),
        nid: s.nid,
        nrid: s.nrid + 1
      };
    case "TOG_REM":
      return {
        acts: s.acts,
        rems: s.rems.map(function(r) {
          if (r.id === a.p) return Object.assign({}, r, { active: !r.active });
          return r;
        }),
        nid: s.nid,
        nrid: s.nrid
      };
    case "DEL_REM":
      return {
        acts: s.acts,
        rems: s.rems.filter(function(r) { return r.id !== a.p; }),
        nid: s.nid,
        nrid: s.nrid
      };
    default:
      return s;
  }
}

function Badge(props) {
  return React.createElement("span", {
    style: {
      background: props.bg, color: props.fg, padding: "2px 10px",
      borderRadius: 20, fontSize: 11, fontWeight: 600
    }
  }, props.children);
}

function Btn(props) {
  var bg = "#F3F4F6";
  var col = "#374151";
  if (props.primary) {
    bg = props.disabled ? "#9CA3AF" : "linear-gradient(135deg,#10B981,#059669)";
    col = "#fff";
  }
  return React.createElement("button", {
    disabled: props.disabled,
    onClick: props.onClick,
    style: Object.assign({
      padding: props.small ? "8px 16px" : "12px 20px",
      borderRadius: 12, border: "none", fontWeight: 600,
      fontSize: props.small ? 13 : 14,
      cursor: props.disabled ? "default" : "pointer",
      width: props.full ? "100%" : "auto",
      background: bg, color: col, transition: "all .2s"
    }, props.style || {})
  }, props.children);
}

function Card(props) {
  return React.createElement("div", {
    style: Object.assign({
      background: "#fff", borderRadius: 16, padding: 16,
      boxShadow: "0 1px 4px rgba(0,0,0,.06)"
    }, props.style || {})
  }, props.children);
}

function ToastMsg(props) {
  return React.createElement("div", {
    style: {
      position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)",
      zIndex: 999, background: "#10B981", color: "#fff",
      padding: "10px 24px", borderRadius: 12, fontSize: 13, fontWeight: 600,
      boxShadow: "0 4px 16px rgba(0,0,0,.15)"
    }
  }, props.msg);
}

/* ========== PANTALLA INICIO ========== */
function HomeScreen(props) {
  var state = props.state;
  var setTab = props.setTab;
  var todayActs = state.acts.filter(function(a) { return a.date === "2026-03-23"; });
  var todayMin = todayActs.reduce(function(s, a) { return s + a.dur; }, 0);
  var weekMin = state.acts.reduce(function(s, a) { return s + a.dur; }, 0);

  var weekData = [];
  var idx;
  for (idx = 6; idx >= 0; idx--) {
    var d = new Date(2026, 2, 23 - idx);
    var ds = d.toISOString().slice(0, 10);
    var mn = state.acts.filter(function(a) { return a.date === ds; }).reduce(function(s, a) { return s + a.dur; }, 0);
    weekData.push({ day: DAYS_SHORT[(d.getDay() + 6) % 7], min: mn, active: idx === 0 });
  }
  var maxMin = 1;
  weekData.forEach(function(wd) { if (wd.min > maxMin) maxMin = wd.min; });

  return (
    <div>
      <div style={{ padding: "24px 20px 20px", background: "linear-gradient(135deg,#10B981,#047857)", color: "#fff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ margin: 0, fontSize: 13, opacity: 0.8 }}>Bienvenido a</p>
            <h1 style={{ margin: "2px 0 0", fontSize: 26, fontWeight: 800 }}>FitLog</h1>
          </div>
          <div style={{ background: "rgba(255,255,255,.18)", borderRadius: 16, padding: "8px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 800 }}>7</div>
            <div style={{ fontSize: 10, opacity: 0.9 }}>dias racha</div>
          </div>
        </div>
      </div>
      <div style={{ padding: "16px 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          {[
            { l: "Hoy", v: todayMin > 0 ? todayMin + " min" : "--", icon: "🎯" },
            { l: "Semana", v: weekMin + " min", icon: "📅" },
            { l: "Sesiones", v: state.acts.length, icon: "💪" }
          ].map(function(c, i) {
            return (
              <div key={i} style={{ background: "#F0FDF4", borderRadius: 14, padding: "14px 8px", textAlign: "center" }}>
                <div style={{ fontSize: 18 }}>{c.icon}</div>
                <div style={{ fontSize: 17, fontWeight: 700, color: "#065F46", marginTop: 4 }}>{c.v}</div>
                <div style={{ fontSize: 11, color: "#6B7280" }}>{c.l}</div>
              </div>
            );
          })}
        </div>

        <Card style={{ marginTop: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 12 }}>Actividad semanal</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 90 }}>
            {weekData.map(function(wd, i) {
              var barH = wd.min > 0 ? Math.max((wd.min / maxMin) * 60, 8) : 4;
              var barBg = wd.active ? "linear-gradient(180deg,#10B981,#059669)" : (wd.min > 0 ? "#A7F3D0" : "#E5E7EB");
              return (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <span style={{ fontSize: 10, color: "#6B7280", fontWeight: 600 }}>{wd.min > 0 ? wd.min : ""}</span>
                  <div style={{ width: "100%", borderRadius: 6, height: barH, background: barBg }} />
                  <span style={{ fontSize: 10, color: wd.active ? "#10B981" : "#9CA3AF", fontWeight: 600 }}>{wd.day}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Btn primary full onClick={function() { setTab("register"); }} style={{ marginTop: 16 }}>+ Registrar actividad</Btn>

        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 10 }}>Ultimas actividades</div>
          {state.acts.slice(0, 4).map(function(a) {
            var t = typeMap[a.type];
            var intData = intMap[a.intensity];
            return (
              <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #F3F4F6" }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: t.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{t.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>{t.label}</div>
                  <div style={{ fontSize: 12, color: "#9CA3AF" }}>{a.date} - {a.dur} min</div>
                </div>
                <Badge bg={intData.color + "18"} fg={intData.color}>{intData.label}</Badge>
              </div>
            );
          })}
        </div>
        <div style={{ textAlign: "center", marginTop: 12 }}>
          <span onClick={function() { setTab("stats"); }} style={{ fontSize: 13, color: "#10B981", fontWeight: 600, cursor: "pointer" }}>Ver todo el progreso</span>
        </div>
      </div>
    </div>
  );
}

/* ========== PANTALLA REGISTRAR ========== */
function RegisterScreen(props) {
  var dispatch = props.dispatch;
  var setTab = props.setTab;
  var typeState = useState(null);
  var selectedType = typeState[0];
  var setSelectedType = typeState[1];
  var durState = useState("");
  var dur = durState[0];
  var setDur = durState[1];
  var intState = useState(null);
  var intVal = intState[0];
  var setIntVal = intState[1];
  var noteState = useState("");
  var note = noteState[0];
  var setNote = noteState[1];
  var errsState = useState({});
  var errs = errsState[0];
  var setErrs = errsState[1];
  var toastState = useState(null);
  var toast = toastState[0];
  var setToast = toastState[1];
  var autoState = useState(false);
  var autoSync = autoState[0];
  var setAutoSync = autoState[1];

  function validate() {
    var e = {};
    if (!selectedType) e.type = "Selecciona un tipo de ejercicio";
    if (!dur || isNaN(dur) || Number(dur) <= 0) e.dur = "Ingresa una duracion valida (> 0 min)";
    if (Number(dur) > 480) e.dur = "La duracion no puede exceder 480 min";
    if (!intVal) e.intensity = "Selecciona una intensidad";
    setErrs(e);
    return Object.keys(e).length === 0;
  }

  function submit() {
    if (!validate()) return;
    dispatch({
      type: "ADD",
      p: { type: selectedType, dur: Number(dur), intensity: intVal, date: "2026-03-23", note: note }
    });
    setToast("Actividad registrada con exito!");
    setTimeout(function() { setToast(null); setTab("home"); }, 1200);
  }

  return (
    <div>
      {toast ? <ToastMsg msg={toast} /> : null}
      <div style={{ padding: "24px 20px 16px", background: "linear-gradient(135deg,#10B981,#047857)", color: "#fff" }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>Registrar Actividad</h1>
        <p style={{ margin: "4px 0 0", fontSize: 13, opacity: 0.85 }}>Completa los datos de tu ejercicio</p>
      </div>
      <div style={{ padding: "16px 20px" }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>Tipo de ejercicio *</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8, marginTop: 8 }}>
          {TYPES.map(function(t) {
            var sel = selectedType === t.id;
            return (
              <div key={t.id} onClick={function() { setSelectedType(t.id); setErrs(function(prev) { var n = Object.assign({}, prev); delete n.type; return n; }); }}
                style={{
                  padding: "12px 4px", borderRadius: 14, textAlign: "center", cursor: "pointer",
                  background: sel ? t.color + "18" : "#F9FAFB",
                  border: sel ? "2px solid " + t.color : "2px solid transparent",
                  boxShadow: sel ? "0 0 0 2px " + t.color + "30" : "none"
                }}>
                <div style={{ fontSize: 22 }}>{t.icon}</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: sel ? t.color : "#6B7280", marginTop: 2 }}>{t.label}</div>
              </div>
            );
          })}
        </div>
        {errs.type ? <p style={{ color: "#EF4444", fontSize: 12, margin: "6px 0 0" }}>⚠ {errs.type}</p> : null}

        <div style={{ marginTop: 18 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>Duracion (minutos) *</label>
          <input value={dur} onChange={function(e) { setDur(e.target.value.replace(/[^0-9]/g, "")); setErrs(function(prev) { var n = Object.assign({}, prev); delete n.dur; return n; }); }}
            placeholder="Ej: 30" style={{
              width: "100%", padding: "12px 14px", borderRadius: 12,
              border: errs.dur ? "2px solid #EF4444" : "1.5px solid #E5E7EB",
              fontSize: 15, marginTop: 6, outline: "none", boxSizing: "border-box"
            }} />
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            {[15, 30, 45, 60].map(function(v) {
              return (
                <span key={v} onClick={function() { setDur(String(v)); setErrs(function(prev) { var n = Object.assign({}, prev); delete n.dur; return n; }); }}
                  style={{
                    padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
                    background: dur === String(v) ? "#10B981" : "#F3F4F6",
                    color: dur === String(v) ? "#fff" : "#6B7280"
                  }}>{v} min</span>
              );
            })}
          </div>
          {errs.dur ? <p style={{ color: "#EF4444", fontSize: 12, margin: "6px 0 0" }}>⚠ {errs.dur}</p> : null}
        </div>

        <div style={{ marginTop: 18 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>Intensidad *</label>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            {INTENSITY.map(function(item) {
              var sel = intVal === item.id;
              return (
                <div key={item.id} onClick={function() { setIntVal(item.id); setErrs(function(prev) { var n = Object.assign({}, prev); delete n.intensity; return n; }); }}
                  style={{
                    flex: 1, padding: "12px 0", borderRadius: 12, textAlign: "center", cursor: "pointer",
                    background: sel ? item.color + "18" : "#F9FAFB",
                    border: sel ? "2px solid " + item.color : "2px solid transparent",
                    color: sel ? item.color : "#6B7280", fontWeight: 600, fontSize: 13
                  }}>{item.label}</div>
              );
            })}
          </div>
          {errs.intensity ? <p style={{ color: "#EF4444", fontSize: 12, margin: "6px 0 0" }}>⚠ {errs.intensity}</p> : null}
        </div>

        <div style={{ marginTop: 18, display: "flex", alignItems: "center", justifyContent: "space-between", background: "#F0FDF4", borderRadius: 12, padding: "12px 14px" }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#065F46" }}>Registro automatico</div>
            <div style={{ fontSize: 11, color: "#6B7280" }}>Sincronizar con wearable</div>
          </div>
          <div onClick={function() { setAutoSync(!autoSync); }} style={{
            width: 44, height: 24, borderRadius: 12, cursor: "pointer",
            background: autoSync ? "#10B981" : "#D1D5DB", position: "relative"
          }}>
            <div style={{ width: 20, height: 20, borderRadius: 10, background: "#fff", position: "absolute", top: 2, left: autoSync ? 22 : 2, transition: "left .2s", boxShadow: "0 1px 3px rgba(0,0,0,.2)" }} />
          </div>
        </div>

        <div style={{ marginTop: 18 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>Nota (opcional)</label>
          <textarea value={note} onChange={function(e) { setNote(e.target.value); }} placeholder="Como te sentiste?"
            rows={2} style={{
              width: "100%", padding: "12px 14px", borderRadius: 12, border: "1.5px solid #E5E7EB",
              fontSize: 14, marginTop: 6, resize: "none", outline: "none", fontFamily: "inherit", boxSizing: "border-box"
            }} />
        </div>

        <Btn primary full onClick={submit} style={{ marginTop: 20 }}>Guardar actividad</Btn>
      </div>
    </div>
  );
}

/* ========== PANTALLA ESTADISTICAS ========== */
function StatsScreen(props) {
  var acts = props.state.acts;
  var totalMin = acts.reduce(function(s, a) { return s + a.dur; }, 0);
  var avgMin = acts.length ? Math.round(totalMin / acts.length) : 0;

  var typeCounts = {};
  acts.forEach(function(a) { typeCounts[a.type] = (typeCounts[a.type] || 0) + a.dur; });
  var sorted = Object.entries(typeCounts).sort(function(a, b) { return b[1] - a[1]; });
  var maxDur = sorted.length ? sorted[0][1] : 1;

  var intCounts = { low: 0, medium: 0, high: 0 };
  acts.forEach(function(a) { intCounts[a.intensity] = (intCounts[a.intensity] || 0) + a.dur; });

  var weekData = [];
  var idx;
  for (idx = 6; idx >= 0; idx--) {
    var d = new Date(2026, 2, 23 - idx);
    var ds = d.toISOString().slice(0, 10);
    var mn = acts.filter(function(a) { return a.date === ds; }).reduce(function(s, a) { return s + a.dur; }, 0);
    weekData.push({ day: DAYS_SHORT[(d.getDay() + 6) % 7], min: mn });
  }
  var wMax = 1;
  weekData.forEach(function(wd) { if (wd.min > wMax) wMax = wd.min; });

  return (
    <div>
      <div style={{ padding: "24px 20px 16px", background: "linear-gradient(135deg,#10B981,#047857)", color: "#fff" }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>📊 Mi Progreso</h1>
        <p style={{ margin: "4px 0 0", fontSize: 13, opacity: 0.85 }}>Estadisticas de tu actividad fisica</p>
      </div>
      <div style={{ padding: "16px 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[
            { l: "Tiempo total", v: totalMin + " min", icon: "⏱", bg: "#F0FDF4" },
            { l: "Promedio/sesion", v: avgMin + " min", icon: "📈", bg: "#EFF6FF" },
            { l: "Total sesiones", v: acts.length, icon: "#", bg: "#FFF7ED" },
            { l: "Racha actual", v: "7 dias", icon: "🔥", bg: "#FEF2F2" }
          ].map(function(c, i) {
            return (
              <div key={i} style={{ background: c.bg, borderRadius: 14, padding: 14 }}>
                <div style={{ fontSize: 18 }}>{c.icon}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: "#111827", marginTop: 4 }}>{c.v}</div>
                <div style={{ fontSize: 11, color: "#6B7280" }}>{c.l}</div>
              </div>
            );
          })}
        </div>

        <Card style={{ marginTop: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 14 }}>Minutos por dia</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 100 }}>
            {weekData.map(function(wd, i) {
              var barH = wd.min > 0 ? Math.max((wd.min / wMax) * 70, 6) : 4;
              return (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <span style={{ fontSize: 10, color: "#374151", fontWeight: 600 }}>{wd.min > 0 ? wd.min : ""}</span>
                  <div style={{ width: "100%", borderRadius: 6, height: barH, background: wd.min > 0 ? "linear-gradient(180deg,#10B981,#059669)" : "#E5E7EB" }} />
                  <span style={{ fontSize: 10, color: "#6B7280", fontWeight: 600 }}>{wd.day}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card style={{ marginTop: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 12 }}>Por tipo de ejercicio</div>
          {sorted.map(function(entry) {
            var tid = entry[0];
            var min = entry[1];
            var t = typeMap[tid];
            return (
              <div key={tid} style={{ marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <span style={{ fontSize: 13 }}>{t.icon} {t.label}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "#6B7280" }}>{min} min</span>
                </div>
                <div style={{ height: 8, borderRadius: 4, background: "#F3F4F6" }}>
                  <div style={{ height: 8, borderRadius: 4, background: t.color, width: (min / maxDur) * 100 + "%" }} />
                </div>
              </div>
            );
          })}
        </Card>

        <Card style={{ marginTop: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 12 }}>Por intensidad</div>
          <div style={{ display: "flex", gap: 8 }}>
            {INTENSITY.map(function(item) {
              var pct = totalMin > 0 ? Math.round((intCounts[item.id] / totalMin) * 100) : 0;
              return (
                <div key={item.id} style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ width: 56, height: 56, borderRadius: 28, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", background: "conic-gradient(" + item.color + " " + (pct * 3.6) + "deg, #F3F4F6 0deg)" }}>
                    <div style={{ width: 40, height: 40, borderRadius: 20, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: item.color }}>{pct}%</div>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#6B7280", marginTop: 6 }}>{item.label}</div>
                </div>
              );
            })}
          </div>
        </Card>

        <div style={{ marginTop: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 10 }}>Historial completo</div>
          {acts.map(function(a) {
            var t = typeMap[a.type];
            var intData = intMap[a.intensity];
            return (
              <div key={a.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #F3F4F6" }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: t.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{t.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{t.label}</div>
                  <div style={{ fontSize: 11, color: "#9CA3AF" }}>{a.date} - {a.dur} min{a.note ? " - " + a.note : ""}</div>
                </div>
                <Badge bg={intData.color + "18"} fg={intData.color}>{intData.label}</Badge>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ========== PANTALLA RECORDATORIOS ========== */
function RemindersScreen(props) {
  var state = props.state;
  var dispatch = props.dispatch;
  var addState = useState(false);
  var adding = addState[0];
  var setAdding = addState[1];
  var timeState = useState("07:00");
  var time = timeState[0];
  var setTime = timeState[1];
  var daysState = useState([]);
  var days = daysState[0];
  var setDays = daysState[1];
  var rtState = useState("running");
  var rType = rtState[0];
  var setRType = rtState[1];
  var toastState = useState(null);
  var toast = toastState[0];
  var setToast = toastState[1];
  var errsState = useState({});
  var errs = errsState[0];
  var setErrs = errsState[1];

  function toggleDay(d) {
    setDays(function(prev) {
      if (prev.indexOf(d) !== -1) return prev.filter(function(x) { return x !== d; });
      return prev.concat([d]);
    });
  }

  function save() {
    var e = {};
    if (days.length === 0) e.days = "Selecciona al menos un dia";
    setErrs(e);
    if (Object.keys(e).length > 0) return;
    dispatch({ type: "ADD_REM", p: { time: time, days: days.slice().sort(), type: rType, active: true } });
    setAdding(false);
    setDays([]);
    setTime("07:00");
    setToast("Recordatorio creado!");
    setTimeout(function() { setToast(null); }, 1500);
  }

  return (
    <div>
      {toast ? <ToastMsg msg={toast} /> : null}
      <div style={{ padding: "24px 20px 16px", background: "linear-gradient(135deg,#10B981,#047857)", color: "#fff" }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>🔔 Recordatorios</h1>
        <p style={{ margin: "4px 0 0", fontSize: 13, opacity: 0.85 }}>No olvides tus sesiones de ejercicio</p>
      </div>
      <div style={{ padding: "16px 20px" }}>
        {state.rems.length === 0 && !adding ? (
          <div style={{ textAlign: "center", padding: 40, color: "#9CA3AF" }}>
            <div style={{ fontSize: 40 }}>🔕</div>
            <p style={{ fontSize: 14 }}>Aun no tienes recordatorios</p>
          </div>
        ) : null}

        {state.rems.map(function(r) {
          var t = typeMap[r.type];
          return (
            <Card key={r.id} style={{ marginBottom: 10, opacity: r.active ? 1 : 0.5 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ fontSize: 28 }}>{t.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 22, fontWeight: 700, color: "#111827" }}>{r.time}</div>
                  <div style={{ fontSize: 12, color: "#6B7280" }}>{t.label} - {r.days.map(function(d) { return DAYS_SHORT[d]; }).join(", ")}</div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <div onClick={function() { dispatch({ type: "TOG_REM", p: r.id }); }} style={{
                    width: 44, height: 24, borderRadius: 12, cursor: "pointer",
                    background: r.active ? "#10B981" : "#D1D5DB", position: "relative"
                  }}>
                    <div style={{ width: 20, height: 20, borderRadius: 10, background: "#fff", position: "absolute", top: 2, left: r.active ? 22 : 2, transition: "left .2s", boxShadow: "0 1px 3px rgba(0,0,0,.2)" }} />
                  </div>
                  <span onClick={function() { dispatch({ type: "DEL_REM", p: r.id }); }} style={{ cursor: "pointer", fontSize: 18, color: "#EF4444" }}>X</span>
                </div>
              </div>
            </Card>
          );
        })}

        {adding ? (
          <Card style={{ marginTop: 12, border: "2px solid #10B981" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 12 }}>Nuevo recordatorio</div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#374151" }}>Hora</label>
            <input type="time" value={time} onChange={function(e) { setTime(e.target.value); }} style={{
              width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E5E7EB", fontSize: 16, marginTop: 4, boxSizing: "border-box"
            }} />
            <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", marginTop: 12, display: "block" }}>Dias *</label>
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              {DAYS_SHORT.map(function(d, i) {
                var sel = days.indexOf(i) !== -1;
                return (
                  <div key={i} onClick={function() { toggleDay(i); }} style={{
                    width: 36, height: 36, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, fontWeight: 700, cursor: "pointer",
                    background: sel ? "#10B981" : "#F3F4F6", color: sel ? "#fff" : "#6B7280"
                  }}>{d}</div>
                );
              })}
            </div>
            {errs.days ? <p style={{ color: "#EF4444", fontSize: 12, margin: "6px 0 0" }}>⚠ {errs.days}</p> : null}
            <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", marginTop: 12, display: "block" }}>Tipo de ejercicio</label>
            <select value={rType} onChange={function(e) { setRType(e.target.value); }} style={{
              width: "100%", padding: "10px 12px", borderRadius: 10, border: "1.5px solid #E5E7EB", fontSize: 14, marginTop: 4, boxSizing: "border-box"
            }}>
              {TYPES.map(function(t) {
                return <option key={t.id} value={t.id}>{t.icon} {t.label}</option>;
              })}
            </select>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <Btn small onClick={function() { setAdding(false); setErrs({}); }} style={{ flex: 1 }}>Cancelar</Btn>
              <Btn small primary onClick={save} style={{ flex: 1 }}>Guardar</Btn>
            </div>
          </Card>
        ) : null}

        {!adding ? <Btn primary full onClick={function() { setAdding(true); }} style={{ marginTop: 16 }}>+ Nuevo recordatorio</Btn> : null}
      </div>
    </div>
  );
}

/* ========== APP PRINCIPAL ========== */
function App() {
  var tabState = useState("home");
  var tab = tabState[0];
  var setTab = tabState[1];
  var stateAndDispatch = useReducer(reducer, { acts: seed, rems: seedRem, nid: 8, nrid: 3 });
  var state = stateAndDispatch[0];
  var dispatch = stateAndDispatch[1];

  var navItems = [
    { id: "home", l: "Inicio", icon: "🏠" },
    { id: "register", l: "Registrar", icon: "+" },
    { id: "stats", l: "Progreso", icon: "📊" },
    { id: "reminders", l: "Recordar", icon: "🔔" }
  ];

  return (
    <div style={{
      maxWidth: 400, margin: "0 auto", background: "#FAFAFA", minHeight: "100vh",
      display: "flex", flexDirection: "column",
      fontFamily: "-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif",
      position: "relative", borderRadius: 20, overflow: "hidden",
      boxShadow: "0 4px 24px rgba(0,0,0,.1)"
    }}>
      <div style={{ flex: 1, overflowY: "auto" }}>
        {tab === "home" ? <HomeScreen state={state} setTab={setTab} /> : null}
        {tab === "register" ? <RegisterScreen dispatch={dispatch} setTab={setTab} /> : null}
        {tab === "stats" ? <StatsScreen state={state} /> : null}
        {tab === "reminders" ? <RemindersScreen state={state} dispatch={dispatch} /> : null}
      </div>
      <div style={{ display: "flex", borderTop: "1px solid #E5E7EB", background: "#fff" }}>
        {navItems.map(function(item) {
          var active = tab === item.id;
          return (
            <button key={item.id} onClick={function() { setTab(item.id); }} style={{
              flex: 1, padding: "10px 0 8px", border: "none", background: "none", cursor: "pointer",
              color: active ? "#10B981" : "#9CA3AF",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
              borderTop: active ? "2.5px solid #10B981" : "2.5px solid transparent"
            }}>
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <span style={{ fontSize: 10, fontWeight: 600 }}>{item.l}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default App;