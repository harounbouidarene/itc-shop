import type { DeliveryId } from '@/types';

export interface Wilaya {
  code: string;
  name: string;
  arName: string;
  deskPrice: number;
  homePrice: number;
}

export const WILAYAS: Wilaya[] = [
  { code: '01', name: 'Adrar', arName: 'أدرار', deskPrice: 900, homePrice: 1400 },
  { code: '02', name: 'Chlef', arName: 'الشلف', deskPrice: 450, homePrice: 700 },
  { code: '03', name: 'Laghouat', arName: 'الأغواط', deskPrice: 600, homePrice: 950 },
  { code: '04', name: 'Oum El Bouaghi', arName: 'أم البواقي', deskPrice: 500, homePrice: 800 },
  { code: '05', name: 'Batna', arName: 'باتنة', deskPrice: 500, homePrice: 800 },
  { code: '06', name: 'Béjaïa', arName: 'بجاية', deskPrice: 450, homePrice: 700 },
  { code: '07', name: 'Biskra', arName: 'بسكرة', deskPrice: 600, homePrice: 950 },
  { code: '08', name: 'Béchar', arName: 'بشار', deskPrice: 800, homePrice: 1200 },
  { code: '09', name: 'Blida', arName: 'البليدة', deskPrice: 350, homePrice: 550 },
  { code: '10', name: 'Bouira', arName: 'البويرة', deskPrice: 450, homePrice: 700 },
  { code: '11', name: 'Tamanrasset', arName: 'تمنراست', deskPrice: 1100, homePrice: 1600 },
  { code: '12', name: 'Tébessa', arName: 'تبسة', deskPrice: 550, homePrice: 900 },
  { code: '13', name: 'Tlemcen', arName: 'تلمسان', deskPrice: 550, homePrice: 850 },
  { code: '14', name: 'Tiaret', arName: 'تيارت', deskPrice: 500, homePrice: 800 },
  { code: '15', name: 'Tizi Ouzou', arName: 'تيزي وزو', deskPrice: 450, homePrice: 700 },
  { code: '16', name: 'Algiers', arName: 'الجزائر', deskPrice: 350, homePrice: 500 },
  { code: '17', name: 'Djelfa', arName: 'الجلفة', deskPrice: 600, homePrice: 950 },
  { code: '18', name: 'Jijel', arName: 'جيجل', deskPrice: 450, homePrice: 750 },
  { code: '19', name: 'Sétif', arName: 'سطيف', deskPrice: 450, homePrice: 750 },
  { code: '20', name: 'Saïda', arName: 'سعيدة', deskPrice: 550, homePrice: 850 },
  { code: '21', name: 'Skikda', arName: 'سكيكدة', deskPrice: 450, homePrice: 750 },
  { code: '22', name: 'Sidi Bel Abbès', arName: 'سيدي بلعباس', deskPrice: 500, homePrice: 800 },
  { code: '23', name: 'Annaba', arName: 'عنابة', deskPrice: 450, homePrice: 750 },
  { code: '24', name: 'Guelma', arName: 'قالمة', deskPrice: 500, homePrice: 800 },
  { code: '25', name: 'Constantine', arName: 'قسنطينة', deskPrice: 450, homePrice: 750 },
  { code: '26', name: 'Médéa', arName: 'المدية', deskPrice: 400, homePrice: 650 },
  { code: '27', name: 'Mostaganem', arName: 'مستغانم', deskPrice: 500, homePrice: 800 },
  { code: '28', name: "M'Sila", arName: 'المسيلة', deskPrice: 500, homePrice: 850 },
  { code: '29', name: 'Mascara', arName: 'معسكر', deskPrice: 500, homePrice: 800 },
  { code: '30', name: 'Ouargla', arName: 'ورقلة', deskPrice: 700, homePrice: 1050 },
  { code: '31', name: 'Oran', arName: 'وهران', deskPrice: 450, homePrice: 750 },
  { code: '32', name: 'El Bayadh', arName: 'البيض', deskPrice: 700, homePrice: 1100 },
  { code: '33', name: 'Illizi', arName: 'إليزي', deskPrice: 1200, homePrice: 1800 },
  { code: '34', name: 'Bordj Bou Arréridj', arName: 'برج بوعريريج', deskPrice: 450, homePrice: 750 },
  { code: '35', name: 'Boumerdès', arName: 'بومرداس', deskPrice: 400, homePrice: 600 },
  { code: '36', name: 'El Tarf', arName: 'الطارف', deskPrice: 500, homePrice: 800 },
  { code: '37', name: 'Tindouf', arName: 'تندوف', deskPrice: 1100, homePrice: 1600 },
  { code: '38', name: 'Tissemsilt', arName: 'تيسمسيلت', deskPrice: 500, homePrice: 800 },
  { code: '39', name: 'El Oued', arName: 'الوادي', deskPrice: 650, homePrice: 1000 },
  { code: '40', name: 'Khenchela', arName: 'خنشلة', deskPrice: 500, homePrice: 850 },
  { code: '41', name: 'Souk Ahras', arName: 'سوق أهراس', deskPrice: 500, homePrice: 850 },
  { code: '42', name: 'Tipaza', arName: 'تيبازة', deskPrice: 400, homePrice: 600 },
  { code: '43', name: 'Mila', arName: 'ميلة', deskPrice: 450, homePrice: 750 },
  { code: '44', name: 'Aïn Defla', arName: 'عين الدفلى', deskPrice: 400, homePrice: 650 },
  { code: '45', name: 'Naâma', arName: 'النعامة', deskPrice: 700, homePrice: 1100 },
  { code: '46', name: 'Aïn Témouchent', arName: 'عين تموشنت', deskPrice: 500, homePrice: 800 },
  { code: '47', name: 'Ghardaïa', arName: 'غرداية', deskPrice: 650, homePrice: 1000 },
  { code: '48', name: 'Relizane', arName: 'غليزان', deskPrice: 500, homePrice: 800 },
  { code: '49', name: 'Timimoun', arName: 'تيميمون', deskPrice: 950, homePrice: 1450 },
  { code: '50', name: 'Bordj Badji Mokhtar', arName: 'برج باجي مختار', deskPrice: 1200, homePrice: 1800 },
  { code: '51', name: 'Ouled Djellal', arName: 'أولاد جلال', deskPrice: 650, homePrice: 1000 },
  { code: '52', name: 'Béni Abbès', arName: 'بني عباس', deskPrice: 900, homePrice: 1400 },
  { code: '53', name: 'In Salah', arName: 'عين صالح', deskPrice: 1000, homePrice: 1500 },
  { code: '54', name: 'In Guezzam', arName: 'عين قزام', deskPrice: 1200, homePrice: 1800 },
  { code: '55', name: 'Touggourt', arName: 'تقرت', deskPrice: 650, homePrice: 1000 },
  { code: '56', name: 'Djanet', arName: 'جانت', deskPrice: 1200, homePrice: 1800 },
  { code: '57', name: "El M'Ghair", arName: 'المغير', deskPrice: 650, homePrice: 1000 },
  { code: '58', name: 'El Meniaa', arName: 'المنيعة', deskPrice: 800, homePrice: 1250 },
];

export const getWilaya = (code: string) => WILAYAS.find((wilaya) => wilaya.code === code);

export function getWilayaDeliveryPrice(code: string, deliveryId: DeliveryId): number {
  const wilaya = getWilaya(code);
  if (!wilaya) throw new Error(`Unsupported wilaya code: ${code}`);
  return deliveryId === 'home' ? wilaya.homePrice : wilaya.deskPrice;
}
