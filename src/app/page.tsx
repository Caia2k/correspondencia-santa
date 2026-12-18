"use client";

import { useEffect, useState } from "react";
import {
  Mail,
  Send,
  Sparkles,
  Stamp,
  Clock,
  MapPin,
  Inbox,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { CartaRegistro } from "@/lib/santa";

const MAX_CARTA = 500;

const SUGERENCIAS_RAPIDAS = [
  {
    etiqueta: "Agradecer por este año",
    texto:
      "Querido Santa, este año quiero darte las gracias por los buenos momentos con mi familia y amigos.",
  },
  {
    etiqueta: "Mi deseo de Navidad",
    texto:
      "Para esta Navidad mi mayor deseo es compartir salud, paz y alegría con las personas que quiero.",
  },
  {
    etiqueta: "Saludo a Rodolfo y elfos",
    texto:
      "¡Hola Santa! Mándale un abrazo enorme a Rodolfo y a todos los elfos que trabajan sin descanso en el taller.",
  },
  {
    etiqueta: "Promesa navideña",
    texto:
      "Prometo seguir esforzándome cada día y ayudar a quienes me rodean. ¡Te dejaré galletas y leche junto al árbol!",
  },
];

type TabBuzon = "postal" | "recientes";

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [tabActiva, setTabActiva] = useState<TabBuzon>("postal");
  const [postalActual, setPostalActual] = useState<CartaRegistro | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaRegistro[]>([]);

  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function cargarCartasRecientes() {
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { cartas?: CartaRegistro[] };
      if (Array.isArray(data.cartas)) {
        setCartasRecientes(data.cartas);
      }
    } catch {
      // Silencioso en carga inicial; se reintenta al enviar
    } finally {
      setCargandoRecientes(false);
    }
  }

  useEffect(() => {
    void cargarCartasRecientes();
  }, []);

  function aplicarSugerencia(textoSugerencia: string) {
    setError(null);
    setCarta((prev) => {
      const actual = prev.trim();
      if (!actual) return textoSugerencia.slice(0, MAX_CARTA);
      const combinado = `${actual} ${textoSugerencia}`;
      return combinado.slice(0, MAX_CARTA);
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const nombreTrim = nombre.trim();
    const ciudadTrim = ciudad.trim();
    const cartaTrim = carta.trim();

    if (!nombreTrim || !ciudadTrim || !cartaTrim) {
      setError("Completa tu nombre, tu ciudad y tu carta antes de enviarla.");
      return;
    }

    if (cartaTrim.length > MAX_CARTA) {
      setError(`Tu carta no puede superar los ${MAX_CARTA} caracteres.`);
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreTrim,
          ciudad: ciudadTrim,
          carta: cartaTrim,
        }),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: CartaRegistro;
        error?: string;
      };

      const respuestaTexto = data.respuesta ?? data.carta?.respuesta;

      if (!res.ok || !respuestaTexto) {
        setError(
          data.error ?? "No pudimos entregar tu carta. Intenta nuevamente."
        );
        return;
      }

      const nuevaPostal: CartaRegistro = data.carta ?? {
        id: crypto.randomUUID(),
        nombre: nombreTrim,
        ciudad: ciudadTrim,
        carta: cartaTrim,
        respuesta: respuestaTexto,
        creadaEn: new Date().toISOString(),
      };

      setPostalActual(nuevaPostal);
      setCartasRecientes((prev) => [nuevaPostal, ...prev].slice(0, 50));
      setCarta("");
    } catch {
      setError(
        "Ocurrió un problema de conexión con el Polo Norte. Intenta de nuevo."
      );
    } finally {
      setEnviando(false);
    }
  }

  function abrirPostalReciente(registro: CartaRegistro) {
    setPostalActual(registro);
    setTabActiva("postal");
  }

  const caracteresRestantes = MAX_CARTA - carta.length;

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Copos de nieve discretos en el fondo */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        {[
          { left: "3%", delay: "-2s", duration: "17s", size: "text-3xl", opacity: "0.82", char: "❄" },
          { left: "9%", delay: "-9s", duration: "21s", size: "text-xl", opacity: "0.75", char: "✦" },
          { left: "15%", delay: "-5s", duration: "19s", size: "text-2xl", opacity: "0.85", char: "❄" },
          { left: "22%", delay: "-14s", duration: "23s", size: "text-4xl", opacity: "0.72", char: "❄" },
          { left: "30%", delay: "-4s", duration: "18s", size: "text-xl", opacity: "0.8", char: "❄" },
          { left: "38%", delay: "-11s", duration: "20s", size: "text-lg", opacity: "0.74", char: "✦" },
          { left: "46%", delay: "-7s", duration: "22s", size: "text-3xl", opacity: "0.78", char: "❄" },
          { left: "54%", delay: "-1s", duration: "19s", size: "text-2xl", opacity: "0.84", char: "❄" },
          { left: "62%", delay: "-13s", duration: "24s", size: "text-xl", opacity: "0.72", char: "✦" },
          { left: "70%", delay: "-6s", duration: "18s", size: "text-4xl", opacity: "0.76", char: "❄" },
          { left: "77%", delay: "-3s", duration: "21s", size: "text-2xl", opacity: "0.85", char: "❄" },
          { left: "84%", delay: "-10s", duration: "22s", size: "text-xl", opacity: "0.8", char: "❄" },
          { left: "90%", delay: "-8s", duration: "19s", size: "text-3xl", opacity: "0.82", char: "❄" },
          { left: "95%", delay: "-12s", duration: "20s", size: "text-lg", opacity: "0.76", char: "✦" },
        ].map((flake, idx) => (
          <span
            key={idx}
            className={`snowflake ${flake.size}`}
            style={
              {
                left: flake.left,
                "--snow-delay": flake.delay,
                "--snow-duration": flake.duration,
                "--snow-opacity": flake.opacity,
              } as React.CSSProperties
            }
          >
            {flake.char}
          </span>
        ))}
      </div>

      {/* Franja postal superior */}
      <div className="h-2 w-full postal-border" aria-hidden="true" />

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Encabezado */}
        <header className="mb-8 text-center lg:mb-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#D5AE65]/60 bg-[#173D32] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#E6C98D] shadow-sm">
            <Sparkles className="twinkle-star h-3.5 w-3.5 text-[#D5AE65]" aria-hidden="true" />
            Servicio Postal Oficial del Polo Norte
          </div>
          <div className="flex items-center justify-center gap-3">
            <span className="twinkle-star hidden text-lg text-[#D5AE65] sm:inline" aria-hidden="true">
              ✦
            </span>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-[#173D32] sm:text-4xl lg:text-5xl">
              La Correspondencia de Santa
            </h1>
            <span
              className="twinkle-star hidden text-lg text-[#D5AE65] sm:inline"
              style={{ animationDelay: "1.8s" }}
              aria-hidden="true"
            >
              ✦
            </span>
          </div>

          {/* Separador dorado con silueta de trineo y Rodolfo */}
          <div className="mx-auto mt-3.5 flex max-w-sm items-center justify-center gap-3 text-[#D5AE65]" aria-hidden="true">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D5AE65]/70 to-[#D5AE65]" />
            <svg
              className="h-7 w-16 text-[#173D32]"
              viewBox="0 0 80 32"
              fill="none"
            >
              {/* Trineo */}
              <path
                d="M10 21c4 3 12 3 18 1l3-6H14l-2 3c-1 1-2 1-2 2z"
                fill="currentColor"
              />
              <path
                d="M8 24c6 2 18 2 23 0"
                stroke="#D5AE65"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Riendas */}
              <path
                d="M31 18c8-1 16-2 24-3"
                stroke="#D5AE65"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              {/* Reno Rodolfo */}
              <path
                d="M54 20l2-5 4-2 2-4m0 4l3-3m-3 3l4 1c1 0 2 1 2 2l-3 2v4m-5-2l-2 4m-4-4l-1 4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Nariz roja de Rodolfo */}
              <circle cx="69" cy="14" r="1.8" fill="#A63840" />
              {/* Estrellita */}
              <circle cx="43" cy="7" r="1.2" fill="#D5AE65" />
            </svg>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D5AE65]/70 to-[#D5AE65]" />
          </div>

          <p className="mx-auto mt-3 max-w-2xl text-base text-[#493B32] sm:text-lg">
            Escribe tu carta navideña, envíala en segundos y recibe una postal
            especial firmada desde el taller de Santa Claus.
          </p>
        </header>

        {/* Diseño en dos paneles */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Panel izquierdo: Formulario */}
          <section
            aria-label="Escribir carta para Santa"
            className="rounded-2xl border border-[#D5AE65]/45 bg-[#173D32] p-5 shadow-[0_20px_50px_-15px_rgba(23,61,50,0.45)] ring-1 ring-[#E6C98D]/20 sm:p-7 lg:col-span-5"
          >
            <div className="mb-5 flex items-center gap-3 border-b border-[#D5AE65]/25 pb-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D5AE65]/50 bg-[#A63840] text-[#FFF9EF] shadow-sm">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#E6C98D]">
                  Correo del Polo Norte
                </p>
                <h2 className="font-serif text-xl font-bold text-[#FFF9EF]">
                  Escribe tu carta
                </h2>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="nombre"
                  className="mb-1.5 block text-sm font-semibold text-[#F5EFE4]"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Ej. Sofía Martínez"
                  maxLength={80}
                  required
                  className="w-full rounded-xl border border-[#D5AE65]/45 bg-[#FFF9EF] px-3.5 py-2.5 text-base text-[#493B32] placeholder:text-[#8C7766] focus:border-[#E6C98D] focus:outline-none focus:ring-2 focus:ring-[#E6C98D]/40"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="mb-1.5 block text-sm font-semibold text-[#F5EFE4]"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  value={ciudad}
                  onChange={(e) => {
                    setCiudad(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Ej. Santiago, Madrid, Bogotá..."
                  maxLength={80}
                  required
                  className="w-full rounded-xl border border-[#D5AE65]/45 bg-[#FFF9EF] px-3.5 py-2.5 text-base text-[#493B32] placeholder:text-[#8C7766] focus:border-[#E6C98D] focus:outline-none focus:ring-2 focus:ring-[#E6C98D]/40"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#F5EFE4]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-semibold tabular-nums ${caracteresRestantes <= 40
                        ? "text-[#FCA5A5]"
                        : "text-[#E6C98D]"
                      }`}
                  >
                    {carta.length}/{MAX_CARTA}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  rows={5}
                  value={carta}
                  onChange={(e) => {
                    setCarta(e.target.value.slice(0, MAX_CARTA));
                    if (error) setError(null);
                  }}
                  maxLength={MAX_CARTA}
                  placeholder="Cuéntale a Santa cómo estuvo tu año, tus deseos o envía un saludo a Rodolfo..."
                  required
                  className="w-full resize-y rounded-xl border border-[#D5AE65]/45 bg-[#FFF9EF] px-3.5 py-2.5 text-base leading-relaxed text-[#493B32] placeholder:text-[#8C7766] focus:border-[#E6C98D] focus:outline-none focus:ring-2 focus:ring-[#E6C98D]/40"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#E6C98D]">
                  Sugerencias rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((item) => (
                    <button
                      key={item.etiqueta}
                      type="button"
                      onClick={() => aplicarSugerencia(item.texto)}
                      className="group inline-flex items-center gap-1.5 rounded-full border border-[#D5AE65]/40 bg-[#102C24] px-3 py-1.5 text-xs font-semibold text-[#F5EFE4] transition hover:border-[#E6C98D] hover:bg-[#D5AE65] hover:text-[#173D32] active:scale-[0.98]"
                    >
                      <Sparkles
                        className="h-3 w-3 text-[#D5AE65] group-hover:text-[#173D32]"
                        aria-hidden="true"
                      />
                      {item.etiqueta}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#E6C98D]/50 bg-[#A63840]/25 px-3.5 py-2.5 text-sm font-semibold text-[#FFF9EF]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#E6C98D]"
                    aria-hidden="true"
                  />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D5AE65]/60 bg-[#A63840] px-5 py-3.5 text-base font-bold text-[#FFF9EF] shadow-md transition hover:bg-[#8E2D34] focus:outline-none focus:ring-2 focus:ring-[#E6C98D] focus:ring-offset-2 focus:ring-offset-[#173D32] disabled:cursor-not-allowed disabled:opacity-70"
              >
                <Send className="h-4 w-4 text-[#E6C98D]" aria-hidden="true" />
                {enviando
                  ? "Enviando al Polo Norte..."
                  : "Enviar carta al Polo Norte"}
              </button>
            </form>
          </section>

          {/* Panel derecho: Buzón postal navideño */}
          <section
            aria-label="Buzón postal navideño"
            className="rounded-2xl border border-[#D5AE65]/45 bg-[#173D32] p-5 shadow-[0_20px_50px_-15px_rgba(23,61,50,0.45)] ring-1 ring-[#E6C98D]/20 sm:p-7 lg:col-span-7"
          >
            {/* Cabecera del buzón y pestañas */}
            <div className="mb-5 flex flex-col gap-4 border-b border-[#D5AE65]/25 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D5AE65]/50 bg-[#102C24] text-[#D5AE65] shadow-sm">
                  <Inbox className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#E6C98D]">
                    Correspondencia oficial
                  </p>
                  <h2 className="font-serif text-xl font-bold text-[#FFF9EF]">
                    Buzón Postal Navideño
                  </h2>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Secciones del buzón"
                className="grid grid-cols-2 rounded-xl border border-[#D5AE65]/35 bg-[#102C24] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${tabActiva === "postal"
                      ? "bg-[#D5AE65] text-[#173D32] shadow-sm"
                      : "text-[#F5EFE4] hover:text-[#E6C98D]"
                    }`}
                >
                  Postal de Santa
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => setTabActiva("recientes")}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${tabActiva === "recientes"
                      ? "bg-[#D5AE65] text-[#173D32] shadow-sm"
                      : "text-[#F5EFE4] hover:text-[#E6C98D]"
                    }`}
                >
                  Cartas recientes
                  {cartasRecientes.length > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${tabActiva === "recientes"
                          ? "bg-[#173D32] text-[#FFF9EF]"
                          : "bg-[#A63840] text-[#FFF9EF]"
                        }`}
                    >
                      {cartasRecientes.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Contenido de pestaña Postal de Santa */}
            {tabActiva === "postal" && (
              <div role="tabpanel" aria-label="Postal de Santa">
                {enviando ? (
                  <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-[#D5AE65]/45 bg-[#102C24]/80 p-8 text-center">
                    <div className="mb-4 flex h-14 w-14 animate-bounce items-center justify-center rounded-full border border-[#D5AE65]/60 bg-[#A63840] text-[#FFF9EF] shadow-md">
                      <Send className="h-7 w-7" aria-hidden="true" />
                    </div>
                    <p className="font-serif text-xl font-bold text-[#FFF9EF]">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-2 max-w-sm text-sm text-[#E6C98D]">
                      Nuestro trineo está cruzando los cielos rumbo al taller
                      de Santa para traer tu respuesta.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="postcard-reveal postal-border rounded-2xl p-2 shadow-lg">
                    <div className="postcard-paper relative rounded-xl border border-[#D5AE65]/75 p-5 sm:p-7">
                      {/* Etiqueta superior de correo aéreo */}
                      <div className="mb-4 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-[#173D32]/75">
                        <span>Correo Aéreo • Vía Trineo Expreso</span>
                        <span className="text-[#A63840]">✦ Polo Norte ✦</span>
                      </div>

                      {/* Cabecera de la postal */}
                      <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#D5AE65] pb-4">
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#A63840]">
                            <CheckCircle2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Respuesta oficial recibida
                          </span>
                          <h3 className="mt-1 font-serif text-2xl font-bold text-[#173D32]">
                            Para: {postalActual.nombre}
                          </h3>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-medium text-[#493B32]">
                            <MapPin className="h-3.5 w-3.5 text-[#A63840]" aria-hidden="true" />
                            {postalActual.ciudad}
                          </p>
                        </div>

                        {/* Matasellos con líneas onduladas y sello postal del Polo Norte */}
                        <div className="flex items-center gap-1.5">
                          <svg
                            className="hidden h-16 w-28 text-[#A63840]/65 sm:block"
                            viewBox="0 0 112 64"
                            fill="none"
                            aria-hidden="true"
                          >
                            {/* Matasellos circular */}
                            <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 2" />
                            <circle cx="32" cy="32" r="19" stroke="currentColor" strokeWidth="1" />
                            <path d="M15 32h34" stroke="currentColor" strokeWidth="0.9" />
                            <text x="32" y="25" textAnchor="middle" fill="currentColor" fontSize="5.8" fontWeight="700" letterSpacing="0.8">
                              POLO NORTE
                            </text>
                            <text x="32" y="42" textAnchor="middle" fill="currentColor" fontSize="5.2" fontWeight="600">
                              DIC • 25
                            </text>
                            {/* Líneas onduladas de cancelación postal */}
                            <path
                              d="M62 20c6-3 12 3 18 0s12 3 18 0 10 2 12 0M62 32c6-3 12 3 18 0s12 3 18 0 10 2 12 0M62 44c6-3 12 3 18 0s12 3 18 0 10 2 12 0"
                              stroke="currentColor"
                              strokeWidth="1.2"
                              strokeLinecap="round"
                            />
                          </svg>

                          <div className="flex flex-col items-center rounded-md border-2 border-dashed border-[#A63840] bg-[#F5EFE4] px-3.5 py-2.5 text-center shadow-sm ring-1 ring-[#D5AE65]/70">
                            <Stamp
                              className="h-6 w-6 text-[#A63840]"
                              aria-hidden="true"
                            />
                            <span className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-[#173D32]">
                              Polo Norte
                            </span>
                            <span className="text-[9px] font-semibold uppercase tracking-widest text-[#A63840]">
                              Correo Aéreo
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Cuerpo de la respuesta de Santa */}
                      <div className="whitespace-pre-line font-serif text-base leading-relaxed text-[#493B32] sm:text-lg">
                        {postalActual.respuesta}
                      </div>

                      {/* Referencia a la carta original */}
                      <div className="mt-6 rounded-xl border border-[#D5AE65]/60 bg-[#F5EFE4]/90 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-[#173D32]">
                          Tu carta enviada
                        </p>
                        <p className="mt-1 text-sm italic leading-relaxed text-[#493B32]">
                          &ldquo;{postalActual.carta}&rdquo;
                        </p>
                      </div>
                    </div>
                  </article>
                ) : (
                  <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-[#D5AE65]/45 bg-[#FFF9EF] p-8 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#D5AE65] bg-[#173D32] text-[#E6C98D] shadow-sm">
                      <Mail className="h-7 w-7" aria-hidden="true" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#173D32]">
                      Tu postal aparecerá aquí
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#493B32]">
                      Completa el formulario con tu nombre, ciudad y tu mensaje
                      para Santa. En cuanto lo envíes, recibirás su postal
                      navideña personalizada.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Contenido de pestaña Cartas recientes */}
            {tabActiva === "recientes" && (
              <div role="tabpanel" aria-label="Cartas recientes">
                {cargandoRecientes ? (
                  <div className="py-12 text-center text-sm text-[#E6C98D]">
                    Cargando cartas del buzón...
                  </div>
                ) : cartasRecientes.length === 0 ? (
                  <div className="flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-[#D5AE65]/45 bg-[#FFF9EF] p-8 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#D5AE65] bg-[#A63840] text-[#FFF9EF] shadow-sm">
                      <Inbox className="h-7 w-7" aria-hidden="true" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#173D32]">
                      Aún no hay cartas en el buzón
                    </h3>
                    <p className="mt-2 max-w-md text-sm text-[#493B32]">
                      ¡Sé la primera persona en enviar su carta al Polo Norte
                      hoy!
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {cartasRecientes.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-[#D5AE65]/60 bg-[#FFF9EF] p-4 transition hover:border-[#D5AE65] hover:shadow-md"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <p className="font-serif text-base font-bold text-[#173D32]">
                              {item.nombre}{" "}
                              <span className="font-sans text-sm font-normal text-[#493B32]">
                                desde {item.ciudad}
                              </span>
                            </p>
                            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#A63840]">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              {formatearFecha(item.creadaEn)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => abrirPostalReciente(item)}
                            className="rounded-lg border border-[#D5AE65]/50 bg-[#A63840] px-3 py-1.5 text-xs font-bold text-[#FFF9EF] transition hover:bg-[#8E2D34]"
                          >
                            Ver postal
                          </button>
                        </div>
                        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#493B32]">
                          {item.carta}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
