// wiki: 영어 위키백과 문서 제목 (대표 사진을 자동으로 불러옵니다)
// type: E(타원) S(정상나선) SB(막대나선) Irr(불규칙)
// sub : 어려움 난이도 정답. 나선은하에 sub가 없으면 어려움에는 출제하지 않습니다.
// img : (선택) 대표 사진이 마음에 안 들면 직접 지정. 예) img:"images/ngc1300.jpg"
const GALAXIES = [
  {name:"M87", wiki:"Messier 87", type:"E"},
  {name:"M49", wiki:"Messier 49", type:"E"},
  {name:"M59", wiki:"Messier 59", type:"E"},
  {name:"M89", wiki:"Messier 89", type:"E"},
  {name:"NGC 1132", wiki:"NGC 1132", type:"E"},
  {name:"ESO 325-G004", wiki:"ESO 325-G004", type:"E"},

  {name:"NGC 4378", wiki:"NGC 4378", type:"S", sub:"Sa"},
  {name:"NGC 7217", wiki:"NGC 7217", type:"S", sub:"Sa", note:"세부 분류는 Sab로, Sa와 Sb의 중간에 가까워요."},
  {name:"NGC 7331", wiki:"NGC 7331", type:"S", sub:"Sb"},
  {name:"M74", wiki:"Messier 74", type:"S", sub:"Sc"},
  {name:"M99", wiki:"Messier 99", type:"S", sub:"Sc"},

  {name:"NGC 3185", wiki:"NGC 3185", type:"SB", sub:"SBa"},
  {name:"NGC 4260", wiki:"NGC 4260", type:"SB", sub:"SBa"},
  {name:"M95", wiki:"Messier 95", type:"SB", sub:"SBb"},
  {name:"M91", wiki:"Messier 91", type:"SB", sub:"SBb"},
  {name:"NGC 1073", wiki:"NGC 1073", type:"SB", sub:"SBc"},
  {name:"NGC 7479", wiki:"NGC 7479", type:"SB", sub:"SBc"},
  {name:"NGC 1300", wiki:"NGC 1300", type:"SB", note:"세부 분류는 SBbc예요."},

  {name:"NGC 4449", wiki:"NGC 4449", type:"Irr"},
  {name:"NGC 1569", wiki:"NGC 1569", type:"Irr"},
  {name:"NGC 6822", wiki:"NGC 6822", type:"Irr"},
  {name:"IC 10", wiki:"IC 10", type:"Irr"},
  {name:"NGC 1427A", wiki:"NGC 1427A", type:"Irr"},

  // 추가한 은하
  {name:"M105", wiki:"Messier 105", type:"E"},
  {name:"NGC 4125", wiki:"NGC 4125", type:"E", note:"특이 구조가 있는 E6형이에요."},
  {name:"NGC 3898", wiki:"NGC 3898", type:"S", sub:"Sa", note:"세부 분류는 Sab로, Sa와 Sb의 중간에 가까워요."},
  {name:"NGC 2775", wiki:"NGC 2775", type:"S", sub:"Sa", note:"세부 분류는 Sab로, Sa와 Sb의 중간에 가까워요."},
  {name:"NGC 772", wiki:"NGC 772", type:"S", sub:"Sb"},
  {name:"NGC 6753", wiki:"NGC 6753", type:"S", sub:"Sb"},
  {name:"NGC 3938", wiki:"NGC 3938", type:"S", sub:"Sc"},
  {name:"NGC 1365", wiki:"NGC 1365", type:"SB", sub:"SBb"},
  {name:"NGC 1097", wiki:"NGC 1097", type:"SB", sub:"SBb"},
  {name:"NGC 4214", wiki:"NGC 4214", type:"Irr"}
];
