// CONTENT: balance-scale levels. Edit this file to add or change levels.
//
// Stage: { id, name, sub, icon, lessons: [...] }
// Items: 'b1'..'b4' gift boxes of one size (red, blue, yellow, purple);
//        'v1'..'v6' vegetables (carrot, broccoli, eggplant, corn, tomato, mushroom).
// A pan is written as item ids with spaces between: 'v2 v5 v5'.
// weights: how heavy each item is. Never shown; the child works it out from the scales.
//
// Level kind 'pick': look at the scales, tap the heaviest or lightest box.
//   { id (unique, starts with 'bal-'), title, intro, kind: 'pick', ask: 'heavy' | 'light',
//     weights, scales: [{ l, r }, ...] }           at most 3 scales
// Level kind 'fill': put items from the tray on the yellow pan until it balances the other pan.
//   { id, title, intro, kind: 'fill', weights, rules: [{ l, r }, ...], left, tray: [item, ...] }
//   rules: sample scales that balance (at most 2); they tell how items compare.
// tests/check-scales.js checks that what is shown leaves exactly one answer.

var SCALE_STAGES = [
  {
    id: 'bal1', name: 'Nặng hay nhẹ', sub: 'đĩa nào chìm xuống?', icon: '⚖️',
    lessons: [
      {
        id: 'bal-heavy', title: 'Hộp nào nặng hơn', kind: 'pick', ask: 'heavy',
        intro: 'Đĩa nào chìm xuống thì bên đó nặng hơn. Hộp nào nặng hơn nhỉ? Chạm vào hộp đó nhé!',
        weights: { b1: 3, b2: 1 }, scales: [{ l: 'b1', r: 'b2' }]
      },
      {
        id: 'bal-light', title: 'Hộp nào nhẹ hơn', kind: 'pick', ask: 'light',
        intro: 'Lần này tìm hộp nhẹ hơn. Đĩa nào nhô lên thì bên đó nhẹ hơn!',
        weights: { b3: 1, b2: 2 }, scales: [{ l: 'b3', r: 'b2' }]
      },
      {
        id: 'bal-three', title: 'Ba hộp, hai cân', kind: 'pick', ask: 'heavy',
        intro: 'Có ba hộp và hai cái cân. Hộp nào nặng nhất?',
        weights: { b1: 3, b2: 2, b3: 1 }, scales: [{ l: 'b1', r: 'b2' }, { l: 'b2', r: 'b3' }]
      },
      {
        id: 'bal-three-light', title: 'Hộp nhẹ nhất', kind: 'pick', ask: 'light',
        intro: 'Hộp nào nhẹ nhất? Nhìn cả hai cái cân rồi hãy chọn nhé!',
        weights: { b3: 3, b4: 2, b1: 1 }, scales: [{ l: 'b4', r: 'b1' }, { l: 'b3', r: 'b4' }]
      },
      {
        id: 'bal-four', title: 'Bốn hộp quà', kind: 'pick', ask: 'heavy',
        intro: 'Bốn hộp, ba cái cân. Xếp thử từ nặng đến nhẹ xem hộp nào nặng nhất!',
        weights: { b2: 4, b4: 3, b1: 2, b3: 1 }, scales: [{ l: 'b2', r: 'b4' }, { l: 'b3', r: 'b1' }, { l: 'b4', r: 'b1' }]
      }
    ]
  },
  {
    id: 'bal2', name: 'Cho cân bằng', sub: 'đặt rau lên đĩa vàng', icon: '🧺',
    lessons: [
      {
        id: 'bal-same', title: 'Hai bên bằng nhau', kind: 'fill',
        intro: 'Đặt cà chua lên đĩa vàng cho hai bên nặng bằng nhau, rồi bấm "Cân thử" nhé!',
        weights: { v5: 1 }, rules: [], left: 'v5 v5 v5', tray: ['v5']
      },
      {
        id: 'bal-double', title: 'Một đổi hai', kind: 'fill',
        intro: 'Nhìn cân mẫu: 1 bông cải nặng bằng 2 cà chua. Vậy 2 bông cải bằng mấy cà chua?',
        weights: { v2: 2, v5: 1 }, rules: [{ l: 'v2', r: 'v5 v5' }], left: 'v2 v2', tray: ['v5']
      },
      {
        id: 'bal-triple', title: 'Một đổi ba', kind: 'fill',
        intro: 'Tính trước rồi hãy cân: cân một lần mà thăng bằng ngay là được 3 sao!',
        weights: { v3: 3, v6: 1 }, rules: [{ l: 'v3', r: 'v6 v6 v6' }], left: 'v3 v3', tray: ['v6']
      },
      {
        id: 'bal-share', title: 'Chia đôi', kind: 'fill',
        intro: '2 bắp ngô nặng bằng 4 cà rốt. Vậy 1 bắp ngô bằng mấy cà rốt?',
        weights: { v4: 2, v1: 1 }, rules: [{ l: 'v4 v4', r: 'v1 v1 v1 v1' }], left: 'v4 v4 v4', tray: ['v1']
      },
      {
        id: 'bal-mixed', title: 'Đĩa có hai loại rau', kind: 'fill',
        intro: 'Đĩa bên kia có cả bông cải lẫn cà chua. Đổi hết ra cà chua xem được mấy quả!',
        weights: { v2: 3, v5: 1 }, rules: [{ l: 'v2', r: 'v5 v5 v5' }], left: 'v2 v5', tray: ['v5']
      },
      {
        id: 'bal-four-each', title: 'Một đổi bốn', kind: 'fill',
        intro: '1 bắp ngô nặng bằng 4 cây nấm. Vậy 2 bắp ngô bằng mấy cây nấm?',
        weights: { v4: 4, v6: 1 }, rules: [{ l: 'v4', r: 'v6 v6 v6 v6' }], left: 'v4 v4', tray: ['v6']
      },
      {
        id: 'bal-half', title: 'Chia đôi cân mẫu', kind: 'fill',
        intro: '2 cà tím nặng bằng 6 cà chua. Vậy 1 cà tím bằng mấy cà chua?',
        weights: { v3: 3, v5: 1 }, rules: [{ l: 'v3 v3', r: 'v5 v5 v5 v5 v5 v5' }], left: 'v3', tray: ['v5']
      },
      {
        id: 'bal-mixed-two', title: 'Đổi rồi cộng thêm', kind: 'fill',
        intro: 'Đĩa bên kia có 2 bông cải và 1 cà rốt. Đổi bông cải ra cà rốt rồi cộng lại nhé!',
        weights: { v2: 2, v1: 1 }, rules: [{ l: 'v2', r: 'v1 v1' }], left: 'v2 v2 v1', tray: ['v1']
      },
      {
        id: 'bal-three-two', title: 'Hai đổi ba', kind: 'fill',
        intro: '2 bắp ngô nặng bằng 3 cà chua. Vậy 4 bắp ngô bằng mấy cà chua?',
        weights: { v4: 3, v5: 2 }, rules: [{ l: 'v4 v4', r: 'v5 v5 v5' }], left: 'v4 v4 v4 v4', tray: ['v5']
      },
      {
        id: 'bal-big', title: 'Đĩa đầy rau', kind: 'fill',
        intro: 'Nhiều rau quá! Đổi 3 cà tím ra nấm, rồi cộng thêm cây nấm đang nằm sẵn trên đĩa.',
        weights: { v3: 3, v6: 1 }, rules: [{ l: 'v3', r: 'v6 v6 v6' }], left: 'v3 v3 v3 v6', tray: ['v6']
      }
    ]
  },
  {
    id: 'bal3', name: 'Đổi qua đổi lại', sub: 'hai cân mẫu, một đáp số', icon: '🔄',
    lessons: [
      {
        id: 'bal-chain', title: 'Đổi hai lần', kind: 'fill',
        intro: 'Bông cải đổi ra cà tím, cà tím đổi ra nấm. Vậy 1 bông cải bằng mấy cây nấm?',
        weights: { v2: 4, v3: 2, v6: 1 }, rules: [{ l: 'v2', r: 'v3 v3' }, { l: 'v3', r: 'v6 v6' }], left: 'v2', tray: ['v6']
      },
      {
        id: 'bal-chain6', title: 'Hai rồi ba', kind: 'fill',
        intro: 'Bắp ngô đổi ra cà rốt, cà rốt đổi ra cà chua. 1 bắp ngô bằng mấy cà chua?',
        weights: { v4: 6, v1: 3, v5: 1 }, rules: [{ l: 'v4', r: 'v1 v1' }, { l: 'v1', r: 'v5 v5 v5' }], left: 'v4', tray: ['v5']
      },
      {
        id: 'bal-chain-mix', title: 'Đổi rồi cộng', kind: 'fill',
        intro: 'Đổi từng loại rau ra nấm, rồi cộng lại xem cần mấy cây nấm nhé!',
        weights: { v2: 6, v3: 2, v6: 1 }, rules: [{ l: 'v2', r: 'v3 v3 v3' }, { l: 'v3', r: 'v6 v6' }], left: 'v2 v3', tray: ['v6']
      },
      {
        id: 'bal-back', title: 'Nghĩ ngược lại', kind: 'fill',
        intro: '1 bông cải bằng 2 bắp ngô, cũng bằng 6 cà chua. Vậy 1 bắp ngô bằng mấy cà chua?',
        weights: { v2: 6, v4: 3, v5: 1 }, rules: [{ l: 'v2', r: 'v4 v4' }, { l: 'v2', r: 'v5 v5 v5 v5 v5 v5' }], left: 'v4', tray: ['v5']
      },
      {
        id: 'bal-chain-two', title: 'Hai bắp ngô', kind: 'fill',
        intro: 'Đổi bắp ngô ra bông cải, rồi bông cải ra cà rốt. Vậy 2 bắp ngô bằng mấy cà rốt?',
        weights: { v4: 4, v2: 2, v1: 1 }, rules: [{ l: 'v4', r: 'v2 v2' }, { l: 'v2', r: 'v1 v1' }], left: 'v4 v4', tray: ['v1']
      },
      {
        id: 'bal-two-kinds', title: 'Mỗi cân một loại', kind: 'fill',
        intro: 'Mỗi cân mẫu cho biết một loại rau. Đổi cà tím và cà chua ra nấm rồi cộng lại!',
        weights: { v3: 2, v5: 3, v6: 1 }, rules: [{ l: 'v3', r: 'v6 v6' }, { l: 'v5', r: 'v6 v6 v6' }], left: 'v3 v5', tray: ['v6']
      },
      {
        id: 'bal-two-kinds-more', title: 'Ba món trên đĩa', kind: 'fill',
        intro: '1 bông cải bằng 3 cà rốt, 1 bắp ngô bằng 2 cà rốt. Đĩa bên kia bằng mấy cà rốt tất cả?',
        weights: { v2: 3, v4: 2, v1: 1 }, rules: [{ l: 'v2', r: 'v1 v1 v1' }, { l: 'v4', r: 'v1 v1' }], left: 'v2 v4 v4', tray: ['v1']
      },
      {
        id: 'bal-sum', title: 'Bớt đi', kind: 'fill',
        intro: 'Bông cải và cà tím cộng lại bằng 5 cây nấm, mà cà tím bằng 2 cây nấm. Vậy bông cải bằng mấy cây nấm?',
        weights: { v2: 3, v3: 2, v6: 1 }, rules: [{ l: 'v2 v3', r: 'v6 v6 v6 v6 v6' }, { l: 'v3', r: 'v6 v6' }], left: 'v2', tray: ['v6']
      },
      {
        id: 'bal-back-two', title: 'Ba củ cà rốt', kind: 'fill',
        intro: '1 bắp ngô bằng 4 cà chua, cũng bằng 2 cà rốt. Vậy 3 cà rốt bằng mấy cà chua?',
        weights: { v4: 4, v1: 2, v5: 1 }, rules: [{ l: 'v4', r: 'v5 v5 v5 v5' }, { l: 'v4', r: 'v1 v1' }], left: 'v1 v1 v1', tray: ['v5']
      },
      {
        id: 'bal-master', title: 'Người cân giỏi', kind: 'fill',
        intro: 'Màn cuối! Đổi cà tím ra nấm trước, rồi tính 1 bông cải, rồi 2 bông cải.',
        weights: { v2: 5, v3: 3, v6: 1 }, rules: [{ l: 'v2', r: 'v3 v6 v6' }, { l: 'v3', r: 'v6 v6 v6' }], left: 'v2 v2', tray: ['v6']
      }
    ]
  }
];
