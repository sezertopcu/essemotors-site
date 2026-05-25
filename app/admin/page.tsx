"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  addCar,
  deleteCar,
  getCars,
  updateCar,
  type CarType,
} from "../../lib/carStore";

type TechSpec = {
  label: string;
  value: string;
};

type FormState = {
  brand: string;
  model: string;
  version: string;
  year: string;
  price: string;
  km: string;
  fuel: string;
  transmission: string;
  bodyType: string;
  color: string;
  engineVolume: string;
  enginePower: string;
  traction: string;
  warranty: string;
  damageRecord: string;
  paintStatus: string;
  changedStatus: string;
  localPaintStatus: string;
  tramerStatus: string;
  description: string;
};

const emptyForm: FormState = {
  brand: "",
  model: "",
  version: "",
  year: "",
  price: "",
  km: "",
  fuel: "",
  transmission: "",
  bodyType: "",
  color: "",
  engineVolume: "",
  enginePower: "",
  traction: "",
  warranty: "",
  damageRecord: "",
  paintStatus: "",
  changedStatus: "",
  localPaintStatus: "",
  tramerStatus: "",
  description: "",
};

const demoForm: FormState = {
  brand: "BMW",
  model: "5 Serisi",
  version: "520i M Sport",
  year: "2023",
  price: "2.950.000 ₺",
  km: "20.000 KM",
  fuel: "Benzin",
  transmission: "Otomatik",
  bodyType: "Sedan",
  color: "Siyah",
  engineVolume: "1598 cc",
  enginePower: "170 HP",
  traction: "Arkadan İtiş",
  warranty: "Devam Ediyor",
  damageRecord: "Tramer Kaydı Yok",
  paintStatus: "Orijinal",
  changedStatus: "Yok",
  localPaintStatus: "Yok",
  tramerStatus: "Bilgi Yok",
  description:
    "Aracımız ilk sahibinden olup, tüm bakımları yetkili serviste yapılmıştır. Boya, değişen ve hasar kaydı bulunmamaktadır. İç ve dış kondisyonu mükemmeldir.",
};

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "Esse2026!";
const ADMIN_AUTH_KEY = "essemotors-admin-auth";

function resizeImageToBase64(
  file: File,
  maxWidth = 1200,
  quality = 0.72
) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();

      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");

        if (!ctx) {
          reject(new Error("Fotoğraf işlenemedi."));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        const compressed = canvas.toDataURL("image/jpeg", quality);
        resolve(compressed);
      };

      img.onerror = () => reject(new Error("Fotoğraf okunamadı."));
      img.src = String(reader.result);
    };

    reader.onerror = () => reject(new Error("Dosya okunamadı."));
    reader.readAsDataURL(file);
  });
}

function fileToBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Dosya okunamadı."));
    reader.readAsDataURL(file);
  });
}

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

