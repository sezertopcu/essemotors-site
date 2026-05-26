"use client";

import { useEffect, useState } from "react";
import { getCars, type CarType } from "../lib/carStore";
import { supabase } from "../lib/supabase";

type CarsTableRow = {
  id: string;
  brand: string | null;
  model: string | null;
  version: string | null;
  year: string | null;
  price: string | null;
  km: string | null;
  fuel: string | null;
  transmission: string | null;
  body_type: string | null;
  main_photo: string | null;
  gallery: string[] | null;
  features: string[] | null;
  technical: { label: string; value: string }[] | null;
  description: string | null;
  expertise_image: string | null;
  expertise_pdf: string | null;
  paint_status: string | null;
  changed_status: string | null;
  local_paint_status: string | null;
  tramer_status: string | null;
};

function carsTableRowToCar(row: CarsTableRow): CarType {
  return {
    id: row.id,
    brand: row.brand ?? "",
    model: row.model ?? "",
    version: row.version ?? "",
    year: row.year ?? "",
    price: row.price ?? "",
    km: row.km ?? "",
    fuel: row.fuel ?? "",
    transmission: row.transmission ?? "",
    bodyType: row.body_type ?? "",
    mainPhoto: row.main_photo ?? "",
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    features: Array.isArray(row.features) ? row.features : [],
    technical: Array.isArray(row.technical) ? row.technical : [],
    description: row.description ?? "",
    expertiseImage: row.expertise_image ?? "",
    expertisePdf: row.expertise_pdf ?? "",
    paintStatus: row.paint_status ?? "",
    changedStatus: row.changed_status ?? "",
    localPaintStatus: row.local_paint_status ?? "",
    tramerStatus: row.tramer_status ?? "",
  };
}

async function loadHomepageCars(): Promise<CarType[]> {
  const { data, error } = await supabase.from("cars").select("*");

  if (!error && Array.isArray(data)) {
    return data.map((row) => carsTableRowToCar(row as CarsTableRow)).reverse();
  }

  console.error("Ana sayfa araçları Supabase'den alınamadı:", error?.message);
  return getCars();
}


