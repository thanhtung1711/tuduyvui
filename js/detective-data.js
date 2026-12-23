// CONTENT: detective levels (deduction). Edit this file to add or change levels.
//
// Stage: { id, name, sub, icon, lessons: [...] }
// Level: { id (unique, starts with 'det-'), title, intro, houses, animals, foods, clues }
// houses:  one letter per house, left to right: 'r' red, 'b' blue, 'y' yellow, 'g' green (2 to 4).
// animals: who lives there, one per house, in the order of the tray: 'cat', 'rabbit', 'chick', 'pig'.
// foods:   left out, or one fruit per house: 'apple', 'banana', 'grape', 'melon'.
// clues:   each [type, thing, thing...]; a thing is a house letter, an animal or a fruit.
//   ['same', a, b]   a and b are at the same house: "Mèo ở nhà đỏ", "Mèo ăn táo", "Bạn ăn táo ở nhà đỏ"
//   ['diff', a, b]   they are not
//   ['left', a, b]   a is the house just left of b;  ['right', a, b] just right of b
//   ['next', a, b]   a is just left or just right of b
//   ['apart', a, b]  a and b are not side by side (two animals or two fruits)
//   ['edge', a]      a is at the first or the last house
//   ['between', a, b, c]  a is somewhere between b and c (three animals)
// In 'same' and 'diff' the animal comes first, then the fruit, then the house. A house is never the
// first thing of a clue.
// The answer is not written here: whatever agrees with every clue wins. tests/check-detectives.js
// checks that exactly one answer does, and that no clue could be left out.

