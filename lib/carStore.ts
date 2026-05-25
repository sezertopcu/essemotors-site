import { supabase } from "./supabase";

export type CarType = {
  id: string;
  brand: string;
  model: string;
  version: string;
  year: string;
  price: string;
  km: string;

  fuel: string;
  transmission: string;
  bodyType: string;

  mainPhoto?: string;
  gallery?: string[];

  features?: string[];

  technical?: {
    label: string;
    value: string;
  }[];

  description?: string;

  expertiseImage?: string;
  expertisePdf?: string;

  paintStatus?: string;
  changedStatus?: string;
  localPaintStatus?: string;
  tramerStatus?: string;
};

type TechSpec = {
  label: string;
  value: string;
};

type CarRow = {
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
  technical: TechSpec[] | null;
  description: string | null;
  expertise_image: string | null;
  expertise_pdf: string | null;
  paint_status: string | null;
  changed_status: string | null;
  local_paint_status: string | null;
  tramer_status: string | null;
};

function rowToCar(row: CarRow): CarType {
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

function carToRow(car: CarType) {
  return {
    brand: car.brand ?? "",
    model: car.model ?? "",
    version: car.version ?? "",
    year: car.year ?? "",
    price: car.price ?? "",
    km: car.km ?? "",
    fuel: car.fuel ?? "",
    transmission: car.transmission ?? "",
    body_type: car.bodyType ?? "",
    main_photo: car.mainPhoto ?? "",
    gallery: car.gallery ?? [],
    features: car.features ?? [],
    technical: car.technical ?? [],
    description: car.description ?? "",
    expertise_image: car.expertiseImage ?? "",
    expertise_pdf: car.expertisePdf ?? "",
    paint_status: car.paintStatus ?? "",
    changed_status: car.changedStatus ?? "",
    local_paint_status: car.localPaintStatus ?? "",
    tramer_status: car.tramerStatus ?? "",
  };
}

function isBase64File(value?: string) {
  return Boolean(value && value.startsWith("data:"));
}

function base64ToBlob(base64: string) {
  const [meta, data] = base64.split(",");
  const mimeMatch = meta.match(/data:(.*?);base64/);
  const mime = mimeMatch?.[1] || "application/octet-stream";

  let extension = "bin";

  if (mime.includes("jpeg") || mime.includes("jpg")) extension = "jpg";
  else if (mime.includes("png")) extension = "png";
  else if (mime.includes("webp")) extension = "webp";
  else if (mime.includes("pdf")) extension = "pdf";

  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return {
    blob: new Blob([bytes], { type: mime }),
    extension,
  };
}

async function uploadBase64File(base64: string, folder: string) {
  const { blob, extension } = base64ToBlob(base64);
  const fileName = `${folder}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from("cars")
    .upload(fileName, blob, {
      cacheControl: "3600",
      upsert: false,
      contentType: blob.type,
    });

  if (error) {
    throw new Error(`Dosya yüklenemedi: ${error.message}`);
  }

  const { data } = supabase.storage.from("cars").getPublicUrl(fileName);

  return data.publicUrl;
}

async function uploadCarFiles(car: CarType) {
  const folder = car.id || crypto.randomUUID();

  let mainPhoto = car.mainPhoto ?? "";
  let expertiseImage = car.expertiseImage ?? "";
  let expertisePdf = car.expertisePdf ?? "";

  if (isBase64File(mainPhoto)) {
    mainPhoto = await uploadBase64File(mainPhoto, `${folder}/main`);
  }

  if (isBase64File(expertiseImage)) {
    expertiseImage = await uploadBase64File(
      expertiseImage,
      `${folder}/expertise-image`
    );
  }

  if (isBase64File(expertisePdf)) {
    expertisePdf = await uploadBase64File(
      expertisePdf,
      `${folder}/expertise-pdf`
    );
  }

  const gallery: string[] = [];

  for (const photo of car.gallery ?? []) {
    if (isBase64File(photo)) {
      gallery.push(await uploadBase64File(photo, `${folder}/gallery`));
    } else if (photo) {
      gallery.push(photo);
    }
  }

  return {
    ...car,
    mainPhoto,
    gallery,
    expertiseImage,
    expertisePdf,
  };
}

export async function getCars(): Promise<CarType[]> {
  // created_at kolonu bazı kurulumlarda olmadığı için burada order kullanmıyoruz.
  // Eğer created_at yoksa Supabase hata döndürür ve ana sayfa araçları boş gösterir.
  const { data, error } = await supabase.from("cars").select("*");

  if (error) {
    console.error("Araçlar alınamadı:", error.message);
    return [];
  }

  return (data ?? []).map((row) => rowToCar(row as CarRow)).reverse();
}

export async function getCarById(id: string): Promise<CarType | undefined> {
  const { data, error } = await supabase
    .from("cars")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Araç bulunamadı:", error.message);
    return undefined;
  }

  return data ? rowToCar(data as CarRow) : undefined;
}

export async function addCar(car: CarType) {
  const preparedCar = await uploadCarFiles({
    ...car,
    id: car.id || crypto.randomUUID(),
  });

  const { error } = await supabase
    .from("cars")
    .insert({
      id: preparedCar.id,
      ...carToRow(preparedCar),
    });

  if (error) {
    throw new Error(`Araç kaydedilemedi: ${error.message}`);
  }
}

export async function updateCar(updatedCar: CarType) {
  const preparedCar = await uploadCarFiles(updatedCar);

  const { error } = await supabase
    .from("cars")
    .update(carToRow(preparedCar))
    .eq("id", preparedCar.id);

  if (error) {
    throw new Error(`Araç güncellenemedi: ${error.message}`);
  }
}

export async function deleteCar(id: string) {
  const { error } = await supabase.from("cars").delete().eq("id", id);

  if (error) {
    throw new Error(`Araç silinemedi: ${error.message}`);
  }
}