export default function Home() {
  const [cars, setCars] = useState<CarType[]>([]);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  useEffect(() => {
    function closeAboutWithEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsAboutOpen(false);
      }
    }

    window.addEventListener("keydown", closeAboutWithEscape);

    return () => {
      window.removeEventListener("keydown", closeAboutWithEscape);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadCars() {
      const data = await loadHomepageCars();

      if (isMounted) {
        setCars(Array.isArray(data) ? data : []);
      }
    }

    loadCars();

    window.addEventListener("focus", loadCars);

    return () => {
      isMounted = false;
      window.removeEventListener("focus", loadCars);
    };
  }, []);

  function scrollToSection(id: string) {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main className="bg-black text-white overflow-hidden min-h-screen">
      <style>{`

        .about-preview-card {
          position: relative;
        }

        .about-open-btn {
          margin-top: 26px;
          border: 1px solid rgba(246,185,0,.55);
          background: rgba(246,185,0,.08);
          color: #f6b900;
          border-radius: 18px;
          padding: 15px 24px;
          font-weight: 950;
          cursor: pointer;
          transition: .25s ease;
        }

        .about-open-btn:hover {
          background: rgba(246,185,0,.16);
          box-shadow: 0 0 28px rgba(246,185,0,.16);
          transform: translateY(-2px);
        }

        .about-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 300;
          background: rgba(0,0,0,.78);
          backdrop-filter: blur(14px);
          display: grid;
          place-items: center;
          padding: 24px;
        }

        .about-modal {
          position: relative;
          width: min(860px, 100%);
          max-height: min(82vh, 760px);
          overflow-y: auto;
          border-radius: 30px;
          border: 1px solid rgba(246,185,0,.28);
          background:
            radial-gradient(circle at top left, rgba(246,185,0,.14), transparent 34%),
            linear-gradient(145deg, rgba(18,18,18,.98), rgba(3,3,3,.98));
          box-shadow: 0 34px 110px rgba(0,0,0,.78), inset 0 0 0 1px rgba(255,255,255,.025);
          padding: 44px;
        }

        .about-modal-close {
          position: absolute;
          top: 18px;
          right: 18px;
          width: 42px;
          height: 42px;
          border-radius: 999px;
          border: 1px solid rgba(246,185,0,.55);
          background: rgba(0,0,0,.62);
          color: #f6b900;
          font-size: 28px;
          line-height: 1;
          cursor: pointer;
          display: grid;
          place-items: center;
        }

        .about-modal-kicker {
          margin: 0 0 12px;
          color: #f6b900;
          text-transform: uppercase;
          letter-spacing: .35em;
          font-size: 13px;
          font-weight: 950;
        }

        .about-modal h2 {
          margin: 0;
          color: #fff;
          font-size: clamp(38px, 4vw, 58px);
          font-weight: 950;
          letter-spacing: -1.5px;
          line-height: 1;
        }

        .about-modal h3 {
          margin: 14px 0 0;
          color: #f6b900;
          font-size: clamp(22px, 2.2vw, 32px);
          font-weight: 950;
          line-height: 1.15;
        }

        .about-modal-line {
          width: min(420px, 100%);
          height: 1px;
          margin: 28px 0;
          background: linear-gradient(90deg, rgba(246,185,0,.95), rgba(246,185,0,.18), transparent);
          box-shadow: 0 0 22px rgba(246,185,0,.45);
        }

        .about-modal p {
          color: #c9ced6;
          font-size: 17px;
          line-height: 1.85;
          margin: 0 0 18px;
        }

        .about-modal-slogan {
          display: block;
          color: #fff;
          font-size: 21px;
          line-height: 1.45;
          margin-top: 28px;
          padding: 20px 22px;
          border-radius: 20px;
          border: 1px solid rgba(246,185,0,.22);
          background: rgba(246,185,0,.07);
        }

        @media (max-width: 768px) {
          main { overflow-x: hidden !important; }
          .m-hero { min-height: auto !important; padding-bottom: 28px !important; }
          .m-bg { background-position: 68% center !important; transform: scale(1.08) !important; }
          .m-shadow { width: 100% !important; background: linear-gradient(to bottom, rgba(0,0,0,.88), rgba(0,0,0,.52), rgba(0,0,0,.92)) !important; }
          .m-nav { padding: 13px 16px !important; }
          .m-logo-text { font-size: 26px !important; line-height: 1 !important; letter-spacing: -1px !important; }
          .m-menu { width: 42px !important; height: 42px !important; }
          .m-hero-content { padding: 96px 18px 0 !important; }
          .m-hero-inner { max-width: 100% !important; margin-top: 18px !important; }
          .m-logo-wrap { width: min(86vw, 330px) !important; margin: 0 auto !important; transform: none !important; }
          .m-logo-arc { top: -16px !important; height: 66px !important; opacity: .55 !important; }
          .m-cta { transform: none !important; margin-top: -4px !important; display: flex !important; flex-direction: column !important; align-items: center !important; text-align: center !important; }
          .m-slogan { font-size: 15px !important; line-height: 1.45 !important; letter-spacing: .22em !important; white-space: nowrap !important; }
          .m-button-row { justify-content: center !important; width: 100% !important; margin-top: 14px !important; }
          .m-button { width: min(100%, 235px) !important; padding: 14px 22px !important; border-radius: 18px !important; font-size: 15px !important; }
          .m-feature { margin-top: 34px !important; display: grid !important; grid-template-columns: 1fr 1fr !important; border-radius: 22px !important; }
          .m-feature-card { padding: 18px 14px !important; border-right: 1px solid rgba(245,180,0,.10) !important; border-bottom: 1px solid rgba(245,180,0,.10) !important; }
          .m-feature-card h3 { font-size: 18px !important; margin-bottom: 7px !important; }
          .m-feature-card p { font-size: 13px !important; line-height: 1.5 !important; }
          .m-section { padding: 58px 18px !important; }
          .m-section-head { display: block !important; margin-bottom: 26px !important; }
          .m-kicker { font-size: 12px !important; letter-spacing: .25em !important; }
          .m-title { font-size: 36px !important; line-height: 1.05 !important; }
          .m-cars { grid-template-columns: 1fr !important; gap: 22px !important; }
          .m-car { border-radius: 24px !important; }
          .m-car-img, .m-car-placeholder { height: 225px !important; }
          .m-car-title { font-size: 24px !important; min-height: auto !important; }
          .m-car-price { font-size: 28px !important; }
          .m-about { padding: 0 18px 58px !important; }
          .m-about-card { padding: 26px !important; border-radius: 24px !important; }
          .m-about-title { font-size: 30px !important; line-height: 1.1 !important; }
          .m-about-text { font-size: 16px !important; line-height: 1.75 !important; }
          .esse-premium-contact { padding: 54px 18px 30px !important; }
          .contact-title { font-size: 38px !important; }
          .contact-desc { font-size: 16px !important; line-height: 1.65 !important; }
          .person-grid, .info-grid { grid-template-columns: 1fr !important; gap: 20px !important; }
          .person-card, .info-card { padding: 22px !important; border-radius: 24px !important; }
          .person-head { gap: 16px !important; margin-bottom: 22px !important; }
          .person-avatar, .info-icon { width: 58px !important; height: 58px !important; font-size: 26px !important; }
          .person-name { font-size: 24px !important; }
          .person-actions { grid-template-columns: 1fr !important; gap: 14px !important; }
          .contact-button { min-height: 78px !important; padding: 16px !important; }
          .button-text strong { font-size: 20px !important; }
          .info-value { font-size: 20px !important; word-break: break-word !important; }
          .footer-bottom { grid-template-columns: 1fr !important; text-align: center !important; justify-items: center !important; gap: 22px !important; }
          .footer-slogan { border-left: 0 !important; padding-left: 0 !important; letter-spacing: .24em !important; }

          .about-modal-overlay {
            padding: 16px !important;
          }

          .about-modal {
            max-height: 82vh !important;
            border-radius: 24px !important;
            padding: 32px 22px 26px !important;
          }

          .about-modal-close {
            top: 14px !important;
            right: 14px !important;
            width: 38px !important;
            height: 38px !important;
            font-size: 25px !important;
          }

          .about-modal-kicker {
            font-size: 12px !important;
            letter-spacing: .26em !important;
            padding-right: 42px !important;
          }

          .about-modal h2 {
            font-size: 36px !important;
          }

          .about-modal h3 {
            font-size: 22px !important;
          }

          .about-modal p {
            font-size: 15.5px !important;
            line-height: 1.75 !important;
          }

          .about-modal-slogan {
            font-size: 17px !important;
            padding: 16px !important;
          }

          .about-open-btn {
            width: 100% !important;
            margin-top: 22px !important;
          }


        }
        @media (max-width: 420px) {
          .m-logo-text { font-size: 24px !important; }
          .m-logo-wrap { width: min(88vw, 305px) !important; }
          .m-slogan { font-size: 14px !important; letter-spacing: .18em !important; }
          .m-feature { grid-template-columns: 1fr !important; }
          .m-feature-card { border-right: 0 !important; }
        }
      `}</style>
      {/* HERO */}
      <section className="m-hero relative min-h-[92vh] overflow-hidden">
        {/* BACKGROUND */}
        <div
          className="m-bg absolute inset-0 bg-cover bg-center scale-105"
          style={{
            backgroundImage: "url('/hero-bg.png')",
          }}
        />

        {/* DARK LAYER */}
        <div className="absolute inset-0 bg-black/52" />

        {/* SOFT GOLD */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,170,0,0.08),transparent_32%)]" />

        {/* LEFT SIDE SHADOW */}
        <div className="m-shadow absolute left-0 top-0 w-[42%] h-full bg-gradient-to-r from-black via-black/55 to-transparent" />

        {/* NAVBAR */}
        <nav className="m-nav fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-8 lg:px-16 py-5 border-b border-yellow-500/15 bg-black/55 backdrop-blur-2xl shadow-[0_10px_40px_rgba(0,0,0,0.55)]">
          <h1 className="m-logo-text text-4xl lg:text-5xl font-black italic tracking-tight">
            <span className="text-white">ESSE</span>
            <span className="text-yellow-500">MOTORS</span>
          </h1>

          <div className="hidden md:flex items-center gap-5">
            {[
              ["Araçlar", "araclar"],
              ["Hakkımızda", "hakkimizda"],
              ["İletişim", "iletisim"],
            ].map(([item, target], index) => (
              <button
                key={index}
                onClick={() => {
                  if (target === "hakkimizda") {
                    setIsAboutOpen(true);
                    return;
                  }

                  scrollToSection(target);
                }}
                className="
                  px-7 py-3
                  rounded-2xl
                  bg-black/45
                  border border-yellow-500/20
                  text-white
                  uppercase
                  tracking-[0.28em]
                  text-sm
                  font-semibold
                  backdrop-blur-xl
                  transition-all
                  duration-300
                  hover:border-yellow-500/80
                  hover:text-yellow-400
                  hover:bg-yellow-500/10
                  hover:shadow-[0_0_28px_rgba(255,180,0,0.38)]
                "
              >
                {item}
              </button>
            ))}
          </div>


        </nav>

        {/* HERO CONTENT */}
        <div className="m-hero-content relative z-20 px-8 lg:px-16 pt-32">
          <div className="m-hero-inner max-w-[620px] relative mt-24 lg:mt-28">
            <div
              className="m-logo-wrap relative w-[320px] sm:w-[420px] lg:w-[560px] mb-2"
              style={{ transform: "translateX(-96px)" }}
            >

              <img
                src="/esse-logo.png"
                alt="ESSEMOTORS Auto Gallery"
                className="relative z-10 w-full h-auto object-contain drop-shadow-[0_0_34px_rgba(246,185,0,0.20)]"
              />
            </div>

            <div
              className="m-cta relative z-30"
              style={{
                transform: "translateY(-96px)",
              }}
            >
              <p className="m-slogan text-[18px] lg:text-[26px] uppercase tracking-[0.35em] text-gray-200">
                Güveniniz,
                <span className="text-yellow-500"> Yolumuz.</span>
              </p>

              <div className="m-button-row flex flex-wrap gap-5 mt-5">
                <button
                  onClick={() => scrollToSection("araclar")}
                  className="m-button px-9 py-4 rounded-2xl bg-yellow-500 text-black font-bold hover:bg-yellow-400 transition"
                >
                  Araçları İncele →
                </button>
              </div>
            </div>
          </div>

          {/* FEATURE BAR */}
          <div className="m-feature mt-56 bg-black/72 border border-yellow-500/10 backdrop-blur-xl rounded-[28px] grid md:grid-cols-4 overflow-hidden">
            {[
              ["GÜVEN", "%100 güvenilir alışveriş."],
              ["DENEYİM", "Yılların tecrübesi."],
              ["KALİTE", "En iyi markalar."],
              ["MEMNUNİYET", "Önceliğimiz sizsiniz."],
            ].map((item, index) => (
              <div
                key={index}
                className="m-feature-card p-8 border-r border-yellow-500/10 last:border-none"
              >
                <h3 className="text-yellow-500 text-2xl font-black mb-3">
                  {item[0]}
                </h3>

                <p className="text-gray-400">{item[1]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CARS */}
      <section
        id="araclar"
        className="m-section relative z-20 px-8 lg:px-16 py-20 bg-black scroll-mt-28"
      >
        <div className="m-section-head flex items-center justify-between mb-10">
          <div>
            <p className="m-kicker uppercase tracking-[0.35em] text-yellow-500 text-sm">
              Öne Çıkan Araçlar
            </p>

            <h3 className="m-title text-4xl lg:text-5xl font-black mt-3">Araçlar</h3>
          </div>
        </div>

        {cars.length === 0 ? (
          <div className="rounded-[30px] border border-yellow-500/10 bg-[#070707] p-10 text-center">
            <p className="text-yellow-500 text-xl font-black">
              Henüz araç eklenmedi.
            </p>
            <p className="text-gray-400 mt-3">
              Yakında premium araç koleksiyonumuz burada yer alacak.
            </p>
          </div>
        ) : (
          <div className="m-cars grid md:grid-cols-2 xl:grid-cols-4 gap-6">
            {cars.map((car) => {
              const title = `${car.brand || ""} ${car.model || ""}`.trim() || "Araç";
              const image = car.mainPhoto;

              return (
                <div
                  key={car.id}
                  className="m-car group bg-[#070707] border border-yellow-500/10 rounded-[26px] overflow-hidden hover:border-yellow-500/40 transition duration-500 hover:-translate-y-1"
                >
                  <div className="relative overflow-hidden bg-[#111]">
                    {image ? (
                      <img
                        src={image}
                        alt={title}
                        className="m-car-img h-60 w-full object-cover group-hover:scale-105 transition duration-700"
                      />
                    ) : (
                      <div className="m-car-placeholder h-60 w-full grid place-items-center bg-gradient-to-br from-[#1a1a1a] to-black text-gray-500 font-black tracking-[0.25em] text-center px-4">
                        ANA FOTOĞRAF
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

                    {car.year && (
                      <span className="absolute top-4 left-4 bg-black/80 border border-yellow-500 text-yellow-500 text-xs px-3 py-1.5 rounded-full">
                        {car.year}
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <h4 className="m-car-title text-2xl font-black min-h-[64px]">
                      {title}
                    </h4>

                    {car.version && (
                      <p className="text-gray-400 mt-2 text-sm uppercase tracking-[0.18em]">
                        {car.version}
                      </p>
                    )}

                    <p className="m-car-price text-yellow-500 text-3xl font-black mt-6">
                      {car.price || "Fiyat Sorunuz"}
                    </p>

                    <a
                      href={`/araclar/${car.id}`}
                      className="mt-6 w-full border border-yellow-500/70 text-yellow-500 py-3.5 rounded-2xl hover:bg-yellow-500 hover:text-black transition font-bold flex items-center justify-center"
                    >
                      Detayları Gör →
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* HAKKIMIZDA */}
      <section
        id="hakkimizda"
        className="m-about relative z-20 px-8 lg:px-16 pb-20 bg-black scroll-mt-28"
      >
        <div className="m-about-card about-preview-card rounded-[30px] border border-yellow-500/10 bg-[#070707] p-8 lg:p-10">
          <p className="uppercase tracking-[0.35em] text-yellow-500 text-sm">
            Hakkımızda
          </p>

          <h3 className="m-about-title text-4xl font-black mt-4">Temiz Ticaretin Güçlü İsmi</h3>

          <p className="m-about-text text-gray-400 text-lg leading-8 mt-5 max-w-4xl">
            ESSEMOTORS, otomotiv sektöründeki yılların tecrübesini güven, kalite ve şeffaf ticaret anlayışıyla birleştiren profesyonel otomotiv galeridir.
          </p>

          <button
            type="button"
            className="about-open-btn"
            onClick={() => setIsAboutOpen(true)}
          >
            Hakkımızda Yazısını Oku →
          </button>
        </div>
      </section>

      {isAboutOpen && (
        <div className="about-modal-overlay" onClick={() => setIsAboutOpen(false)}>
          <div className="about-modal" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="about-modal-close"
              onClick={() => setIsAboutOpen(false)}
              aria-label="Hakkımızda penceresini kapat"
            >
              ×
            </button>

            <p className="about-modal-kicker">Hakkımızda</p>
            <h2>ESSE MOTORS</h2>
            <h3>Temiz Ticaretin Güçlü İsmi</h3>

            <div className="about-modal-line" />

            <p>
              9 Şubat 2025 tarihinde kurulan Esse Motors, otomotiv sektöründeki yılların tecrübesini güven ve kalite anlayışıyla birleştirerek hizmet vermeye başlamıştır. İş yeri sahipleri Numan Enes Yıldız ve Sinan Değer, uzun yıllardır otomotiv sektörünün içerisinde yer almış; müşteri memnuniyetini her zaman ön planda tutarak yüzlerce başarılı araç alım-satımına imza atmıştır.
            </p>

            <p>
              Esse Motors olarak hedefimiz; Türkiye’nin dört bir yanından en temiz, en düzgün, en uygun fiyatlı ve en güvenilir araçları müşterilerimizle buluşturmaktır. Her aracı titizlikle araştırıyor, ekspertiz süreçlerini detaylı şekilde inceliyor ve müşterilerimize gönül rahatlığıyla tercih edebilecekleri araçlar sunuyoruz.
            </p>

            <p>
              Şeffaf ticaret anlayışımız, güvenilir hizmetimiz ve satış sonrası desteğimiz sayesinde müşterilerimizin memnuniyeti bizim en büyük referansımız olmuştur. Bizim için araç satışı sadece ticaret değil; güvene dayalı uzun vadeli bir dostluk kurmaktır.
            </p>

            <p>
              Kaliteli hizmet, uygun fiyat ve güvenilir alışverişin adresi olan Esse Motors, her geçen gün büyüyen müşteri portföyüyle sektöründe fark yaratmaya devam etmektedir.
            </p>

            <strong className="about-modal-slogan">“Temiz Ticaretin Güçlü İsmi: Esse Motors”</strong>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer id="iletisim" className="esse-premium-contact scroll-mt-28">
        <style>{`
          .esse-premium-contact {
            position: relative;
            background:
              radial-gradient(circle at 12% 8%, rgba(255, 194, 26, 0.10), transparent 28%),
              radial-gradient(circle at 92% 20%, rgba(255, 194, 26, 0.07), transparent 30%),
              #030303;
            border-top: 1px solid rgba(245, 180, 0, 0.16);
            padding: 76px 64px 42px;
            overflow: hidden;
          }

          .esse-premium-contact::before {
            content: "";
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 1px;
            background: linear-gradient(90deg, transparent, rgba(245,180,0,.65), transparent);
          }

          .contact-inner {
            width: min(1420px, 100%);
            margin: 0 auto;
            position: relative;
            z-index: 2;
          }

          .contact-kicker {
            color: #f6b900;
            letter-spacing: .35em;
            text-transform: uppercase;
            font-size: 13px;
            font-weight: 900;
            margin-bottom: 12px;
          }

          .contact-title {
            font-size: clamp(42px, 4vw, 64px);
            line-height: 1;
            font-weight: 950;
            letter-spacing: -1.5px;
            margin: 0;
            color: #fff;
          }

          .contact-desc {
            width: min(560px, 100%);
            color: #b9c1cc;
            font-size: 18px;
            line-height: 1.8;
            margin: 28px 0 34px;
          }

          .contact-line {
            width: min(560px, 100%);
            height: 1px;
            background: linear-gradient(90deg, rgba(246,185,0,.85), rgba(246,185,0,.18), transparent);
            box-shadow: 0 0 22px rgba(246,185,0,.45);
            margin: 0 0 34px;
          }

          .person-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 28px;
          }

          .person-card,
          .info-card {
            position: relative;
            border: 1px solid rgba(246,185,0,.28);
            background:
              radial-gradient(circle at 50% 0%, rgba(246,185,0,.09), transparent 28%),
              linear-gradient(145deg, rgba(18,18,18,.96), rgba(5,5,5,.98));
            border-radius: 28px;
            box-shadow: 0 24px 70px rgba(0,0,0,.55), inset 0 0 0 1px rgba(255,255,255,.025);
          }

          .person-card::before,
          .info-card::before {
            content: "";
            position: absolute;
            top: -1px;
            left: 20%;
            right: 20%;
            height: 2px;
            background: linear-gradient(90deg, transparent, #f6b900, transparent);
            box-shadow: 0 0 18px rgba(246,185,0,.9);
          }

          .person-card {
            padding: 34px;
          }

          .person-head {
            display: flex;
            align-items: center;
            gap: 24px;
            margin-bottom: 32px;
          }

          .person-avatar,
          .info-icon {
            width: 74px;
            height: 74px;
            border-radius: 999px;
            border: 1px solid rgba(246,185,0,.75);
            background:
              radial-gradient(circle at center, rgba(246,185,0,.24), transparent 62%),
              #0b0b0b;
            color: #f6b900;
            display: grid;
            place-items: center;
            font-size: 34px;
            flex: 0 0 auto;
            box-shadow: 0 0 26px rgba(246,185,0,.14);
          }

          .person-avatar {
            overflow: hidden;
            border: 2px solid rgba(246,185,0,.9);
            box-shadow:
              0 0 0 6px rgba(246,185,0,.05),
              0 0 30px rgba(246,185,0,.25);
          }

          .person-avatar img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
            transition: transform .35s ease;
          }

          .person-card:hover .person-avatar img {
            transform: scale(1.08);
          }

          .person-label,
          .info-label {
            color: #f6b900;
            text-transform: uppercase;
            letter-spacing: .24em;
            font-size: 13px;
            font-weight: 900;
            margin-bottom: 8px;
          }

          .person-name {
            color: #fff;
            font-size: 31px;
            font-weight: 950;
            line-height: 1.1;
            margin: 0;
          }

          .mini-gold-line {
            width: 64px;
            height: 2px;
            margin-top: 16px;
            background: #f6b900;
            box-shadow: 0 0 18px rgba(246,185,0,.55);
          }

          .person-actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
          }

          .contact-button {
            min-height: 92px;
            border-radius: 18px;
            display: flex;
            align-items: center;
            gap: 18px;
            padding: 20px;
            text-decoration: none;
            transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
          }

          .contact-button:hover {
            transform: translateY(-3px);
            box-shadow: 0 18px 40px rgba(0,0,0,.45);
          }

          .phone-button {
            border: 1px solid rgba(246,185,0,.58);
            background: rgba(0,0,0,.48);
            color: #fff;
          }

          .phone-button:hover {
            border-color: #f6b900;
            box-shadow: 0 0 28px rgba(246,185,0,.18);
          }

          .wp-button {
            border: 1px solid rgba(58, 210, 45, .6);
            background: rgba(42, 170, 30, .10);
            color: #fff;
          }

          .wp-button:hover {
            border-color: #47d83a;
            box-shadow: 0 0 28px rgba(60,220,50,.18);
          }

          .button-icon {
            width: 56px;
            height: 56px;
            border-radius: 999px;
            display: grid;
            place-items: center;
            font-size: 26px;
            flex: 0 0 auto;
          }

          .phone-button .button-icon {
            background: rgba(246,185,0,.12);
            color: #f6b900;
            border: 1px solid rgba(246,185,0,.35);
          }

          .wp-button .button-icon {
            background: #28b51e;
            color: white;
            box-shadow: 0 0 22px rgba(40,181,30,.42);
          }

          .button-text strong {
            display: block;
            color: #fff;
            font-size: 22px;
            font-weight: 950;
            line-height: 1.15;
          }

          .button-text span {
            display: block;
            color: #f6b900;
            font-size: 16px;
            font-weight: 800;
            margin-top: 5px;
          }

          .wp-button .button-text span {
            color: #7dff6e;
          }

          .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 28px;
            margin-top: 32px;
          }

          .info-card {
            min-height: 168px;
            display: flex;
            align-items: center;
            gap: 28px;
            padding: 34px;
          }

          .info-value {
            color: #fff;
            text-decoration: none;
            font-size: clamp(22px, 2vw, 31px);
            font-weight: 900;
            line-height: 1.35;
          }

          .info-value:hover {
            color: #f6b900;
          }

          .map-link {
            display: inline-flex;
            flex-direction: column;
            gap: 10px;
            position: relative;
            padding: 4px 0;
            transition: color .25s ease, transform .25s ease;
          }

          .map-link:hover {
            color: #f6b900;
            transform: translateX(4px);
          }

          .map-link::after {
            content: "";
            width: 0;
            height: 2px;
            border-radius: 999px;
            background: linear-gradient(90deg, #f6b900, rgba(246,185,0,.12));
            box-shadow: 0 0 16px rgba(246,185,0,.45);
            transition: width .25s ease;
          }

          .map-link:hover::after {
            width: 100%;
          }

          .map-open-text {
            color: #f6b900;
            font-size: 14px;
            font-weight: 950;
            letter-spacing: .18em;
            text-transform: uppercase;
          }

          .footer-bottom {
            margin-top: 58px;
            border-top: 1px solid rgba(246,185,0,.18);
            padding-top: 32px;
            display: grid;
            grid-template-columns: auto 1fr auto;
            align-items: center;
            gap: 38px;
          }

          .footer-logo {
            font-size: clamp(32px, 3vw, 46px);
            font-weight: 950;
            font-style: italic;
            letter-spacing: -1px;
            color: #fff;
            white-space: nowrap;
          }

          .footer-logo span {
            color: #f6b900;
          }

          .footer-slogan {
            border-left: 1px solid rgba(255,255,255,.16);
            padding-left: 38px;
            color: #fff;
            letter-spacing: .45em;
            text-transform: uppercase;
            font-weight: 500;
          }

          .footer-slogan span {
            color: #f6b900;
          }

          .social-row {
            display: flex;
            gap: 18px;
          }

          .social-link {
            width: 52px;
            height: 52px;
            border-radius: 999px;
            border: 1px solid rgba(246,185,0,.45);
            color: #f6b900;
            display: grid;
            place-items: center;
            text-decoration: none;
            font-size: 22px;
            transition: .25s ease;
          }

          .social-link:hover {
            background: #f6b900;
            color: #070707;
            transform: translateY(-3px);
          }

          .copyright {
            margin-top: 28px;
            padding-top: 22px;
            border-top: 1px solid rgba(255,255,255,.06);
            color: #858585;
            text-align: center;
            font-size: 16px;
          }

          @media (max-width: 1024px) {
            .esse-premium-contact { padding: 58px 24px 34px; }
            .person-grid, .info-grid { grid-template-columns: 1fr; }
            .footer-bottom { grid-template-columns: 1fr; text-align: center; justify-items: center; }
            .footer-slogan { border-left: 0; padding-left: 0; letter-spacing: .25em; }
          }

          @media (max-width: 640px) {
            .person-card, .info-card { padding: 24px; }
            .person-head { align-items: flex-start; gap: 18px; }
            .person-avatar, .info-icon { width: 58px; height: 58px; font-size: 27px; }
            .person-name { font-size: 25px; }
            .person-actions { grid-template-columns: 1fr; }
            .contact-button { min-height: 82px; }
            .button-text strong { font-size: 20px; }
            .info-card { align-items: flex-start; }
            .map-open-text { font-size: 12px; letter-spacing: .14em; }
          }
        `}</style>

        <div className="contact-inner">
          <div className="contact-kicker">İletişim</div>
          <h3 className="contact-title">Bize Ulaşın</h3>
          <div className="contact-line" />
          <p className="contact-desc">
            Sorularınız, teklif talepleriniz veya randevu için bizimle iletişime geçebilirsiniz.
          </p>

          <div className="person-grid">
            {[
              {
                name: "Numan Enes Yıldız",
                phone: "0532 152 25 85",
                tel: "05321522585",
                whatsapp: "905321522585",
                image: "/team/numan.png"
              },
              {
                name: "Sinan Değer",
                phone: "0545 922 72 72",
                tel: "05459227272",
                whatsapp: "905459227272",
                image: "/team/sinan.png"
              },
            ].map((person) => (
              <div className="person-card" key={person.tel}>
                <div className="person-head">
                  <div className="person-avatar">
                    <img src={person.image} alt={`${person.name} profil fotoğrafı`} />
                  </div>
                  <div>
                    <div className="person-label">İletişim Yetkilisi</div>
                    <h4 className="person-name">{person.name}</h4>
                    <div className="mini-gold-line" />
                  </div>
                </div>

                <div className="person-actions">
                  <a className="contact-button phone-button" href={`tel:${person.tel}`}>
                    <span className="button-icon">☎</span>
                    <span className="button-text">
                      <strong>{person.phone}</strong>
                      <span>Ara</span>
                    </span>
                  </a>

                  <a
                    className="contact-button wp-button"
                    href={`https://wa.me/${person.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="button-icon">☘</span>
                    <span className="button-text">
                      <strong>WhatsApp</strong>
                      <span>Mesaj Gönder</span>
                    </span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="info-grid">
            <div className="info-card">
              <div className="info-icon">✉</div>
              <div>
                <div className="info-label">E-Posta</div>
                <a className="info-value" href="mailto:motorsesse@gmail.com">
                  motorsesse@gmail.com
                </a>
              </div>
            </div>

            <div className="info-card">
              <div className="info-icon">📍</div>
              <div>
                <div className="info-label">Adres</div>
                <a
                  className="info-value map-link"
                  href="https://www.google.com/maps/place/Esse+Motors/@39.9245554,41.1799037,17z/data=!3m1!4b1!4m6!3m5!1s0x406e59181a089a79:0x91a8c730eee45a2!8m2!3d39.9245554!4d41.1799037!16s%2Fg%2F11z7w1cxh2?hl=tr&entry=ttu&g_ep=EgoyMDI2MDUyMC4wIKXMDSoASAFQAw%3D%3D"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Esse Motors Google Maps konumunu aç"
                >
                  <span>
                    Gez Köy Mahallesi E80 Bulvarı
                    <br />
                    Erzurum Otonomi No 167
                  </span>
                  <span className="map-open-text">Haritada Aç →</span>
                </a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <div className="footer-logo">
              ESSE<span>MOTORS</span>
            </div>

            <div className="footer-slogan">
              Güveniniz, <span>Yolumuz.</span>
            </div>

            <div className="social-row">
              <a className="social-link" href="https://wa.me/905321522585" target="_blank" rel="noreferrer">☘</a>
              <a className="social-link" href="tel:05321522585">☎</a>
              <a className="social-link" href="mailto:motorsesse@gmail.com">✉</a>
            </div>
          </div>

          <div className="copyright">
            © 2026 ESSEMOTORS. Tüm hakları saklıdır.
          </div>
        </div>
      </footer>
    </main>
  );
}