var DETECTIVE_STAGES = [
  {
    id: 'det1', name: 'Ai ở nhà nào?', sub: 'có ở, không ở', icon: '🏠',
    lessons: [
      {
        id: 'det-first', title: 'Ba người bạn', houses: 'bgy', animals: ['cat', 'rabbit', 'pig'],
        intro: 'Ba bạn quên mất nhà mình! Đọc gợi ý, chạm một bạn trong khay để đưa vào nhà có vòng cam, rồi bấm "Kiểm tra" nhé!',
        clues: [['same', 'rabbit', 'b'], ['same', 'cat', 'g']]
      },
      {
        id: 'det-not', title: 'Không phải nhà này', houses: 'brg', animals: ['rabbit', 'chick', 'pig'],
        intro: 'Có gợi ý chỉ nói một bạn KHÔNG ở nhà nào. Vậy bạn ấy còn ở được những nhà nào?',
        clues: [['diff', 'pig', 'g'], ['same', 'rabbit', 'b']]
      },
      {
        id: 'det-only-not', title: 'Toàn chữ "không"', houses: 'yrb', animals: ['rabbit', 'chick', 'pig'],
        intro: 'Không gợi ý nào nói thẳng cả. Tìm xem bạn nào chỉ còn một nhà để ở nhé!',
        clues: [['diff', 'rabbit', 'y'], ['diff', 'rabbit', 'b'], ['diff', 'chick', 'y']]
      },
      {
        id: 'det-four', title: 'Bốn ngôi nhà', houses: 'bgry', animals: ['cat', 'rabbit', 'chick', 'pig'],
        intro: 'Thêm một nhà và một bạn nữa. Xếp bạn nào biết chắc trước, rồi mới tới các bạn còn lại!',
        clues: [['same', 'rabbit', 'r'], ['diff', 'cat', 'y'], ['diff', 'cat', 'g'], ['diff', 'chick', 'g']]
      },
      {
        id: 'det-cross', title: 'Loại dần từng nhà', houses: 'bgyr', animals: ['cat', 'rabbit', 'chick', 'pig'],
        intro: 'Mỗi gợi ý loại bớt một nhà. Loại hết rồi thì nhà còn lại chính là nhà của bạn ấy!',
        clues: [['diff', 'cat', 'g'], ['same', 'pig', 'r'], ['diff', 'cat', 'b'], ['diff', 'rabbit', 'b']]
      }
    ]
  },
  {
    id: 'det2', name: 'Trái, phải, bên cạnh', sub: 'ai ở sát bên ai', icon: '👈',
    lessons: [
      {
        id: 'det-left', title: 'Ngay bên trái', houses: 'gby', animals: ['cat', 'rabbit', 'chick'],
        intro: 'Bên trái là phía tay trái của con khi nhìn vào dãy nhà. "Ngay bên trái" là ở sát liền phía đó!',
        clues: [['same', 'rabbit', 'y'], ['left', 'cat', 'rabbit']]
      },
      {
        id: 'det-right', title: 'Ngay bên phải', houses: 'yrg', animals: ['rabbit', 'chick', 'pig'],
        intro: '"Ngay bên phải" là ở sát liền phía tay phải của con.',
        clues: [['right', 'rabbit', 'chick'], ['right', 'chick', 'y']]
      },
      {
        id: 'det-next', title: 'Ở cạnh nhau', houses: 'gry', animals: ['cat', 'rabbit', 'chick'],
        intro: '"Ở cạnh" là ở sát bên, bên trái hay bên phải đều được.',
        clues: [['diff', 'rabbit', 'g'], ['next', 'rabbit', 'r'], ['next', 'cat', 'rabbit']]
      },
      {
        id: 'det-row', title: 'Dãy bốn nhà', houses: 'rygb', animals: ['cat', 'rabbit', 'chick', 'pig'],
        intro: 'Dãy nhà dài hơn rồi. Bắt đầu từ bạn con biết chắc, rồi lần theo trái, phải!',
        clues: [['left', 'cat', 'chick'], ['right', 'rabbit', 'chick'], ['left', 'chick', 'b']]
      },
      {
        id: 'det-near', title: 'Hàng xóm', houses: 'rybg', animals: ['cat', 'rabbit', 'chick', 'pig'],
        intro: 'Hai bạn ở cạnh nhau là hàng xóm. Nhưng bạn nào bên trái, bạn nào bên phải thì con phải tự tìm!',
        clues: [['diff', 'rabbit', 'g'], ['right', 'cat', 'chick'], ['next', 'cat', 'y']]
      },
      {
        id: 'det-apart', title: 'Không ở cạnh', houses: 'bygr', animals: ['cat', 'rabbit', 'chick', 'pig'],
        intro: '"Không ở cạnh" là giữa hai bạn phải có ít nhất một nhà khác.',
        clues: [['apart', 'pig', 'rabbit'], ['same', 'pig', 'g'], ['next', 'cat', 'rabbit']]
      },
      {
        id: 'det-edge', title: 'Nhà ngoài cùng', houses: 'gyrb', animals: ['cat', 'rabbit', 'chick', 'pig'],
        intro: 'Dãy nhà có hai nhà ngoài cùng: một ở đầu bên trái, một ở đầu bên phải.',
        clues: [['next', 'cat', 'chick'], ['edge', 'pig'], ['right', 'cat', 'pig']]
      },
      {
        id: 'det-between', title: 'Ở giữa hai bạn', houses: 'brgy', animals: ['cat', 'rabbit', 'chick', 'pig'],
        intro: '"Ở giữa" hai bạn là có một bạn ở phía bên trái mình, bạn kia ở phía bên phải mình.',
        clues: [['left', 'pig', 'y'], ['next', 'chick', 'g'], ['between', 'rabbit', 'cat', 'chick']]
      },
      {
        id: 'det-hidden', title: 'Không ai nói thẳng', houses: 'bgyr', animals: ['cat', 'rabbit', 'chick', 'pig'],
        intro: 'Lần này không gợi ý nào chỉ thẳng một bạn ở nhà nào. Ghép các gợi ý lại với nhau nhé!',
        clues: [['diff', 'pig', 'y'], ['right', 'rabbit', 'y'], ['next', 'chick', 'pig'], ['next', 'cat', 'chick']]
      },
      {
        id: 'det-sharp', title: 'Thám tử giỏi', houses: 'brgy', animals: ['cat', 'rabbit', 'chick', 'pig'],
        intro: 'Vụ này khó đây! Thử nghĩ: nếu bạn ấy ở nhà này thì các gợi ý khác có còn đúng không?',
        clues: [['edge', 'cat'], ['apart', 'cat', 'pig'], ['between', 'chick', 'pig', 'rabbit'], ['next', 'pig', 'g']]
      }
    ]
  },
  {
    id: 'det3', name: 'Ai ăn gì?', sub: 'mỗi bạn một nhà và một loại trái cây', icon: '🍎',
    lessons: [
      {
        id: 'det-food', title: 'Mỗi bạn một món', houses: 'ybr', animals: ['cat', 'rabbit', 'chick'],
        foods: ['apple', 'banana', 'grape'],
        intro: 'Giờ mỗi bạn còn ăn một loại trái cây. Mỗi nhà xếp một bạn và một đĩa trái cây cho đúng nhé!',
        clues: [['same', 'chick', 'grape'], ['same', 'cat', 'apple'], ['same', 'chick', 'y'], ['same', 'cat', 'r']]
      },
      {
        id: 'det-food-not', title: 'Không ăn món này', houses: 'bgr', animals: ['cat', 'rabbit', 'chick'],
        foods: ['apple', 'banana', 'grape'],
        intro: 'Có bạn không ăn món này, có bạn không ở nhà kia. Loại dần ra nhé!',
        clues: [['diff', 'cat', 'apple'], ['same', 'rabbit', 'grape'], ['diff', 'rabbit', 'b'], ['diff', 'rabbit', 'g'], ['diff', 'chick', 'b']]
      },
      {
        id: 'det-food-who', title: 'Bạn ăn táo là ai?', houses: 'brg', animals: ['cat', 'rabbit', 'chick'],
        foods: ['apple', 'banana', 'grape'],
        intro: 'Có gợi ý nói về "bạn ăn" một món mà chưa cho biết đó là ai. Cứ đặt món đó vào đúng nhà trước đã!',
        clues: [['diff', 'rabbit', 'banana'], ['same', 'chick', 'b'], ['diff', 'apple', 'g'], ['same', 'chick', 'grape']]
      },
      {
        id: 'det-food-left', title: 'Trái cây bên trái', houses: 'ryb', animals: ['cat', 'chick', 'pig'],
        foods: ['banana', 'grape', 'melon'],
        intro: 'Trái, phải cũng dùng được cho trái cây: bạn ăn món này ở ngay bên trái bạn kia.',
        clues: [['diff', 'cat', 'banana'], ['diff', 'cat', 'r'], ['left', 'banana', 'chick'], ['same', 'chick', 'melon']]
      },
      {
        id: 'det-food-next', title: 'Hàng xóm ăn gì?', houses: 'byg', animals: ['cat', 'rabbit', 'pig'],
        foods: ['apple', 'banana', 'grape'],
        intro: 'Nhớ nhé: "ở cạnh" là sát bên, trái hay phải đều được.',
        clues: [['next', 'cat', 'rabbit'], ['left', 'banana', 'cat'], ['right', 'apple', 'pig']]
      },
      {
        id: 'det-food-hidden', title: 'Ghép các gợi ý', houses: 'yrb', animals: ['cat', 'rabbit', 'pig'],
        foods: ['apple', 'banana', 'grape'],
        intro: 'Một gợi ý chưa đủ để biết. Ghép hai, ba gợi ý lại mới ra!',
        clues: [['left', 'cat', 'rabbit'], ['diff', 'pig', 'b'], ['diff', 'rabbit', 'banana'], ['left', 'grape', 'rabbit']]
      },
      {
        id: 'det-food-four', title: 'Bốn bạn, bốn món', houses: 'rybg', animals: ['cat', 'rabbit', 'chick', 'pig'],
        foods: ['apple', 'banana', 'grape', 'melon'],
        intro: 'Bốn nhà, bốn bạn, bốn loại trái cây. Nhiều gợi ý đấy, đọc từ từ từng cái một!',
        clues: [['diff', 'chick', 'y'], ['same', 'rabbit', 'g'], ['same', 'apple', 'r'], ['same', 'cat', 'r'], ['same', 'rabbit', 'melon'], ['same', 'pig', 'grape']]
      },
      {
        id: 'det-food-row', title: 'Cả dãy cùng ăn', houses: 'rygb', animals: ['cat', 'rabbit', 'chick', 'pig'],
        foods: ['apple', 'banana', 'grape', 'melon'],
        intro: 'Xếp những gì con biết chắc trước. Chỗ nào chưa chắc thì để trống, đọc tiếp gợi ý khác!',
        clues: [['left', 'grape', 'melon'], ['left', 'apple', 'banana'], ['right', 'rabbit', 'pig'], ['right', 'grape', 'pig'], ['right', 'chick', 'grape']]
      },
      {
        id: 'det-food-edge', title: 'Đầu dãy, cuối dãy', houses: 'gyrb', animals: ['cat', 'rabbit', 'chick', 'pig'],
        foods: ['apple', 'banana', 'grape', 'melon'],
        intro: 'Có cả "ngoài cùng" lẫn "không ở cạnh". Con còn nhớ nghĩa của chúng chứ?',
        clues: [['diff', 'pig', 'apple'], ['edge', 'cat'], ['right', 'banana', 'apple'], ['apart', 'chick', 'pig'], ['next', 'apple', 'grape'], ['same', 'rabbit', 'grape']]
      },
      {
        id: 'det-food-hard', title: 'Vụ án khó nhất', houses: 'bgyr', animals: ['cat', 'rabbit', 'chick', 'pig'],
        foods: ['apple', 'banana', 'grape', 'melon'],
        intro: 'Vụ cuối cùng, cũng là vụ khó nhất. Thám tử cứ bình tĩnh, đọc kỹ rồi hãy xếp!',
        clues: [['right', 'rabbit', 'melon'], ['diff', 'melon', 'g'], ['right', 'apple', 'rabbit'], ['between', 'rabbit', 'cat', 'pig'], ['left', 'grape', 'pig']]
      }
    ]
  }
];
