import React, { useState } from 'react';
import { useAppStore } from '../../stores/useAppStore';
export const SettingsView: React.FC = () => {
  const { settings, updateSettings, exportBackupJSON, importBackupJSON } = useAppStore();
  const [msg, setMsg] = useState('');
  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className="text-2xl font-extrabold">Pengaturan</h1>
      <div className="soft-card p-4 space-y-3">
        <input className="input-field" value={settings.userName} onChange={(e) => updateSettings({ userName: e.target.value })} />
        <select className="input-field" value={settings.theme} onChange={(e) => updateSettings({ theme: e.target.value as any })}>
          <option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option>
        </select>
        <div className="flex gap-2">
          <button onClick={() => { const b = new Blob([exportBackupJSON()], { type: 'application/json' }); const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = 'tugasin-backup.json'; a.click(); URL.revokeObjectURL(u); setMsg('Backup diunduh.'); }} className="btn-primary">Export JSON</button>
          <label className="px-4 py-2 rounded-xl border cursor-pointer text-sm">Import JSON<input type="file" accept="application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => setMsg(importBackupJSON(String(r.result || '')).message); r.readAsText(f); }} /></label>
        </div>
        {msg && <p className="text-xs text-[#6D5DF6]">{msg}</p>}
      </div>
    </div>
  );
};
