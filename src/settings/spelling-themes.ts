// Spelling words about one thing. They stand outside the grades: a flower's parts go by their proper
// names whatever the reader's age, since a child who loves flowers will want them.
export interface SpellingTheme {
    name: string;
    // One word per line, "word: definition". A word alone takes its definition from the dictionary.
    list: string;
}

export const SPELLING_THEMES: readonly SpellingTheme[] = [
    {
        name: 'Parts of the body',
        list: `
            ankle: the joint between your foot and your leg
            knee
            wrist: the joint between your hand and your arm
            thumb
            elbow: the joint in the middle of your arm
            finger
            mouth
            throat
            shoulder: where your arm joins your body
            heart
        `
    },
    {
        name: 'Parts of a flower',
        list: `
            petal: one of the colorful parts of a flower
            stem
            leaf
            sepal: a small green part that protects the bud
            seed
            stalk: the tall main stem of a plant
            pollen: yellow dust that helps flowers make seeds
            nectar: the sweet juice that bees drink from flowers
            stamen: the part of a flower that makes pollen
            pistil: the part of a flower where seeds form
        `
    },
    {
        name: 'Parts of a dog',
        list: `
            paw: a foot with claws
            claw: a sharp, curved nail on a paw
            fur: the soft hair on an animal
            tail
            snout: a nose and mouth that stick out
            whisker: a long, stiff hair near the mouth
            muzzle: the nose and jaws of a dog
            belly: the soft underside, a good place to rub
            teeth: hard, white parts used to bite and chew
            coat: all the hair that covers a dog
        `
    },
    {
        name: 'Parts of a building',
        list: `
            basement: the rooms below the ground floor
            floor
            threshold: the strip of floor you cross in a doorway
            window
            stairs: steps that go up or down
            porch: a covered place outside a front door
            attic: the space just under the roof
            kitchen: the room where food is cooked
            hallway: a long, narrow space that leads to rooms
            chimney: a tall pipe that lets smoke out
        `
    },
    {
        name: 'Words about Martin Luther King Jr.',
        list: `
            dream: a hope for the future
            peace
            freedom: being able to choose for yourself
            speech: a talk given to a crowd
            leader: a person who shows others the way
            justice: fair treatment for everyone
            march: to walk together to ask for change
            vote: to choose a leader or a law
            equal: having the same rights as everyone else
            fair: treating everyone the right way
        `
    }
];
