export type RhymeCategory = "Classics" | "Jungle" | "Calm" | "Numbers & ABC";

export interface RhymeSong {
  id: string;
  title: string;
  category: RhymeCategory;
  emoji: string;
  lyrics: string[];
  notes: Array<{ freq: number; ms: number }>;
}

const MELODIES = {
  twinkle: [
    { freq: 261.63, ms: 0 }, { freq: 261.63, ms: 340 }, { freq: 392.0, ms: 680 }, { freq: 392.0, ms: 1020 },
    { freq: 440.0, ms: 1360 }, { freq: 440.0, ms: 1700 }, { freq: 392.0, ms: 2040 },
    { freq: 349.23, ms: 2560 }, { freq: 349.23, ms: 2900 }, { freq: 329.63, ms: 3240 }, { freq: 329.63, ms: 3580 },
    { freq: 293.66, ms: 3920 }, { freq: 293.66, ms: 4260 }, { freq: 261.63, ms: 4600 },
  ],
  bounce: [
    { freq: 293.66, ms: 0 }, { freq: 349.23, ms: 260 }, { freq: 440.0, ms: 520 }, { freq: 392.0, ms: 780 },
    { freq: 349.23, ms: 1040 }, { freq: 523.25, ms: 1300 }, { freq: 440.0, ms: 1620 }, { freq: 392.0, ms: 1920 },
  ],
  lullaby: [
    { freq: 329.63, ms: 0 }, { freq: 293.66, ms: 440 }, { freq: 261.63, ms: 880 }, { freq: 293.66, ms: 1320 },
    { freq: 329.63, ms: 1760 }, { freq: 329.63, ms: 2200 }, { freq: 392.0, ms: 2640 }, { freq: 329.63, ms: 3180 },
  ],
  march: [
    { freq: 261.63, ms: 0 }, { freq: 329.63, ms: 280 }, { freq: 392.0, ms: 560 }, { freq: 523.25, ms: 840 },
    { freq: 392.0, ms: 1180 }, { freq: 523.25, ms: 1460 }, { freq: 587.33, ms: 1740 }, { freq: 523.25, ms: 2040 },
  ],
  happy: [
    { freq: 392.0, ms: 0 }, { freq: 440.0, ms: 280 }, { freq: 493.88, ms: 560 }, { freq: 523.25, ms: 840 },
    { freq: 440.0, ms: 1180 }, { freq: 392.0, ms: 1460 }, { freq: 329.63, ms: 1740 }, { freq: 261.63, ms: 2060 },
  ],
};

function r(
  idx: number,
  title: string,
  category: RhymeCategory,
  emoji: string,
  lyrics: string[],
  melody: keyof typeof MELODIES
): RhymeSong {
  return {
    id: `rhyme-${idx}`,
    title,
    category,
    emoji,
    lyrics,
    notes: MELODIES[melody],
  };
}

/**
 * 50 cheerful public-domain classics & original Funverse jungle rhymes!
 */
