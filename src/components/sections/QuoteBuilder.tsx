"use client";

import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  Copy,
  MessageCircle,
  RotateCcw,
} from "lucide-react";
import { businessInfo } from "@/data/business";
import { formatQuoteMessage, buildWhatsAppQuoteUrl } from "@/lib/quote-channel";
import type {
  DeliveryMethod,
  PartConditionPreference,
  QuoteDraft,
  YardVehicle,
} from "@/types/catalog";

interface QuoteBuilderProps {
  vehicles: YardVehicle[];
}

interface FieldErrors {
  brand?: string;
  model?: string;
  partName?: string;
}

export function QuoteBuilder({ vehicles }: QuoteBuilderProps) {
  const searchParams = useSearchParams();
  const initialVehicleSlug = searchParams.get("vehiculo") ?? "";
  const paramBrand = searchParams.get("marca") ?? "";
  const paramModel = searchParams.get("modelo") ?? "";
  const paramYear = searchParams.get("anio") ?? "";
  const paramPart = searchParams.get("pieza") ?? "";

  const matchedVehicle = vehicles.find((v) => v.slug === initialVehicleSlug);

  const [brand, setBrand] = useState(matchedVehicle?.brand ?? paramBrand);
  const [model, setModel] = useState(matchedVehicle?.model ?? paramModel);
  const [year, setYear] = useState(paramYear);
  const [partName, setPartName] = useState(paramPart);
  const [condition, setCondition] = useState<PartConditionPreference>("Cualquiera");
  const [delivery, setDelivery] = useState<DeliveryMethod>("Recoger en Torreón");
  const [cityOrState, setCityOrState] = useState("");
  const [notes, setNotes] = useState("");
  const [copied, setCopied] = useState(false);

  const [touched, setTouched] = useState<Record<keyof FieldErrors, boolean>>({
    brand: false,
    model: false,
    partName: false,
  });
  const [submitted, setSubmitted] = useState(false);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const errors: FieldErrors = useMemo(() => {
    const next: FieldErrors = {};
    if (!brand.trim()) next.brand = "Escribe la marca del vehículo.";
    if (!model.trim()) next.model = "Escribe el modelo del vehículo.";
    if (!partName.trim()) next.partName = "Escribe la pieza que buscas.";
    return next;
  }, [brand, model, partName]);

  const errorEntries = useMemo(() => {
    const list: Array<{ id: string; message: string }> = [];
    if (errors.brand) list.push({ id: "q-brand", message: errors.brand });
    if (errors.model) list.push({ id: "q-model", message: errors.model });
    if (errors.partName) list.push({ id: "q-part", message: errors.partName });
    return list;
  }, [errors]);

  const draft: QuoteDraft = useMemo(
    () => ({
      brand,
      model,
      year,
      partName,
      condition,
      delivery,
      cityOrState,
      notes,
    }),
    [brand, model, year, partName, condition, delivery, cityOrState, notes],
  );

  const previewMessage = useMemo(() => formatQuoteMessage(draft), [draft]);
  const whatsappUrl = useMemo(() => buildWhatsAppQuoteUrl(draft), [draft]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setTouched({ brand: true, model: true, partName: true });

    if (errorEntries.length > 0) {
      window.setTimeout(() => {
        errorSummaryRef.current?.focus();
      }, 0);
      return;
    }

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(previewMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setBrand("");
    setModel("");
    setYear("");
    setPartName("");
    setCondition("Cualquiera");
    setDelivery("Recoger en Torreón");
    setCityOrState("");
    setNotes("");
    setTouched({ brand: false, model: false, partName: false });
    setSubmitted(false);
  };

  const showBrandError = (touched.brand || submitted) && Boolean(errors.brand);
  const showModelError = (touched.model || submitted) && Boolean(errors.model);
  const showPartError = (touched.partName || submitted) && Boolean(errors.partName);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-sand-deep bg-white p-5 sm:p-7 lg:col-span-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand pb-4">
          <h2 className="font-display-tight text-2xl font-bold text-workshop">
            Datos de tu pieza
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-muted hover:bg-sand hover:text-workshop"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Limpiar
          </button>
        </div>

        {submitted && errorEntries.length > 0 && (
          <div
            ref={errorSummaryRef}
            role="alert"
            tabIndex={-1}
            aria-labelledby="quote-error-summary-title"
            className="rounded-lg border border-burgundy bg-burgundy-soft p-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-burgundy"
                aria-hidden="true"
              />
              <div>
                <h3
                  id="quote-error-summary-title"
                  className="text-sm font-semibold text-burgundy"
                >
                  Faltan datos para armar el mensaje:
                </h3>
                <ul className="mt-1.5 space-y-1 text-sm text-burgundy">
                  {errorEntries.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="underline underline-offset-2 hover:text-workshop"
                      >
                        {item.message}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="q-brand"
              className="mb-1.5 block text-sm font-medium text-workshop"
            >
              Marca *
            </label>
            <input
              id="q-brand"
              type="text"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, brand: true }))}
              aria-invalid={showBrandError}
              aria-describedby={showBrandError ? "q-brand-error" : undefined}
              placeholder="Ej. Ford"
              className={`min-h-[44px] w-full rounded-lg border bg-cream px-3 py-2.5 text-sm text-workshop focus:outline-none ${
                showBrandError
                  ? "border-burgundy"
                  : "border-sand-deep focus:border-burgundy"
              }`}
            />
            {showBrandError && (
              <p id="q-brand-error" className="mt-1 text-xs font-medium text-burgundy">
                {errors.brand}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="q-model"
              className="mb-1.5 block text-sm font-medium text-workshop"
            >
              Modelo *
            </label>
            <input
              id="q-model"
              type="text"
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, model: true }))}
              aria-invalid={showModelError}
              aria-describedby={showModelError ? "q-model-error" : undefined}
              placeholder="Ej. Fiesta"
              className={`min-h-[44px] w-full rounded-lg border bg-cream px-3 py-2.5 text-sm text-workshop focus:outline-none ${
                showModelError
                  ? "border-burgundy"
                  : "border-sand-deep focus:border-burgundy"
              }`}
            />
            {showModelError && (
              <p id="q-model-error" className="mt-1 text-xs font-medium text-burgundy">
                {errors.model}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="q-year"
              className="mb-1.5 block text-sm font-medium text-workshop"
            >
              Año
            </label>
            <input
              id="q-year"
              type="text"
              inputMode="numeric"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Ej. 2016"
              className="min-h-[44px] w-full rounded-lg border border-sand-deep bg-cream px-3 py-2.5 text-sm text-workshop focus:border-burgundy focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="q-part"
            className="mb-1.5 block text-sm font-medium text-workshop"
          >
            Pieza que buscas *
          </label>
          <input
            id="q-part"
            type="text"
            required
            value={partName}
            onChange={(e) => setPartName(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, partName: true }))}
            aria-invalid={showPartError}
            aria-describedby={showPartError ? "q-part-error" : undefined}
            placeholder="Ej. Faro delantero piloto, computadora, alternador"
            className={`min-h-[44px] w-full rounded-lg border bg-cream px-3 py-2.5 text-sm text-workshop focus:outline-none ${
              showPartError
                ? "border-burgundy"
                : "border-sand-deep focus:border-burgundy"
            }`}
          />
          {showPartError && (
            <p id="q-part-error" className="mt-1 text-xs font-medium text-burgundy">
              {errors.partName}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-workshop">
              Condición
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {(["Cualquiera", "Nueva", "Usada"] as PartConditionPreference[]).map(
                (option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={condition === option}
                    onClick={() => setCondition(option)}
                    className={`min-h-[44px] rounded-lg border px-2 py-2 text-sm font-medium transition-colors duration-150 ${
                      condition === option
                        ? "border-burgundy bg-burgundy text-cream"
                        : "border-sand-deep bg-cream text-workshop hover:bg-sand"
                    }`}
                  >
                    {option}
                  </button>
                ),
              )}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-workshop">
              Entrega
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  "Recoger en Torreón",
                  "Envío por paquetería",
                ] as DeliveryMethod[]
              ).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={delivery === option}
                  onClick={() => setDelivery(option)}
                  className={`min-h-[44px] rounded-lg border px-2 py-2 text-sm font-medium transition-colors duration-150 ${
                    delivery === option
                      ? "border-workshop bg-workshop text-cream"
                      : "border-sand-deep bg-cream text-workshop hover:bg-sand"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        {delivery === "Envío por paquetería" && (
          <div>
            <label
              htmlFor="q-city"
              className="mb-1.5 block text-sm font-medium text-workshop"
            >
              Ciudad o estado destino
            </label>
            <input
              id="q-city"
              type="text"
              value={cityOrState}
              onChange={(e) => setCityOrState(e.target.value)}
              placeholder="Ej. Saltillo, Coahuila"
              className="min-h-[44px] w-full rounded-lg border border-sand-deep bg-cream px-3 py-2.5 text-sm text-workshop focus:border-burgundy focus:outline-none"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="q-notes"
            className="mb-1.5 block text-sm font-medium text-workshop"
          >
            Detalles extra (motor, lado o número de parte)
          </label>
          <textarea
            id="q-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ej. 1.6L estándar, lado copiloto"
            className="w-full rounded-lg border border-sand-deep bg-cream px-3 py-2.5 text-sm text-workshop focus:border-burgundy focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <button
            type="submit"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg bg-whatsapp px-6 py-3 text-base font-semibold text-white transition-colors duration-150 hover:bg-whatsapp-hover"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            Enviar por WhatsApp
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-sand-deep bg-cream px-5 py-3 text-sm font-semibold text-workshop transition-colors duration-150 hover:bg-sand"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-whatsapp" aria-hidden="true" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copiar mensaje
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-muted">
          Se abrirá un borrador hacia el {businessInfo.phoneDisplay}. Puedes
          adjuntar fotos de tu pieza ahí mismo; el precio y la disponibilidad se
          confirman en la conversación.
        </p>
      </form>

      <aside className="space-y-5 lg:col-span-5">
        <div className="rounded-xl bg-workshop p-5 text-cream sm:p-6">
          <h3 className="text-sm font-semibold text-cream">
            Vista previa del mensaje
          </h3>
          <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-workshop-elevated p-4 font-sans text-sm leading-relaxed text-cream/90">
            {previewMessage}
          </pre>
        </div>

        <div className="rounded-xl border border-sand-deep bg-white p-5 sm:p-6">
          <h3 className="text-base font-semibold text-workshop">
            Para confirmar más rápido
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>Indica lado piloto (izquierdo) o copiloto (derecho).</li>
            <li>En computadoras o módulos, manda foto de la etiqueta.</li>
            <li>Aclara si tu auto es estándar o automático cuando aplique.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
