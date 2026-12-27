// Spelling words by grade and pattern, each with a definition short enough for its two lines.
//
// This file is shared under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/), unlike the code around it.
// Most of the words come from Simple English Wikipedia's "Basic English ordered wordlist", after C. K. Ogden
// (https://simple.wikipedia.org/wiki/Wikipedia:Basic_English_ordered_wordlist). Changes: sorted into grades and patterns,
// some words left out, many added, and every definition written for this project. The sight words follow
// Edward William Dolch's "A Basic Sight Vocabulary" (1936).
//
// The grades are a rough measure of difficulty and nobody's business but the family's.
import { SpellingGrade } from '../types';

export interface SpellingPattern {
    grade: SpellingGrade;
    // What the words have in common, in words a person can read
    name: string;
    // Words that look or sound as if they belong and do not follow suit. Each lives in some other pattern.
    ruleBreakers?: readonly string[];
    // One word per line, in the form the settings box takes: "word: definition"
    list: string;
}

// Words that sound alike, or near enough to trip on. One is always suggested with its partners from the same
// grade or a younger one, and the answer key says which of them was meant, since the ear cannot.
export const SOUND_ALIKES: readonly (readonly string[])[] = [
    ['its', "it's"],
    ['your', "you're"],
    ['their', 'there', "they're"],
    ['to', 'too', 'two'],
    ['for', 'four'],
    ['by', 'buy'],
    ['know', 'no'],
    ['sea', 'see'],
    ['son', 'sun'],
    ['hear', 'here'],
    ['right', 'write'],
    ['wood', 'would'],
    ['which', 'witch'],
    ['weather', 'whether'],
    ['knot', 'not'],
    ['our', 'hour'],
    ['be', 'bee'],
    ['bear', 'bare'],
    ['sail', 'sale'],
    ['tail', 'tale'],
    ['hi', 'high'],
    ['meat', 'meet'],
    ['weak', 'week'],
    ['whole', 'hole'],
    ['new', 'knew'],
    ['quit', 'quiet', 'quite'],
    ['stake', 'steak'],
    ['some', 'sum'],
    ['whine', 'wine'],
    ['ate', 'eight'],
    ['I', 'eye'],
    ['allowed', 'aloud'],
    ['board', 'bored'],
    ['brake', 'break'],
    ['desert', 'dessert'],
    ['loose', 'lose'],
    ['passed', 'past'],
    ['peace', 'piece'],
    ['principal', 'principle'],
    ['than', 'then'],
    ['pen', 'pin'],
    ['ten', 'tin'],
    ['were', "we're"]
];

// Words made from others, which come along for review: running is easier with run beside it
export const BASE_WORDS: Readonly<Record<string, string>> = {
    making: 'make',
    hoping: 'hope',
    running: 'run',
    stopped: 'stop',
    bigger: 'big',
    biggest: 'big',
    cried: 'cry',
    babies: 'baby',
    boxes: 'box',
    happily: 'happy',
    living: 'live',
    reading: 'read',
    unhappy: 'happy',
    redo: 'do',
    reread: 'read',
    helpful: 'help',
    helpless: 'help',
    careful: 'care',
    quickly: 'quick',
    changeable: 'change',
    countries: 'country',
    potatoes: 'potato',
    surprising: 'surprise',
    decision: 'decide',
    comfortable: 'comfort',
    connection: 'connect',
    believable: 'believe',
    division: 'divide'
};

