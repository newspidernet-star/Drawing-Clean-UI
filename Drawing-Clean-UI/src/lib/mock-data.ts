export interface DrawingComponent {
  id: number;
  name: string;
  specification: string;
  material: string;
  quantity: number;
  unit: string;
  remark: string;
}

export const mockDrawingData: DrawingComponent[] = [
  {
    id: 1,
    name: "钢筋混凝土柱",
    specification: "500×500mm",
    material: "C30混凝土/HRB400钢筋",
    quantity: 24,
    unit: "根",
    remark: "一层框架柱",
  },
  {
    id: 2,
    name: "钢筋混凝土梁",
    specification: "300×600mm",
    material: "C30混凝土/HRB400钢筋",
    quantity: 36,
    unit: "根",
    remark: "主梁",
  },
  {
    id: 3,
    name: "现浇混凝土板",
    specification: "120mm厚",
    material: "C25混凝土",
    quantity: 480,
    unit: "m²",
    remark: "楼面板",
  },
  {
    id: 4,
    name: "砌体填充墙",
    specification: "200mm厚",
    material: "加气混凝土砌块",
    quantity: 320,
    unit: "m²",
    remark: "外墙",
  },
  {
    id: 5,
    name: "钢楼梯",
    specification: "宽1200mm",
    material: "Q235B钢材",
    quantity: 2,
    unit: "座",
    remark: "疏散楼梯",
  },
  {
    id: 6,
    name: "铝合金窗",
    specification: "1500×1800mm",
    material: "断桥铝合金/中空玻璃",
    quantity: 48,
    unit: "樘",
    remark: "外窗",
  },
  {
    id: 7,
    name: "防火门",
    specification: "1000×2100mm",
    material: "钢质甲级防火门",
    quantity: 12,
    unit: "樘",
    remark: "楼梯间",
  },
  {
    id: 8,
    name: "防水卷材",
    specification: "SBS 4mm厚",
    material: "SBS改性沥青防水卷材",
    quantity: 560,
    unit: "m²",
    remark: "屋面防水",
  },
];