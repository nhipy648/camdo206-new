import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AssetFormProps {
  typeCode: string;
  details: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

const fieldConfigs: Record<string, { key: string; label: string; placeholder: string }[]> = {
  phone: [
    { key: 'imei', label: 'IMEI', placeholder: 'Nhập số IMEI' },
    { key: 'capacity', label: 'Dung lượng', placeholder: '128GB, 256GB...' },
    { key: 'color', label: 'Màu sắc', placeholder: 'Titan, Đen...' },
    { key: 'icloud', label: 'iCloud', placeholder: 'Sạch / Có (đã thoát)...' },
    { key: 'battery', label: 'Pin', placeholder: '90%, 100%...' },
    { key: 'condition', label: 'Tình trạng', placeholder: 'Mới 99%, trầy xước...' },
    { key: 'accessories', label: 'Phụ kiện', placeholder: 'Sạc, cáp, tai nghe...' },
  ],
  motorbike: [
    { key: 'plate', label: 'Biển số', placeholder: '29A1-12345' },
    { key: 'frame_number', label: 'Số khung', placeholder: 'Nhập số khung' },
    { key: 'engine_number', label: 'Số máy', placeholder: 'Nhập số máy' },
    { key: 'brand', label: 'Hãng xe', placeholder: 'Honda, Yamaha...' },
    { key: 'color', label: 'Màu sắc', placeholder: 'Đỏ đen, Trắng...' },
    { key: 'year', label: 'Năm sản xuất', placeholder: '2020, 2021...' },
    { key: 'papers', label: 'Giấy tờ', placeholder: 'Chính chủ, Cavet gốc...' },
  ],
  car: [
    { key: 'plate', label: 'Biển số', placeholder: '30H-12345' },
    { key: 'vin', label: 'Số VIN', placeholder: 'Nhập số VIN' },
    { key: 'engine_number', label: 'Số máy', placeholder: 'Nhập số máy' },
    { key: 'brand', label: 'Hãng xe', placeholder: 'Toyota, Mazda...' },
    { key: 'model', label: 'Dòng xe', placeholder: 'Camry, CX-5...' },
    { key: 'year', label: 'Năm sản xuất', placeholder: '2022, 2023...' },
    { key: 'km', label: 'Số KM đã đi', placeholder: '20.000 km...' },
  ],
  laptop: [
    { key: 'serial', label: 'Serial Number', placeholder: 'Nhập số Serial' },
    { key: 'cpu', label: 'CPU', placeholder: 'i5, i7, M1, M2...' },
    { key: 'ram', label: 'RAM', placeholder: '8GB, 16GB, 32GB...' },
    { key: 'storage', label: 'Ổ cứng', placeholder: '256GB SSD, 1TB...' },
    { key: 'battery', label: 'Tình trạng Pin', placeholder: 'Tốt, chai 10%...' },
  ],
  camera: [
    { key: 'serial', label: 'Serial Number', placeholder: 'Nhập số Serial' },
    { key: 'model', label: 'Model', placeholder: 'Sony A7IV, Canon R6...' },
    { key: 'shutter_count', label: 'Số shot', placeholder: '5.000 shot...' },
  ],
  jewelry: [
    { key: 'type', label: 'Loại trang sức', placeholder: 'Nhẫn, Dây chuyền...' },
    { key: 'weight', label: 'Trọng lượng', placeholder: '2 chỉ, 5 phân...' },
    { key: 'gold_age', label: 'Tuổi vàng', placeholder: '18K, 24K, 9999...' },
  ],
  electronics: [
    { key: 'name', label: 'Tên thiết bị', placeholder: 'Tivi, Loa, Amply...' },
    { key: 'model', label: 'Model', placeholder: 'Nhập model' },
    { key: 'serial', label: 'Serial Number', placeholder: 'Nhập số Serial' },
  ],
};

export default function AssetForm({ typeCode, details, onChange }: AssetFormProps) {
  const fields = fieldConfigs[typeCode] || [
    { key: 'serial', label: 'Số Serial / Model', placeholder: 'Nhập thông tin định danh' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border p-4 rounded-lg bg-zinc-50/50">
        {fields.map((field) => (
          <div key={field.key} className="grid gap-2">
            <Label htmlFor={field.key} className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
              {field.label}
            </Label>
            <Input
              id={field.key}
              value={details[field.key] || ''}
              onChange={(e) => onChange(field.key, e.target.value)}
              placeholder={field.placeholder}
              className="bg-white border-zinc-200 h-9 text-sm focus:ring-orange-500/20 focus:border-orange-500"
            />
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Mật khẩu / iCloud</Label>
          <Input 
            placeholder="Mật khẩu máy, iCloud..." 
            value={details.password || ''}
            onChange={(e) => onChange('password', e.target.value)}
            className="bg-white border-zinc-200 h-9 text-sm"
          />
        </div>
        <div className="grid gap-2">
          <Label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Ghi chú nội bộ</Label>
          <Input 
            placeholder="Tình trạng riêng, lưu ý..." 
            value={details.internal_note || ''}
            onChange={(e) => onChange('internal_note', e.target.value)}
            className="bg-white border-zinc-200 h-9 text-sm"
          />
        </div>
      </div>
    </div>
  );
}