// In teaching order within each grade, which is the order the button follows
export const SPELLING_PATTERNS: readonly SpellingPattern[] = [
    {
        grade: 'preschool',
        name: 'Short a',
        list: `
            am: a word for "be" that goes with "I"
            an: one of something, used before a vowel sound
            at: in a certain place or time
            bad: not good
            bag: a soft holder for carrying things
            can: to be able to
            cat: a furry pet that purrs
            fat: thick and round, or the grease in food
            had: owned or held something before now
            hat: something you wear on your head
            man: a grown-up boy
            map: a picture that shows where places are
            ran: moved fast on foot, before now
            rat: an animal like a large mouse
            sad: feeling unhappy
            tax: money people pay to the government
            wax: what candles are made of
        `
    },
    {
        grade: 'preschool',
        name: 'Short e',
        list: `
            bed: a place to sleep
            get: to receive or go and bring something
            leg: the body part you stand and walk on
            let: to allow
            men: more than one man
            net: string tied in a pattern to catch things
            red: the color of a ripe strawberry
            wet: covered with water
            yes: a word used to agree
        `
    },
    {
        grade: 'preschool',
        name: 'Short i',
        list: `
            big: large in size
            bit: a small piece
            did: finished doing something
            him: that boy or man
            if: a word for something that might happen
            in: inside something
            it: a word for a thing already named
            lip: the soft edge of your mouth
            pig: a farm animal with a curly tail
            sit: to rest on your bottom
            six: the number after five
        `
    },
    {
        grade: 'preschool',
        name: 'Short o',
        list: `
            box: a holder with four sides and a lid
            dog: a pet that barks and wags its tail
            got: received something
            hot: having a lot of heat
            not: a word that makes a sentence mean no
            on: touching the top of something
            pot: a deep pan for cooking
            rod: a long, thin, straight stick
            top: the highest part
        `
    },
    {
        grade: 'preschool',
        name: 'Short u',
        list: `
            but: a word that shows a difference
            cup: a small holder to drink from
            cut: to divide with something sharp
            nut: a seed with a hard shell
            rub: to slide back and forth while pressing
            run: to move fast on your feet
            sun: the star that gives us light and heat
            up: toward a higher place
            us: you and me, or our whole group
        `
    },
    {
        grade: 'preschool',
        name: 'Short a with blends',
        list: `
            act: to do something, or to play a part
            and: a word that joins things together
            ant: a tiny insect that lives in a colony
            ask: to say a question
            band: a group that plays music together
            fact: something known to be true
            fast: moving quickly
            flag: a piece of cloth that stands for a country
            flat: smooth and level, with no bumps
            hand: the part of your body with fingers
            land: the ground, or to come down onto it
            last: after all the others
            plant: a living thing that grows in soil
            sand: tiny bits of rock found on a beach
            stamp: a small sticker that pays for mail
        `
    },
    {
        grade: 'preschool',
        name: 'Short e with blends',
        list: `
            bent: not straight
            best: better than all the others
            egg: a baby bird hatches from this
            end: the last part
            help: to make a job easier for someone
            left: the opposite of right
            nest: a home a bird builds
            rest: to stop and be still for a while
            self: your own person
            send: to make something go somewhere
            stem: the part of a plant that holds the flower
            step: one move of your foot when walking
            test: questions that show what you know
            went: moved to another place, before now
            west: the direction where the sun sets
        `
    },
    {
        grade: 'preschool',
        name: 'Short i with blends',
        list: `
            grip: to hold on tightly
            lift: to pick up and raise
            list: words or names written one after another
            milk: a white drink that comes from cows
            mist: very fine drops of water in the air
            print: to write letters that are not joined
            silk: smooth, shiny cloth made from a worm's thread
            skin: the outside covering of your body
            slip: to slide and almost fall
            swim: to move through water
            twist: to turn around and around
        `
    },
    {
        grade: 'preschool',
        name: 'Short o and u with blends',
        list: `
            bulb: the glass part of a lamp that glows
            drop: to let something fall
            dust: tiny, dry bits of dirt
            jump: to push off the ground into the air
            just: only, or a moment ago
            must: to have to
            plus: added to, as in two and two more
            pump: a machine that pushes water or air
            soft: easy to press, not hard
            stop: to quit moving or doing something
        `
    },
    {
        grade: 'preschool',
        name: 'Ends in ff, ll or ss',
        ruleBreakers: ['yes', 'us'],
        list: `
            bell: something that rings when it is hit
            brass: a shiny yellow metal
            doll: a toy that looks like a person
            dress: a top and skirt in one piece
            glass: hard, clear stuff that windows are made of
            grass: thin green plants that cover a lawn
            hill: high ground, smaller than a mountain
            ill: sick
            kiss: to touch with your lips to show love
            loss: when something is gone
            mass: the amount of matter in a thing
            off: not on
            smell: what your nose does
            stiff: hard to bend
            still: not moving
            tell: to say something to someone
            till: up to a certain time
            well: in a good way, or a deep hole for water
            will: is going to
        `
    },
    {
        grade: 'preschool',
        name: 'Ends in ck',
        ruleBreakers: ['milk'],
        list: `
            back: the opposite of front
            black: the color of a dark night sky
            brick: a block of baked clay for building
            clock: a machine that shows the time
            crack: a thin line where something broke
            duck: a water bird that quacks
            kick: to hit with your foot
            lock: something that needs a key to open
            neck: the part between your head and shoulders
            pick: to choose
            quick: done in a short time
            shock: a sudden, strong surprise
            sock: a soft cover for your foot
            stick: a thin piece of wood from a tree
            thick: wide from one side to the other
            trick: something done to fool someone
        `
    },
    {
        grade: 'preschool',
        name: 'sh, ch and th',
        list: `
            bath: a wash in a tub of water
            branch: an arm of a tree
            brush: a tool with bristles for cleaning or painting
            chest: the front of your body below your neck
            chin: the part of your face below your mouth
            cloth: material that clothes are made of
            crush: to press until it breaks
            fish: an animal that lives and breathes in water
            shall: a formal way to say "will"
            shelf: a flat board that holds things
            ship: a very large boat
            shut: closed
            smash: to break into many pieces
            that: the one over there
            them: those people or things
            this: the one right here
            wish: to want something very much
            with: together, or having
        `
    },
    {
        grade: 'preschool',
        name: 'ng and nk',
        list: `
            bring: to carry something here
            drink: to swallow a liquid
            ink: the colored liquid inside a pen
            long: far from one end to the other
            ring: a small circle worn on a finger
            sing: to make music with your voice
            song: music with words
            spring: the season after winter
            strong: having a lot of power
            thank: to tell someone you are grateful
            thing: any object or idea
            think: to use your mind
            wing: a bird flaps this to fly
        `
    },
    {
        grade: 'preschool',
        name: 'ar and or',
        list: `
            arch: a curved shape over a doorway
            arm: the body part from shoulder to hand
            art: drawings, paintings, and other things people create
            car: a machine with four wheels that people drive
            card: a small, stiff piece of paper
            cart: a small wagon for moving things
            cord: a thick string or an electric wire
            cork: a light plug for the top of a bottle
            corn: a yellow vegetable that grows in ears
            dark: with little or no light
            far: a long way away
            farm: land where food and animals are raised
            fork: a tool with points for eating
            form: the shape of something
            hard: not soft, or not easy
            horn: a pointed growth on some animals' heads
            mark: a spot or line on something
            north: the direction opposite of south
            part: a piece of a whole
            sharp: having a point or edge that can cut
            short: not long or not tall
            sort: to put into groups
            star: a bright point of light in the night sky
            start: to begin
        `
    },
    {
        grade: 'kindergarten',
        name: 'One or two letters',
        list: `
            a: one of something
            as: in the same way
            be: to live or exist
            by: next to
            do: to make something happen
            go: to move from here to there
            he: that boy or man
            I: the word you use for yourself
            is: a word for "be" that goes with one thing
            me: the person who is talking
            my: belonging to me
            no: the opposite of yes
            of: belonging to or made from
            or: a word that gives a choice
            so: for that reason, or very
            to: toward
            we: you and I, or a group with me
        `
    },
    {
        grade: 'kindergarten',
        name: 'Numbers and colors',
        list: `
            blue: the color of a clear sky
            brown: the color of chocolate
            four: the number after three
            one: the first number you count
            three: the number after two
            two: the number after one
            white: the color of fresh snow
            yellow: the color of a lemon
        `
    },
    {
        grade: 'kindergarten',
        name: 'Everyday words',
        list: `
            after: later than
            again: one more time
            all: every bit of it
            find: to discover something you were looking for
            for: meant to be given to or used by
            going: moving to another place
            her: that girl or woman
            into: from the outside to the inside
            know: to have a fact in your mind
            little: small
            old: having lived or lasted a long time
            open: not shut
            over: above
            saw: used your eyes, before now
            under: below
            when: at what time
        `
    },
    {
        grade: 'kindergarten',
        name: "Words that don't sound the way they look",
        list: `
            any: one, some, or all, no matter which
            are: a word for "be" that goes with "you"
            come: to move toward here
            could: was able to
            every: each one, with none left out
            from: starting at
            give: to hand something to someone to keep
            has: owns or holds
            have: to own or hold
            his: belonging to him
            live: to be alive, or to have a home
            once: one time
            only: just this and no more
            pretty: nice to look at
            put: to set something in a place
            said: spoke, before now
            some: a few, but not all
            talk: to say words
            the: points to one certain thing
            there: in that place
            they: those people or things
            walk: to go on foot
            want: to wish for
            was: a word for "is" in the past
            were: a word for "are" in the past
            what: a question word about a thing
            where: in what place
            who: what person
            you: the person being spoken to
        `
    },
    {
        grade: 'kindergarten',
        name: 'Silent e',
        ruleBreakers: ['have', 'give', 'come'],
        list: `
            ate: put food in your mouth and swallowed it
            came: moved toward here, before now
            like: to enjoy
            make: to create or build
            ride: to travel on a bike or horse
            take: to get hold of and carry away
        `
    },
    {
        grade: 'kindergarten',
        name: 'Ends in y or ay',
        ruleBreakers: ['they'],
        list: `
            away: to another place
            fly: to move through the air with wings
            funny: making you laugh
            may: is allowed to
            play: to have fun with a game or toy
            say: to speak words
            very: a lot, or extremely
            why: for what reason
        `
    },
    {
        grade: 'kindergarten',
        name: 'Ways to say long e',
        list: `
            eat: to chew and swallow food
            here: in this place
            please: a polite word used when asking
            see: to notice with your eyes
            she: that girl or woman
        `
    },
    {
        grade: 'kindergarten',
        name: 'oo and ew',
        list: `
            good: nice, right, or well done
            look: to use your eyes
            new: just made or never used
            soon: in a short time
            too: also, or more than enough
        `
    },
    {
        grade: 'kindergarten',
        name: 'ou and ow',
        ruleBreakers: ['you'],
        list: `
            down: toward a lower place
            how: in what way
            now: at this moment
            our: belonging to us
            out: not inside
            round: shaped like a ball or circle
        `
    },
    {
        grade: '1st',
        name: 'Review: words an accent can blur',
        list: `
            much: a lot of
            pen: a tool that writes with ink
            pin: a thin, sharp piece of metal that holds cloth
            such: of this kind, or so very
            ten: the number after nine
            than: a word used to compare two things
            then: after that, or at that time
            thin: not thick or wide
            tin: a soft, silvery metal
        `
    },
    {
        grade: '1st',
        name: 'Silent e',
        ruleBreakers: ['have', 'give', 'come', 'done'],
        list: `
            base: the bottom that something stands on
            bite: to cut into something with your teeth
            bone: a hard part inside your body
            cake: a sweet baked treat for birthdays
            fire: the heat, light, and flames of burning
            five: the number after four
            game: something you play that has rules
            gave: handed something to someone to keep
            hole: an opening or empty space
            home: the place where you live
            hope: to want something and think it may happen
            late: after the time you were supposed to come
            line: a long, thin mark
            made: created or built
            name: what a person or thing is called
            nine: the number after eight
            nose: the part of your face that smells
            note: a short written message
            page: one side of a sheet in a book
            safe: away from danger
            same: not different
            side: the left or right part of something
            size: how big or small something is
            smile: to turn up your mouth when happy
            snake: a long animal with scales and no legs
            stone: a small piece of rock
            these: the ones right here
            those: the ones over there
            time: what a clock measures
            wide: far from one side to the other
        `
    },
    {
        grade: '1st',
        name: 'Double ee',
        ruleBreakers: ['been'],
        list: `
            bee: a buzzing insect that makes honey
            deep: going far down
            feet: the body parts you stand on
            green: the color of grass
            meet: to come together with someone
            need: to have to have something
            seed: a tiny thing a plant grows from
            seem: to look or feel a certain way
            sheep: a farm animal that gives us wool
            sleep: to rest with your eyes closed all night
            tree: a tall plant with a trunk and branches
        `
    },
    {
        grade: '1st',
        name: 'ea that says ee',
        ruleBreakers: ['great'],
        list: `
            cheap: not costing much money
            clean: free from dirt
            east: the direction where the sun rises
            heat: what makes things warm or hot
            leaf: a flat, green part of a plant
            meal: breakfast, lunch, or dinner
            meat: food that comes from animals
            read: to look at words and understand them
            sea: a large area of salt water
            seat: a place to sit
        `
    },
    {
        grade: '1st',
        name: 'ai, with sale beside sail and tale beside tail',
        ruleBreakers: ['said'],
        list: `
            brain: the part inside your head that thinks
            hail: small balls of ice that fall from the sky
            nail: a thin metal spike you hammer into wood
            pain: the feeling when something hurts
            paint: colored liquid you brush onto things
            rain: water that falls from clouds
            sail: cloth that catches wind to move a boat
            sale: when things are sold, often at a lower price
            tail: the part that wags on a dog
            tale: a story
            train: cars pulled along a track by an engine
        `
    },
    {
        grade: '1st',
        name: 'Ends in ay or y',
        ruleBreakers: ['they'],
        list: `
            cry: to have tears come from your eyes
            day: the time when it is light outside
            dry: not wet
            gray: the color you get by mixing black and white
            sky: the space above you where clouds float
            today: this very day
            tray: a flat board for carrying food
            try: to make an effort to do something
            way: a road, or how something is done
        `
    },
    {
        grade: '1st',
        name: 'Long o: oa, ow and old',
        ruleBreakers: ['now', 'down'],
        list: `
            blow: to push air out of your mouth
            boat: a small ship
            coat: something warm you wear outside
            cold: having little or no heat
            goat: a farm animal with horns and a beard
            gold: a shiny yellow metal worth a lot of money
            grow: to get bigger
            hold: to keep in your hands
            low: close to the ground
            own: to have something that belongs to you
            road: a wide path for cars
            show: to let someone see
            slow: taking a long time
            snow: soft, white, frozen flakes from the sky
            soap: you wash with this to get clean
            throat: the inside of your neck, where food goes down
            toe: one of five parts at the end of your foot
            window: an opening in a wall with glass in it
        `
    },
    {
        grade: '1st',
        name: 'Double oo, as in boot',
        ruleBreakers: ['good', 'look', 'door'],
        list: `
            boot: a tall shoe that covers your ankle
            food: what people and animals eat
            moon: the round, bright object that circles Earth
            roof: the top cover of a building
            room: a part of a house with its own walls
            root: the part of a plant under the ground
            school: a place where people go to learn
            smooth: with no bumps or rough spots
            spoon: a small bowl on a handle, for eating
            tooth: a hard white part of your mouth for biting
        `
    },
    {
        grade: '1st',
        name: 'Double oo, as in book',
        ruleBreakers: ['soon'],
        list: `
            book: pages with words or pictures inside a cover
            cook: to make food ready by heating it
            foot: the body part at the end of your leg
            goodbye: what you say when you leave
            wood: what tree trunks are made of
            wool: the soft, curly hair of a sheep
        `
    },
    {
        grade: '1st',
        name: 'Vowels that misbehave: all, roll, pull and push',
        ruleBreakers: ['shall'],
        list: `
            ball: a round toy to throw, kick, or bounce
            call: to shout to someone, or to phone them
            fall: to drop down to the ground
            full: holding as much as it can
            pull: to move something toward you
            push: to move something away from you
            roll: to move by turning over and over
            small: little in size
            tall: high from bottom to top
            wall: the side of a room or building
        `
    },
    {
        grade: '1st',
        name: 'More sight words, and sum beside some',
        list: `
            about: having to do with
            always: every single time
            been: existed or gone, before now
            before: earlier than
            both: the two together
            buy: to get something by paying money
            does: makes something happen
            done: finished
            door: you open this to enter a room
            ever: at any time
            eye: the part of your body that sees
            floor: the part of a room you walk on
            goes: moves from here to there
            great: very good or very large
            idea: a thought or plan in your mind
            many: a large number of
            myself: me and no one else
            poor: having very little money
            sum: the answer when you add
            their: belonging to them
            would: was willing to
            your: belonging to you
        `
    },
    {
        grade: '1st',
        name: "Apostrophes: its beside it's",
        list: `
            can't: short for cannot
            didn't: short for did not
            don't: short for do not
            isn't: short for is not
            it's: short for it is
            its: belonging to it
            let's: short for let us
            that's: short for that is
            they're: short for they are
            we're: short for we are
            won't: short for will not
            you're: short for you are
        `
    },
    {
        grade: '2nd',
        name: 'Everyday words to know by heart',
        list: `
            because: for the reason that
            father: a man who has a child
            friend: a person you like and enjoy being with
            people: more than one person
            should: ought to
        `
    },
    {
        grade: '2nd',
        name: 'Silent e, with blends and more',
        ruleBreakers: ['have', 'live', 'move'],
        list: `
            frame: a border around a picture
            ice: water that has frozen hard
            mine: belonging to me
            plane: a machine with wings that flies
            plate: a flat dish for food
            price: how much something costs
            rice: small white or brown grains you can eat
            rule: something you must or must not do
            shade: a cooler spot out of the sun
            shake: to move quickly back and forth
            smoke: the gray cloud that rises from a fire
            space: an empty area, or what is beyond the sky
            strange: odd or unusual
            taste: what your tongue tells you about food
            use: to do something with a tool or thing
            waste: to use more than you need
            wise: knowing a lot and choosing well
        `
    },
    {
        grade: '2nd',
        name: 'ee, ea and ie that sound the same',
        ruleBreakers: ['friend', 'great'],
        list: `
            cheese: a food made from milk
            chief: the leader of a group
            field: open land with grass or crops
            free: costing nothing, or able to do as you like
            hear: to notice sounds with your ears
            keep: to have something and not give it away
            reason: why something happens
            sneeze: to blast air out of your nose
            street: a road in a town
            sweet: tasting like sugar
            weak: not strong
            week: seven days in a row
        `
    },
    {
        grade: '2nd',
        name: 'igh and ind, with hi beside high',
        list: `
            bright: giving a lot of light
            fight: to argue or struggle against someone
            flight: a trip through the air
            hi: a friendly word for hello
            high: far up from the ground
            kind: caring and nice to others
            light: what lets you see, or not heavy
            mind: the part of you that thinks
            night: the dark time after the sun sets
            right: correct, or the opposite of left
            tight: fitting very closely
            wind: air that is moving
        `
    },
    {
        grade: '2nd',
        name: 'ew, ue and other ways to say oo',
        ruleBreakers: ['do', 'who'],
        list: `
            foolish: silly or not wise
            fruit: a sweet food with seeds, like an apple
            group: several people or things together
            move: to go or put in another place
            news: facts about things that just happened
            shoe: a hard cover for your foot
            soup: a hot liquid food you eat with a spoon
            true: right and real, not false
            view: what you can see from a place
        `
    },
    {
        grade: '2nd',
        name: 'ou, ow, oi and oy',
        ruleBreakers: ['could', 'show'],
        list: `
            around: on all sides of
            boy: a young male person
            cloud: a white or gray puff in the sky
            cow: a farm animal that gives milk
            flower: the colorful, blooming part of a plant
            found: discovered something that was lost
            ground: the earth under your feet
            house: a building where people live
            join: to put together or become part of
            loud: making a lot of noise
            mouth: the part of your face that eats and talks
            noise: a sound, often a loud one
            oil: a slippery liquid used in cooking or machines
            point: a sharp end
            sound: anything you can hear
            south: the direction opposite of north
            town: a place smaller than a city
            toy: something children play with
            voice: the sound you make when you speak
        `
    },
    {
        grade: '2nd',
        name: 'Vowels with r: ar, or, er, ir and ur',
        ruleBreakers: ['are'],
        list: `
            bird: an animal with feathers and wings
            birth: the moment a baby is born
            birthday: the day each year when you turn older
            burn: to be on fire, or to hurt with heat
            church: a building where people pray together
            first: before all the others
            force: a push or a pull
            garden: a place to grow flowers and vegetables
            girl: a young female person
            horse: a large animal people ride
            hurt: to cause pain
            market: a place where people buy and sell things
            morning: the early part of the day
            order: the way things are arranged
            person: a man, woman, or child
            shirt: clothing for the top of your body
            store: a place where you buy things
            turn: to move around to face another way
        `
    },
    {
        grade: '2nd',
        name: 'Ends in ing or ed',
        list: `
            driving: making a car go where you want
            feeling: an emotion, such as joy or sadness
            fixed: repaired, or not able to move
            hearing: the sense that uses your ears
            learning: getting to know something new
            living: alive
            meeting: a time when people come together to talk
            reading: looking at words and understanding them
            tired: needing rest
            waiting: staying until something happens
        `
    },
    {
        grade: '2nd',
        name: 'Ends in er',
        list: `
            better: more than good
            butter: a soft, yellow spread made from cream
            farmer: a person who grows food or raises animals
            finger: one of the five parts of your hand
            hammer: a tool for hitting nails
            letter: a part of the alphabet, or a mailed note
            never: not at any time
            number: a word or sign that tells how many
            power: strength, or the ability to do things
            river: a long stream of water that flows to the sea
            silver: a shiny, gray-white metal
            sister: a girl with the same parents as you
            summer: the hottest season of the year
            thunder: the loud sound after lightning
            together: with each other
            winter: the coldest season of the year
        `
    },
    {
        grade: '2nd',
        name: 'Ends in y or ey',
        ruleBreakers: ['they', 'why'],
        list: `
            angry: feeling mad
            baby: a very young child
            body: all of a person or animal
            carry: to hold something and take it somewhere
            copy: to do or make the same thing
            dirty: not clean
            family: parents, children, and others who belong together
            key: a small metal tool that opens a lock
            party: a time when people gather to have fun
            ready: all set to begin
            sticky: likely to hold on to things, like glue
            story: words that tell what happened
        `
    },
    {
        grade: '2nd',
        name: 'Ends in le',
        list: `
            able: having the power or skill to do something
            angle: the shape where two lines meet
            apple: a round, crunchy fruit from a tree
            bottle: a holder with a narrow neck for liquids
            middle: the center part
            needle: a thin, pointed tool for sewing
            simple: easy to do or understand
            table: a flat top with legs
        `
    },
    {
        grade: '2nd',
        name: 'Days of the week',
        list: `
            Sunday: the day after Saturday
            Monday: the day after Sunday
            Tuesday: the day after Monday
            Wednesday: the day after Tuesday
            Thursday: the day after Wednesday
            Friday: the day after Thursday
            Saturday: the day after Friday
        `
    },
    {
        grade: '2nd',
        name: 'Months of the year',
        list: `
            January: the first month of the year
            February: the second month, and the shortest
            March: the third month of the year
            April: the fourth month of the year
            May: the fifth month of the year
            June: the sixth month of the year
            July: the seventh month of the year
            August: the eighth month of the year
            September: the ninth month of the year
            October: the tenth month of the year
            November: the eleventh month of the year
            December: the last month of the year
        `
    },
    {
        grade: '3rd',
        name: 'Silent e, in longer words too',
        ruleBreakers: ['give', 'live'],
        list: `
            behave: to act in a certain way, or to be good
            crime: something that is against the law
            decide: to make up your mind
            explode: to blow apart with a loud bang
            hate: to dislike very, very much
        `
    },
    {
        grade: '3rd',
        name: 'Adding endings: drop the e, double the letter, or y to i',
        ruleBreakers: ['went', 'came', 'feet'],
        list: `
            making: creating or building
            hoping: wanting something to happen
            running: moving fast on your feet
            stopped: quit moving or doing something
            bigger: larger than another
            biggest: larger than all the others
            cried: had tears come from your eyes
            babies: very young children
            boxes: holders with four sides and a lid
            happily: in a glad way
        `
    },
    {
        grade: '3rd',
        name: 'wh, and wine to go with whine',
        ruleBreakers: ['who'],
        list: `
            wheel: a round part that turns to move a car
            which: what one out of a group
            while: during the time that
            whine: to complain in a high, sad voice
            whip: to beat cream or eggs until fluffy
            whistle: to make a high sound by blowing air
            wine: a drink for grown-ups made from grapes
        `
    },
    {
        grade: '3rd',
        name: 'a that says aw',
        list: `
            cause: to make something happen
            chalk: a soft white stick for writing on a board
            draw: to make a picture with a pencil
            drawer: a box that slides out of a desk
            false: not true
            law: a rule made by a government
            salt: white grains that add flavor to food
        `
    },
    {
        grade: '3rd',
        name: 'ea that says short e',
        ruleBreakers: ['many', 'said', 'friend'],
        list: `
            bread: a baked food made from flour
            breath: the air you take in and let out
            dead: no longer alive
            death: the end of life
            feather: one of the light parts covering a bird
            head: the part of your body above your neck
            healthy: well and strong, not sick
            measure: to find the size of something
            pleasure: a feeling of joy
            thread: a very thin string for sewing
        `
    },
    {
        grade: '3rd',
        name: 'o, oo and ou that say short u',
        ruleBreakers: ['both', 'loud'],
        list: `
            among: in the middle of a group
            blood: the red liquid your heart pumps
            brother: a boy with the same parents as you
            color: red, blue, or green, for example
            country: a land with its own government
            cover: to put something on top of
            front: the part that faces forward
            glove: a cover for your hand with five fingers
            love: to care about someone very much
            money: coins and bills used to buy things
            monkey: a clever animal that climbs trees
            month: one of the twelve parts of a year
            mother: a woman who has a child
            other: a different one
            oven: a hot box for baking food
            son: a parent's boy child
            touch: to feel with your fingers
            trouble: a problem, or something that worries you
            young: not old
        `
    },
    {
        grade: '3rd',
        name: 'air, are, ear, eer and er',
        ruleBreakers: ['where'],
        list: `
            air: what we breathe
            bare: not covered by anything
            bear: a large, furry animal with claws
            care: to feel concern, or to look after
            chair: a seat for one person, with a back
            clear: easy to see through or understand
            dear: loved very much
            ear: the part of your body that hears
            early: before the usual time
            earth: the planet we live on, or soil
            fear: the feeling of being afraid
            hair: what grows on top of your head
            heart: the part of your body that pumps blood
            near: close by
            year: twelve months
        `
    },
    {
        grade: '3rd',
        name: 'war, wor and wa',
        ruleBreakers: ['wax'],
        list: `
            forward: toward the front
            reward: something given for doing well
            war: fighting between countries or armies
            warm: a little bit hot
            wash: to clean with soap and water
            water: the clear liquid that falls as rain
            woman: a grown-up girl
            word: letters together that mean something
            work: a job, or effort to do something
            worm: a long, soft animal that lives in soil
        `
    },
    {
        grade: '3rd',
        name: 'Silent b, as in thumb',
        list: `
            climb: to go up something using your hands and feet
            comb: a tool with teeth for neat hair
            dumb: not able to speak (sometimes rude)
            lamb: a baby sheep
            thumb: the short, thick finger on your hand
        `
    },
    {
        grade: '3rd',
        name: 'Silent letters, and tch',
        list: `
            answer: what you say back to a question
            hour: sixty minutes
            knee: the joint in the middle of your leg
            knew: had a fact in your mind
            knife: a tool with a sharp blade
            knot: a place where string is tied
            match: to go together, or a stick that lights
            sign: a board with words or pictures that tell something
            stretch: to pull and make longer
            watch: to look at, or a small clock you wear
            whole: all of something, with no part missing
            witch: a person in stories who does magic
            write: to put words on paper
            writing: words put on paper
            wrong: not correct
        `
    },
    {
        grade: '3rd',
        name: 'Soft c and soft g',
        ruleBreakers: ['get', 'girl'],
        list: `
            bridge: a road built over water
            chance: something that might happen
            change: to become different
            circle: a perfectly round shape
            damage: harm that breaks or spoils something
            danger: something that could hurt you
            edge: the line where something ends
            engine: the machine that makes a car go
            face: the front of your head
            judge: a person who decides cases in court
            language: the words people use to speak and write
            office: a room where people work at desks
            orange: a round, juicy fruit
            place: a spot or area
        `
    },
    {
        grade: '3rd',
        name: 'Double letters in the middle',
        ruleBreakers: ['river', 'never'],
        list: `
            berry: a small, juicy fruit
            button: a small round piece that closes a shirt
            common: found or seen often
            cotton: soft white plant threads made into cloth
            happy: feeling glad
            jelly: a sweet spread made from fruit juice
            narrow: not wide
            rabbit: a hopping animal with long ears
            sudden: happening quickly, without warning
        `
    },
    {
        grade: '3rd',
        name: 'Two short syllables',
        list: `
            basket: a holder woven from thin strips
            chicken: a farm bird that lays eggs
            children: more than one child
            level: flat, or a step in a game
            limit: the most that is allowed
            minute: sixty seconds
            picture: a drawing, painting, or photo
            pocket: a small pouch sewn into clothes
            present: a gift, or right now
            public: open to everyone
            second: next after the first
            seven: the number after six
            ticket: a paper that lets you in or on
        `
    },
    {
        grade: '3rd',
        name: 'Long vowel at the end of a syllable',
        ruleBreakers: ['level', 'second'],
        list: `
            broken: in pieces, or not working
            even: flat and level, or equal
            event: something important that happens
            future: the time that has not come yet
            iron: a strong metal, or a tool for smoothing clothes
            minus: with some taken away
            music: sounds arranged to be nice to hear
            paper: thin sheets you write on
            private: not for everyone to see or know
            produce: to make or grow
            protest: to say strongly that something is wrong
            secret: something only a few people know
        `
    },
    {
        grade: '3rd',
        name: 'Word parts: un, re, ful, less and ly',
        ruleBreakers: ['full'],
        list: `
            careful: paying attention so nothing goes wrong
            helpful: making a job easier for someone
            helpless: not able to do things without someone's aid
            quickly: in a fast way
            redo: to do again
            reread: to look over the same words again
            unfair: not treating everyone the right way
            unhappy: sad
        `
    },
    {
        grade: '4th',
        name: 'Everyday words, often misspelled',
        list: `
            already: before now
            especially: more than usual, or most of all
            favorite: the one you like best
            really: truly, or very much
            until: up to the time that
            usually: most of the time
            within: inside of
            without: not having something
        `
    },
    {
        grade: '4th',
        name: 'Numbers: the teens',
        list: `
            eleven: the number after ten
            twelve: the number after eleven
            thirteen: the number after twelve
            fourteen: the number after thirteen
            fifteen: the number after fourteen
            sixteen: the number after fifteen
            seventeen: the number after sixteen
            eighteen: the number after seventeen
            nineteen: the number after eighteen
        `
    },
    {
        grade: '4th',
        name: 'Numbers: by tens, and the big ones',
        list: `
            twenty: two tens
            thirty: three tens
            forty: four tens
            fifty: five tens
            sixty: six tens
            seventy: seven tens
            eighty: eight tens
            ninety: nine tens
            hundred: ten tens
            thousand: ten hundreds
            million: a thousand thousands
            billion: a thousand millions
        `
    },
    {
        grade: '4th',
        name: 'Numbers: third to tenth, and twice',
        list: `
            third: next after second
            fourth: next after third
            fifth: next after fourth
            sixth: next after fifth
            seventh: next after sixth
            eighth: next after seventh
            ninth: next after eighth
            tenth: next after ninth
            twice: two times
        `
    },
    {
        grade: '4th',
        name: 'gh and ough',
        list: `
            although: even if, or in spite of the fact that
            bought: got something by paying for it
            brought: carried something here
            caught: got hold of something that was moving
            cough: to push air out of your lungs noisily
            daughter: a parent's girl child
            eight: the number after seven
            enough: as much as you need
            laugh: to make a sound because something is funny
            rough: bumpy, not smooth
            straight: without a bend or curve
            taught: showed someone how to do something
            thorough: done carefully, with nothing left out
            though: even if, or however
            thought: an idea in your mind
            through: in one side and out the other
            tough: strong and hard to break or tear
            weight: how heavy something is
        `
    },
    {
        grade: '4th',
        name: 'Silent and hidden letters',
        list: `
            ache: a dull pain that lasts
            building: a place with walls and a roof
            debt: money that you owe
            design: to plan how something will look or work
            doubt: to feel not sure about something
            guide: to show someone the way
            muscle: a body part that tightens to move you
            scissors: a tool with two blades for cutting paper
            stomach: the body part where your food goes
            tongue: the part of your mouth that tastes
        `
    },
    {
        grade: '4th',
        name: 'Double letters',
        list: `
            across: from one side to the other
            attack: to try to hurt or defeat
            different: not the same
            error: a mistake
            support: to hold up or help
        `
    },
    {
        grade: '4th',
        name: 'qu',
        list: `
            equal: the same in amount or size
            quest: a long search for something important
            question: something you ask to find out more
            quiet: making little or no noise
            quit: to stop doing something
            quite: very, or completely
            square: a shape with four sides the same length
            squirrel: a bushy-tailed animal that gathers nuts
        `
    },
    {
        grade: '4th',
        name: 'Vowels and sounds to watch, with stake beside steak',
        list: `
            certain: completely sure
            curtain: cloth that hangs over a window
            machine: something with moving parts that does work
            mountain: a very high, steep piece of land
            sense: sight, hearing, touch, taste, or smell
            serious: not joking or playing
            stake: a pointed post pushed into the ground
            steak: a thick slice of beef
            sugar: sweet white grains used in candy and cakes
            surprise: something you did not expect
            wound: a cut or other hurt place on the body
        `
    },
    {
        grade: '4th',
        name: 'Begins with a or be',
        list: `
            against: not on the same side as
            almost: nearly, but not quite
            amount: how much there is
            awake: not asleep
            behavior: the way someone acts
            belief: something you think is true
            between: in the space that separates two things
        `
    },
    {
        grade: '4th',
        name: 'Begins with de, dis, ex, in or re',
        list: `
            degree: a unit for measuring heat or angles
            despite: even though something is in the way
            disease: a sickness
            example: one thing that shows what others are like
            exchange: to give one thing for another
            interest: a wish to know more about something
            record: to write down or save sounds
            respect: to think highly of someone
        `
    },
    {
        grade: '4th',
        name: 'Begins with com or con',
        list: `
            comfort: to make someone feel better
            company: a business, or people who visit you
            comparison: a look at how things are alike or different
            complete: with nothing missing
            connect: to join two things together
            connection: a link between two things
            conscious: awake and aware
            control: to have power over something
        `
    },
    {
        grade: '4th',
        name: 'Three or more syllables',
        list: `
            camera: a machine that takes pictures
            consider: to think about carefully
            electric: powered by the current from a plug or battery
            opposite: as different as can be
            potato: a vegetable that grows under the ground
            regular: usual, or happening at the same times
            umbrella: you hold this over you in the rain
            yesterday: the day before today
        `
    },
    {
        grade: '4th',
        name: 'Longer words that end in y',
        list: `
            discovery: something found or learned for the first time
            history: the story of what happened in the past
            journey: a long trip
            library: a place where you can borrow books
            memory: something you remember
            secretary: a person who types, files, and answers calls
            tendency: a way someone or something often acts
        `
    },
    {
        grade: '4th',
        name: 'Ends in al',
        ruleBreakers: ['middle', 'simple'],
        list: `
            animal: a living thing that can move and feel
            general: true for most, or a leader in the army
            hospital: a place where sick or hurt people get care
            metal: a hard, shiny material such as iron or gold
            natural: made by nature, not by people
            normal: usual and expected
            special: not like the others, in a good way
        `
    },
    {
        grade: '4th',
        name: 'Ends in tion',
        ruleBreakers: ['question'],
        list: `
            action: something that is done
            addition: putting numbers together to find the total
            attention: careful looking, listening, or thinking
            direction: the way something is pointing or moving
            education: learning and teaching, often at school
            fraction: a part of a whole, such as one half
            invention: something created for the first time
            multiplication: a fast way to add equal groups
            nation: a country and its people
            reaction: what you do because something happened
            station: a place where trains or buses stop
            subtraction: taking one number away from another
        `
    },
    {
        grade: '4th',
        name: 'Ends in ment',
        list: `
            agreement: when people think or decide the same thing
            argument: an angry talk between people who disagree
            instrument: a tool, or something that makes music
            payment: money given for something
            punishment: something unpleasant given for doing wrong
        `
    },
    {
        grade: '4th',
        name: 'Ends in ance, ence, ant or ent',
        list: `
            balance: to stay steady without falling
            distance: how far it is between two places
            existence: the state of being real or alive
            experience: something you have done or lived through
            important: mattering a great deal
            science: the study of nature and how things work
        `
    },
    {
        grade: '5th',
        name: 'Dropped and doubled letters',
        ruleBreakers: ['changeable', 'noticeable'],
        list: `
            arguing: disagreeing with angry words
            forgetting: not remembering
            humorous: funny
            replied: answered
            surprising: not expected
            truly: in an honest and real way
            worried: afraid that something bad may happen
        `
    },
    {
        grade: '5th',
        name: 'Plurals',
        ruleBreakers: ['children', 'feet'],
        list: `
            countries: lands that have their own governments
            heroes: people admired for being brave
            knives: tools with sharp blades
            potatoes: vegetables used to make french fries
            shelves: flat boards that hold books or toys
            wolves: wild animals related to dogs
        `
    },
    {
        grade: '5th',
        name: 'Ends in le, al, el or il',
        list: `
            bicycle: something with two wheels and pedals to ride
            jumble: a messy, mixed-up pile
            pencil: a tool with a dark center for writing
            several: more than two, but not many
            struggle: to try hard when something is difficult
            travel: to go from one place to another
            tunnel: a passage under the ground
        `
    },
    {
        grade: '5th',
        name: 'Words that sound alike, or nearly',
        list: `
            allowed: given permission
            aloud: in a voice that others can hear
            board: a flat piece of wood
            bored: tired because nothing is interesting
            brake: the part that slows or stops a car
            break: to make something come apart
            desert: a hot, dry place with little rain
            dessert: a sweet food eaten after dinner
            loose: not tight
            lose: to not win, or to be unable to find
            passed: went by
            past: the time before now
            peace: a time without war or fighting
            piece: a part of something
            principal: the person in charge of a school
            principle: a basic rule or belief
            weather: rain, wind, sun, or snow outside
            whether: a word used when there is a choice
        `
    },
    {
        grade: '5th',
        name: 'Double, silent and hidden letters',
        list: `
            accidentally: by mistake, not on purpose
            accommodate: to have room for, or to help out
            beginning: the first part of something
            business: a company, or the work of buying and selling
            calendar: a chart of days, weeks, and months
            column: a tall post that holds up a building
            committed: promised to do something and stuck with it
            definitely: without any doubt
            disappoint: to let someone down
            embarrass: to make someone feel shy or ashamed
            government: the people who run a country or state
            grammar: the rules for putting words into sentences
            guarantee: a promise that something will happen or work
            immediately: right now, without waiting
            misspell: to write a word with the wrong letters
            necessary: needed, must be done
            occasion: a special time or event
            parallel: side by side and never meeting
            recommend: to say that something is a good choice
            rhythm: a steady beat in music or poetry
            separate: to move apart, or not joined
            tomorrow: the day after today
            vacuum: a machine that sucks up dirt
        `
    },
    {
        grade: '5th',
        name: 'Tricky vowels',
        list: `
            awkward: clumsy, or not comfortable
            beautiful: lovely to see or hear
            believe: to think that something is true
            ceiling: the top inside surface of a room
            cousin: the child of your aunt or uncle
            fiery: burning, or full of strong feeling
            foreign: from another country
            grateful: feeling thankful
            guard: to watch over and keep safe
            height: how tall something is
            island: land with water all around it
            knowledge: what a person has learned
            maneuver: to move with skill
            neither: not one and not the other
            peculiar: strange or unusual
            receive: to get something that was given or sent
            restaurant: a place where you pay to eat a meal
            weird: strange or odd
        `
    },
    {
        grade: '5th',
        name: 'Often misspelled',
        list: `
            absence: a time of being away
            amateur: a person who does something for fun, not pay
            benefit: something good that helps you
            category: a group of things that are alike
            criticize: to say what is wrong with something
            exceed: to go past a limit
            excel: to do something very, very well
            familiar: well known to you
            harass: to bother someone again and again
            independent: free from the control of others
            intelligence: the ability to learn and understand
            justify: to give a good reason for something
            lightning: a flash of electric light in a stormy sky
            medicine: something you take to help you get well
            occurrence: something that happens
            particular: this one and not any other
            privilege: a special right that not everyone has
            religious: having to do with faith in God or gods
            schedule: a plan that tells when things will happen
        `
    },
    {
        grade: '5th',
        name: 'Ends in ion',
        list: `
            decision: a choice that has been made
            description: words that tell what something is like
            discussion: a talk about something
            explanation: words that make something clear
            opinion: what someone thinks or feels about something
            possession: something that belongs to you
            pronunciation: the way a word is said out loud
            suggestion: an idea that someone offers
        `
    },
    {
        grade: '5th',
        name: 'Ends in able or ible',
        list: `
            believable: easy to accept as true
            changeable: likely to become different
            comfortable: feeling relaxed and without pain
            invisible: not able to be seen
            noticeable: easy to see or spot
            possible: able to happen or be done
            responsible: in charge of, or able to be trusted
            terrible: very bad
        `
    },
    {
        grade: '5th',
        name: 'Long words, one part at a time',
        list: `
            advertisement: a message that tries to sell you something
            competition: a contest to see who is best
            electricity: the power that runs lights and machines
            energy: the power to do work or be active
            environment: the land, air, and water around us
            experiment: a test to find something out
            representative: a person chosen to speak for others
            temperature: how hot or cold something is
        `
    },
    {
        grade: '5th',
        name: 'Multiplying and dividing',
        list: `
            divide: to split into equal parts
            dividend: the number that gets split into equal parts
            division: splitting a number into equal parts
            divisor: the number you split another number by
            multiply: to add a number to itself many times
            product: the answer when you multiply
            quotient: the answer when you divide
            remainder: what is left over after sharing equally
        `
    },
    {
        grade: '5th',
        name: 'Shapes, and trillion',
        list: `
            triangle: a shape with three sides
            rectangle: a shape with four sides and four square corners
            pentagon: a shape with five sides
            hexagon: a shape with six sides
            octagon: a shape with eight sides, like a stop sign
            trillion: a thousand billions
        `
    },
    {
        grade: '5th',
        name: 'Latin roots: port, dict, spect, struct, rupt',
        list: `
            construct: to build
            dictionary: a book that tells what words mean
            erupt: to burst out, as a volcano does
            export: to send goods to sell in another country
            inspect: to look at closely and carefully
            interrupt: to break in while someone is talking
            predict: to say what will happen before it does
            structure: something built, or how parts are arranged
            transport: to carry from one place to another
        `
    },
    {
        grade: '5th',
        name: 'Greek roots: tele, auto, micro, bio, geo, thermo',
        list: `
            autograph: a person's own name, signed by hand
            automatic: working by itself
            biology: the study of living things
            geography: the study of places on Earth
            geology: the study of rocks and the Earth
            microphone: a tool that picks up sound
            microscope: a tool that makes tiny things look bigger
            telescope: a tool for seeing things far away
        `
    },
    {
        grade: '5th',
        name: 'Kinds of stories',
        list: `
            comedy: a funny play, movie, or show
            drama: a play, or a story full of strong feelings
            fiction: a story that is made up
            romance: a story about people falling in love
            tragedy: a very sad event
        `
    }
];
