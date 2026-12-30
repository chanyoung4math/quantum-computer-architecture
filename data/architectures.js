// 갤러리에 나오는 순서. 새 페이지를 만들면 href 를 채우면 됩니다.
export const architectures = [
  { id: 'superconducting', name: '초전도체', href: 'superconducting/index.html', text: '전기 회로로 만든 인공 원자. 희석 냉동기 안에서 약 10 mK로 식혀 마이크로파로 제어합니다.' },
  { id: 'photonic', name: '광학', href: 'photonic/index.html', text: '빛 자체가 큐비트입니다. 칩 위의 간섭계와 광섬유로 연결하고, 측정으로 계산합니다.' },
  { id: 'semiconductor', name: '반도체', href: null, text: '양자점에 가둔 전자 하나의 스핀' },
  { id: 'neutral-atom', name: '중성원자', href: null, text: '레이저 집게로 배열한 원자' },
  { id: 'trapped-ion', name: '이온 트랩', href: null, text: '전기장에 띄운 이온 사슬' },
];
