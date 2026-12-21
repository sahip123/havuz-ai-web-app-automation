"use client";

import { useState } from "react";
import type { FormData } from "@/app/app/page";
import geo from "@/lib/geo-data.json";

interface Props { form: FormData; update: (d: Partial<FormData>) => void; }

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type?: string;
  hint?: string;
}

function Field({ label, value, onChange, placeholder, type = "text", hint }: FieldProps) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1.5"
        style={{ color: "var(--navy)" }}>
        {label}
      </label>
      {type === "textarea" ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          className="input-base resize-none"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="input-base"
        />
      )}
      {hint && (
        <p className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>{hint}</p>
      )}
    </div>
  );
}

interface Place { id: number; name: string; }

// İl/ilçe listesi forma gömülü: ayrı istek atılmaz, bağlantı sorununda liste boş kalmaz.
const provinces: Place[] = geo.provinces;
const districtsByProvince = geo.districts as Record<string, Place[]>;

/** Geri gelindiğinde "İlçe, İl" (veya sadece "İl") metninden seçimleri geri kurar. */
function parseCity(city: string): { provinceId: string; districtId: string } {
  const parts = city.split(",").map((s) => s.trim());
  const province = provinces.find((p) => p.name === parts[parts.length - 1]);
  if (!province) return { provinceId: "", districtId: "" };
  const district = parts.length > 1
    ? districtsByProvince[province.id]?.find((d) => d.name === parts[0])
    : undefined;
  return { provinceId: String(province.id), districtId: district ? String(district.id) : "" };
}

export default function StepContact({ form, update }: Props) {
  const [initial] = useState(() => parseCity(form.customerCity));
  const [provinceId, setProvinceId] = useState<string>(initial.provinceId);
  const [districtId, setDistrictId] = useState<string>(initial.districtId);
  const districts = districtsByProvince[provinceId] ?? [];

  const handleProvinceChange = (id: string) => {
    setProvinceId(id);
    setDistrictId("");
    const p = provinces.find((x) => String(x.id) === id);
    update({ customerCity: p ? p.name : "" });
  };

  const handleDistrictChange = (id: string) => {
    setDistrictId(id);
    const p = provinces.find((x) => String(x.id) === provinceId);
    const d = districts.find((x) => String(x.id) === id);
    if (p) update({ customerCity: d ? `${d.name}, ${p.name}` : p.name });
  };

  const selectCls = "input-base";

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest mb-1"
        style={{ color: "var(--gold)" }}>Son Adım</p>
      <h2 className="font-display text-2xl font-bold mb-1" style={{ color: "var(--navy)" }}>
        İletişim bilgileri
      </h2>
      <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
        Uzmanlarımız size özel teklifle geri dönecek.
      </p>

      <div className="flex flex-col gap-4">
        <Field
          label="Ad Soyad *"
          value={form.customerName}
          onChange={(v) => update({ customerName: v })}
          placeholder="Ahmet Yılmaz"
        />
        <Field
          label="Telefon *"
          value={form.customerPhone}
          onChange={(v) => update({ customerPhone: v })}
          placeholder="0532 123 45 67"
          type="tel"
          hint="Sizi bu numaradan arayacağız."
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: "var(--navy)" }}>
              İl *
            </label>
            <select
              className={selectCls}
              value={provinceId}
              onChange={(e) => handleProvinceChange(e.target.value)}
            >
              <option value="">İl seçin</option>
              {provinces.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1.5" style={{ color: "var(--navy)" }}>
              İlçe *
            </label>
            <select
              className={selectCls}
              value={districtId}
              disabled={!provinceId}
              onChange={(e) => handleDistrictChange(e.target.value)}
            >
              <option value="">
                {!provinceId ? "Önce il seçin" : "İlçe seçin"}
              </option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        </div>

        <Field
          label="Sokak / Cadde, Bina No *"
          value={form.customerAddress}
          onChange={(v) => update({ customerAddress: v })}
          placeholder="Örn: Küçüksu Caddesi, No:6/8"
          type="textarea"
        />
      </div>

      {/* Trust row */}
      <div className="flex items-center gap-4 mt-5 pt-4"
        style={{ borderTop: "1px solid var(--border-soft)" }}>
        {[
          { icon: "🔒", text: "Gizlilik korunur" },
          { icon: "📞", text: "Ücretsiz teklif" },
          { icon: "⚡", text: "24 saat içinde" },
        ].map((b) => (
          <div key={b.text} className="flex items-center gap-1.5">
            <span style={{ fontSize: "12px" }}>{b.icon}</span>
            <span className="text-xs" style={{ color: "var(--text-faint)" }}>{b.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}