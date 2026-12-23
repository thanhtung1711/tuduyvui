// CONTENT: sorting levels (groups that overlap). Edit this file to add or change levels.
//
// Stage: { id, name, sub, icon, lessons: [...] }
// Level: { id (unique, starts with 'sort-'), title, intro, rules, hide, items, given }
// rules: one rule per hoop (1 or 2 hoops, left then right). A rule is one letter: a colour
//        ('r' red, 'b' blue, 'y' yellow, 'g' green) or a shape ('o' ball, 'c' cube, 't' cone);
//        '!' in front means "not" ('!r' = every bead that is not red). Never "not" where the rules are hidden.
// items: the beads to sort, in the order of the tray, each two letters: colour then shape ('ro' = red ball).
// hide:  true = the signs of the hoops show "?"; the child works the rules out from the beads in `given`.
// given: beads of `items` that already lie in their right place at the start.
// tests/check-sorts.js checks that every part of the picture has room for its beads and, where the
// rules are hidden, that the given beads leave only one way to sort the others.

var SORT_STAGES = [
  {
    id: 'sort1', name: 'Một vòng', sub: 'trong vòng hay ngoài vòng', icon: '⭕',
    lessons: [
      {
        id: 'sort-first', title: 'Hạt đỏ vào vòng', rules: ['r'],
        items: ['go', 'rc', 'rt', 'yc', 'yo'],
        intro: 'Vòng này chỉ dành cho hạt đỏ. Hạt có viền cam là hạt đang cầm: chạm trong vòng để đặt vào, chạm bãi cỏ ngoài vòng để đặt ra ngoài!'
      },
      {
        id: 'sort-round', title: 'Hạt tròn vào vòng', rules: ['o'],
        items: ['yo', 'go', 'rt', 'yt', 'bc', 'rc'],
        intro: 'Lần này vòng dành cho hạt tròn, màu gì cũng được. Xong thì bấm "Kiểm tra" nhé!'
      },
      {
        id: 'sort-blue', title: 'Hạt xanh dương', rules: ['b'],
        items: ['bo', 'rc', 'gt', 'bc', 'gc', 'bt', 'yt'],
        intro: 'Chỉ nhìn màu thôi, dáng nào cũng được. Hạt nào không phải xanh dương thì để ngoài!'
      },
      {
        id: 'sort-cone', title: 'Hạt nón', rules: ['t'],
        items: ['ro', 'rt', 'bc', 'yt', 'bo', 'yc', 'yo'],
        intro: 'Chỉ nhìn dáng thôi. Hạt nón nhọn ở trên đầu!'
      },
      {
        id: 'sort-square', title: 'Hạt vuông', rules: ['c'],
        items: ['yo', 'gt', 'yc', 'bc', 'bo', 'bt', 'rc', 'yt'],
        intro: 'Nhiều hạt hơn rồi. Kiểm tra một lần mà đúng hết thì được ba sao!'
      }
    ]
  },
  {
    id: 'sort2', name: 'Hai vòng', sub: 'có hạt nằm trong cả hai vòng', icon: '♾️',
    lessons: [
      {
        id: 'sort-both', title: 'Vừa đỏ vừa tròn', rules: ['r', 'o'],
        items: ['go', 'yt', 'rt', 'gc', 'yo', 'ro'],
        intro: 'Hai vòng chồng lên nhau. Hạt vừa đỏ vừa tròn thì thuộc cả hai vòng: đặt nó vào phần giữa!'
      },
      {
        id: 'sort-blue-square', title: 'Xanh dương và vuông', rules: ['b', 'c'],
        items: ['bc', 'bt', 'yc', 'yo', 'rc', 'gt', 'ro'],
        intro: 'Với mỗi hạt, con hỏi hai câu: có xanh dương không? Có vuông không?'
      },
      {
        id: 'sort-yellow-cone', title: 'Vàng và nón', rules: ['y', 't'],
        items: ['yt', 'rt', 'bo', 'gt', 'gc', 'yc', 'bt'],
        intro: 'Hạt không vàng cũng không phải nón thì nằm ngoài cả hai vòng.'
      },
      {
        id: 'sort-two-colors', title: 'Đỏ và xanh dương', rules: ['r', 'b'],
        items: ['rc', 'yt', 'ro', 'bt', 'go', 'bc', 'gc'],
        intro: 'Hai vòng đều nói về màu. Có hạt nào vừa đỏ vừa xanh dương không nhỉ?'
      },
      {
        id: 'sort-two-shapes', title: 'Tròn và vuông', rules: ['o', 'c'],
        items: ['bt', 'rc', 'ro', 'go', 'bc', 'gc', 'yc', 'gt'],
        intro: 'Hai vòng đều nói về dáng. Phần giữa sẽ có mấy hạt?'
      },
      {
        id: 'sort-green-round', title: 'Xanh lá và tròn', rules: ['g', 'o'],
        items: ['rt', 'yt', 'bt', 'bo', 'go', 'gc', 'gt', 'yo'],
        intro: 'Tám hạt. Cứ từ từ, mỗi hạt hỏi đủ hai câu rồi mới đặt!'
      },
      {
        id: 'sort-square-yellow', title: 'Vuông và vàng', rules: ['c', 'y'],
        items: ['bo', 'yo', 'bc', 'yc', 'bt', 'yt', 'rc', 'gc', 'gt'],
        intro: 'Coi chừng: vòng bên trái lần này nói về dáng, vòng bên phải nói về màu.'
      },
      {
        id: 'sort-cone-blue', title: 'Nón và xanh dương', rules: ['t', 'b'],
        items: ['yc', 'bo', 'go', 'yo', 'bt', 'bc', 'gt', 'rt', 'gc'],
        intro: 'Chín hạt, bốn chỗ để đặt. Mỗi hạt hỏi đủ hai câu nhé!'
      },
      {
        id: 'sort-not-red', title: 'Không đỏ', rules: ['!r', 'o'],
        items: ['yo', 'gt', 'go', 'ro', 'bo', 'gc', 'rc', 'yt'],
        intro: 'Vòng bên trái có chữ "không": hạt màu gì cũng vào được, trừ màu đỏ. Phần giữa lần này sẽ đông hơn!'
      },
      {
        id: 'sort-not-cone', title: 'Không phải nón', rules: ['b', '!t'],
        items: ['go', 'bt', 'gt', 'gc', 'yo', 'bo', 'rc', 'yc', 'bc'],
        intro: 'Vòng bên phải nhận mọi hạt không phải nón. Chín hạt, con làm được mà!'
      }
    ]
  },
  {
    id: 'sort3', name: 'Đoán luật', sub: 'vòng giấu luật, xem hạt có sẵn để đoán', icon: '❓',
    lessons: [
      {
        id: 'sort-guess', title: 'Vòng bí mật', rules: ['y'], hide: true,
        items: ['rc', 'go', 'bt', 'bc', 'rt', 'yc', 'yo'],
        given: ['yc', 'yo'],
        intro: 'Vòng giấu luật rồi! Xem các hạt Cún đặt sẵn (hạt đứng trên đĩa): hạt trong vòng giống nhau ở điểm nào?'
      },
      {
        id: 'sort-guess-shape', title: 'Màu hay dáng?', rules: ['c'], hide: true,
        items: ['yo', 'go', 'ro', 'rt', 'gc', 'bc', 'bo'],
        given: ['bc', 'bo'],
        intro: 'Luật có thể là một màu, cũng có thể là một dáng. Hạt nằm ngoài vòng cũng mách cho con đấy!'
      },
      {
        id: 'sort-guess-few', title: 'Ít hạt mách', rules: ['g'], hide: true,
        items: ['bt', 'gc', 'ro', 'bo', 'bc', 'rt', 'gt', 'rc'],
        given: ['rt', 'gt'],
        intro: 'Cún chỉ đặt sẵn vài hạt thôi. Nghĩ xem luật nào hợp với tất cả các hạt đó!'
      },
      {
        id: 'sort-guess-nine', title: 'Chín hạt, một vòng', rules: ['o'], hide: true,
        items: ['bo', 'gc', 'gt', 'rt', 'yc', 'bc', 'go', 'rc', 'ro'],
        given: ['bo', 'go'],
        intro: 'Nhiều hạt cần đặt hơn, nhưng luật vẫn chỉ có một. Đoán luật trước rồi hãy đặt!'
      },
      {
        id: 'sort-guess-two', title: 'Hai vòng bí mật', rules: ['r', 'o'], hide: true,
        items: ['bc', 'yc', 'yo', 'go', 'yt', 'rc', 'rt', 'ro'],
        given: ['go', 'rt', 'ro'],
        intro: 'Cả hai vòng đều giấu luật. Đoán từng vòng một: hạt trong vòng bên trái giống nhau ở điểm nào?'
      },
      {
        id: 'sort-guess-mix', title: 'Bên dáng, bên màu', rules: ['t', 'g'], hide: true,
        items: ['yo', 'gt', 'yc', 'rt', 'yt', 'gc', 'rc', 'bc'],
        given: ['gt', 'yt'],
        intro: 'Hạt ở phần giữa theo luật của cả hai vòng. Nó mách cho con nhiều nhất!'
      },
      {
        id: 'sort-guess-colors', title: 'Phần giữa trống', rules: ['b', 'y'], hide: true,
        items: ['yt', 'gt', 'ro', 'rc', 'rt', 'go', 'bo', 'gc'],
        given: ['yt', 'gt', 'go', 'bo'],
        intro: 'Phần giữa không có hạt nào đặt sẵn. Có thể hai luật này không bao giờ đi cùng nhau!'
      },
      {
        id: 'sort-guess-shapes', title: 'Hai dáng', rules: ['o', 't'], hide: true,
        items: ['ro', 'yt', 'rc', 'yc', 'yo', 'rt', 'bc', 'bt'],
        given: ['yt', 'yo'],
        intro: 'Lại hai vòng bí mật. Lần này con thử nhìn dáng của các hạt xem!'
      },
      {
        id: 'sort-guess-hard', title: 'Thám tử hạt', rules: ['c', 'r'], hide: true,
        items: ['go', 'yc', 'bt', 'yo', 'bc', 'rc', 'yt', 'gc', 'rt'],
        given: ['yc', 'bt', 'yo', 'gc'],
        intro: 'Chín hạt, hai luật bí mật. Đoán xong luật rồi hãy đặt hạt nhé!'
      },
      {
        id: 'sort-guess-last', title: 'Thử thách cuối', rules: ['o', 'b'], hide: true,
        items: ['yo', 'gc', 'yc', 'yt', 'bc', 'rt', 'ro', 'bo', 'bt'],
        given: ['bo', 'bt'],
        intro: 'Chỉ có vài hạt mách thôi. Mỗi hạt đều quan trọng!'
      }
    ]
  }
];
