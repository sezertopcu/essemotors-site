"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { getCarById, type CarType } from "../../../lib/carStore";

type ExtendedCarType = CarType & {
  expertReportImage?: string;
  expertReportPdf?: string;
  expertReportPdfName?: string;
  expertiseImage?: string;
  expertisePdf?: string;
  expertisePdfName?: string;
  paintStatus?: string;
  changedStatus?: string;
  localPaintStatus?: string;
  tramerStatus?: string;
};

export default function CarDetailPage() {
  const params = useParams<{ id: string }>();
  const carId = useMemo(() => {
    const raw = params?.id;
    return Array.isArray(raw) ? raw[0] : raw;
  }, [params]);

  const [car, setCar] = useState<CarType | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [isExpertImageOpen, setIsExpertImageOpen] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const thumbRowRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadCar() {
      if (!carId) return;

      setLoaded(false);

      const foundCar = await getCarById(carId);

      if (!isMounted) return;

      setCar(foundCar ?? null);
      setLoaded(true);
    }

    loadCar();

    return () => {
      isMounted = false;
    };
  }, [carId]);

  const title = car ? `${car.brand || ""} ${car.model || ""}`.trim() || "Araç" : "Araç";
  const specs = car?.technical?.length
    ? car.technical
    : car
      ? [
          { label: "Marka", value: car.brand },
          { label: "Model", value: car.model },
          { label: "Versiyon", value: car.version },
          { label: "Yıl", value: car.year },
          { label: "Kilometre", value: car.km },
          { label: "Yakıt Tipi", value: car.fuel },
          { label: "Vites", value: car.transmission },
          { label: "Kasa Tipi", value: car.bodyType },
        ].filter((item) => item.value)
      : [];

  const gallery = car ? [car.mainPhoto, ...(car.gallery || [])].filter(Boolean) as string[] : [];
  const activePhoto = gallery[activePhotoIndex] || "";

  const extendedCar = car as ExtendedCarType | null;
  const expertReportImage =
    extendedCar?.expertReportImage || extendedCar?.expertiseImage || "";
  const expertReportPdf =
    extendedCar?.expertReportPdf || extendedCar?.expertisePdf || "";
  const expertReportPdfName =
    extendedCar?.expertReportPdfName ||
    extendedCar?.expertisePdfName ||
    "Ekspertiz Raporu PDF";

  const paintStatus = extendedCar?.paintStatus?.trim() || "Orijinal";
  const changedStatus = extendedCar?.changedStatus?.trim() || "Yok";
  const localPaintStatus = extendedCar?.localPaintStatus?.trim() || "Yok";
  const tramerStatus =
    extendedCar?.tramerStatus?.trim() ||
    car?.technical?.find((x) => x.label.toLowerCase().includes("hasar"))?.value ||
    "Bilgi Yok";

  function goPrevPhoto() {
    if (gallery.length <= 1) return;
    setActivePhotoIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  }

  function goNextPhoto() {
    if (gallery.length <= 1) return;
    setActivePhotoIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  }

  useEffect(() => {
    setActivePhotoIndex(0);
  }, [carId]);

  useEffect(() => {
    if (activePhotoIndex > Math.max(gallery.length - 1, 0)) {
      setActivePhotoIndex(0);
    }
  }, [activePhotoIndex, gallery.length]);

  useEffect(() => {
    const row = thumbRowRef.current;
    if (!row) return;

    const activeThumb = row.children[activePhotoIndex] as HTMLElement | undefined;
    if (!activeThumb) return;

    activeThumb.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activePhotoIndex, gallery.length]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") goPrevPhoto();
      if (event.key === "ArrowRight") goNextPhoto();
      if (event.key === "Escape") {
        setIsExpertImageOpen(false);
        setIsGalleryOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [gallery.length]);

  if (!loaded) {
    return (
      <main className="esse-page empty-page">
        <style>{baseCss}</style>
        <div className="empty-box">Araç yükleniyor...</div>
      </main>
    );
  }

  if (!car) {
    return (
      <main className="esse-page empty-page">
        <style>{baseCss}</style>
        <div className="empty-box">
          <h1>Araç Bulunamadı</h1>
          <p>Bu araç kaydı Supabase veritabanında bulunamadı.</p>
          <a href="/" className="backHome">Ana Sayfaya Dön</a>
        </div>
      </main>
    );
  }

  return (
    <main className="esse-page">
      <style>{baseCss}</style>

      <header className="topbar">
        <a href="/" className="logo">ESSE<span>MOTORS</span></a>
        <nav className="nav">
          <a href="/#araclar">Araçlar</a>
          <a href="/#hakkimizda">Hakkımızda</a>
          <a href="/#iletisim">İletişim</a>
        </nav>
        <button className="menuBtn">≡</button>
      </header>

      <div className="wrap">
        <a className="back" href="/">← Geri Dön</a>

        <section className="heroCard">
          <div className="heroGrid">
            <div className="heroInfo">
              {car.year && <div className="badge">{car.year}</div>}
              <h1 className="title">{title}</h1>
              {car.version && <div className="subtitle">{car.version}</div>}
              <div className="heroDivider" />
              <div className="price">{car.price || "Fiyat Sorunuz"}</div>
            </div>

            <div className="heroImageBox">
              {activePhoto ? (
                <img
                  className="mainCarImage"
                  src={activePhoto}
                  alt={`${title} fotoğraf ${activePhotoIndex + 1}`}
                  onClick={() => setIsGalleryOpen(true)}
                />
              ) : (
                <div className="carPlaceholder" />
              )}

              {gallery.length > 1 && (
                <>
                  <button type="button" className="galleryArrow galleryArrowLeft" onClick={goPrevPhoto} aria-label="Önceki fotoğraf">
                    ‹
                  </button>
                  <button type="button" className="galleryArrow galleryArrowRight" onClick={goNextPhoto} aria-label="Sonraki fotoğraf">
                    ›
                  </button>
                </>
              )}

              <div className="photoCounter">
                <div className="counterPill">{Math.min(activePhotoIndex + 1, Math.max(gallery.length, 1))} / {Math.max(gallery.length, 1)}</div>
                <button
                  type="button"
                  className="expandPill"
                  onClick={() => setIsGalleryOpen(true)}
                  aria-label="Fotoğrafı tam ekran aç"
                >
                  ↗
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="thumbRow" ref={thumbRowRef}>
          {gallery.length > 0 ? (
            gallery.map((image, i) => (
              <button
                type="button"
                key={`${image}-${i}`}
                className={`thumb ${i === activePhotoIndex ? "active" : ""}`}
                onClick={() => setActivePhotoIndex(i)}
                aria-label={`${i + 1}. fotoğrafı göster`}
              >
                <img src={image} alt={`${title} fotoğraf ${i + 1}`} />
              </button>
            ))
          ) : (
            ["Ana Fotoğraf", "Arka Görünüm", "İç Mekan", "Konsol", "Koltuklar"].map((item, i) => (
              <button type="button" key={item} className={`thumb ${i === 0 ? "active" : ""}`}>{item}</button>
            ))
          )}
        </section>

        <section className="contentGrid">
          <div className="card technical">
            <h2 className="cardTitle">Teknik Özellikler</h2>
            <div className="specList">
              {specs.map((item, index) => (
                <div className="specRow" key={`${item.label}-${index}`}>
                  <span className="specIcon">◈</span>
                  <span className="specLabel">{item.label}</span>
                  <span className="specValue">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rightCol">
            <div className="card featuresCard">
              <h2 className="cardTitle">Donanım ve Özellikler</h2>
              <div className="featureGrid">
                {(car.features || []).map((feature, index) => (
                  <div className="featureItem" key={`${feature}-${index}`}>
                    <span className="check">✓</span>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card description">
              <h2 className="cardTitle">Araç Açıklaması</h2>
              <p>{car.description || "Bu araç için açıklama henüz eklenmedi."}</p>
            </div>
          </div>
        </section>

        <section className="bottomGrid">
          <div className="card expertise">
            <h2 className="cardTitle">Ekspertiz Raporu</h2>
            <div className="expertContent">
              <div className="carSketch">▥</div>
              <div className="expertRows">
                <div className="expertRow"><span className="dot yellow" /><span>Boya</span><b>{paintStatus}</b></div>
                <div className="expertRow"><span className="dot red" /><span>Değişen</span><b>{changedStatus}</b></div>
                <div className="expertRow"><span className="dot" /><span>Lokal Boya</span><b>{localPaintStatus}</b></div>
                <div className="expertRow"><span className="dot" /><span>Tramer Kaydı</span><b>{tramerStatus}</b></div>
              </div>
            </div>

            {(expertReportImage || expertReportPdf) && (
              <div className="expertReportActions">
                {expertReportImage && (
                  <button
                    type="button"
                    className="expertReportBtn imageReportBtn"
                    onClick={() => setIsExpertImageOpen(true)}
                  >
                    🖼 Rapor Görselini Aç
                  </button>
                )}

                {expertReportPdf && (
                  <a
                    className="expertReportBtn pdfReportBtn"
                    href={expertReportPdf}
                    target="_blank"
                    rel="noreferrer"
                  >
                    📄 {expertReportPdfName}
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="card contactCard">
            <h2 className="cardTitle">Hemen İletişime Geçin</h2>
            <p>Detaylı bilgi almak veya aracı yerinde görmek için bizimle iletişime geçin.</p>
            <div className="contactBtns">
              <a className="callBtn" href="tel:05321522585">☎ Hemen Ara<br />0532 152 25 85</a>
              <a className="wpBtn" href="https://wa.me/905321522585">◉ WhatsApp<br />Mesaj Gönder</a>
            </div>
          </div>
        </section>

        <section className="trustRow">
          <div className="trustItem"><div className="trustIcon">♛</div><div><b>Güvenilir Alışveriş</b><span>%100 Müşteri Memnuniyeti</span></div></div>
          <div className="trustItem"><div className="trustIcon">▣</div><div><b>Exper Raporlu</b><span>Detaylı Ekspertiz Garantisi</span></div></div>
          <div className="trustItem"><div className="trustIcon">▤</div><div><b>Kolay Finansman</b><span>Kredi ve Taksit İmkanı</span></div></div>
          <div className="trustItem"><div className="trustIcon">↔</div><div><b>Takasa Uygun</b><span>Eski Aracınızı Getirin</span></div></div>
        </section>
      </div>

      {isGalleryOpen && activePhoto && (
        <div className="galleryModal" onClick={() => setIsGalleryOpen(false)}>
          <button
            type="button"
            className="galleryClose"
            onClick={() => setIsGalleryOpen(false)}
            aria-label="Galeriyi kapat"
          >
            ×
          </button>

          {gallery.length > 1 && (
            <button
              type="button"
              className="galleryMiniArrow left"
              onClick={(event) => {
                event.stopPropagation();
                goPrevPhoto();
              }}
              aria-label="Önceki fotoğraf"
            >
              ‹
            </button>
          )}

          <div
            className="galleryModalInner"
            onClick={(event) => event.stopPropagation()}
            onTouchStart={(event) => {
              touchStartX.current = event.targetTouches[0].clientX;
              touchEndX.current = event.targetTouches[0].clientX;
            }}
            onTouchMove={(event) => {
              touchEndX.current = event.targetTouches[0].clientX;
            }}
            onTouchEnd={() => {
              const diff = touchStartX.current - touchEndX.current;

              if (diff > 70) {
                goNextPhoto();
              }

              if (diff < -70) {
                goPrevPhoto();
              }

              touchStartX.current = 0;
              touchEndX.current = 0;
            }}
          >
            <img src={activePhoto} alt={`${title} tam ekran fotoğraf`} />
          </div>

          {gallery.length > 1 && (
            <button
              type="button"
              className="galleryMiniArrow right"
              onClick={(event) => {
                event.stopPropagation();
                goNextPhoto();
              }}
              aria-label="Sonraki fotoğraf"
            >
              ›
            </button>
          )}

          <div className="galleryModalCounter">
            {Math.min(activePhotoIndex + 1, Math.max(gallery.length, 1))} / {Math.max(gallery.length, 1)}
          </div>
        </div>
      )}

      {isExpertImageOpen && expertReportImage && (
        <div className="expertModal" onClick={() => setIsExpertImageOpen(false)}>
          <button
            type="button"
            className="expertModalClose"
            onClick={() => setIsExpertImageOpen(false)}
          >
            ×
          </button>
          <div className="expertModalInner" onClick={(event) => event.stopPropagation()}>
            <img src={expertReportImage} alt={`${title} ekspertiz raporu`} />
          </div>
        </div>
      )}
    </main>
  );
}

const baseCss = `
* { box-sizing: border-box; }
body { margin: 0; background: #000; }
.esse-page { min-height: 100vh; background: #030303; color: #fff; font-family: Arial, Helvetica, sans-serif; overflow-x: hidden; }
.empty-page { display: grid; place-items: center; }
.empty-box { text-align: center; color: #fff; }
.empty-box h1 { font-size: 36px; margin-bottom: 10px; }
.empty-box p { color: #aaa; }
.backHome { display: inline-block; margin-top: 20px; color: #f6b900; text-decoration: none; border: 1px solid rgba(246,185,0,.45); padding: 14px 24px; border-radius: 16px; }
.topbar { position: sticky; top: 0; z-index: 50; height: 86px; display: flex; align-items: center; justify-content: space-between; padding: 0 56px; background: rgba(0,0,0,.86); backdrop-filter: blur(16px); border-bottom: 1px solid rgba(245,178,0,.14); }
.logo { color: #fff; text-decoration: none; font-size: 32px; font-weight: 950; font-style: italic; letter-spacing: -1px; line-height: 1; }
.logo span { color: #f6b900; }
.nav { display: flex; align-items: center; gap: 18px; }
.nav a { color: #fff; text-decoration: none; font-size: 13px; font-weight: 800; letter-spacing: 5px; text-transform: uppercase; padding: 16px 34px; border-radius: 18px; background: rgba(0,0,0,.42); border: 1px solid rgba(246,185,0,.22); transition: .25s ease; }
.nav a:hover { color: #f6b900; border-color: rgba(246,185,0,.75); background: rgba(246,185,0,.08); box-shadow: 0 0 28px rgba(246,185,0,.22); }
.menuBtn { width: 54px; height: 54px; border-radius: 999px; border: 1px solid rgba(246,185,0,.7); background: rgba(0,0,0,.5); color: #f6b900; font-size: 24px; display: grid; place-items: center; box-shadow: 0 0 18px rgba(246,185,0,.12); }
.wrap { width: min(1200px, calc(100% - 56px)); margin: 0 auto; }
.back { display: inline-block; margin: 26px 0 18px; color: #f6b900; font-size: 14px; text-decoration: none; }
.heroCard { position: relative; min-height: 520px; border-radius: 34px; overflow: hidden; border: 1px solid rgba(246,185,0,.16); background: linear-gradient(135deg, #070707, #020202 52%, #0a0700); box-shadow: inset 0 0 0 1px rgba(255,255,255,.03), 0 34px 90px rgba(0,0,0,.65); }
.heroCard:before { content: ""; position: absolute; inset: 0; background: radial-gradient(circle at 75% 40%, rgba(246,185,0,.18), transparent 34%), linear-gradient(90deg, rgba(0,0,0,.95) 0%, rgba(0,0,0,.82) 36%, rgba(0,0,0,.16) 67%, rgba(0,0,0,.45) 100%); z-index: 2; pointer-events: none; }
.heroGrid { position: relative; z-index: 3; display: grid; grid-template-columns: 36% 64%; min-height: 520px; }
.heroInfo { padding: 64px 0 56px 58px; display: flex; flex-direction: column; justify-content: center; }
.badge { width: fit-content; color: #f6b900; font-weight: 900; border: 1px solid rgba(246,185,0,.55); border-radius: 999px; padding: 10px 26px; font-size: 14px; margin-bottom: 34px; background: rgba(246,185,0,.055); box-shadow: 0 0 28px rgba(246,185,0,.10); }
.title { font-size: clamp(36px, 3.5vw, 44px); font-weight: 950; line-height: .98; margin: 0; letter-spacing: -1.4px; text-shadow: 0 12px 34px rgba(0,0,0,.8); max-width: 330px; word-break: normal; }
.subtitle { margin: 14px 0 0; color: #f6b900; font-size: 22px; font-weight: 900; text-transform: uppercase; letter-spacing: .4px; }
.heroDivider { width: 88px; height: 2px; margin: 42px 0 34px; background: linear-gradient(90deg, #f6b900, transparent); box-shadow: 0 0 18px rgba(246,185,0,.35); }
.price { color: #f6b900; font-size: clamp(34px, 3vw, 40px); font-weight: 950; letter-spacing: -1px; margin-bottom: 0; text-shadow: 0 0 28px rgba(246,185,0,.16); }
.heroImageBox { position: relative; min-height: 520px; display: flex; align-items: stretch; justify-content: stretch; }
.mainCarImage { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.galleryArrow { position: absolute; top: 50%; transform: translateY(-50%); z-index: 5; width: 58px; height: 58px; border-radius: 999px; border: 1px solid rgba(246,185,0,.75); background: rgba(0,0,0,.55); color: #f6b900; font-size: 46px; line-height: 1; display: grid; place-items: center; cursor: pointer; backdrop-filter: blur(10px); transition: .25s ease; }
.galleryArrow:hover { background: rgba(246,185,0,.16); box-shadow: 0 0 28px rgba(246,185,0,.35); }
.galleryArrowLeft { left: 28px; }
.galleryArrowRight { right: 28px; }
.carPlaceholder { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(255,255,255,.06), transparent 18%), radial-gradient(circle at 62% 45%, rgba(246,185,0,.18), transparent 26%), linear-gradient(145deg, #151515 0%, #080808 48%, #000 100%); }
.carPlaceholder:before { content: "BÜYÜK ARAÇ FOTOĞRAFI"; position: absolute; inset: 0; display: grid; place-items: center; color: rgba(255,255,255,.35); font-size: 28px; font-weight: 900; letter-spacing: 6px; }
.photoCounter { position: absolute; right: 28px; bottom: 28px; z-index: 4; display: flex; align-items: center; gap: 14px; }
.counterPill, .expandPill { background: rgba(0,0,0,.58); border: 1px solid rgba(255,255,255,.1); border-radius: 999px; padding: 12px 18px; font-size: 14px; backdrop-filter: blur(12px); }
.expandPill { width: 46px; height: 46px; padding: 0; display: grid; place-items: center; }
.thumbRow { margin-top: 24px; display: flex; gap: 18px; height: 104px; overflow-x: auto; overflow-y: hidden; padding-bottom: 8px; scroll-behavior: smooth; }
.thumbRow::-webkit-scrollbar { height: 8px; }
.thumbRow::-webkit-scrollbar-track { background: rgba(255,255,255,.04); border-radius: 999px; }
.thumbRow::-webkit-scrollbar-thumb { background: rgba(246,185,0,.55); border-radius: 999px; }
.thumb { flex: 0 0 172px; height: 96px; border-radius: 16px; overflow: hidden; border: 1px solid rgba(255,255,255,.08); background: linear-gradient(135deg, #191919, #070707); display: grid; place-items: center; color: rgba(255,255,255,.46); font-size: 13px; font-weight: 700; cursor: pointer; padding: 0; transition: .25s ease; }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.thumb.active { scroll-margin-inline: 48px; border-color: #f6b900; box-shadow: 0 0 24px rgba(246,185,0,.35); transform: translateY(-2px); }
.morePhotos { border-radius: 16px; border: 1px solid rgba(255,255,255,.08); background: linear-gradient(135deg, #191919, #090909); display: grid; place-items: center; text-align: center; }
.morePhotos b { display: block; font-size: 28px; }
.morePhotos span { color: #b7b7b7; font-size: 13px; }
.contentGrid { margin-top: 26px; display: grid; grid-template-columns: 42% 58%; gap: 22px; align-items: start; }
.card { border-radius: 22px; border: 1px solid rgba(255,255,255,.08); background: radial-gradient(circle at top left, rgba(255,255,255,.045), transparent 34%), linear-gradient(135deg, rgba(16,16,16,.96), rgba(6,6,6,.98)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.025), 0 22px 60px rgba(0,0,0,.42); padding: 30px; }
.cardTitle { margin: 0 0 28px; font-size: 22px; font-weight: 950; letter-spacing: -.3px; text-transform: uppercase; }
.technical { min-height: 570px; }
.specList { display: grid; gap: 15px; }
.specRow { display: grid; grid-template-columns: 28px 1fr auto; align-items: center; gap: 12px; font-size: 14px; }
.specIcon { color: #f6b900; }
.specLabel { color: #c8c8c8; }
.specValue { color: #fff; font-weight: 700; }
.rightCol { display: grid; gap: 22px; }
.featuresCard { min-height: 392px; }
.featureGrid { display: grid; grid-template-columns: 1fr 1fr; column-gap: 44px; row-gap: 18px; }
.featureItem { display: flex; align-items: center; gap: 12px; color: #e7e7e7; font-size: 14px; }
.check { color: #f6b900; width: 20px; height: 20px; border: 1px solid rgba(246,185,0,.55); border-radius: 999px; display: grid; place-items: center; font-size: 12px; flex: 0 0 auto; }
.description { min-height: 156px; }
.description p { margin: 0; color: #bdbdbd; line-height: 1.9; font-size: 14px; }
.bottomGrid { margin-top: 22px; display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
.expertise, .contactCard { min-height: 292px; }
.expertContent { display: grid; grid-template-columns: 150px 1fr; gap: 26px; align-items: center; }
.carSketch { height: 170px; border-radius: 80px; border: 1px solid rgba(255,255,255,.08); background: radial-gradient(circle at center, rgba(255,255,255,.08), rgba(255,255,255,.02)); display: grid; place-items: center; color: rgba(255,255,255,.22); font-size: 54px; }
.expertRows { display: grid; gap: 13px; }
.expertRow { display: grid; grid-template-columns: 14px 1fr auto; gap: 10px; align-items: center; font-size: 14px; }
.dot { width: 10px; height: 10px; border-radius: 999px; background: #32b45f; }
.dot.red { background: #e95b4f; }
.dot.yellow { background: #c5cb3d; }

.expertReportActions { margin-top: 28px; padding-top: 22px; border-top: 1px solid rgba(255,255,255,.08); display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.expertReportBtn { min-height: 54px; border-radius: 14px; border: 1px solid rgba(246,185,0,.48); background: rgba(246,185,0,.08); color: #f6b900; display: grid; place-items: center; text-align: center; font-weight: 900; text-decoration: none; cursor: pointer; padding: 0 16px; transition: .25s ease; }
.expertReportBtn:hover { background: rgba(246,185,0,.16); box-shadow: 0 0 26px rgba(246,185,0,.18); transform: translateY(-2px); }
.pdfReportBtn { border-color: rgba(255,255,255,.14); background: rgba(255,255,255,.055); color: #fff; }
.pdfReportBtn:hover { color: #f6b900; border-color: rgba(246,185,0,.48); }
.expertModal { position: fixed; inset: 0; z-index: 200; background: rgba(0,0,0,.88); backdrop-filter: blur(14px); display: grid; place-items: center; padding: 28px; }
.expertModalInner { width: min(980px, 100%); max-height: 88vh; border-radius: 24px; overflow: hidden; border: 1px solid rgba(246,185,0,.28); background: #060606; box-shadow: 0 34px 110px rgba(0,0,0,.72); }
.expertModalInner img { width: 100%; height: auto; max-height: 88vh; object-fit: contain; display: block; }
.expertModalClose { position: fixed; top: 24px; right: 28px; z-index: 210; width: 52px; height: 52px; border-radius: 999px; border: 1px solid rgba(246,185,0,.55); background: rgba(0,0,0,.68); color: #f6b900; font-size: 34px; line-height: 1; cursor: pointer; }
.contactCard { display: flex; flex-direction: column; justify-content: center; }
.contactCard p { color: #bdbdbd; line-height: 1.8; margin: 0 0 36px; }
.contactBtns { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.callBtn, .wpBtn { min-height: 74px; border-radius: 14px; font-weight: 900; border: 1px solid rgba(246,185,0,.55); text-decoration: none; display: grid; place-items: center; text-align: center; }
.callBtn { background: linear-gradient(135deg,#f6b900,#ff9e00); color:#120d00; }
.wpBtn { background: transparent; color:#f6b900; }
.trustRow { display: grid; grid-template-columns: repeat(4,1fr); gap: 22px; margin: 34px 0 44px; }
.trustItem { display: flex; align-items: center; gap: 16px; color: #fff; }
.trustIcon { width: 46px; height: 46px; border-radius: 14px; background: rgba(246,185,0,.12); color: #f6b900; display: grid; place-items: center; }
.trustItem b { display:block; font-size:14px; }
.trustItem span { color:#a8a8a8; font-size:12px; }
@media (max-width: 900px) { .expertReportActions { grid-template-columns: 1fr; } .topbar { padding: 0 22px; } .nav { display: none; } .wrap { width: calc(100% - 32px); } .heroGrid { grid-template-columns: 1fr; } .heroImageBox { min-height: 360px; } .heroInfo { padding: 36px 28px; } .title { font-size: 34px; max-width: 100%; } .thumbRow { height: 98px; } .thumb { flex-basis: 145px; height: 88px; } .galleryArrow { width: 48px; height: 48px; font-size: 36px; } .galleryArrowLeft { left: 14px; } .galleryArrowRight { right: 14px; } .contentGrid, .bottomGrid, .trustRow { grid-template-columns: 1fr; } .featureGrid { grid-template-columns: 1fr; } }

.mainCarImage { cursor: zoom-in; }
.expandPill { cursor: pointer; color: #fff; }

.galleryModal {
  position: fixed;
  inset: 0;
  z-index: 500;
  background: rgba(0,0,0,.96);
  display: flex;
  align-items: center;
  justify-content: center;
  overscroll-behavior: contain;
}

.galleryModalInner {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: pan-y;
}

.galleryModalInner img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  user-select: none;
  -webkit-user-select: none;
}

.galleryClose {
  position: fixed;
  top: 18px;
  right: 18px;
  width: 42px;
  height: 42px;
  border-radius: 999px;
  border: 1px solid rgba(246,185,0,.45);
  background: rgba(0,0,0,.72);
  color: #f6b900;
  font-size: 28px;
  line-height: 1;
  z-index: 510;
  cursor: pointer;
  display: grid;
  place-items: center;
}

.galleryMiniArrow {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  width: 38px;
  height: 38px;
  border-radius: 999px;
  border: 1px solid rgba(246,185,0,.42);
  background: rgba(0,0,0,.55);
  color: #f6b900;
  font-size: 25px;
  line-height: 1;
  z-index: 510;
  cursor: pointer;
  display: grid;
  place-items: center;
  backdrop-filter: blur(8px);
}

.galleryMiniArrow.left { left: 12px; }
.galleryMiniArrow.right { right: 12px; }

.galleryModalCounter {
  position: fixed;
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  z-index: 510;
  border: 1px solid rgba(246,185,0,.32);
  background: rgba(0,0,0,.62);
  color: #f6b900;
  border-radius: 999px;
  padding: 9px 15px;
  font-size: 13px;
  font-weight: 900;
  backdrop-filter: blur(8px);
}

@media (max-width: 900px) {
  .galleryArrow {
    width: 34px;
    height: 34px;
    font-size: 24px;
    background: rgba(0,0,0,.50);
    border-color: rgba(246,185,0,.45);
  }

  .galleryArrowLeft { left: 10px; }
  .galleryArrowRight { right: 10px; }

  .photoCounter {
    right: 12px;
    bottom: 12px;
    gap: 8px;
  }

  .counterPill {
    padding: 8px 12px;
    font-size: 12px;
  }

  .expandPill {
    width: 36px;
    height: 36px;
    font-size: 15px;
  }
}

`;