export const RHYMES_LIBRARY: RhymeSong[] = [
  r(1, "Twinkle Little Star", "Classics", "⭐", ["Twinkle twinkle little star,", "How I wonder what you are!", "Up above the world so high,", "Like a diamond in the sky!"], "twinkle"),
  r(2, "Row Your Happy Boat", "Classics", "🚣", ["Row, row, row your boat,", "Gently down the stream!", "Merrily, merrily, merrily, merrily,", "Life is but a dream!"], "bounce"),
  r(3, "Clap Your Hands", "Classics", "👏", ["If you are happy and you know it,", "Clap your hands! (Clap! Clap!)", "If you are happy and you know it,", "Smile real bright!"], "march"),
  r(4, "Baa Baa Woolly Sheep", "Classics", "🐑", ["Baa, baa, woolly sheep,", "Have you any wool?", "Yes sir, yes sir,", "Three bags full!"], "twinkle"),
  r(5, "ABC Song Parade", "Numbers & ABC", "🔤", ["A B C D E F G,", "H I J K L M N O P!", "Q R S, T U V,", "W X, Y and Z!"], "twinkle"),
  r(6, "Wheels on the Bus", "Classics", "🚌", ["The wheels on the bus go round and round,", "Round and round, round and round!", "All through the sunny town!"], "march"),
  r(7, "Humpty Dumpty", "Classics", "🥚", ["Humpty Dumpty sat on a wall,", "Smiling high above us all!", "All the friends gave him a cheer,", "Safe and happy every year!"], "bounce"),
  r(8, "Rain Rain Go Away", "Calm", "🌧️", ["Rain, rain, go away,", "Come again another day!", "Little children want to play,", "In the sunny park today!"], "lullaby"),
  r(9, "Mary's Little Lamb", "Classics", "🐑", ["Mary had a little lamb,", "Little lamb, little lamb!", "Its fleece was white as snow,", "Everywhere she'd go!"], "lullaby"),
  r(10, "Old MacDonald Farm", "Classics", "🐄", ["Old MacDonald had a farm, E-I-E-I-O!", "And on that farm he had a cow, E-I-E-I-O!", "With a moo-moo here and a moo-moo there!"], "march"),
  r(11, "Foxy's Jungle Dance", "Jungle", "🦊", ["Foxy hops from left to right,", "Fluffy tail is swinging bright!", "Chorus: La-la-la, clap and sing,", "Jungle joy is everything!"], "happy"),
  r(12, "Gaja's Happy Stomp", "Jungle", "🐘", ["Stomp, stomp, Gaja walks,", "Waves his trunk and softly talks!", "Big bright smile under the tree,", "Happy elephant dancing free!"], "march"),
  r(13, "Five Little Ducks", "Numbers & ABC", "🦆", ["Five little ducks went out one day,", "Over the hill and far away!", "Mama duck said, Quack, quack, quack,", "And all five ducks came waddling back!"], "bounce"),
  r(14, "One Two Buckle Shoe", "Numbers & ABC", "👟", ["One, two, buckle my shoe!", "Three, four, open the door!", "Five, six, pick up sticks!", "Seven, eight, smile real great!"], "march"),
  r(15, "Ten Little Stars", "Numbers & ABC", "🌟", ["One, two, three bright stars,", "Four, five, six past Mars!", "Seven, eight, nine glow sweet,", "Ten little stars we love to meet!"], "twinkle"),
  r(16, "Sunny Good Morning", "Calm", "☀️", ["Good morning sun, hello blue sky!", "Hello sweet birds that softly fly!", "Today will be a happy day,", "To laugh, to learn, and play!"], "happy"),
  r(17, "Sleepy Moon Lullaby", "Calm", "🌙", ["Hush now breeze and sleepy cloud,", "Stars are twinkling soft and proud!", "Close your eyes and dream so sweet,", "Cozy blankets at your feet!"], "lullaby"),
  r(18, "Lion Cub Roar Song", "Jungle", "🦁", ["Little lion stretches wide,", "Walking gently side by side!", "Roar-roar-roar, come join the cheer,", "Sunny jungle days are here!"], "march"),
  r(19, "Monkey Banana Hop", "Jungle", "🐒", ["Swinging high from tree to tree,", "Cheeky monkey giggles free!", "One sweet banana, yum-yum-yum,", "Drums go tap-tap-tum-tum-tum!"], "bounce"),
  r(20, "Giraffe Touches Clouds", "Jungle", "🦒", ["Long neck stretching to the blue,", "Hello clouds and sky to you!", "Eating leaves up oh so high,", "Waving at the birds nearby!"], "happy"),
  r(21, "Turtle Slow & Steady", "Jungle", "🐢", ["Step by step, I take my time,", "Up the hill I softly climb!", "Slow and steady wins the cheer,", "Smile and keep on going dear!"], "lullaby"),
  r(22, "Butterfly Rainbow Wings", "Jungle", "🦋", ["Flutter left and flutter right,", "Wings of orange, pink, and white!", "Sipping nectar from a rose,", "Dancing where the warm wind blows!"], "happy"),
  r(23, "Bunny Hop Hop Hop", "Jungle", "🐇", ["Hop, hop, hop goes little bun,", "Bouncing softly in the sun!", "Wiggle nose and wiggle tail,", "Racing past the garden trail!"], "bounce"),
  r(24, "Head Shoulders Knees", "Classics", "🙆", ["Head, shoulders, knees, and toes,", "Knees and toes!", "Eyes and ears and mouth and nose,", "Jump up high and touch the sky!"], "march"),
  r(25, "Jack and Jill", "Classics", "⛰️", ["Jack and Jill went up the hill,", "To fetch a pail of water!", "They skipped back down with big wide grins,", "Laughing with each other!"], "bounce"),
  r(26, "Hickory Dickory Dock", "Classics", "⏰", ["Hickory dickory dock!", "The mouse ran up the clock!", "The clock struck one, the mouse ran down,", "Smiling all around the town!"], "bounce"),
  r(27, "Pat-a-Cake Baker", "Classics", "🧁", ["Pat-a-cake, pat-a-cake, baker's friend!", "Bake me a cupcake sweet to the end!", "Roll it and pat it and mark it with joy,", "Yummy treats for girl and boy!"], "happy"),
  r(28, "Itsy Bitsy Spider", "Classics", "🕷️", ["The itsy bitsy spider climbed up the water spout!", "Down came the rain and washed the spider out!", "Out came the sun and dried up all the rain,", "And the happy spider climbed right up again!"], "twinkle"),
  r(29, "Hot Cross Buns", "Classics", "🥯", ["Hot cross buns, hot cross buns!", "One a penny, two a penny,", "Warm and soft and sweet to share,", "Freshly baked with loving care!"], "lullaby"),
  r(30, "Ring Around the Roses", "Classics", "🌹", ["Ring-a-ring o' roses,", "A pocket full of posies!", "Tisha! Tisha!", "We all jump up and cheer!"], "bounce"),
  r(31, "Counting Mango Basket", "Numbers & ABC", "🥭", ["One sweet mango, two sweet plums,", "Three ripe apples in our thumbs!", "Four bright oranges, five green pears,", "Happy fruits that Foxy shares!"], "happy"),
  r(32, "Days of the Week", "Numbers & ABC", "📅", ["Sunday, Monday, Tuesday too,", "Wednesday, Thursday, skies are blue!", "Friday, Saturday, clap your hands,", "Happy week across the lands!"], "march"),
  r(33, "Rainbow Colour Rhyme", "Numbers & ABC", "🌈", ["Red and orange, yellow bright,", "Green and blue and indigo light!", "Violet shining way up high,", "Seven colours in the sky!"], "twinkle"),
  r(34, "Five Little Fireflies", "Calm", "✨", ["Five little fireflies glowing bright,", "Dancing through the velvet night!", "Flicker soft and flicker gold,", "Stories waiting to be told!"], "lullaby"),
  r(35, "Gentle Wind Song", "Calm", "🍃", ["Whisper, whisper, gentle breeze,", "Rocking nests among the trees!", "Leaves go swish and clouds go slow,", "Peaceful hearts begin to glow!"], "lullaby"),
  r(36, "Peacock Rain Dance", "Jungle", "🦚", ["Spread your feathers wide and blue,", "Drip-drop raindrops shining through!", "Step and twirl and spin around,", "Dancing to the thunder sound!"], "happy"),
  r(37, "Frog on a Lily Pad", "Jungle", "🐸", ["Ribbit, ribbit, splash and leap!", "Green frog smiling bright and deep!", "Jump from pad to shiny stone,", "Making pond songs of his own!"], "bounce"),
  r(38, "Owl's Starry Song", "Calm", "🦉", ["Hoo-hoo says the sleepy owl,", "Softly from the leafy bough!", "Silver moon is shining clear,", "Sweetest dreams are waiting here!"], "lullaby"),
  r(39, "Bee Buzzing Garden", "Jungle", "🐝", ["Buzz, buzz, busy little bee,", "Flying past the mango tree!", "Sipping sweet drops from a bloom,", "Humming a cheerful sunny tune!"], "bounce"),
  r(40, "Deer in the Meadow", "Jungle", "🦌", ["Softly steps the gentle deer,", "Meadow grass is green and clear!", "Twinkle eyes and happy stride,", "Best friends running side by side!"], "lullaby"),
  r(41, "Zebra Stripes March", "Jungle", "🦓", ["Black and white stripes in a row,", "Clop, clop, clop away we go!", "Fast and happy on the green,", "Coolest stripes we've ever seen!"], "march"),
  r(42, "Panda Bamboo Picnic", "Jungle", "🐼", ["Munch, munch, panda sits to eat,", "Crunchy bamboo super sweet!", "Rolls around and grins so wide,", "Happy buddy by our side!"], "happy"),
  r(43, "Tiger Pounce & Giggle", "Jungle", "🐯", ["Orange stripes and fluffy paws,", "Gentle heart and playful roars!", "Bounces high and says hello,", "Off to play we gladly go!"], "march"),
  r(44, "Shapes Song Parade", "Numbers & ABC", "🔷", ["Circle round just like the sun!", "Square has four sides, counting fun!", "Triangle has points of three!", "Rectangle looks like a door to me!"], "march"),
  r(45, "Months of the Year", "Numbers & ABC", "🗓️", ["Jan, Feb, March and April bloom,", "May, June, July chase away gloom!", "Aug, Sept, Oct, Nov, Dec cheer,", "Twelve bright months in every year!"], "happy"),
  r(46, "Brush Your Teeth", "Calm", "🪥", ["Up and down and round and round,", "Cleanest smile in all the town!", "Morning fresh and bedtime bright,", "Sparkly teeth will shine tonight!"], "bounce"),
  r(47, "Wash Your Hands", "Calm", "🧼", ["Rub-a-dub with bubbles high!", "Wave the tiny germs goodbye!", "Rinse with water cool and clean,", "Brightest hands you've ever seen!"], "happy"),
  r(48, "Sharing Is Caring", "Classics", "💖", ["When I share a toy with you,", "We both smile the whole day through!", "Kind words make our friendship grow,", "Everywhere our footsteps go!"], "lullaby"),
  r(49, "Tara's Rocket Rhyme", "Numbers & ABC", "🚀", ["Five, four, three, two, one — blast off!", "Past the moon and stars above!", "Orbiting the planets bright,", "Earth shines blue with happy light!"], "march"),
  r(50, "Funverse Goodnight Song", "Calm", "🎶", ["Goodnight jungle, goodnight sky!", "Stars are winking way up high!", "Chorus: Rest your eyes and dream real bright,", "Play again at morning light!"], "lullaby"),
];

export const RHYME_CATEGORIES: Array<"All" | RhymeCategory> = [
  "All",
  "Classics",
  "Jungle",
  "Calm",
  "Numbers & ABC",
];
