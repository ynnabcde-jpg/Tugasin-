import React, { useState } from 'react';
import { Calculator } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';

/** Parser aritmatika sederhana tanpa eval() agar aman. */
function safeEvaluate(expr: string): string {
  const cleaned = expr.replace(/[^0-9.+\-*/()\s]/g, '').trim();
  if (!cleaned) return '0';
  try {
    const tokens = cleaned.match(/\d+(?:\.\d+)?|[()+\-*/]/g);
    if (!tokens) return 'Error';
    let pos = 0;
    const parseExpr = (): number => {
      let val = parseTerm();
      while (tokens[pos] === '+' || tokens[pos] === '-') {
        const op = tokens[pos++];
        val = op === '+' ? val + parseTerm() : val - parseTerm();
      }
      return val;
    };
    const parseTerm = (): number => {
      let val = parseFactor();
      while (tokens[pos] === '*' || tokens[pos] === '/') {
        const op = tokens[pos++];
        const r = parseFactor();
        val = op === '*' ? val * r : r === 0 ? NaN : val / r;
      }
      return val;
    };
    const parseFactor = (): number => {
      if (tokens[pos] === '(') {
        pos++;
        const v = parseExpr();
        pos++;
        return v;
      }
      if (tokens[pos] === '-') { pos++; return -parseFactor(); }
      return Number(tokens[pos++]);
    };
    const result = parseExpr();
    return Number.isFinite(result) ? String(Number(result.toPrecision(10))) : 'Tidak valid';
  } catch {
    return 'Error';
  }
}

export const CalculatorPage: React.FC = () => {
  const [expr, setExpr] = useState('');
  const [pctVal, setPctVal] = useState(20);
  const [pctOf, setPctOf] = useState(150);
  const [unitKind, setUnitKind] = useState<'length' | 'temp' | 'mass'>('length');
  const [unitVal, setUnitVal] = useState(100);

  const convertResult = () => {
    if (unitKind === 'length') return `${unitVal} cm = ${(unitVal / 100).toFixed(2)} m = ${(unitVal / 100000).toFixed(5)} km`;
    if (unitKind === 'mass') return `${unitVal} g = ${(unitVal / 1000).toFixed(3)} kg`;
    return `${unitVal} °C = ${((unitVal * 9) / 5 + 32).toFixed(1)} °F = ${(unitVal + 273.15).toFixed(2)} K`;
  };

  const keys = ['7','8','9','/','4','5','6','*','1','2','3','-','0','.','(',')','+'];

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <h1 className="font-display text-2xl font-extrabold flex items-center gap-2">
        <Calculator className="h-6 w-6 text-[#5B8FE0]" /> Kalkulator & Konversi
      </h1>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="card-glass rounded-3xl p-5 space-y-3">
          <h2 className="font-display text-base font-extrabold">Kalkulator Standar</h2>
          <input
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            placeholder="0"
            className="w-full rounded-2xl border border-[#D4DDF8] dark:border-[#3A4674] bg-white dark:bg-[#1A203A] px-4 py-3 text-right font-mono text-xl font-bold"
          />
          <div className="grid grid-cols-4 gap-2">
            {keys.map((k) => (
              <Button key={k} variant="secondary" onClick={() => setExpr((s) => s + k)}>{k}</Button>
            ))}
            <Button variant="danger" onClick={() => setExpr('')}>C</Button>
            <Button variant="secondary" onClick={() => setExpr((s) => s.slice(0, -1))}>⌫</Button>
            <Button variant="warm" onClick={() => setExpr(safeEvaluate(expr))}>=</Button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card-glass rounded-3xl p-5 space-y-3">
            <h2 className="font-display text-base font-extrabold">Persentase Cepat</h2>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Persen (%)" type="number" value={pctVal} onChange={(e) => setPctVal(Number(e.target.value))} />
              <Input label="Dari Nilai" type="number" value={pctOf} onChange={(e) => setPctOf(Number(e.target.value))} />
            </div>
            <p className="rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-3 text-sm font-extrabold text-center">
              {pctVal}% dari {pctOf} = {((pctVal / 100) * pctOf).toFixed(2)}
            </p>
          </div>

          <div className="card-glass rounded-3xl p-5 space-y-3">
            <h2 className="font-display text-base font-extrabold">Konversi Satuan</h2>
            <div className="grid grid-cols-2 gap-3">
              <Select label="Jenis" value={unitKind} onChange={(e) => setUnitKind(e.target.value as 'length' | 'temp' | 'mass')}>
                <option value="length">Panjang (cm)</option>
                <option value="mass">Massa (gram)</option>
                <option value="temp">Suhu (°C)</option>
              </Select>
              <Input label="Nilai" type="number" value={unitVal} onChange={(e) => setUnitVal(Number(e.target.value))} />
            </div>
            <p className="rounded-2xl bg-[#F5F8FF] dark:bg-[#232C4E] p-3 text-xs font-extrabold text-center">{convertResult()}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