export default function AdminPage() {
  const mainPhotoRef = useRef<HTMLInputElement | null>(null);
  const extraPhotosRef = useRef<HTMLInputElement | null>(null);
  const expertImageRef = useRef<HTMLInputElement | null>(null);
  const expertPdfRef = useRef<HTMLInputElement | null>(null);

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [cars, setCars] = useState<CarType[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const [form, setForm] = useState<FormState>(demoForm);
  const [mainPhoto, setMainPhoto] = useState<string | null>(null);
  const [extraPhotos, setExtraPhotos] = useState<string[]>([]);
  const [expertReportImage, setExpertReportImage] = useState<string | null>(null);
  const [expertReportPdf, setExpertReportPdf] = useState<string | null>(null);
  const [expertReportPdfName, setExpertReportPdfName] = useState("");

  const [features, setFeatures] = useState<string[]>([
    "M Sport Paketi",
    "Adaptif LED Farlar",
    "Harman Kardon Ses Sistemi",
    "Elektrikli & Hafızalı Koltuklar",
    "Isıtmalı Ön Koltuklar",
    "Sürüş Modları",
    "Ambiyans Aydınlatma",
    "Çift Bölgeli Dijital Klima",
  ]);

  const [featureInput, setFeatureInput] = useState("");

  const [techSpecs, setTechSpecs] = useState<TechSpec[]>([
    { label: "Marka", value: "BMW" },
    { label: "Model", value: "5 Serisi" },
    { label: "Versiyon", value: "520i M Sport" },
    { label: "Yıl", value: "2023" },
    { label: "Kilometre", value: "20.000 KM" },
    { label: "Yakıt Tipi", value: "Benzin" },
    { label: "Vites", value: "Otomatik" },
    { label: "Motor Hacmi", value: "1598 cc" },
    { label: "Motor Gücü", value: "170 HP" },
    { label: "Kasa Tipi", value: "Sedan" },
    { label: "Renk", value: "Siyah" },
    { label: "Çekiş", value: "Arkadan İtiş" },
    { label: "Garanti", value: "Devam Ediyor" },
    { label: "Hasar Kaydı", value: "Tramer Kaydı Yok" },
  ]);

  const [techLabel, setTechLabel] = useState("");
  const [techValue, setTechValue] = useState("");

  useEffect(() => {
    const auth = sessionStorage.getItem(ADMIN_AUTH_KEY);

    async function loadCars() {
      const savedCars = await getCars();
      setCars(savedCars);
    }

    if (auth === "true") {
      setIsUnlocked(true);
      loadCars();
    }
  }, []);

  function handleAdminLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      adminUsername.trim() === ADMIN_USERNAME &&
      adminPassword === ADMIN_PASSWORD
    ) {
      sessionStorage.setItem(ADMIN_AUTH_KEY, "true");
      setIsUnlocked(true);
      setLoginError("");
      getCars().then(setCars);
      return;
    }

    setLoginError("Kullanıcı adı veya şifre hatalı.");
  }

  function handleAdminLogout() {
    sessionStorage.removeItem(ADMIN_AUTH_KEY);
    setIsUnlocked(false);
    setAdminUsername("");
    setAdminPassword("");
    setLoginError("");
  }

  async function refreshCars() {
    const savedCars = await getCars();
    setCars(savedCars);
  }

  function updateField(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleMainPhoto(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;

    const base64 = await resizeImageToBase64(file, 1200, 0.72);
    setMainPhoto(base64);
  }

  async function handleExtraPhotos(fileList: FileList | null) {
    if (!fileList) return;

    const selected = await Promise.all(
      Array.from(fileList).map((file) => resizeImageToBase64(file, 900, 0.62))
    );

    setExtraPhotos((prev) => [...prev, ...selected]);
  }

  async function handleExpertImage(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;

    const base64 = await resizeImageToBase64(file, 1400, 0.78);
    setExpertReportImage(base64);
  }

  async function handleExpertPdf(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;

    const base64 = await fileToBase64(file);
    setExpertReportPdf(base64);
    setExpertReportPdfName(file.name);
  }

  function removeExtraPhoto(index: number) {
    setExtraPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  function removeExpertImage() {
    setExpertReportImage(null);
    if (expertImageRef.current) expertImageRef.current.value = "";
  }

  function removeExpertPdf() {
    setExpertReportPdf(null);
    setExpertReportPdfName("");
    if (expertPdfRef.current) expertPdfRef.current.value = "";
  }

  function addFeature() {
    const clean = featureInput.trim();
    if (!clean) return;

    setFeatures((prev) => [...prev, clean]);
    setFeatureInput("");
  }

  function removeFeature(index: number) {
    setFeatures((prev) => prev.filter((_, i) => i !== index));
  }

  function addTechSpec() {
    const label = techLabel.trim();
    const value = techValue.trim();
    if (!label || !value) return;

    setTechSpecs((prev) => [...prev, { label, value }]);
    setTechLabel("");
    setTechValue("");
  }

  function removeTechSpec(index: number) {
    setTechSpecs((prev) => prev.filter((_, i) => i !== index));
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
    setMainPhoto(null);
    setExtraPhotos([]);
    setExpertReportImage(null);
    setExpertReportPdf(null);
    setExpertReportPdfName("");
    setFeatures([]);
    setFeatureInput("");
    setTechSpecs([]);
    setTechLabel("");
    setTechValue("");

    if (mainPhotoRef.current) mainPhotoRef.current.value = "";
    if (extraPhotosRef.current) extraPhotosRef.current.value = "";
    if (expertImageRef.current) expertImageRef.current.value = "";
    if (expertPdfRef.current) expertPdfRef.current.value = "";
  }

  function fillDemo() {
    setEditingId(null);
    setForm(demoForm);
    setMainPhoto(null);
    setExtraPhotos([]);
    setExpertReportImage(null);
    setExpertReportPdf(null);
    setExpertReportPdfName("");
    setFeatures([
      "M Sport Paketi",
      "Adaptif LED Farlar",
      "Harman Kardon Ses Sistemi",
      "Elektrikli & Hafızalı Koltuklar",
      "Isıtmalı Ön Koltuklar",
      "Sürüş Modları",
      "Ambiyans Aydınlatma",
      "Çift Bölgeli Dijital Klima",
    ]);
    setTechSpecs([
      { label: "Marka", value: "BMW" },
      { label: "Model", value: "5 Serisi" },
      { label: "Versiyon", value: "520i M Sport" },
      { label: "Yıl", value: "2023" },
      { label: "Kilometre", value: "20.000 KM" },
      { label: "Yakıt Tipi", value: "Benzin" },
      { label: "Vites", value: "Otomatik" },
      { label: "Motor Hacmi", value: "1598 cc" },
      { label: "Motor Gücü", value: "170 HP" },
      { label: "Kasa Tipi", value: "Sedan" },
      { label: "Renk", value: "Siyah" },
      { label: "Çekiş", value: "Arkadan İtiş" },
      { label: "Garanti", value: "Devam Ediyor" },
      { label: "Hasar Kaydı", value: "Tramer Kaydı Yok" },
    ]);
  }

  function buildCar(): CarType {
    // Teknik özellikler artık sağ taraftaki "Teknik Özellik Ekle" listesinden yönetilir.
    // Böylece Marka/Model/Yıl gibi sabit görünen satırlar da silinince gerçekten silinir,
    // kaydetme sırasında tekrar otomatik eklenmez.
    const cleanedTechSpecs = techSpecs
      .map((item) => ({
        label: item.label.trim(),
        value: item.value.trim(),
      }))
      .filter((item) => item.label && item.value);

    return {
      id: editingId ?? crypto.randomUUID(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      version: form.version.trim(),
      year: form.year.trim(),
      price: form.price.trim(),
      km: form.km.trim(),
      fuel: form.fuel.trim(),
      transmission: form.transmission.trim(),
      bodyType: form.bodyType.trim(),
      mainPhoto: mainPhoto ?? undefined,
      gallery: extraPhotos,
      features,
      technical: cleanedTechSpecs,
      description: form.description.trim(),
      paintStatus: form.paintStatus.trim(),
      changedStatus: form.changedStatus.trim(),
      localPaintStatus: form.localPaintStatus.trim(),
      tramerStatus: form.tramerStatus.trim(),
      expertReportImage: expertReportImage ?? undefined,
      expertReportPdf: expertReportPdf ?? undefined,
      expertReportPdfName: expertReportPdfName || undefined,
      expertiseImage: expertReportImage ?? undefined,
      expertisePdf: expertReportPdf ?? undefined,
      expertisePdfName: expertReportPdfName || undefined,
    } as ExtendedCarType;
  }

  async function saveCar() {
    if (isSaving) return;

    if (!form.brand.trim() || !form.model.trim()) {
      alert("Marka ve model alanı boş bırakılamaz.");
      return;
    }

    try {
      setIsSaving(true);

      const car = buildCar();

      if (editingId) {
        await updateCar(car);
        alert("Araç güncellendi.");
      } else {
        await addCar(car);
        alert("Araç kaydedildi. Ana sayfada otomatik görünecek.");
      }

      await refreshCars();
      resetForm();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Araç kaydedilirken bilinmeyen bir hata oluştu.";

      console.error("Araç kayıt hatası:", error);
      alert(message);
    } finally {
      setIsSaving(false);
    }
  }

  function editCar(car: CarType) {
    setEditingId(car.id);

    const technical = car.technical ?? [];
    const extendedCar = car as ExtendedCarType;
    const findTech = (label: string) =>
      technical.find((item) => item.label.toLowerCase() === label.toLowerCase())
        ?.value ?? "";

    setForm({
      brand: car.brand ?? "",
      model: car.model ?? "",
      version: car.version ?? "",
      year: car.year ?? "",
      price: car.price ?? "",
      km: car.km ?? "",
      fuel: car.fuel ?? "",
      transmission: car.transmission ?? "",
      bodyType: car.bodyType ?? "",
      color: findTech("Renk"),
      engineVolume: findTech("Motor Hacmi"),
      enginePower: findTech("Motor Gücü"),
      traction: findTech("Çekiş"),
      warranty: findTech("Garanti"),
      damageRecord: findTech("Hasar Kaydı"),
      paintStatus: extendedCar.paintStatus ?? "Orijinal",
      changedStatus: extendedCar.changedStatus ?? "Yok",
      localPaintStatus: extendedCar.localPaintStatus ?? "Yok",
      tramerStatus:
        extendedCar.tramerStatus ||
        findTech("Hasar Kaydı") ||
        "Bilgi Yok",
      description: car.description ?? "",
    });


    setMainPhoto(car.mainPhoto ?? null);
    setExtraPhotos(car.gallery ?? []);
    setExpertReportImage(
      extendedCar.expertReportImage ??
        extendedCar.expertiseImage ??
        null
    );
    setExpertReportPdf(
      extendedCar.expertReportPdf ??
        extendedCar.expertisePdf ??
        null
    );
    setExpertReportPdfName(
      extendedCar.expertReportPdfName ??
        extendedCar.expertisePdfName ??
        ""
    );
    setFeatures(car.features ?? []);
    setTechSpecs(car.technical ?? []);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removeCar(id: string) {
    const ok = confirm("Bu aracı silmek istediğine emin misin?");
    if (!ok) return;

    await deleteCar(id);
    await refreshCars();

    if (editingId === id) resetForm();
  }

  const savedButtonText = editingId ? "Aracı Güncelle" : "Aracı Kaydet";

  if (!isUnlocked) {
    return (
      <main className="admin-login-page">
        <style>{`
          * { box-sizing: border-box; }
          body { margin: 0; background: #000; }

          .admin-login-page {
            min-height: 100vh;
            background:
              radial-gradient(circle at top left, rgba(246,185,0,.16), transparent 32%),
              radial-gradient(circle at bottom right, rgba(246,185,0,.08), transparent 35%),
              #030303;
            color: #fff;
            font-family: Arial, Helvetica, sans-serif;
            display: grid;
            place-items: center;
            padding: 24px;
          }

          .login-card {
            width: min(520px, 100%);
            border: 1px solid rgba(246,185,0,.22);
            background:
              radial-gradient(circle at top left, rgba(255,255,255,.065), transparent 35%),
              linear-gradient(145deg, rgba(18,18,18,.96), rgba(4,4,4,.98));
            border-radius: 34px;
            padding: 42px;
            box-shadow: 0 34px 100px rgba(0,0,0,.7);
          }

          .login-logo {
            font-size: 38px;
            font-weight: 950;
            font-style: italic;
            letter-spacing: -1px;
            margin-bottom: 12px;
          }

          .login-logo span {
            color: #f6b900;
          }

          .login-kicker {
            color: #f6b900;
            text-transform: uppercase;
            letter-spacing: 4px;
            font-size: 12px;
            font-weight: 950;
            margin-bottom: 34px;
          }

          .login-field {
            display: flex;
            flex-direction: column;
            gap: 10px;
            margin-bottom: 18px;
          }

          .login-field label {
            color: #f6b900;
            font-size: 13px;
            font-weight: 950;
            letter-spacing: 1.8px;
            text-transform: uppercase;
          }

          .login-field input {
            width: 100%;
            min-height: 58px;
            border-radius: 17px;
            border: 1px solid rgba(246,185,0,.18);
            background: #030303;
            color: #fff;
            outline: none;
            padding: 0 18px;
            font-size: 16px;
          }

          .login-field input:focus {
            border-color: rgba(246,185,0,.65);
            box-shadow: 0 0 26px rgba(246,185,0,.14);
          }

          .login-error {
            color: #ff6b6b;
            font-weight: 800;
            margin: 8px 0 0;
          }

          .login-btn {
            width: 100%;
            min-height: 60px;
            border: none;
            border-radius: 18px;
            background: linear-gradient(135deg, #f6b900, #ff9f00);
            color: #120d00;
            font-size: 16px;
            font-weight: 950;
            cursor: pointer;
            margin-top: 18px;
          }

          .login-note {
            color: #9f9f9f;
            line-height: 1.7;
            font-size: 13px;
            margin-top: 22px;
          }

          .login-home {
            display: inline-block;
            color: #f6b900;
            text-decoration: none;
            margin-top: 22px;
            font-weight: 900;
          }
        `}</style>

        <form className="login-card" onSubmit={handleAdminLogin}>
          <div className="login-logo">
            ESSE<span>MOTORS</span>
          </div>

          <div className="login-kicker">Yönetim Paneli Girişi</div>

          <div className="login-field">
            <label>Kullanıcı Adı</label>
            <input
              value={adminUsername}
              onChange={(event) => setAdminUsername(event.target.value)}
              placeholder="admin"
              autoComplete="username"
            />
          </div>

          <div className="login-field">
            <label>Şifre</label>
            <input
              value={adminPassword}
              onChange={(event) => setAdminPassword(event.target.value)}
              type="password"
              placeholder="Şifre"
              autoComplete="current-password"
            />
          </div>

          {loginError && <p className="login-error">{loginError}</p>}

          <button className="login-btn" type="submit">
            Yönetim Paneline Gir
          </button>

          <p className="login-note">
            Bu koruma basit admin kilididir. Gerçek yayında daha güçlü güvenlik için
            Supabase Auth veya sunucu tarafı giriş sistemi bağlanmalıdır.
          </p>

          <a href="/" className="login-home">
            ← Siteye Dön
          </a>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #000; }
        .admin-page {
          min-height: 100vh;
          background:
            radial-gradient(circle at top left, rgba(246,185,0,.12), transparent 34%),
            radial-gradient(circle at bottom right, rgba(246,185,0,.07), transparent 32%),
            #030303;
          color: #fff;
          font-family: Arial, Helvetica, sans-serif;
        }

        .admin-topbar {
          position: sticky;
          top: 0;
          z-index: 50;
          min-height: 88px;
          padding: 16px 46px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          background: rgba(0,0,0,.88);
          backdrop-filter: blur(18px);
          border-bottom: 1px solid rgba(246,185,0,.14);
        }

        .admin-logo {
          font-size: 32px;
          font-weight: 950;
          font-style: italic;
          letter-spacing: -1px;
          white-space: nowrap;
        }

        .admin-logo span {
          color: #f6b900;
        }

        .top-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }

        .site-link,
        .mini-btn {
          color: #f6b900;
          text-decoration: none;
          border: 1px solid rgba(246,185,0,.45);
          padding: 15px 24px;
          border-radius: 18px;
          font-weight: 900;
          background: rgba(0,0,0,.35);
          transition: .25s ease;
          cursor: pointer;
        }

        .site-link:hover,
        .mini-btn:hover {
          background: rgba(246,185,0,.12);
          box-shadow: 0 0 28px rgba(246,185,0,.2);
        }

        .admin-wrap {
          width: min(1440px, calc(100% - 48px));
          margin: 0 auto;
          padding: 34px 0 70px;
        }

        .notice {
          margin-bottom: 24px;
          border: 1px solid rgba(246,185,0,.15);
          background: rgba(246,185,0,.055);
          color: #e5e5e5;
          border-radius: 22px;
          padding: 18px 22px;
          line-height: 1.7;
        }

        .notice b {
          color: #f6b900;
        }

        .admin-grid {
          display: grid;
          grid-template-columns: 1.08fr .92fr;
          gap: 24px;
          align-items: start;
        }

        .panel {
          border: 1px solid rgba(246,185,0,.14);
          background:
            radial-gradient(circle at top left, rgba(255,255,255,.055), transparent 32%),
            linear-gradient(145deg, rgba(18,18,18,.96), rgba(5,5,5,.98));
          border-radius: 28px;
          padding: 28px;
          box-shadow: 0 24px 80px rgba(0,0,0,.55);
        }

        .panel h2 {
          margin: 0 0 28px;
          font-size: 28px;
          font-weight: 950;
          letter-spacing: -.5px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .field {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .field label,
        .section-label {
          color: #f6b900;
          font-size: 13px;
          font-weight: 950;
          letter-spacing: 1.8px;
          text-transform: uppercase;
        }

        input,
        textarea {
          width: 100%;
          min-height: 54px;
          border-radius: 15px;
          border: 1px solid rgba(246,185,0,.16);
          background: #030303;
          color: #fff;
          outline: none;
          padding: 0 16px;
          font-size: 15px;
        }

        textarea {
          min-height: 170px;
          padding: 16px;
          resize: vertical;
          line-height: 1.7;
        }

        input:focus,
        textarea:focus {
          border-color: rgba(246,185,0,.55);
          box-shadow: 0 0 22px rgba(246,185,0,.12);
        }

        .full {
          grid-column: 1 / -1;
        }

        .upload-box {
          min-height: 170px;
          border-radius: 22px;
          border: 1px dashed rgba(246,185,0,.42);
          background:
            radial-gradient(circle at center, rgba(246,185,0,.08), transparent 55%),
            rgba(246,185,0,.035);
          display: grid;
          place-items: center;
          text-align: center;
          cursor: pointer;
          overflow: hidden;
          transition: .25s ease;
        }

        .upload-box:hover {
          border-color: rgba(246,185,0,.78);
          box-shadow: 0 0 30px rgba(246,185,0,.12);
        }

        .upload-box strong {
          display: block;
          color: #f6b900;
          font-size: 20px;
          letter-spacing: 3px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .upload-box span {
          color: #fff;
          font-size: 13px;
          font-weight: 900;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .preview-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .photo-preview-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-top: 14px;
        }

        .photo-preview {
          position: relative;
          height: 86px;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid rgba(246,185,0,.18);
          background: #080808;
        }

        .photo-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .photo-preview button {
          position: absolute;
          top: 7px;
          right: 7px;
          width: 27px;
          height: 27px;
          border-radius: 999px;
          border: 1px solid rgba(246,185,0,.45);
          background: rgba(0,0,0,.7);
          color: #f6b900;
          cursor: pointer;
        }

        .add-row {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 12px;
          align-items: end;
          margin-top: 12px;
        }

        .tech-add-row {
          display: grid;
          grid-template-columns: 1fr 1fr auto;
          gap: 12px;
          align-items: end;
          margin-top: 12px;
        }

        .add-btn {
          min-height: 54px;
          border: none;
          border-radius: 15px;
          background: linear-gradient(135deg, #f6b900, #ff9f00);
          color: #120d00;
          padding: 0 22px;
          font-weight: 950;
          cursor: pointer;
        }

        .chip-list {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 18px;
        }

        .chip {
          border: 1px solid rgba(246,185,0,.35);
          border-radius: 999px;
          padding: 10px 15px;
          background: rgba(246,185,0,.08);
          display: flex;
          align-items: center;
          gap: 10px;
          color: #fff;
          font-size: 14px;
        }

        .chip button {
          border: none;
          background: transparent;
          color: #f6b900;
          cursor: pointer;
          font-size: 17px;
          line-height: 1;
        }

        .tech-list {
          display: grid;
          gap: 10px;
          margin-top: 18px;
        }

        .tech-item {
          display: grid;
          grid-template-columns: 1fr 1fr auto;
          gap: 12px;
          align-items: center;
          border: 1px solid rgba(246,185,0,.12);
          background: rgba(0,0,0,.35);
          border-radius: 16px;
          padding: 13px 14px;
        }

        .tech-item b {
          color: #f6b900;
          font-size: 13px;
        }

        .tech-item span {
          color: #fff;
          font-weight: 800;
        }

        .remove-btn {
          width: 34px;
          height: 34px;
          border: 1px solid rgba(246,185,0,.35);
          background: rgba(0,0,0,.35);
          color: #f6b900;
          border-radius: 999px;
          cursor: pointer;
        }

        .save-bar {
          margin-top: 24px;
          display: flex;
          justify-content: flex-end;
          gap: 14px;
          flex-wrap: wrap;
        }

        .save-btn {
          min-height: 58px;
          border-radius: 18px;
          border: none;
          padding: 0 34px;
          background: linear-gradient(135deg, #f6b900, #ff9f00);
          color: #120d00;
          font-size: 16px;
          font-weight: 950;
          cursor: pointer;
        }

        .ghost-btn {
          min-height: 58px;
          border-radius: 18px;
          border: 1px solid rgba(246,185,0,.35);
          padding: 0 28px;
          background: transparent;
          color: #f6b900;
          font-size: 16px;
          font-weight: 900;
          cursor: pointer;
        }

        .list-panel {
          margin-top: 28px;
        }

        .car-list {
          display: grid;
          gap: 16px;
        }

        .car-item {
          display: grid;
          grid-template-columns: 148px 1fr auto;
          gap: 18px;
          align-items: center;
          border: 1px solid rgba(246,185,0,.13);
          background: rgba(0,0,0,.36);
          border-radius: 22px;
          padding: 14px;
        }

        .car-thumb {
          height: 94px;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(246,185,0,.13);
          background:
            radial-gradient(circle at center, rgba(246,185,0,.12), transparent 58%),
            #090909;
          display: grid;
          place-items: center;
          color: rgba(255,255,255,.45);
          font-size: 12px;
          font-weight: 900;
          text-align: center;
          letter-spacing: 1.5px;
        }

        .car-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .car-info b {
          display: block;
          font-size: 22px;
          margin-bottom: 7px;
        }

        .car-info span {
          color: #bdbdbd;
          font-size: 14px;
        }

        .car-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          justify-content: flex-end;
        }

        .edit-btn,
        .delete-btn,
        .open-btn {
          min-height: 44px;
          border-radius: 14px;
          padding: 0 16px;
          font-weight: 900;
          cursor: pointer;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .edit-btn {
          border: 1px solid rgba(246,185,0,.45);
          background: rgba(246,185,0,.08);
          color: #f6b900;
        }

        .delete-btn {
          border: 1px solid rgba(255,80,80,.45);
          background: rgba(255,80,80,.08);
          color: #ff6b6b;
        }

        .open-btn {
          border: 1px solid rgba(255,255,255,.14);
          background: rgba(255,255,255,.06);
          color: #fff;
        }

        .empty-list {
          border: 1px dashed rgba(246,185,0,.24);
          border-radius: 22px;
          padding: 28px;
          color: #bdbdbd;
          text-align: center;
        }

        .expert-upload-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          margin-top: 14px;
        }

        .expert-upload-card {
          min-height: 118px;
          border-radius: 18px;
          border: 1px dashed rgba(246,185,0,.36);
          background:
            radial-gradient(circle at center, rgba(246,185,0,.07), transparent 58%),
            rgba(0,0,0,.28);
          display: grid;
          place-items: center;
          text-align: center;
          cursor: pointer;
          padding: 18px;
          transition: .25s ease;
        }

        .expert-upload-card:hover {
          border-color: rgba(246,185,0,.76);
          box-shadow: 0 0 26px rgba(246,185,0,.12);
        }

        .expert-upload-card strong {
          display: block;
          color: #f6b900;
          font-size: 16px;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .expert-upload-card span {
          color: #d7d7d7;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
          text-transform: uppercase;
        }

        .expert-preview-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          margin-top: 14px;
        }

        .expert-preview {
          position: relative;
          min-height: 112px;
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid rgba(246,185,0,.2);
          background: rgba(0,0,0,.34);
          display: grid;
          place-items: center;
        }

        .expert-preview img {
          width: 100%;
          height: 150px;
          object-fit: cover;
        }

        .expert-file-name {
          color: #fff;
          font-weight: 900;
          padding: 20px 48px 20px 18px;
          line-height: 1.45;
          word-break: break-word;
        }

        .expert-preview button {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 30px;
          height: 30px;
          border-radius: 999px;
          border: 1px solid rgba(246,185,0,.45);
          background: rgba(0,0,0,.72);
          color: #f6b900;
          cursor: pointer;
        }

        @media (max-width: 1100px) {
          .admin-grid {
            grid-template-columns: 1fr;
          }

          .form-grid,
          .tech-add-row {
            grid-template-columns: 1fr;
          }

          .photo-preview-grid,
          .expert-upload-grid,
          .expert-preview-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .admin-topbar {
            padding: 18px 22px;
            align-items: flex-start;
            flex-direction: column;
          }

          .admin-logo {
            font-size: 28px;
          }

          .car-item {
            grid-template-columns: 1fr;
          }

          .car-thumb {
            height: 180px;
          }

          .car-actions {
            justify-content: flex-start;
          }
        }
      `}</style>

      <header className="admin-topbar">
        <div className="admin-logo">
          ESSE<span>MOTORS</span> ADMIN
        </div>

        <div className="top-actions">
          <button type="button" className="mini-btn" onClick={fillDemo}>
            Demo Bilgi Doldur
          </button>
          <button type="button" className="mini-btn" onClick={resetForm}>
            Yeni Araç
          </button>
          <button type="button" className="mini-btn" onClick={handleAdminLogout}>
            Çıkış Yap
          </button>
          <a href="/" className="site-link">
            Siteye Dön
          </a>
        </div>
      </header>

      <div className="admin-wrap">
        <div className="notice">
          <b>Not:</b> Bu panel araçları <b>cars</b> tablosuna kaydeder. Supabase Table Editor'da kontrol ederken <b>products</b> değil <b>cars</b> tablosuna bakmalısın.
        </div>

        <div className="admin-grid">
          <section className="panel">
            <h2>{editingId ? "Aracı Düzenle" : "Araç Bilgileri"}</h2>

            <div className="form-grid">
              <div className="field">
                <label>Marka</label>
                <input value={form.brand} onChange={(e) => updateField("brand", e.target.value)} />
              </div>

              <div className="field">
                <label>Model</label>
                <input value={form.model} onChange={(e) => updateField("model", e.target.value)} />
              </div>

              <div className="field">
                <label>Versiyon</label>
                <input value={form.version} onChange={(e) => updateField("version", e.target.value)} />
              </div>

              <div className="field">
                <label>Yıl</label>
                <input value={form.year} onChange={(e) => updateField("year", e.target.value)} />
              </div>

              <div className="field">
                <label>Fiyat</label>
                <input value={form.price} onChange={(e) => updateField("price", e.target.value)} />
              </div>

              <div className="field">
                <label>Kilometre</label>
                <input value={form.km} onChange={(e) => updateField("km", e.target.value)} />
              </div>

              <div className="field">
                <label>Yakıt</label>
                <input value={form.fuel} onChange={(e) => updateField("fuel", e.target.value)} />
              </div>

              <div className="field">
                <label>Vites</label>
                <input value={form.transmission} onChange={(e) => updateField("transmission", e.target.value)} />
              </div>

              <div className="field">
                <label>Kasa Tipi</label>
                <input value={form.bodyType} onChange={(e) => updateField("bodyType", e.target.value)} />
              </div>

              <div className="field">
                <label>Renk</label>
                <input value={form.color} onChange={(e) => updateField("color", e.target.value)} />
              </div>

              <div className="field">
                <label>Motor Hacmi</label>
                <input value={form.engineVolume} onChange={(e) => updateField("engineVolume", e.target.value)} />
              </div>

              <div className="field">
                <label>Motor Gücü</label>
                <input value={form.enginePower} onChange={(e) => updateField("enginePower", e.target.value)} />
              </div>

              <div className="field">
                <label>Çekiş</label>
                <input value={form.traction} onChange={(e) => updateField("traction", e.target.value)} />
              </div>

              <div className="field">
                <label>Garanti</label>
                <input value={form.warranty} onChange={(e) => updateField("warranty", e.target.value)} />
              </div>

              <div className="field full">
                <label>Hasar Kaydı</label>
                <input value={form.damageRecord} onChange={(e) => updateField("damageRecord", e.target.value)} />
              </div>

              <div className="field">
                <label>Ekspertiz Boya</label>
                <input
                  value={form.paintStatus}
                  onChange={(e) => updateField("paintStatus", e.target.value)}
                  placeholder="Örn: Orijinal"
                />
              </div>

              <div className="field">
                <label>Ekspertiz Değişen</label>
                <input
                  value={form.changedStatus}
                  onChange={(e) => updateField("changedStatus", e.target.value)}
                  placeholder="Örn: Yok"
                />
              </div>

              <div className="field">
                <label>Ekspertiz Lokal Boya</label>
                <input
                  value={form.localPaintStatus}
                  onChange={(e) => updateField("localPaintStatus", e.target.value)}
                  placeholder="Örn: Yok"
                />
              </div>

              <div className="field">
                <label>Ekspertiz Tramer Kaydı</label>
                <input
                  value={form.tramerStatus}
                  onChange={(e) => updateField("tramerStatus", e.target.value)}
                  placeholder="Örn: Bilgi Yok"
                />
              </div>

              <div className="field full">
                <label>Araç Açıklaması</label>
                <textarea value={form.description} onChange={(e) => updateField("description", e.target.value)} />
              </div>
            </div>
          </section>

          <section className="panel">
            <h2>Fotoğraf Yönetimi</h2>

            <div className="field">
              <label>Ana Fotoğraf</label>
              <input
                ref={mainPhotoRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => handleMainPhoto(e.target.files)}
              />

              <div className="upload-box" onClick={() => mainPhotoRef.current?.click()}>
                {mainPhoto ? (
                  <img className="preview-img" src={mainPhoto} alt="Ana fotoğraf" />
                ) : (
                  <div>
                    <strong>Ana Fotoğraf Ekle</strong>
                    <span>Bilgisayardan fotoğraf seç</span>
                  </div>
                )}
              </div>
            </div>

            <div className="field" style={{ marginTop: 22 }}>
              <label>Ek Fotoğraflar</label>
              <input
                ref={extraPhotosRef}
                type="file"
                accept="image/*"
                multiple
                hidden
                onChange={(e) => handleExtraPhotos(e.target.files)}
              />

              <div className="upload-box" onClick={() => extraPhotosRef.current?.click()}>
                <div>
                  <strong>Ek Fotoğraflar Ekle</strong>
                  <span>İstediğin kadar fotoğraf seçebilirsin</span>
                </div>
              </div>

              {extraPhotos.length > 0 && (
                <div className="photo-preview-grid">
                  {extraPhotos.map((photo, index) => (
                    <div className="photo-preview" key={index}>
                      <img src={photo} alt={`Ek fotoğraf ${index + 1}`} />
                      <button type="button" onClick={() => removeExtraPhoto(index)}>
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="field" style={{ marginTop: 32 }}>
              <label>Ekspertiz Raporu</label>

              <input
                ref={expertImageRef}
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => handleExpertImage(e.target.files)}
              />

              <input
                ref={expertPdfRef}
                type="file"
                accept="application/pdf"
                hidden
                onChange={(e) => handleExpertPdf(e.target.files)}
              />

              <div className="expert-upload-grid">
                <div
                  className="expert-upload-card"
                  onClick={() => expertImageRef.current?.click()}
                >
                  <div>
                    <strong>Rapor Görseli</strong>
                    <span>JPG / PNG ekspertiz fotoğrafı</span>
                  </div>
                </div>

                <div
                  className="expert-upload-card"
                  onClick={() => expertPdfRef.current?.click()}
                >
                  <div>
                    <strong>Rapor PDF</strong>
                    <span>PDF ekspertiz dosyası</span>
                  </div>
                </div>
              </div>

              {(expertReportImage || expertReportPdf) && (
                <div className="expert-preview-grid">
                  {expertReportImage && (
                    <div className="expert-preview">
                      <img src={expertReportImage} alt="Ekspertiz raporu görseli" />
                      <button type="button" onClick={removeExpertImage}>
                        ×
                      </button>
                    </div>
                  )}

                  {expertReportPdf && (
                    <div className="expert-preview">
                      <div className="expert-file-name">
                        📄 {expertReportPdfName || "Ekspertiz raporu PDF"}
                      </div>
                      <button type="button" onClick={removeExpertPdf}>
                        ×
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="field" style={{ marginTop: 32 }}>
              <label>Donanım Ekle</label>

              <div className="add-row">
                <input
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  placeholder="Örn: Panoramik Cam Tavan"
                />
                <button type="button" className="add-btn" onClick={addFeature}>
                  Ekle
                </button>
              </div>

              <div className="chip-list">
                {features.map((feature, index) => (
                  <div className="chip" key={`${feature}-${index}`}>
                    {feature}
                    <button type="button" onClick={() => removeFeature(index)}>
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="field" style={{ marginTop: 34 }}>
              <label>Teknik Özellik Ekle</label>

              <div className="tech-add-row">
                <input
                  value={techLabel}
                  onChange={(e) => setTechLabel(e.target.value)}
                  placeholder="Başlık: Örn Marka"
                />
                <input
                  value={techValue}
                  onChange={(e) => setTechValue(e.target.value)}
                  placeholder="Değer: Örn BMW"
                />
                <button type="button" className="add-btn" onClick={addTechSpec}>
                  Ekle
                </button>
              </div>

              <div className="tech-list">
                {techSpecs.map((spec, index) => (
                  <div className="tech-item" key={`${spec.label}-${index}`}>
                    <b>{spec.label}</b>
                    <span>{spec.value}</span>
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => removeTechSpec(index)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div className="save-bar">
          <button type="button" className="ghost-btn" onClick={resetForm}>
            Temizle
          </button>
          <button
            type="button"
            className="save-btn"
            onClick={saveCar}
            disabled={isSaving}
            style={{
              opacity: isSaving ? 0.65 : 1,
              cursor: isSaving ? "not-allowed" : "pointer",
            }}
          >
            {isSaving ? "Kaydediliyor..." : savedButtonText}
          </button>
        </div>

        <section className="panel list-panel">
          <h2>Kayıtlı Araçlar</h2>

          {cars.length === 0 ? (
            <div className="empty-list">
              Henüz araç kaydedilmedi. Yukarıdan araç bilgilerini girip “Aracı Kaydet”
              butonuna bas.
            </div>
          ) : (
            <div className="car-list">
              {cars.map((car) => (
                <div className="car-item" key={car.id}>
                  <div className="car-thumb">
                    {car.mainPhoto ? (
                      <img src={car.mainPhoto} alt={`${car.brand} ${car.model}`} />
                    ) : (
                      "ANA FOTOĞRAF YOK"
                    )}
                  </div>

                  <div className="car-info">
                    <b>
                      {car.brand} {car.model}
                    </b>
                    <span>
                      {car.version} • {car.year} • {car.price}
                    </span>
                  </div>

                  <div className="car-actions">
                    <a className="open-btn" href={`/araclar/${car.id}`}>
                      Detay
                    </a>
                    <button type="button" className="edit-btn" onClick={() => editCar(car)}>
                      Düzenle
                    </button>
                    <button type="button" className="delete-btn" onClick={() => removeCar(car.id)}>
                      Sil
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
